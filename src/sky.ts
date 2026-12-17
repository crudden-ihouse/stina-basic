// Constellations and a short-lived trail in the sky, behind the text and portrait.
export function nightSky(cover: HTMLElement) {
  const canvas=cover.querySelector<HTMLCanvasElement>('canvas')!;
  const ctx=canvas.getContext('2d');
  if (!ctx) return;
  const stars = [
    [[-.02,.46],[.027,.38],[.062,.41],[.117,.18],[.172,.167]],
    [[.383,.24],[.416,.29],[.472,.25],[.5,.363],[.562,.417]],
    [[.81,.484],[.89,.39],[.948,.399],[.99,.31],[1.01,.22]],
    [[.33,.668],[.386,.60],[.398,.55],[.45,.62],[.478,.60]],
  ];
  const trail:{x:number;y:number;dx:number;dy:number;lifetime:number}[]=[];
  let x=0,y=0,lastX=0,lastY=0, w=1,h=1, raf=0, time=0, prev=0, inView=false;
  const tau=Math.PI*2;
  const enabled=()=>inView&&!document.hidden&&!document.documentElement.classList.contains('paused');
  function schedule(){
    if(!enabled()) {
      cancelAnimationFrame(raf);
      raf=0;
      trail.length=0;
      ctx!.clearRect(0,0,w,h);
    } else if(!raf) {
      prev=performance.now();
      raf=requestAnimationFrame(render);
    }
  }
  const pen=ctx;
  function shine(cx:number,cy:number,r:number,alpha:number) {
    pen.fillStyle='rgba(255,216,140,'+alpha+')';
    pen.beginPath();pen.arc(cx,cy,r,0,tau);pen.fill();
    if(r>1.55) {
      pen.beginPath();
      pen.moveTo(cx-r*2.6,cy);pen.lineTo(cx-r*.4,cy-r*.45);
      pen.lineTo(cx,cy-r*3.8);pen.lineTo(cx+r*.4,cy-r*.45);
      pen.lineTo(cx+r*2.6,cy);pen.lineTo(cx+r*.4,cy+r*.45);
      pen.lineTo(cx,cy+r*3.8);pen.lineTo(cx-r*.4,cy+r*.45);pen.fill();
    }
  }
  function render(now:number) {
    const dt=Math.max(0,Math.min(.05,(now-prev)/1000));
    prev=now;
    time+=dt;
    x+=(lastX-x)*dt*4;
    y+=(lastY-y)*dt*4;
    pen.clearRect(0,0,w,h);
    if(w>700) {
      for(const [n,group] of stars.entries()) {
        let ax=0,ay=0;
        for(const [i,[u,v]] of group.entries()) {
          const cx=u*w+(n+1)*x*4, cy=v*h+y*8+Math.sin(time*.4+u*20)*2;
          const f=Math.max(0,Math.min(1,time*2.4-.5*i-n*.55));
          if(i) {
            pen.lineWidth=.78;
            pen.strokeStyle='rgba(255,212,138,'+(.27+.09*Math.sin(time*.8+2*n))+')';
            pen.beginPath();pen.moveTo(ax,ay);pen.lineTo(ax+(cx-ax)*f,ay+(cy-ay)*f);pen.stroke();
          }
          shine(cx,cy,i===2?1.9:1.18,f*(.6+.25*Math.sin(i+n+time)));
          ax=cx;ay=cy;
        }
      }
    }
    // Two slanting meteor tracks with different periods.
    for(let i=0;i<2;i++) {
      const t=((time+i*4)%(8.7+i*3))/1.65;
      if(t>1) continue;
      const a=(i ? .49 : .93)*w-t*w*.33,b=h*(.12+.31*t);
      const tail=Math.min(145,w*.1);
      const grad=pen.createLinearGradient(a,b,a+tail,b-tail*.46);
      grad.addColorStop(0,'rgba(255,231,178,'+.85*Math.sin(t*Math.PI)+')');
      grad.addColorStop(1,'rgba(255,209,128,0)');
      pen.strokeStyle=grad;pen.lineWidth=1.3;
      pen.beginPath();pen.moveTo(a,b);pen.lineTo(a+tail,b-tail*.46);pen.stroke();
      shine(a,b,1.7,Math.sin(Math.PI*t));
    }
    for(let i=trail.length-1;i>=0;i--) {
      const p=trail[i];
      p.lifetime-=dt;
      if(p.lifetime<0){trail.splice(i,1);continue;}
      p.dy+=dt*62;
      p.x+=p.dx*dt;
      p.y+=p.dy*dt;
      shine(p.x,p.y,p.lifetime*2.8,p.lifetime);
    }
    raf=requestAnimationFrame(render);
  }
  function sprinkle(e:PointerEvent,amount:number) {
    if(!enabled())return;
    const px=e.clientX,py=e.clientY+window.scrollY;
    lastX=px/w-.5;
    lastY=py/h-.5;
    for(let i=0;i<amount && trail.length<62;i++){
      const a=Math.random()*tau,speed=(amount>1?128:40)*Math.random();
      trail.push({x:px,y:py,dx:speed*Math.cos(a),dy:speed*Math.sin(a)-9,lifetime:.35+Math.random()*.55});
    }
  }
  cover.addEventListener('pointermove',e=>{ if(e.pointerType==='mouse') sprinkle(e,1); });
  cover.addEventListener('pointerdown',e=>sprinkle(e,20));
  cover.addEventListener('pointerleave',()=>lastX=lastY=0);
  new ResizeObserver(()=>{
    w=canvas.clientWidth;h=canvas.clientHeight;
    const pixelRatio=Math.min(devicePixelRatio,2);
    canvas.width=w*pixelRatio;canvas.height=h*pixelRatio;
    pen.setTransform(pixelRatio,0,0,pixelRatio,0,0);
  }).observe(canvas);
  new IntersectionObserver(([entry])=>{ inView=entry.isIntersecting;schedule(); }).observe(cover);
  document.addEventListener('motionchange',schedule);
  document.addEventListener('visibilitychange',schedule);
}
