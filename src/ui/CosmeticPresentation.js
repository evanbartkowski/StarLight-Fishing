import {premiumLook} from '../rendering/GemShopArt.js';
import {drawCosmeticMoment} from '../rendering/CosmeticEffects.js';
let active=null;
export function stopCosmeticPresentation(){active?.();active=null;}
export function playTreasureCosmetic(save,target){
 stopCosmeticPresentation();const id=premiumLook(save,'treasure');if(!id||!target)return()=>{};
 const box=target.getBoundingClientRect(),canvas=document.createElement('canvas'),side=Math.min(360,window.innerWidth-24),dpr=Math.min(devicePixelRatio||1,1.5),reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
 canvas.className='cosmetic-treasure-reveal';canvas.setAttribute('aria-hidden','true');canvas.style.cssText=`position:fixed;pointer-events:none;z-index:12000;width:${side}px;height:${side}px;left:${Math.max(12,Math.min(window.innerWidth-side-12,box.left+box.width/2-side/2))}px;top:${Math.max(12,Math.min(window.innerHeight-side-12,box.top+box.height/2-side/2))}px`;
 canvas.width=canvas.height=side*dpr;document.body.append(canvas);const c=canvas.getContext('2d');if(!c){canvas.remove();return()=>{};}let frame,stopped=false;const started=performance.now(),duration=reduced?350:1800;
 const stop=()=>{if(stopped)return;stopped=true;cancelAnimationFrame(frame);canvas.remove();if(active===stop)active=null;};active=stop;
 const draw=now=>{if(stopped)return;if(!target.isConnected||now-started>=duration){stop();return;}c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,side,side);drawCosmeticMoment(c,id,'treasure',side/2,side*.58,side*.27,reduced?.42:(now-started)/duration);frame=requestAnimationFrame(draw);};draw(started);return stop;
}
