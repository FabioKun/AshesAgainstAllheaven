// Cultivation, character fate and breakthrough mechanics.

function giveGF(){const k=Object.keys(GF).find(k=>!S.gf[k]);if(!k){S.f+=10;return modal('Ji Yuan','The heavens have nothing left to hide. +10 Nirvana Flames.')}S.gf[k]=1;modal('Ji Yuan: a Golden Finger',`<b>${GF[k][0]}</b><p>${GF[k][1]}</p>`)}

function baseBreakthrough(){S.r+=S.r==11&&!S.door?2:1;S.q=0;float('Breakthrough!',30);story();fateBreak();draw();render()}

function attemptBreakthrough(){if(busy||S.q<cost()||S.r>=32)return;const n=S.r==11&&!S.door?13:S.r+1;
const go=()=>TRIB.includes(n)?tribulation(n,hp=>{if(hp<=0){S.q*=.7;modal('Backlash','The lightning scatters your Qi. You keep your realm and lose 30% of your Qi.')}else{if(n==13){const q=hp>85?['Perfect',1.6]:hp>60?['Flawless',1.35]:hp>30?['Cracked',1.15]:['Flawed',1];S.fq=q[0];S.fm=q[1]}advance();if(n==13)float(S.fq+' Foundation',20,55)}render()}):advance();
if(n>=22&&n<=24){const t=[['the Mortal Self','A childhood home burns in your heart-trial.'],['the Attachment','Your master’s voice asks you to stay.'],['the Name','Allheaven offers to remember you, if you kneel.']][n-22];
modal('Sever '+t[0],`<p>${t[1]} What do you cut away?</p>`,[['Fear (+defense)',()=>{S.sev[n-22]='ward';go()}],['Greed (+Qi)',()=>{S.sev[n-22]='qi';go()}],['Poverty (+Jade)',()=>{S.sev[n-22]='jade';go()}],['Not yet']])}else go()}

function circulateQi(){if(Date.now()<(S.breath||0))return float('Breathe…');S.breath=Date.now()+1000;const g=rate();S.q=Math.min(cost(),S.q+g);float('+'+fmt(g)+' Qi')}

function actionSurge(){if(Date.now()<S.surge)return float('Flame recovering');S.q=Math.min(cost(),S.q+rate()*45);S.surge=Date.now()+90000;float('Flame Surge!')}

function actionTrial(){const p=1000;if(S.j<p)return;S.j-=p;tribulation(34,hp=>{hp>0?giveGF():modal('Trial failed','The ancient guardians cast you out. Raise your defense and try again.');render()},20)}

function actionTal(k){const p=3*(tal(k)+1);if(S.f<p)return;S.f-=p;S.tal[k]=tal(k)+1}

function actionNirv(){if(S.r<13)return;const g=Math.floor((S.r-12)**1.5*3*S.fm);modal('Enter Nirvana?',`<p>Burn your realm, Qi and Foundation for <b>${g} Nirvana Flames</b>. Blood, talents, pets, Golden Fingers, goods and story remain.</p>`,[['Burn',()=>{S.f+=g;S.age=0;S.seals+=10;S.reb=1;S.best=Math.max(S.best||0,S.r);S.r=S.q=0;S.fm=1;S.fq=0;S.sev=[];draw();float('Reborn in flame',25)}],['Stay']])}

function goal(){const b=S.best=Math.max(S.best||0,S.r,STORY[S.story][0]),G=[
[b>=1,'Make your first breakthrough','Fill the Qi bar, then press Break through.'],
[S.bl>=1,'Awaken your bloodline','Clear Chapter 5 to open Spirit Wood, then use Awaken blood below.'],
[b>=13,'Reach Foundation Establishment','Pass Qi Condensation 13. Refine a Warding Pill before the tribulation.'],
[S.reb||S.f>0||Object.keys(S.tal).length,'Enter your first Nirvana','Open the Nirvana tab, burn your realm and spend Flames on talents.'],
[b>=19,'Form your Nascent Soul','Use talents, pets and pills to climb higher.'],
[Object.keys(S.gf).length,'Claim a Golden Finger','Try the Ancient Trial under Relics.'],
[b>=25,'Complete the three Severings','Each asks you to cut something away.'],
[b>=32,'Reach Transcendence','The last realm.'],
[S.won,'Defy Allheaven','Bring ward pills and strong pets.']],i=G.findIndex(g=>!g[0]);
return i<0?card('All goals complete','Allheaven has fallen. More paths may open later.'):card(`Goal ${i+1} of ${G.length}: ${G[i][1]}`,`<small>${G[i][2]}</small>`)}

