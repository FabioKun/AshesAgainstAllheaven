// Items, pets, equipment and achievements.

function actionRef(k){if(!has(PILL[k][1]))return;pay(PILL[k][1]);S.pills[k]+=S.gf.cauldron?2:1}

function actionUseqi(){if(!S.pills.qi)return;S.pills.qi--;const g=rate()*90;S.q=Math.min(cost(),S.q+g);float('+'+fmt(g)+' Qi')}

function actionDup(k){const p=200*jmul();if(S.j<p)return float('Not enough Jade');S.j-=p;if(k in S.pills)S.pills[k]++;else S.mats[k]=m(k)+5}

function actionFeed(id){const p=S.pets[id];if(S.pills.treat&&p.l<5*(p.e+1)){S.pills.treat--;p.l++}}

function actionEvo(id){const p=S.pets[id],c={core:10*(p.e+1),pelt:4*(p.e+1)};if(has(c)&&p.e<2){pay(c);p.e++}}

function actionEquip(id){S.on=S.on.includes(id)?S.on.filter(x=>x!=id):[...S.on,id].slice(-2)}

const actionCat=c=>{cat=c};

function basicLoot(){const got=[],add=k=>{some(k);got.push(MAT[k])};add('core');if(R()<.2)add('rcore');if(S.r>=19&&R()<.05)add('hcore');if(R()<.08)add('bag');if(R()<.1){S.pills.ward++;got.push('Warding Pill')}return got.join(', ')}

const actionUse=k=>{if(!m(k))return;if(k=='bag'){S.mats.bag--;const j=300*jmul(),got=[jf(j)];S.j+=j;for(let i=0;i<3;i++){const x=Object.keys(MAT)[R()*8|0];S.mats[x]=m(x)+3;got.push(MAT[x]+' ×3')}if(R()<.15){S.seals+=5;got.push('5 Fate Seals')}return modal('Bag of Holding',got.join('<br>'))}if(S.q>=cost()){
  if(!['rcore','hcore'].includes(k)||!Object.keys(IMPRINT).some(id=>canImprint(id,k)))return float('Qi is already full');
  S.mats[k]--;absorbImprint(k);return;
}S.mats[k]--;absorbImprint(k);S.q=Math.min(cost(),S.q+rate()*(k=='hcore'?900:180))};

const actionClaim=id=>{const f=FEAT.find(x=>x[1]==id),k=+S.claimed[id]||0,t=tiers(f)[k];if(!t||f[4]()<t)return;S.claimed[id]=k+1;S.seals+=f[6]*(k+1);S.crystals+=f[7]*(k+1);float('Feat claimed',15,30)};

const actionItem=k=>modal(iname(k),`<div class="big">${itemIcon(k,true)}</div><p>You hold ${fmt(qty(k))}.</p>`,[...(k=='qi'?[['Swallow',()=>A.useqi()]]:['bag','rcore','hcore'].includes(k)?[[k=='bag'?'Open':S.q>=cost()&&Object.keys(IMPRINT).some(id=>canImprint(id,k))?'Absorb for Imprint only':'Absorb',()=>A.use(k)]]:[]),['Close']]);

function fx4(k){return setSum(k,1)}

function drop(luck=0){S.gear=S.gear||[];if(S.gear.length>=60){S.j+=200;return 'Gear bag full: sold for Jade'}const cap=Math.min(4,1+Math.floor(S.r/7));let x=R()*100/(1+luck),g=x<.3?4:x<3?3:x<13?2:x<40?1:0;g=Math.min(g,cap);const pool=GEAR.map((t,i)=>i).filter(i=>GEAR[i].g==g),y=R()*100/(1+luck*.5),r=y<5?3:y<18?2:y<45?1:0;const it={id:Date.now()+''+(R()*1e6|0),i:pool[R()*pool.length|0],r,lv:0,subs:Array.from({length:r+1},()=>subRoll(g))};S.gear.push(it);S.seen={...S.seen,[it.i]:1};return `${GRADE[g][0]} ${RAR[r][0]} ${GEAR[it.i].name}`}

