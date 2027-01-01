// Gathering, minigames and island expeditions.

function gatherBase(a,quiet){const A=ACT[a],n=1+(R()*3|0)+(S.ch&&(S.ch.els||[S.ch.el]).includes(2)?1+(S.elv>=5):0);S.mats[A[1]]=m(A[1])+n;if(R()<.25)S.mats[A[2]]=m(A[2])+1;const j=6*jmul();S.j+=j;
if(quiet||busy||$('modal').style.display=='flex')return;if(tab=='act')float(`+${n} ${MAT[A[1]]}`);
if(R()<.004)giveGF();if(a=='hunt'&&R()<.03)addPet(['mastiff','fox','crane'][R()*3|0]);if(a=='fish'&&R()<.008)addPet('dragon')}

function actionMe(a){for(const k in S.work)if(S.work[k]=='me')delete S.work[k];S.work[a]='me';S.prog[a]=0}

function actionSend(a){const free=Object.keys(S.pets).filter(p=>!Object.values(S.work).includes(p));if(free[0])S.work[a]=free[0];else delete S.work[a];S.prog[a]=0}

function actionStop(a){delete S.work[a];S.prog[a]=0}

function game(title,html,run){endGame();busy=true;modal(title,`<div id="mg" style="text-align:center;touch-action:manipulation">${html}</div>`,[['Quit',endGame]]);run($('mg'))}

function tick_(ms,f){const box=$('mg');mgT=setInterval(()=>{if(!box.isConnected||$('modal').style.display=='none')return endGame();f()},ms)}

function baseMinigameReward(a,score){endGame();const A_=ACT[a],n=score*2,j=8*score*jmul();S.cd['g_'+a]=Date.now()+6e4;S.mats[A_[1]]=m(A_[1])+n;if(score>=4)some(A_[2]);S.j+=j;count('mini');save();modal(score>=4?'Superb':score?'Not bad':'Nothing',`<p>Score ${score} of 5.<br>+${n} ${MAT[A_[1]]}${score>=4?', +1 '+MAT[A_[2]]:''}<br>+${jf(j)}</p>`)}

function minigameWood(){let s=100,tries=0,hit=0;game('Spirit Wood',`<p id="info">Chop when the shrinking ring meets the red ring.</p><svg viewBox="-60 -60 120 120" width="170"><circle r="20" fill="none" stroke="#a82d22" stroke-width="8"/><circle id="ring" fill="none" stroke="currentColor" stroke-width="3"/></svg>${big('Chop')}`,()=>{tick_(20,()=>{s-=1.3+tries*.2+stg()*.12;if(s<0)s=100;$('ring').setAttribute('r',s*.55)});$('go').onpointerdown=()=>{const ok=Math.abs(s*.55-20)<6;if(ok)hit++;if(++tries==5)return finish('wood',hit);s=100;$('info').textContent=`${ok?'Clean cut!':'Bark flies.'} ${5-tries} swings left.`}})}

const actionMini=k=>{if(cleared()<LOCK[k]||(!S.admin&&Date.now()<(S.cd['g_'+k]||0)))return;if(k==="hunt"){S.cd.g_hunt=Date.now()+60000;save()}MINI[k]()};

function prov(){const now=Date.now();if(S.prov==null){S.prov=10;S.pt=now}const k=Math.floor((now-S.pt)/3e5);if(k){S.prov=Math.min(10,S.prov+k);S.pt+=k*3e5}return S.admin?99:S.prov}

function bank(title){S.j+=run.j;run.items.forEach(some);save();modal(title,`<p>${jf(run.j)}<br>${run.items.map(k=>MAT[k]).join(', ')||'No items'}</p>`)}

function room(kind){const z=run.z,prize=n=>{run.j+=n*(z+1)*20;run.items.push(Object.keys(MAT)[R()*8|0])};let t;
if(kind=='beast'){run.hp-=hurt(z,1);prize(2);run.items.push('core');t='A beast leaps out. You win, with scratches.'}else if(kind=='den'){run.hp-=hurt(z,2);prize(5);if(R()<.35)run.items.push('rcore');t='A whole den. A brutal fight, and a rich one.'}else if(kind=='spring'){run.hp=Math.min(100,run.hp+30);t='A warm spring. You recover 30%.'}else if(R()<.6){prize(4);if(R()<.2)run.items.push('bag');t='An old cultivator’s cache.'}else{run.hp-=hurt(z,1.5)+10;t='It was a trap.'}
if(run.hp<=0)return modal('You collapse','<p>You escape with your life. The satchel is lost.</p>');modal(ZONE[z],`<p>${t}</p><small>${haul()}</small>`,[['Go deeper',stage],['Retreat with loot',()=>bank('Safe return')]])}

