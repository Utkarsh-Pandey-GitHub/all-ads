import {randomBytes,createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {chmodSync,copyFileSync,existsSync,mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';

const root=resolve(import.meta.dirname,'..');
const android=resolve(root,'apps/client/android');
const keystore=resolve(android,'app/adops-release.jks');
const properties=resolve(android,'release-signing.properties');
const easCredentials=resolve(root,'apps/client/credentials.json');
const javaHome=process.env.JAVA_HOME||'/opt/homebrew/opt/openjdk@17/libexec/openjdk.jdk/Contents/Home';
const androidHome=process.env.ANDROID_HOME||'/opt/homebrew/share/android-commandlinetools';
let password;
if(existsSync(properties)){
 const values=Object.fromEntries(readFileSync(properties,'utf8').trim().split('\n').map(line=>line.split('=')));
 password=values.password;
}else{
 password=randomBytes(32).toString('hex');
 writeFileSync(properties,`password=${password}\n`,{mode:0o600});chmodSync(properties,0o600);
}
if(!existsSync(keystore))execFileSync(resolve(javaHome,'bin/keytool'),['-genkeypair','-v','-storetype','PKCS12','-keystore',keystore,'-alias','adops-ai','-keyalg','RSA','-keysize','3072','-validity','10000','-storepass',password,'-keypass',password,'-dname','CN=AdOps AI, OU=Mobile, O=AdOps AI, L=Unknown, ST=Unknown, C=IN'],{stdio:'inherit'});
chmodSync(keystore,0o600);
writeFileSync(easCredentials,JSON.stringify({android:{keystore:{keystorePath:'android/app/adops-release.jks',keystorePassword:password,keyAlias:'adops-ai',keyPassword:password}}},null,2)+'\n',{mode:0o600});chmodSync(easCredentials,0o600);
const env={...process.env,JAVA_HOME:javaHome,ANDROID_HOME:androidHome,NODE_ENV:'production',EXPO_PUBLIC_API_URL:'https://adops-api-d8r6.onrender.com/api/v1',ADOPS_RELEASE_STORE_FILE:keystore,ADOPS_RELEASE_STORE_PASSWORD:password,ADOPS_RELEASE_KEY_ALIAS:'adops-ai',ADOPS_RELEASE_KEY_PASSWORD:password};
execFileSync(resolve(android,'gradlew'),[':app:assembleRelease'],{cwd:android,env,stdio:'inherit'});
const source=resolve(android,'app/build/outputs/apk/release/app-release.apk');
const output=resolve(root,'artifacts/adops-ai-1.0.1-production.apk');mkdirSync(resolve(root,'artifacts'),{recursive:true});copyFileSync(source,output);
console.log(`Release APK: ${output}`);
console.log(`SHA-256: ${createHash('sha256').update(readFileSync(output)).digest('hex')}`);
console.log('Signing: local release and EAS preview/production use the same private keystore.');