function fateQi(){return(S.ch?ROOT[S.ch.root][2]:1)*(1+bonus('qi'))*(S.age>life()?.5:1)}

function fateBreak(){S.seals+=TRIB.includes(S.r)?5:1;if(S.r==13&&S.age<35){S.seals+=10;float('Young genius: +10 Seals',15,20)}for(const k in SECRET){const s=SECRET[k];if(!S.found[k]&&S.r>=s[1]&&has(s[2])){S.found[k]=1;S.seals+=5;float('Secret realm: '+s[0],5,10)}}}

function pullRelics(t){if(S.seals<t)return;S.seals-=t;const out=[];let rare=0;for(let i=0;i<t;i++){S.pity++;const top=S.pity>=70||R()<.02+Math.max(0,S.pity-50)*.05,mid=!top&&(R()<.13||(t==10&&i==9&&!rare));
if(top||mid){rare=1;if(top)S.pity=0;const ids=Object.keys(RELIC).filter(k=>RELIC[k][3]==(top?2:1)),id=ids[R()*ids.length|0];if((S.relics[id]||0)<5){S.relics[id]=(S.relics[id]||0)+1;out.push(`<b>${top?'SSR':'SR'} ${RELIC[id][0]}</b>`)}else{S.seals+=top?10:3;out.push('Max relic, Seals refunded')}}else{const k=Object.keys(MAT)[R()*8|0],q=3+(R()*4|0);S.mats[k]=m(k)+q;out.push(`R ${MAT[k]} ×${q}`)}}modal('The altar answers',out.join('<br>'))}

function exploreSecretRealm(k,risky){if(Date.now()<(S.cd[k]||0))return;S.cd[k]=Date.now()+12e5;const i=Object.keys(SECRET).indexOf(k),x=risky?(R()<.5?3:0):1,j=300*(i+1)*jmul()*x,s=(2+i)*x;S.j+=j;S.seals+=s;modal(SECRET[k][0],x?`You return with ${jf(j)} and ${s} Fate Seals.`:'The realm collapses. You escape with nothing.')}

function actionP1(){pull(1)}

function actionP10(){pull(10)}

function actionSafe(k){dive(k)}

function actionRisk(k){dive(k,1)}

function actionBuyseal(){const p=500*jmul();if(S.j<p)return;S.j-=p;S.seals++}

function actionTemper(){const n=5*(S.temper+1),c={pelt:n,iron:n};if(S.temper<10&&has(c)){pay(c);S.temper++}}

function actionAttune(){const c={[EL[S.ch.el][3]]:8*(S.elv+1)};if(S.elv<10&&has(c)){pay(c);S.elv++}}

function rollCharacterFate(keep={},old){const total=ROOT.reduce((a,r)=>a+r[1],0);let x=R()*total,root=keep.root?old.root:ROOT.findIndex(r=>(x-=r[1])<0);const body=keep.body?old.body:pick(BODY),first=keep.el?old.el:R()*5|0,els=[first];while(els.length<ROOT[root][3]){const e=R()*5|0;if(!els.includes(e))els.push(e)}return{root,body,el:first,els}}

function sheetF(f){const r=ROOT[f.root],t=o=>Object.entries(o).map(([k,v])=>(v>0?'+':'')+Math.round(v*100)+'% '+k).join(', ');return`<p><b>${r[0]}</b> (Qi ×${r[2]}) ${t(r[4])}<br><b>${BODY[f.body][0]}</b> ${t(BODY[f.body][2])}<br>Elements: <b>${(f.els||[f.el]).map(e=>EL[e][0]).join(', ')}</b></p>`}

function fateRoll(c,f,pts,lock={},done){const price=1+Object.keys(COST).reduce((a,k)=>a+(lock[k]?COST[k]:0),0),b=[['Accept',done?()=>done(f,pts):(()=>{S.crystals+=pts;S.ch={...c,...f};draw();if(!S.intro)intro(0)})]];
for(const k in COST)b.push([`${lock[k]?'Unlock':'Lock'} ${k=='el'?'element':k} (+${COST[k]})`,()=>fateRoll(c,f,pts,{...lock,[k]:!lock[k]},done)]);
if(pts>=price)b.push([`Reroll (costs ${price})`,()=>fateRoll(c,rollFate(lock,f),pts-price,lock,done)]);
modal('Your fate',sheetF(f)+`<small>Reroll points: ${pts}. Nothing is guaranteed. Mutated roots are very rare.</small>`,b)}