// Stable GEAR index only. Instance IDs, upgrades and rarity never select the artwork.
function equipmentIcon(index,size='tile'){
  const key=String(index).padStart(2,'0');
  return `<img class="gear-icon gear-icon--${size}" src="assets/equipment/gear_${key}.webp" alt="" draggable="false">`;
}

function show(id,note='',lock=null){const x=S.gear.find(a=>a.id==id);if(!x)return;const t=GEAR[x.i],on=S.eq?.[t.slot]==id,s=SETS[t.set],fmtB=o=>Object.entries(o).map(([k,v])=>pct(v)+' '+k).join(', ');
modal(t.name,`${equipmentIcon(x.i,'detail')}<p style="color:${GRADE[t.g][1]}"><b>${GRADE[t.g][0]} · ${RAR[x.r][0]} · ${SLOT[t.slot][0]} +${x.lv}</b></p><p>${EL[t.el][0]} element${boost(x)>1?' (matches you: +20%)':''}<br><b>${pct(mainV(x))} ${SLOT[t.slot][1]}</b><br>${x.subs.map((v,i)=>`${lock===i?'🔒 ':''}${pct(v[1])} ${v[0]}`).join('<br>')}</p><small>${s?`${s[0]} set (${setCount(t.set)} worn). 2 pieces: ${fmtB(s[3])}. 4 pieces: ${fmtB(s[4])}.`:'A unique Celestial treasure.'}</small><p>${note}</p>`,[
[on?'Unequip':'Equip',()=>{S.eq={...S.eq};if(on)delete S.eq[t.slot];else S.eq[t.slot]=id;show(id)}],
...(x.lv<15?[[`Upgrade ${Math.round(odds(x)*100)}% (${fmt(costUp(x))} Jade, ${1+(x.lv/3|0)} cores)`,()=>{const c=costUp(x),k=1+(x.lv/3|0);if(S.j<c||m('core')<k)return show(id,'Not enough Jade or Beast Cores.',lock);S.j-=c;S.mats.core-=k;const ok=R()<odds(x);if(ok)x.lv++;show(id,ok?'Upgrade succeeded!':'The refinement failed.',lock)}]]:[]),
[`Reforge (${fmt(costRe(x,lock))} Jade)`,()=>{const c=costRe(x,lock);if(S.j<c)return show(id,'Not enough Jade.',lock);S.j-=c;x.subs=x.subs.map((v,i)=>i===lock?v:subRoll(t.g));show(id,'Stats reforged.',lock)}],
[lock==null?'Lock first stat':'Lock: next',()=>{const n=lock==null?0:lock+1;show(id,'A locked stat doubles reforge cost.',n<x.subs.length?n:null)}],
...(on?[]:[['Salvage',()=>modal('Salvage?',`<p>${t.name} will be destroyed.</p>`,[['Salvage',()=>{S.gear=S.gear.filter(a=>a!=x);S.j+=80*(t.g+1)*(x.r+1)}],['Keep',()=>show(id)]])]]),['Close']])}

const actionGitem=id=>show(id);

const actionDraw=n=>{n=+n;const c=800*n;if(S.j<c)return;if((S.gear||[]).length+n>60)return float('Gear bag too full. Salvage first.');S.j-=c;const got=Array.from({length:n},()=>{const name=drop();return equipmentIcon(S.gear[S.gear.length-1].i,'inline')+name});modal('From the forge',got.join('<br>'))};

const actionCodex=()=>modal('Compendium of 50',GEAR.map((t,i)=>`${S.seen?.[i]?equipmentIcon(i,'inline'):''}<span style="color:${GRADE[t.g][1]}">${S.seen?.[i]?t.name:'???'}</span> <small style="display:inline">${GRADE[t.g][0]} ${SLOT[t.slot][0]}${SETS[t.set]?', '+SETS[t.set][0]:''}</small>`).join('<br>'));

const loot=()=>{const s=basicLoot();return R()<.25?s+', '+drop():s};

// Supporting data and helpers. IDs and catalog order are stable.

