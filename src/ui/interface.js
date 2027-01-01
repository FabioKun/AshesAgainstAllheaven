// Shared UI, modal and HUD rendering.

function float(t,x=40+R()*50,y=40){const e=document.createElement('span');e.className='fl';e.textContent=t;e.style.left=x+'%';e.style.top=(y+25)+'%';$('app').append(e);setTimeout(()=>e.remove(),1000)}

function showModal(title,body,bs=[['Continue']]){acts=bs;$('modal').innerHTML=`<div><h2>${title}</h2>${body}<p>${bs.map((b,i)=>btn('m:'+i,b[0])).join('')}</p></div>`;$('modal').style.display='flex'}

function actionTip(k){modal(...TIPS[k])}

function actionTab(t){tab=t;msg='';$('main').scrollTop=0}

function actionM(i){$('modal').style.display='none';acts[i][1]&&acts[i][1]()}

function renderScreen(){const keep=$('save')&&$('save').value;$('main').innerHTML=V[tab]();if(keep&&$('save'))$('save').value=keep;
$('nav').innerHTML=[['cult','Cultivate'],['act','Activities'],['npc','Sect'],['pet','Relics'],['lore','Nirvana'],['fate','Fate']].map(([k,n])=>`<button data-a="tab:${k}" class="${tab==k?'on':''}">${ico(k)}<br>${n}</button>`).join('');hud()}

// Display-only assets; currency state keys and formatting remain unchanged.
const CURRENCY_ART={jade:'assets/currencies/jade.webp',flames:'assets/currencies/flames.webp',seals:'assets/currencies/seals.webp',crystals:'assets/currencies/crystals.webp'};
const currencyIcon=id=>`<img class="currency-icon" src="${CURRENCY_ART[id]}" alt="" draggable="false">`;

function hud(){$('realm').textContent=NAMES[S.r];$('flames').innerHTML=(S.ch?'Age '+(S.age|0)+'   ':'')+currencyIcon('flames')+' '+fmt(S.f)+' Flames';$('qi').textContent=`Qi ${fmt(S.q)} / ${fmt(cost())}`;$('jade').innerHTML=currencyIcon('jade')+' '+jf(S.j);$('qbar').style.width=Math.min(100,S.q/cost()*100)+'%';for(const k in ACT){const e=$('p_'+k);if(e)e.style.width=(S.prog[k]||0)*100+'%'}}

const actionLook=()=>{modal('Appearance',lookForm(dl()),[['Save',()=>{S.ch.look=readLook();draw()}],['Cancel']]);live()};

function meter(title,body,label,speed,cb){modal(title,`<div id="mg">${body}<div style="position:relative;height:30px;background:#8884"><div style="position:absolute;height:100%;left:36%;width:28%;background:#27705a"></div><div style="position:absolute;height:100%;left:46%;width:8%;background:#e8a532"></div><div id="dot" style="position:absolute;width:5px;height:100%;background:#a82d22"></div></div>${big(label)}</div>`,[]);busy=true;let p=0,d=speed,t=0;const end=q=>{clearInterval(mgT);setTimeout(()=>cb(q),250)};tick_(20,()=>{p+=d;if(p>=98||p<=0)d=-d;$('dot').style.left=p+'%';if(++t>150)end(0)});$('go').onpointerdown=()=>{$('go').onpointerdown=null;end(Math.abs(p-49)<5?2:Math.abs(p-49)<15?1:0)}}

function awakenGoldenFinger(){if(S.ch&&S.finger==null&&cleared()>=3&&$('modal').style.display!='flex'){S.finger=R()*FINGER.length|0;const f=FINGER[S.finger];modal('Your Golden Finger awakens',`<h3>${f[0]}</h3><p>${f[3]}</p><small>Yours for this whole playthrough, Nirvana included. It grows with your realm.</small>`);save()}}

function showSectArrival(){if(S.sect!=null&&idle()&&!(S.stared||{})[S.sect]){S.stared={...S.stared,[S.sect]:1};const name=SECT[S.sect][0];save();scene(name,[['👀','You hop through the gate. A broom stops mid-sweep.'],['👀👀👀','Every disciple of the '+name+' is staring at you. Someone drops a bowl.'],['🐦','“Is that... the new disciple?” You peck a button off his sleeve.']],()=>{})}}

function applyPendingUnlocks(){if(S.ch&&$('fan').style.display!='block')for(const k in UNLOCK)if(S.r>=+k&&(k!=12||S.thirteen)&&!(S.got2||{})[k]){S.got2={...S.got2,[k]:1};UNLOCK[k][1]()}}

function dots(){if(!S.ch)return;S.viewed=S.viewed||{};
for(const t in NEWS){const keys=NEWS[t]().map(String),seen=S.viewed[t];
const open=tab==t&&$('modal').style.display!='flex';
if(open)S.viewed[t]=[...new Set([...(seen||[]),...keys])].slice(-600);
const fresh3=!open&&(!S.viewed[t]||keys.some(k=>!S.viewed[t].includes(k)));
document.querySelectorAll(`[data-a="tab:${t}"]`).forEach(b=>{if(b.closest('nav,#stage'))b.classList.toggle('dot',fresh3)})}}

