export type Totals = { spend:number;impressions:number;clicks:number;leads:number|null;conversions:number|null;revenue:number|null };
export const divide=(a:number|null,b:number|null):number|null=>a!==null&&b!==null&&b>0?a/b:null;
const sum=(a:number|null,b:number|null)=>a===null||b===null?null:a+b;
export function summarize(rows:Totals[]){
 const t=rows.reduce<Totals>((a,b)=>({spend:a.spend+b.spend,impressions:a.impressions+b.impressions,clicks:a.clicks+b.clicks,leads:sum(a.leads,b.leads),conversions:sum(a.conversions,b.conversions),revenue:sum(a.revenue,b.revenue)}),{spend:0,impressions:0,clicks:0,leads:0,conversions:0,revenue:0});
 return {...t,ctr:divide(t.clicks*100,t.impressions),cpc:divide(t.spend,t.clicks),cpl:divide(t.spend,t.leads),cpa:divide(t.spend,t.conversions),roas:divide(t.revenue,t.spend)};
}
export function delta(current:number|null,previous:number|null){return current===null||previous===null||previous===0?null:(current-previous)/previous*100;}
