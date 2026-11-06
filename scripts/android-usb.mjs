import {execFileSync} from 'node:child_process';

const adb=process.env.ADB || 'adb';
function run(args){return execFileSync(adb,args,{encoding:'utf8'}).trim();}
try {
 const devices=run(['devices']).split('\n').slice(1).map(line=>line.trim().split(/\s+/)).filter(([,state])=>state==='device').map(([id])=>id);
 const serial=process.env.ANDROID_SERIAL || devices[0];
 if(!serial || !devices.includes(serial))throw new Error('Connect and authorize an Android phone with USB debugging enabled.');
 if(devices.length>1&&!process.env.ANDROID_SERIAL)throw new Error('Multiple devices connected. Set ANDROID_SERIAL to the phone you want to use.');
 for(const port of [3001,8083])run(['-s',serial,'reverse',`tcp:${port}`,`tcp:${port}`]);
 run(['-s',serial,'shell','am','start','-a','android.intent.action.VIEW','-d','exp+adops-ai://expo-development-client/?url=http%3A%2F%2Flocalhost%3A8083','com.adopsai.app']);
 console.log('Opened AdOps AI over USB. Keep the API (3001) and Metro (8083) running.');
} catch(error){console.error(error.message);process.exitCode=1;}
