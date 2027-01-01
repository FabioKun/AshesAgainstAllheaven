const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const SaveStore=require('../src/core/save.js');
const root=path.join(__dirname,'..');
const scripts=[...fs.readFileSync(path.join(root,'index.html'),'utf8').matchAll(/<script src="([^"]+)"><\/script>/g)].map(m=>m[1]);
const main=scripts.filter(f=>f!=='src/core/save.js').map(f=>fs.readFileSync(path.join(root,f),'utf8'));
const codec=fs.readFileSync(path.join(root,'src/core/save.js'),'utf8');
const KEY='phoenix-ash-v1', now=1700000000000;
function storage(initial={}) {
  const values=new Map(Object.entries(initial));
  return {values,fail:null,getItem:k=>values.has(k)?values.get(k):null,
    setItem(k,v){if(this.fail===k)throw Error('quota');values.set(k,String(v));}};
}
// The game runs in a VM with inert DOM/canvas and timers. This is not a browser test.
function game(store=storage(),source=main,old=false) {
  const elements=new Map(), listeners={};
  const ctx2d=new Proxy({}, {get:()=>()=>{}});
  function el(id) {
    if(!elements.has(id))elements.set(id,{style:{},hidden:false,value:'',textContent:'',innerHTML:'',
      children:[],classList:{toggle(){}},getContext:()=>ctx2d,append(){},insertAdjacentHTML(){},
      querySelectorAll:()=>[],querySelector:()=>el('query'),setAttribute(){},select(){},remove(){}});
    return elements.get(id);
  }
  const doc={getElementById:el,createElement:()=>el('dock'),head:el('head'),body:el('body'),
    addEventListener:(k,fn)=>listeners[k]=fn,querySelectorAll:()=>[]};
  const FakeDate=class extends Date {static now(){return now}};
  const math=Object.create(Math);let seed=1234567,fixedRandom;math.random=()=>fixedRandom??((seed=(seed*1664525+1013904223)>>>0)/4294967296);
  const c=vm.createContext({document:doc,localStorage:store,Date:FakeDate,Math:math,
    setInterval:()=>1,clearInterval(){},setTimeout:()=>1,requestAnimationFrame:()=>1,
    addEventListener:(k,fn)=>listeners[k]=fn,atob,btoa,performance:{now:()=>0}});
  if(!old)vm.runInContext(codec,c);
  for(const script of Array.isArray(source)?source:[source])vm.runInContext(script,c);
  return {run:code=>vm.runInContext(code,c),el,store,setRandom:v=>fixedRandom=v,dispatch:(event,arg)=>listeners[event](arg),hidden:()=>{doc.visibilityState='hidden';listeners.visibilitychange()},state:()=>JSON.parse(vm.runInContext('JSON.stringify(S)',c))};
}
const fixture=()=>{const g=game();const s=g.state();return {...s,ch:{name:'Legacy Ember',g:'Female',o:2,root:1,body:0,el:0,look:{p:1,c:1,t:2,e:0,a:0}},intro:1,done:7,r:13,bl:2,j:4000,q:100,
  pills:{qi:3},claimed:{found:1},pets:{fox:{l:2,e:0}},on:['fox'],work:{hunt:'me'},gear:[{id:'fixture-1',i:0,r:0,lv:2,subs:[['atk',0.02]]}],eq:{0:'fixture-1'},tech:['buffet'],futureFlag:{keep:true},isle:{historical:true},t:now,
  got2:Object.fromEntries(Array.from({length:33},(_,i)=>[i,1])),finger:1};};