function bonus(k){let b=0,c=S.ch;if(c){const o=ORIGIN[c.o];b+=(BODY[c.body][2][k]||0)+(ROOT[c.root][4][k]||0)+(o[1]==k?o[2]:0)+(o[3]==k?o[4]:0);for(const e of c.els||[c.el])if(EL[e][1]==k)b+=EL[e][2]*(1+.2*S.elv)}for(const id in S.relics)if(RELIC[id][1]==k)b+=RELIC[id][2]*S.relics[id];if(S.sect!=null){const v=SECT[S.sect][2][k]||0;b+=v>0?v*(1+.5*rank()):v}if(k=='qi')b+=.02*S.temper;if(k=='ward')b+=.03*S.temper;
  // Bonuses are applied in the original order, including floating-point additions.
  const f=FINGER[S.finger];
  if(f&&f[1]==k)b+=f[2]*(1+.15*(stg()-1));
  for(const id in LINE)if(((S.ql||{})[id]||0)>=3&&LINE[id].perk==k)b+=S.fav==id?.3:.15;
  b+=setSum(k);
  b+=worn().reduce((a,x)=>a+(SLOT[GEAR[x.i].slot][1]==k?mainV(x):0)+x.subs.reduce((b,s)=>b+(s[0]==k?s[1]:0),0),0);
  b+=grown()?MATE.reduce((a,c,i)=>a+(bond(i)==3&&c[3]==k?c[4]:0),0):0;
  b+=S.thirteen&&['qi','atk','ward'].includes(k)?.15:0;
  b+=['qi','jade','atk'].includes(k)?.25*(S.sky||0):0;
  return b;
}

function create(){const sel=(id,a)=>`<select id="${id}">${a.map((t,i)=>`<option value="${i}">${t}</option>`).join('')}</select>`;modal('Hatch your phoenix',lookForm(dl())+`<p>Name <input id="cn" maxlength="18" placeholder="Little Ember"><br>Gender ${sel('cg',['Female','Male','Unspoken'])}<br>Origin ${sel('co',ORIGIN.map(o=>`${o[0]}: +${o[1]}, -${o[3]}`))}</p>`,[['Test my spirit root',()=>{const c={name:esc($('cn').value.trim()||'Little Ember'),g:['Female','Male','Unspoken'][$('cg').value],o:+$('co').value,look:readLook()};fateRoll(c,rollFate(),12)}]]);live()}

function dive(k,x){const j=S.j;exploreSecretRealm(k,x);if(S.j>j&&R()<.5){S.mats.tear=m('tear')+1;float('+1 Vermilion Tear')}}

const actionBlood=()=>{const q=NEED[S.bl];if(!q||m(q[0])<q[1]||S.j<q[2])return;S.mats[q[0]]-=q[1];S.j-=q[2];S.bl++;draw();if(S.bl>=3)addPet('hatch')};

function blood(){const q=NEED[S.bl],h='Phoenix Bloodline: '+BL[S.bl]+' '+btn('tip:blood','?');return card(h,q?`<small>Next: ${BL[S.bl+1]}<br>${MAT[q[0]]} ${m(q[0])}/${q[1]}: ${q[3]}<br>Jade ${fmt(S.j)}/${fmt(q[2])}</small>${btn('blood','Awaken blood',m(q[0])<q[1]||S.j<q[2])}`:'<small>Fully awakened.</small>')}

const actionReforge=()=>{if(S.f<10)return;S.f-=10;forge(6+S.crystals)};

const actionCrystal=()=>{if(S.crystals)forge(S.crystals)};

function pull(t){const s=S.seals;pullRelics(t);if(s>=t)for(let i=0;i<t;i++)count('pulls')}

function rollFate(k,o){count('rolls');return rollCharacterFate(k,o)}

const actionMed=()=>{count('breath');circulateQi()};

