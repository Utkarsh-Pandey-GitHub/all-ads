import analysisRoutes from './analysis/routes';
import {getJob} from './analysis/jobs';
import creativeRoutes from './modules/creatives';
import campaignReportingRoutes from './modules/campaign-reporting';
import {platformIds} from '../../../packages/types/src/platforms';
import liveRoutes,{ publicConnection } from './integrations/routes';
import { database } from './database';
import 'dotenv/config';
import express, { type Request } from 'express';
import cors from 'cors';
import jwt from 'jsonwebtoken';
import { randomUUID, scryptSync, timingSafeEqual, randomBytes } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { z } from 'zod';
import { read, mutate } from './store';
import { understand, recommendStrategy } from './agents';
import { registry } from './connectors';
import { summarize, delta } from '../../../packages/analytics/src';
class BadRequestException extends Error { status=400; }
class UnauthorizedException extends Error { status=401; }
const secret=process.env.SESSION_SECRET || randomBytes(32).toString('hex');
const platform=z.enum(platformIds);
const url=z.string().url().refine(v=>new URL(v).protocol==='https:','Use an HTTPS URL');
const credentials=z.object({email:z.string().email().max(200),password:z.string().min(10).max(128)});
const usersPath=resolve(process.env.DATA_DIR || '.data','users.json');
let authQueue:Promise<unknown>=Promise.resolve();
type User={id:string;email:string;hash:string;salt:string};
async function users():Promise<User[]>{if(database)return database.user.findMany();try{return JSON.parse(await readFile(usersPath,'utf8'));}catch(e){if((e as NodeJS.ErrnoException).code==='ENOENT')return [];throw e;}}
interface AuthRequest extends Request { user:{sub:string;org:string} }
class AuthController { jwt={sign:(value:object)=>jwt.sign(value,secret,{expiresIn:'8h'})};
 async auth(action:string,body:unknown){const input=credentials.parse(body);if(!['register','login'].includes(action))throw new BadRequestException();const operation=authQueue.then(async()=>{const list=await users();let user=list.find(x=>x.email===input.email.toLowerCase());if(action==='register'){if(user)throw new BadRequestException('Email already registered');const salt=randomBytes(16).toString('hex');user={id:randomUUID(),email:input.email.toLowerCase(),salt,hash:scryptSync(input.password,salt,64).toString('hex')};list.push(user);if(database){await database.user.create({data:user});}else{await mkdir(resolve(usersPath,'..'),{recursive:true});await writeFile(usersPath,JSON.stringify(list),{mode:0o600});}}else if(!user||!timingSafeEqual(Buffer.from(user.hash,'hex'),scryptSync(input.password,user.salt,64)))throw new UnauthorizedException('Invalid email or password');return {token:this.jwt.sign({sub:user!.id,org:user!.id}),email:user!.email};});authQueue=operation.catch(()=>{});return operation; }
}
class ApiController {
 async workspace(r:AuthRequest){const state=await read(r.user.org);return {...state,liveConnections:state.liveConnections?.map(publicConnection)};}
 connections(){return Object.values(registry).map(c=>({platform:c.platform,...c.capabilities}));}
 async business(r:AuthRequest,body:unknown){const b=z.object({name:z.string().min(2).max(100),url,description:z.string().min(20).max(6000)}).parse(body);const analysis=await understand(b.name,b.description);return mutate(r.user.org,s=>{const business={...b,id:randomUUID(),description:analysis.description,audience:analysis.audience,approved:false,sources:[{url:b.url,label:'User-provided URL; page not retrieved',verified:false}]};s.businesses.push(business);s.audit.push({action:`Business analyzed (${analysis.mode}); website not fetched`,at:new Date().toISOString()});return business;});}
 edit(r:AuthRequest,id:string,body:unknown){const patch=z.object({description:z.string().min(20).max(6000).optional(),audience:z.string().max(3000).optional(),approved:z.boolean().optional()}).parse(body);return mutate(r.user.org,s=>{const b=s.businesses.find(b=>b.id===id);if(!b)throw new BadRequestException('Business not found');Object.assign(b,patch);return b;});}
 async strategy(r:AuthRequest,body:unknown){const {businessId}=z.object({businessId:z.string().uuid()}).parse(body);const snapshot=await read(r.user.org);const business=snapshot.businesses.find(b=>b.id===businessId&&b.approved);if(!business)throw new BadRequestException('Approve the business profile first');const analysis=business.analysisJobId?await getJob(r.user.org,business.analysisJobId):undefined;const recommendation=await recommendStrategy(business,analysis?{report:analysis.report,research:analysis.research,decisions:analysis.answers,limitations:analysis.evidence?.limitations}:undefined);return mutate(r.user.org,s=>{const current=s.businesses.find(b=>b.id===businessId);if(!current?.approved||JSON.stringify(current)!==JSON.stringify(business))throw new BadRequestException('Business profile changed. Review and regenerate.');const strategy={...recommendation,id:randomUUID(),businessId,version:s.strategies.filter(x=>x.businessId===businessId).length+1,approved:false};s.strategies.push(strategy);s.audit.push({action:`Strategy generated (${recommendation.mode})`,at:new Date().toISOString()});return strategy;});}
 approve(r:AuthRequest,id:string){return mutate(r.user.org,s=>{const v=s.strategies.find(x=>x.id===id);if(!v)throw new BadRequestException('Strategy not found');v.approved=true;return v;});}
 campaign(r:AuthRequest,body:unknown){const input=z.object({name:z.string().min(3).max(150),platform,strategyId:z.string().uuid(),budget:z.number().positive().max(100000),creativeIds:z.array(z.string().uuid()).min(1).max(10),headline:z.string().min(3).max(90),landingUrl:url}).parse(body);return mutate(r.user.org,s=>{if(!s.strategies.some(x=>x.id===input.strategyId&&x.approved))throw new BadRequestException('Select an approved strategy');for(const id of input.creativeIds){const creative=s.creatives?.find(c=>c.id===id&&c.approved&&c.strategyId===input.strategyId&&c.platforms.includes(input.platform));if(!creative)throw new BadRequestException('Choose approved creatives from this strategy and platform');}const c={...input,id:randomUUID(),status:'draft' as const,mode:'demo' as const};s.campaigns.push(c);return c;});}
 change(r:AuthRequest,id:string,body:unknown){const input=z.object({status:z.enum(['active','paused','archived']),confirmed:z.literal(true)}).parse(body);return mutate(r.user.org,s=>{const c=s.campaigns.find(x=>x.id===id);if(!c)throw new BadRequestException('Campaign not found');c.status=input.status;s.audit.push({action:`Demo campaign ${c.name}: ${c.status}`,at:new Date().toISOString()});return c;});}
 demo(r:AuthRequest){return mutate(r.user.org,s=>{for(const c of s.campaigns){for(let day=1;day<=14;day++){const date=new Date();date.setUTCDate(date.getUTCDate()-day);const key=`demo:${c.id}:${date.toISOString().slice(0,10)}`;if(s.performance.some(x=>x.id===key))continue;const factor=c.platform==='google'?1:0.8;if(c.mode!=='demo')continue;s.performance.push({id:key,campaignId:c.id,platform:c.platform,date:date.toISOString().slice(0,10),currency:'USD',attribution:'Demo: 7-day click',spend:Math.round((day*13%61+45)*factor),impressions:Math.round((day*187%2400+4000)*factor),clicks:Math.round((day*17%130+100)*factor),leads:Math.round((day%8+3)*factor),conversions:day%4+1,revenue:(day%4+1)*120,source:'demo'});}}return {rows:s.performance.length};});}
 async wbr(r:AuthRequest){
  const workspace=await read(r.user.org);
  const source=z.enum(['demo','provider','import']).default('demo').parse(r.query.source);
  workspace.performance=workspace.performance.filter(p=>p.source===source);
  const today=new Date().toISOString().slice(0,10);
  const days=(n:number)=>new Date(Date.now()-n*86400000).toISOString().slice(0,10);
  const scorecard=(scope:string,rows:typeof workspace.performance)=>{
   if(new Set(rows.map(p=>p.currency)).size>1)return {platform:scope,unavailable:'Multiple currencies: select an account currency before combining monetary metrics.'};
   const current=summarize(rows.filter(p=>p.date>=days(7)&&p.date<today));
   const previous=summarize(rows.filter(p=>p.date>=days(14)&&p.date<days(7)));
   return {platform:scope,current,previous,spendChange:delta(current.spend,previous.spend),period:`${days(7)} to ${days(1)}`,currency:[...new Set(rows.map(p=>p.currency))].join(', ')||'N/A',source:`Stored ${scope} ${source} performance; rolling 7 days`,insight:current.leads?`${scope}: recorded ${current.leads} leads on ${rows[0]?.currency||"USD"} ${current.spend.toFixed(2)} spend. CPL is ${current.cpl?.toFixed(2)}.`:`No ${scope} performance in this reporting period.`};
  };
  const platforms=Object.fromEntries(platformIds.map(platform=>[platform,scorecard(platform,workspace.performance.filter(p=>p.platform===platform))]));
  return {overall:scorecard('overall',workspace.performance),platforms};
 }
}

