export const TAU=Math.PI*2;
export function shape(c,draw,fill,stroke=null,width=.8){c.beginPath();draw(c);if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}}
export function oval(c,x,y,rx,ry,fill,stroke=null,width=.8){shape(c,p=>p.ellipse(x,y,rx,ry,0,0,TAU),fill,stroke,width);}
export function line(c,draw,color,width=1){shape(c,draw,null,color,width);}
export function linear(c,x0,y0,x1,y1,a,b){const g=c.createLinearGradient(x0,y0,x1,y1);g.addColorStop(0,a);g.addColorStop(1,b);return g;}
export function eye(c,x,y,r,iris='#83bfc4'){oval(c,x,y,r,r,'#fff5de','#17313e',.6);oval(c,x+.3,y,r*.7,r*.78,iris);oval(c,x+.6,y,r*.31,r*.57,'#102835');oval(c,x+.6,y-r*.4,r*.2,r*.2,'#fff');}

// Reuse the same local contours for moving joints, in-game and in the field guide.
// Only constant absolute M/L/Q/C/Z outlines belong in this cache.
const contours=new Map();
export function paint(c,d,fill,stroke,width=.5){
 let path=contours.get(d);
 if(!path){
  if(typeof Path2D==='function') path=new Path2D(d);
  else {
   // Recording contexts and canvas implementations without Path2D.
   const methods={M:'moveTo',L:'lineTo',Q:'quadraticCurveTo',C:'bezierCurveTo',Z:'closePath'};
   const commands=d.match(/[MLQCZ][^MLQCZ]*/g).map(part=>[methods[part[0]],...(part.slice(1).match(/-?\d*\.?\d+/g)||[]).map(Number)]);
   path=ctx=>{for(const [method,...args] of commands)ctx[method](...args);};
  }
  contours.set(d,path);
 }
 if(typeof path==='function')return shape(c,path,fill,stroke,width);
 if(fill){c.fillStyle=fill;c.fill(path);}
 if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(path);}
}
export function wash(c,x,y,u,v,...colors){
 const g=c.createLinearGradient(x,y,u,v);
 colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));
 return g;
}
