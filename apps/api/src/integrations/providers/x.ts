import {createHmac,randomBytes} from 'node:crypto';
import {creationSchemas} from '../creation-schemas';
import {providerRequest} from '../http';
import {type Credentials,type RemoteCampaign,type LiveConnector,IntegrationError} from '../types';
import {account,pages,remoteId,report,row,requireVersion,nextDay,accountMidnight,fromMicros} from './common';
const encode=(v:string)=>encodeURIComponent(v).replace(/[!'()*]/g,x=>'%'+x.charCodeAt(0).toString(16).toUpperCase());
export function oauth1(c:Credentials,url:string,method:string,nonce=randomBytes(16).toString('hex'),timestamp=String(Math.floor(Date.now()/1000))){
 const oauth:Record<string,string>={oauth_consumer_key:c.consumerKey!,oauth_nonce:nonce,oauth_signature_method:'HMAC-SHA1',oauth_timestamp:timestamp,oauth_token:c.accessToken!,oauth_version:'1.0'};
 const u=new URL(url);const parameters=[...u.searchParams.entries(),...Object.entries(oauth)].map(([k,v])=>[encode(k),encode(v)]).sort(([a,av],[b,bv])=>a<b?-1:a>b?1:av<bv?-1:av>bv?1:0).map(([k,v])=>k+'='+v).join('&');
 const signatureBase=method.toUpperCase()+'&'+encode(u.origin+u.pathname)+'&'+encode(parameters);oauth.oauth_signature=createHmac('sha1',encode(c.consumerSecret!)+'&'+encode(c.tokenSecret!)).update(signatureBase).digest('base64');return 'OAuth '+Object.entries(oauth).sort().map(([k,v])=>`${encode(k)}="${encode(v)}"`).join(', ');
}
export function xAds(c:Credentials,timezone?:string):LiveConnector{
 requireVersion(c.version,['12']);const id=remoteId(c.accountId),base='https://ads-api.x.com/12';
 const req=(path:string,method='GET',values?:Record<string,string>)=>{const u=new URL(base+path);for(const [k,v] of Object.entries(values||{}))u.searchParams.set(k,v);return providerRequest(u.href,{Authorization:oauth1(c,u.href,method)},method);};
 async function list():Promise<RemoteCampaign[]>{return pages<RemoteCampaign>(async cursor=>{const r=await req(`/accounts/${id}/campaigns?count=1000${cursor?'&cursor='+encodeURIComponent(cursor):''}`);if(!Array.isArray(r.data))throw new IntegrationError('Invalid X campaigns response');return {items:r.data.map((v:any)=>({id:v.id,name:v.name,status:v.entity_status,budget:v.daily_budget_amount_local_micro?.toString()})),next:r.next_cursor||undefined};});}
 return {
 async verify(){const {data:r}=await req(`/accounts/${id}`);return account(r?.id,r?.name,r?.currency,r?.timezone);},list,
 async create(input){const s=creationSchemas.x.parse(input.settings);return req(`/accounts/${id}/campaigns`,'POST',{name:input.name,funding_instrument_id:s.fundingInstrumentId,daily_budget_amount_local_micro:String(s.dailyBudgetMicros),entity_status:'PAUSED',budget_optimization:'LINE_ITEM'});},
 async update(remote,input){return req(`/accounts/${id}/campaigns/${remoteId(remote)}`,'PUT',{...(input.name?{name:input.name}:{}),...(input.status?{entity_status:input.status.toUpperCase()}:{})});},
 async archive(remote){return req(`/accounts/${id}/campaigns/${remoteId(remote)}`,'DELETE');},
 async report(since,until){const zone=timezone||(await this.verify()).timezone;if(Date.parse(until)-Date.parse(since)>6*86400000)throw new IntegrationError('X synchronous reporting supports at most seven days per request. Select a shorter range.',400);const campaigns=await list();const rows:Record<string,unknown>[]=[];const days=Math.round((Date.parse(until)-Date.parse(since))/86400000)+1;for(let i=0;i<campaigns.length;i+=20){const r=await req(`/stats/accounts/${id}`,'GET',{entity:'CAMPAIGN',entity_ids:campaigns.slice(i,i+20).map(v=>v.id).join(','),start_time:accountMidnight(since,zone),end_time:accountMidnight(nextDay(until),zone),granularity:'DAY',metric_groups:'ENGAGEMENT,BILLING',placement:'ALL_ON_TWITTER'});if(!Array.isArray(r.data))throw new IntegrationError('Invalid X analytics response');for(const item of r.data){const segments=item.id_data;if(!Array.isArray(segments)||segments.length!==1)throw new IntegrationError('Unexpected segmented X analytics response');const m=segments[0].metrics;for(let d=0;d<days;d++){const date=new Date(Date.parse(since+'T00:00:00Z')+d*86400000).toISOString().slice(0,10);if(![m.billed_charge_local_micro,m.impressions,m.clicks].every(v=>Array.isArray(v)&&v.length===days))throw new IntegrationError('Incomplete X daily metric arrays');rows.push(row(item.id,date,fromMicros(m.billed_charge_local_micro[d]),m.impressions[d],m.clicks[d]));}}}return report(rows,'X campaign/day engagement and estimated billing; billed_charge_local_micro / 1e6. ALL_ON_TWITTER placement only, account timezone. Spend can be restated; no conversion or lead inference.');},
 };
}
