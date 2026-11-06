import {lookup} from 'node:dns/promises';
import {isIP} from 'node:net';
import ipaddr from 'ipaddr.js';
import {Agent,fetch as undiciFetch} from 'undici';
import {load} from 'cheerio';
import {createHash} from 'node:crypto';
import type {AnalysisEvidence} from '../../../../packages/types/src';
export function publicAddress(address:string){
 try{
  let value=ipaddr.parse(address);
  if(value.kind()==='ipv6'){
   const v6=value as ipaddr.IPv6;
   if(v6.isIPv4MappedAddress())value=v6.toIPv4Address();
   else if(v6.match(ipaddr.parse('64:ff9b::') as ipaddr.IPv6,96)){
    // Standard NAT64 embeds IPv4 in its last 32 bits. Validate that destination too.
    const bytes=v6.toByteArray();value=ipaddr.parse(bytes.slice(12).join('.'));
   }
  }
  return value.range()==='unicast';
 }catch{return false;}
}
export function publicUrl(raw:string){const url=new URL(raw);if(url.protocol!=='https:'||url.username||url.password||(url.port&&url.port!=='443')||url.hash||url.hostname.toLowerCase()==='localhost')throw new Error('Use a public HTTPS URL without credentials, a fragment, or a custom port.');return url;}
/** Validate every DNS answer and pin the selected address to the TLS connection. Redirects revalidate. */
export async function fetchPublic(raw:string,maxBytes=1000000){
 let url=publicUrl(raw);
 for(let hop=0;hop<4;hop++){
  const host=url.hostname.replace(/^\[|\]$/g,'');
  const records=isIP(host)?[{address:host,family:isIP(host)}]:await lookup(host,{all:true});
  if(!records.length||records.some(x=>!publicAddress(x.address)))throw new Error('The URL resolves to a non-public network address.');
  const chosen=records.find(r=>r.family===4)||records[0];
  const dispatcher=new Agent({connect:{lookup:((_host:unknown,options:any,cb:any)=>{if(options.all)cb(null,[chosen]);else cb(null,chosen.address,chosen.family);}) as any}});
  try{
   const response=await undiciFetch(url,{dispatcher,redirect:'manual',signal:AbortSignal.timeout(15000),headers:{'User-Agent':'AdOpsCompanyResearch/1.0 (public company analysis)','Accept':'text/html,application/javascript,text/javascript;q=0.8'}});
   if([301,302,303,307,308].includes(response.status)){await response.body?.cancel();const location=response.headers.get('location');if(!location)throw new Error('Redirect omitted its destination.');url=publicUrl(new URL(location,url).href);continue;}
   if(!response.ok){await response.body?.cancel();throw new Error(`Public page returned HTTP ${response.status}.`);}
   if(Number(response.headers.get('content-length'))>maxBytes){await response.body?.cancel();throw new Error('Public resource exceeds the inspection size limit.');}
   let size=0;const chunks:Uint8Array[]=[];
   if(response.body)for await(const chunk of response.body){size+=chunk.length;if(size>maxBytes)throw new Error('Public resource exceeds the inspection size limit.');chunks.push(chunk);}
   return {url:url.href,contentType:response.headers.get('content-type')||'',body:Buffer.concat(chunks).toString('utf8')};
  }finally{await dispatcher.close();}
 }
 throw new Error('Too many redirects during public inspection.');
}
export function parsePage(url:string,html:string){
 const $=load(html);const title=$('title').first().text().trim().slice(0,300);
 const description=$('meta[name="description"]').attr('content')||$('meta[property="og:description"]').attr('content')||'';
 const structured=$('script[type="application/ld+json"]').map((_,e)=>$(e).text()).get().join('\n').slice(0,4000);
 const scripts=$('script[src]').map((_,e)=>$(e).attr('src')||'').get().flatMap(p=>{try{const u=new URL(p,url);return u.origin===new URL(url).origin&&u.protocol==='https:'?[u.href]:[];}catch{return [];}}).slice(0,3);
 const links=$('a[href]').map((_,e)=>$(e).attr('href')||'').get().flatMap(p=>{try{const u=new URL(p,url);u.hash='';return u.origin===new URL(url).origin&&/about|product|feature|pricing|solution|customer|service|contact/i.test(u.pathname)&&!(/logout|delete|signout|download|checkout/i.test(u.pathname))?[u.href]:[];}catch{return [];}});
 $('script,style,noscript,svg,iframe,nav,footer').remove();
 const text=[description,$('body').text().replace(/\s+/g,' ').trim(),structured].join('\n').slice(0,10000);
 return {page:{url,title,text,fetchedAt:new Date().toISOString(),sha256:createHash('sha256').update(html).digest('hex')},links:[...new Set(links)].slice(0,5),scripts};
}
export async function inspectWebsite(url:string){
 const evidence:AnalysisEvidence={pages:[],rea:[],limitations:['Public static pages only; authenticated screens, runtime behavior, backend systems, and unvisited pages remain unknown. Up to six pages and three same-origin script assets are inspected.']};
 const home=await fetchPublic(url,3000000);if(!home.contentType.includes('html'))throw new Error('This URL is not a public HTML page. Upload an app package for static app inspection.');
 const parsed=parsePage(home.url,home.body);evidence.pages.push(parsed.page);
 for(const link of parsed.links){try{const page=await fetchPublic(link);if(new URL(page.url).origin!==new URL(home.url).origin){evidence.limitations.push('A linked page redirected to another origin and was omitted.');continue;}if(page.contentType.includes('html'))evidence.pages.push(parsePage(page.url,page.body).page);}catch{evidence.limitations.push(`A linked page could not be inspected: ${new URL(link).pathname}`);}}
 const scripts:{url:string;body:string}[]=[];
 for(const script of parsed.scripts){try{const resource=await fetchPublic(script,500000);if(new URL(resource.url).origin===new URL(home.url).origin&&/javascript|ecmascript|text\/plain/.test(resource.contentType))scripts.push({url:resource.url,body:resource.body});}catch{evidence.limitations.push('A public script asset exceeded the limit or was unavailable.');}}
 return {evidence,scripts};
}