test('fresh boot and save',()=>{const g=game();assert.equal(g.state().r,0);assert.match(g.el('modal').innerHTML,/Hatch your phoenix/);assert.equal(g.run('save()'),true);assert.ok(g.store.getItem(KEY));});
test('legacy import: nested defaults, feat tier, unknown fields, island, gear and appearance retained',()=>{
  const input=fixture(),g=game(),defaults=g.run('fresh()'),cat=g.run('saveCatalog()');
  const next=SaveStore.normalize(input,defaults,cat);
  assert.deepEqual(next.pills,{qi:3,ward:0,treat:0});assert.equal(next.claimed.realm,2);
  assert.deepEqual(next.ch.els,[0]);assert.deepEqual(next.futureFlag,input.futureFlag);
  assert.deepEqual(next.isle,input.isle);assert.deepEqual(next.gear,input.gear);assert.deepEqual(next.eq,input.eq);
  assert.deepEqual(next.ch.look,input.ch.look);
  assert.deepEqual(SaveStore.normalize(next,defaults,cat),next);
  assert.deepEqual(SaveStore.decode(SaveStore.encode(next),defaults,cat),next);
});
test('startup migration backs up exact original and retains real game progress',()=>{
  const original=JSON.stringify(fixture()),store=storage({[KEY]:original}),g=game(store);
  assert.equal(g.state().j,4000);assert.equal(g.state().claimed.realm,2);assert.equal(g.state().pills.ward,0);
  assert.equal(store.getItem(KEY+'-pre-migration'),original);assert.equal(g.run('save()'),true);
  assert.equal(JSON.parse(store.getItem(KEY)).gear[0].id,'fixture-1');
  for(const name of ['cult','act','npc','pet','lore','fate','info','stats','tech','inv','feats','story','gear','people','isle','board'])g.run('tab='+JSON.stringify(name)+';render()');
});
test('invalid persisted save is not overwritten by startup, autosave or admin',()=>{
  const raw='{"r":999,"mats":{}}',g=game(storage({[KEY]:raw}));
  assert.equal(g.run('saveBlocked'),true);assert.equal(g.run('save()'),false);
  g.run('A.all()');assert.equal(g.state().r,0);assert.equal(g.store.getItem(KEY),raw);
  assert.match(g.el('save-status').textContent,/Autosave disabled|recovery/i);
});
test('invalid import and backup failure leave existing state and primary untouched',()=>{
  const g=game();g.run('save()');const old=g.store.getItem(KEY),state=g.state();
  g.el('save').value=SaveStore.encode({...fixture(),gear:[{id:'bad',i:999}]});g.run('A.imp()');
  assert.equal(g.store.getItem(KEY),old);assert.deepEqual(g.state(),state);
  g.store.fail=KEY+'-before-import';g.el('save').value=SaveStore.encode(fixture());g.run('A.imp()');
  assert.equal(g.store.getItem(KEY),old);assert.deepEqual(g.state(),state);
});
test('valid import preserves primary snapshot; Admin backup and restore retain save',()=>{
  const g=game();g.run('save()');const old=g.store.getItem(KEY);
  g.el('save').value=SaveStore.encode(fixture());g.run('A.imp()');
  assert.equal(g.store.getItem(KEY+'-before-import'),old);assert.equal(g.state().j,4000);
  g.run('A.admin()');assert.equal(JSON.parse(g.store.getItem(KEY+'-before-admin')).j,4000);
  g.run('A.rich()');assert.ok(g.state().j>4000);g.run('A.restore()');
  assert.equal(g.state().j,4000);assert.equal(g.state().gear[0].id,'fixture-1');assert.equal(g.state().admin,undefined);
});
test('migration backup failure blocks writes rather than overwriting old save',()=>{
  const original=JSON.stringify(fixture()),store=storage({[KEY]:original});store.fail=KEY+'-pre-migration';
  const g=game(store);assert.equal(g.run('saveBlocked'),true);assert.equal(g.run('save()'),false);assert.equal(store.getItem(KEY),original);
});
test('write failure is visible; no successful timestamp advance',()=>{
  const g=game();g.store.fail=KEY;assert.equal(g.run('save()'),false);assert.match(g.el('save-status').textContent,/Save failed/);
});
test('offline progress is checkpointed immediately',()=>{
  const s=fixture();s.t=now-120000;const store=storage({[KEY]:JSON.stringify(s)}),g=game(store);
  assert.equal(JSON.parse(store.getItem(KEY)).t,now);
  const saved=g.state();const again=game(store);assert.equal(again.state().j,saved.j);
});
test('baseline parity for legacy state: formulas and gathering', {skip:!process.env.BASELINE_HTML},()=>{
  const html=fs.readFileSync(process.env.BASELINE_HTML,'utf8');
  const source=html.match(/<script>\s*([\s\S]*?)<\/script>/)[1];
  const initial=fixture(),tmp=game();
  const normalized=SaveStore.normalize(initial,tmp.run('fresh()'),tmp.run('saveCatalog()'));
  const raw=JSON.stringify(normalized);
  const old=game(storage({[KEY]:raw}),source,true),next=game(storage({[KEY]:raw}));
  const observed='JSON.stringify({cost:cost(),rate:rate(),ward:ward(),jmul:jmul(),st:st(),dur:dur("hunt"),cleared:cleared(),slots:slots()})';
  assert.equal(next.run(observed),old.run(observed));
  old.run('cycle("hunt",true)');next.run('cycle("hunt",true)');
  const sample='JSON.stringify({j:S.j,mats:S.mats,n:S.n,tech:S.tech,gear:S.gear,eq:S.eq})';
  assert.equal(next.run(sample),old.run(sample));
});

