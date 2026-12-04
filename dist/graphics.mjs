function fit(canvas) {
  const w=canvas.clientWidth,h=canvas.clientHeight,d=Math.min(2,devicePixelRatio||1);
  canvas.width=Math.round(w*d);
  canvas.height=Math.round(h*d);
  const ctx=canvas.getContext('2d');
  ctx.scale(d,d);
  return {ctx,w,h};
}
function line(ctx,x,y,a,b,color,width=1){
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
}
function orbit(canvas){
  const {ctx,w,h}=fit(canvas);
  for(let x=0;x<w;x+=23)line(ctx,x,0,x,h,'#6c9cac23');
  for(let y=0;y<h;y+=23)line(ctx,0,y,w,y,'#6c9cac23');
  const cx=w*.59,cy=h*.54,a=Math.min(w*.33,h*.68),b=a*.60,rotation=-.27,c=Math.sqrt(a*a-b*b);
  ctx.save();ctx.translate(cx,cy);ctx.rotate(rotation);
  for(const [scale,color] of [[.66,'#477a8170'],[1,'#93eedec7'],[1.32,'#477a8188']]){
    ctx.beginPath();ctx.ellipse(0,0,a*scale,b*scale,0,0,2*Math.PI);ctx.strokeStyle=color;ctx.lineWidth=1.1;ctx.stroke();
  }
  const θ=-1.02,x=a*Math.cos(θ),y=b*Math.sin(θ);
  line(ctx,-a*1.36,0,a*1.36,0,'#6c9cac77');
  line(ctx,0,-b*1.32,0,b*1.32,'#6c9cac77');
  line(ctx,-c,0,x,y,'#82e8cf86');
  const glow=ctx.createRadialGradient(-c,0,1,-c,0,36);
  glow.addColorStop(0,'#fde6a9');glow.addColorStop(.21,'#ffd37ac0');glow.addColorStop(1,'#ffd37a00');
  ctx.fillStyle=glow;ctx.fillRect(-c-36,-36,72,72);
  ctx.fillStyle='#abf9e9';ctx.beginPath();ctx.arc(x,y,5,0,2*Math.PI);ctx.fill();
  const dx=-Math.sin(θ)*a,dy=Math.cos(θ)*b,L=Math.hypot(dx,dy),ux=dx/L,uy=dy/L;
  line(ctx,x,y,x+ux*42,y+uy*42,'#aef5e8',1.6);
  line(ctx,x+ux*42,y+uy*42,x+ux*33-uy*5,y+uy*33+ux*5,'#aef5e8',1.6);
  line(ctx,x+ux*42,y+uy*42,x+ux*33+uy*5,y+uy*33-ux*5,'#aef5e8',1.6);
  ctx.restore();
  ctx.fillStyle='#92cacd';ctx.font='12px Consolas, monospace';
  if(w>350)ctx.fillText(document.documentElement.lang==='tr'?'ELİPTİK YÖRÜNGE':'ELLIPTICAL ORBIT',Math.max(6,w-150),h-23);
}
export function drawOrbit(canvas){
  const redraw=()=>orbit(canvas);
  const observer=new ResizeObserver(redraw);observer.observe(canvas);redraw();
  window.addEventListener('atlas-style',redraw);
  return ()=>{observer.disconnect();window.removeEventListener('atlas-style',redraw);};
}
export function setupLab(canvas){
  const range=document.querySelector('#energy'),result=document.querySelector('#energy-result');
  function redraw(){
    const {ctx,w,h}=fit(canvas),E=Number(range.value),top=17,left=32,bottom=h-30;
    const xMap=x=>left+(x+3.2)*(w-left-16)/6.4;
    const yMap=y=>bottom-y*(bottom-top)/22;
    for(let y=0;y<=20;y+=5){
      line(ctx,left,yMap(y),w-12,yMap(y),'#345062');
      ctx.fillStyle='#b4c8da';ctx.font='12px system-ui';ctx.fillText(y,5,yMap(y)+3);
    }
    ctx.strokeStyle='#82e8cf';ctx.lineWidth=2;ctx.beginPath();
    for(let i=0;i<=100;i++){const x=-3.15+6.3*i/100;const arg=[xMap(x),yMap(2*x*x)];if(i===0)ctx.moveTo(...arg);else ctx.lineTo(...arg);}
    ctx.stroke();
    line(ctx,left,yMap(E),w-12,yMap(E),'#f8ce83',2);
    const t=Math.sqrt(E/2);
    for(const x of [-t,t]){
      ctx.fillStyle='#ffdc94';ctx.beginPath();ctx.arc(xMap(x),yMap(E),5,0,2*Math.PI);ctx.fill();
    }
    ctx.fillStyle='#c1d5e5';ctx.font='12px system-ui';ctx.fillText('x (m)',w-39,h-8);ctx.fillText('J',7,16);
    result.textContent='E = '+E.toFixed(1)+' J · Allowed interval: −'+t.toFixed(2)+' ≤ x ≤ '+t.toFixed(2)+' m';
  }
  range.addEventListener('input',redraw);
  const observer=new ResizeObserver(redraw);observer.observe(canvas);redraw();
  window.addEventListener('atlas-style',redraw);
  return ()=>{observer.disconnect();window.removeEventListener('atlas-style',redraw);};
}
