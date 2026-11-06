import * as fs from 'node:fs/promises';
import {resolve,relative,isAbsolute,dirname} from 'node:path';
import {database} from './database';

function key(path:string){const root=resolve(process.env.DATA_DIR||'.data');const value=relative(root,resolve(path));if(!value||value==='..'||value.startsWith('../')||isAbsolute(value))throw new Error('Invalid application data path');return value.split('\\').join('/');}
function missing(path:string){return Object.assign(new Error('Application file not found'),{code:'ENOENT',path});}
export async function mkdir(path:string,options?:{recursive?:boolean}){await fs.mkdir(path,options);}
export function readFile(path:string,encoding:'utf8'):Promise<string>;
export function readFile(path:string):Promise<Buffer>;
export async function readFile(path:string,encoding?:'utf8'):Promise<string|Buffer>{
 if(!database)return encoding?fs.readFile(path,encoding):fs.readFile(path);
 const entry=await database.storedFile.findUnique({where:{key:key(path)}});if(!entry)throw missing(path);
 const data=Buffer.from(entry.data);return encoding?data.toString(encoding):data;
}
export async function writeFile(path:string,data:string|Uint8Array,options?:{mode?:number}){
 if(!database)return fs.writeFile(path,data,options);
 const bytes=Buffer.from(data);await database.storedFile.upsert({where:{key:key(path)},create:{key:key(path),data:bytes},update:{data:bytes}});
}
export async function rename(from:string,to:string){
 if(!database)return fs.rename(from,to);
 const source=key(from),destination=key(to);if(source===destination)return;
 await database.$transaction(async tx=>{const entry=await tx.storedFile.findUnique({where:{key:source}});if(!entry)throw missing(from);await tx.storedFile.upsert({where:{key:destination},create:{key:destination,data:entry.data},update:{data:entry.data}});await tx.storedFile.delete({where:{key:source}});});
}
export async function unlink(path:string){if(!database)return fs.unlink(path);const result=await database.storedFile.deleteMany({where:{key:key(path)}});if(!result.count)throw missing(path);}
export async function readdir(path:string):Promise<string[]>{
 if(!database)return fs.readdir(path);
 const prefix=key(path)+'/';const entries=await database.storedFile.findMany({where:{key:{startsWith:prefix}},select:{key:true}});
 return [...new Set(entries.map(entry=>entry.key.slice(prefix.length).split('/')[0]))];
}
/** REA needs a real temporary file. Rehydrate it from durable storage after a restart. */
export async function materialize(path:string){if(!database)return;const data=await readFile(path);await fs.mkdir(dirname(path),{recursive:true});await fs.writeFile(path,data,{mode:0o600});}
