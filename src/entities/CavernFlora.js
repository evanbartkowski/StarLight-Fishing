const TAU=Math.PI*2;
export class CavernFlora{
  constructor(config,point){Object.assign(this,config,point);this.radius=24;this.isCavern=true;this.timer=point.phase;this.retraction=0;this.spores=0;this.cooldown=0;}
  update(dt){const sec=dt/1000;this.timer+=sec;this.retraction=Math.max(0,this.retraction-sec*.7);this.spores=Math.max(0,this.spores-sec);this.cooldown=Math.max(0,this.cooldown-sec);}
  checkHookInteraction(hook,particles){
    if(this.cooldown||Math.hypot(hook.x-this.x,hook.y-this.y)>35)return false;
    this.cooldown=5;this.retraction=1;
    if(this.kind==='orchid'){this.spores=5;particles?.emitSparkles?.(this.x,this.y,6,this.tip);}
    return true;
  }
  render(c,cameraY=0){
    const reduced=globalThis.__starlightSettings?.reducedMotion,t=reduced?0:this.timer;
    c.save();c.translate(this.x,this.y-cameraY);c.scale(this.side==='right'?-1:1,1);c.lineCap='round';
    const line=(color,width,draw)=>{c.strokeStyle=color;c.lineWidth=width;c.beginPath();draw();c.stroke();};
    const oval=(x,y,rx,ry,color)=>{c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);c.fill();};
    // Rooted rock-shelf holdfast embedded flush into the cavern cliff face
    oval(-11,8,15,9,'#172d3a');
    oval(-8,6,11,5.5,`${this.color}44`);
    if(this.kind==='lacefern'){
      const length=40*(1-this.retraction*.7);
      for(let stem=0;stem<4;stem++){
        const angle=-.6+stem*.45,x=Math.cos(angle)*length,y=Math.sin(angle)*length;
        line(this.color,1.4,()=>{c.moveTo(-16,7);c.quadraticCurveTo(6+Math.sin(t+stem)*3,-4,x,y);});
        for(let i=1;i<7;i++){const u=i/7;line(this.tip,.7,()=>{c.moveTo(x*u,y*u);c.lineTo(x*u+3,y*u-6*(1-u*.5));c.moveTo(x*u,y*u);c.lineTo(x*u+5,y*u+5);});}
      }
    }else if(this.kind==='bellfungus'){
      for(let i=0;i<4;i++){
        const x=i*7-2,y=Math.sin(i*2)*12-12;
        line(this.color,2.2,()=>{c.moveTo(-15,10);c.quadraticCurveTo(x-4,6,x,y);});
        c.fillStyle=this.color;c.beginPath();c.moveTo(x-9,y);c.bezierCurveTo(x-12,y-14,x+12,y-14,x+9,y);c.quadraticCurveTo(x,y+5,x-9,y);c.fill();
        oval(x,y,7,2,this.tip);line(this.tip,.6,()=>{c.moveTo(x-3,y-9);c.lineTo(x-1,y-3);});
      }
    }else if(this.kind==='anemone'){
      oval(-7,9,14,7,this.color);
      for(let i=0;i<11;i++){
        const x=-9+(i-5)*1.8,height=27*(1-this.retraction*.7);
        line(i%2?this.color:this.tip,1.8,()=>{c.moveTo(x,8);c.bezierCurveTo(x-2,-4,x+Math.sin(t*1.3+i)*7,-height,x+8,-height);});
      }
    }else if(this.kind==='orchid'){
      line(this.color,2,()=>{c.moveTo(-15,9);c.quadraticCurveTo(8,2,10,-15);});
      for(let i=0;i<5;i++){c.save();c.translate(10,-16);c.rotate(i*TAU/5);c.fillStyle=this.color;c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-10,-7,-7,-21,0,-22);c.bezierCurveTo(10,-15,10,-7,0,0);c.fill();c.restore();}
      oval(10,-16,4,4,this.tip);
      if(this.spores>0)for(let i=0;i<8;i++){const rise=(t*11+i*9)%60;c.globalAlpha=(1-rise/70)*.7;oval(10+Math.sin(i*3+t*.3)*rise*.5,-20-rise,1,1,this.tip);}
    }else{
      for(let i=0;i<6;i++){
        const x=i*3.5-3,h=16+Math.sin(i*3)*9+i*3;
        line(this.color,1.4,()=>{c.moveTo(x-14,9);c.quadraticCurveTo(x-5,-h*.5,x+Math.sin(t+i)*2,-h);});
        c.fillStyle=this.tip;c.beginPath();c.moveTo(x,-h-6);c.lineTo(x+2,-h);c.lineTo(x,-h+4);c.lineTo(x-2,-h);c.closePath();c.fill();
      }
    }
    c.restore();
  }
}
