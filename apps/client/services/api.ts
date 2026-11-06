import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
const publicApi=process.env.EXPO_PUBLIC_API_URL;
const hostedWeb=Platform.OS==='web'&&typeof location!=='undefined'&&!['localhost','127.0.0.1','[::1]'].includes(location.hostname);
export const base=publicApi || (hostedWeb?'/api/v1':'http://localhost:3001/api/v1');
let token='';
export async function loadSession(){token=Platform.OS==='web'?sessionStorage.getItem('adops-session')||'':await SecureStore.getItemAsync('adops-session')||'';return !!token;}
export async function session(value:string){token=value;if(Platform.OS==='web'){if(value)sessionStorage.setItem('adops-session',value);else sessionStorage.removeItem('adops-session');}else if(value)await SecureStore.setItemAsync('adops-session',value);else await SecureStore.deleteItemAsync('adops-session');}
export async function api<T=any>(path:string,method='GET',data?:unknown):Promise<T>{
 if(hostedWeb&&!publicApi)throw new Error('Online sign-in is not available yet. The hosted API connection still needs to be configured.');
 // Hermes supports AbortController, but does not provide AbortSignal.timeout.
 const controller=new AbortController();
 const timer=setTimeout(()=>controller.abort(),path.startsWith('live-connections')?120000:60000);
 try{
  const response=await fetch(`${base}/${path}`,{method,headers:{'Content-Type':'application/json',...(token?{Authorization:`Bearer ${token}`}:{})},body:data?JSON.stringify(data):undefined,signal:controller.signal});
  const value=await response.json();
  if(!response.ok)throw new Error(value.error||'Request failed');
  return value;
 }catch(error){
  if(controller.signal.aborted)throw new Error('Request timed out. Check your connection and try again.');
  throw error;
 }finally{clearTimeout(timer);}
}
