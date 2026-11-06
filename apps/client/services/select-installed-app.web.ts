export interface InstalledApp {name:string;packageName:string;storeUrl:string}
export async function listInstalledApps():Promise<InstalledApp[]|null>{return null;}
export async function selectInstalledAppPackage(_packageName:string):Promise<{name:string;base64:string;size:number;splitApk:boolean}|null>{return null;}