const PET_ART={"parrot":"assets/pets/parrot.webp","mastiff":"assets/pets/mastiff.webp","crane":"assets/pets/crane.webp","fox":"assets/pets/fox.webp","dragon":"assets/pets/dragon.webp","tortoise":"assets/pets/tortoise.webp","hatch":"assets/pets/hatch.webp"};
const petIcon=(id,detail=false)=>PET_ART[id]?`<img class="pet-icon${detail?' pet-icon--detail':''}" src="${PET_ART[id]}" alt="" draggable="false">`:'';

function addPet(id){if(S.pets[id])return false;S.pets[id]={l:1,e:0};if(S.on.length<2)S.on.push(id);modal('A Spirit Pet joins you',`${petIcon(id,true)}<b>${PET[id][0]}</b><p>${PET[id][3]}</p>`);return true}

const N=k=>S.n[k]||0,B=()=>Math.max(S.best||0,S.r),PC=()=>Object.keys(S.pets).length;

const FEAT=[
['Dao','first','Out of the Shell','Reach Qi Condensation 2',()=>B(),1,3,1],['Dao','found','Solid Perch','Reach Foundation',()=>B(),13,10,3],['Dao','nascent','Tiny Soul, Big Ego','Reach Nascent Soul',()=>B(),19,20,5],['Dao','top','Above the Lid','Reach Transcendence',()=>B(),32,80,20],['Dao','singed','Extra Crispy','Survive a tribulation below 15 Vitality',()=>N('singed'),1,10,3],['Dao','fried','Fried Chicken','Fail 3 tribulations',()=>N('fried'),3,5,5],
['Combat','win','Pecking Order','Win 10 fights',()=>N('wins'),10,8,2],['Combat','win2','Terror of the Coop','Win 100 fights',()=>N('wins'),100,40,10],['Combat','pecker','Just Pecks','Win 5 fights with only Peck and Preen',()=>N('pecker'),5,10,3],['Combat','close','Last Feather','Win below 10% Vitality',()=>N('close'),1,10,3],['Combat','flee','Tactical Flapping','Flee 5 times',()=>N('flee'),5,5,3],['Combat','die','That Is What Rebirth Is For','Die once',()=>S.deaths||0,1,5,5],
['Life','breath','Heavy Breather','Circulate Qi 100 times',()=>N('breath'),100,5,1],['Life','fish','Early Bird Gets the Koi','Finish 50 fishing cycles',()=>N('fish'),50,8,2],['Life','gather','Nest Hoarder','Finish 1,000 gathering cycles',()=>N('gather'),1000,30,8],['Life','pets','Flock Leader','Collect 4 spirit pets',()=>PC(),4,15,4],['Life','pulls','Shiny Object Syndrome','Pull 50 times at the altar',()=>N('pulls'),50,10,5],['Life','rolls','Fate Is a Suggestion','Roll your fate 30 times',()=>N('rolls'),30,5,5],['Life','old','Old Bird','Reach age 100',()=>S.age|0,100,10,3]];

let cat='Dao';

const some=k=>S.mats[k]=m(k)+1;

const TIER={win:[10,50,200,1000],gather:[1000,5000,20000],fish:[50,250,1000],breath:[100,1000,5000],pulls:[50,200,500],rolls:[30,100,300],fried:[3,10,25],die:[1,5,10],flee:[5,25,100],pets:[2,4,7],old:[100,500,2000],pecker:[5,25,100]};

const HINT={first:'Fill the Qi bar, then break through.',found:'Foundation opens Nirvana and Sunfire Marrow drops.',nascent:'Nascent Soul opens the Ancient Trial and its Golden Fingers.',top:'At the peak you may Defy Allheaven.',singed:'Defense and Warding Pills decide tribulations.',win:'Hunt a beast under Activities to find cores and Bags of Holding.',close:'The Nirvana Ash Mantle can buy you one more turn.',breath:'Circulating Qi adds a second of cultivation.',fish:'Pearls may reveal a sunken secret realm.',gather:'Perch Branches awaken your first bloodline stage.',pets:'Hunt, fish, trade and befriend to find spirits.',pulls:'Breakthroughs and Nirvana grant Seals.',rolls:'Spare reroll points become Crystals.',old:'Higher realms lengthen your lifespan.'};

