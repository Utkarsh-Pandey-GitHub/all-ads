import {integrationSpecs} from '../../../../packages/types/src/integration-specs';
import {creationSchemas} from './creation-schemas';
import { refreshGoogle } from './tokens';
import { Router,type Request } from 'express';
import { randomUUID,createHash } from 'node:crypto';
import { z } from 'zod';
import { read,mutate } from '../store';
import { connector } from './connectors';
import { seal,unseal } from './vault';
import { connectionInput,createSchema,updateSchema,IntegrationError } from './types';
import { normalize } from './reporting';
const router=Router();
const org=(r:Request)=>(r as Request & {user:{org:string}}).user.org;
const wrap=(fn:(r:Request)=>Promise<unknown>)=>async(r:Request,res:any,next:any)=>{try{res.json(await fn(r));}catch(e){next(e);}};
export const publicConnection=(c:any)=>{const {sealed,...rest}=c;return rest;};
async function resolve(r:Request){const organization=org(r);const state=await read(organization);const connection=state.liveConnections?.find(c=>c.id===r.params.id);if(!connection)throw new IntegrationError('Connection not found',404);const original=unseal(organization,connection.sealed);const refreshed=await refreshGoogle(original);if(JSON.stringify(refreshed)!==JSON.stringify(original))await mutate(organization,s=>{const current=s.liveConnections?.find(c=>c.id===connection.id);if(current)current.sealed=seal(organization,refreshed);});return {organization,connection,api:connector(refreshed,connection.account)};}
router.get('/',wrap(async r=>(await read(org(r))).liveConnections?.map(publicConnection)||[]));
router.post('/',wrap(async r=>{const input=connectionInput.parse(r.body);const refreshed=await refreshGoogle(input);const encrypted=seal(org(r),refreshed);const api=connector(refreshed);const account=z.object({id:z.string().min(1),name:z.string().min(1),currency:z.string().regex(/^[A-Z]{3}$/),timezone:z.string().min(1)}).parse(await api.verify());return mutate(org(r),state=>{state.liveConnections??=[];if(state.liveConnections.some(c=>c.platform===input.platform&&c.account.id===account.id))throw new IntegrationError('Account already connected. Disconnect before replacing credentials.',409);const entry={id:randomUUID(),platform:input.platform,account,sealed:encrypted,version:input.version,connectedAt:new Date().toISOString(),campaigns:[]};state.liveConnections.push(entry);state.audit.push({action:`Connected ${input.platform} account ${account.id}`,at:new Date().toISOString()});return publicConnection(entry);});}));
router.delete('/:id',wrap(async r=>{const organization=org(r);const connection=(await read(organization)).liveConnections?.find(c=>c.id===r.params.id);if(!connection)throw new IntegrationError('Connection not found',404);return mutate(organization,s=>{s.liveConnections=s.liveConnections?.filter(c=>c.id!==connection.id);s.performance=s.performance.filter(p=>p.connectionId!==connection.id);s.audit.push({action:`Disconnected ${connection.platform} account; revoke token in provider settings if needed`,at:new Date().toISOString()});return {disconnected:true};});}));
router.post('/:id/sync',wrap(async r=>{const {organization,connection,api}=await resolve(r);const campaigns=await api.list();return mutate(organization,s=>{const current=s.liveConnections?.find(c=>c.id===connection.id);if(!current)throw new IntegrationError('Connection disconnected during sync',409);current.campaigns=campaigns;current.lastSync=new Date().toISOString();s.audit.push({action:`Synced ${campaigns.length} campaigns from ${current.platform}`,at:new Date().toISOString()});return publicConnection(current);});}));
const range=z.object({since:z.string().date(),until:z.string().date(),restart:z.boolean().optional()}).refine(x=>x.since<=x.until&&Date.parse(x.until)-Date.parse(x.since)<=31*86400000,'Choose at most 32 days, in chronological order');
router.post('/:id/report',wrap(async r=>{const dates=range.parse(r.body);const {organization,connection,api}=await resolve(r);const report=await api.report(dates.since,dates.until,dates.restart?undefined:connection.reportTask);if(report.pending)return mutate(organization,s=>{const current=s.liveConnections?.find(c=>c.id===connection.id);if(!current)throw new IntegrationError('Connection disconnected during reporting',409);current.reportTask=report.pending;return {pending:true,message:'Provider is generating the report. Check again shortly; the existing report is unchanged.'};});const timezone=report.timezone==='account'?connection.account.timezone:report.timezone;const rows=normalize({...connection,account:{...connection.account,timezone}},report.rows);if(new Set(rows.map(row=>row.id)).size!==rows.length)throw new IntegrationError('Provider returned duplicate campaign/day rows. No reporting data was overwritten.');return mutate(organization,s=>{const current=s.liveConnections?.find(c=>c.id===connection.id);if(!current)throw new IntegrationError('Connection disconnected during reporting',409);delete current.reportTask;current.report={...report,currency:connection.account.currency,timezone,since:dates.since,until:dates.until,fetchedAt:new Date().toISOString()};s.performance=s.performance.filter(p=>!(p.connectionId===connection.id&&p.date>=dates.since&&p.date<=dates.until));s.performance.push(...rows);return {rows:rows.length,definition:report.definition};});}));
const operation=z.object({action:z.enum(['create','update','archive']),remoteId:z.string().regex(/^[a-zA-Z0-9_-]+$/).optional(),confirmed:z.literal(true),idempotencyKey:z.string().uuid(),input:z.unknown().optional()});
router.post('/:id/operations',wrap(async r=>{
 const input=operation.parse(r.body);const {organization,connection,api}=await resolve(r);
 const parsed=input.action==='create'?createSchema.parse(input.input):input.action==='update'?updateSchema.parse(input.input):{};
 if(input.action!=='create'){
  if(!input.remoteId)throw new IntegrationError('Campaign ID required',400);
  // Prevent cross-account entity edits, particularly for Meta's global campaign endpoint.
  if(!(await api.list()).some(c=>c.id===input.remoteId))throw new IntegrationError('Campaign does not belong to this connected account',403);
 }
 const spec=integrationSpecs[connection.platform];
 if(!spec)throw new IntegrationError('No public campaign API adapter is available for this platform.',422);
 if(input.action==='create'){
  if(!spec.create)throw new IntegrationError(spec.limitations,422);
  const payload=parsed as z.infer<typeof createSchema>;
  if(payload.settings?.currency&&payload.settings.currency!==connection.account.currency)throw new IntegrationError('Budget currency must match the verified advertising account.',400);
  if(connection.platform in creationSchemas)payload.settings=creationSchemas[connection.platform as keyof typeof creationSchemas].parse(payload.settings);
  if(connection.platform==='google'&&(!payload.google||!payload.google.budgetResource.startsWith(`customers/${connection.account.id}/`)))throw new IntegrationError('Select an existing budget resource from this Google customer.',400);
  if(connection.platform==='meta'&&!payload.meta)throw new IntegrationError('Meta objective and special ad declarations are required.',400);
  if(connection.platform==='openai'&&!payload.openai)throw new IntegrationError('ChatGPT Ads lifetime budget is required.',400);
 }
 if(input.action==='archive'&&!spec.archive)throw new IntegrationError(spec.limitations,422);
 const fingerprint=createHash('sha256').update(JSON.stringify({connectionId:connection.id,action:input.action,remoteId:input.remoteId,input:parsed})).digest('hex');
 const existing=await mutate(organization,s=>{s.liveOperations??=[];const found=s.liveOperations.find(o=>o.key===input.idempotencyKey);if(found){if(found.fingerprint!==fingerprint)throw new IntegrationError('Idempotency key already used for another request',409);if(found.status!=='completed')throw new IntegrationError('Operation pending or uncertain. Reconcile in native manager before retrying.',409);return found;}
  if(s.liveOperations.some(o=>o.fingerprint===fingerprint&&o.status!=='completed'))throw new IntegrationError('An identical operation is pending or uncertain. Reconcile first.',409);
  s.liveOperations.push({key:input.idempotencyKey,connectionId:connection.id,fingerprint,status:'pending',at:new Date().toISOString()});s.audit.push({action:`Approved live ${input.action} for ${connection.platform} account ${connection.account.id}`,at:new Date().toISOString()});return null;});
 if(existing)return existing;
 try{const result=input.action==='create'?await api.create(parsed as z.infer<typeof createSchema>,input.idempotencyKey):input.action==='update'?await api.update(input.remoteId!,parsed as z.infer<typeof updateSchema>):await api.archive(input.remoteId!);
  return await mutate(organization,s=>{const op=s.liveOperations!.find(o=>o.key===input.idempotencyKey)!;op.status='completed';op.result=result;s.audit.push({action:`Live ${input.action} completed for ${connection.platform}`,at:new Date().toISOString()});return op;});
 }catch(e){await mutate(organization,s=>{s.liveOperations!.find(o=>o.key===input.idempotencyKey)!.status='uncertain';s.audit.push({action:`Live ${input.action} outcome requires reconciliation`,at:new Date().toISOString()});});throw e;}
}));
export default router;