function stage(){const z=run.z;if(++run.s>4)return modal(ZONE[z],`<p>The master of this zone is waiting.</p><small>${haul()}</small>`,[['Fight',()=>fight(ZONE[z]+' Overlord',zlv(z),()=>{run.j+=(z+1)*150;run.items.push('core','rcore');if(z>=(S.zone||0)){S.zone=z+1;run.j+=(z+1)*200;S.seals+=3;run.items.push('bag')}if(z>=10)run.items.push('hcore');bank('Zone cleared')})],['Retreat with loot',()=>bank('Safe return')]]);
const paths=[['Fresh claw marks','beast'],['A foul, crowded den','den'],['The sound of water','spring'],['Something glinting','cache']].sort(()=>R()-.5).slice(0,2);modal(`${ZONE[z]}, step ${run.s} of 4`,`<small>${haul()}</small>`,paths.map(([n,k])=>[n,()=>room(k)]))}

const actionZone=z=>{z=+z;if(z>(S.zone||0)||!spend())return;run={z,s:0,hp:100,j:0,items:[]};stage()};

const actionWander=()=>{const z=(S.zone||0)-1;if(z<0||S.r<13||!spend())return;const j=(z+1)*120;S.j+=j;some('core');const k=Object.keys(MAT)[R()*8|0];some(k);float(`Soul returns: +${fmt(j)} Jade, ${MAT[k]}`,10,40)};

const minigameFish=()=>game('Spirit Lake',`<p id="info">Press Cast when the power is where you want it.</p>${cv(200)}${big('Cast')}`,()=>{let st='aim',t=0,pow=0,dist=0,prog=0,ten=0,casts=0,got=0,hold=0,wait=0;const x=$('cv').getContext('2d'),b=$('go');b.style.userSelect='none';
const say=s=>$('info').textContent=s,next=(msg,ok)=>{if(ok)got++;casts++;hold=0;if(casts==3)return finish('fish',[0,2,4,5][got]);st='aim';b.textContent='Cast';say(msg+' '+(3-casts)+' casts left.')};
b.onpointerdown=()=>{hold=1;if(st=='aim'){st='wait';dist=60+pow*1.8;wait=40+R()*90;b.textContent='Hook!';say('Wait for the float to dive.')}else if(st=='wait')next('Too early.');else if(st=='bite'){st='reel';prog=20;ten=30;b.textContent='Hold to reel';say('Reel, but let go before the line snaps.')}};
b.onpointerup=b.onpointerleave=b.onpointercancel=()=>hold=0;
tick_(30,()=>{t++;if(st=='aim')pow=50+50*Math.sin(t/14);if(st=='wait'&&--wait<=0){st='bite';wait=Math.max(14,28-stg()*2);say('BITE!')}else if(st=='bite'&&--wait<=0)next('It got away.');
if(st=='reel'){const pull=(Math.sin(t/11)>.4?1.8:.6)*(1+stg()*.07);if(hold){prog+=.9;ten+=pull*1.7}else{prog-=.25*pull;ten=Math.max(0,ten-2.2)}if(ten>=100)return next('The line snapped.');if(prog<=0)return next('It swam off.');if(prog>=100)return next('A fine catch!',1)}
x.fillStyle='#e9dfc4';x.fillRect(0,0,300,60);x.fillStyle='#2d5f6b';x.fillRect(0,60,300,140);x.strokeStyle='#ffffff44';for(let i=0;i<5;i++){x.beginPath();x.ellipse(60+i*55,95+i%3*35+Math.sin(t/20+i)*3,22,4,0,0,7);x.stroke()}
circ(x,22,55,13,'#c0392b');circ(x,32,44,8,'#c0392b');
if(st=='aim'){x.fillStyle='#0006';x.fillRect(60,14,180,12);x.fillStyle='#e8a532';x.fillRect(60,14,pow*1.8,12)}else{const fx=st=='reel'?35+dist*(1-prog/100):dist,fy=(st=='bite'?142:128)+Math.sin(t/(st=='reel'?3:9))*(st=='reel'?8:2);x.strokeStyle='#222';x.beginPath();x.moveTo(36,42);x.quadraticCurveTo((36+fx)/2,st=='reel'?70+ten/3:100,fx,fy);x.stroke();circ(x,fx,fy,6,st=='bite'?'#fff':'#e33');if(st!='wait'){x.fillStyle='#0008';x.beginPath();x.ellipse(fx+10,fy+14,20,7,Math.sin(t/4)/3,0,7);x.fill()}}
if(st=='reel'){x.fillStyle='#0006';x.fillRect(60,8,180,9);x.fillRect(60,22,180,9);x.fillStyle='#6c6';x.fillRect(60,8,prog*1.8,9);x.fillStyle=ten>75?'#f33':'#eb3';x.fillRect(60,22,ten*1.8,9)}})});

