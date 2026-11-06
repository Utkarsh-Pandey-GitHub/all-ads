import {Router} from 'express';
import {z} from 'zod';
import {randomUUID,createHash} from 'node:crypto';
import {mkdir,readFile,readdir,writeFile} from 'node:fs/promises';
import {resolve,extname} from 'node:path';
import {mutate} from '../store';
import {AnalysisError,activeJob,createJob,getJob,listJobs,orgFolder,saveJob,startJob} from './jobs';
import {marketingQuestions,marketingResearchSources,marketingQuestionVersion} from './questions';
const router=Router();
const org=(r:any)=>r.user.org as string;
const id=(r:any)=>z.string().uuid().parse(r.params.id);
const route=(fn:(r:any)=>Promise<unknown>|unknown)=>(req:any,res:any,next:any)=>Promise.resolve().then(()=>fn(req)).then(x=>res.json(x)).catch(next);
router.get('/questions',route(()=>({version:marketingQuestionVersion,questions:marketingQuestions,sources:marketingResearchSources})));
router.post('/artifacts',route(async r=>{
 const input=z.object({name:z.string().min(1).max(180).regex(/^[^/\\\x00]+\.(?:m?js|asar|apk|aab|ipa|zip|exe|dmg|msix)$/i),base64:z.string().min(1).max(16*1024*1024).regex(/^[A-Za-z0-9+/]*={0,2}$/)}).parse(r.body);
 const data=Buffer.from(input.base64,'base64');if(data.toString('base64')!==input.base64||!data.length||data.length>12*1024*1024)throw new AnalysisError('Upload a valid app package under 12 MB.');
 const extension=extname(input.name).toLowerCase();if(['.zip','.apk','.aab','.ipa','.msix'].includes(extension)&&(data.length<4||data.readUInt16LE(0)!==0x4b50))throw new AnalysisError('The selected file is not a ZIP-based app package.');
 const base=resolve(orgFolder(org(r)),'artifacts');await mkdir(base,{recursive:true});if((await readdir(base)).length>=10)throw new AnalysisError('This workspace has reached its 10-package upload limit.',409);
 const artifactId=randomUUID();const folder=resolve(base,artifactId);await mkdir(folder,{recursive:true});const meta={id:artifactId,name:input.name,size:data.length,extension,sha256:createHash('sha256').update(data).digest('hex')};
 await writeFile(resolve(folder,'package'+extension),data,{mode:0o600});await writeFile(resolve(folder,'metadata.json'),JSON.stringify(meta),{mode:0o600});return meta;
}));
router.get('/jobs',route(async r=>{const jobs=await listJobs(org(r));return jobs.map(j=>({...j,answers:[],evidence:undefined,research:undefined,report:undefined,status:activeJob(j.id)||['complete','failed'].includes(j.status)?j.status:'failed',stage:activeJob(j.id)||['complete','failed'].includes(j.status)?j.stage:'Worker interrupted. Open this analysis to resume.'}));}));
router.post('/jobs',route(async r=>{const job=await createJob(org(r),r.body);startJob(org(r),job);return job;}));
router.get('/jobs/:id',route(async r=>{const job=await getJob(org(r),id(r));if(!activeJob(job.id)&&!['complete','failed'].includes(job.status))return {...job,status:'failed',error:'The worker stopped before completion. Resume to continue from saved checkpoints.'};return job;}));
router.post('/jobs/:id/resume',route(async r=>{const job=await getJob(org(r),id(r));if(job.status==='complete')return job;const jobs=await listJobs(org(r));if(jobs.some(j=>activeJob(j.id)))throw new AnalysisError('An analysis is already running in this workspace.',409);startJob(org(r),job);return job;}));
router.post('/jobs/:id/accept',route(async r=>{
 const job=await getJob(org(r),id(r));if(job.status!=='complete'||job.answers.length!==100||!job.report)throw new AnalysisError('Complete the analysis before creating a business profile.');
 const report=job.report;
 const result=await mutate(org(r),workspace=>{
  const existing=workspace.businesses.find(b=>b.analysisJobId===job.id);if(existing)return {businessId:existing.id};
  const business={id:randomUUID(),name:report.name,url:job.input.url||'',description:report.description,audience:report.audience,approved:false,analysisJobId:job.id,sources:[...(job.evidence?.pages||[]).map(p=>({url:p.url,label:p.title||'Inspected company page',verified:true})),...(job.research?.sources||[]).map(s=>({url:s.url,label:s.title,verified:false}))]};
  workspace.businesses.push(business);workspace.audit.push({action:`Created draft business profile from REA analysis ${job.id} and 100 Jev answers`,at:new Date().toISOString()});return {businessId:business.id};
 });job.businessId=result.businessId;await saveJob(org(r),job);return result;
}));
export default router;
