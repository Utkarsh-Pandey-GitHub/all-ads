import * as DocumentPicker from 'expo-document-picker';
export interface AnalysisFile {name:string;base64:string;size:number}
export async function pickAnalysisFile():Promise<AnalysisFile|null>{
 const selection=await DocumentPicker.getDocumentAsync({type:'*/*',multiple:false,copyToCacheDirectory:true});
 if(selection.canceled)return null;
 const asset=selection.assets[0];
 if(!/\.(?:m?js|asar|apk|aab|ipa|zip|exe|dmg|msix)$/i.test(asset.name))throw new Error('Choose an app installer, APK, AAB, IPA, ASAR, ZIP, or JavaScript file.');
 if((asset.size??0)>12*1024*1024)throw new Error('Choose a package under 12 MB.');
 const blob=asset.file??await (await fetch(asset.uri)).blob();
 if(blob.size>12*1024*1024)throw new Error('Choose a package under 12 MB.');
 const base64=await new Promise<string>((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(String(reader.result).split(',')[1]);reader.onerror=()=>reject(new Error('The selected package could not be read.'));reader.readAsDataURL(blob);});
 return {name:asset.name,base64,size:blob.size};
}
export const canPickAppFolder=()=>typeof document!=='undefined'&&'webkitdirectory' in document.createElement('input');
export async function pickAppFolder():Promise<AnalysisFile|null>{
 if(!canPickAppFolder())throw new Error('This browser does not support folder selection. Choose an app file or use its store link.');
 const {zipSync}=await import('fflate');
 const files=await new Promise<File[]|null>((resolve)=>{
  const input=document.createElement('input');input.type='file';input.multiple=true;input.setAttribute('webkitdirectory','');input.style.display='none';
  const finish=(files:File[]|null)=>{input.remove();resolve(files);};
  input.addEventListener('change',()=>finish(input.files?.length?Array.from(input.files):null),{once:true});
  input.addEventListener('cancel',()=>finish(null),{once:true});
  document.body.appendChild(input);input.click();
 });
 if(!files)return null;
 const selected=files.filter(file=>!file.webkitRelativePath.split('/').some(part=>['.git','node_modules','.DS_Store'].includes(part)));
 if(!selected.length)throw new Error('This folder has no app files to inspect.');
 if(selected.length>2000)throw new Error('Choose an app folder with at most 2,000 files. Dependency and Git folders are excluded.');
 if(selected.reduce((size,file)=>size+file.size,0)>12*1024*1024)throw new Error('Choose an app folder under 12 MB, or use the app’s store link.');
 const entries:Record<string,Uint8Array>={};
 for(const file of selected){const path=file.webkitRelativePath.replace(/\\/g,'/');if(!path||path.startsWith('/')||path.split('/').some(part=>!part||part==='.'||part==='..'))throw new Error('The selected folder includes an unsupported file path.');try{entries[path]=new Uint8Array(await file.arrayBuffer());}catch{throw new Error('A file in this folder could not be read. Choose a readable app folder or use the app’s store link.');}}
 const zipped=zipSync(entries,{level:1});
 if(zipped.length>12*1024*1024)throw new Error('The app folder archive exceeds 12 MB. Choose a smaller folder or use its store link.');
 const base64=await new Promise<string>((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(String(reader.result).split(',')[1]);reader.onerror=()=>reject(new Error('The app folder could not be prepared.'));reader.readAsDataURL(new Blob([zipped as Uint8Array<ArrayBuffer>],{type:'application/zip'}));});
 return {name:`${selected[0].webkitRelativePath.split('/')[0]||'app-folder'}.zip`,base64,size:zipped.length};
}
