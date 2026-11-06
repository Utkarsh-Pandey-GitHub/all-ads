import { database } from './database';
import { mkdir, readFile, writeFile, rename } from 'node:fs/promises';
import { resolve } from 'node:path';
import type { Workspace } from '../../../packages/types/src';
const path = resolve(process.env.DATA_DIR || '.data');
let queue:Promise<unknown> = Promise.resolve();
export const empty = ():Workspace => ({businesses:[],strategies:[],campaigns:[],performance:[],audit:[]});
export async function read(org:string):Promise<Workspace> { if(database){const row=await database.workspaceState.findUnique({where:{id:org}});return row?.data as unknown as Workspace || empty();} try { return JSON.parse(await readFile(`${path}/${org}.json`,'utf8')); } catch(e) { if((e as NodeJS.ErrnoException).code==='ENOENT') return empty(); throw e; } }
export function mutate<T>(org:string, fn:(s:Workspace)=>T|Promise<T>):Promise<T> { const job = queue.then(async()=>{const s=await read(org);const result=await fn(s); if(database){await database.workspaceState.upsert({where:{id:org},create:{id:org,data:JSON.parse(JSON.stringify(s))},update:{data:JSON.parse(JSON.stringify(s))}});return result;} await mkdir(path,{recursive:true});await writeFile(`${path}/${org}.tmp`,JSON.stringify(s),{mode:0o600});await rename(`${path}/${org}.tmp`,`${path}/${org}.json`);return result;});queue=job.catch(()=>{});return job; }
