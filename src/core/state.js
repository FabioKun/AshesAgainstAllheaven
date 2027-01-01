// Player state and save integration. SaveStore remains in core/save.js.

function actionExp(){$('save').value=SaveStore.encode(S);$('save').select()}

function actionImp(){let next;try{next=SaveStore.decode($('save').value,fresh(),saveCatalog());checkSaveState(next);}catch(e){return modal('Import failed','That save is invalid or incompatible. Your current save is unchanged.')}
try{replaceSave(next,'-before-import')}catch(e){return modal('Import failed','Could not back up and write the save. Your current save is unchanged.')}draw();S.ch||create();float('Save loaded')}

function actionWipe(){modal('Erase everything?','This cannot be undone.',[['Erase',()=>{try{replaceSave(fresh(),'-before-reset')}catch(e){return modal('Reset failed','Could not back up the existing save. It has not been erased.')}draw();create()}],['Keep my save']])}

function saveNotice(text){const e=$('save-status');e.textContent=text;e.hidden=!text}

function saveClock(){const e=$('last-saved');e.textContent=lastSavedAt===null?'Not saved yet':'Saved '+Math.max(0,Math.floor((Date.now()-lastSavedAt)/1000))+'s ago'}
function rememberSaved(shadow){lastSavedAt=S.t;lastSavedSnapshot=JSON.stringify(S);shadowHealthy=shadow;saveClock();saveNotice([saveRecoveryNote,shadow?'':'Saved, but recovery backup failed. Export your progress.'].filter(Boolean).join(' '))}
function save(){if(saveBlocked)return false;try{const next=SaveStore.normalize(S,fresh(),saveCatalog());checkSaveState(next);const shadow=SaveStore.write(localStorage,KEY,S);rememberSaved(shadow);return true}catch(e){saveNotice('Save failed. Export your progress from Nirvana before closing.');return false}}
function flushSave(){if(saveBlocked)return false;if(shadowHealthy&&lastSavedSnapshot===JSON.stringify(S))return true;return save()}
function replaceSave(next,suffix){checkSaveState(next);const shadow=SaveStore.replace(localStorage,KEY,next,suffix);S=next;saveBlocked=false;saveRecoveryNote='';rememberSaved(shadow)}

function saveCatalog(){return {realms:NAMES.length,bloodlines:BL.length,story:STORY.length,characterIndices:{root:ROOT.length,body:BODY.length,el:EL.length,o:ORIGIN.length},look:Object.fromEntries(Object.entries(LOOK).map(([k,v])=>[k,v[1].length])),pets:PET,activities:ACT,tech:TECH,relics:RELIC,goldenFingers:GF,secrets:SECRET,gear:GEAR.length,rarities:RAR.length,sects:SECT.length,missions:MIS,fingers:FINGER.length}}

function checkSaveState(next){normalizeSkills(next);const previous=S;try{S=next;if(![rate(),cost(),ward(),st().atk,st().hp].every(Number.isFinite))throw Error('Invalid derived stats');bird(dl(),S.bl,S.r)}finally{S=previous}}

function loadSave(){try{const loaded=SaveStore.load(localStorage,KEY,fresh(),saveCatalog(),checkSaveState);S=loaded.existed?loaded.state:normalizeSkills(loaded.state);if(loaded.existed){lastSavedAt=S.t;lastSavedSnapshot=JSON.stringify(S);shadowHealthy=localStorage.getItem(KEY+'-bak')===localStorage.getItem(KEY);if(loaded.recovered){saveRecoveryNote='Recovered from the last local backup. Export your progress.';saveNotice(saveRecoveryNote)}}saveClock();return loaded.existed}catch(e){normalizeSkills(S);saveBlocked=true;saveNotice('Existing save could not be loaded or backed up. Autosave disabled. Import a valid backup or explicitly erase to recover.');return false}}

function offline(){const dt=Math.min(43200,(Date.now()-S.t)/1000);if(dt<30||!S.ch)return;const q=S.q,j=S.j,before={...S.mats};S.q=Math.max(q,Math.min(cost(),q+rate()*dt));
for(const a in S.work){const n=Math.min(8000,dt/dur(a)|0);for(let i=0;i<n;i++)cycle(a,true)}
const got=Object.keys(MAT).filter(k=>m(k)>(before[k]||0)).map(k=>`${MAT[k]} +${fmt(m(k)-(before[k]||0))}`).join(', ');
if($('modal').style.display!='flex')modal('While you were in secluded meditation…',`<p>${fmt(dt/60)} minutes passed.</p><p>Qi +${fmt(S.q-q)}<br>${jf(S.j-j)} earned<br>${got}</p>`);return true}