if(process.env.NODE_ENV==='production'&&!process.env.SESSION_SECRET)throw new Error('SESSION_SECRET required');
if(process.env.REQUIRE_DURABLE_STORAGE==='true'&&!database)throw new Error('DATABASE_URL required for durable deployment');
export const app=express();app.use(cors({origin:(process.env.CLIENT_ORIGINS||'http://localhost:8081,http://localhost:8082').split(',')}));app.use('/api/v1/analysis/artifacts',express.json({limit:'17mb'}));app.use('/api/v1/creatives',express.json({limit:'9mb'}));app.use('/api/v1/analytics/import',express.json({limit:'2mb'}));app.use(express.json({limit:'64kb'}));
app.get('/api/v1/health',async(_req,res)=>{try{if(database)await database.$queryRaw`SELECT 1`;res.json({status:'ok',storage:database?'postgres':'local-development'});}catch{res.status(503).json({status:'unavailable'});}});
const hits=new Map<string,{count:number;until:number}>();
app.use((req,res,next)=>{const key=req.ip||'local';const now=Date.now();if(hits.size>10000)hits.clear();let hit=hits.get(key);if(!hit||hit.until<now){hit={count:0,until:now+60000};hits.set(key,hit);}if(++hit.count>120){res.status(429).json({error:'Too many requests'});return;}next();});
const auth=new AuthController();const api=new ApiController();
app.post('/api/v1/auth/:action',async(req,res,next)=>{try{res.json(await auth.auth(String(req.params.action),req.body));}catch(e){next(e);}});
app.use('/api/v1',(req,res,next)=>{try{(req as AuthRequest).user=jwt.verify(req.headers.authorization?.replace(/^Bearer /,'')||'',secret) as AuthRequest['user'];next();}catch{res.status(401).json({error:'Please sign in again'});}});
app.use('/api/v1/live-connections',liveRoutes);
app.use('/api/v1/creatives',creativeRoutes);
app.use('/api/v1/analytics',campaignReportingRoutes);
app.use('/api/v1/analysis',analysisRoutes);
function route(method:'get'|'post'|'patch',path:string,fn:(r:AuthRequest)=>unknown){app[method]('/api/v1/'+path,async(req,res,next)=>{try{res.json(await fn(req as AuthRequest));}catch(e){next(e);}});}
route('get','workspace',r=>api.workspace(r));route('get','connections',()=>api.connections());
route('post','businesses',r=>api.business(r,r.body));route('patch','businesses/:id',r=>api.edit(r,String(r.params.id),r.body));
route('post','strategies',r=>api.strategy(r,r.body));route('post','strategies/:id/approve',r=>api.approve(r,String(r.params.id)));
route('post','campaigns',r=>api.campaign(r,r.body));route('patch','campaigns/:id',r=>api.change(r,String(r.params.id),r.body));
route('post','reporting/demo',r=>api.demo(r));route('get','wbr',r=>api.wbr(r));
app.use((e:Error & {status?:number},_req:Request,res:express.Response,_next:express.NextFunction)=>{const status=e instanceof z.ZodError?400:e.status||500;res.status(status).json({error:e instanceof z.ZodError?e.issues.map(i=>i.message).join('; '):status===500?'Operation failed; please retry':e.message});if(status===500)console.error({event:'request_failed',message:e.message});});
if(process.env.TEST_NO_LISTEN!=='1')app.listen(Number(process.env.PORT||3001),'0.0.0.0',()=>console.log('AdOps REST API listening on '+(process.env.PORT||3001)));
