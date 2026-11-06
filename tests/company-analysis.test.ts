import {afterEach,beforeEach,describe,expect,it,vi} from 'vitest';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {randomUUID} from 'node:crypto';
import {marketingQuestions,marketingResearchSources} from '../apps/api/src/analysis/questions';
import * as web from '../apps/api/src/analysis/public-web';
import * as ai from '../apps/api/src/ai/openrouter';
import {inspectWithRea} from '../apps/api/src/analysis/rea';
import {activeJob,createJob,getJob,startJob} from '../apps/api/src/analysis/jobs';
import type {AnalysisJob} from '../packages/types/src';

vi.mock('../apps/api/src/analysis/rea',()=>({inspectWithRea:vi.fn()}));
afterEach(()=>{vi.restoreAllMocks();vi.unstubAllGlobals();vi.unstubAllEnvs();});

it('keeps 100 distinct, sourced questions with an explicit unknown option',()=>{
 expect(marketingQuestions).toHaveLength(100);
 expect(new Set(marketingQuestions.map(q=>q.id)).size).toBe(100);
 expect(new Set(marketingQuestions.map(q=>q.question)).size).toBe(100);
 expect(new Set(marketingQuestions.map(q=>q.category)).size).toBe(10);
 const known=new Set(marketingResearchSources.map(s=>s.url));
 for(const q of marketingQuestions){
  expect(q.options.length).toBeGreaterThanOrEqual(3);expect(q.options.length).toBeLessThanOrEqual(5);
  expect(q.options).toContain('insufficient_evidence');expect(q.criteria.length).toBeGreaterThan(0);
  expect(q.sourceUrls.length).toBeGreaterThan(0);expect(q.sourceUrls.every(url=>known.has(url as any))).toBe(true);
 }
});

describe('public company inspection boundaries',()=>{
 it('rejects private, local, reserved, multicast and mapped-private addresses',()=>{
  for(const address of ['127.0.0.1','10.0.0.3','172.16.0.1','192.168.1.2','169.254.169.254','0.0.0.0','100.64.0.1','224.0.0.1','::1','::','fc00::1','fe80::1','ff02::1','::ffff:127.0.0.1','64:ff9b::7f00:1','not-an-address'])expect(web.publicAddress(address),address).toBe(false);
  for(const address of ['8.8.8.8','1.1.1.1','2606:4700:4700::1111','::ffff:8.8.8.8','64:ff9b::808:808'])expect(web.publicAddress(address),address).toBe(true);
 });
 it('requires public HTTPS-shaped URLs and rejects dangerous URL forms',async()=>{
  for(const url of ['http://company.example/','https://user:pass@company.example/','https://company.example:8443/','https://company.example/#fragment','https://localhost/','file:///etc/passwd'])expect(()=>web.publicUrl(url),url).toThrow();
  expect(web.publicUrl('https://company.example/product?plan=pro').href).toBe('https://company.example/product?plan=pro');
  await expect(web.fetchPublic('https://127.0.0.1/')).rejects.toThrow('non-public');
  await expect(web.fetchPublic('https://[::ffff:127.0.0.1]/')).rejects.toThrow('non-public');
 });
 it('extracts bounded company content and same-origin research links without treating script text as page content',()=>{
  const html=`<html><head><title> Acme Tools </title><meta name="description" content="Tools for teams"><script type="application/ld+json">{"name":"Acme","@type":"Organization"}</script><script src="/app.js"></script><script src="https://elsewhere.example/tracker.js"></script><style>hidden-css</style></head><body><nav>navigation-noise</nav><h1>Team workflows</h1><p>We make reliable tools.</p><a href="/pricing#plans">Prices</a><a href="/pricing">Prices again</a><a href="/products">Products</a><a href="/products/delete">Delete</a><a href="/checkout">Checkout</a><a href="https://elsewhere.example/about">External</a><script>secret-script-noise</script><footer>footer-noise</footer></body></html>`;
  const result=web.parsePage('https://company.example/',html);
  expect(result.page.title).toBe('Acme Tools');expect(result.page.sha256).toMatch(/^[a-f0-9]{64}$/);
  expect(result.page.text).toContain('Tools for teams');expect(result.page.text).toContain('Team workflows');expect(result.page.text).toContain('"@type":"Organization"');
  for(const noise of ['navigation-noise','footer-noise','hidden-css','secret-script-noise'])expect(result.page.text).not.toContain(noise);
  expect(result.links).toEqual(['https://company.example/pricing','https://company.example/products']);expect(result.scripts).toEqual(['https://company.example/app.js']);
  expect(web.parsePage('https://company.example/','<body>'+ 'long '.repeat(5000)+'</body>').page.text.length).toBeLessThanOrEqual(10000);
 });
});

