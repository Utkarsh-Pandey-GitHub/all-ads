import {creationSchemas} from '../creation-schemas';
import {providerRequest} from '../http';
import {type Credentials,type LiveConnector,IntegrationError} from '../types';
import {account,pages,remoteId,report,row,requireVersion} from './common';
export function tiktok(c:Credentials):LiveConnector{
 requireVersion(c.version,['v1.3']);const base='https://business-api.tiktok.com/open_api/v1.3',headers={'Access-Token':c.accessToken!};
 const req=async(path:string,method='GET',body?:unknown)=>{const r=await providerRequest(base+path,headers,method,body);if(r.code!==0)throw new IntegrationError(`TikTok rejected the request (code ${Number(r.code)||'unknown'}). Check advertiser permissions and provider fields.`);return r.data;};
 const get=(path:string,q:Record<string,string>)=>req(path+'?'+new URLSearchParams(q));
 const status=(remote:string,status:string)=>req('/campaign/status/update/','POST',{advertiser_id:c.accountId,campaign_ids:[remote],operation_status:status});
 return {
 async verify(){const r=await get('/advertiser/info/',{advertiser_ids:JSON.stringify([c.accountId]),fields:JSON.stringify(['advertiser_id','name','currency','timezone'])});const v=r.list?.find((x:any)=>String(x.advertiser_id)===c.accountId);if(!v)throw new IntegrationError('TikTok advertiser not accessible');return account(v.advertiser_id,v.name,v.currency,v.timezone);},
 async list(){return pages(async cursor=>{const page=Number(cursor||'1');const r=await get('/campaign/get/',{advertiser_id:c.accountId,page:String(page),page_size:'100'});if(!Array.isArray(r.list)||!r.page_info)throw new IntegrationError('Invalid TikTok campaign response');return {items:r.list.map((v:any)=>({id:v.campaign_id,name:v.campaign_name,status:v.operation_status,budget:v.budget?.toString()})),next:page<r.page_info.total_page?String(page+1):undefined};});},
 async create(input){const s=creationSchemas.tiktok.parse(input.settings);return req('/campaign/create/','POST',{advertiser_id:c.accountId,campaign_name:input.name,objective_type:s.objective,budget_mode:s.budgetMode,budget:s.budget,operation_status:'DISABLE'});},
 async update(remote,input){const results:unknown[]=[];if(input.name)results.push(await req('/campaign/update/','POST',{advertiser_id:c.accountId,campaign_id:remote,campaign_name:input.name}));if(input.status)results.push(await status(remote,input.status==='active'?'ENABLE':'DISABLE'));return {results};},
 async archive(remote){return status(remote,'DELETE');},
 async report(since,until){const rows=await pages(async cursor=>{const page=Number(cursor||'1');const r=await get('/report/integrated/get/',{advertiser_id:c.accountId,report_type:'BASIC',data_level:'AUCTION_CAMPAIGN',dimensions:JSON.stringify(['campaign_id','stat_time_day']),metrics:JSON.stringify(['spend','impressions','clicks','conversion']),start_date:since,end_date:until,page:String(page),page_size:'1000'});if(!Array.isArray(r.list)||!r.page_info)throw new IntegrationError('Invalid TikTok report response');return {items:r.list,next:page<r.page_info.total_page?String(page+1):undefined};});return report(rows.map((r:any)=>row(r.dimensions?.campaign_id,r.dimensions?.stat_time_day,r.metrics?.spend,r.metrics?.impressions,r.metrics?.clicks,{conversions:r.metrics?.conversion})),'TikTok BASIC AUCTION_CAMPAIGN daily reporting in advertiser timezone. Conversion is the selected provider optimization event; it is not automatically a lead.');},
 };
}
