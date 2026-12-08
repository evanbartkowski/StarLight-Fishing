import assert from 'node:assert/strict';
import {initializeApp,deleteApp} from 'firebase-admin/app';
import {getAuth} from 'firebase-admin/auth';
import {getFirestore} from 'firebase-admin/firestore';
import {claimCaptainName,loginCaptain,recoverCaptain,limitCaptainAttempts,captainAlias} from '../captainAccounts.js';
assert.ok(process.env.FIREBASE_AUTH_EMULATOR_HOST && process.env.FIRESTORE_EMULATOR_HOST,'This test only runs against local emulators');
const projectId='demo-starlight-fishing',app=initializeApp({projectId}),auth=getAuth(app),db=getFirestore(app);
const origin=`http://${process.env.FIREBASE_AUTH_EMULATOR_HOST}`;
const post=async(action,data)=>{
  const response=await fetch(`${origin}/identitytoolkit.googleapis.com/v1/accounts:${action}?key=test`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
  const out=await response.json();assert.ok(response.ok,JSON.stringify(out));return out;
};
try {
  const name='Recovery Captain',email='recovery@example.test',password='a unique ocean passphrase';
  const user=await auth.createUser({email,password,displayName:name});
  await claimCaptainName(db,auth,user.uid,name);
  assert.equal((await loginCaptain(db,auth,name.toLowerCase(),password)).email,email);
  assert.equal((await loginCaptain(db,auth,email,password)).legacy,false);
  const competitor=await auth.createUser({email:'other@example.test',password,displayName:name});
  await assert.rejects(claimCaptainName(db,auth,competitor.uid,name),error=>error.code==='already-exists');
  await assert.rejects(loginCaptain(db,auth,name,'incorrect password'),error=>error.code==='unauthenticated');
  const result=await recoverCaptain(db,auth,name);
  assert.deepEqual(await recoverCaptain(db,auth,'nobody@example.test'),result);
  const codes=await (await fetch(`${origin}/emulator/v1/projects/${projectId}/oobCodes`)).json();
  const reset=codes.oobCodes.find(code=>code.email===email&&code.requestType==='PASSWORD_RESET');
  assert.ok(reset?.oobCode,'Recovery delivers a real Firebase reset action');
  const newPassword='a different constellation password';
  await post('resetPassword',{oobCode:reset.oobCode,newPassword});
  assert.equal((await loginCaptain(db,auth,name,newPassword)).legacy,false);
  await assert.rejects(loginCaptain(db,auth,name,password),error=>error.code==='unauthenticated');
  await assert.rejects(post('resetPassword',{oobCode:reset.oobCode,newPassword:'another long password'}));
  const legacy=await auth.createUser({email:captainAlias('Legacy Captain'),password:'starlight-v1:old',displayName:'Legacy Captain'});
  assert.equal((await loginCaptain(db,auth,'Legacy Captain','old')).legacy,true);
  const prefixed=await auth.createUser({email:captainAlias('Prefix Captain'),password:'starlight-v1:securepassword',displayName:'Prefix Captain'});
  await claimCaptainName(db,auth,prefixed.uid,'Prefix Captain');
  await assert.rejects(loginCaptain(db,auth,'Prefix Captain','securepassword'),error=>error.code==='unauthenticated');
  await auth.updateUser(legacy.uid,{email:'legacy@example.test'});
  // Migrated aliases retain a private name mapping when an email is attached.
  await claimCaptainName(db,auth,legacy.uid,'Legacy Captain',true);
  assert.equal((await loginCaptain(db,auth,'Legacy Captain','old')).email,'legacy@example.test');
  for(let i=0;i<12;i++)await limitCaptainAttempts(db,'local-test','test captain','login',1000);
  await assert.rejects(limitCaptainAttempts(db,'another-ip','test captain','login',1000),error=>error.code==='resource-exhausted');
  console.log('PASS real Firebase registration, private username lookup, email login, legacy login, recovery/reset, reset replay rejection, password rejection, name collision, and rate limits');
} finally {await deleteApp(app);}