function tribulation(n,done,time){time=time??(n<13?8:14);const heaven=n>=48,go=()=>{busy=true;const box=$('trib');box.style.display='block';const c=$('tc'),x=c.getContext('2d'),W=c.width=c.clientWidth,H=c.height=c.clientHeight,gy=H-120;let hp=100,left=time,px=W/2,gap=0,block=0,shield=0,cd=0,shake=0,bolts=[],last=performance.now();
$('tbtn').innerHTML=`<button id="bw">Ward Pill (${S.pills.ward})</button><button id="bs">Phoenix Shield</button>`;$('bw').onclick=()=>{if(S.pills.ward){S.pills.ward--;block+=2;$('bw').textContent=`Ward Pill (${S.pills.ward})`}};$('bs').onclick=()=>{if(cd<=0){shield=2;cd=8}};
c.onpointerdown=c.onpointermove=e=>{px=Math.max(20,Math.min(W-20,e.clientX-c.getBoundingClientRect().left))};
(function loop(now){const dt=Math.max(0,Math.min(.05,(now-last)/1000));last=now;left-=dt;gap-=dt;shield-=dt;cd-=dt;shake*=.9;const fury=1-left/time;
if(gap<=0&&left>1){bolts.push({x:px,t:.8});if(heaven||n>24)bolts.push({x:20+R()*(W-40),t:.9});if(heaven&&fury>.6)bolts.push({x:W-px,t:.8});gap=Math.max(.45,1-fury*.5)}
x.save();x.translate((R()-.5)*shake,0);x.fillStyle=heaven?'#1a0b14':'#10131a';x.fillRect(-20,0,W+40,H);
if(heaven){const o=20+fury*45;x.fillStyle='#e9d9a8';x.beginPath();x.ellipse(W/2,150,110,o,0,0,7);x.fill();circ(x,W/2+(px-W/2)*.2,150,o*.6,'#a82d22')}
bolts=bolts.filter(b=>{b.t-=dt;if(b.t>0){x.fillStyle=`rgba(255,80,60,${.5-b.t*.4})`;x.fillRect(b.x-20,0,40,gy+30);return true}if(b.t>-.18){x.strokeStyle='#dff';x.lineWidth=7;x.beginPath();x.moveTo(b.x,0);for(let y=40;y<gy+30;y+=40)x.lineTo(b.x+(R()-.5)*34,y);x.stroke();if(!b.hit&&Math.abs(px-b.x)<30&&shield<=0){b.hit=1;shake=24;if(block)block--;else hp-=(heaven?17:11+n*.35)*(1+.3*(S.sky||0))/ward()}return true}return false});
circ(x,px,gy,13,'#c0392b');circ(x,px,gy+22,19,'#c0392b');const wg=Math.sin(now/90)*10;x.strokeStyle='#e8a532';x.lineWidth=7;x.beginPath();x.moveTo(px-42,gy+8-wg);x.lineTo(px,gy+22);x.lineTo(px+42,gy+8-wg);x.stroke();if(shield>0||block){x.strokeStyle=shield>0?'#f0793a':'#62b598';x.lineWidth=4;x.beginPath();x.arc(px,gy+14,50,0,7);x.stroke()}x.restore();
$('thud').innerHTML=`<h2>${heaven?'ALLHEAVEN':EL[n%5][0]+' Tribulation'}</h2>Drag to dodge the red columns. ${heaven?['“Kneel.”','“I made your sky.”','“WHY WILL YOU NOT BURN?”'][Math.min(2,fury*3|0)]:''}<br>Vitality ${Math.max(0,hp|0)}, endure ${Math.max(0,left).toFixed(0)}s<div class="bar"><i style="width:${Math.max(0,hp)}%"></i></div>`;
if(hp>0&&left>0)return requestAnimationFrame(loop);box.style.display='none';busy=false;if(hp>0){count('trib');if(hp<15)count('singed')}else count('fried');done(Math.max(0,hp));save()})(last)};
heaven?scene('Defy Allheaven',[['🌌','Every star goes out at once.'],['👁️','The sky opens its eye. It has been watching since the egg.'],['👁️','“You were born because I allowed it.”'],['🐦‍🔥','You spread your wings.']],go):go()}

