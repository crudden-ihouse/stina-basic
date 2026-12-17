type Point = {x:number; y:number};
type Spark = Point & {vx:number; vy:number; time:number; life:number; hue:number};

const figure = document.querySelector<HTMLElement>('.lights')!;
const canvas = figure.querySelector('canvas')!;
const ctx = canvas.getContext('2d');
if (ctx) lightShow(ctx);

function lightShow(ctx: CanvasRenderingContext2D) {
  const count = Number(figure.dataset.total);
  const buttons = [...figure.querySelectorAll('button')];
  const groups = [...figure.querySelectorAll('g')];
  const length = 900, height = 290;
  const tau = 2 * Math.PI;
  // Equal spacing along the entire drawing, regardless of how many paths each shape uses.
  const shapes = groups.map(group => {
    const paths = [...group.querySelectorAll('path')];
    const distances = paths.map(p => p.getTotalLength());
    const total = distances.reduce((sum,d)=>sum+d,0);
    return Array.from({length:count},(_,i) => {
      let at = (i+.45) * total / count;
      let j = 0;
      while (j < paths.length-1 && at > distances[j]) at -= distances[j++];
      const {x,y} = paths[j].getPointAtLength(at);
      return {x,y};
    });
  });
  const linework = groups.map(g=>new Path2D([...g.querySelectorAll('path')].map(p=>p.getAttribute('d')).join(' ')));
  const halo = document.createElement('canvas');
  halo.width = halo.height = 72;
  const brush = halo.getContext('2d')!;
  const gold = brush.createRadialGradient(36,36,0,36,36,36);
  gold.addColorStop(0,'#fffef4'); gold.addColorStop(.14,'#ffefa8');
  gold.addColorStop(.22,'#ffc061bb'); gold.addColorStop(.48,'#ffa03045');
  gold.addColorStop(1,'#ffbc3000');
  brush.fillStyle = gold;
  brush.fillRect(0,0,72,72);

  const points:Point[] = shapes[0].map((_,i)=>({x:450+421*Math.sin(85*i),y:140+128*Math.cos(i*28)}));
  let from = points.map(p=>({...p}));
  let baseSize = 10;
  let active = 0;
  let started = -1, last = 0, next = 0, elapsed = 0;
  let seen = false, onScreen = false, burst = false;
  let sparks:Spark[] = [];
  let pointer:Point | undefined;
  const paused = () => document.documentElement.classList.contains('paused');
  function fireworks(x:number,y:number) {
    for (let i=0;i<50;i++) {
      const angle = Math.random()*tau;
      const speed = 40+Math.random()*92;
      sparks.push({x,y,vx:Math.sin(angle)*speed,vy:Math.cos(angle)*speed-23,time:0,life:.65+Math.random()*.9,hue:i%3});
    }
  }
  function draw(now:number) {
    next=0;
    const still=paused();
    const dt = Math.max(0,Math.min(.05,(now-last)/1000));
    last=now;
    if (!still) elapsed+=dt;
    const since = still ? 5 : elapsed-started;
    const dest=shapes[active];
    ctx.clearRect(0,0,length,height);
    if (since>1.15 && !burst && !still) {
      burst=true;
      fireworks(active===0?235:140,87);
      fireworks(active===0?596:750,74);
    }
    ctx.strokeStyle='#ffcc73';
    ctx.lineWidth=1.25;
    ctx.globalAlpha=Math.min(.65,Math.max(0,(since-1.22)*1.5));
    ctx.stroke(linework[active]);
    ctx.globalCompositeOperation='lighter';
    for (let i=0;i<count;i++) {
      const t=Math.max(0,Math.min(1,(since-.4*i/count)/1.28));
      const f=t*t*t*(t*(6*t-15)+10);
      const lift=Math.sin(f*Math.PI);
      const x=from[i].x*(1-f)+dest[i].x*f+Math.sin(i*17)*lift*64;
      const y=from[i].y*(1-f)+dest[i].y*f+Math.cos(i*31)*lift*56;
      points[i].x=x;
      points[i].y=y;
      const near=pointer&&!still?Math.max(0,1-Math.hypot(x-pointer.x,y-pointer.y)/65):0;
      const size=baseSize + (i%7===0?5:1) + 2.6*Math.sin(i*57+elapsed*2.4) + 12*near;
      ctx.globalAlpha=.9;
      ctx.drawImage(halo,x-size,y-size,size*2,size*2);
    }
    if (still) sparks=[];
    for (const s of sparks) {
      s.time+=dt;
      s.x+=s.vx*dt; s.y+=s.vy*dt;
      const drag=Math.exp(-1.2*dt);
      s.vx*=drag; s.vy=s.vy*drag+67*dt;
      ctx.globalAlpha=Math.max(0,1-s.time/s.life);
      ctx.strokeStyle=['#ffb855','#fffed8','#80d9ff'][s.hue];
      ctx.lineWidth=1.8;
      ctx.beginPath();ctx.moveTo(s.x,s.y);ctx.lineTo(s.x-s.vx*.076,s.y-s.vy*.076);ctx.stroke();
    }
    sparks=sparks.filter(s=>s.time<s.life);
    ctx.globalCompositeOperation='source-over';
    ctx.globalAlpha=1;
    if (still) { started=elapsed-5; burst=true; }
    if (!still && onScreen && !document.hidden) next=requestAnimationFrame(draw);
  }
  function schedule() {
    if (!next && onScreen) { last=performance.now(); next=requestAnimationFrame(draw); }
  }
  function resize() {
    const ratio=Math.min(2, devicePixelRatio);
    baseSize=canvas.clientWidth<580?14:10;
    canvas.width=Math.ceil(canvas.clientWidth*ratio);
    canvas.height=Math.ceil(canvas.clientHeight*ratio);
    ctx.setTransform(canvas.width/length,0,0,canvas.height/height,0,0);
    schedule();
  }
  function choose(index:number) {
    from=points.map(p=>({...p}));
    active=index;
    started=elapsed;
    burst=false;
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===active)));
    schedule();
  }
  buttons.forEach((b,i)=>b.addEventListener('click',()=>choose(i)));
  canvas.addEventListener('pointermove',e=>{
    const rect=canvas.getBoundingClientRect();
    pointer={x:length*(e.clientX-rect.left)/rect.width,y:height*(e.clientY-rect.top)/rect.height};
  });
  canvas.addEventListener('pointerleave',()=>pointer=undefined);
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([entry])=>{
    onScreen=entry.isIntersecting;
    if (!seen && onScreen) {seen=true; choose(0);}
    if (onScreen) schedule();
  },{threshold:.15}).observe(canvas);
  document.addEventListener('motionchange',schedule);
  document.addEventListener('visibilitychange',schedule);
  figure.querySelector<HTMLElement>('.shapes')!.hidden=false;
  figure.classList.add('playing');
  resize();
}
