import {creationSchemas} from '../creation-schemas';
import {providerRequest} from '../http';
import {type Credentials,type RemoteCampaign,type LiveConnector,IntegrationError} from '../types';
import {account,pages,remoteId,report,row,requireVersion,fromMicros} from './common';
export function pinterest(c:Credentials):LiveConnector{
 requireVersion(c.version,['v5']);const id=remoteId(c.accountId),base='https://api.pinterest.com/v5',auth={Authorization:`Bearer ${c.accessToken}`};
 const req=(path:string,method='GET',body?:unknown)=>providerRequest(base+path,auth,method,body);
 const campaignPath=`/ad_accounts/${id}/campaigns`;
 const batch=async(method:string,body:unknown)=>{const r=await req(campaignPath,method,body);if(!Array.isArray(r.items)||r.items.some((i:any)=>i.exceptions?.length||!i.data))throw new IntegrationError('Pinterest rejected a campaign item. Review the native dashboard before retrying.');return r;};
 async function list():Promise<RemoteCampaign[]>{return pages<RemoteCampaign>(async cursor=>{const r=await req(`${campaignPath}?page_size=100${cursor?'&bookmark='+encodeURIComponent(cursor):''}`);return {items:r.items.map((v:any)=>({id:v.id,name:v.name,status:v.status,budget:v.daily_spend_cap?.toString()})),next:r.bookmark||undefined};});}
 return {
 async verify(){const r=await req(`/ad_accounts/${id}`);return account(r.id,r.name,r.currency,r.time_zone||'UTC reporting');},list,
 async create(input){const s=creationSchemas.pinterest.parse(input.settings);return batch('POST',[{name:input.name,objective_type:s.objectiveType,status:'PAUSED',is_campaign_budget_optimization:true,daily_spend_cap:s.dailySpendCapMicros}]);},
 async update(remote,input){return batch('PATCH',[{id:remote,...(input.name?{name:input.name}:{}),...(input.status?{status:input.status.toUpperCase()}:{})}]);},
 async archive(remote){return batch('PATCH',[{id:remote,status:'ARCHIVED'}]);},
 async report(since,until){const campaigns=await list();const rows:Record<string,unknown>[]=[];for(let i=0;i<campaigns.length;i+=100){const q=new URLSearchParams({start_date:since,end_date:until,campaign_ids:campaigns.slice(i,i+100).map(x=>x.id).join(','),columns:'CAMPAIGN_ID,SPEND_IN_MICRO_DOLLAR,TOTAL_IMPRESSION,TOTAL_CLICKTHROUGH',granularity:'DAY'});const data=await req(`${campaignPath}/analytics?${q}`);if(!Array.isArray(data))throw new IntegrationError('Invalid Pinterest analytics response');rows.push(...data.map(r=>row(r.CAMPAIGN_ID,r.DATE,fromMicros(r.SPEND_IN_MICRO_DOLLAR),r.TOTAL_IMPRESSION,r.TOTAL_CLICKTHROUGH)));}return report(rows,'Pinterest daily campaign delivery. SPEND_IN_MICRO_DOLLAR uses account currency microunits / 1e6; TOTAL_CLICKTHROUGH is the provider outbound click metric. Default Pinterest reporting timezone; no lead inference.');},
 };
}
