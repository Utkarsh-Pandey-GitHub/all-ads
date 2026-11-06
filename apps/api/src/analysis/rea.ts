import {Client} from '@modelcontextprotocol/sdk/client/index.js';
import {StdioClientTransport} from '@modelcontextprotocol/sdk/client/stdio.js';
import {dirname,resolve} from 'node:path';
import {writeFile,mkdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {writeFile as persistFile} from '../data-files';
const heap=Math.max(96,Math.min(512,Number(process.env.REA_MAX_HEAP_MB)||512));
const nodes=Math.max(100,Math.min(1000,Number(process.env.REA_MAX_SEMANTIC_NODES)||1000));
import type {AnalysisEvidence} from '../../../../packages/types/src';

/** Each job owns a short-lived REA process. Uploaded programs are never executed. */
export async function inspectWithRea(folder:string,scripts:{url:string;body:string}[],artifact?:{path:string;name:string}){
 const client=new Client({name:'adops-company-analysis',version:'1.0.0'});
 const env:Record<string,string>={};
 for(const key of ['PATH','HOME','TMPDIR','USER','JAVA_HOME','REA_JADX_MCP_JAR','REA_DARWIN_MODULE_CACHE_PATH','REA_DARWIN_SWIFTC_PATH','SDKROOT'])if(process.env[key])env[key]=process.env[key]!;
 if(process.env.REA_MAX_HEAP_MB)env.NODE_OPTIONS=`--max-old-space-size=${heap}`;
 const transport=new StdioClientTransport({command:process.execPath,args:[resolve(dirname(require.resolve('rea-agents/package.json')),'scripts/rea.mjs'),'mcp'],env,stderr:'ignore'});
 const observations:AnalysisEvidence['rea']=[];const limitations:string[]=[];
 async function call(name:string,args:Record<string,unknown>){
  const result=await client.callTool({name,arguments:args},undefined,{timeout:300000});
  // Keep full REA Evidence on disk; the app only sends its bounded summary to the writer.
  await persistFile(resolve(folder,`rea-${name}.json`),JSON.stringify(result),{mode:0o600});
  const structured=result.structuredContent;const content=Array.isArray(result.content)?result.content:[];
  let summary:any=structured;
  if(!summary){const block=content.find((x:any)=>x.type==='text');try{summary=JSON.parse((block as any)?.text||'{}');}catch{summary={text:String((block as any)?.text||'').slice(0,24000)};}}
  if(result.isError){
   const partial=summary?.error?.details?.partial_observation;
   if(partial?.evidence_id){
    limitations.push('REA returned partial static evidence after a provider limit. Uninspected code and runtime behavior remain unknown.');
    return call('inspect_analysis_view',{source:{kind:'retained-evidence',evidence_id:partial.evidence_id},view:{kind:'summary'}});
   }
   throw new Error('REA could not inspect this artifact. Check provider availability or supply its public website.');
  }
  const evidenceId=summary?.evidence_id||summary?.summary?.evidence_id||summary?.id||summary?.normalized_result?.parent_evidence_id||summary?.result?.normalized_result?.parent_evidence_id;
  // Cap context; preserve an explicit truncation flag and the complete local evidence record.
  const serialized=JSON.stringify(summary);observations.push({operation:name,evidenceId:typeof evidenceId==='string'?evidenceId:undefined,summary:serialized.length>40000?{preview:serialized.slice(0,40000),truncated:true}:summary});
  return summary;
 }
 await mkdir(folder,{recursive:true});
 try{
  await client.connect(transport);
  const available=new Set((await client.listTools()).tools.map(t=>t.name));
  const run=async(name:string,args:Record<string,unknown>)=>{if(!available.has(name))throw new Error('The installed REA version does not support this inspection.');return call(name,args);};
  if(scripts.length){
   const tree=resolve(folder,'scripts');await mkdir(tree,{recursive:true});
   const manifest=[];
   for(let i=0;i<scripts.length;i++){await writeFile(resolve(tree,`asset-${i}.js`),scripts[i].body,{mode:0o600});manifest.push({file:`asset-${i}.js`,url:scripts[i].url,sha256:createHash('sha256').update(scripts[i].body).digest('hex')});}
   await writeFile(resolve(folder,'scripts-manifest.json'),JSON.stringify(manifest),{mode:0o600});
   await run('analyze_javascript_application',{input_path:tree,detail:'summary',max_heap_mb:heap,max_semantic_nodes:nodes,max_semantic_nodes_per_file:Math.floor(nodes/2),max_semantic_unknowns:Math.floor(nodes/2),max_semantic_unknowns_per_file:Math.floor(nodes/5),analysis_timeout_ms:180000});
  }
  if(artifact){
   if(/\.(?:m?js|asar)$/i.test(artifact.name)){
    let input=artifact.path;
    if(!/\.asar$/i.test(artifact.name)){const tree=resolve(folder,'uploaded-js');await mkdir(tree,{recursive:true});const {copyFile}=await import('node:fs/promises');await copyFile(artifact.path,resolve(tree,'app.js'));input=tree;}
    await run('analyze_javascript_application',{input_path:input,detail:'summary',max_heap_mb:heap,max_semantic_nodes:nodes,max_semantic_nodes_per_file:Math.floor(nodes/2),max_semantic_unknowns:Math.floor(nodes/2),max_semantic_unknowns_per_file:Math.floor(nodes/5),analysis_timeout_ms:180000});
   }else{
    try{await run('open_binary',{path:artifact.path});await run('inspect_artifact',{detail:'summary'});}finally{await client.callTool({name:'close_binary',arguments:{}},undefined,{timeout:15000}).catch(()=>{});}
    limitations.push('Package inventory is static evidence only. Native feature behavior, authentication flows, and backend services have not been observed.');
    if(/\.apk$/i.test(artifact.name)&&process.env.REA_JADX_MCP_JAR){try{await run('inspect_android_package',{path:artifact.path});}catch{limitations.push('Android deep inspection was unavailable; package inventory remains available.');}}
    else if(/\.apk$/i.test(artifact.name))limitations.push('Android code inspection requires a configured Java/JADX provider; this run inventories the APK only.');
   }
  }
  if(available.has('export_evidence_bundle')){const path=resolve(folder,'rea-evidence-bundle.json');await client.callTool({name:'export_evidence_bundle',arguments:{path,overwrite:true}},undefined,{timeout:60000});const {readFile}=await import('node:fs/promises');try{await persistFile(path,await readFile(path));}catch(e){if((e as NodeJS.ErrnoException).code!=='ENOENT')throw e;limitations.push('The REA evidence bundle was not exported; individual operation records remain available.');}}
 }finally{await client.close().catch(()=>{});await transport.close().catch(()=>{});}
 return {observations,limitations};
}