function render(){
  applyPendingUnlocks();
  refreshSkills();
  renderScreen();
  awakenGoldenFinger();
  showSectArrival();
  dots();
}

function modal(title,body,bs,storyKey){let art='';
const c=title.match(/^Chapter (\d+)/),npc=Object.keys(FOLK).find(k=>NPC[k]&&NPC[k][0]==title);
if(storyKey&&STORY_ART[storyKey])art=storyIllustration(storyKey);
else if(c||title=='The Revenge Feast'){const hit=body.match(/<h3>(Enormous Bird|Bird|Fox)<\/h3>|<!--(Bird)-->/)||[],who=hit[1]||hit[2];art=backdrop(c?+c[1]:4,who||(title=='The Revenge Feast'?'Enormous Bird':''))}
else if(npc)art=`<div style="float:right;margin:0 0 6px 10px">${fig(portrait(npc),104)}</div>`;
return bs===undefined?showModal(title,art+body):showModal(title,art+body,bs)}

// Supporting data and helpers. IDs and catalog order are stable.

const btn=(a,t,off)=>`<button data-a="${a}" ${off?'disabled':''}>${t}</button>`,card=(h,b)=>`<div class="card"><h3>${h}</h3>${b}</div>`;

let acts=[];

const TIPS={
qi:['Qi','<p>Qi fills by itself. Circulate Qi adds one extra second of it, once per second. When the bar is full, break through.</p>'],
blood:['Phoenix Bloodline','<p>It does not awaken by itself. You awaken each stage with the <b>Awaken blood</b> button once you hold enough Perch Branches and Spirit Jade. Any realm will do.</p><p>Branches: Activities, Spirit Wood (1 in 4 chance per cycle), or buy from Merchant Fatty in Sect.</p><p>Each stage gives +50% Qi and +20% tribulation defense. Stage 2 unlocks Flame Surge; stage 3 brings a Phoenix Hatchling. Kept through Nirvana.</p>']};

TIPS.blood[1]='<p>Press Awaken blood when you hold the material and Jade shown. Each stage needs a rarer material from a harder source. Your phoenix grows with each stage and its aura grows with your realm.</p>';

const idle=()=>S.ch&&!busy&&$('modal').style.display!='flex'&&$('trib').style.display!='block'&&$('fan').style.display!='block';

const on=o=>Object.keys(o||{}).filter(k=>o[k]);

const NEWS={
cult:()=>['bl'+S.bl],
act:()=>[...Object.keys(ACT).filter(k=>cleared()>=LOCK[k]),...(cleared()>=3?['isle']:[])],
npc:()=>[...on(Object.fromEntries(Object.keys(NPC).map(k=>[k,S.aff[k]!==undefined]))),...Object.entries(S.req||{}).map(([k,q])=>k+q.until),...(S.sect!=null?['sect'+S.sect]:S.r>=13?['sects']:[])],
pet:()=>[...on(S.gf),...Object.keys(S.pets),...(S.r>=19?['trial']:[])],
lore:()=>['story'+S.story,...(S.r>=13?['nirvana']:[])],
fate:()=>[...on(S.found),...Object.entries(S.relics).map(([k,v])=>k+v)],
info:()=>['finger'+S.finger,'rank'+(S.sect!=null?rank():'')],
stats:()=>S.r>=22?['roc']:[],
tech:()=>Object.keys(S.learned).map(id=>TECH[id][6]??id),
inv:()=>[...Object.keys(MAT).filter(k=>m(k)>0),...Object.keys(S.pills).filter(k=>S.pills[k]>0)],
gear:()=>(S.gear||[]).map(x=>x.id),
feats:()=>shown().filter(f=>{const t=tiers(f)[+S.claimed[f[1]]||0];return t&&f[4]()>=t}).map(f=>f[1]+(+S.claimed[f[1]]||0)),
story:()=>[...(S.intro?['c1']:[]),...(ready_ch()?['c'+ready_ch()]:[]),...(S.r>=13?['feast']:[]),...(S.thirteen?['breath']:[])],
people:()=>[...Object.keys(LINE).filter(k=>S.aff[k]!==undefined),...OTHERS.filter(o=>cleared()>=o[1]).map(o=>o[0]),...(grown()?['mates']:[])]};


// Display only. The innate flame has different move keys in the two combat modes.
function skillIcon(id){
  return `<img class="skill-icon" src="assets/skills/${id}.webp" width="40" height="40" alt="" draggable="false">`;
}
function moveLabel(key,name){
  if(key==='breath'||key==='flame')return skillIcon('true_phoenix_flame')+name;
  return Object.hasOwn(TECH,key)?skillIcon(key)+name:name;
}
