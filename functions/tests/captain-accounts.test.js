import test from 'node:test';
import assert from 'node:assert/strict';
const api = await import('../captainAccounts.js').catch(()=>({}));

test('captain name claims bind a server-owned chat identity and cannot switch it',async()=>{
 const records=new Map(),snapshot=ref=>({exists:records.has(ref.path),data:()=>records.get(ref.path)});
 const db={doc:path=>({path,get:async()=>snapshot({path})}),runTransaction:async fn=>fn({get:async ref=>snapshot(ref),set:(ref,data)=>records.set(ref.path,data)})};
 const user={uid:'owner',displayName:'Honest Captain',email:'honest@example.test',providerData:[{providerId:'password'}]};
 const auth={getUser:async()=>user,getUserByEmail:async()=>{throw Object.assign(Error(),{code:'auth/user-not-found'});},setCustomUserClaims:async()=>{}};
 await api.claimCaptainName(db,auth,'owner','Honest Captain');
 assert.deepEqual(records.get('captainProfiles/owner'),{username:'Honest Captain'});
 user.displayName='Impostor';const before=structuredClone(records);
 await assert.rejects(api.claimCaptainName(db,auth,'owner','Impostor'));
 assert.deepEqual(records,before);
});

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
  assert.equal(JSON.parse(sent[0][1].body).requestType,'EMAIL_SIGNIN');
  assert.equal(JSON.parse(sent[0][1].body).continueUrl,'https://starlightfishing.com/account-action.html');
});

test('an email recovery capability proves the attached address before changing its password',async()=>{
 assert.equal(typeof api.resetCaptainFromEmailLink,'function');
 let consumed=false;const updates=[];
 const auth={getUserByEmail:async email=>({uid:'owner',email,displayName:'Captain',customClaims:{old:true}}),updateUser:async(uid,data)=>updates.push({uid,data}),setCustomUserClaims:async(uid,data)=>updates.push({uid,data})};
 const fetcher=async(_url,options)=>{const data=JSON.parse(options.body);assert.equal(data.email,'captain@example.com');assert.equal(data.oobCode,'email-recovery-code');if(consumed)return {ok:false,json:async()=>({error:{message:'INVALID_OOB_CODE'}})};consumed=true;return {ok:true,json:async()=>({localId:'owner',email:'captain@example.com'})};};
 await assert.rejects(api.resetCaptainFromEmailLink(auth,'captain@example.com','email-recovery-code','abc',fetcher));assert.equal(consumed,false);
 assert.deepEqual(await api.resetCaptainFromEmailLink(auth,'captain@example.com','email-recovery-code','tiny',fetcher),{reset:true});
 assert.deepEqual(updates,[{uid:'owner',data:{password:'starlight-v3:tiny'}},{uid:'owner',data:{old:true,passwordVersion:3}}]);
 await assert.rejects(api.resetCaptainFromEmailLink(auth,'captain@example.com','email-recovery-code','tiny',fetcher));
});

test('four-character credentials use a versioned Firebase password and retain native and legacy login compatibility',async()=>{
 const attempts=[];
 const fetcher=async(_url,options)=>{const {password}=JSON.parse(options.body);attempts.push(password);return {ok:password==='starlight-v3:tiny',json:async()=>password==='starlight-v3:tiny'?{localId:'owner'}:{error:{message:'INVALID_LOGIN_CREDENTIALS'}}};};
 const result=await api.verifyCaptainPassword('captain@example.com','tiny',fetcher,false,true,3);
 assert.equal(result.uid,'owner');assert.equal(result.passwordVersion,3);assert.equal(attempts[0],'starlight-v3:tiny');
 await assert.rejects(api.verifyCaptainPassword('captain@example.com','wrong',fetcher,false,true,3));
 await assert.rejects(api.verifyCaptainPassword('captain@example.com','tiny',fetcher,false,true,2),'native accounts must not silently unwrap a version-three prefix');
});

test('password reset consumes a verified Firebase email code, applies the 4-42 limit and rejects reuse',async()=>{
 assert.equal(typeof api.resetCaptainPassword,'function');
 const claims=[];let used=false;
 const auth={getUserByEmail:async email=>({uid:'owner',email,customClaims:{existing:true}}),setCustomUserClaims:async(uid,value)=>claims.push({uid,value})};
 const fetcher=async(_url,options)=>{const data=JSON.parse(options.body);if(used)return {ok:false,json:async()=>({error:{message:'INVALID_OOB_CODE'}})};if(data.newPassword){assert.equal(data.newPassword,'starlight-v3:tiny');used=true;}return {ok:true,json:async()=>({email:'captain@example.com',requestType:'PASSWORD_RESET'})};};
 for(const password of ['abc','x'.repeat(43)])await assert.rejects(api.resetCaptainPassword(auth,'valid-reset-code',password,fetcher));
 assert.deepEqual(await api.resetCaptainPassword(auth,'valid-reset-code','tiny',fetcher),{reset:true});
 assert.deepEqual(claims,[{uid:'owner',value:{existing:true,passwordVersion:3}}]);
 await assert.rejects(api.resetCaptainPassword(auth,'valid-reset-code','tiny',fetcher));
});
