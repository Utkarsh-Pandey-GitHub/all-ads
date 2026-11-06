import {gunzipSync} from 'node:zlib';
import {unzipSync} from 'fflate';
import {IntegrationError} from '../types';
export async function downloadReport(raw:string,hosts:string[]){
 let u:URL;try{u=new URL(raw);}catch{throw new IntegrationError('Provider returned an invalid report URL');}
 if(u.protocol!=='https:'||u.username||u.password||u.port&&!['443'].includes(u.port)||!hosts.some(host=>u.hostname===host||u.hostname.endsWith('.'+host)))throw new IntegrationError('Provider returned an unexpected report download host');
 let response:Response;try{response=await fetch(u,{redirect:'error',signal:AbortSignal.timeout(30000)});}catch{throw new IntegrationError('Report download failed; check report status again.');}
 if(!response.ok)throw new IntegrationError('Report download was unavailable. Request a new report if its signed link expired.');
 if(Number(response.headers.get('content-length'))>10000000){await response.body?.cancel();throw new IntegrationError('Report exceeds the download size limit. Narrow the date range.');}
 const chunks:Uint8Array[]=[];let size=0;if(response.body)for await(const chunk of response.body){size+=chunk.length;if(size>10000000)throw new IntegrationError('Report exceeds the download size limit.');chunks.push(chunk);}
 const bytes=Buffer.concat(chunks);
 if(bytes[0]===31&&bytes[1]===139)return gunzipSync(bytes,{maxOutputLength:20000000}).toString('utf8');
 if(bytes[0]===80&&bytes[1]===75){let total=0;const files=unzipSync(bytes,{filter(file){total+=file.originalSize;if(total>20000000)throw new IntegrationError('Expanded report exceeds size limit');return /\.csv$/i.test(file.name);}});const entries=Object.values(files);if(entries.length!==1)throw new IntegrationError('Expected exactly one CSV file in the report archive');return Buffer.from(entries[0]).toString('utf8');}
 return bytes.toString('utf8');
}
export function csvRecords(text:string){const rows:string[][]=[];let current:string[]=[],field='',quoted=false;for(let i=0;i<text.length;i++){const v=text[i];if(v==='"'){if(quoted&&text[i+1]==='"'){field+='"';i++;}else quoted=!quoted;}else if(v===','&&!quoted){current.push(field);field='';}else if((v==='\r'||v==='\n')&&!quoted){if(v==='\r'&&text[i+1]==='\n')i++;current.push(field);if(current.some(v=>v.trim()))rows.push(current);current=[];field='';}else field+=v;}if(quoted)throw new IntegrationError('Report CSV has an unclosed quote');current.push(field);if(current.some(v=>v.trim()))rows.push(current);const header=rows.shift()?.map(v=>v.replace(/^\uFEFF/,'').trim())||[];if(new Set(header).size!==header.length||!header.length)throw new IntegrationError('Invalid report CSV header');return rows.map(values=>Object.fromEntries(header.map((h,i)=>[h,values[i]])));}
