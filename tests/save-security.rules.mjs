import test,{before,after} from 'node:test';
import {readFile} from 'node:fs/promises';
import {initializeTestEnvironment,assertFails,assertSucceeds} from '@firebase/rules-unit-testing';
import {doc,setDoc,getDoc,serverTimestamp,Timestamp,writeBatch} from 'firebase/firestore';
if(!process.env.FIRESTORE_EMULATOR_HOST)throw Error('Use the isolated Firestore emulator.');
let env;
before(async()=>{env=await initializeTestEnvironment({projectId:'demo-starlight-fishing',firestore:{rules:await readFile('firestore.rules','utf8')}});});
after(async()=>env?.cleanup());
const payload=revision=>({snapshot:'{"coins":10}',revision,updatedAt:serverTimestamp()});
test('cloud saves begin at revision one and reject forged starting revisions',async()=>{
 const db=env.authenticatedContext('new-owner').firestore();
 await assertFails(setDoc(doc(db,'captainSaves','skipped-owner'),payload(50)));
 await assertFails(setDoc(doc(db,'captainSaves','new-owner'),payload(50)));
 await assertSucceeds(setDoc(doc(db,'captainSaves','new-owner'),payload(1)));
});
test('cloud saves require the next revision and retain private ownership',async()=>{
 await env.withSecurityRulesDisabled(async ctx=>{await setDoc(doc(ctx.firestore(),'captainSaves','owner'),{...payload(4),updatedAt:Timestamp.fromMillis(Date.now()-10000)});});
 const db=env.authenticatedContext('owner').firestore(),ref=doc(db,'captainSaves','owner');
 await assertFails(setDoc(ref,payload(4)));
 await assertFails(setDoc(ref,payload(40)));
 await assertFails(setDoc(doc(env.authenticatedContext('other').firestore(),'captainSaves','owner'),payload(5)));
 await assertFails(getDoc(doc(env.unauthenticatedContext().firestore(),'captainSaves','owner')));
 await assertSucceeds(setDoc(ref,payload(5)));
 await assertFails(setDoc(ref,payload(6)));
});
test('chat writes require the registered server identity and cannot forge events',async()=>{
 await env.withSecurityRulesDisabled(async ctx=>{await setDoc(doc(ctx.firestore(),'captainProfiles','chat-owner'),{username:'Real Captain'});});
 const db=env.authenticatedContext('chat-owner').firestore();
 const send=(id,sender,kind='player')=>{const batch=writeBatch(db);batch.set(doc(db,'fleetMessages',id),{senderId:'chat-owner',sender,text:'Ahoy',kind,createdAt:serverTimestamp()});batch.set(doc(db,'fleetSenders','chat-owner'),{messageId:id,sentAt:serverTimestamp()});return batch.commit();};
 await assertFails(send('forged-name','Other Captain'));
 await assertFails(send('forged-system','[Fleet Radio]'));
 await assertFails(send('forged-event','Real Captain','event'));
 await assertFails(setDoc(doc(db,'captainProfiles','chat-owner'),{username:'Impostor'}));
 await assertSucceeds(send('registered-name','Real Captain'));
});
