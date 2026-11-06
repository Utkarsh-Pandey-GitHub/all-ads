import {mkdir,readFile,writeFile,rename,readdir,materialize} from '../data-files';
import {resolve} from 'node:path';
import {randomUUID} from 'node:crypto';
import {z} from 'zod';
import {AIError,configured,decideMany,generate,researchWeb} from '../ai/openrouter';
import {inspectWebsite,publicUrl} from './public-web';
import {inspectWithRea} from './rea';
import {marketingQuestions,marketingQuestionVersion} from './questions';
import type {AnalysisJob,CompanyReport} from '../../../../packages/types/src';
export class AnalysisError extends Error{constructor(message:string,public status=400){super(message);}}
const root=()=>resolve(process.env.DATA_DIR||'.data','analysis');
export const jobFolder=(org:string,id:string)=>resolve(root(),z.string().uuid().parse(org),z.string().uuid().parse(id));
export const orgFolder=(org:string)=>resolve(root(),z.string().uuid().parse(org));
const running=new Set<string>();
const activeOrganizations=new Set<string>();
export const activeJob=(id:string)=>running.has(id);
export async function saveJob(org:string,job:AnalysisJob){const folder=jobFolder(org,job.id);await mkdir(folder,{recursive:true});job.updatedAt=new Date().toISOString();await writeFile(resolve(folder,'job.tmp'),JSON.stringify(job),{mode:0o600});await rename(resolve(folder,'job.tmp'),resolve(folder,'job.json'));}
export async function getJob(org:string,id:string):Promise<AnalysisJob>{try{return JSON.parse(await readFile(resolve(jobFolder(org,id),'job.json'),'utf8'));}catch(e){if((e as NodeJS.ErrnoException).code==='ENOENT')throw new AnalysisError('Analysis not found',404);throw e;}}
export async function listJobs(org:string){let folders:string[];try{folders=await readdir(orgFolder(org));}catch(e){if((e as NodeJS.ErrnoException).code==='ENOENT')return [];throw e;}const jobs:AnalysisJob[]=[];for(const id of folders){if(!z.string().uuid().safeParse(id).success)continue;try{jobs.push(await getJob(org,id));}catch(e){if(!(e instanceof AnalysisError))throw e;}}return jobs.sort((a,b)=>b.createdAt.localeCompare(a.createdAt));}
const str=z.string().min(1).max(6000);const items=z.array(z.string().min(1).max(1200)).max(12);
export const reportSchema=z.object({name:z.string().min(1).max(100),description:str,audience:z.string().min(1).max(3000),positioning:z.string().min(1).max(3000),industry:z.string().min(1).max(300),offerings:items,journey:items,opportunities:items,experiments:z.array(z.object({name:z.string().max(160),hypothesis:z.string().max(1200),channel:z.string().max(100),kpi:z.string().max(200),successCriteria:z.string().max(1000)})).max(8),risks:items,unknowns:items,nextSteps:items});
export const jobInput=z.object({name:z.string().min(2).max(100).optional(),url:z.string().url().max(2000).optional(),description:z.string().max(6000).optional(),artifactId:z.string().uuid().optional()}).refine(v=>!!(v.url||v.artifactId),'Provide a company URL or upload an app.');
export async function createJob(org:string,raw:unknown){
 if(!configured())throw new AnalysisError('Set OPENROUTER_API_KEY on the backend to run live company research and Jev analysis.',503);
 const input=jobInput.parse(raw);if(input.url)publicUrl(input.url);
 const existing=await listJobs(org);if(existing.some(j=>running.has(j.id)))throw new AnalysisError('An analysis is already running in this workspace.',409);
 if(existing.length>=50)throw new AnalysisError('This workspace has reached its 50-analysis storage limit.',409);
 if(input.artifactId)await artifact(org,input.artifactId);
 const now=new Date().toISOString();const job:AnalysisJob={id:randomUUID(),input,status:'queued',stage:'Queued for company inspection',progress:0,createdAt:now,updatedAt:now,warnings:[],answers:[],questionVersion:marketingQuestionVersion};await saveJob(org,job);return job;
}
export async function artifact(org:string,id:string):Promise<{id:string;path:string;name:string;size:number}>{try{const folder=resolve(orgFolder(org),'artifacts',z.string().uuid().parse(id));const meta=JSON.parse(await readFile(resolve(folder,'metadata.json'),'utf8'));const path=resolve(folder,'package'+meta.extension);await materialize(path);return {...meta,path};}catch(e){if((e as NodeJS.ErrnoException).code==='ENOENT')throw new AnalysisError('Uploaded app not found in this workspace.',404);throw e;}}
function context(job:AnalysisJob){return {input:job.input,observations:job.evidence?.pages.map(p=>({url:p.url,title:p.title,text:p.text.slice(0,7000)})),rea:job.evidence?.rea,limitations:job.evidence?.limitations};}
function writingEvidence(job:AnalysisJob){
 // Source snapshots and probability distributions stay in the audit ledger.
 // The writer needs company facts, coverage, source identities and each decision—not duplicated transport/graph data.
 return {
  company:{input:job.input,pages:job.evidence?.pages.map(p=>({url:p.url,title:p.title,text:p.text.slice(0,7000)})),rea:job.evidence?.rea.map(r=>({operation:r.operation,evidenceId:r.evidenceId,summary:JSON.stringify(r.summary).slice(0,8000)})),limitations:job.evidence?.limitations},
  research:job.research?{summary:job.research.summary,sources:job.research.sources.map(s=>({url:s.url,title:s.title,publishedAt:s.publishedAt})),retrievedAt:job.research.retrievedAt}:undefined,
  decisions:job.answers.map(a=>({id:a.id,category:a.category,question:a.question,choice:a.choice,confidence:a.confidence}))
 };
}
async function execute(org:string,job:AnalysisJob){
 const checkpoint=async(status:AnalysisJob['status'],stage:string,progress:number)=>{job.status=status;job.stage=stage;job.progress=progress;await saveJob(org,job);};
 try{
  delete job.error;
  delete job.outputDiagnostics;
  if(job.questionVersion&&job.questionVersion!==marketingQuestionVersion)throw new AnalysisError('This question bank has changed. Start a new analysis to keep all 100 answers consistent.');
  if(!job.evidence){
   await checkpoint('inspecting','Inspecting the supplied company URL and/or app with REA',5);
   let scripts:{url:string;body:string}[]=[];
   job.evidence={pages:[],rea:[],limitations:[]};
   if(job.input.url){const site=await inspectWebsite(job.input.url);job.evidence=site.evidence;scripts=site.scripts;}
   const app=job.input.artifactId?await artifact(org,job.input.artifactId):undefined;
   if(scripts.length||app){const rea=await inspectWithRea(jobFolder(org,job.id),scripts,app);job.evidence.rea=rea.observations;job.evidence.limitations.push(...rea.limitations);}
   else job.evidence.limitations.push('This page exposed no eligible JavaScript assets. REA code inspection could not run; public page content is available, but app internals are unknown.');
   if(!job.evidence.pages.length&&!job.evidence.rea.length)throw new AnalysisError('No inspectable company evidence was found. Supply a public company website or a supported app package.');
   await checkpoint('researching','Company evidence captured; researching current marketing context',20);
  }
  // Research is mandatory: a failed search never silently falls back to stale model memory.
  if(!job.research){
   await checkpoint('researching','Researching the company, industry, customer demand, trends, and recent news',25);
   const topics=[
    'Identify the company offering, business model, target audience, buying journey, geography, industry, and credible alternatives. Search official company, government and industry sources. Distinguish observed facts from assumptions and identify evidence gaps.',
    'Find current industry/geography-specific customer demand, emerging trends and relevant news from the last 90 days. Give publication dates and event dates when known, relevance to this company, stale evidence and unknowns. Do not infer demand volume from normalized Google Trends scores. Prefer primary dated sources.',
    'Research current advertising strategy, channel suitability, creative formats, landing-page improvements, test design, attribution and measurement for this company and industry. Prefer official ad-platform and industry sources. Clearly distinguish approved/public capabilities from partner-only features, and do not invent budgets, benchmarks or conversion forecasts.'
   ];
   job.researchRounds??=[];
   for(let round=job.researchRounds.length;round<topics.length;round++){
    await checkpoint('researching',`Researching ${['company and market','industry trends and recent news','advertising and measurement'][round]} (${round+1}/3)`,25+round*3);
    const research=await researchWeb({company:context(job),earlierResearch:job.researchRounds.map(r=>r.summary.slice(0,7000))},topics[round]);
    job.researchRounds.push(research);await saveJob(org,job);
   }
   job.research={summary:job.researchRounds.map((r,i)=>`Research ${i+1}: ${r.summary}`).join('\n\n'),sources:[...new Map(job.researchRounds.flatMap(r=>r.sources).map(s=>[s.url,s])).values()],retrievedAt:new Date().toISOString()};await checkpoint('deciding','Market sources recorded; preparing 100 Jev questions',35);
  }
  const existing=new Set(job.answers.map(a=>a.id));const pending=marketingQuestions.filter(q=>!existing.has(q.id));
  for(let i=0;i<pending.length;i+=10){
   const batch=pending.slice(i,i+10);await checkpoint('deciding',`Jev is evaluating questions ${job.answers.length+1}–${job.answers.length+batch.length} of 100`,35+Math.floor(job.answers.length*.5));
   const answers=await decideMany({company:context(job),research:job.research,questionVersion:marketingQuestionVersion},batch);
   job.answers.push(...answers.map(a=>({...a,category:batch.find(q=>q.id===a.id)!.category})));await saveJob(org,job);
  }
  if(job.answers.length!==100)throw new AnalysisError('All 100 Jev questions must be recorded before writing a report.',502);
  if(!job.report){
   await checkpoint('writing','Writing an evidence-based company and marketing analysis from all 100 Jev answers',90);
   const result=await generate('Write a company and marketing analysis from the captured company evidence, current cited research, and 100 Jev answers. Keep industry to a concise label (at most 300 characters) and each experiment channel to a short platform/channel label (at most 100 characters). Put detailed rationale in hypothesis, not channel. Return JSON fields name,description,audience,positioning,industry,offerings:string[],journey:string[],opportunities:string[],experiments:[{name,hypothesis,channel,kpi,successCriteria}],risks:string[],unknowns:string[],nextSteps:string[]. Explain what the company offers and how customers buy/use it. Differentiate observed facts from hypotheses. Use inline source URLs from the supplied evidence for material facts and time-sensitive claims. Jev decisions are advisory: do not present low-confidence (<0.7) or insufficient_evidence answers as confirmed recommendations. Preserve evidence limitations in unknowns; do not claim complete runtime or private app access, verified budget, profitability, or performance. Suggest bounded experiments with reviewable success criteria; do not invent numeric forecasts. No external campaign actions.',writingEvidence(job),reportSchema,5500);
   job.report=result.data as CompanyReport;job.generationModel=result.model;
  }
  job.warnings=[...new Set([...(job.evidence?.limitations||[]),`${job.answers.filter(a=>a.choice==='insufficient_evidence'||a.confidence<.7).length} decisions need more evidence or human review. Recommendations are hypotheses, not campaign authorization.`])];
  await checkpoint('complete','Analysis ready: review the company profile, sources, and 100 strategy decisions',100);
 }catch(e){
  // Drop in-memory evidence if inspection failed before its checkpoint, so resume really inspects again.
  if(job.status==='inspecting')delete job.evidence;
  if(e instanceof AIError&&e.diagnostics)job.outputDiagnostics=e.diagnostics;
  job.status='failed';job.stage='Analysis paused; completed checkpoints are saved';job.error=e instanceof AnalysisError||e instanceof Error&&e.constructor.name==='AIError'?e.message:'Company inspection failed. Verify that the URL is public or upload a supported app; check REA availability and resume.';
  await saveJob(org,job);
 }
}
export function startJob(org:string,job:AnalysisJob){if(running.has(job.id))throw new AnalysisError('This analysis is already running.',409);if(activeOrganizations.has(org))throw new AnalysisError('An analysis is already running in this workspace.',409);if(running.size>=Math.max(1,Math.min(2,Number(process.env.ANALYSIS_CONCURRENCY)||2)))throw new AnalysisError('The analysis worker is busy. Try resume shortly.',429);running.add(job.id);activeOrganizations.add(org);void execute(org,job).finally(()=>{running.delete(job.id);activeOrganizations.delete(org);}).catch(()=>{});}