const minigameHerb=()=>{const icons=['🌿','🍄','🌸','🌾','🍀','🌵'],deck=[...icons,...icons].sort(()=>R()-.5);let first=null,lock=true,pairs=0,miss=0;
game('Herb Memory',`<p id="info">Memorise where each plant grows.</p><div id="grid" style="display:grid;grid-template-columns:repeat(4,1fr)">${'<button style="height:66px;font-size:28px;background:#3d5a40"></button>'.repeat(12)}</div>`,g=>{const cells=[...$('grid').children];cells.forEach((c,i)=>{c.textContent=deck[i];c.onpointerdown=()=>{if(lock||c.textContent)return;c.textContent=deck[i];if(!first){first=[c,i];return}const[a,j]=first;first=null;
if(deck[j]==deck[i]){pairs++;a.style.background=c.style.background='#b9822b';if(pairs==6)return finish('herb',Math.max(1,5-Math.max(0,miss-2)))}else{miss++;lock=true;setTimeout(()=>{if(!g.isConnected)return;a.textContent=c.textContent='';lock=false;if(miss>=8)finish('herb',pairs>>1)},700)}$('info').textContent=`Pairs ${pairs}/6, mistakes ${miss}/8`}});
setTimeout(()=>{cells.forEach(c=>c.textContent='');lock=false;if(g.isConnected)$('info').textContent='Find the matching pairs.'},3200-stg()*230)})};

function claim(i){const I=isle(),k=I.t[i];I.c[i]=1;let msg='';const j=()=>{const v=150*I.n*jmul();S.j+=v;return jf(v)};
if(k==1){const a=Object.keys(MAT)[R()*8|0];S.mats[a]=m(a)+4;const s=1+(R()*3|0);S.seals+=s;msg=`Chest: ${j()}, ${MAT[a]} ×4, ${s} Seals`;if(R()<.15){some('bag');msg+=', a Bag of Holding'}}
if(k==3){S.freed=(S.freed||0)+1;msg='You free a caged spirit.';const p=Object.keys(PET).find(p=>!S.pets[p]);if(S.freed%3==0){if(p){save();return addPet(p)}S.seals+=10;msg+=' +10 Seals'}}
if(k==4)msg='A spirit stone vein: '+j();if(k==2)msg='Enemy slain: '+j();
if(k==6){S.seals+=20;S.crystals+=5;some('hcore');S.isles=I.n;S.isle=null;msg='The island dragon falls. +20 Seals, +5 Crystals, a Heaven-Grade Core. A new island rises.'}
save();render();if(msg)modal('Tile claimed',`<p>${msg}</p>`)}

function isle(){if(S.isl)return S.isl;const t=Array.from({length:54},()=>{const r=R();return r<.18?1:r<.38?2:r<.45?3:r<.52?4:r<.62?5:r<.68?8:r<.74?7:0});for(let i=2;i<54;i+=6)if(t[i]==5||t[i]==3)t[i]=0;t[50]=0;t[43]=7;t[2]=6;if(!S.unbind&&R()<.4)t[6+(R()*30|0)*1]=9;return S.isl={n:(S.isles||0)+1,t,c:{50:1},pos:50,moves:12,hp:1,keys:0}}

