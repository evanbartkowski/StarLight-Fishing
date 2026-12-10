// Keep the actual menu (including its responsive layout) in the top layer while
// it falls away. Its original DOM position and event handlers survive entry.
export function descendWelcome(dialog,welcome,{reducedMotion=false}={}){
 if(!welcome?.isConnected||welcome.style.display==='none')return Promise.resolve();
 const duration=reducedMotion?250:3200,marker=document.createComment('welcome departure'),scene=document.createElement('div');
 scene.className='voyage-entry-scene';scene.setAttribute('aria-hidden','true');
 welcome.before(marker);
 const world=document.getElementById('game-canvas');
 if(world?.width&&world?.height){
  const image=document.createElement('canvas');image.className='voyage-entry-world';image.width=world.width;image.height=world.height;
  try{image.getContext('2d').drawImage(world,0,0);scene.append(image);}catch{/* A protected canvas can recede against black instead. */}
 }
 welcome.inert=true;welcome.setAttribute('aria-hidden','true');scene.append(welcome);dialog.prepend(scene);
 dialog.style.setProperty('--voyage-entry-ms',duration+'ms');dialog.dataset.entry='welcome';dialog.dataset.phase='entering';dialog.classList.add('voyage-entering');dialog.focus({preventScroll:true});
 return new Promise(resolve=>{
  let timer,done=false;
  const finish=()=>{
   if(done)return;done=true;clearTimeout(timer);scene.removeEventListener('animationend',onEnd);scene.removeEventListener('animationcancel',onEnd);
   welcome.classList.add('welcome-overlay-hidden');welcome.style.display='none';
   if(marker.parentNode)marker.replaceWith(welcome);else document.body.append(welcome);
   scene.remove();dialog.classList.remove('voyage-entering');dialog.dataset.phase='loading';resolve();
  };
  const onEnd=event=>{if(event.target===scene&&event.animationName==='voyage-abyss-fall')finish();};
  scene.addEventListener('animationend',onEnd);scene.addEventListener('animationcancel',onEnd);
  timer=setTimeout(finish,reducedMotion?duration:duration+180);
 });
}
