// Boot and game loop. Load only after all definitions.

function tick(){const now=Date.now(),dt=(now-last)/1000;last=now;if(dt>30){if(offline())save();return}
if(!S.ch)return;S.age+=dt/60;
S.q=Math.max(S.q,Math.min(cost(),S.q+rate()*dt));let done=false;
for(const a in S.work){if(cleared()<LOCK[a]){delete S.work[a];continue}S.prog[a]=(S.prog[a]||0)+dt/dur(a);while(S.prog[a]>=1){S.prog[a]--;cycle(a);done=true}}
hud();n++;if((done||n%10==0)&&(tab=='act'||tab=='cult'||tab=='npc'||tab=='fate'))render();if(done||n%25==0)flushSave();if(n%5==0)saveClock()}

const em=$('emb'),ex=em.getContext('2d'),P=Array.from({length:30},()=>({x:R(),y:R(),s:1+R()*2}));

em.width=400;

em.height=200;

(function fire(){ex.clearRect(0,0,400,200);P.forEach((p,i)=>{p.y-=p.s/600;if(p.y<0){p.y=1;p.x=R()}ex.fillStyle=i%2?'#e8a532cc':'#c73a25cc';ex.beginPath();ex.arc(p.x*400+Math.sin(p.y*12+i)*8,p.y*200,p.s,0,7);ex.fill()});requestAnimationFrame(fire)})();

document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;const r=b.getBoundingClientRect(),i=document.createElement('i');i.className='ink';i.style.left=e.clientX-r.left+'px';i.style.top=e.clientY-r.top+'px';b.append(i);
const[a,arg]=b.dataset.a.split(':');A[a](arg);if(a!='exp'){flushSave();setTimeout(()=>{render();flushSave()},a=='m'||a=='tab'?0:120)}});

const dock=document.createElement('div');

dock.innerHTML=[['info','Info',0,0],['stats','Stats',0,1],['tech','Arts',0,2],['inv','Bag',1,0],['feats','Feats',1,1],['story','Story',1,2]].map(([k,t,side,row])=>`<button data-a="tab:${k}" style="position:absolute;z-index:2;${side?'right':'left'}:4px;top:${8+row*40}px;width:52px;padding:5px 0;font-size:13px;background:#1c1e1db0">${t}</button>`).join('');

$('stage').append(dock);

dock.insertAdjacentHTML('beforeend','<button data-a="tab:people" style="position:absolute;z-index:2;left:4px;top:128px;width:52px;padding:5px 0;font-size:12px;background:#1c1e1db0">People</button>');

dock.insertAdjacentHTML('beforeend','<button data-a="tab:gear" style="position:absolute;z-index:2;right:4px;top:128px;width:52px;padding:5px 0;font-size:13px;background:#1c1e1db0">Gear</button>');

$('app').insertAdjacentHTML('beforeend','<div id="fan" role="dialog"></div>');

setInterval(()=>{if(!idle()||tab!='cult')return;const now=Date.now();if(door()&&now>(S.cd.door||0))return openDoor();if(cleared()<3)return;if(!S.cd.enc)S.cd.enc=now+3e5;if(now>S.cd.enc){S.cd.enc=now+(8+R()*4)*6e4;encounter()}},3000);

setInterval(dots,1000);

dock.querySelectorAll('button').forEach((b,i)=>{const k=b.dataset.a.split(':')[1],t=b.textContent,right=['inv','feats','story','gear'].includes(k),row=['info','stats','tech','people'].indexOf(k),r=row>=0?row:['inv','feats','story','gear'].indexOf(k);b.innerHTML=ico(k)+`<span style="display:block;font-size:10px;line-height:1">${t}</span>`;b.style.cssText=`position:absolute;z-index:2;${right?'right':'left'}:6px;top:${8+r*55}px;width:48px;height:49px;margin:0;padding:3px 0;overflow:visible;border-radius:50%;color:#ffe9b0;background:radial-gradient(circle at 35% 30%,#3f8a70,#163c31);box-shadow:0 0 0 2px #c9a24a,0 3px 6px #0007;border:0`});

installPhoenixArt();

let last=Date.now(),n=0;

loadSave();
if(saveBlocked)tab='lore';

if(!saveBlocked&&offline())save();

draw();

render();

if(!saveBlocked){if(!S.ch)create();else if(!S.intro)intro(0);}

setInterval(tick,200);

// Android can freeze a hidden tab without delivering pagehide. Persist synchronously.
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')flushSave();else saveClock()});
addEventListener('pagehide',flushSave);
document.addEventListener('freeze',flushSave);