const p0Main=process.env.P0_MAIN&&fs.readFileSync(process.env.P0_MAIN,'utf8');
test('Current game matches P0 across stable IDs, screens, formulas and gameplay actions (except approved art, chapter notifications and combat card relocation, pet art and story illustrations)',{skip:!p0Main},()=>{
  const base=fixture();
  const normalized=SaveStore.normalize(base,game().run('fresh()'),game().run('saveCatalog()'));
  const pair=(state=normalized)=>[
    game(storage({[KEY]:JSON.stringify(state)}),p0Main),
    game(storage({[KEY]:JSON.stringify(state)}))
  ];
  const observe=g=>({state:g.state(),modal:g.el('modal').innerHTML,modalDisplay:g.el('modal').style.display,main:g.el('main').innerHTML,
    art:g.el('art').innerHTML,nav:g.el('nav').innerHTML,fan:g.el('fan').innerHTML,primary:g.store.getItem(KEY)});
  // Normalize only the approved item-image tags back to P0's exact emoji.
  const baselineIcons=JSON.parse(game(storage(),p0Main).run('JSON.stringify(ICO)'));
  const normalizeArt=html=>html.replace(/<img class="item-icon(?: item-icon--detail)?" src="assets\/items\/(\w+)\.webp" alt="" draggable="false">/g,(tag,id)=>{
    assert.ok(Object.hasOwn(baselineIcons,id),id);return baselineIcons[id];
  }).replace(/<img class="currency-icon" src="assets\/currencies\/(jade|flames|seals|crystals)\.webp" alt="" draggable="false">/g,'').replace(/<img class="pet-icon(?: pet-icon--detail)?" src="assets\/pets\/(?:parrot|mastiff|crane|fox|dragon|tortoise|hatch)\.webp" alt="" draggable="false">/g,'');
  function same(a,b,step){const next=observe(b),prev=observe(a);next.modal=normalizeArt(next.modal);next.main=normalizeArt(next.main);
    // Compare exact narrative, choices, rewards and state after removing only approved artwork.
    next.main=next.main.replace(/<div class="story-previews(?: story-previews--routes)?">(?:<img class="story-cinema story-cinema--preview"[^>]+>)+<\/div>/g,'');
    if(next.modal.includes('class="story-cinema story-cinema--scene"')){
      next.modal=next.modal.replace(/<img class="story-cinema story-cinema--scene"[^>]+>/g,'');
      prev.modal=prev.modal.replace(/(<h2>Chapter [1-4]:[^<]*<\/h2>)<div style="position:relative;margin:0 0 8px">[\s\S]*?(?=<p>)/,'$1');
    }
    // Only the approved chapter reminder and its Cultivate notification history may differ.
    prev.main=prev.main.replace(/<div class="card"><h3>📖 A chapter is waiting<\/h3><small>[^<]*<\/small><button data-a="play:\d+" >Watch now<\/button><\/div>/g,'');
    // Relocate exactly the existing P0 Combat card; preserve all action IDs and gates.
    const combat=a.run('V.stats()').match(/<div class="card"><h3>Combat<\/h3>[\s\S]*?<\/div>/)?.[0];
    assert.ok(combat);
    prev.main=prev.main.replace(combat,'');
    if(a.run('tab')==='act')prev.main=prev.main.replace('<div class="card"><h3>Sealed Island</h3>',combat+'<div class="card"><h3>Sealed Island</h3>');
    prev.main=prev.main.replace('Hunts on the Stats screen drop cores and Bags of Holding.','Hunt a beast under Activities to find cores and Bags of Holding.');
    const strip=s=>{if(s?.viewed?.cult)s.viewed.cult=s.viewed.cult.filter(k=>!/^ch\d+$/.test(k));return s};
    strip(prev.state);strip(next.state);if(prev.primary&&next.primary){prev.primary=JSON.stringify(strip(JSON.parse(prev.primary)));next.primary=JSON.stringify(strip(JSON.parse(next.primary)))}
    prev.fan=prev.fan.replace(/<p>Something has changed in your story\.<\/p><button id="fgo"[^>]*>[^<]*<\/button><br>/g,'').replace('<button id="fx">Later</button>','<button id="fx">Continue</button>');
    assert.deepEqual(next,prev,step)}
  function doBoth(a,b,step){a.run(step);b.run(step);same(a,b,step)}
  for(const realm of [0,6,13,22,32]){
    const [a,b]=pair({...normalized,r:realm,bl:Math.min(4,Math.floor(realm/6)),done:10,age:40,sect:2,contrib:401,
      finger:1,thirteen:1,sky:2,mates:{0:3,2:3},ql:{gu:3},fav:'gu',pills:{qi:3,ward:5,treat:3},
      mats:{core:10,branch:20,grass:30,koi:20},aff:{gu:30,wang:20,fat:10,xu:30,s20:15,s21:20}});
    same(a,b,'boot realm '+realm);
    const catalog='JSON.stringify({actions:Object.keys(A),views:Object.keys(V),mini:Object.keys(MINI),NAMES,TRIB,BL,MAT,ACT,PILL,PET,GF,TAL,NPC,STORY,ROOT,BODY,EL,ORIGIN,RELIC,SECRET,SECT,PLUME,ACC,LOOK,NEED,TECH,FEAT,TIER,BOOK,TALE,EVENTS,SETS,GEAR,SLOT,GRADE,RAR,SUB,FINGER,LINE,MATE,REQ,UNLOCK,ICO:Object.keys(ICO),IMG,PIC,SCENE})';
    assert.equal(b.run(catalog),a.run(catalog),'catalog indices and text '+realm);
    const formulas='JSON.stringify({bonus:["qi","jade","ward","speed","atk","crit","yield","life","poison"].map(bonus),rate:rate(),cost:cost(),ward:ward(),jmul:jmul(),st:st(),slots:slots(),dur:dur("hunt"),art:bird(dl(),S.bl,S.r)})';
    assert.equal(b.run(formulas),a.run(formulas),'formulas and art '+realm);
    for(const tab of ['cult','act','npc','pet','lore','fate','info','stats','tech','inv','feats','story','gear','people','isle','board'])doBoth(a,b,'tab='+JSON.stringify(tab)+';render()');
    for(const step of ['A.med()','A.ref("qi")','A.useqi()','cycle("hunt",true)','cycle("fish",true)','A.p1()','A.gift("gu")','A.learn("buffet")','A.unlearn("buffet")','A.blood()','A.wander()','A.item("qi")','A.all()','A.restore()'])doBoth(a,b,step);
  }
  {
    const [a,b]=pair({...normalized,r:0,done:1,intro:0,sect:null,finger:null,bl:0,q:1000});
    for(const step of ['intro()','A.m(0)','A.m(0)','A.m(1)','A.m(0)','play(2)','A.m(1)','A.m(0)','A.m(1)','A.m(0)','play(3)','A.m(2)','A.m(0)','play(4)','A.m(0)','A.m(0)','A.m(0)','A.m(0)','A.m(0)'])doBoth(a,b,step);
  }
  {
    const [a,b]=pair({...normalized,r:1,q:1000,sect:null,done:4,finger:0});
    for(const step of ['A.brk()','A.brk()','A.zone(0)','A.wander()','isle();render()','A.quit()'])doBoth(a,b,step);
  }
});

