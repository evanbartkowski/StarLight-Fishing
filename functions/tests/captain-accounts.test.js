import test from 'node:test';
import assert from 'node:assert/strict';
const api = await import('../captainAccounts.js').catch(()=>({}));

test('password verification supports reset passwords and legacy prefixed credentials without accepting bad passwords', async()=>{
  assert.equal(typeof api.verifyCaptainPassword,'function');
  const attempts=[];
  const fetcher=async(url,options)=>{const input=JSON.parse(options.body);attempts.push(input.password);return {ok:input.password==='starlight-v1:old',json:async()=>input.password==='starlight-v1:old'?{localId:'owner'}:{error:{message:'INVALID_LOGIN_CREDENTIALS'}}};};
  assert.equal(await api.verifyCaptainPassword('captain@example.com','old',fetcher),'owner');
  assert.deepEqual(attempts,['old','starlight-v1:old']);
  await assert.rejects(api.verifyCaptainPassword('captain@example.com','wrong',fetcher),/invalid-credential/);
  let calls=0;
  assert.equal(await api.verifyCaptainPassword('captain@example.com','reset password',async()=>{calls++;return {ok:true,json:async()=>({localId:'owner'})};}),'owner');
  assert.equal(calls,1);
});

test('recovery never exposes whether an email or captain exists and skips internal email aliases',async()=>{
  assert.equal(typeof api.recoverCaptain,'function');
  const sent=[];
  const auth={getUserByEmail:async email=>{if(email==='real@example.com')return {email};if(email.endsWith('.invalid'))return {email};throw Object.assign(Error(),{code:'auth/user-not-found'});}};
  const db={doc:()=>({get:async()=>({exists:false})})};
  const send=async(...args)=>{sent.push(args);return {ok:true,json:async()=>({})};};
  const found=await api.recoverCaptain(db,auth,'real@example.com',send);
  assert.deepEqual(await api.recoverCaptain(db,auth,'missing@example.com',send),found);
  assert.deepEqual(await api.recoverCaptain(db,auth,'NoEmailCaptain',send),found);
  assert.equal(sent.length,1);
  assert.equal(JSON.parse(sent[0][1].body).email,'real@example.com');
});
