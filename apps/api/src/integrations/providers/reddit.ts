import {creationSchemas} from '../creation-schemas';
import {providerRequest} from '../http';
import {type Credentials,type LiveConnector,IntegrationError} from '../types';
import {account,pages,remoteId,report,row,requireVersion,nextDay,fromMicros} from './common';
export function reddit(c:Credentials):LiveConnector{
 requireVersion(c.version,['v3']);const id=remoteId(c.accountId),base='https://ads-api.reddit.com/api/v3',auth={Authorization:`Bearer ${c.accessToken}`,'User-Agent':c.userAgent!};
 const req=(path:string,method='GET',body?:unknown)=>providerRequest(base+path,auth,method,body);
 function next(result:any,path:string){if(!result.pagination?.next_url)return;const u=new URL(result.pagination.next_url);if(u.origin!==new URL(base).origin||u.pathname!==new URL(base+path).pathname)throw new IntegrationError('Unexpected Reddit pagination URL');return u.pathname+u.search;}
 return {
 async verify(){const {data:r}=await req(`/ad_accounts/${id}`);return account(r?.id,r?.name,r?.currency,r?.time_zone_id);},
 async list(){const path=`/ad_accounts/${id}/campaigns`;return pages(async cursor=>{const r=cursor?await providerRequest('https://ads-api.reddit.com'+cursor,auth):await req(path);if(!Array.isArray(r.data))throw new IntegrationError('Invalid Reddit campaign response');return {items:r.data.map((v:any)=>({id:v.id,name:v.name,status:v.configured_status})),next:next(r,path)};});},
 async create(input){const s=creationSchemas.reddit.parse(input.settings);return req(`/ad_accounts/${id}/campaigns`,'POST',{data:{name:input.name,configured_status:'PAUSED',objective:s.objective,special_ad_categories:s.specialAdCategories,...(s.fundingInstrumentId?{funding_instrument_id:s.fundingInstrumentId}:{})}});},
 async update(remote,input){return req(`/campaigns/${remoteId(remote)}`,'PATCH',{data:{...(input.name?{name:input.name}:{}),...(input.status?{configured_status:input.status.toUpperCase()}:{})}});},
 async archive(remote){return req(`/campaigns/${remoteId(remote)}`,'PATCH',{data:{configured_status:'ARCHIVED'}});},
 async report(since,until){const path=`/ad_accounts/${id}/reports`;const body={data:{starts_at:since+'T00:00:00Z',ends_at:nextDay(until)+'T00:00:00Z',breakdowns:['CAMPAIGN_ID','DATE'],fields:['SPEND','IMPRESSIONS','CLICKS'],time_zone_id:'UTC'}};const rows=await pages(async cursor=>{const r=cursor?await providerRequest('https://ads-api.reddit.com'+cursor,auth,'POST',body):await req(path,'POST',body);return {items:r.data?.metrics,next:next(r,path)};});return report(rows.map((r:any)=>row(r.campaign_id,r.date,fromMicros(r.spend),r.impressions,r.clicks)),'Reddit daily campaign report in UTC. Spend is account microcurrency / 1e6; conversions and lead events are not inferred from clicks.','UTC');},
 };
}
