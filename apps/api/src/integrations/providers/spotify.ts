import {creationSchemas} from '../creation-schemas';
import {providerRequest} from '../http';
import {type Credentials,type LiveConnector,IntegrationError} from '../types';
import {account,pages,remoteId,report,row,requireVersion} from './common';
export function spotify(c:Credentials):LiveConnector{
 requireVersion(c.version,['v3']);const id=remoteId(c.accountId),base='https://api-partner.spotify.com/ads/v3',auth={Authorization:`Bearer ${c.accessToken}`};const path=`/ad_accounts/${id}`;
 const req=(p:string,method='GET',body?:unknown,extra={})=>providerRequest(base+p,{...auth,...extra},method,body);
 return {
 async verify(){const r=await req(path);return account(r.id,r.name,r.currency_code,'UTC reporting');},
 async list(){return pages(async cursor=>{const offset=Number(cursor||0);const r=await req(path+`/campaigns?limit=50&offset=${offset}`);if(!Array.isArray(r.campaigns)||!r.paging)throw new IntegrationError('Invalid Spotify campaign response');return {items:r.campaigns.map((v:any)=>({id:v.id,name:v.name,status:v.status})),next:offset+r.campaigns.length<r.paging.total_results?String(offset+r.campaigns.length):undefined};});},
 async create(input,key){const s=creationSchemas.spotify.parse(input.settings);const result=await req(path+'/drafts/campaigns','POST',{name:input.name,objective:s.objective,delivery_goal_group:s.deliveryGoalGroup,status:'PAUSED'},{'Idempotency-Key':key});return {...result,adopsNote:'Created a Spotify draft. Publish it in Spotify Ads Manager after adding ads and targeting. Published-campaign sync excludes unpublished drafts.'};},
 async update(remote,input){return req(path+`/campaigns/${remoteId(remote)}`,'PATCH',{...(input.name?{name:input.name}:{}),...(input.status?{status:input.status.toUpperCase()}:{})});},
 async archive(remote){return req(path+`/campaigns/${remoteId(remote)}`,'PATCH',{status:'ARCHIVED'});},
 async report(since,until){const rows=await pages(async cursor=>{const q=cursor?new URLSearchParams({continuation_token:cursor}):new URLSearchParams({entity_type:'CAMPAIGN',report_start:since+'T00:00:00Z',report_end:until+'T00:00:00Z',granularity:'DAY'});if(!cursor)for(const f of ['IMPRESSIONS','CLICKS','SPEND'])q.append('fields',f);const r=await req(path+'/aggregate_reports?'+q);if(r.warnings?.length)throw new IntegrationError('Spotify report contains warnings; inspect it in the provider before replacing stored metrics.');return {items:r.rows,next:r.continuation_token||undefined};});return report(rows.map((r:any)=>{const metrics=Object.fromEntries((r.stats||[]).map((s:any)=>[s.field_type,s.field_value]));if(Object.values(metrics).some(v=>Number(v)<0))throw new IntegrationError('Spotify suppressed metrics; unavailable values cannot be treated as zero.');return row(r.entity_id,r.start_time,metrics.SPEND,metrics.IMPRESSIONS,metrics.CLICKS);}), 'Spotify campaign-level UTC daily delivery; SPEND is account currency. Inclusive end date; privacy-suppressed metrics are unavailable. No lead or revenue inference.','UTC');},
 };
}
