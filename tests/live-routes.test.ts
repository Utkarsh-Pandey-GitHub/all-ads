import {beforeAll,afterAll,afterEach,it,expect,vi} from 'vitest';
import request from 'supertest';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
let app:any,dir:string,token:string,other:string;
beforeAll(async()=>{dir=await mkdtemp(tmpdir()+'/adops-live-');vi.stubEnv('TEST_NO_LISTEN','1');vi.stubEnv('DATA_DIR',dir);vi.stubEnv('DATABASE_URL','');vi.stubEnv('CREDENTIAL_ENCRYPTION_KEY','b'.repeat(64));app=(await import('../apps/api/src/main')).app;token=(await request(app).post('/api/v1/auth/register').send({email:'live@example.com',password:'safe-fixture-password'})).body.token;other=(await request(app).post('/api/v1/auth/register').send({email:'other@example.com',password:'safe-fixture-password'})).body.token;});
afterEach(()=>vi.unstubAllGlobals());afterAll(async()=>{vi.unstubAllEnvs();await rm(dir,{recursive:true,force:true});});
it('redacts secrets, enforces approval/account isolation, and deduplicates mutations',async()=>{
 const fetcher=vi.fn().mockImplementation(async(url:string,options:any)=>{if(url.endsWith('/ad_account'))return new Response(JSON.stringify({id:'adacct_fixture',name:'Test',currency_code:'USD',timezone:'UTC'}));if(url.includes('/campaigns?'))return new Response(JSON.stringify({data:[{id:'cmpn_fixture',name:'Existing',status:'paused'}],has_more:false}));return new Response(JSON.stringify({id:'cmpn_new',name:'New',status:'paused'}));});vi.stubGlobal('fetch',fetcher);
 const c=await request(app).post('/api/v1/live-connections').auth(token,{type:'bearer'}).send({platform:'openai',accountId:'adacct_fixture',accessToken:'secret-provider-fixture',version:'v1'});expect(c.status).toBe(200);expect(JSON.stringify(c.body)).not.toContain('secret-provider-fixture');expect(c.body.sealed).toBeUndefined();const id=c.body.id;
 expect((await request(app).post(`/api/v1/live-connections/${id}/sync`).auth(other,{type:'bearer'})).status).toBe(404);
 const payload={action:'create',idempotencyKey:'11111111-1111-4111-8111-111111111111',input:{name:'New launch',openai:{lifetimeBudgetMicros:1000000}}};
 expect((await request(app).post(`/api/v1/live-connections/${id}/operations`).auth(token,{type:'bearer'}).send(payload)).status).toBe(400);
 const path=`/api/v1/live-connections/${id}/operations`;expect((await request(app).post(path).auth(token,{type:'bearer'}).send({...payload,confirmed:true})).status).toBe(200);const calls=fetcher.mock.calls.length;expect((await request(app).post(path).auth(token,{type:'bearer'}).send({...payload,confirmed:true})).status).toBe(200);expect(fetcher.mock.calls.length).toBe(calls);
 expect((await request(app).post(path).auth(token,{type:'bearer'}).send({...payload,confirmed:true,input:{...payload.input,name:'Different payload'}})).status).toBe(409);
 expect((await request(app).post(path).auth(token,{type:'bearer'}).send({action:'update',confirmed:true,remoteId:'cmpn_foreign',idempotencyKey:'22222222-2222-4222-8222-222222222222',input:{status:'active'}})).status).toBe(403);
 const workspace=await request(app).get('/api/v1/workspace').auth(token,{type:'bearer'});expect(JSON.stringify(workspace.body)).not.toContain('secret-provider-fixture');expect(workspace.body.liveConnections[0].sealed).toBeUndefined();
});
it('retains pending report tasks without replacing metrics and resumes the same provider job',async()=>{
 const {mutate}=await import('../apps/api/src/store');const org=JSON.parse(Buffer.from(token.split('.')[1],'base64url').toString()).org;
 let polls=0;const fetcher=vi.fn().mockImplementation(async(raw:string|URL,options:any)=>{
  const url=String(raw);
  if(url.endsWith('/v2/profiles'))return new Response(JSON.stringify([{profileId:123,currencyCode:'USD',timezone:'UTC',accountInfo:{name:'Amazon fixture'}}]));
  if(url.endsWith('/reporting/reports')&&options.method==='POST')return new Response('{"reportId":"report-fixture"}');
  if(url.endsWith('/reporting/reports/report-fixture'))return new Response(JSON.stringify(++polls===1?{status:'PENDING'}:{status:'COMPLETED',url:'https://bucket.s3.amazonaws.com/fixture.json'}));
  if(url==='https://bucket.s3.amazonaws.com/fixture.json')return new Response(JSON.stringify([{campaignId:'a1',date:'2026-11-01',cost:3.5,impressions:100,clicks:7,purchases14d:2}]));
  throw new Error('Unexpected provider fixture call');
 });vi.stubGlobal('fetch',fetcher);
 const connected=await request(app).post('/api/v1/live-connections').auth(token,{type:'bearer'}).send({platform:'amazon',accountId:'123',accessToken:'amazon-fixture-secret',clientId:'client-fixture',region:'na',version:'v3'});expect(connected.status).toBe(200);const id=connected.body.id;
 await mutate(org,s=>{s.performance.push({id:'old-amazon-row',connectionId:id,campaignId:'a1',platform:'amazon',date:'2026-11-01',currency:'USD',attribution:'fixture',spend:2,impressions:50,clicks:4,leads:null,conversions:null,revenue:null,source:'provider'});});
 const reportPath=`/api/v1/live-connections/${id}/report`;const dates={since:'2026-11-01',until:'2026-11-01'};
 expect((await request(app).post(reportPath).auth(token,{type:'bearer'}).send(dates)).body.pending).toBe(true);
 let workspace=(await request(app).get('/api/v1/workspace').auth(token,{type:'bearer'})).body;expect(workspace.performance.find((r:any)=>r.connectionId===id).spend).toBe(2);expect(workspace.liveConnections.find((c:any)=>c.id===id).reportTask.id).toBe('report-fixture');
 expect((await request(app).post(reportPath).auth(token,{type:'bearer'}).send(dates)).body.pending).toBe(true);
 const complete=await request(app).post(reportPath).auth(token,{type:'bearer'}).send(dates);expect(complete.status).toBe(200);expect(complete.body.rows).toBe(1);expect(fetcher.mock.calls.filter(([url])=>String(url).endsWith('/reporting/reports'))).toHaveLength(1);
 workspace=(await request(app).get('/api/v1/workspace').auth(token,{type:'bearer'})).body;expect(workspace.liveConnections.find((c:any)=>c.id===id).reportTask).toBeUndefined();expect(workspace.performance.filter((r:any)=>r.connectionId===id)).toHaveLength(1);expect(workspace.performance.find((r:any)=>r.connectionId===id).spend).toBe(3.5);expect(JSON.stringify(workspace)).not.toContain('amazon-fixture-secret');
 const invalid=await request(app).post(`/api/v1/live-connections/${id}/operations`).auth(token,{type:'bearer'}).send({action:'create',confirmed:true,idempotencyKey:'55555555-5555-4555-8555-555555555555',input:{name:'Invalid settings',settings:{dailyBudget:-1}}});expect(invalid.status).toBe(400);
 const calls=fetcher.mock.calls.length;expect((await request(app).delete(`/api/v1/live-connections/${id}`).auth(token,{type:'bearer'})).status).toBe(200);expect(fetcher).toHaveBeenCalledTimes(calls);
});
