// Story progression, scenes and encounters.

function story(){STORY.forEach((s,i)=>{if(S.r>=s[0]&&i>S.story){S.story=i;modal(s[1],s[2])}})}

function actionIntro(){intro(0)}

const actionSaga=()=>{const i=S.chap||0,c=SAGA[i];if(!c||S.r<c[1])return;const step=s=>fight(s<2?'Guardian '+(s+1)+' of 2':c[2],c[1]+(s<2?s-2:1),()=>{if(s<2)return modal('The way opens','<p>Deeper in, something waits.</p>',[['Press on',()=>step(s+1)],['Retreat']]);S.chap=i+1;S.seals+=15*(i+1);S.crystals+=3*(i+1);some('hcore');some('bag');let extra='';if(c[7]()){S.claimed['t'+i]=1;S.crystals+=10;extra=`<p><b>Limited feat: ${c[5]}</b>, +10 Crystals</p>`}modal(c[0],`<p>${c[4]}</p><p>+${15*(i+1)} Seals, +${3*(i+1)} Crystals, a Heaven-Grade Core and a Bag of Holding.</p>${extra}`)});modal(c[0],`<p>${c[3]}</p><small>Three battles. Limited feat: ${c[6]}.</small>`,[['Enter',()=>step(0)],['Not yet']])};

function vn(title,steps,i=0){if(i>=steps.length){S.intro=1;return}const s=steps[i],go=()=>vn(title,steps,i+1),skip=['Skip scene',()=>{S.intro=1}];
if(s.c)return modal(title,'<p><i>What do you do?</i></p>',s.c.map(([t,r])=>[t,()=>modal(title,`<p>${r}</p>`,[['Next',go],skip])]));
modal(title,s[0]?`<h3>${s[0]}</h3><p>${s[1]}</p>`:`<p><i>${s[1]}</i></p>`,[['Next',go],skip])}

function playBookChapter(n,i=0,bad=0){const c=BOOK[n-2],s=c.s[i],title=`Chapter ${n}: ${c.t}`,go=b=>play(n,i+1,b),stop=['Leave',()=>{}];
if(bad>1)return deathScreen('Too careless. You were caught.',()=>play(n),stop);
if(!s){let got='';if(cleared()<n){S.done=n;const q=n==10;S.seals+=q?30:5;S.crystals+=q?10:2;got=`<p>+${q?30:5} Seals, +${q?10:2} Crystals</p>`;if(q){some('hcore');some('hcore');S.mats.bag=m('bag')+3;S.q=cost();got+='<p>The lake fills you: full Qi, 2 Heaven-Grade Cores, 3 Bags of Holding.</p>'}for(const k in LOCK)if(LOCK[k]==n)got+=`<p><b>${ACT[k][0]} is now open.</b></p>`}return modal(title,'<p>Chapter complete.</p>'+got)}
if(s.w&&!s.w())return go(bad);const line=s.s||s;
if(s.f){const known=S.tech;if(s.basic)S.tech=[];LOSE=()=>deathScreen(s.f+' was too much for you.',()=>play(n),stop);fight(s.f,s.lv-(s.edge&&S.edge?2:0),()=>go(bad));S.tech=known;return}
if(s.c)return modal(title,'<p><i>What do you do?</i></p>',s.c.map(([t,r,f])=>[t,()=>{if(f=='edge')S.edge=1;if(f=='even')S.edge=0;if(f=='ally')S.ally=1;if(f=='foe')S.ally=0;if(f=='plan')S.plan=1;if(f=='clue')S.clue=1;modal(title,`<p>${r}</p>`,[['Next',()=>go(bad+(f=='dead'?2:f=='bad'?1:0))]])}]));
modal(title,line[0]?`<h3>${line[0]}</h3><p>${line[1]}</p>`:`<p><i>${line[1]}</i></p>`,[['Next',()=>go(bad)],stop])}

const actionPlay=n=>play(+n);

const actionFeast=()=>{if(S.r<13)return;fight('The Enormous Bird',S.clue?12:14,()=>{if(!S.feast){S.feast=1;S.seals+=20;S.crystals+=5;some('hcore')}vn('The Revenge Feast',FEAST)})};

function scene(title,lines,done,i=0){busy=true;const[art,text]=lines[i];modal(title,`<div style="background:#10131a;color:#eee;padding:18px;text-align:center"><div class="big shake">${art}</div><p style="font-size:19px;animation:rise .8s">${text}</p></div>`,[[i<lines.length-1?'▶':'Continue',()=>i<lines.length-1?scene(title,lines,done,i+1):(busy=false,done())]])}

const actionBreath=()=>vn('Secret Chapter: The Thirteenth Breath',BREATH);