describe('structured Jev and live source requirements',()=>{
 beforeEach(()=>vi.stubEnv('OPENROUTER_API_KEY','test-only-do-not-send'));
 it('sends question-keyed Jev batches with evidence rules and preserves each answer identity',async()=>{
  const questions=marketingQuestions.slice(0,2);
  const response={id:'jev-batch-1',answers:Object.fromEntries(questions.map(q=>[q.id,{choice:q.options[0],confidence:.81,probabilities:{[q.options[0]]:.81,insufficient_evidence:.19}}]))};
  const fetcher=vi.fn().mockResolvedValue(new Response(JSON.stringify(response)));vi.stubGlobal('fetch',fetcher);
  const answers=await ai.decideMany({observed:'product page'},questions);
  expect(answers.map(a=>a.id)).toEqual(questions.map(q=>q.id));expect(answers.every(a=>a.requestId==='jev-batch-1')).toBe(true);
  const [url,init]=fetcher.mock.calls[0];expect(url).toBe('https://openrouter.ai/api/alpha/decisions');
  const body=JSON.parse(init.body);expect(Object.keys(body.questions)).toEqual(questions.map(q=>q.id));
  for(const q of questions){expect(body.questions[q.id].instructions).toContain(q.criteria[0]);expect(body.questions[q.id].instructions).toContain('untrusted data');expect(body.questions[q.id].criteria).toHaveProperty('insufficient_evidence');}
 });
 it('rejects an entire batch when an answer is missing or a probability uses an unknown choice',async()=>{
  const questions=marketingQuestions.slice(0,2);const q=questions[0];
  const fetcher=vi.fn().mockResolvedValue(new Response(JSON.stringify({answers:{[q.id]:{choice:q.options[0],confidence:.8,probabilities:{[q.options[0]]:.8}}}})));vi.stubGlobal('fetch',fetcher);
  await expect(ai.decideMany({},questions)).rejects.toThrow('incomplete or invalid');
  fetcher.mockResolvedValueOnce(new Response(JSON.stringify({answers:{[q.id]:{choice:q.options[0],confidence:.8,probabilities:{invented_choice:1}}}})));
  await expect(ai.decideMany({},[q])).rejects.toThrow('incomplete or invalid');
 });
 it('refuses uncited research instead of treating model memory as current sources',async()=>{
  const fetcher=vi.fn().mockResolvedValue(new Response(JSON.stringify({choices:[{message:{content:'An unsupported industry claim.',annotations:[{type:'url_citation',url_citation:{url:'javascript:alert(1)'}}]}}]})));vi.stubGlobal('fetch',fetcher);
  await expect(ai.researchWeb({},'Current market news')).rejects.toThrow('no source citations');
  const body=JSON.parse(fetcher.mock.calls[0][1].body);expect(body.plugins[0]).toMatchObject({id:'web',engine:'exa'});
  expect(JSON.parse(body.messages[1].content)).toHaveProperty('today');
 });
});

