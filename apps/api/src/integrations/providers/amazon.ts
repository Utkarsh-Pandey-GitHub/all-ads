import {creationSchemas} from '../creation-schemas';
import {providerRequest} from '../http';
import {type Credentials,type LiveConnector,IntegrationError} from '../types';
import {account,pages,remoteId,report,row,requireVersion} from './common';
import {downloadReport} from './download';
export function amazon(c:Credentials):LiveConnector{
 requireVersion(c.version,['v3']);const base={na:'https://advertising-api.amazon.com',eu:'https://advertising-api-eu.amazon.com',fe:'https://advertising-api-fe.amazon.com'}[c.region!];if(!base)throw new IntegrationError('Choose an Amazon advertising region',400);
 const auth={Authorization:`Bearer ${c.accessToken}`,'Amazon-Advertising-API-ClientId':c.clientId!,'Amazon-Advertising-API-Scope':c.accountId};const campaignHeaders={...auth,Accept:'application/vnd.spCampaign.v3+json','Content-Type':'application/vnd.spCampaign.v3+json',Prefer:'return=representation'};
 const req=(p:string,method='GET',body?:unknown,headers:Record<string,string>=auth)=>providerRequest(base+p,headers,method,body);
 const batch=async(method:string,campaigns:unknown[])=>{const r=await req('/sp/campaigns',method,{campaigns},campaignHeaders);if(r.campaigns?.error?.length||!Array.isArray(r.campaigns?.success)||r.campaigns.success.length!==campaigns.length)throw new IntegrationError('Amazon rejected one or more campaign items. Check the native manager before retrying.');return r;};
 return {
 async verify(){const r=await req('/v2/profiles');if(!Array.isArray(r))throw new IntegrationError('Invalid Amazon profiles response');const p=r.find(v=>String(v.profileId)===c.accountId);if(!p)throw new IntegrationError('Amazon profile not accessible in the selected region',403);return account(p.profileId,p.accountInfo?.name||p.profileId,p.currencyCode,p.timezone);},
 async list(){return pages(async cursor=>{const r=await req('/sp/campaigns/list','POST',{maxResults:1000,...(cursor?{nextToken:cursor}:{})},campaignHeaders);if(!Array.isArray(r.campaigns))throw new IntegrationError('Invalid Amazon campaign response');return {items:r.campaigns.map((v:any)=>({id:String(v.campaignId),name:v.name,status:v.state,budget:v.budget?.budget?.toString()})),next:r.nextToken||undefined};});},
 async create(input){const s=creationSchemas.amazon.parse(input.settings);return batch('POST',[{name:input.name,state:'PAUSED',targetingType:s.targetingType,startDate:s.startDate,budget:{budgetType:'DAILY',budget:s.dailyBudget},dynamicBidding:{strategy:'LEGACY_FOR_SALES'}}]);},
 async update(remote,input){return batch('PUT',[{campaignId:remote,...(input.name?{name:input.name}:{}),...(input.status?{state:input.status==='active'?'ENABLED':'PAUSED'}:{})}]);},
 async archive(remote){return batch('PUT',[{campaignId:remote,state:'ARCHIVED'}]);},
 async report(since,until,task){
  let id=task?.kind==='amazon'&&task.since===since&&task.until===until?task.id:undefined;
  if(!id){const r=await req('/reporting/reports','POST',{name:'AdOps campaign daily',startDate:since,endDate:until,configuration:{adProduct:'SPONSORED_PRODUCTS',groupBy:['campaign'],columns:['date','campaignId','impressions','clicks','cost','purchases14d'],reportTypeId:'spCampaigns',timeUnit:'DAILY',format:'GZIP_JSON'}},{...auth,'Content-Type':'application/vnd.createasyncreportrequest.v3+json'});if(typeof r.reportId!=='string')throw new IntegrationError('Amazon did not return a report ID');return {...report([],'Amazon report generation is pending.'),pending:{id:r.reportId,since,until,kind:'amazon'}};}
  const r=await req('/reporting/reports/'+remoteId(id));if(['PENDING','PROCESSING'].includes(r.status))return {...report([],'Amazon report generation is pending.'),pending:{id,since,until,kind:'amazon'}};
  if(r.status!=='COMPLETED'||typeof r.url!=='string')throw new IntegrationError('Amazon report failed or expired. Start a new report request.');
  const content=await downloadReport(r.url,['amazonaws.com']);let rows:any;try{rows=JSON.parse(content);}catch{throw new IntegrationError('Invalid Amazon report JSON');}if(!Array.isArray(rows))throw new IntegrationError('Invalid Amazon campaign report rows');return report(rows.map(r=>row(r.campaignId,r.date,r.cost,r.impressions,r.clicks,{conversions:r.purchases14d})),'Amazon Sponsored Products campaign/day reporting in profile timezone. Cost in account currency; purchases14d is a 14-day purchase count, not leads. Sponsored Brands, Display and DSP are not included in this report.');
 },
 };
}
