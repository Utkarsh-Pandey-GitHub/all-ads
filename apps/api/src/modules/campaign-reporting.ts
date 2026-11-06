import {Router,type Request} from 'express';
import {z} from 'zod';
import {read,mutate} from '../store';
import {summarize} from '../../../../packages/analytics/src';
import {platformIds} from '../../../../packages/types/src/platforms';
const router=Router();const org=(r:Request)=>(r as Request & {user:{org:string}}).user.org;
const wrap=(fn:(r:Request)=>Promise<unknown>)=>async(r:Request,res:any,next:any)=>{try{res.json(await fn(r));}catch(e){next(e);}};
const day=z.string().date();
router.get('/campaigns',wrap(async r=>{
 const q=z.object({platform:z.enum(platformIds),source:z.enum(['demo','provider','import']).default('demo'),since:day.optional(),until:day.optional()}).parse(r.query);const state=await read(org(r));
 const rows=state.performance.filter(p=>p.platform===q.platform&&p.source===q.source&&(!q.since||p.date>=q.since)&&(!q.until||p.date<=q.until));
 const groups=new Map<string,typeof rows>();for(const row of rows){const key=[row.connectionId||'demo',row.campaignId,row.currency,row.attribution].join('|');groups.set(key,[...(groups.get(key)||[]),row]);}
 const campaigns=Array.from(groups,([key,rows])=>{const sample=rows[0];const connection=state.liveConnections?.find(c=>c.id===sample.connectionId);const local=state.campaigns.find(c=>c.id===sample.campaignId);const remote=connection?.campaigns.find(c=>c.id===sample.campaignId);return {key,campaignId:sample.campaignId,name:local?.name||remote?.name||sample.campaignId,platform:sample.platform,account:connection?.account.name||sample.connectionId||'Demo account',currency:sample.currency,attribution:sample.attribution,source:sample.source,status:local?.status||remote?.status||'Imported',days:rows.length,metrics:summarize(rows)};}).sort((a,b)=>b.metrics.spend-a.metrics.spend);
 return {campaigns,platform:q.platform,source:q.source};
}));
const number=z.number().finite().nonnegative();
router.post('/import',wrap(async r=>{const input=z.object({platform:z.enum(platformIds),accountId:z.string().min(1).max(100),currency:z.string().regex(/^[A-Z]{3}$/),attribution:z.string().min(3).max(200),rows:z.array(z.object({date:day,campaignId:z.string().min(1).max(150),spend:number,impressions:number.int(),clicks:number.int(),leads:number.nullable().default(null),conversions:number.nullable().default(null),revenue:number.nullable().default(null)})).min(1).max(3000)}).parse(r.body);
 const rows=input.rows.map(row=>({...row,id:`import:${input.platform}:${input.accountId}:${row.campaignId}:${row.date}:${input.currency}:${input.attribution}`,platform:input.platform,currency:input.currency,attribution:input.attribution,connectionId:`import:${input.accountId}`,source:'import' as const}));
 if(new Set(rows.map(row=>row.id)).size!==rows.length)throw Object.assign(new Error('Duplicate campaign/date rows in this import'),{status:400});
 return mutate(org(r),s=>{const ids=new Set(rows.map(row=>row.id));s.performance=s.performance.filter(p=>!ids.has(p.id));s.performance.push(...rows);s.audit.push({action:`Imported ${rows.length} ${input.platform} reporting rows`,at:new Date().toISOString()});return {rows:rows.length};});
}));
export default router;
