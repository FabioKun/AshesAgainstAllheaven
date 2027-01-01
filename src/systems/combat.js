// Combat and technique actions.

function die(why){Object.assign(S,{r:0,q:0,j:0,mats:{},fm:1,fq:0,sev:[],age:0,sect:null,contrib:0,deaths:(S.deaths||0)+1});draw();modal('You have died',why+' Your ashes hatch again at Qi Condensation 1. Jade, materials, realm and sect are lost. Bloodline, talents, pets and relics remain.')}

const actionRoc=()=>fight('Heaven-Devouring Roc',S.r+3,()=>{S.mats.pflame=m('pflame')+1;modal('Victory','You tear a Primordial Flame from the Roc.')});

const equipTechnique=k=>{const t=TECH[k];if(S.tech.includes(k)||S.tech.length>=slots()||S.j<t[1])return;S.j-=t[1];S.tech.push(k)};

const actionUnlearn=k=>{if(!S.tech.includes(k))return;S.tech=S.tech.filter(x=>x!=k);S.j+=TECH[k][1]/2};

// A positive fraction of HP is still alive; never label it as zero.
const combatHp=n=>n<=0?'0':n<1?'&lt;1':fmt(n);

function fight(name,lv,win,deadly){const lose=LOSE;LOSE=null;const p=st(),full=p.hp,e={hp:90*1.2**lv,atk:10*1.2**lv},cd={};let hp=full,eh=e.hp,block=0,weak=1,used=0,settled=false;busy=true;FS={turns:0,heal:0,hp:1};
const moves={breath:['True Phoenix Flame',0,2.2,3,''],...Object.fromEntries(S.tech.map(k=>[k,TECH[k]]))},end=()=>busy=false;
const turn=log=>modal(name,`<p>You ${combatHp(hp)}/${fmt(full)}<br>Foe ${combatHp(eh)}/${fmt(e.hp)}</p><small>${log}</small>`,[['Talon Strike',()=>act()],...Object.entries(moves).map(([k,t])=>cd[k]?[`${t[0]}: wait ${cd[k]} turn${cd[k]>1?'s':''}`,()=>turn(t[0]+' is not ready.')]:[t[0],()=>act(k)]),['Recover (+25%)',()=>act('preen')],...(deadly?[]:[['Flee',()=>{count('flee');end()}]])]);
const act=k=>{if(settled)return;FS.turns++;if(k=='preen')FS.heal++;for(const x in cd)if(cd[x])cd[x]--;const t=moves[k];let mult=t?t[2]:k?0:1,fx=t?t[4]:'',log='';if(t){cd[k]=t[3];used=1}
if(k=='preen'){hp=Math.min(full,hp+full*.25);log='You circulate Qi and recover. '}if(fx=='heal')hp=Math.min(full,hp+full*.5);if(fx=='block')block=1;if(fx=='weak')weak=.7;if(fx=='cost')hp=Math.max(1,hp-full*.2);
if(mult){const c=R()<p.crit,d=p.atk*mult*(c?2:1)*(.85+R()*.3);eh-=d+e.hp*fx4('poison');hp=Math.min(full,hp+d*fx4('life'));log+=`You deal ${fmt(d)}${c?' (critical)':''}. `}
if(eh<=0){settled=true;end();FS.hp=hp/full;count('wins');if(hp<full*.1)count('close');if(!used)count('pecker');win();return}
if(fx=='stun')log+='Foe is stunned.';else if(block){block=0;log+='Your shroud blocks the hit.'}else if(R()<Math.min(.4,(p.spd-1)*.5))log+='You dodge.';else{const d=e.atk*weak/p.def*(.85+R()*.3);hp-=d;log+=`Foe deals ${fmt(d)}.`}
if(hp<=0){settled=true;end();count('losses');if(deadly)die(name+' killed you.');else if(lose)lose();else modal('Defeated','You retreat to lick your feathers.');return}turn(log)};turn('Your move.')}

const actionHunt=()=>fight('Wild Spirit Beast',S.r,()=>{const j=80*jmul();S.j+=j;modal('Victory',`${jf(j)}<br>${loot()}`)});

function duel(name,need,done){let p=0,d=1,hits=0,lives=2;const w=Math.max(12,24-isle().n+Math.min(8,(ward()-1)*5));let left=40;
game(name,`<p id="info">Strike in the green. ${need} hits to win, 2 misses and you die.</p><div style="position:relative;height:34px;background:#8884"><div id="zone" style="position:absolute;height:100%;left:40%;width:${w}%;background:#27705a"></div><div id="dot" style="position:absolute;width:6px;height:100%;background:#a82d22"></div></div>${big('Strike')}`,()=>{tick_(20,()=>{p+=d*(1.3+hits*.25);if(p>=98){p=98;d=-1}if(p<=0){p=0;d=1}$('dot').style.left=p+'%'});
$('go').onpointerdown=()=>{if(p>=left-1&&p<=left+w)hits++;else lives--;if(!lives){endGame();return modal('You died','<p>Cast out of the island. Claimed tiles stay claimed.</p>',[['Leave',()=>{tab='act'}]])}if(hits==need){endGame();return done()}left=R()*(98-w);$('zone').style.left=left+'%';$('info').textContent=`Hits ${hits}/${need}, lives ${lives}`}})}

