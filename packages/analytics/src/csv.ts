// RFC-style quoted fields, commas, and CRLF. Required metrics cannot silently become zero.
export function parseCampaignCsv(text:string){
 const rows:string[][]=[];let row:string[]=[],field='',quoted=false;
 for(let i=0;i<text.length;i++){const c=text[i];if(c==='"'){if(quoted&&text[i+1]==='"'){field+='"';i++;}else quoted=!quoted;}else if(c===','&&!quoted){row.push(field);field='';}else if((c==='\n'||c==='\r')&&!quoted){if(c==='\r'&&text[i+1]==='\n')i++;row.push(field);if(row.some(x=>x.trim()))rows.push(row);row=[];field='';}else field+=c;}
 if(quoted)throw new Error('An imported CSV field has an unclosed quote');row.push(field);if(row.some(x=>x.trim()))rows.push(row);
 const headers=(rows.shift()||[]).map(x=>x.replace(/^\uFEFF/,'').trim().toLowerCase());for(const name of ['date','campaign_id','spend','impressions','clicks'])if(!headers.includes(name))throw new Error('Missing CSV column: '+name);
 if(new Set(headers).size!==headers.length)throw new Error('Duplicate CSV columns');if(rows.length>3000)throw new Error('Import at most 3,000 rows at a time');
 return rows.map((values,index)=>{const get=(name:string)=>values[headers.indexOf(name)]?.trim()||'';const number=(name:string,required=false)=>{const value=get(name);if(!value){if(required)throw new Error(`Row ${index+2}: ${name} is required`);return null;}const result=Number(value);if(!Number.isFinite(result)||result<0)throw new Error(`Row ${index+2}: ${name} must be a nonnegative number`);return result;};return {date:get('date'),campaignId:get('campaign_id'),spend:number('spend',true)!,impressions:number('impressions',true)!,clicks:number('clicks',true)!,leads:number('leads'),conversions:number('conversions'),revenue:number('revenue')};});
}