test('all 17 item icons render in the bag and detail popup without altering inventory or save IDs',()=>{
  const g=game(),ids=Object.keys(require('./item-art-integrity.json'));
  g.run('S.ch={name:"Art test",g:"Female",o:0,root:0,body:0,el:0,look:{p:0,c:0,t:0,e:0,a:0}};S.intro=1;for(const k in ICO){if(k in S.pills)S.pills[k]=3;else S.mats[k]=3};tab="inv";render()');
  assert.deepEqual(JSON.parse(g.run('JSON.stringify(Object.keys(ICO))')),ids);
  assert.equal(g.run('KEY'),'phoenix-ash-v1');
  const before=g.state(),view=g.el('main').innerHTML;
  for(const id of ids){
    assert.ok(view.includes('data-a="item:'+id+'"'),id);
    assert.ok(view.includes('src="assets/items/'+id+'.webp"'),id);
    g.run('A.item('+JSON.stringify(id)+')');
    const detail=g.el('modal').innerHTML;
    assert.ok(detail.includes('class="item-icon item-icon--detail" src="assets/items/'+id+'.webp"'),id);
    assert.match(detail,/You hold 3/);
    g.run('A.m(acts.length-1)');
    assert.deepEqual(g.state(),before,id);
  }
  g.run('save()');
  const again=game(g.store);
  assert.deepEqual(again.state().mats,before.mats);
  assert.deepEqual(again.state().pills,before.pills);
});