function brawl(name,face,boss,win){const I=isle(),p=st(),full=p.hp,max=p.atk*(boss?16:6+I.n*.5),cd={};let hp=full*I.hp,eh=max,block=0,rage=1,turns=0,settled=false;
const moves={talon:['Talon Strike',0,1,0,''],flame:['True Phoenix Flame',0,2.2,3,''],...Object.fromEntries(S.tech.map(k=>[k,TECH[k]])),rest:['Recover',0,0,3,'heal']};
const bar=(v,m,c)=>`<div class="bar"><i style="width:${Math.max(0,v/m*100)}%;background:${c}"></i></div>`;
const view=(log,cls='')=>`<div style="display:flex;justify-content:space-between;align-items:center"><svg viewBox="-90 -80 180 190" width="110">${bird(dl(),S.bl,S.r)}</svg><div class="${cls}" style="font-size:${boss?80:54}px">${face}</div></div>You${bar(hp,full,'#27705a')}${name}${bar(eh,max,'#a82d22')}<p>${log}</p>`;
const turn=(log,cls)=>{busy=true;const heavy=R()<(boss?.35:.2);modal(name,view(log+(heavy?'<br><b>It is gathering a heavy blow!</b>':''),cls),Object.entries(moves).map(([k,t])=>cd[k]?[`${t[0]} (${cd[k]})`,()=>turn(t[0]+' is not ready.')]:[t[0],()=>use(k,heavy)]).concat([['Retreat',()=>{busy=false;I.hp=Math.max(.15,hp/full)}]]))};
const use=(k,heavy)=>{if(settled)return;turns++;for(const x in cd)if(cd[x])cd[x]--;const t=moves[k],fx=t[4];cd[k]=t[3];if(fx=='heal')hp=Math.min(full,hp+full*.3);if(fx=='block')block=1;if(fx=='weak')rage*=.75;if(fx=='cost')hp=Math.max(1,hp-full*.2);
const foe=msg=>{if(settled)return;if(eh<=0){settled=true;busy=false;I.hp=Math.max(.15,hp/full);if(boss&&S.r<=11&&!S.door&&!S.pill&&turns<=9&&hp>=full*.5){S.pill=1;S.pillNew=1}return win()}if(boss&&rage<=1&&eh<max/2){rage=1.35;return scene(name,[[face,'“You dare wound me?”'],['🌩️','The island shakes. The dragon is enraged.']],()=>turn(msg,'shake'))}if(fx=='stun')return turn(msg+' The foe is stunned.','shake');
meter(name,view(msg+' <b>It attacks. Dodge!</b>'),'Dodge',boss?3.4:2.6,q=>{let d=full*(boss?.24:.17)*rage*(heavy?1.9:1)*(.8+R()*.4)/Math.sqrt(p.def);d*=q==2?0:q?.5:1;if(block){block=0;d=0}hp-=d;const res=q==2?'Perfect dodge!':d?`You take ${fmt(d)}.`:'Blocked.';if(hp<=0){settled=true;busy=false;const J=isle();J.pos=50;J.moves=12;J.hp=1;save();render();return modal('You fall','<p>The island casts you out. Claimed tiles remain.</p>')}turn(res)})};
if(!t[2])return foe(t[0]+'.');meter(name,view(t[0]+': strike on gold.'),'Strike',boss?3:2.3,q=>{const c=R()<p.crit,d=p.atk*t[2]*[.3,1,1.7][q]*(c?2:1);eh-=d+max*fx4('poison');hp=Math.min(full,hp+d*fx4('life'));foe(`${['Glancing','Solid','PERFECT'][q]} hit for ${fmt(d)}${c?', critical':''}.`)})};turn('A foe bars the way.')}

const actionLearn=k=>{const at=TECH[k][6];if(at!=null&&!(S.got2||{})[at])return;equipTechnique(k)};

// Supporting data and helpers. IDs and catalog order are stable.

const st=()=>({hp:100*1.2**S.r*(1+.15*S.bl),atk:12*1.2**S.r*S.fm*(1+.25*S.bl+bonus('atk')),def:ward(),spd:1+bonus('speed')+pet('speed'),crit:Math.min(.6,.05+bonus('crit'))});

