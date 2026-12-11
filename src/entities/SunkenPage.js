import { Treasure } from './Treasure.js';
import {manuscriptAppearance} from '../data/ManuscriptAppearance.js';

/** Uses the same collision and line attachment as other dredged treasures. */
export class SunkenPage extends Treasure {
  constructor(page,x,y,realmId,depth){
    super({id:page.id,name:page.title,category:'sunken_page',rarity:'rare',value:0,radius:17,worldScale:1},x,y);
    this.isSunkenPage=true;this.pageId=page.id;this.nonSellable=true;
    this.foundRealmId=realmId;this.foundDepth=depth;this.page=page;
    this.appearance=manuscriptAppearance(page);
  }
  renderArtifact(c,cameraY){
    c.save();
    try{
      c.translate(this.x,this.y-cameraY);c.rotate(Math.sin(this.timer*.8)*.09-.12);
      c.fillStyle='#a9dbde';c.globalAlpha=.08+.035*Math.sin(this.timer*1.7);c.beginPath();c.ellipse(0,0,29,24,0,0,Math.PI*2);c.fill();c.globalAlpha=1;
      c.fillStyle=this.appearance.edge;c.beginPath();c.moveTo(-14,-17);c.lineTo(14,-14);c.lineTo(15,17);c.lineTo(-12,19);c.closePath();c.fill();
      c.fillStyle=this.appearance.mid;c.beginPath();c.moveTo(-13,-18);c.lineTo(6,-20);c.quadraticCurveTo(11,-19,13,-15);c.lineTo(14,14);c.lineTo(6,13);c.lineTo(-1,16);c.lineTo(-13,15);c.closePath();c.fill();
      c.fillStyle=this.appearance.light;c.beginPath();c.moveTo(6,-20);c.lineTo(7,-12);c.lineTo(13,-15);c.closePath();c.fill();
      c.strokeStyle=this.appearance.ink;c.lineWidth=.7;c.globalAlpha=.6;c.beginPath();
      for(let i=0;i<4;i++){c.moveTo(-8,-9+i*4);c.quadraticCurveTo(-1,-11+i*4,8,-10+i*4);}c.stroke();c.globalAlpha=1;
      c.strokeStyle='#e8c377';c.lineWidth=1;c.beginPath();c.moveTo(-16,6);c.quadraticCurveTo(-2,2,16,4);c.stroke();
      c.fillStyle='#864758';c.beginPath();c.arc(3,4,3.5,0,Math.PI*2);c.fill();
      c.fillStyle='#f8e7b4';c.beginPath();c.moveTo(3,1.5);c.lineTo(4,4);c.lineTo(3,6);c.lineTo(2,4);c.closePath();c.fill();
      for(let i=0;i<3;i++){
        const t=this.timer*.45+i*2.1;c.globalAlpha=.2+.2*Math.sin(t);c.fillStyle='#d5eff5';c.beginPath();c.arc(Math.sin(t)*23,-24+Math.cos(t)*6,1,0,Math.PI*2);c.fill();
      }
    }finally{c.restore();}
  }
}
