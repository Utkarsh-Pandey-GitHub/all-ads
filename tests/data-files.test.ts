import {beforeEach,afterEach,expect,it,vi} from 'vitest';
import * as fs from 'node:fs/promises';
import {join} from 'node:path';
const {files,db}=vi.hoisted(()=>{
 const files=new Map<string,Uint8Array>();
 const storedFile={
  findUnique:async({where}:any)=>files.has(where.key)?{key:where.key,data:files.get(where.key)}:null,
  upsert:async({where,create,update}:any)=>{files.set(where.key,new Uint8Array(files.has(where.key)?update.data:create.data));},
  delete:async({where}:any)=>{files.delete(where.key);},
  deleteMany:async({where}:any)=>({count:files.delete(where.key)?1:0}),
  findMany:async({where}:any)=>[...files.keys()].filter(key=>key.startsWith(where.key.startsWith)).map(key=>({key})),
 };
 const db={storedFile,$transaction:async(fn:any)=>fn({storedFile})};return {files,db};
});
vi.mock('../apps/api/src/database',()=>({database:db}));
import {writeFile,readFile,rename,readdir,materialize,unlink} from '../apps/api/src/data-files';
let root:string;
beforeEach(async()=>{root=await fs.mkdtemp('/tmp/adops-durable-files-');vi.stubEnv('DATA_DIR',root);files.clear();});
afterEach(async()=>{await fs.rm(root,{recursive:true,force:true});vi.unstubAllEnvs();});
it('restores package bytes for REA after the ephemeral disk disappears',async()=>{
 const path=join(root,'analysis','org','artifacts','package','package.apk');const data=Buffer.from([80,75,3,4,0,255]);
 await writeFile(path,data);await fs.rm(root,{recursive:true,force:true});
 expect(await readFile(path)).toEqual(data);await materialize(path);expect(await fs.readFile(path)).toEqual(data);
});
it('keeps checkpoint replacement and organization directory listings in durable storage',async()=>{
 const folder=join(root,'analysis','org-a','job-a');await writeFile(join(folder,'job.tmp'),'{"stage":"writing"}');await rename(join(folder,'job.tmp'),join(folder,'job.json'));
 await writeFile(join(root,'analysis','org-b','job-b','job.json'),'{}');await fs.rm(root,{recursive:true,force:true});
 expect(JSON.parse(await readFile(join(folder,'job.json'),'utf8')).stage).toBe('writing');expect(await readdir(join(root,'analysis','org-a'))).toEqual(['job-a']);
 await expect(readFile(join(folder,'job.tmp'))).rejects.toMatchObject({code:'ENOENT'});await unlink(join(folder,'job.json'));await expect(readFile(join(folder,'job.json'))).rejects.toMatchObject({code:'ENOENT'});
});
it('rejects paths outside the application data directory',async()=>{
 await expect(writeFile(join(root,'..','outside'),'private')).rejects.toThrow('Invalid application data path');expect(files.size).toBe(0);
});