const actionDefy=()=>{if(S.r<32||S.won)return;
if(cleared()<10||!S.feast)return modal('Not yet',`<p>Something of yours is unfinished.</p><small>Clear all ten chapters (${cleared()}/10) and take your revenge feast${S.feast?' (done)':''}.</small>`);
scene('The Last Morning',[['🌅','You wake on the old branch. It is very quiet.'],['???','So. Today.'],['🐦','You do not ask how it knows.']],()=>tribulation(48,hp=>{
if(hp<=0)return modal('Thrown from the sky','<p>The lightning puts you back on your branch. Heal, gear up, try again.</p>');
scene('The Face Behind The Sky',[['👁️','The storm stops. Allheaven steps down, wearing your own face.'],['👁️','“Every life you burned, I kept. Which one do you think you are?”'],['???','Do not answer him. Hit him.']],()=>fight('Allheaven',33,()=>
scene('The Seat',[['💥','Your own face cracks. Behind it there is only a chair.'],['???','I sat there once. Break it, or you will too.'],['🔥','You do not sit. You burn it down to the legs.'],['???','...Good. That was the part I never managed.'],['🌌','Past the hole where the sky was, there are other skies.']],finish_run)))},28))};

const actionSky=()=>{if(!S.won)return;modal('Fly to the next sky?','<p>You start again at Qi Condensation 1 under a harsher heaven: breakthroughs cost more and tribulations hit harder. You gain +25% Qi, Jade and Attack per sky, and the Starfall plumage. Gear, pets, bonds, chapters and arts stay.</p>',[['Fly',()=>{S.sky=(S.sky||0)+1;S.won=0;S.r=S.q=0;S.sev=[];S.fm=1;S.fq=0;S.age=0;draw();render();save()}],['Not yet']])};

function encounter(){const meet=MEET.find(x=>S.aff[x[0]]===undefined&&cleared()>=x[1]);
if(meet)return modal('Someone new',`<div class="big">👤</div><p>${meet[2]}</p>`,[['Meet them',()=>{S.aff[meet[0]]=0;save();modal(NPC[meet[0]][0],'<p>You can now talk to them on the Sect tab.</p>')}]]);
const e=EVENTS.find(x=>cleared()>=x[0]&&!(S.seenEv||{})[x[0]]);if(!e)return;const pick_=(r,g)=>()=>{const got=gain[g]();save();modal(e[1],`<p>${r}</p><small>${got}</small>`)};
S.seenEv={...S.seenEv,[e[0]]:1};modal(e[1],`<p>${e[2]}</p>`,[[e[3],pick_(e[4],e[5])],[e[6],pick_(e[7],e[8])]])}

function finish_ch(n,storyKey=storySceneKey(n)){const title=`Chapter ${n}: ${TITLES[n]}`;let got='';
if(n==1){S.intro=1}else if(cleared()<n){S.done=n;S.seals+=5;S.crystals+=2;got='<p>+5 Seals, +2 Crystals</p>';for(const k in LOCK)if(LOCK[k]==n)got+=`<p><b>${ACT[k][0]} is now open.</b></p>`}
save();modal(title,'<p>Chapter complete.</p>'+got,undefined,storyKey)}

function tell(n,node=TALE[n]){const storyKey=storySceneKey(n,node),title=`Chapter ${n}: ${TITLES[n]}`,leave=[n==1?'Skip chapter':'Leave',()=>{if(n==1)S.intro=1}];
if(!node.c.length)return modal(title,`<p>${node.t}</p>`,[['Next',()=>finish_ch(n,storyKey)]],storyKey);
modal(title,`<p>${node.t}</p>`,node.c.map(([label,out,to])=>[label,()=>{
const choiceKey=storySceneKey(n,to)||storyKey;
const after=to=='end'?['Try again',()=>tell(n)]:to=='back'?['Choose again',()=>tell(n,node)]:['Continue',()=>to=='done'?finish_ch(n,choiceKey):tell(n,to)];
to=='end'?deathScreen(out,after[1],leave):modal(title,`<p>${out}</p>`,[after],choiceKey)}]).concat([leave]),storyKey)}

function play(n,i,bad){n=+n;if(n>=2&&n<=4)return tell(n);playBookChapter(n,i,bad)}

const intro=()=>tell(1);

function deathScreen(text,retry,leave){modal('End Game',`<div style="background:#10131a;color:#eee;padding:16px;text-align:center;border:2px solid #7a1b13"><svg viewBox="-90 -80 180 160" width="150" style="filter:grayscale(1) brightness(.6)">${bird(dl(),S.bl,0)}</svg><p style="font-size:18px">${text}</p><h2 style="color:#ff6a52;margin:8px 0">Your ember goes out.</h2><p><i>???: Again.</i></p></div>`,[['Try again',retry],leave])}

// Supporting data and helpers. IDs and catalog order are stable.

function finish_run(){S.won=1;S.seals+=100;S.crystals+=30;save();modal('The sky is open',`<p><b>Allheaven is destroyed.</b></p><p>${esc(S.ch.name)}, age ${S.age|0}<br>Deaths: ${S.deaths||0}<br>Victories: ${S.n.wins||0}<br>Sky ${(S.sky||0)+1} cleared</p><small>+100 Seals, +30 Crystals</small>`,[['Fly to the next sky',()=>A.sky()],['Rest here a while',()=>render()]])}

let LOSE=null;

