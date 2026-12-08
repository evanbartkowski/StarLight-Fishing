import {verifyPasswordResetCode} from 'firebase/auth';
import {getCloudClient,completePasswordReset} from './systems/CloudAccounts.js';
const query=new URLSearchParams(location.search),mode=query.get('mode'),code=query.get('oobCode');
const status=document.getElementById('account-action-status'),form=document.getElementById('reset-password-form');
async function handleAction(){
if(!['resetPassword','signIn'].includes(mode)){
 // Keep Firebase's established verification and email-change flows intact.
 if(['verifyEmail','recoverEmail','verifyAndChangeEmail','revertSecondFactorAddition'].includes(mode))location.replace('https://starlight-fishing.firebaseapp.com/__/auth/action'+location.search);
 else status.textContent='This link cannot be used. Request a new recovery email from the login screen.';
}else if(!code)status.textContent='This recovery link is incomplete. Request a new email from the login screen.';
else{
 const emailRecovery=mode==='signIn',email=document.getElementById('reset-email');
 try{
  if(!emailRecovery)await verifyPasswordResetCode(getCloudClient().auth,code);
  document.getElementById('recovery-email-field').hidden=!emailRecovery;email.required=emailRecovery;
  form.hidden=false;status.textContent=emailRecovery?'Confirm the email that received this link, then choose your new password.':'Your recovery link is ready.';
  form.addEventListener('submit',async event=>{
   event.preventDefault();
   const password=document.getElementById('reset-new-password').value,confirm=document.getElementById('reset-confirm-password').value;
   if(password!==confirm){status.textContent='The passwords do not match.';return;}
   const button=document.getElementById('reset-submit');button.disabled=true;status.textContent='Saving your new password…';
   try{await completePasswordReset(code,password,emailRecovery?email.value.trim().toLowerCase():undefined);form.reset();form.hidden=true;status.textContent='Password saved. Return to the game and log in with your username or email.';history.replaceState(null,'',location.pathname);}
   catch{status.textContent='This link has expired, the email does not match, or recovery could not finish. Request a new recovery email and try again.';button.disabled=false;}
  });
 }catch{status.textContent='This recovery link has expired or has already been used. Request a new email from the login screen.';}
}
}
void handleAction();
