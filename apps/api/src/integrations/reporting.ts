import type { LiveConnection,Performance } from '../../../../packages/types/src';
import { IntegrationError } from './types';
const number=(value:unknown):number|null=>value===undefined||value===null||value===''?null:Number.isFinite(Number(value))?Number(value):null;
export function normalize(c:LiveConnection,rows:Record<string,any>[]):Performance[]{return rows.map(r=>{
 let date:string,campaignId:string,spend:number|null,impressions:number|null,clicks:number|null,conversions:number|null=null,revenue:number|null=null,leads:number|null=null;
 if(c.platform==='google'){date=r.segments?.date;campaignId=String(r.campaign?.id||'');spend=number(r.metrics?.costMicros);if(spend!==null)spend/=1e6;impressions=number(r.metrics?.impressions);clicks=number(r.metrics?.clicks);conversions=number(r.metrics?.conversions);revenue=number(r.metrics?.conversionsValue);}
 else if(c.platform==='meta'){date=r.date_start;campaignId=r.campaign_id;spend=number(r.spend);impressions=number(r.impressions);clicks=number(r.clicks);leads=number(r.actions?.find((x:any)=>x.action_type==='lead')?.value);}
 else if(c.platform==='linkedin'){const d=r.dateRange?.start;date=d?`${d.year}-${String(d.month).padStart(2,'0')}-${String(d.day).padStart(2,'0')}`:'';campaignId=String(r.pivotValues?.[0]||'').split(':').at(-1)||'';spend=number(r.costInLocalCurrency);impressions=number(r.impressions);clicks=number(r.clicks);conversions=number(r.externalWebsiteConversions);leads=number(r.oneClickLeads);}
 else if(c.platform==='taboola'){date=String(r.date||'').slice(0,10);campaignId=String(r.campaign_id||'');spend=number(r.spent);impressions=number(r.impressions);clicks=number(r.clicks);conversions=number(r.cpa_actions_num);revenue=number(r.conversions_value);}
 else if(c.platform==='openai'){date=r.readable_time;campaignId=r.campaign_id;spend=number(r.spend);impressions=number(r.impressions);clicks=number(r.clicks);}
 else if(['x','microsoft','tiktok','amazon','reddit','snapchat','pinterest','apple','spotify','outbrain'].includes(c.platform)){date=String(r.date||'').slice(0,10);campaignId=String(r.campaign_id||'');spend=number(r.spend);impressions=number(r.impressions);clicks=number(r.clicks);leads=number(r.leads);conversions=number(r.conversions);revenue=number(r.revenue);}
 else throw new IntegrationError('No reporting normalization exists for this platform.');
 if(!date||!/^\d{4}-\d{2}-\d{2}$/.test(date)||!campaignId||spend===null||impressions===null||clicks===null||[spend,impressions,clicks,leads,conversions,revenue].some(v=>v!==null&&v<0))throw new IntegrationError('Provider report shape could not be normalized; no reporting data was overwritten.');
 return {id:`provider:${c.id}:${campaignId}:${date}`,connectionId:c.id,platform:c.platform,campaignId,date,currency:c.account.currency,attribution:`${c.platform}: provider-defined; timezone ${c.account.timezone}`,spend,impressions,clicks,leads,conversions,revenue,source:'provider'};
});}
