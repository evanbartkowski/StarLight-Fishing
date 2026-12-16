import { accountManager } from '../systems/AccountManager.js';
const escape = value => String(value || '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

export function openPasswordRecovery(ui, identifier = '') {
  ui.activeModal='account-recovery';
  ui.openModal('Find your way back',`<form id="captain-recovery" class="captain-account-form"><p>Enter your captain name or email. If the account has an attached email address, we will send a secure password reset link.</p><label for="recovery-identifier">Username or email</label><input id="recovery-identifier" class="auth-input" autocomplete="username" maxlength="254" value="${escape(identifier)}" required><p class="captain-form-status" role="status" id="recovery-status"></p><button class="btn btn-primary" type="submit">Send reset link</button><p class="customize-note">Accounts created without an email cannot receive recovery links. You can attach an email in Settings after signing in.</p></form>`);
  document.getElementById('captain-recovery').onsubmit=async event=>{
    event.preventDefault();const button=event.currentTarget.querySelector('button'),status=document.getElementById('recovery-status');
    if(button.disabled)return;button.disabled=true;status.textContent='Checking recovery options…';
    const result=await accountManager.requestPasswordReset(document.getElementById('recovery-identifier').value);
    status.textContent=result.message;button.disabled=false;
  };
  document.getElementById('recovery-identifier').focus();
}

export function openGuestUpgrade(ui) {
  ui.saveSystem.save();ui.activeModal='account-upgrade';
  ui.openModal('Make this voyage yours',`<form id="captain-upgrade" class="captain-account-form"><p>Keep your guest level, catches, coins, gear, aquarium, and settings. Create a captain account to carry this voyage between devices.</p><label for="upgrade-username">Captain name</label><input id="upgrade-username" class="auth-input" autocomplete="username" minlength="3" maxlength="20" required><label for="upgrade-email">Email <span class="field-optional">optional · for password recovery</span></label><input id="upgrade-email" class="auth-input" type="email" autocomplete="email" maxlength="254"><label for="upgrade-password">Password</label><input id="upgrade-password" class="auth-input" type="password" autocomplete="new-password" minlength="4" maxlength="42" required><small>Use 4–42 characters.</small><p id="upgrade-status" class="captain-form-status" role="status"></p><button class="btn btn-primary" type="submit">Create account &amp; keep my progress</button><p class="customize-note">By creating a captain account you agree to our <a href="/terms-of-service" target="_blank" rel="noopener">Terms of Service</a> and <a href="/privacy-policy" target="_blank" rel="noopener">Privacy Policy</a>.</p></form>`);
  document.getElementById('captain-upgrade').onsubmit=async event=>{
    event.preventDefault();const button=event.currentTarget.querySelector('button'),status=document.getElementById('upgrade-status');
    if(button.disabled)return;button.disabled=true;status.textContent='Securing your captain and saving this voyage…';
    const username=document.getElementById('upgrade-username').value,password=document.getElementById('upgrade-password').value,email=document.getElementById('upgrade-email').value;
    ui.saveSystem.save();
    const result=await accountManager.register(username,password,{email,preserveGuest:true});
    if(!result.success){status.textContent=result.message;button.disabled=false;return;}
    ui.saveSystem.switchToAccount(result.username);ui.saveSystem.save();await accountManager.syncCloudSave();
    ui.closeModal();ui.showToast(result.notice || 'Your guest voyage is now a captain account. All progress kept.');ui.openSettings();
  };
  document.getElementById('upgrade-username').focus();
}

export function openRecoveryEmail(ui) {
  ui.activeModal='account-email';
  ui.openModal('Protect your next voyage',`<form id="captain-email-form" class="captain-account-form"><p>Attach or change your recovery email. We will send a verification link; the address changes only after you verify it.</p><label for="captain-recovery-email">Email address</label><input id="captain-recovery-email" class="auth-input" type="email" autocomplete="email" maxlength="254" required><p id="captain-email-status" class="captain-form-status" role="status"></p><button class="btn btn-primary" type="submit">Send verification link</button></form>`);
  document.getElementById('captain-email-form').onsubmit=async event=>{
    event.preventDefault();const button=event.currentTarget.querySelector('button'),status=document.getElementById('captain-email-status');if(button.disabled)return;button.disabled=true;
    try{const cloud=await accountManager.loadCloud();await cloud.attachRecoveryEmail(document.getElementById('captain-recovery-email').value.trim());status.textContent='Verification link sent. Open it to attach your recovery email.';}
    catch(error){status.textContent=error.code==='auth/requires-recent-login'?'For your security, sign out and log in again before changing your email.':'The email could not be attached. Check the address and try again.';}finally{button.disabled=false;}
  };
}