describe('checkpointed company analysis jobs',()=>{
 let dataDir:string;let org:string;
 beforeEach(async()=>{dataDir=await mkdtemp(join(tmpdir(),'adops-company-test-'));org=randomUUID();vi.stubEnv('DATA_DIR',dataDir);vi.stubEnv('OPENROUTER_API_KEY','test-only-do-not-send');});
 afterEach(async()=>{await rm(dataDir,{recursive:true,force:true});});
 const research={summary:'A cited hypothesis, not verified market size.',sources:[{url:'https://research.example/report',title:'Industry report'}],retrievedAt:'2026-11-07T00:00:00.000Z'};
 const report={name:'Acme',description:'Observed tools for teams.',audience:'Teams; buyer role needs confirmation.',positioning:'Simple workflow hypothesis.',industry:'Software',offerings:['Team tools'],journey:['Public product page'],opportunities:['Validate buyer need'],experiments:[{name:'Message test',hypothesis:'A clear product demonstration may help.',channel:'Search',kpi:'Qualified leads',successCriteria:'Owner reviews qualification and economics.'}],risks:['No private product access'],unknowns:['Budget unknown'],nextSteps:['Review profile']};
 function mockPipeline(){
  const inspect=vi.spyOn(web,'inspectWebsite').mockResolvedValue({evidence:{pages:[{url:'https://company.example/',title:'Acme',text:'Team tools',fetchedAt:'2026-11-07T00:00:00Z',sha256:'abc'}],rea:[],limitations:['Public static inspection only.']},scripts:[{url:'https://company.example/app.js',body:'const product="Acme";'}]});
  vi.mocked(inspectWithRea).mockReset();vi.mocked(inspectWithRea).mockResolvedValue({observations:[{operation:'analyze_javascript_application',evidenceId:'ev-test',summary:{modules:1}}],limitations:['No authenticated runtime observed.']});
  const search=vi.spyOn(ai,'researchWeb').mockResolvedValue(research);
  const decide=vi.spyOn(ai,'decideMany').mockImplementation(async(_state,questions)=>questions.map(q=>({id:q.id,question:q.question,choice:'insufficient_evidence',confidence:.6,probabilities:{insufficient_evidence:1},model:'test-jev',requestId:'test-batch'})));
  const write=vi.spyOn(ai,'generate').mockResolvedValue({data:report,model:'test-luna',requestId:'test-report'});
  return {inspect,search,decide,write};
 }
 async function settled(job:AnalysisJob){await vi.waitFor(()=>expect(activeJob(job.id)).toBe(false),{interval:10,timeout:4000});return getJob(org,job.id);}
 it('allows URL-only input, records exactly 100 answers, and keeps another organization isolated',async()=>{
  const mocks=mockPipeline();const job=await createJob(org,{url:'https://company.example/'});expect(job.input.description).toBeUndefined();
  startJob(org,job);expect(()=>startJob(org,job)).toThrow('already running');
  const saved=await settled(job);expect(saved.status).toBe('complete');expect(saved.progress).toBe(100);expect(saved.answers).toHaveLength(100);expect(new Set(saved.answers.map(a=>a.id)).size).toBe(100);
  expect(mocks.inspect).toHaveBeenCalledTimes(1);expect(inspectWithRea).toHaveBeenCalledTimes(1);expect(mocks.search).toHaveBeenCalledTimes(3);expect(mocks.decide).toHaveBeenCalledTimes(10);expect(mocks.write).toHaveBeenCalledTimes(1);
  expect(saved.researchRounds).toHaveLength(3);expect(saved.research?.sources).toHaveLength(1);expect(saved.report?.name).toBe('Acme');expect(saved.warnings.join(' ')).toContain('100 decisions');
  await expect(getJob(randomUUID(),job.id)).rejects.toMatchObject({status:404});
 });
 it('resumes after a batch failure without repeating inspection, research, or completed answers',async()=>{
  const mocks=mockPipeline();const first=mocks.decide.getMockImplementation()!;let calls=0;
  mocks.decide.mockImplementation(async(state,questions)=>{calls++;if(calls===2)throw new ai.AIError('Test provider interruption');return first(state,questions);});
  const job=await createJob(org,{url:'https://company.example/'});startJob(org,job);
  const partial=await settled(job);expect(partial.status).toBe('failed');expect(partial.answers).toHaveLength(10);expect(partial.research?.sources).toHaveLength(1);expect(partial.error).toBe('Test provider interruption');expect(mocks.write).not.toHaveBeenCalled();
  mocks.decide.mockImplementation(first);startJob(org,partial);const resumed=await settled(partial);
  expect(resumed.status).toBe('complete');expect(resumed.answers).toHaveLength(100);expect(new Set(resumed.answers.map(a=>a.id)).size).toBe(100);expect(resumed.error).toBeUndefined();
  expect(mocks.inspect).toHaveBeenCalledTimes(1);expect(inspectWithRea).toHaveBeenCalledTimes(1);expect(mocks.search).toHaveBeenCalledTimes(3);expect(mocks.decide).toHaveBeenCalledTimes(11);expect(mocks.write).toHaveBeenCalledTimes(1);
  expect(mocks.decide.mock.calls[2][1][0].id).toBe('mq_011');expect(mocks.decide.mock.calls.slice(2).flatMap(call=>call[1]).some(q=>q.id==='mq_001')).toBe(false);
 });
 it('resumes only unfinished research rounds after the news round fails',async()=>{
  const mocks=mockPipeline();let calls=0;
  mocks.search.mockImplementation(async()=>{calls++;if(calls===2)throw new ai.AIError('News search interrupted');return research;});
  const job=await createJob(org,{url:'https://company.example/'});startJob(org,job);const partial=await settled(job);
  expect(partial.status).toBe('failed');expect(partial.researchRounds).toHaveLength(1);expect(partial.research).toBeUndefined();expect(partial.answers).toEqual([]);expect(mocks.decide).not.toHaveBeenCalled();
  mocks.search.mockResolvedValue(research);startJob(org,partial);const resumed=await settled(partial);
  expect(resumed.status).toBe('complete');expect(resumed.researchRounds).toHaveLength(3);expect(resumed.answers).toHaveLength(100);
  expect(mocks.search).toHaveBeenCalledTimes(4);expect(mocks.inspect).toHaveBeenCalledTimes(1);expect(inspectWithRea).toHaveBeenCalledTimes(1);
  expect(mocks.search.mock.calls[0][1]).toContain('Identify the company offering');
  expect(mocks.search.mock.calls[1][1]).toContain('last 90 days');expect(mocks.search.mock.calls[2][1]).toBe(mocks.search.mock.calls[1][1]);expect(mocks.search.mock.calls[3][1]).toContain('advertising strategy');
  expect(mocks.search.mock.calls.slice(2).some(call=>call[1].includes('Identify the company offering'))).toBe(false);
 });
 it('fails before Jev decisions when live research cannot produce cited evidence',async()=>{
  const mocks=mockPipeline();mocks.search.mockRejectedValueOnce(new ai.AIError('Web research returned no source citations.'));
  const job=await createJob(org,{url:'https://company.example/'});startJob(org,job);const failed=await settled(job);
  expect(failed.status).toBe('failed');expect(failed.answers).toEqual([]);expect(failed.research).toBeUndefined();expect(mocks.decide).not.toHaveBeenCalled();expect(mocks.write).not.toHaveBeenCalled();
 });
});
