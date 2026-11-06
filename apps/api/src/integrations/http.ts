import { IntegrationError } from './types';
export async function providerRequest(url:string,headers:Record<string,string>,method='GET',body?:unknown):Promise<any>{
 let response:Response;
 try{response=await fetch(url,{method,headers:{...(body?{'Content-Type':'application/json'}:{}),...headers},body:body?JSON.stringify(body):undefined,redirect:'error',signal:AbortSignal.timeout(25000)});}catch{throw new IntegrationError('Provider connection failed. Mutation outcome may be uncertain; reconcile in the native ad manager before retrying.');}
 if(!response.ok){const retry=response.headers.get('retry-after');throw new IntegrationError(`Advertising provider returned HTTP ${response.status}${retry?'; retry after '+retry+' seconds':''}. Check permissions, account access, API version, and the native dashboard.`,response.status===401||response.status===403?403:502);}
 if(response.status===204)return {success:true};
 const text=await response.text();if(!text)return {success:true,...(response.headers.get('x-restli-id')?{id:response.headers.get('x-restli-id')}:{})};
 let data:any;try{data=JSON.parse(text);}catch{throw new IntegrationError('Provider returned a non-JSON response');}
 if(data.error||data.partialFailureError)throw new IntegrationError('Provider rejected the operation. Review the native dashboard and request fields.');
 return data;
}
export async function cursorPages(first:string,load:(url:string)=>Promise<any>,collection='data'):Promise<any[]>{
 let next:string|undefined=first;const rows:any[]=[];const seen=new Set<string>();
 for(let page=0;next&&page<100;page++){
  if(seen.has(next))throw new IntegrationError('Provider repeated a pagination cursor');seen.add(next);
  const result=await load(next);if(!Array.isArray(result[collection]))throw new IntegrationError('Unexpected provider list response');rows.push(...result[collection]);
  const current:URL=new URL(next);next=undefined;
  // Never follow a provider-supplied URL with credentials to an untrusted host.
  if(result.paging?.next){const candidate=new URL(result.paging.next);if(candidate.origin!==current.origin||candidate.pathname!==current.pathname)throw new IntegrationError('Unexpected pagination URL');candidate.searchParams.delete('access_token');next=candidate.toString();}
  else if(result.has_more){const last=result.data.at(-1)?.id;if(!last)throw new IntegrationError('Missing pagination cursor');current.searchParams.set('after',last);next=current.toString();}
  else if(result.metadata?.nextPageToken){current.searchParams.set('pageToken',result.metadata.nextPageToken);next=current.toString();}
 }
 if(next)throw new IntegrationError('Report exceeds the page limit. Narrow the date range.');return rows;
}
