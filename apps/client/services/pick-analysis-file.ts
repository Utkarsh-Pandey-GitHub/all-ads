import * as DocumentPicker from 'expo-document-picker';
import {File} from 'expo-file-system';
export interface AnalysisFile {name:string;base64:string;size:number}
export async function pickAnalysisFile():Promise<AnalysisFile|null>{
 const selection=await DocumentPicker.getDocumentAsync({type:'*/*',multiple:false,copyToCacheDirectory:true});
 if(selection.canceled)return null;
 const asset=selection.assets[0];
 if(!/\.(?:m?js|asar|apk|aab|ipa|zip|exe|dmg|msix)$/i.test(asset.name))throw new Error('Choose an app installer, APK, AAB, IPA, ASAR, ZIP, or JavaScript file.');
 const file=new File(asset.uri);const size=asset.size??file.size;
 if(size>12*1024*1024)throw new Error('Choose a package under 12 MB.');
 return {name:asset.name,base64:await file.base64(),size};
}
export const canPickAppFolder=()=>false;
export async function pickAppFolder():Promise<AnalysisFile|null>{throw new Error('Folder selection is available in the web app. Choose an app file or use its store link here.');}
