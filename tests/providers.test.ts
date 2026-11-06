import {afterEach,expect,it,vi} from 'vitest';
import {connector} from '../apps/api/src/integrations/connectors';
import {connectionInput,type Credentials} from '../apps/api/src/integrations/types';
import {normalize} from '../apps/api/src/integrations/reporting';
import {refreshGoogle} from '../apps/api/src/integrations/tokens';
import {oauth1} from '../apps/api/src/integrations/providers/x';
import {downloadReport} from '../apps/api/src/integrations/providers/download';
import {pages} from '../apps/api/src/integrations/providers/common';
import {integrationSpecs,aiInventoryAvailability} from '../packages/types/src/integration-specs';
import {platforms} from '../packages/types/src/platforms';
const c=(platform:Credentials['platform'],extra:Partial<Credentials>={}):Credentials=>({platform,accountId:'123',version:platform==='meta'?'v25.0':integrationSpecs[platform].version,accessToken:'fixture-token',clientId:'fixture-client',clientSecret:'fixture-secret',consumerKey:'consumer-key',consumerSecret:'consumer-secret',tokenSecret:'token-secret',customerId:'456',developerToken:'developer-token',region:'na',userAgent:'web:adops-tests:v1.0 (by /u/test)',...extra});
function mock(...responses:any[]){const fn=vi.fn().mockImplementation(async()=>{if(!responses.length)throw new Error('Unexpected provider call');return new Response(JSON.stringify(responses.shift()));});vi.stubGlobal('fetch',fn);return fn;}
const body=(fn:any,index=0)=>JSON.parse(fn.mock.calls[index][1].body);
afterEach(()=>{vi.unstubAllGlobals();vi.unstubAllEnvs();});