test('currency images and all hunt sprites preserve display labels, catalog IDs and state',()=>{
  const g=game(),before=g.state();
  assert.deepEqual(JSON.parse(g.run('JSON.stringify(Object.keys(CURRENCY_ART))')),['jade','flames','seals','crystals']);
  assert.deepEqual(JSON.parse(g.run('JSON.stringify(Object.keys(HUNT_ART))')),JSON.parse(g.run('JSON.stringify([...GAME,...BIG].map(x=>x[0]))')));
  for(const label of ['jade','flames'])assert.match(g.el(label).innerHTML,new RegExp('assets/currencies/'+label+'\\.webp'));
  g.run('S.ch={name:"Art test",g:"Female",o:0,root:0,body:0,el:0};S.intro=1;tab="fate";render()');
  assert.match(g.el('main').innerHTML,/assets\/currencies\/crystals\.webp/);assert.match(g.el('main').innerHTML,/assets\/currencies\/seals\.webp/);
  assert.equal(g.state().j,before.j);assert.equal(g.state().f,before.f);assert.equal(g.state().seals,before.seals);assert.equal(g.state().crystals,before.crystals);
  assert.equal(g.run('save()'),true);const again=game(g.store);assert.equal(again.state().ch.name,'Art test');
});

test('normal-mode actions save synchronously, visibility flushes and pagehide avoids duplicate idle timestamps',()=>{
  const g=game();const click=a=>g.dispatch('click',{target:{closest:()=>({dataset:{a},getBoundingClientRect:()=>({left:0,top:0}),append(){}})},clientX:0,clientY:0});
  g.el('cn').value='Normal Ember';g.el('co').value='0';g.el('cg').value='0';click('m:0');click('m:0');
  assert.equal(JSON.parse(g.store.getItem(KEY)).ch.name,'Normal Ember');click('m:4');assert.equal(JSON.parse(g.store.getItem(KEY)).intro,1);
  g.run('S.q=cost()');click('brk');assert.equal(JSON.parse(g.store.getItem(KEY)).r,1);
  g.run('S.j=1234');g.hidden();assert.equal(JSON.parse(g.store.getItem(KEY)).j,1234);const raw=g.store.getItem(KEY);g.dispatch('pagehide');assert.equal(g.store.getItem(KEY),raw);assert.equal(g.store.getItem(KEY+'-bak'),raw);
  const reloaded=game(g.store);assert.equal(reloaded.state().ch.name,'Normal Ember');assert.equal(reloaded.state().r,1);assert.equal(reloaded.state().j,1234);assert.equal(!!reloaded.state().admin,false);assert.match(g.el('last-saved').textContent,/Saved 0s ago/);
});
test('validated shadow recovers missing or corrupt primary, preserving corrupt raw; invalid shadows block writes',()=>{
  const normal=JSON.stringify(fixture());for(const raw of [null,'{bad json']){const init={[KEY+'-bak']:normal};if(raw!==null)init[KEY]=raw;const store=storage(init),g=game(store);assert.equal(g.state().ch.name,'Legacy Ember');assert.equal(g.run('saveBlocked'),false);assert.equal(store.getItem(KEY),normal);if(raw!==null)assert.equal(store.getItem(KEY+'-before-recovery'),raw);assert.match(g.el('save-status').textContent,/Recovered/)}
  const raw='broken',store=storage({[KEY]:raw,[KEY+'-bak']:'{}'}),g=game(store);assert.equal(g.run('saveBlocked'),true);assert.equal(g.run('save()'),false);assert.equal(store.getItem(KEY),raw);assert.equal(g.run('tab'),'lore');
});
test('shadow quota failure preserves successful primary checkpoint, warns and retries; valid primary wins',()=>{
  const g=game();g.store.fail=KEY+'-bak';g.run('S.j=567');assert.equal(g.run('save()'),true);assert.equal(JSON.parse(g.store.getItem(KEY)).j,567);assert.match(g.el('save-status').textContent,/backup failed/);g.store.fail=null;assert.equal(g.run('flushSave()'),true);assert.equal(g.store.getItem(KEY+'-bak'),g.store.getItem(KEY));g.store.setItem(KEY+'-bak',JSON.stringify(fixture()));assert.equal(game(g.store).state().j,567);
});
test('recovery backup write failure cannot erase corrupt primary',()=>{const store=storage({[KEY]:'broken',[KEY+'-bak']:JSON.stringify(fixture())});store.fail=KEY+'-before-recovery';const g=game(store);assert.equal(g.run('saveBlocked'),true);assert.equal(store.getItem(KEY),'broken')});
test('fractional combat health displays below one rather than zero, lethal hits settle exactly once',()=>{
  const g=game();assert.equal(g.run('combatHp(.6)'),'&lt;1');assert.equal(g.run('combatHp(0)'),'0');assert.equal(g.run('combatHp(-.1)'),'0');
  // At RNG .5, a talon strike deals exactly st().atk without critical damage.
  g.setRandom(.5);g.run('S.ch={name:"Test",g:"Female",o:0,root:0,body:0,el:0};S.intro=1;S.r=0;S.tech=[]');
  g.run('let victoryCount=0;fight("Test Foe",Math.log((st().atk+.6)/90)/Math.log(1.2),()=>{victoryCount++;modal("Victory", "Won")});acts[0][1]()');
  assert.match(g.el('modal').innerHTML,/Foe &lt;1\//);assert.equal(g.run('victoryCount'),0);
  g.run('const stale=acts[0][1];stale();stale()');assert.equal(g.run('victoryCount'),1);assert.equal(g.state().n.wins,1);assert.match(g.el('modal').innerHTML,/Victory/);
});
test('story readiness remains accessible only from Story, while Cultivate retains bloodline badge',()=>{
 const s=fixture();s.r=1;s.done=1;s.intro=1;const g=game(storage({[KEY]:JSON.stringify(s)}));assert.equal(g.run('ready_ch()'),2);assert.doesNotMatch(g.run('viewCult()'),/A chapter is waiting|Watch now/);assert.match(g.run('viewStory()'),/Chapter 2/);assert.deepEqual(JSON.parse(g.run('JSON.stringify(NEWS.cult())')),['bl2']);assert.ok(JSON.parse(g.run('JSON.stringify(NEWS.story())')).includes('c2'));
});

test('turn-based hunting and realm-gated Roc are in Activities only; minigame remains separate',()=>{
  const s=fixture();s.r=0;s.done=1;
  const g=game(storage({[KEY]:JSON.stringify(s)}));
  for(const realm of [0,21,22,32]){
    g.run('S.r='+realm);
    const stats=g.run('V.stats()'),activity=g.run('V.act()');
    assert.doesNotMatch(stats,/data-a="(?:hunt|roc)"/);
    assert.equal((activity.match(/data-a="hunt"/g)||[]).length,1);
    assert.equal((activity.match(/data-a="roc"/g)||[]).length,realm>=22?1:0);
    assert.match(activity,/data-a="mini:hunt" disabled/);
  }
  g.run('S.done=3;S.cd={};');
  assert.match(g.run('V.act()'),/data-a="mini:hunt" >Hunting/);
  assert.match(g.run('HINT.win'),/Activities/);
  g.run('A.hunt()');assert.match(g.el('modal').innerHTML,/Wild Spirit Beast/);
});

test('pet artwork uses existing IDs and does not change saves, discovery or actions',()=>{
  const s=fixture(),g=game(storage({[KEY]:JSON.stringify(s)}));
  const ids=Object.keys(require('./pet-art-integrity.json'));
  assert.deepEqual(JSON.parse(g.run('JSON.stringify(Object.keys(PET))')),ids);
  assert.deepEqual(JSON.parse(g.run('JSON.stringify(Object.keys(PET_ART))')),ids);
  assert.match(g.run('V.pet()'),/assets\/pets\/fox\.webp/);
  assert.doesNotMatch(g.run('V.pet()'),/assets\/pets\/parrot\.webp/);
  g.run('for(const k in PET)S.pets[k]={l:2,e:1}');
  const before=g.state(),view=g.run('V.pet()');
  for(const id of ids){assert.ok(view.includes('assets/pets/'+id+'.webp'));assert.ok(view.includes('data-a="equip:'+id+'"'));assert.ok(view.includes('data-a="feed:'+id+'"'));assert.ok(view.includes('data-a="evo:'+id+'"'))}
  assert.deepEqual(g.state(),before);
  g.run('delete S.pets.parrot;addPet("parrot")');
  assert.match(g.el('modal').innerHTML,/pet-icon--detail.*assets\/pets\/parrot\.webp/);
  assert.deepEqual(g.state().pets.parrot,{l:1,e:0});
  assert.equal(g.run('save()'),true);
  assert.deepEqual(game(g.store).state().pets,g.state().pets);
});

test('cinematic chapter art uses actual route nodes, preserves story text and state',()=>{
 const s=fixture();s.done=4;const g=game(storage({[KEY]:JSON.stringify(s)}));
 const ids=Object.keys(require('./story-art-integrity.json'));
 const before=g.state(),view=g.run('V.story()');
 for(const id of ids)assert.ok(view.includes('assets/story/'+id+'.webp'),id);
 assert.deepEqual(g.state(),before);
 for(const [command,id] of [['intro()','ch01_breakfast'],['play(2)','ch02_chase'],['play(3)','ch03_fall']]){
   g.run(command);assert.ok(g.el('modal').innerHTML.includes('assets/story/'+id+'.webp'),id);
 }
 g.run('play(4)');assert.doesNotMatch(g.el('modal').innerHTML,/assets\/story\/ch04/);
 for(const [choice,id,finishChoice] of [[0,'ch04_marsh',0],[1,'ch04_forest',1]]){
   g.run('play(4);A.m('+choice+')');assert.ok(g.el('modal').innerHTML.includes('assets/story/'+id+'.webp'));
   g.run('A.m(0)');assert.ok(g.el('modal').innerHTML.includes('assets/story/'+id+'.webp'));
   g.run('A.m('+finishChoice+');A.m(0);A.m(0)');assert.ok(g.el('modal').innerHTML.includes('assets/story/'+id+'.webp'));
   assert.match(g.el('modal').innerHTML,/Chapter complete/);
 }
 assert.equal(g.state().done,4);
 assert.equal(g.state().seals,before.seals);
 assert.equal(g.state().crystals,before.crystals);
 assert.deepEqual(Object.keys(g.state()).sort(),Object.keys(before).sort());
});
