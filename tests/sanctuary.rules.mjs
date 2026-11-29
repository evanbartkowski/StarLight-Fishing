import test,{before,after}from'node:test';import{readFile}from'node:fs/promises';import{initializeTestEnvironment,assertFails}from'@firebase/rules-unit-testing';import{doc,getDoc,setDoc}from'firebase/firestore';let env;
before(async()=>{env=await initializeTestEnvironment({projectId:'demo-starlight-fishing',firestore:{rules:await readFile('firestore.rules','utf8')}});});after(async()=>env?.cleanup());
test('private aquarium authority, secret seeds, receipts and social limits cannot be read or forged by owners or visitors',async()=>{
 const paths=['aquariumSanctuaries/host','sanctuaryReceipts/host_request123','sanctuaryVisitors/host_visitor','sanctuaryFeeding/visitor_1'];
 await env.withSecurityRulesDisabled(async ctx=>{for(const path of paths)await setDoc(doc(ctx.firestore(),path),{_secret:'private',rewards:[{kind:'gem',amount:1}]});});
 for(const context of [env.unauthenticatedContext(),env.authenticatedContext('host'),env.authenticatedContext('visitor')])for(const path of paths){await assertFails(getDoc(doc(context.firestore(),path)));await assertFails(setDoc(doc(context.firestore(),path),{rewards:[{kind:'gem',amount:99999}]}));}
});