function advance(){S.lastGain='';const q=rate(),p=st();baseBreakthrough();const got=[];
for(const k in UNLOCK)if(S.r>=+k&&(k!=12||S.thirteen)&&!(S.got2||{})[k]){S.got2={...S.got2,[k]:1};UNLOCK[k][1]();got.push(UNLOCK[k][0])}
if(S.r==12){S.thirteen=1;got.push('The impossible thirteenth level: +15% Qi, Attack and Defense, forever')}
const n=ready_ch(),now=st(),f=$('fan');
f.innerHTML=`<div class="ring"></div><div class="ring"></div><div class="ring"></div><svg viewBox="-90 -80 180 190" width="190" height="170">${bird(dl(),S.bl,S.r)}</svg><h1>BREAKTHROUGH</h1><h2>${NAMES[S.r]}</h2><p>Qi per second ${q<100?q.toFixed(1):fmt(q)} → <b>${rate()<100?rate().toFixed(1):fmt(rate())}</b><br>Vitality ${fmt(p.hp)} → <b>${fmt(now.hp)}</b><br>Attack ${fmt(p.atk)} → <b>${fmt(now.atk)}</b></p>${got.map(g=>`<p>✨ <b>Unlocked:</b> ${g}</p>`).join('')}${n?`<p>Something has changed in your story.</p><button id="fgo" style="font-size:20px;padding:14px">📖 Watch Chapter ${n}: ${BOOK[n-2].t}</button><br>`:''}<button id="fx">${n?'Later':'Continue'}</button>`;
f.style.display='block';f.scrollTop=0;$('fx').onclick=()=>{f.style.display='none'};if(n)$('fgo').onclick=()=>{f.style.display='none';$('modal').style.display='none';play(n)};save();
if(S.lastGain&&$('fan').style.display=='block')$('fx').insertAdjacentHTML('beforebegin',`<p>Latest reward: ${S.lastGain}</p>`);
draw()}

function openDoor(){modal('The Dragon Marrow Pill',`<p>The pill from the island is warm. Twelve levels is where everyone stops. It suggests you don’t.</p>`,[['Swallow it',()=>{S.door=1;save();modal('The door opens','<p>Your next breakthrough goes to Qi Condensation 13. The sky has noticed.</p>')}],['Not yet',()=>{S.cd.door=Date.now()+12e4}]])}

function breakthrough(){if(door()&&!busy&&S.q>=cost()&&Date.now()>(S.cd.door||0))return openDoor();attemptBreakthrough()}

// Supporting data and helpers. IDs and catalog order are stable.

const pet=type=>S.on.reduce((a,id)=>a+(PET[id][1]==type?PET[id][2]*S.pets[id].l*(1+.5*S.pets[id].e):0),0);

const sev=k=>S.sev.filter(x=>x==k).length*.2;

const cost=()=>40*1.42**S.r*(1+.5*(S.sky||0));

const rate=()=>.7*1.22**S.r*S.fm*(1+.5*S.bl)*(1+.25*tal('qi')+pet('qi')+sev('qi'))*(S.gf.gourd?2:1)*(S.won?3:1)*fateQi();

const jmul=()=>(1+.35*S.r)*S.fm*(1+.25*tal('jade')+pet('jade')+sev('jade')+bonus('jade'));

const ward=()=>1+.2*S.bl+.15*tal('ward')+pet('ward')+sev('ward')+bonus('ward');

const ROOT=[['Mixed Mortal Root',50,1],['Earth Root',28,1.15],['Heaven Root',15,1.3],['Variant Root',5.5,1.5],['Immortal Root',1.5,1.8]];

const BODY=[['Common Body',55,{}],['Iron Bone Body',20,{ward:.2}],['Golden Vein Body',13,{jade:.25}],['Flowing Cloud Body',8,{speed:.15}],['Vermilion Phoenix Body',4,{qi:.15,ward:.2}]];

const EL=[['Fire','qi',.1,'core'],['Water','speed',.1,'koi'],['Wood','yield',0,'grass'],['Metal','jade',.15,'iron'],['Earth','ward',.15,'pelt']],BEAT=[3,0,4,2,1];

const ORIGIN=[['Farmer’s child','jade',.1],['Fallen clan heir','ward',.1],['Herb picker','speed',.05]];

const RELIC={bell:['Thunder-Calming Bell','ward',.1,1],dew:['Dew Gourd','qi',.08,1],abacus:['Merchant’s Abacus','jade',.12,1],boots:['Cloud Boots','speed',.06,1],heart:['Vermilion Bird Heart','qi',.25,2],seal:['Nine-Mountain Seal','ward',.3,2],coin:['Immortal Copper Coin','jade',.4,2]};

