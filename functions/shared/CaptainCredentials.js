// The entered password has its own limits. The versioned Firebase credential
// keeps short passphrases compatible with Firebase's native length policy.
// Firebase stores its salted password hash; this module never persists a secret.
export const CAPTAIN_PASSWORD_MIN=4;
export const CAPTAIN_PASSWORD_MAX=42;
export function validCaptainPassword(value){return typeof value==='string'&&value.length>=CAPTAIN_PASSWORD_MIN&&value.length<=CAPTAIN_PASSWORD_MAX;}
export function captainCredential(password,version=3){
 if(version===3&&!validCaptainPassword(password))throw Object.assign(Error('Use a password of 4 to 42 characters.'),{code:'invalid-argument'});
 return version===3?`starlight-v3:${password}`:version===1?`starlight-v1:${password}`:password;
}