function actionAdmin(){keepBackup()}

function unlockAdminProgress(){if(!keepBackup())return;Object.assign(S,{intro:1,done:10,r:32,best:32,bl:4,q:0,j:1e9,f:1e4,seals:1e4,crystals:999,demon:0,cd:{},duel:0,surge:0,sev:['qi','qi','qi'],fm:1.6,fq:'Perfect'});for(const k in MAT)S.mats[k]=999;for(const k in PILL)S.pills[k]=999;for(const k in PET)S.pets[k]={l:15,e:2};for(const k in RELIC)S.relics[k]=5;for(const k in GF)S.gf[k]=1;for(const k in SECRET)S.found[k]=1;S.story=STORY.length-1;draw()}

function actionUp(){if(!keepBackup())return;S.r=Math.min(32,S.r+1);draw()}

function actionDown(){if(!keepBackup())return;S.r=Math.max(0,S.r-1);refreshSkills();draw()}

function actionRich(){if(!keepBackup())return;S.j+=1e9;S.f+=1000;S.seals+=1000;S.crystals+=100;for(const k in MAT)S.mats[k]=m(k)+100}

function actionFill(){if(!keepBackup())return;S.q=cost()}

function actionRestore(){try{const raw=localStorage.getItem(BACKUP);if(raw===null)throw 0;const next=SaveStore.parse(raw,fresh(),saveCatalog());replaceSave(next,'-before-restore');draw();float('Normal save restored')}catch(e){modal('Restore failed','No valid backup could be restored. Your current save is unchanged.')}}

const actionAll=()=>{if(!keepBackup())return;unlockAdminProgress();for(const id in NPC)S.aff[id]=Math.max(30,S.aff[id]||0);S.age=Math.max(S.age,20);S.mates={0:3,1:3,2:3,3:3,4:3,5:3};S.ally=1;S.thirteen=1;draw()};

const $=id=>document.getElementById(id),R=Math.random,KEY='phoenix-ash-v1';

const fresh=()=>({r:0,q:0,j:0,f:0,bl:0,fq:0,fm:1,mats:{},pills:{qi:0,ward:0,treat:0},pets:{},on:[],work:{},prog:{},gf:{},aff:{},quest:{},tal:{},sev:[],story:0,won:0,duel:0,surge:0,age:0,crystals:0,n:{},claimed:{},tech:[],seals:10,pity:0,relics:{},temper:0,elv:0,found:{},cd:{},t:Date.now()});

let S=fresh(),tab='cult',busy=false,msg='',saveBlocked=false;
let lastSavedAt=null,lastSavedSnapshot=null,shadowHealthy=false,saveRecoveryNote='';

const fmt=n=>{const u=['','K','M','B','T','Qa'];let i=0;while(n>=1000&&i<5){n/=1000;i++}return i?n.toFixed(1)+u[i]:Math.floor(n)+''};

const jf=n=>{const i=n<1?0:Math.min(3,Math.floor(Math.log10(n)/3));return fmt(n/1000**i)+' '+['Spirit Jade','Mid-Grade Jade','High-Grade Jade','Immortal Jade'][i]};

const tal=k=>S.tal[k]||0,m=k=>S.mats[k]||0;

const has=c=>Object.entries(c).every(([k,v])=>m(k)>=v),pay=c=>Object.entries(c).forEach(([k,v])=>S.mats[k]-=v),list=c=>Object.entries(c).map(([k,v])=>`${MAT[k]} ${m(k)}/${v}`).join(', ');

const esc=s=>String(s).replace(/[<>&"]/g,'');

// Supporting data and helpers. IDs and catalog order are stable.

const BACKUP=KEY+'-before-admin';

const keepBackup=()=>{if(saveBlocked){saveNotice('Resolve the save recovery warning before entering Admin mode.');return false}if(!S.admin){try{localStorage.setItem(BACKUP,JSON.stringify(S))}catch(e){saveNotice('Admin mode was not enabled: backup failed.');return false}S.admin=1}return true};