function resetEntrance(){const I=isle();I.pos=50;I.moves=12;I.hp=1}
function actionQuit(){
  const atStart=isle().pos===50;
  resetEntrance();
  if(tab!=='isle')return;
  render();
  $('main').querySelector('[data-a="step:50"]')?.scrollIntoView?.({block:'center'});
  modal(atStart?'At the entrance':'Back at the entrance','12 moves · Full Vitality. Your cleared tiles and keys are preserved.');
}

function claimIslandTile(i){const I=isle(),k=I.t[i],n=I.n,got=[];I.c[i]=1;I.pos=i;hopped=1;const jade=x=>{const v=x*n*jmul();S.j+=v;got.push(jf(v))},mat=(q,key)=>{const a=key||Object.keys(MAT)[R()*8|0];S.mats[a]=m(a)+q;got.push(MAT[a]+' ×'+q)},seals=q=>{S.seals+=q;got.push(q+' Seals')};
if(k==0){save();render();hopped=0;return}
if(k==1){jade(200);mat(5);mat(3);seals(1+(R()*3|0));if(R()<.3)mat(1,'bag');if(R()<.15){S.pills.ward++;got.push('Warding Pill')}}if(k==2){jade(120);mat(2,'core');if(R()<.4)mat(1,'rcore');I.moves+=4;got.push('+4 moves')}if(k==4){jade(350);if(R()<.3){S.crystals++;got.push('1 Crystal')}}if(k==7){I.keys++;got.push('A cage key')}if(k==8){I.hp=1;I.moves+=2;got.push('Full Vitality, +2 moves')}if(k==9){S.unbind=1;got.push('<b>Soul-Unbinding Talon</b>: you can open any cage')}
if(k==3){if(!S.unbind)I.keys--;S.freed=(S.freed||0)+1;got.push('A spirit is freed');jade(300);seals(5);S.crystals+=2;got.push('2 Crystals');const pt=S.freed%3==0&&Object.keys(PET).find(x=>!S.pets[x]);if(pt){save();render();return addPet(pt)}}
if(k==6){seals(25);mat(2,'hcore');mat(3,'bag');jade(2000);S.crystals+=8;got.push('8 Crystals');if(S.pillNew){S.pillNew=0;got.push('<b>Dragon Marrow Pill</b>: your fierce, fast victory forced it from the dragon. Cultivate at Qi Condensation 12 to use it.')}S.isles=n;S.isl=null;temperSkills()}
save();render();hopped=0;modal(k==6?'The dragon falls':'Claimed',`<p>${got.join('<br>')}</p>`)}

const actionStep=i=>{i=+i;const I=isle(),k=I.t[i];if(!adj(i,I.pos))return;if(I.c[i]){I.pos=i;hopped=1;render();hopped=0;return}if(k==5)return float('Solid rock');if(k==3&&!S.unbind&&!I.keys)return float('Needs a key');
if(I.moves<1){resetEntrance();return modal('Out of breath','<p>No moves left. You glide back to the entrance. Claimed tiles remain.</p>')}I.moves--;
if(k==2)brawl('Island Fiend',['👹','🐍','🦂','🐺'][R()*4|0],false,()=>claim2(i));else if(k==6)scene('The Island Dragon',[['🌫️','The mist at the summit stops moving.'],['👁️','An eye opens. It is larger than your whole nest.'],['🐉','“Little bird. Ten thousand years, and they send me a snack?”'],['🐦‍🔥','Your feathers catch fire. You do not look away.']],()=>brawl('Island Dragon','🐉',true,()=>scene('Victory',[['💥','Flame pours down its throat. The mountain splits.'],['🐉','“...Not a snack.”']],()=>claim2(i))));else claim2(i)};

const finish=(a,s)=>{baseMinigameReward(a,s);const L=stg(),got=[];S.streak=s>=4?(S.streak||0)+1:0;if(s>=3){const q=s*(L-1);if(q){S.mats[ACT[a][1]]=m(ACT[a][1])+q;got.push(`+${q} ${MAT[ACT[a][1]]}`)}if(L>=3&&s>=4){some('rcore');got.push('Earth-Grade Core')}if(s==5){S.seals+=L;got.push(`+${L} Seals`)}if(S.streak&&S.streak%3==0){some('bag');S.crystals+=2;got.push('Streak: Bag of Holding, +2 Crystals')}}if(got.length)$('modal').querySelector('h2').insertAdjacentHTML('afterend',`<p>Stage ${L} bonus: ${got.join(', ')}</p>`);save()};

