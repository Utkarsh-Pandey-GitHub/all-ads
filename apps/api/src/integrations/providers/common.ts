import {DateTime} from 'luxon';
import {IntegrationError,type RemoteCampaign,type Report} from '../types';
export const remoteId=(id:string)=>{if(!/^[a-zA-Z0-9_.:-]+$/.test(id)||id.includes('..'))throw new IntegrationError('Invalid remote identifier',400);return encodeURIComponent(id);};
export const missing=(message:string):never=>{throw new IntegrationError(message,400);};
export const unsupported=(message:string):never=>{throw new IntegrationError(message,422);};
export const nextDay=(date:string)=>new Date(Date.parse(date+'T00:00:00Z')+86400000).toISOString().slice(0,10);
export async function pages<T>(load:(cursor?:string)=>Promise<{items:T[];next?:string}>){const result:T[]=[];const seen=new Set<string>();let cursor:string|undefined;for(let i=0;i<100;i++){const page=await load(cursor);if(!Array.isArray(page.items))throw new IntegrationError('Invalid provider list response');result.push(...page.items);if(result.length>100000)throw new IntegrationError('Provider response exceeds row limit');if(!page.next)return result;if(seen.has(page.next))throw new IntegrationError('Provider repeated pagination cursor');seen.add(page.next);cursor=page.next;}throw new IntegrationError('Provider pagination exceeds 100 pages; narrow the account or date range.');}
export const account=(id:unknown,name:unknown,currency:unknown,timezone:unknown)=>({id:String(id||''),name:String(name||id||''),currency:String(currency||''),timezone:String(timezone||'Provider account reporting timezone')});
export const row=(campaignId:unknown,date:unknown,spend:unknown,impressions:unknown,clicks:unknown,more:Record<string,unknown>={})=>({campaign_id:String(campaignId||''),date:String(date||'').slice(0,10),spend,impressions,clicks,...more});
export const report=(rows:Record<string,unknown>[],definition:string,timezone='account'):Report=>({rows,currency:'account',timezone,definition});
export function requireVersion(version:string,allowed:string[]){if(!allowed.includes(version))throw new IntegrationError(`Unsupported API version. Supported: ${allowed.join(', ')}`,400);}
export function assertBatch(data:any){if(data.errors?.length||data.PartialErrors?.length||data.request_status&&String(data.request_status).toLowerCase()!=='success')throw new IntegrationError('Provider rejected one or more requested operations. No automatic retry was sent.');return data;}

export function accountMidnight(date:string,zone:string){const value=DateTime.fromISO(date,{zone}).startOf('day');if(!value.isValid)throw new IntegrationError('The provider account timezone is unavailable or invalid. Reconnect the account.');return value.toUTC().toISO({suppressMilliseconds:true})!;}

export const fromMicros=(v:unknown)=>v===undefined||v===null||v===''?undefined:Number(v)/1e6;
