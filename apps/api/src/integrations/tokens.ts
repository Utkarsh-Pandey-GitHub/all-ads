import {type Credentials,IntegrationError} from './types';
// Credentials are resolved per request and never returned by connection endpoints.
export async function refreshGoogle(c:Credentials):Promise<Credentials>{
 let endpoint:string|undefined;let basic=false;let body:Record<string,string>={};let headers:Record<string,string>={'Content-Type':'application/x-www-form-urlencoded'};
 if(c.platform==='taboola'&&c.clientId&&c.clientSecret){endpoint='https://backstage.taboola.com/backstage/oauth/token';body={grant_type:'client_credentials',client_id:c.clientId,client_secret:c.clientSecret};}
 else if(c.platform==='apple'&&c.clientId&&c.clientSecret){endpoint='https://appleid.apple.com/auth/oauth2/token';body={grant_type:'client_credentials',client_id:c.clientId,client_secret:c.clientSecret,scope:'searchadsorg'};}
 else if(c.refreshToken){
  const endpoints:Record<string,string>={google:'https://oauth2.googleapis.com/token',microsoft:'https://login.microsoftonline.com/common/oauth2/v2.0/token',amazon:'https://api.amazon.com/auth/o2/token',reddit:'https://www.reddit.com/api/v1/access_token',pinterest:'https://api.pinterest.com/v5/oauth/token',snapchat:'https://accounts.snapchat.com/login/oauth2/access_token',spotify:'https://accounts.spotify.com/api/token'};endpoint=endpoints[c.platform];
  if(!endpoint)return c;
  if(!c.clientId||!c.clientSecret)throw new IntegrationError('Refresh-token authentication requires OAuth client ID and secret',400);
  basic=['reddit','pinterest','spotify'].includes(c.platform);body={grant_type:'refresh_token',refresh_token:c.refreshToken,...(basic?{}:{client_id:c.clientId,client_secret:c.clientSecret})};
  if(basic)headers.Authorization='Basic '+Buffer.from(c.clientId+':'+c.clientSecret).toString('base64');
  if(c.platform==='reddit')headers['User-Agent']=c.userAgent!;
  if(c.platform==='microsoft')body.scope='https://ads.microsoft.com/msads.manage offline_access';
 }
 if(!endpoint)return c;
 let response:Response;try{response=await fetch(endpoint,{method:'POST',signal:AbortSignal.timeout(15000),headers,body:new URLSearchParams(body),redirect:'error'});}catch{throw new IntegrationError(`${c.platform} token authentication could not connect`);}
 if(!response.ok)throw new IntegrationError(`${c.platform} token authentication was rejected. Reauthorize or check OAuth credentials.`,403);
 let data:any;try{data=await response.json();}catch{throw new IntegrationError('Invalid token response');}
 if(typeof data.access_token!=='string'||!data.access_token)throw new IntegrationError(`${c.platform} did not return an access token`);
 // A rotated refresh token must not be discarded: routes persist refreshed encrypted credentials.
 return {...c,accessToken:data.access_token,...(typeof data.refresh_token==='string'?{refreshToken:data.refresh_token}:{})};
}
