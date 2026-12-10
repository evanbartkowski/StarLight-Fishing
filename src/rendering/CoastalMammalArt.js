// Original native Canvas illustrations, shared by the ocean and specimen views.
// Paths are cached; only the tail/flipper poses change while swimming.
const paths=new Map();
// Minimal tracing fallback for Canvas hosts without Path2D (including headless
// geometry validation). Both paths use exactly the same authored contours.
const traces=new Map();
function trace(ctx,d){
  if(!traces.has(d)){
    const tokens=d.match(/[a-z]|[-+]?(?:\d*\.)?\d+/gi),commands=[];
    let index=0,command,x=0,y=0,startX=0,startY=0;
    const arity={M:2,L:2,C:6,Q:4,H:1,V:1};
    const methods={M:'moveTo',L:'lineTo',C:'bezierCurveTo',Q:'quadraticCurveTo'};
    while(index<tokens.length){
      if(/^[a-z]$/i.test(tokens[index]))command=tokens[index++];
      const type=command.toUpperCase(),relative=command!==type;
      if(type==='Z'){commands.push(['closePath',[]]);x=startX;y=startY;continue;}
      const args=tokens.slice(index,index+arity[type]).map(Number);index+=arity[type];
      if(type==='H'){x=args[0]+(relative?x:0);commands.push(['lineTo',[x,y]]);}
      else if(type==='V'){y=args[0]+(relative?y:0);commands.push(['lineTo',[x,y]]);}
      else{
        if(relative)for(let i=0;i<args.length;i+=2){args[i]+=x;args[i+1]+=y;}
        x=args.at(-2);y=args.at(-1);commands.push([methods[type],args]);
        if(type==='M'){startX=x;startY=y;command=relative?'l':'L';}
      }
    }
    traces.set(d,commands);
  }
  ctx.beginPath();for(const [method,args] of traces.get(d))ctx[method](...args);
}
function path(ctx,d,color,width=0){
  const native=typeof Path2D!=='undefined';
  if(native){if(!paths.has(d))paths.set(d,new Path2D(d));}else trace(ctx,d);
  if(width){ctx.strokeStyle=color;ctx.lineWidth=width;if(native)ctx.stroke(paths.get(d));else ctx.stroke();}
  else {ctx.fillStyle=color;if(native)ctx.fill(paths.get(d));else ctx.fill();}
}
function oval(ctx,x,y,rx,ry,color,rotation=0){ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,rx,ry,rotation,0,Math.PI*2);ctx.fill();}
function eye(ctx,x,y){oval(ctx,x,y,1.6,1.95,'#253c43');oval(ctx,x+.45,y-.65,.58,.65,'#fbffff');}

export function drawCoralDugong(ctx,primary,secondary,fin,t){
  ctx.lineCap='round';ctx.lineJoin='round';
  // A crescent fluke, set into a narrowing peduncle rather than a triangle.
  ctx.save();ctx.translate(-22,1);ctx.rotate(Math.sin(t*2.6)*.13);
  path(ctx,'M4-3C-2-3-6-6-12-12Q-11-4-7 0Q-11 5-12 12C-6 7-2 5 4 3Z',fin);
  path(ctx,'M-8-7Q-5-1 2 0Q-5 2-8 7',secondary,.65);ctx.restore();
  path(ctx,'M-24-3C-20-13-7-17 6-13C15-12 21-7 23 0C26 6 20 13 10 14C-4 16-17 10-24 4Z',primary);
  path(ctx,'M-21 1C-13 8 1 10 17 7Q25 7 21 11C9 18-14 13-21 1Z',fin);
  path(ctx,'M-17-6C-7-15 9-12 14-7C4-10-7-10-17-6Z',secondary);
  // Small far flipper and a fleshy, downturned upper lip.
  oval(ctx,11,8,3.4,6.7,fin,-.5);
  oval(ctx,18,-1,9.2,8.7,primary,-.2);
  oval(ctx,23,3,6.2,5.1,secondary,.18);
  oval(ctx,21.3,5.5,4.5,2.4,'#d9e9dc',.13);
  oval(ctx,24.7,.3,.85,.58,'#4f7476',.3);
  eye(ctx,18.5,-4.2);oval(ctx,18.8,.5,2,1,'#d89b9e');
  path(ctx,'M23 4Q24.5 5.6 26.3 4.3','#638b87',.7);
  path(ctx,'M24 3L28.5 2M24.5 4.1L29 4.3M23.7 5.2L27.5 6.5','#8ba79c',.5);
  ctx.save();ctx.translate(7,5);ctx.rotate(Math.sin(t*2.2)*.07);
  path(ctx,'M-4-2C1-5 7-1 7 5Q6 12 1 13C-2 10-3 4-4-2Z',fin);
  path(ctx,'M-1 0Q3 2 4 9',secondary,.8);ctx.restore();
}

export function drawPacificOtter(ctx,primary,secondary,fin,t){
  // Apply to the shared artwork so swimming fish and saved specimens match.
  ctx.save();ctx.scale(.8,.8);
  ctx.lineCap='round';ctx.lineJoin='round';
  ctx.save();ctx.translate(-19,1);ctx.rotate(Math.sin(t*3)*.12);
  path(ctx,'M3-4C-4-5-9-3-15 2Q-18 5-14 6C-8 6-3 4 3 4Z',fin);
  path(ctx,'M-12 3Q-6 0 0-1',primary,1.2);ctx.restore();
  oval(ctx,-5,0,20.5,11.4,primary,.07);
  path(ctx,'M-22 2C-14 9-1 7 10 4Q13 13-1 12C-12 12-20 9-22 2Z',fin);
  oval(ctx,-1,2,12.5,7,secondary,.1);
  // Rounded, webbed rear feet; tucked paws cradle a little tide shell.
  oval(ctx,-18,8,5.4,3.1,fin,-.3);oval(ctx,-10.5,10.5,4.8,2.8,primary,.18);
  path(ctx,'M-20 8l2 2m1-3 2 2m2 1 1 2m2-2 1 2',secondary,.55);
  oval(ctx,11,-12,3.6,3.7,fin);oval(ctx,22,-11,3,3.3,fin);
  oval(ctx,11,-12,1.8,2,'#bc9383');oval(ctx,22,-11,1.5,1.8,'#bc9383');
  oval(ctx,16,-4.5,10.5,9.6,primary,.05);
  path(ctx,'M8-8Q10-13 15-9Q20-13 24-8L26-2Q25 5 19 5Q10 6 8-1Z',secondary);
  oval(ctx,23,.7,5.2,3.9,'#f0dfbb',.1);
  eye(ctx,19.8,-5.5);oval(ctx,25,-1,1.9,1.25,'#35414a');
  oval(ctx,24.5,-1.4,.65,.35,'#9eaaa7');
  path(ctx,'M24.8 0v1.8m0 0q-1.7 1.5-3 0m3 0q1 1.3 2.1.3','#665b52',.65);
  oval(ctx,17.8,-.1,1.7,.8,'#d6a29b');
  path(ctx,'M4 5Q1 0 5-1Q7-3 9 0Q12 0 12 3L8 8Z','#b4d9cf');
  path(ctx,'M8 7L5 1m3 6V0m0 7 3-5','#6b9b98',.6);
  oval(ctx,1.8,5,3.2,2.3,primary,-.55);oval(ctx,11.5,5.7,3,2.3,primary,.25);
  path(ctx,'M1 4.5l1.8 1m7.8-.3 1.8.7',secondary,.7);
  ctx.restore();
}