const SECRET={koi:['Sunken Koi Palace',5,{pearl:3},'Water stirs for one who carries pearls (Qi Condensation 6+).'],grove:['Burning Perch Grove',13,{branch:10},'Old branches remember fire (Foundation+).'],bone:['Demon Bone Valley',16,{core:15,pelt:10},'Beasts guard their dead (Core Formation+).'],mount:['The Sealed Ninth Mountain',19,{lotus:10,pearl:10},'Blood and tide open what was closed (Nascent Soul+).']};

const pick=t=>{let x=R()*100;return Math.max(0,t.findIndex(e=>(x-=e[1])<0))};

const life=()=>S.r<13?120:S.r<16?250:S.r<19?500:S.r<22?1000:S.r<25?3000:S.r<28?10000:100000;

const elemHit=n=>{if(!S.ch)return 1;const e=S.ch.els||[S.ch.el];return e.some(x=>BEAT[x]==n%5)?.75:e.some(x=>BEAT[n%5]==x)?1.2:1};

const roll=()=>rollFate();

const sheet=f=>sheetF(f);

[50,20,8,2,.5].forEach((w,i)=>Object.assign(ROOT[i],{1:w,3:1,4:{}}));

ROOT.push(['Dual Root',12,.9,2,{}],['Triple Root',6,.8,3,{}],['Five-Element Root',2,.7,5,{}]);

[['Yin',{speed:.2}],['Yang',{qi:.15}],['Blood',{atk:.3}],['Demonic',{qi:.3,ward:-.15}],['Soul',{crit:.2}],['Lightning',{ward:.35,atk:.2}],['Void',{ward:.2,crit:.15}],['Karma',{jade:.5}],['Time',{qi:.4,speed:.2}]].forEach(([nm,b],i)=>ROOT.push(['Mutated '+nm+' Root',i<4?.6:i<8?.3:.1,1.4,1,b]));

const COST={root:3,body:2,el:1};

ORIGIN.splice(0,9,['Cliffside Hatchling','speed',.1,'jade',-.05,'You learned to fly by falling.'],['Volcano Nestling','qi',.1,'speed',-.1,'Your crib was lava. Everything else feels chilly.'],['Temple Bell Roost','ward',.15,'atk',-.1,'You slept inside a bell and woke at every dawn prayer.'],['Noble’s Caged Songbird','jade',.2,'ward',-.1,'You picked the lock and took the silver spoon.'],['Stray of the Battlefield','atk',.15,'qi',-.05,'You grew up on a field of broken swords.'],['Raised by Chickens','crit',.1,'atk',-.05,'Mother Hen still thinks you are just a late bloomer.'],['Soup Pot Escapee','speed',.2,'ward',-.15,'You left the kitchen with a noodle on your head and a grudge.'],['Pill Elder’s Sock Drawer','qi',.15,'jade',-.2,'You hatched among unwashed socks. Your resistance to poison is legendary, mostly to you.']);

const NEED=[['branch',4,300,'Spirit Wood or Merchant'],['marrow',3,3000,'rare Hunting drop from Foundation on'],['tear',3,30000,'secret realm expeditions'],['pflame',1,300000,'slay the Heaven-Devouring Roc (Stats tab, after First Severing)']];

const forge=pts=>{const old={...S.ch,els:S.ch.els||[S.ch.el]};fateRoll(null,old,pts,{},(f,left)=>{S.crystals=left;if(f.root!=old.root||f.el!=old.el)S.elv=0;Object.assign(S.ch,{root:f.root,body:f.body,el:f.el,els:f.els})})};

NEED[1][2]=1500;

NEED[1][3]='rare Hunting drop after Chapter 7';

const FINGER=[['The First Eggshell','ward',.25,'The shell you hatched from. It remembers how to protect you.'],['Gizzard of a Thousand Furnaces','yield',1,'Whatever you gather, you somehow gather more.'],['The Unsetting Sun Feather','qi',.3,'A feather that never cools. Qi clings to it.'],['Magpie’s Dead Eye','jade',.5,'It sees money through walls.'],['The Rusted Talon Sheath','atk',.3,'Something old sharpened itself in here.'],['Dreaming Pearl','crit',.15,'You have seen this fight before.']];

const door=()=>S.r==11&&!S.door&&S.pill;