function cycle(a,quiet){
  gatherBase(a,quiet);
  // These rewards also apply to quiet/offline gathering, as in P0.
  if(a=='hunt'&&(S.r>=13||S.done>=7)&&R()<.08)S.mats.marrow=m('marrow')+1;
  count('gather');if(a=='fish')count('fish');
  if(FINGER[S.finger]?.[1]=='yield')some(ACT[a][1]);
}

const claim2=i=>{const k=isle().t[i];claimIslandTile(i);if(k==1||k==6||(k==2&&R()<.35)){float(drop(k==6?3:k==1?.5:0),10,30);save()}};

// Presentation mapping only: preserve GAME/BIG order, hitboxes, and rewards.
const HUNT_ART={'🐦':'assets/beasts/bird.webp','🦆':'assets/beasts/duck.webp','🐇':'assets/beasts/hare.webp','🐗':'assets/beasts/boar.webp','🦌':'assets/beasts/deer.webp','🐍':'assets/beasts/snake.webp','🐺':'assets/beasts/wolf.webp','🐉':'assets/beasts/storm_dragon.webp','🐅':'assets/beasts/nine_stripe_tiger.webp','🦚':'assets/beasts/heaven_peacock.webp'};
const huntImages={};
function loadHuntImages(){if(typeof Image==='undefined')return;for(const [id,path] of Object.entries(HUNT_ART)){if(!huntImages[id]){const image=new Image();image.src=path;huntImages[id]=image;}}}
function drawHuntBeast(ctx,beast){const [id,,,,size]=beast.s,image=huntImages[id];if(image&&image.complete&&image.naturalWidth){ctx.drawImage(image,beast.x-size/2,beast.y-size/2,size,size);}else{ctx.font=size+'px serif';ctx.fillStyle='#000';ctx.fillText(id,beast.x,beast.y);}}

const minigameHunt=()=>game('Wild Hunt',`<p id="info">Tap to spit flame. Watch for super beasts.</p>${cv(260)}`,()=>{const c=$('cv'),x=c.getContext('2d'),bag={},imprints=huntImprints();loadHuntImages();let n=0,kills=0,ammo=20,a,t=0,flash,boss=0,slain='';
const spawn=()=>{if(n==10||ammo<=0){if(!imprints.finish())return;finish('hunt',Math.min(5,kills>>1));for(const k in bag)S.mats[k]=m(k)+bag[k];const got=Object.entries(bag).map(([k,v])=>MAT[k]+' ×'+v).join(', ');if(got||slain)$('modal').querySelector('h2').insertAdjacentHTML('afterend',`<p>${slain}${got}</p>`);return save()}n++;const sup=R()<.06,s=sup?[BIG[R()*3|0][0],'fly',2.4,'hcore',76]:GAME[R()*GAME.length|0],left=R()<.5;if(sup){ammo+=4;boss=1}const y=s[1]=='fly'?60+R()*90:222;a={s,sup,x:left?0:300,y,by:y,v:(left?1:-1)*(s[2]+stg()*.2),hp:sup?4:1,life:sup?300:150,dead:0,i:BIG.findIndex(b=>b[0]==s[0])}};
c.onpointerdown=e=>{if(ammo<=0||a.dead)return;ammo--;const b=c.getBoundingClientRect(),X=(e.clientX-b.left)*300/b.width,Y=(e.clientY-b.top)*260/b.height;flash=[X,Y,6];if(Math.hypot(X-a.x,Y-a.y)<a.s[4]*.65){if(--a.hp<=0){a.dead=1;imprints.kill(HUNT_ART[a.s[0]].split('/').pop().split('.')[0],a.sup);kills+=a.sup?3:1;bag[a.s[3]]=(bag[a.s[3]]||0)+1;if(a.sup){S.seals+=10;slain=`<b>${BIG[a.i][1]} slain!</b> +10 Seals, ${drop(3)}<br>`}}else a.v*=-1.15}};spawn();
tick_(30,()=>{t++;const s=a.s[1];if(a.dead)a.y+=7;else{a.x+=a.v;if(s=='fly')a.y=a.by+Math.sin(t/8)*30;if(s=='hop')a.y=a.by-Math.abs(Math.sin(t/7))*60;if(s=='snake')a.y=a.by+Math.sin(t/3)*7;if(a.x<0&&a.v<0||a.x>300&&a.v>0){a.v*=-1;a.life-=50}a.life--}
x.fillStyle=a.sup?'#3a2440':'#a9d3da';x.fillRect(0,0,300,260);x.fillStyle='#3f7a50';x.fillRect(0,236,300,24);x.font='30px serif';x.textAlign='center';x.textBaseline='middle';for(let i=0;i<6;i++)x.fillText('🌲',20+i*54,224);
if(a.sup&&!a.dead)circ(x,a.x,a.y,48+Math.sin(t/4)*5,'#ffcf3a66');drawHuntBeast(x,a);if(a.sup){x.fillStyle='#e33';x.fillRect(a.x-30,a.y-50,a.hp*15,6)}if(flash&&flash[2]-->0)circ(x,flash[0],flash[1],flash[2]*3,'#f80c');$('info').textContent=`Beast ${n}/10, hits ${kills}, flame ${ammo}${a.sup?' — SUPER BEAST!':''}`;if(a.y>285||a.life<0)spawn()})});

