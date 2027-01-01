const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const SaveStore=require('../src/core/save.js');
const root=path.join(__dirname,'..');
const main=fs.readFileSync(path.join(root,'src/main.js'),'utf8');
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
  vm.runInContext(source,c);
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
