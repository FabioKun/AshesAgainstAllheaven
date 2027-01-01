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
const fixture=()=>{const g=game();const s=JSON.parse(g.run("JSON.stringify(fresh())"));return {...s,ch:{name:'Legacy Ember',g:'Female',o:2,root:1,body:0,el:0,look:{p:1,c:1,t:2,e:0,a:0}},intro:1,done:7,r:13,bl:2,j:4000,q:100,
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
  const initial={...fixture(),passives:[]},tmp=game();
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
test('Current game matches P0 across stable IDs, screens, formulas and gameplay actions (except approved art, chapter notifications and combat card relocation, pet art, story illustrations and the new Arts system)',{skip:!p0Main},()=>{
  // Compare the unchanged game with optional combat bonuses inactive.
  const base=JSON.parse(game().run('JSON.stringify(normalizeSkills('+JSON.stringify({...fixture(),skillsVersion:null,passives:[]})+'))'));
  const normalized=SaveStore.normalize(base,game().run('fresh()'),game().run('saveCatalog()'));
  const pair=(state=normalized)=>[
    game(storage({[KEY]:JSON.stringify(state)}),p0Main),
    game(storage({[KEY]:JSON.stringify(state)}))
  ];
  const observe=g=>({state:g.state(),modal:g.el('modal').innerHTML,modalDisplay:g.el('modal').style.display,main:g.el('main').innerHTML,
    art:g.el('art').innerHTML,nav:g.el('nav').innerHTML,fan:g.el('fan').innerHTML,primary:g.store.getItem(KEY)});
  // Normalize only the approved item-image tags back to P0's exact emoji.
  const baselineIcons=JSON.parse(game(storage(),p0Main).run('JSON.stringify(ICO)'));
  const slotIcons=JSON.parse(game(storage(),p0Main).run('JSON.stringify(GEAR.map(t=>SLOT[t.slot][3]))'));
  const oldTiles=JSON.parse(game(storage(),p0Main).run('JSON.stringify(IC)'));
  const normalizeArt=html=>html.replace(/<img class="island-sprite" src="assets\/island\/tiles\/tile_0(\d)\.webp" [^>]+>/g,(_,k)=>oldTiles[k]).replace(/<img class="gear-icon gear-icon--tile" src="assets\/equipment\/gear_(\d\d)\.webp" alt="" draggable="false">/g,(_,id)=>slotIcons[Number(id)]).replace(/<img class="item-icon(?: item-icon--detail)?" src="assets\/items\/(\w+)\.webp" alt="" draggable="false">/g,(tag,id)=>{
    assert.ok(Object.hasOwn(baselineIcons,id),id);return baselineIcons[id];
  }).replace(/<img class="currency-icon" src="assets\/currencies\/(jade|flames|seals|crystals)\.webp" alt="" draggable="false">/g,'').replace(/<img class="pet-icon(?: pet-icon--detail)?" src="assets\/pets\/(?:parrot|mastiff|crane|fox|dragon|tortoise|hatch)\.webp" alt="" draggable="false">/g,'');
  function same(a,b,step){const next=observe(b),prev=observe(a);next.modal=normalizeArt(next.modal);next.main=normalizeArt(next.main);
    // Compare exact narrative, choices, rewards and state after removing only approved artwork.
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
    if(a.run('tab')==='isle'){
      // Compare all original movement targets. Board presentation has its own tests.
      const actions=html=>html.match(/data-a="(?:step:\d+|quit)"/g);
      assert.deepEqual(actions(next.main),actions(prev.main));
      next.main=prev.main=undefined;
    }
    assert.deepEqual(next,prev,step)}
  function doBoth(a,b,step){a.run(step);b.run(step);same(a,b,step)}
  for(const realm of [0,6,13,22,32]){
    const [a,b]=pair({...normalized,r:realm,bl:Math.min(4,Math.floor(realm/6)),done:10,age:40,sect:2,contrib:401,
      finger:1,thirteen:1,sky:2,mates:{0:3,2:3},ql:{gu:3},fav:'gu',pills:{qi:3,ward:5,treat:3},
      mats:{core:10,branch:20,grass:30,koi:20},aff:{gu:30,wang:20,fat:10,xu:30,s20:15,s21:20}});
    same(a,b,'boot realm '+realm);
    const catalog='JSON.stringify({actions:Object.keys(A).filter(k=>!["passive","imprint","evolve","artFocus","artFilter"].includes(k)),views:Object.keys(V),mini:Object.keys(MINI),NAMES,TRIB,BL,MAT,ACT,PILL,PET,GF,TAL,NPC,STORY,ROOT,BODY,EL,ORIGIN,RELIC,SECRET,SECT,PLUME,ACC,LOOK,NEED,TECH,FEAT,TIER,BOOK,TALE,EVENTS,SETS,GEAR,SLOT,GRADE,RAR,SUB,FINGER,LINE,MATE,REQ,UNLOCK,ICO:Object.keys(ICO),IMG,PIC,SCENE})';
    assert.equal(b.run(catalog),a.run(catalog),'catalog indices and text '+realm);
    const formulas='JSON.stringify({bonus:["qi","jade","ward","speed","atk","crit","yield","life","poison"].map(bonus),rate:rate(),cost:cost(),ward:ward(),jmul:jmul(),st:st(),slots:slots(),dur:dur("hunt"),art:bird(dl(),S.bl,S.r)})';
    assert.equal(b.run(formulas),a.run(formulas),'formulas and art '+realm);
    for(const tab of ['cult','act','npc','pet','lore','fate','info','stats','inv','feats','story','gear','people','isle','board'])doBoth(a,b,'tab='+JSON.stringify(tab)+';render()');
    for(const step of ['A.med()','A.ref("qi")','A.useqi()','cycle("hunt",true)','cycle("fish",true)','A.p1()','A.gift("gu")','A.learn("buffet")','A.blood()','A.wander()','A.item("qi")','A.all()','A.restore()'])doBoth(a,b,step);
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
 const before=g.state(),view=g.run('V.story()');
 assert.doesNotMatch(view,/assets\/story\/|story-cinema|story-previews/);
 assert.match(view,/Chapter 1: Breakfast/);assert.match(view,/Chapter 4: Marsh or Forest/);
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

test('legacy ownership migrates once, with no replay of rewards or empty passive slots',()=>{
  const s=fixture();
  for(const key of ['skillsVersion','learned','skillXp','skillEvo','imprint','passives'])delete s[key];
  s.tech=['dive','buffet','art1','mend','chirp'];s.got2={1:1,9:1};s.r=1;s.bl=1;
  const g=game(storage({[KEY]:JSON.stringify(s)}));
  assert.deepEqual(g.state().tech,s.tech.slice(0,3));
  assert.equal(g.state().imprint.art9,40);
  assert.equal(g.state().learned.chirp,'Legacy');
  assert.equal(g.state().passives.length,2);
  assert.equal(g.state().seals,s.seals);
  assert.equal(g.run('fresh().skillsVersion'),undefined);
  g.run('S.got2[15]=1;S.passives=[];save()');
  const next=game(g.store);
  assert.deepEqual(next.state().passives,[]);
  assert.equal(next.state().learned.art15,undefined);
  assert.deepEqual(next.state().tech,g.state().tech);
});
test('purchases persist, no refunds or repeated fees, rebirth enforces slots',()=>{
  const g=game();
  g.run('S.j=500;A.learn("buffet");A.unlearn("buffet")');
  assert.equal(g.state().j,0);
  g.run('A.learn("buffet");A.learn("art31");S.r=22');
  assert.deepEqual(g.state().tech,['buffet']);
  assert.equal(g.run('slots()'),4);
  g.run('S.r=28;for(const k of ["mend","dive","chirp","shroud"])learnSkill(k,"Imprint");S.skillXp.mend=90;A.nirv();A.m(0)');
  assert.deepEqual(g.state().tech,['buffet','mend','dive']);
  assert.equal(g.state().learned.shroud,'Imprint');
  assert.equal(g.state().skillXp.mend,90);
  assert.match(g.run('viewTech()'),/Rank 3/);
});
test('hunter commits once, with real species, catalysts and realm gates',()=>{
  const g=game();
  g.run('const h=huntImprints();h.kill("storm_dragon",true);h.kill("bird",false)');
  assert.deepEqual(g.state().imprint,{});
  g.run('h.finish();h.finish();S.mats={core:10,rcore:2,hcore:1};S.q=cost();A.use("rcore")');
  assert.equal(g.state().imprint.dive,20);
  assert.equal(g.state().imprint.buffet,4);
  assert.equal(g.state().mats.rcore,1);
  g.run('S.q=0;A.use("rcore");S.q=0;A.use("hcore");for(let i=0;i<10;i++)A.imprint("buffet,core");A.imprint("dive,core")');
  assert.equal(g.state().imprint.shroud,20);
  assert.equal(g.state().imprint.dive,45);
  assert.equal(g.state().mats.core,3);
  assert.equal(g.state().learned.buffet,'Imprint');
  g.run('addImprint("art9",40);refreshSkills()');
  assert.equal(g.state().learned.art9,undefined);
  g.run('S.got2={9:1,13:1};refreshSkills()');
  assert.equal(g.state().learned.art9,'Imprint');
  assert.equal(g.state().learned.art13,undefined);
  g.run('S.bl=1;refreshSkills()');
  assert.equal(g.state().learned.art13,'Bloodline');
});
test('Wild Hunt canvas kills count only on finishing a round',()=>{
  const g=game();g.setRandom(.1);
  g.run('let frame;tick_=(ms,f)=>frame=f;$("cv").getBoundingClientRect=()=>({left:0,top:0,width:300,height:260});MINI.hunt();const hit=()=>$("cv").onpointerdown({clientX:0,clientY:69});hit();hit()');
  assert.equal(g.state().imprint.buffet,undefined);
  g.run('for(let i=0;i<10;i++){hit();for(let j=0;j<31;j++)frame()}');
  assert.equal(g.state().imprint.art9,40);
  assert.equal(g.state().learned.buffet,'Imprint');
});
test('mastery limits, cooldown weighting, level floor and victory only',()=>{
  const g=game();
  g.run(`S.r=10;learnSkill('buffet','Jade');learnSkill('mend','Jade');
    function train(level,won,island=false){
      const b=skillEncounter(level,island);
      for(let i=0;i<8;i++){
        for(const k of ['buffet','mend']){const c=b.cast(k,TECH[k]);c.credit(2);c.credit(2)}
        for(let j=0;j<4;j++)b.cast();
      }
      b.finish(won);b.finish(true);
    }
    train(6,true);train(7,false)`);
  assert.equal(g.state().skillXp.buffet,0);
  g.run('train(7,true)');
  assert.deepEqual(g.state().skillXp,{buffet:10,mend:8});
  g.run('train(0,true,true)');
  assert.equal(g.state().skillXp.buffet,25);
  g.run('S.skillXp.mend=450;S.skillEvo.mend=1');
  assert.equal(g.run('skillEncounter(10).cast("mend",TECH.mend).heal.toFixed(3)'),'0.660');
  assert.equal(g.run('skillEncounter(0,true).cast("mend",TECH.mend).heal.toFixed(3)'),'0.396');
});
test('normal combat Recover waits three turns, real cast earns XP on victory',()=>{
  const g=game();g.setRandom(.5);
  g.run('learnSkill("buffet","Jade");fight("Target",0,()=>{});acts[3][1]();acts[3][1]()');
  assert.equal(g.run('FS.turns'),1);
  g.run('acts[2][1]();acts[1][1]();acts[0][1]()');
  assert.match(g.el('modal').innerHTML,/Recover \(\+25%\)/);
  g.run('for(let i=0;i<5&&!S.n.wins;i++)acts[0][1]()');
  assert.equal(g.state().skillXp.buffet,2);
});
test('island casts award perfect XP, dragon enrage and weaken each apply once',()=>{
  const g=game();g.setRandom(.5);
  g.run('learnSkill("dive","Jade");meter=(title,body,label,speed,cb)=>cb(2);let victories=0;brawl("Foe","",false,()=>victories++);acts[2][1]()');
  assert.equal(g.run('victories'),1);
  assert.equal(g.state().skillXp.dive,7.5);
  g.run('const b=skillEncounter(0,true);b.cast("chirp",TECH.chirp);b.enrage();b.cast("art18",TECH.art18)');
  assert.equal(g.run('b.enrage()'),false);
  assert.equal(g.run('b.enemyPower()'),1.35*.75);
  assert.equal(g.run('b.cast("screech",TECH.screech).stun'),true);
  assert.equal(g.run('b.cast("art15",TECH.art15).stun'),false);
  assert.equal(g.run('b.cast();b.cast();b.cast("art30",TECH.art30).stun'),true);
});
test('only the selected mastered technique evolves per qualifying event',()=>{
  const g=game();
  g.run('S.r=25;S.got2={25:1};learnSkill("buffet","Jade");learnSkill("mend","Jade");S.skillXp={buffet:450,mend:450};A.evolve("buffet");A.evolve("mend");refreshSkills()');
  assert.deepEqual(g.state().skillEvo,{});
  assert.equal(g.state().learned.art25,undefined);
  g.run('isle();claimIslandTile(2)');
  assert.deepEqual(g.state().skillEvo,{mend:1});
  assert.equal(g.state().learned.art25,'Tempering');
  assert.equal(g.state().evolveNext,undefined);
  g.run('S.r=2;S.q=cost();A.evolve("buffet");tribulation=(r,cb)=>cb(0);attemptBreakthrough()');
  assert.equal(g.state().skillEvo.buffet,undefined);
  g.run('S.q=cost();tribulation=(r,cb)=>cb(100);attemptBreakthrough()');
  assert.equal(g.state().skillEvo.buffet,1);
});
test('bloodline passives cap at two and lethal protection resets per fight',()=>{
  const g=game();
  g.run('A.passive(PASSIVE[4][0]);S.bl=4;A.passive(PASSIVE[4][0]);A.passive(PASSIVE[3][0])');
  assert.deepEqual(g.state().passives,['pas_bl0_ember','pas_bl4_primordial']);
  assert.equal(g.run('const battle=skillEncounter(0);battle.survive(-1,100)'),15);
  assert.equal(g.run('battle.survive(0,100)'),0);
  assert.equal(g.run('skillEncounter(0,true).survive(0,100)'),15);
});
test('legacy saves with unused slots retain the exact loadout after reloading',()=>{
  const s=fixture();
  assert.equal(s.skillsVersion,undefined);
  const g=game(storage({[KEY]:JSON.stringify(s)}));
  assert.deepEqual(g.state().tech,['buffet']);
  assert.equal(g.state().learned.art3,'Legacy');
  g.run('save()');
  assert.deepEqual(game(g.store).state().tech,['buffet']);
});
test('pet treats and Imprint feeding have separate actions',()=>{
  const g=game();
  g.run('S.pets.fox={l:1,e:0};S.pills.treat=1;A.feed("fox");learnSkill("shroud","Jade");S.skillXp.shroud=450;A.evolve("shroud")');
  assert.equal(g.state().pets.fox.l,2);
  assert.equal(g.state().evolveNext,undefined);
});

test('all equipment indices map to supplied icons regardless of rarity, level or instance ID',()=>{
  const g=game(),manifest=require('./equipment-art-integrity.json');
  assert.equal(g.run('GEAR.length'),50);
  assert.equal(Object.keys(manifest).length,50);
  g.run('S.gear=GEAR.map((t,i)=>({i,id:"piece"+(50-i),r:i%4,lv:i%16,subs:[]}));S.eq={0:"piece50",5:"piece1"};S.seen={0:1,49:1}');
  const before=g.state(),view=g.run('viewGear()');
  assert.equal(view.match(/gear-icon--tile/g).length,50);
  for(let i=0;i<50;i++){
    const id=String(i).padStart(2,'0'),src='assets/equipment/gear_'+id+'.webp',meta=manifest[id];
    assert.equal(g.run('GEAR['+i+'].name'),meta.name);
    const bytes=fs.readFileSync(path.join(root,src));
    assert.equal(bytes.length,meta.bytes);
    assert.equal(require('node:crypto').createHash('sha256').update(bytes).digest('hex'),meta.sha256);
    assert.equal(bytes.toString('ascii',12,16),'VP8L');
    const bits=bytes.readUInt32LE(21);
    assert.deepEqual([(bits&16383)+1,((bits>>>14)&16383)+1,(bits>>>28)&1],[256,256,1]);
    assert.ok(view.includes('src="'+src+'"'));
    for(let r=0;r<4;r++){
      const html=g.run('tile({...S.gear['+i+'],r:'+r+'})');
      assert.ok(html.includes('src="'+src+'"'));
      assert.ok(html.includes(g.run('RAR['+r+'][0]')));
    }
    g.run('A.gitem(S.gear['+i+'].id)');
    assert.ok(g.el('modal').innerHTML.includes('src="'+src+'"'));
  }
  g.run('A.codex()');
  assert.deepEqual(g.el('modal').innerHTML.match(/gear_\d\d\.webp/g),['gear_00.webp','gear_49.webp']);
  assert.deepEqual(g.state(),before);
  assert.equal(g.run('save()'),true);
  const loaded=game(g.store).state();
  assert.deepEqual(loaded.gear,before.gear);
  assert.deepEqual(loaded.eq,before.eq);
});

test('Sealed Island sprites retain all tile IDs, claimed spaces and phoenix position',()=>{
  const g=game(),hashes=require('./island-art-integrity.json');
  g.run('const map=isle();map.t=Array.from({length:54},(_,i)=>i%10);map.c={11:1,50:1}');
  const before=g.state(),html=g.run('viewIsle()');
  assert.equal((html.match(/class="island-sprite"/g)||[]).length,52);
  for(let i=0;i<10;i++){
    const src='assets/island/tiles/tile_0'+i+'.webp';
    const raw=fs.readFileSync(path.join(root,src));
    assert.equal(require('node:crypto').createHash('sha256').update(raw).digest('hex'),hashes[i]);
    assert.ok(html.split('data-a="step:'+i+'"')[1].split('</button>')[0].includes(src));
  }
  assert.match(html,/data-a="step:11"[^>]*><\/button>/);
  assert.match(html,/data-a="step:50"[^>]*><svg/);
  assert.deepEqual(g.state(),before);
});

test('empty paths award nothing and entrance restores the run without clearing discoveries',()=>{
  const g=game();
  g.run('tab="isle";const area=isle();area.keys=2;area.hp=.4;area.t[44]=0;area.t[2]=6');
  const before=g.state();
  g.run('A.step(44)');
  const after=g.state();
  assert.equal(after.isl.moves,11);
  assert.equal(after.isl.pos,44);
  for(const key of ['j','mats','seals','crystals','gear','pills'])assert.deepEqual(after[key],before[key]);
  assert.match(g.run('viewIsle()'),/Boss · Island Dragon/);
  g.run('A.quit()');
  assert.match(g.el('modal').innerHTML,/Back at the entrance/);
  const a=g.state().isl;
  assert.deepEqual([a.pos,a.hp,a.moves,a.keys,a.c[44]],[50,1,12,2,1]);
  g.run('A.step(44)');
  assert.equal(g.state().isl.moves,12);
});

test('full Qi spends a graded core only if a matching imprint can advance',()=>{
 const g=game();
 g.run('S.q=cost();S.mats.hcore=2;A.use("hcore")');
 assert.equal(g.state().imprint.dive,25);
 assert.equal(g.run('S.q===cost()'),true);
 g.run('for(const k of Object.keys(IMPRINT))addImprint(k,100);A.use("hcore")');
 assert.equal(g.state().mats.hcore,1);
});
test('quitting Wild Hunt after a super kill cannot restart the round',()=>{
 const g=game();g.setRandom(0);
 g.run('S.done=3;let starts=0;tick_=()=>starts++;$("cv").getBoundingClientRect=()=>({left:0,top:0,width:300,height:260});A.mini("hunt");for(let i=0;i<4;i++)$("cv").onpointerdown({clientX:0,clientY:60});A.m(0);A.mini("hunt")');
 assert.equal(g.run('starts'),1);
 assert.equal(g.state().seals,20);
 assert.equal(JSON.parse(g.store.getItem(KEY)).cd.g_hunt,now+60000);
 assert.deepEqual(g.state().imprint,{});
});
test('Arts filters, focus and details stay out of save state',()=>{
 const g=game();g.run('S.j=500');const before=g.state();
 assert.match(g.run('A.artFilter("Available");A.artFocus("buffet");viewTech()'),/learn:buffet/);
 assert.doesNotMatch(g.run('A.artFilter("Locked");viewTech()'),/artFocus:buffet/);
 assert.deepEqual(g.state(),before);
});

test('P7 covers the live catalog and shares the innate flame across combat modes',()=>{
 const g=game(),hashes=require('./skill-art-integrity.json');
 const ids=JSON.parse(g.run("JSON.stringify([...Object.keys(TECH),...PASSIVE.map(p=>p[0]),'true_phoenix_flame'])"));
 assert.equal(ids.length,37);
 assert.deepEqual(Object.keys(hashes).sort(),[...ids].sort());
 g.run('learnSkill("buffet","Jade");isle()');
 const before=g.state(),view=g.run('viewTech()');
 for(const id of ids){
   const file='assets/skills/'+id+'.webp';
   assert.ok(view.includes(file),id);
   assert.equal(require('node:crypto').createHash('sha256').update(fs.readFileSync(path.join(root,file))).digest('hex'),hashes[id]);
 }
 assert.deepEqual(g.state(),before);
 assert.match(view,/class="art-slots"[^>]*><button[^>]*><img [^>]*buffet.webp/);
 for(const run of ['fight("Foe",0,()=>{})','brawl("Foe","",false,()=>{})']){
   g.run(run);
   const html=g.el('modal').innerHTML;
   assert.equal(html.match(/true_phoenix_flame\.webp/g).length,1);
   assert.match(html,/buffet\.webp/);
   assert.doesNotMatch(html,/skills\/(talon|rest|preen)\.webp/);
 }
 assert.deepEqual(g.state(),before);
});
