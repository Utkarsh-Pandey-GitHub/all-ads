import {Platform} from 'react-native';
import {requireOptionalNativeModule} from 'expo-modules-core';
export interface InstalledApp {name:string;packageName:string;storeUrl:string}
interface AppPicker {listApps:()=>Promise<InstalledApp[]>}
export async function listInstalledApps():Promise<InstalledApp[]|null>{
 if(Platform.OS!=='android')return null;
 const picker=requireOptionalNativeModule<AppPicker>('AdOpsAppPicker');
 if(!picker)return null;
 const apps=await picker.listApps();
 return apps.filter(app=>typeof app.name==='string'&&typeof app.packageName==='string'&&typeof app.storeUrl==='string'&&/^https:\/\/play\.google\.com\/store\/apps\/details\?/.test(app.storeUrl)).sort((a,b)=>a.name.localeCompare(b.name));
}
export async function selectInstalledAppPackage(packageName:string):Promise<{name:string;base64:string;size:number;splitApk:boolean}|null>{
 if(Platform.OS!=='android')return null;
 const picker=requireOptionalNativeModule<AppPicker&{exportApp?:(packageName:string)=>Promise<{uri:string;name:string;size:number;splitApk:boolean}>}>('AdOpsAppPicker');
 if(!picker?.exportApp)return null;
 const exported=await picker.exportApp(packageName);
 if(exported.size>12*1024*1024)throw new Error('This app’s base APK exceeds 12 MB. Its store listing is selected; add a smaller APK/AAB under Advanced for deeper inspection.');
 const {File}=await import('expo-file-system');
 const file=new File(exported.uri);
 if(file.size>12*1024*1024)throw new Error('This app’s base APK exceeds 12 MB. Its store listing is selected; add a smaller APK/AAB under Advanced for deeper inspection.');
 return {name:exported.name,base64:await file.base64(),size:file.size,splitApk:exported.splitApk};
}