Object.assign(FEAT.find(f=>f[1]=='pecker'),{2:'Bare Talons',3:'Win 5 fights using only Talon Strike and Recover'});

FEAT.find(f=>f[1]=='die')[3]='Deaths endured: 1';

const shown=()=>FEAT.filter(f=>f[1]!='win2'),tiers=f=>TIER[f[1]]||[f[5]];

for(let i=FEAT.length-1;i>=0;i--)if(['first','found','nascent','top'].includes(FEAT[i][1]))FEAT.splice(i,1);

TIER.realm=[1,13,16,19,22,25,28,32];

TIER.blood=[1,2,3,4];

const nextTier=id=>TIER[id][Math.min(+S.claimed[id]||0,TIER[id].length-1)];

const realmFeat=['Dao','realm','The Long Ascent','',()=>B(),1,5,2],bloodFeat=['Dao','blood','Blood of the Phoenix','',()=>S.bl,1,10,4];

Object.defineProperty(realmFeat,3,{get:()=>'Reach '+NAMES[nextTier('realm')]});

Object.defineProperty(bloodFeat,3,{get:()=>'Awaken the '+BL[nextTier('blood')]+' bloodline'});

FEAT.unshift(realmFeat,bloodFeat);

Object.defineProperty(HINT,'realm',{get:()=>({1:'Fill the Qi bar, then break through.',13:'Refine a Warding Pill before the tribulation. Foundation opens Nirvana.',16:'Talents and pets speed the climb.',19:'Nascent Soul opens the Ancient Trial.',22:'Each Severing asks you to cut something away.',25:'Raise your defense for the tribulation ahead.',28:'Story chapters and relics prepare you.',32:'At the peak you may Defy Allheaven.'})[nextTier('realm')]});

Object.defineProperty(HINT,'blood',{get:()=>({1:'Perch Branches from Spirit Wood.',2:'Sunfire Marrow drops from Hunting after Chapter 7.',3:'Vermilion Tears come from secret realm expeditions.',4:'Only the Heaven-Devouring Roc holds Primordial Flame.'})[nextTier('blood')]});

const ICO={koi:'assets/items/koi.webp',pearl:'assets/items/pearl.webp',core:'assets/items/core.webp',pelt:'assets/items/pelt.webp',iron:'assets/items/iron.webp',branch:'assets/items/branch.webp',grass:'assets/items/grass.webp',lotus:'assets/items/lotus.webp',marrow:'assets/items/marrow.webp',tear:'assets/items/tear.webp',pflame:'assets/items/pflame.webp',rcore:'assets/items/rcore.webp',hcore:'assets/items/hcore.webp',bag:'assets/items/bag.webp',qi:'assets/items/qi.webp',ward:'assets/items/ward.webp',treat:'assets/items/treat.webp'};
// Presentation only: does not alter item keys or inventory quantities.
const itemIcon=(id,detail=false)=>ICO[id]?`<img class="item-icon${detail?' item-icon--detail':''}" src="${ICO[id]}" alt="" draggable="false">`:'';

const qty=k=>k in S.pills?S.pills[k]:m(k),iname=k=>PILL[k]?PILL[k][0]:MAT[k];

