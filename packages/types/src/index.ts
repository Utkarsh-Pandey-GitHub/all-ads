import type {PlatformId} from './platforms';
export type Platform=PlatformId;
export * from './platforms';
export interface Source { url:string; label:string; verified:boolean }
export interface Business { analysisJobId?:string; id:string; name:string; url:string; description:string; audience:string; approved:boolean; sources:Source[] }
export interface Strategy { id:string; businessId:string; version:number; mode?:'demo'|'ai'; decision?:{choice:string;confidence:number;model:string}; generationModel?:string; approved:boolean; positioning:string; channels:{platform:Platform; share:number; reason:string}[]; assumptions:string[] }
export interface Campaign { id:string; name:string; platform:Platform; strategyId:string; budget:number; creativeIds?:string[]; status:'draft'|'active'|'paused'|'archived'; mode:'demo'|'live'; headline:string; landingUrl:string }
export interface Performance { id:string; campaignId:string; platform:Platform; date:string; currency:string; attribution:string; spend:number; impressions:number; clicks:number; leads:number|null; conversions:number|null; revenue:number|null; source:'demo'|'import'|'provider'; connectionId?:string }
export interface LiveConnection { id:string; platform:Platform; account:{id:string;name:string;currency:string;timezone:string}; sealed:string; version:string; connectedAt:string; lastSync?:string; campaigns:{id:string;name:string;status:string;budget?:string}[]; reportTask?:{id:string;since:string;until:string;kind:string}; report?:{rows:Record<string,unknown>[];currency:string;timezone:string;definition:string;since:string;until:string;fetchedAt:string} }
export interface LiveOperation { key:string;connectionId:string;fingerprint:string;status:'pending'|'completed'|'uncertain';at:string;result?:unknown }
export interface Creative { id:string;strategyId:string;businessId:string;name:string;headline:string;body:string;cta:string;origin:'upload'|'generated';mode:'ai'|'manual'|'demo';width:number;height:number;createdAt:string;approved:boolean;mimeType:string;size:number;model?:string;platforms:Platform[] }
export interface Workspace { creatives?:Creative[]; liveConnections?:LiveConnection[];liveOperations?:LiveOperation[]; businesses:Business[]; strategies:Strategy[]; campaigns:Campaign[]; performance:Performance[]; audit:{action:string; at:string}[] }
export interface Capabilities { campaignCreate:boolean; campaignUpdate:boolean; reporting:boolean; publish:boolean; reason:string }
export interface AdvertisingConnector { platform:Platform; capabilities:Capabilities; listCampaigns(accountId:string):Promise<Campaign[]>; }

export * from "./analysis";

export * from "./integration-specs";