const MINI={
  fish:minigameFish,
  wood:minigameWood,
  hunt:minigameHunt,
  herb:minigameHerb
};

// Supporting data and helpers. IDs and catalog order are stable.

const dur=a=>6/(1+bonus('speed')+pet('speed')+.08*tal('speed')+(S.work[a]!='me'&&S.pets[S.work[a]]?.04*S.pets[S.work[a]].l:0));

let mgT;

const endGame=()=>{clearInterval(mgT);busy=false};

const big=t=>`<button id="go" style="width:100%;padding:16px">${t}</button>`;

const ZONE=['Bramble Edge','Mossy Gully','Frog Marsh','Boar Thicket','Silent Bamboo','Bandit Road','Serpent Ridge','Broken Shrine','Fox Hollow','Ashen Valley','Sunken Stair','Thunder Peak','Bone Fields','Frozen Pool','Demon Gorge','Star Fall Crater','Ancient Battlefield','Sealed Tomb','Cloud Sea','Gate of Heaven'];

const zlv=z=>Math.round(z*1.5)-1,hurt=(z,x)=>Math.min(90,Math.max(3,13*x*1.2**(zlv(z)-S.r)/ward()));

let run;

const haul=()=>`Vitality ${Math.max(0,run.hp|0)}%, satchel ${jf(run.j)} and ${run.items.length} items`;

const spend=()=>{if(prov()<1)return false;if(!S.admin){if(S.prov==10)S.pt=Date.now();S.prov--}return true};

const cv=(h)=>`<canvas id="cv" width="300" height="${h}" style="width:100%;touch-action:none;user-select:none"></canvas>`;

const circ=(x,X,Y,r,c)=>{x.fillStyle=c;x.beginPath();x.arc(X,Y,r,0,7);x.fill()};

const near=(I,i)=>[i-6,i+6,i%6?i-1:-1,i%6<5?i+1:-1].some(j=>I.c[j]);

const ICON=['·','🎁','👹','🔒','🪙','⛰️','🐲'];

const IC=['·','🎁','👹','⛓️','💎','⛰️','🐲','🗝️','♨️','📜'],adj=(a,b)=>Math.abs(a-b)==6||(Math.abs(a-b)==1&&(a/6|0)==(b/6|0));

let hopped=0;

const stg=()=>1+Math.min(6,Math.floor(S.r/5));

const GAME=[['🐦','fly',2.6,'core',30],['🦆','fly',2.2,'core',34],['🐇','hop',2.4,'pelt',30],['🐗','run',2.2,'pelt',40],['🦌','hop',2.8,'pelt',44],['🐍','snake',1.8,'core',32],['🐺','run',3.2,'rcore',38]],BIG=[['🐉','Storm Dragon'],['🐅','Nine-Stripe Tiger'],['🦚','Heaven Peacock']];