it('has a credential contract and capabilities for every documented public adapter',()=>{
 expect(Object.keys(integrationSpecs)).toHaveLength(15);
 for(const [id,spec] of Object.entries(integrationSpecs)){expect(platforms.find(p=>p.id===id)?.live).toBe(true);expect(spec.endpoints.length).toBeGreaterThan(1);expect(connectionInput.safeParse(c(id as any)).success,id).toBe(true);}
 expect(platforms.find(p=>p.id==='quora')?.live).toBe(false);expect(platforms.find(p=>p.id==='perplexity')?.live).toBe(false);
 expect(connectionInput.safeParse({...c('google'),platform:'claude'}).success).toBe(false);
 expect(aiInventoryAvailability.find(p=>p.id==='gemini')?.connectionPlatform).toBe('google');
});
it('requires provider-specific authentication instead of treating every platform as bearer-only',()=>{
 expect(connectionInput.safeParse({...c('x'),tokenSecret:undefined}).success).toBe(false);
 expect(connectionInput.safeParse({...c('microsoft'),customerId:undefined}).success).toBe(false);
 expect(connectionInput.safeParse({...c('amazon'),clientId:undefined}).success).toBe(false);
 expect(connectionInput.safeParse({...c('reddit'),userAgent:undefined}).success).toBe(false);
});
it('signs X requests with the published OAuth 1.0 HMAC-SHA1 test vector',()=>{
 const header=oauth1(c('x',{consumerKey:'dpf43f3p2l4k3l03',consumerSecret:'kd94hf93k423kf44',accessToken:'nnch734d00sl2jdk',tokenSecret:'pfkkdhi9sl3r4s00'}),'http://photos.example.net/photos?file=vacation.jpg&size=original','GET','kllo9940pd9333jh','1191242096');
 expect(decodeURIComponent(header.match(/oauth_signature="([^"]+)"/)![1])).toBe('tR3+Ty81lMeYAr/Fid0kMTYa/WM=');expect(header).not.toContain('kd94hf93k423kf44');
});
it('X creates paused campaigns with a funding source and converts billing micros',async()=>{
 const fn=mock({data:{id:'new'}},{data:[{id:'one',name:'One',entity_status:'PAUSED'}]},{data:[{id:'one',id_data:[{metrics:{impressions:[100],clicks:[4],billed_charge_local_micro:[1250000]}}]}]});const api=connector(c('x'),{id:'123',name:'X',currency:'USD',timezone:'UTC'});await api.create({name:'New campaign',settings:{fundingInstrumentId:'fi',dailyBudgetMicros:5000000}},'key');expect(fn.mock.calls[0][0]).toContain('entity_status=PAUSED');expect(fn.mock.calls[0][1].headers.Authorization).toMatch(/^OAuth /);const r=await api.report('2026-11-01','2026-11-01');expect(r.rows[0]).toMatchObject({campaign_id:'one',spend:1.25,clicks:4});
});
it('TikTok uses Access-Token, disabled create and complete campaign/day reporting',async()=>{
 const fn=mock({code:0,data:{campaign_id:'new'}},{code:0,data:{list:[{dimensions:{campaign_id:'new',stat_time_day:'2026-11-01 00:00:00'},metrics:{spend:'1.5',impressions:'100',clicks:'4',conversion:'2'}}],page_info:{total_page:1}}});const api=connector(c('tiktok'));await api.create({name:'New campaign',settings:{objective:'TRAFFIC',budget:50,budgetMode:'BUDGET_MODE_DAY'}},'key');expect(body(fn).operation_status).toBe('DISABLE');expect(fn.mock.calls[0][1].headers['Access-Token']).toBe('fixture-token');const r=await api.report('2026-11-01','2026-11-01');expect(r.rows[0]).toMatchObject({campaign_id:'new',date:'2026-11-01',conversions:'2'});
});
it('TikTok rejects provider errors hidden in HTTP 200',async()=>{mock({code:40002,data:{}});await expect(connector(c('tiktok')).list()).rejects.toThrow('40002');});
it('Pinterest uses campaign batch items, bookmark pagination and current reporting columns',async()=>{
 const fn=mock({items:[{data:{id:'p1'}}]},{items:[{id:'p1',name:'One',status:'PAUSED'}],bookmark:'next'},{items:[],bookmark:null},{items:[{id:'p1',name:'One',status:'PAUSED'}]},[{CAMPAIGN_ID:'p1',DATE:'2026-11-01',SPEND_IN_MICRO_DOLLAR:2000000,TOTAL_IMPRESSION:100,TOTAL_CLICKTHROUGH:5}]);const api=connector(c('pinterest'));await api.create({name:'New campaign',settings:{objectiveType:'CONSIDERATION',dailySpendCapMicros:5000000}},'key');expect(body(fn)[0]).toMatchObject({name:'New campaign',status:'PAUSED'});expect(await api.list()).toHaveLength(1);expect(fn.mock.calls[2][0]).toContain('bookmark=next');const r=await api.report('2026-11-01','2026-11-01');expect(r.rows[0].spend).toBe(2);expect(decodeURIComponent(fn.mock.calls[4][0])).toContain('TOTAL_CLICKTHROUGH');
});
it('Pinterest fails a partial batch rather than reporting successful creation',async()=>{mock({items:[{exceptions:[{code:'INVALID'}]}]});await expect(connector(c('pinterest')).create({name:'New campaign',settings:{objectiveType:'CONSIDERATION',dailySpendCapMicros:5000000}},'key')).rejects.toThrow('rejected');});
it('Snapchat uses JSON Patch and daily per-campaign stats',async()=>{
 const fn=mock({request_status:'SUCCESS'},{request_status:'SUCCESS',campaigns:[{sub_request_status:'SUCCESS',campaign:{id:'s1',name:'One',status:'PAUSED'}}]},{request_status:'SUCCESS',timeseries_stats:[{sub_request_status:'SUCCESS',timeseries_stat:{id:'s1',timeseries:[{start_time:'2026-11-01T00:00:00Z',stats:{spend:2500000,impressions:100,swipes:8}}]}}]});const api=connector(c('snapchat'),{id:'123',name:'Snapchat',currency:'USD',timezone:'UTC'});await api.update('s1',{name:'New name',status:'paused'});expect(fn.mock.calls[0][1].headers['Content-Type']).toBe('application/json-patch+json');expect(body(fn)[1]).toMatchObject({path:'/status',value:'PAUSED'});expect((await api.report('2026-11-01','2026-11-01')).rows[0]).toMatchObject({spend:2.5,clicks:8});
});
it('Reddit uses data envelopes and microcurrency, with no invented lead count',async()=>{
 const fn=mock({data:{id:'r1'}},{data:{metrics:[{campaign_id:'r1',date:'2026-11-01',spend:3000000,impressions:200,clicks:9}]},pagination:{}});const api=connector(c('reddit'));await api.create({name:'New campaign',settings:{objective:'CLICKS',specialAdCategories:[]}},'key');expect(body(fn).data.configured_status).toBe('PAUSED');const r=await api.report('2026-11-01','2026-11-01');expect(r.rows[0].spend).toBe(3);expect(body(fn,1).data.breakdowns).toEqual(['CAMPAIGN_ID','DATE']);
});
it('Apple uses new ad-account context and Platform API daily metrics',async()=>{
 const fn=mock({result:{id:1}},{result:{rows:[{metadata:{id:1},totalMetrics:{localSpend:{amount:'3.5'},impressions:100,taps:7,totalInstalls:2}}]},pagination:{totalCount:1}});const api=connector(c('apple'));await api.create({name:'New campaign',settings:{appId:'42',dailyBudget:50,currency:'USD',countries:['US'],startTime:'2026-12-01T00:00:00Z'}},'key');expect(fn.mock.calls[0][0]).toBe('https://api.ads.apple.com/v1/campaigns');expect(fn.mock.calls[0][1].headers['X-AP-Context']).toBe('adAccountId=123;');expect(body(fn).status).toBe('PAUSED');const r=await api.report('2026-11-01','2026-11-01');expect(r.rows[0]).toMatchObject({clicks:7,conversions:2});expect(body(fn,1).timeRange.granularity).toBeUndefined();
});
it('Spotify creates an unpublished provider draft and uses inclusive UTC reports',async()=>{
 const fn=mock({id:'draft'},{rows:[{entity_id:'p1',start_time:'2026-11-01T00:00:00Z',stats:[{field_type:'SPEND',field_value:4},{field_type:'IMPRESSIONS',field_value:100},{field_type:'CLICKS',field_value:8}]}]});const api=connector(c('spotify'));const created:any=await api.create({name:'New draft',settings:{objective:'CLICKS',deliveryGoalGroup:'WEBSITE_TRAFFIC'}},'uuid');expect(fn.mock.calls[0][0]).toContain('/drafts/campaigns');expect(created.adopsNote).toContain('draft');expect(body(fn).status).toBe('PAUSED');const r=await api.report('2026-11-01','2026-11-01');expect(r.rows[0].spend).toBe(4);expect(decodeURIComponent(fn.mock.calls[1][0])).toContain('report_end=2026-11-01T00:00:00Z');
});
it('Amazon retains asynchronous report IDs and downloads without forwarding credentials',async()=>{
 const fn=mock({reportId:'report-1'},{status:'COMPLETED',url:'https://bucket.s3.amazonaws.com/report.json'},[{campaignId:'a1',date:'2026-11-01',cost:4.5,impressions:100,clicks:6,purchases14d:1}]);const api=connector(c('amazon'));const pending=await api.report('2026-11-01','2026-11-01');expect(pending.pending?.id).toBe('report-1');expect(fn.mock.calls[0][1].headers['Content-Type']).toContain('createasyncreportrequest');const complete=await api.report('2026-11-01','2026-11-01',pending.pending);expect(complete.rows[0]).toMatchObject({spend:4.5,conversions:1});expect(fn.mock.calls[1][0]).toContain('/reporting/reports/report-1');expect(fn.mock.calls[2][1].headers).toBeUndefined();
});
it('Amazon sends versioned media types and refuses partial campaign success',async()=>{
 const fn=mock({campaigns:{success:[{campaignId:'a1'}],error:[]}},{campaigns:{success:[],error:[{code:'BAD'}]}});const api=connector(c('amazon'));const input={name:'New campaign',settings:{dailyBudget:50,targetingType:'MANUAL',startDate:'2026-11-01'}};await api.create(input,'key');expect(fn.mock.calls[0][1].headers['Content-Type']).toBe('application/vnd.spCampaign.v3+json');expect(body(fn).campaigns[0].state).toBe('PAUSED');await expect(api.create(input,'key-2')).rejects.toThrow('rejected');
});
it('Microsoft uses REST JSON and resumes reports via Poll rather than submitting twice',async()=>{
 const fn=mock({CampaignIds:[123]},{ReportRequestId:'report-2'},{ReportRequestStatus:{Status:'Pending'}});const api=connector(c('microsoft'));await api.create({name:'New campaign',settings:{dailyBudget:50,timeZone:'GreenwichMeanTimeDublinEdinburghLisbonLondon'}},'key');expect(fn.mock.calls[0][0]).toContain('/CampaignManagement/v13/Campaigns');expect(body(fn).Campaigns[0].Status).toBe('Paused');expect(fn.mock.calls[0][1].headers.CustomerId).toBe('456');const pending=await api.report('2026-11-01','2026-11-01');await api.report('2026-11-01','2026-11-01',pending.pending);expect(fn.mock.calls[2][0]).toContain('/GenerateReport/Poll');expect(body(fn,2).ReportRequestId).toBe('report-2');
});
it('Outbrain enforces budget ownership before creating a paused campaign',async()=>{
 const fn=mock({budgets:[{id:'b1',currency:'USD'}]},{id:'o1'});const api=connector(c('outbrain'));await api.create({name:'New campaign',settings:{budgetId:'b1',cpc:.25,locations:['geo'],platforms:['MOBILE']}},'key');expect(fn.mock.calls[0][1].headers['OB-TOKEN-V1']).toBe('fixture-token');expect(body(fn,1)).toMatchObject({budgetId:'b1',enabled:false});mock({budgets:[{id:'foreign'}]});await expect(api.create({name:'New campaign',settings:{budgetId:'b1',cpc:.25,locations:[],platforms:['MOBILE']}},'key')).rejects.toThrow('belonging');
});
it('Outbrain preserves campaign and day dimensions from periodic results',async()=>{
 mock({totalCampaigns:1,campaignResults:[{campaignId:'o1',results:[{metadata:{id:'2026-11-01',fromDate:'2026-11-01',toDate:'2026-11-01'},metrics:{spend:5,impressions:100,clicks:4,totalConversions:2,totalSumValue:12}}]}]});const r=await connector(c('outbrain')).report('2026-11-01','2026-11-01');expect(r.rows[0]).toMatchObject({campaign_id:'o1',date:'2026-11-01',conversions:2,revenue:12});
});
it('LinkedIn validates the campaign group/account and creates a paused sponsored campaign',async()=>{
 const fn=mock({account:'urn:li:sponsoredAccount:123'},{currency:'USD'},{});await connector(c('linkedin')).create({name:'New campaign',settings:{campaignGroupId:'1',dailyBudget:50,cpcBid:2,currency:'USD',locationUrns:['urn:li:geo:103644278'],localeCountry:'US',localeLanguage:'en',startTime:'2026-12-01T00:00:00Z'}},'key');expect(body(fn,2)).toMatchObject({status:'PAUSED',objectiveType:'WEBSITE_VISITS',type:'SPONSORED_UPDATES'});expect(body(fn,2).dailyBudget.currencyCode).toBe('USD');
});
it('Taboola creates fixed-CPC paused containers and uses documented delete',async()=>{
 const fn=mock({id:1},{status:'TERMINATED'});const api=connector(c('taboola'));await api.create({name:'New campaign',settings:{brandingText:'Brand',cpc:.25,spendingLimit:100,spendingLimitModel:'ENTIRE',countries:['US']}},'key');expect(body(fn)).toMatchObject({is_active:false,bid_strategy:'FIXED'});await api.archive('1');expect(fn.mock.calls[1][1].method).toBe('DELETE');
});
it('preserves rotated OAuth refresh tokens for encrypted persistence',async()=>{
 const fn=mock({access_token:'new-access',refresh_token:'new-refresh'});const updated=await refreshGoogle(c('spotify',{refreshToken:'old-refresh'}));expect(updated.refreshToken).toBe('new-refresh');expect(fn.mock.calls[0][0]).toBe('https://accounts.spotify.com/api/token');expect(fn.mock.calls[0][1].headers.Authorization).toMatch(/^Basic /);
});
it('rejects report download redirects/foreign hosts without sending an API token',async()=>{
 const fn=mock({});await expect(downloadReport('https://evil.example/report',['amazonaws.com'])).rejects.toThrow('unexpected');expect(fn).not.toHaveBeenCalled();await expect(downloadReport('https://bucket.s3.amazonaws.com.evil.example/r',['amazonaws.com'])).rejects.toThrow('unexpected');
});
it('fails repeated pagination cursors rather than saving partial data',async()=>{await expect(pages(async()=>({items:[1],next:'same'}))).rejects.toThrow('repeated');});
it('normalizes canonical rows for every new provider and keeps unavailable leads null',()=>{
 for(const platform of ['x','microsoft','tiktok','amazon','reddit','snapchat','pinterest','apple','spotify','outbrain'] as const){const conn={id:'c',platform,account:{id:'1',name:'One',currency:'USD',timezone:'UTC'},sealed:'',version:platform==='meta'?'v25.0':integrationSpecs[platform].version,connectedAt:'',campaigns:[]};const result=normalize(conn,[{campaign_id:'p1',date:'2026-11-01',spend:'1.5',impressions:'100',clicks:'5'}]);expect(result[0]).toMatchObject({platform,spend:1.5,leads:null});expect(()=>normalize(conn,[{campaign_id:'p1',date:'2026-11-01',spend:-5,impressions:100,clicks:5}])).toThrow();}
});
it('uses the account midnight across daylight-saving changes',async()=>{
 const {accountMidnight}=await import('../apps/api/src/integrations/providers/common');
 expect(accountMidnight('2026-11-01','America/Los_Angeles')).toBe('2026-11-01T07:00:00Z');
 expect(accountMidnight('2026-11-02','America/Los_Angeles')).toBe('2026-11-02T08:00:00Z');
});
