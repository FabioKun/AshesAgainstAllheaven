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
  const math=Object.create(Math);let seed=1234567;math.random=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
  const c=vm.createContext({document:doc,localStorage:store,Date:FakeDate,Math:math,
    setInterval:()=>1,clearInterval(){},setTimeout:()=>1,requestAnimationFrame:()=>1,
    addEventListener:(k,fn)=>listeners[k]=fn,atob,btoa,performance:{now:()=>0}});
  if(!old)vm.runInContext(codec,c);
  for(const script of Array.isArray(source)?source:[source])vm.runInContext(script,c);
  return {run:code=>vm.runInContext(code,c),el,store,state:()=>JSON.parse(vm.runInContext('JSON.stringify(S)',c))};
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
test('Current game matches P0 across stable IDs, screens, formulas and gameplay actions (except approved bag artwork)',{skip:!p0Main},()=>{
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
  }).replace(/<img class="currency-icon" src="assets\/currencies\/(jade|flames|seals|crystals)\.webp" alt="" draggable="false">/g,'');
  function same(a,b,step){const next=observe(b);next.modal=normalizeArt(next.modal);next.main=normalizeArt(next.main);assert.deepEqual(next,observe(a),step)}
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
