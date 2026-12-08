// Run with an authenticated Firebase CLI account that administers this project.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
(async()=>{
 let cli;try{cli=require.resolve('firebase-tools/lib/auth.js');}catch{cli=path.join(process.env.APPDATA,'npm/node_modules/firebase-tools/lib/auth.js');}
 const auth=require(cli),account=auth.getGlobalDefaultAccount();if(!account)throw Error('Sign in to the Firebase CLI first.');
 const token=await auth.getAccessToken(account.tokens.refresh_token,[]);
 const headers={Authorization:`Bearer ${token.access_token}`,'Content-Type':'application/json','X-Goog-User-Project':'starlight-fishing'};
 const url='https://identitytoolkit.googleapis.com/admin/v2/projects/starlight-fishing/config';
 const response=await fetch(url+'?updateMask=signIn.email',{method:'PATCH',headers,body:JSON.stringify({signIn:{email:{enabled:true,passwordRequired:false}}})});
 const config=await response.json();if(!response.ok)throw Error(config.error?.message||'Unable to enable email recovery links.');
 assert.equal(config.signIn.email.enabled,true);assert.equal(Boolean(config.signIn.email.passwordRequired),false);
 console.log('Email recovery links and password login are enabled. Existing email templates are unchanged.');
})().catch(error=>{console.error(error.message);process.exitCode=1;});
