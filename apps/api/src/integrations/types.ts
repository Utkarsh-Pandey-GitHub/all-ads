import { z } from 'zod';
export const providerSchema=z.enum(['google','meta','linkedin','openai','taboola','x','microsoft','tiktok','amazon','reddit','snapchat','pinterest','apple','spotify','outbrain']);
export const connectionInput=z.object({
 platform:providerSchema,
 accountId:z.string().min(1).max(100).regex(/^[a-zA-Z0-9_.-]+$/),
 accessToken:z.string().min(8).max(12000).optional(),
 refreshToken:z.string().min(8).max(12000).optional(),
 clientId:z.string().min(3).max(1000).optional(),
 clientSecret:z.string().min(3).max(1000).optional(),
 developerToken:z.string().max(300).optional(),
 consumerKey:z.string().min(3).max(1000).optional(),
 consumerSecret:z.string().min(3).max(2000).optional(),
 tokenSecret:z.string().min(3).max(2000).optional(),
 customerId:z.string().regex(/^\d+$/).optional(),
 region:z.enum(['na','eu','fe']).optional(),
 userAgent:z.string().min(10).max(300).optional(),
 managerId:z.string().regex(/^\d+$/).optional(),
 version:z.string().regex(/^(v\d+(?:\.\d+)?|\d{6}|1\.0|12)$/),
 }).superRefine((c,ctx)=>{
 const issue=(message:string)=>ctx.addIssue({code:'custom',message});
 if(c.accountId.includes('..'))issue('Invalid account ID');
 if(c.platform==='x'){if(!c.accessToken||!c.consumerKey||!c.consumerSecret||!c.tokenSecret)issue('X requires OAuth 1.0a consumer key/secret and access token/secret');return;}
 if(c.platform==='microsoft'&&(!c.developerToken||!c.customerId))issue('Microsoft requires a developer token and manager customer ID');
 if(c.platform==='amazon'&&(!c.clientId||!c.region))issue('Amazon requires an Ads API client ID and region');
 if(c.platform==='reddit'&&!c.userAgent)issue('Reddit requires your application User-Agent descriptor');
 if(['taboola','apple'].includes(c.platform)&&c.clientId&&c.clientSecret)return;
 if(c.refreshToken&&['google','microsoft','amazon','reddit','pinterest','snapchat','spotify'].includes(c.platform)){if(!c.clientId||!c.clientSecret)issue('Refresh tokens require OAuth client ID and secret');}
 else if(!c.accessToken)issue('Provider access token is required');
});
export type Credentials=z.infer<typeof connectionInput>;
export interface RemoteCampaign { id:string; name:string; status:string; budget?:string; }
export interface Account { id:string; name:string; currency:string; timezone:string; }
export interface ReportTask {id:string;since:string;until:string;kind:string}
export interface Report { pending?:ReportTask; rows:Record<string,unknown>[]; currency:string; timezone:string; definition:string; }
export const createSchema=z.object({
 name:z.string().min(3).max(150),
 settings:z.record(z.unknown()).optional(),
 // Provider fields are deliberately explicit, rather than guessed from a shared objective.
 google:z.object({budgetResource:z.string().regex(/^customers\/\d+\/campaignBudgets\/\d+$/),euPolitical:z.enum(['CONTAINS_EU_POLITICAL_ADVERTISING','DOES_NOT_CONTAIN_EU_POLITICAL_ADVERTISING'])}).optional(),
 meta:z.object({objective:z.enum(['OUTCOME_AWARENESS','OUTCOME_TRAFFIC','OUTCOME_ENGAGEMENT','OUTCOME_LEADS','OUTCOME_SALES','OUTCOME_APP_PROMOTION']),specialAdCategories:z.array(z.string().min(1).max(80)).max(8)}).optional(),
 openai:z.object({lifetimeBudgetMicros:z.number().int().min(1000000).max(Number.MAX_SAFE_INTEGER)}).optional(),
});
export type CreateInput=z.infer<typeof createSchema>;
export const updateSchema=z.object({name:z.string().min(3).max(150).optional(),status:z.enum(['active','paused']).optional()}).refine(x=>x.name||x.status,'Choose a name or status change');
export type UpdateInput=z.infer<typeof updateSchema>;
export interface LiveConnector {
 verify():Promise<Account>;
 list():Promise<RemoteCampaign[]>;
 create(input:CreateInput,key:string):Promise<unknown>;
 update(id:string,input:UpdateInput):Promise<unknown>;
 archive(id:string):Promise<unknown>;
 report(since:string,until:string,task?:ReportTask):Promise<Report>;
}
export class IntegrationError extends Error {constructor(message:string,public status=502){super(message);}}
