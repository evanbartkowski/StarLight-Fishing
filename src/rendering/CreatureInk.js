export const TAU=Math.PI*2;
export function shape(c,draw,fill,stroke=null,width=.8){c.beginPath();draw(c);if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}}
export function oval(c,x,y,rx,ry,fill,stroke=null,width=.8){shape(c,p=>p.ellipse(x,y,rx,ry,0,0,TAU),fill,stroke,width);}
export function line(c,draw,color,width=1){shape(c,draw,null,color,width);}
export function linear(c,x0,y0,x1,y1,a,b){const g=c.createLinearGradient(x0,y0,x1,y1);g.addColorStop(0,a);g.addColorStop(1,b);return g;}
export function eye(c,x,y,r,iris='#83bfc4'){oval(c,x,y,r,r,'#fff5de','#17313e',.6);oval(c,x+.3,y,r*.7,r*.78,iris);oval(c,x+.6,y,r*.31,r*.57,'#102835');oval(c,x+.6,y-r*.4,r*.2,r*.2,'#fff');}
