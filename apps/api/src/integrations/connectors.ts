import {creationSchemas} from './creation-schemas';
import {outbrain} from './providers/outbrain';
import {snapchat} from './providers/snapchat';
import {pinterest} from './providers/pinterest';
import {reddit} from './providers/reddit';
import {xAds} from './providers/x';
import {tiktok} from './providers/tiktok';
import {spotify} from './providers/spotify';
import {apple} from './providers/apple';
import {microsoft} from './providers/microsoft';
import {amazon} from './providers/amazon';
import { providerRequest, cursorPages } from './http';
import { type Credentials,type LiveConnector,type CreateInput,type UpdateInput,type Account,IntegrationError } from './types';
const safe=(id:string)=>{if(!/^[a-zA-Z0-9_.-]+$/.test(id)||id.includes('..'))throw new IntegrationError('Invalid remote identifier',400);return id;};
export function connector(c:Credentials,knownAccount?:Account):LiveConnector {
 if(!c.accessToken)throw new IntegrationError('Access token unavailable; reconnect the account',401);
 if(c.platform==='snapchat')return snapchat(c,knownAccount?.timezone);
 if(c.platform==='x')return xAds(c,knownAccount?.timezone);
 const modular={pinterest,reddit,tiktok,spotify,apple,microsoft,amazon,outbrain};
 if(c.platform in modular)return modular[c.platform as keyof typeof modular](c);
 const id=safe(c.accountId);const auth={Authorization:`Bearer ${c.accessToken}`};
 if(c.platform==='google'){
  if(!/^v\d+$/.test(c.version)||!/^\d+$/.test(id))throw new IntegrationError('Google requires a numeric customer ID and version such as v26',400);
  const base=`https://googleads.googleapis.com/${c.version}/customers/${id}`;
  const headers={...auth,...(c.developerToken?{'developer-token':c.developerToken}:{}),...(c.managerId?{'login-customer-id':c.managerId}:{})};
  const req=(path:string,body:unknown)=>providerRequest(base+path,headers,'POST',body);
  async function search(query:string){const rows:any[]=[];let token:string|undefined;do{const page=await req('/googleAds:search',{query,...(token?{pageToken:token}:{})});if(!Array.isArray(page.results)&&page.results!==undefined)throw new IntegrationError('Invalid Google response');rows.push(...page.results||[]);token=page.nextPageToken;if(rows.length>100000)throw new IntegrationError('Query too large');}while(token);return rows;}
  return {
   async verify(){const [r]=await search('SELECT customer.id, customer.descriptive_name, customer.currency_code, customer.time_zone FROM customer LIMIT 1');if(!r?.customer)throw new IntegrationError('Account not accessible');return {id:String(r.customer.id),name:r.customer.descriptiveName||id,currency:r.customer.currencyCode,timezone:r.customer.timeZone};},
   async list(){return (await search("SELECT campaign.id, campaign.name, campaign.status, campaign_budget.amount_micros FROM campaign WHERE campaign.status != 'REMOVED' ORDER BY campaign.id")).map(r=>({id:String(r.campaign.id),name:r.campaign.name,status:r.campaign.status,budget:r.campaignBudget?.amountMicros}));},
   async create(input:CreateInput){if(!input.google||!input.google.budgetResource.startsWith(`customers/${id}/`))throw new IntegrationError('Choose an existing budget resource from this Google customer',400);return req('/campaigns:mutate',{operations:[{create:{name:input.name,status:'PAUSED',advertisingChannelType:'SEARCH',campaignBudget:input.google.budgetResource,manualCpc:{},containsEuPoliticalAdvertising:input.google.euPolitical}}]});},
   async update(remote:string,input:UpdateInput){const resourceName=`customers/${id}/campaigns/${safe(remote)}`;return req('/campaigns:mutate',{operations:[{update:{resourceName,...(input.name?{name:input.name}:{}),...(input.status?{status:input.status.toUpperCase()}:{})},updateMask:[input.name?'name':'',input.status?'status':''].filter(Boolean).join(',')}]});},
   async archive(remote:string){return req('/campaigns:mutate',{operations:[{remove:`customers/${id}/campaigns/${safe(remote)}`} ]});},
   async report(since,until){return {rows:await search(`SELECT segments.date, campaign.id, campaign.name, metrics.cost_micros, metrics.impressions, metrics.clicks, metrics.conversions, metrics.conversions_value FROM campaign WHERE segments.date BETWEEN '${since}' AND '${until}'`),currency:'account',timezone:'account',definition:'Google conversions and conversion value; cost_micros / 1e6. Conversions are not automatically leads.'};},
  };
 }
 if(c.platform==='meta'){
  if(!/^v\d+\.0$/.test(c.version)||!/^\d+$/.test(id.replace(/^act_/,'')))throw new IntegrationError('Meta requires an ad account ID and supported Graph version',400);
  const base=`https://graph.facebook.com/${c.version}`;const account='act_'+id.replace(/^act_/,'');
  const req=(path:string,method='GET',body?:unknown)=>providerRequest(base+path,auth,method,body);
  return {
   async verify(){const r=await req(`/${account}?fields=id,name,currency,timezone_name`);return {id:r.id,name:r.name,currency:r.currency,timezone:r.timezone_name};},
   async list(){return (await cursorPages(`${base}/${account}/campaigns?fields=id,name,status,daily_budget,lifetime_budget&limit=100`,u=>providerRequest(u,auth))).map(r=>({id:r.id,name:r.name,status:r.status,budget:r.daily_budget||r.lifetime_budget}));},
   async create(input){if(!input.meta)throw new IntegrationError('Meta objective and special-ad category declarations are required',400);return req(`/${account}/campaigns`,'POST',{name:input.name,objective:input.meta.objective,special_ad_categories:input.meta.specialAdCategories,status:'PAUSED',buying_type:'AUCTION'});},
   async update(remote,input){return req(`/${safe(remote)}`,'POST',{...(input.name?{name:input.name}:{}),...(input.status?{status:input.status.toUpperCase()}:{})});},
   async archive(remote){return req(`/${safe(remote)}`,'POST',{status:'ARCHIVED'});},
   async report(since,until){const q=new URLSearchParams({level:'campaign',time_increment:'1',time_range:JSON.stringify({since,until}),fields:'campaign_id,campaign_name,date_start,date_stop,spend,impressions,clicks,actions,action_values,account_currency',limit:'100'});return {rows:await cursorPages(`${base}/${account}/insights?${q}`,u=>providerRequest(u,auth)),currency:'account',timezone:'account',definition:'Meta actions retain their action_type; attribution uses account/provider defaults. Missing action types are unavailable, not zero.'};},
  };
 }
 if(c.platform==='linkedin'){
  if(!/^\d{6}$/.test(c.version)||!/^\d+$/.test(id))throw new IntegrationError('LinkedIn requires numeric account ID and YYYYMM version',400);
  const base='https://api.linkedin.com/rest';const headers={...auth,'LinkedIn-Version':c.version,'X-Restli-Protocol-Version':'2.0.0'};const account=`/adAccounts/${id}`;
  const req=(path:string,method='GET',body?:unknown,extra={})=>providerRequest(base+path,{...headers,...extra},method,body);
  return {
   async verify(){const r=await req(account);return {id:String(r.id),name:r.name,currency:r.currency,timezone:'provider reporting dates'};},
   async list(){return (await cursorPages(`${base}${account}/adCampaigns?q=search&pageSize=100`,u=>providerRequest(u,headers),'elements')).map(r=>({id:String(r.id),name:r.name,status:r.status,budget:r.dailyBudget?.amount}));},
   async create(input){const settings=creationSchemas.linkedin.parse(input.settings);const group=await req(`${account}/adCampaignGroups/${safe(settings.campaignGroupId)}`);if(group.account&&group.account!==`urn:li:sponsoredAccount:${id}`)throw new IntegrationError('LinkedIn campaign group belongs to another account',403);const customer=await req(account);if(customer.currency!==settings.currency)throw new IntegrationError('Campaign budget currency must match the LinkedIn account',400);return req(`${account}/adCampaigns`,'POST',{account:`urn:li:sponsoredAccount:${id}`,campaignGroup:`urn:li:sponsoredCampaignGroup:${settings.campaignGroupId}`,name:input.name,status:'PAUSED',type:'SPONSORED_UPDATES',objectiveType:'WEBSITE_VISITS',costType:'CPC',creativeSelection:'OPTIMIZED',dailyBudget:{amount:String(settings.dailyBudget),currencyCode:settings.currency},unitCost:{amount:String(settings.cpcBid),currencyCode:settings.currency},locale:{country:settings.localeCountry,language:settings.localeLanguage},targetingCriteria:{include:{and:[{or:{'urn:li:adTargetingFacet:locations':settings.locationUrns}}]}},offsiteDeliveryEnabled:false,audienceExpansionEnabled:false,runSchedule:{start:Date.parse(settings.startTime)}});},
   async update(remote,input){return req(`${account}/adCampaigns/${safe(remote)}`,'POST',{patch:{$set:{...(input.name?{name:input.name}:{}),...(input.status?{status:input.status.toUpperCase()}:{})}}},{'X-RestLi-Method':'PARTIAL_UPDATE'});},
   async archive(remote){return req(`${account}/adCampaigns/${safe(remote)}`,'DELETE');},
   async report(since,until){const date=(s:string)=>{const [year,month,day]=s.split('-').map(Number);return `(year:${year},month:${month},day:${day})`;};const q=`q=analytics&pivot=CAMPAIGN&timeGranularity=DAILY&dateRange=(start:${date(since)},end:${date(until)})&accounts=List(urn%3Ali%3AsponsoredAccount%3A${id})&fields=dateRange,pivotValues,impressions,clicks,costInLocalCurrency,externalWebsiteConversions,oneClickLeads`;const r=await req('/adAnalytics?'+q);if(!Array.isArray(r.elements))throw new IntegrationError('Invalid LinkedIn analytics response');if(r.paging?.total>r.elements.length||r.elements.length>=15000)throw new IntegrationError('LinkedIn analytics result exceeds its synchronous row limit; narrow the reporting dates.');return {rows:r.elements,currency:'account',timezone:'provider reporting dates',definition:'oneClickLeads are LinkedIn lead-form leads; externalWebsiteConversions are a separate conversion definition. Demographic reports may be approximate.'};},
  };
 }
 if(c.platform==='taboola'){
  if(c.version!=='1.0')throw new IntegrationError('Taboola uses API version 1.0',400);
  const base='https://backstage.taboola.com/backstage/api/1.0';
  const req=(path:string,method='GET',body?:unknown)=>providerRequest(base+path,auth,method,body);
  async function list(){const data=await req(`/${id}/campaigns/`);if(!Array.isArray(data.results))throw new IntegrationError('Unexpected Taboola campaign response');if(data.metadata?.total>data.results.length)throw new IntegrationError('Taboola returned a partial campaign list; narrow the account before syncing');return data.results.map((r:any)=>({id:String(r.id),name:r.name,status:r.is_active?'ACTIVE':'PAUSED',budget:r.daily_cap===undefined?undefined:String(r.daily_cap)}));}
  return {
   async verify(){const r=await req('/users/current/account');if(r.account_id!==id)throw new IntegrationError('Use the primary advertiser account for these Taboola credentials; network account discovery is not implemented',403);await list();return {id:r.account_id,name:r.name,currency:r.currency,timezone:'Taboola account reporting timezone'};},
   list,
   async create(input){const settings=creationSchemas.taboola.parse(input.settings);return req(`/${id}/campaigns/`,'POST',{name:input.name,branding_text:settings.brandingText,cpc:settings.cpc,spending_limit:settings.spendingLimit,spending_limit_model:settings.spendingLimitModel,bid_strategy:'FIXED',marketing_objective:'DRIVE_WEBSITE_TRAFFIC',is_active:false,country_targeting:{type:'INCLUDE',value:settings.countries}});},
   async update(remote,input){return req(`/${id}/campaigns/${safe(remote)}`,'POST',{...(input.name?{name:input.name}:{}),...(input.status?{is_active:input.status==='active'}:{})});},
   async archive(remote){return req(`/${id}/campaigns/${safe(remote)}`,'DELETE');},
   async report(since,until){const campaigns=await list();if(campaigns.length>40)throw new IntegrationError('Select an account with at most 40 campaigns for this manual sync',422);const rows:Record<string,unknown>[]=[];for(let offset=0;offset<campaigns.length;offset+=4){const pages=await Promise.all(campaigns.slice(offset,offset+4).map(async(c:any)=>{const q=new URLSearchParams({start_date:since,end_date:until,campaign:c.id});const report=await req(`/${id}/reports/campaign-summary/dimensions/day?${q}`);if(!Array.isArray(report.results)||report.recordCount>report.results.length)throw new IntegrationError('Taboola report is incomplete; narrow the reporting period');return report.results.map((r:any)=>({...r,campaign_id:c.id,campaign_name:c.name}));}));rows.push(...pages.flat());}return {rows,currency:'account',timezone:'account',definition:'Taboola campaign/day spend and delivery; cpa_actions_num is provider-defined conversions, not leads. Clicks and conversions can be restated.'};},
  };
 }
 if(c.platform!=='openai')throw new IntegrationError('This provider does not have a verified campaign adapter.',422);
 if(c.version!=='v1')throw new IntegrationError('ChatGPT Ads requires v1',400);
 const base='https://api.ads.openai.com/v1';const req=(path:string,method='GET',body?:unknown,extra={})=>providerRequest(base+path,{...auth,...extra},method,body);
 return {
  async verify(){const r=await req('/ad_account');if(r.id!==id)throw new IntegrationError('Ads API key belongs to a different advertiser account',403);return {id:r.id,name:r.name,currency:r.currency_code,timezone:r.timezone};},
  async list(){return (await cursorPages(base+'/campaigns?limit=100',u=>providerRequest(u,auth))).map(r=>({id:r.id,name:r.name,status:r.status,budget:String(r.budget?.lifetime_spend_limit_micros||'')}));},
  async create(input,key){if(!input.openai)throw new IntegrationError('ChatGPT Ads lifetime budget in micros is required',400);return req('/campaigns','POST',{name:input.name,status:'paused',bidding_type:'impressions',budget:{lifetime_spend_limit_micros:input.openai.lifetimeBudgetMicros}},{'Idempotency-Key':key});},
  async update(remote,input){return req(`/campaigns/${safe(remote)}`,'POST',input);},
  async archive(remote){return req(`/campaigns/${safe(remote)}/archive`,'POST',{});},
  async report(since,until){const q=new URLSearchParams({aggregation_level:'campaign',time_granularity:'daily',limit:'100'});q.append('time_ranges[]',JSON.stringify({type:'date_range',since,until}));for(const f of ['campaign.id','campaign.name','metadata.readable_time','campaign.spend','campaign.impressions','campaign.clicks'])q.append('fields[]',f);return {rows:await cursorPages(base+'/ad_account/insights?'+q,u=>providerRequest(u,auth)),currency:'account',timezone:'account',definition:'ChatGPT Ads delivery metrics. Leads and revenue are not requested; attribution must be configured separately.'};},
 };
}