const SETS=[
['Flock Master',0,2,{speed:.1},{speed:.25,jade:.3},'Herder’s Reed Whip','Woven Nest Vest','Twig Circlet','Copper Leg Band','Spirit Bell','Beast Bag'],
['Iron Egg',0,4,{ward:.15},{ward:.6},'River Stone Beak Guard','Turtle Shell Plate','Cracked Eggshell Helm','Iron Anklet','Stone Ward Slip','Little Mountain Seal'],
['Poison Plume',1,2,{atk:.12},{poison:.05},'Viper Fang Talons','Toadskin Mantle','Nightshade Crest','Scorpion Loop','Miasma Banner','Venom Gourd'],
['Formation Nester',1,3,{ward:.12},{ward:.3,crit:.1},'Array Flag Spear','Eight Trigram Vest','Compass Crown','Node Ring','Thunder Array Slip','Nest Compass'],
['Sword Wing',2,3,{crit:.08},{crit:.25},'Flying Sword Feathers','Azure Scale Harness','Sword Intent Diadem','Edge-Honing Ring','Sword Heart Slip','Ten Thousand Sword Sheath'],
['Soul Singer',2,1,{crit:.06},{crit:.15,atk:.3},'Bone Flute','Mourning Silk Cape','Dreamweaver Tiara','Echo Bangle','Soul-Calling Slip','Ever-Burning Soul Lantern'],
['Sun Flame',3,0,{atk:.25},{atk:.8},'Golden Crow Talons','Vermilion Furnace Mail','Fire Crown Feather','Solar Halo Ring','Nine Suns Slip','Heart of the Furnace'],
['Devouring Demon',3,4,{atk:.2,ward:-.05},{life:.25},'Soul-Reaping Beak','Blood River Shroud','Horned Demon Mask','Shackle of Sins','Hundred Ghost Banner','Bottomless Blood Cauldron']];

const SLOT=[['Weapon','atk',.08,'🗡️'],['Armour','ward',.06,'🦺'],['Crown','crit',.02,'👑'],['Ring','speed',.02,'💍'],['Talisman','qi',.05,'📜'],['Relic','jade',.06,'🏺']];

const GEAR=SETS.flatMap((s,n)=>SLOT.map((_,k)=>({name:s[5+k],set:n,g:s[1],el:s[2],slot:k})));

GEAR.push({name:'Sky-Splitting First Feather',g:4,el:0,slot:0},{name:'Allheaven’s Fallen Eye',g:4,el:1,slot:5});

const GRADE=[['Mortal','#8a8478',1],['Earth','#a9742f',1.8],['Heaven','#3b82b8',3],['Immortal','#9b59c6',5],['Celestial','#e8a100',9]],RAR=[['Common',1],['Uncommon',1.2],['Rare',1.45],['Epic',1.8]],SUB=['atk','ward','crit','speed','qi','jade'];

const worn=()=>Object.values(S.eq||{}).map(id=>(S.gear||[]).find(x=>x.id==id)).filter(Boolean);

const setCount=n=>worn().filter(x=>GEAR[x.i].set==n).length;

const boost=x=>(S.ch?.els||[S.ch?.el]).includes(GEAR[x.i].el)?1.2:1;

const mainV=x=>{const t=GEAR[x.i];return SLOT[t.slot][2]*GRADE[t.g][2]*RAR[x.r][1]*(1+x.lv*.08)*boost(x)};

const setSum=(k,min)=>SETS.reduce((a,s,n)=>{const c=setCount(n);if(c>=2&&!min)a+=s[3][k]||0;if(c>=4)a+=s[4][k]||0;return a},0);

const subRoll=g=>[SUB[R()*6|0],+((.01+R()*.04)*GRADE[g][2]**.6).toFixed(3)];

const pct=v=>(v>0?'+':'')+Math.round(v*1000)/10+'%';

const costUp=x=>Math.round(100*1.5**x.lv*(GEAR[x.i].g+1)),odds=x=>x.lv<5?1:Math.max(.25,1-(x.lv-4)*.07),costRe=(x,lock)=>500*(GEAR[x.i].g+1)**2*(lock!=null?2:1);

const tile=(x,label)=>x?`<button data-a="gitem:${x.id}" aria-label="${GEAR[x.i].name}" style="margin:0;padding:2px;height:66px;background:var(--c);color:var(--i);border:3px solid ${GRADE[GEAR[x.i].g][1]};font-size:24px">${equipmentIcon(x.i)}<span style="display:block;font-size:11px">${label||RAR[x.r][0]} +${x.lv}</span></button>`:`<div style="height:66px;border:2px dashed #8886;font-size:12px;text-align:center;padding-top:22px">${label}</div>`;