const reward=(j,c)=>()=>{const g=j*jmul();S.j+=g;S.contrib=(S.contrib||0)+c;modal('Victory',`+${jf(g)}${c?`, +${c} contribution`:''}`)};

const TECH={buffet:['Wing Buffet',500,1.6,2,'','1.6× damage'],mend:['Ember Mend',1500,0,4,'heal','Heal 50%'],screech:['Shrill Screech',3000,.8,4,'stun','0.8× damage, foe misses its turn'],shroud:['Ash Shroud',4000,0,4,'block','Block the next hit'],chirp:['Unbearable Chirping',8000,.1,6,'weak','Foe deals 30% less for the fight'],dive:['Nirvana Dive',40000,4,5,'cost','4× damage, costs 20% Vitality']};

const slots=()=>S.r>=28?5:S.r>=22?4:3,count=k=>S.n[k]=(S.n[k]||0)+1;

Object.entries({buffet:'Sky-Rending Wing Art',mend:'Vermilion Ember Restoration',screech:'Nine Heavens Phoenix Cry',shroud:'Nirvana Ash Mantle',chirp:'Soul-Suppressing Dao Voice',dive:'Heaven-Burning Descent'}).forEach(([k,v])=>TECH[k][0]=v);

let FS={};

const UNLOCK={2:['Wing art: Sky-Rending Wing Art, and 5 Seals',()=>{if(!S.tech.includes('buffet')&&S.tech.length<slots())S.tech.push('buffet');S.seals+=5}],6:['A piece of equipment from the old forge',()=>drop(1)],8:['A spirit pet: the Ember Fox',()=>{if(!S.pets.fox){S.pets.fox={l:1,e:0};if(S.on.length<2)S.on.push('fox')}else S.seals+=10}],11:['Ember restoration art, and 20 Seals',()=>{if(!S.tech.includes('mend')&&S.tech.length<slots())S.tech.push('mend');S.seals+=20}]};

const ARTS=[[1,'Ember Feather Darts',1.3,1,''],[3,'Crimson Wing Sweep',1.8,2,''],[6,'Cinder Guard Form',0,3,'block'],[9,'Talon Piercing Cloud',2.4,3,''],[12,'Thirteenth Breath Severance',4.5,4,''],
[13,'Foundation Flame Pillar',2.6,3,''],[14,'Jade Plume Restoration',0,3,'heal'],[15,'Mountain Shaking Cry',1.2,4,'stun'],
[16,'Golden Core Sunburst',3,4,''],[17,'Core Fire Tempering',1.5,2,''],[18,'Vermilion Binding Seal',1,4,'weak'],
[19,'Nascent Soul Projection',3.2,4,''],[20,'Soul-Shattering Call',1.8,4,'stun'],[21,'Nirvana Ash Rebirth',0,5,'heal'],
[22,'Mortal-Severing Edge',3.6,3,''],[23,'Attachment-Severing Wind',2.4,3,'weak'],[24,'Name-Severing Flame',4,4,''],
[25,'Dao Question Feather',2.8,2,''],[26,'Dao Echo Barrier',1.5,4,'block'],[27,'Dao Heart Inferno',4.5,5,''],
[28,'False Immortal Descent',5,5,'cost'],[29,'True Immortal Plumage',2,4,'block'],[30,'Ancient Realm Roar',3.5,4,'stun'],[31,'Dao Realm Nine Suns',6,5,''],[32,'Heaven-Defying Phoenix Art',8,6,'']];

const FXT={'':'Damage',heal:'Heal 50%',block:'Block the next hit',stun:'Foe misses a turn',weak:'Foe deals less',cost:'Costs 20% Vitality'};

const PERKS=[['Seals',i=>{const q=5+(i>>2);S.seals+=q;return q+' Fate Seals'}],['gear',()=>drop(1)],['cores',i=>{const k=i>=19?'hcore':i>=12?'rcore':'core';S.mats[k]=m(k)+3;return '3 '+MAT[k]}],['pills',i=>{S.pills.qi+=2;S.pills.ward+=1;return '2 Qi Pills and a Warding Pill'}],['crystals',i=>{const q=2+(i>>3);S.crystals+=q;return q+' Roll Crystals'}]];

for(const k in UNLOCK)delete UNLOCK[k];

ARTS.forEach(([at,name,pw,cd,fx],i)=>{const id='art'+at;TECH[id]=[name,0,pw,cd,fx,(pw?pw+'× damage':'')+(fx?(pw?', ':'')+FXT[fx]:''),at];
UNLOCK[at]=[name,()=>{if(S.tech.length<slots()&&!S.tech.includes(id))S.tech.push(id);let extra=PERKS[at<3?0:i%5][1](at);if(at==9&&!S.pets.fox){S.pets.fox={l:1,e:0};if(S.on.length<2)S.on.push('fox');extra+=' and the Ember Fox'}S.lastGain=extra}]});

