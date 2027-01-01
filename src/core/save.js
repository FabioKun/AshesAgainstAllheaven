/* Backward-compatible save codec. The game still owns its state and catalogs. */
const SaveStore = (() => {
  const record = value => value !== null && typeof value === 'object' && !Array.isArray(value);
  const own = (o,k) => Object.prototype.hasOwnProperty.call(o,k);
  const fail = field => { throw new Error('Invalid save field: ' + field); };
  const finite = value => typeof value === 'number' && Number.isFinite(value);
  const integer = (value,min,max) => Number.isInteger(value) && value >= min && value <= max;
  const assert = (ok,field) => { if (!ok) fail(field); };
  const clone = value => JSON.parse(JSON.stringify(value));
  const mapOf = (value,check,field) => {
    assert(record(value),field);
    for (const [k,v] of Object.entries(value)) assert(check(v,k),field+'.'+k);
  };
  function normalize(input, defaults, catalog = {}) {
    assert(record(input) && own(input,'r'),'root');
    const data = clone(input), state = {...clone(defaults),...data};
    for (const [key,value] of Object.entries(defaults)) {
      if (!own(data,key)) continue;
      if (Array.isArray(value)) assert(Array.isArray(data[key]),key);
      else if (record(value)) assert(record(data[key]),key);
      else if (typeof value === 'number' && key !== 'fq' && key !== 'won')
        assert(finite(data[key]),key);
    }
    assert(integer(state.r,0,(catalog.realms ?? 33)-1),'r');
    assert(integer(state.bl,0,(catalog.bloodlines ?? 5)-1),'bl');
    assert(integer(state.story,0,(catalog.story ?? 7)-1),'story');
    assert(state.fm > 0,'fm');
    assert(state.fq === 0 || state.fq === '' || typeof state.fq === 'string','fq');
    assert(state.won === 0 || state.won === 1 || typeof state.won === 'boolean','won');
    state.pills = {...defaults.pills,...state.pills};
    for (const key of ['mats','pills','prog','n','tal','cd','aff','quest','relics'])
      mapOf(state[key],finite,key);
    mapOf(state.claimed,v => finite(v) || typeof v === 'boolean','claimed');
    const known = (list,k) => !list || own(list,k);
    mapOf(state.pets,(v,k) => known(catalog.pets,k) && record(v) && finite(v.l) && finite(v.e),'pets');
    assert(state.on.every(k=>typeof k==='string' && own(state.pets,k) && known(catalog.pets,k)),'on');
    mapOf(state.work,(v,k)=>typeof v==='string' && known(catalog.activities,k) && (v==='me'||own(state.pets,v)),'work');
    assert(state.tech.every(k=>typeof k==='string' && known(catalog.tech,k)),'tech');
    for (const k of Object.keys(state.relics)) assert(known(catalog.relics,k),'relics.'+k);
    for (const k of Object.keys(state.gf)) assert(known(catalog.goldenFingers,k),'gf.'+k);
    for (const k of Object.keys(state.found)) assert(known(catalog.secrets,k),'found.'+k);
    if (state.ch != null) {
      const c = state.ch;
      assert(record(c) && typeof c.name==='string','ch');
      for (const [key,limit] of Object.entries(catalog.characterIndices || {}))
        assert(integer(c[key],0,limit-1),'ch.'+key);
      if (!own(c,'els') && own(c,'el')) c.els = [c.el];
      if (own(c,'els')) assert(Array.isArray(c.els) && c.els.length>0 && c.els.every(e=>integer(e,0,(catalog.characterIndices?.el ?? 5)-1)),'ch.els');
      if (c.look != null) {
        assert(record(c.look),'ch.look');
        for (const [k,n] of Object.entries(catalog.look || {}))
          if (own(c.look,k)) assert(integer(c.look[k],0,n-1),'ch.look.'+k);
      }
    }
    if (state.gear != null) {
      assert(Array.isArray(state.gear),'gear');
      for (const x of state.gear) {
        assert(record(x) && typeof x.id==='string' && integer(x.i,0,(catalog.gear ?? 50)-1) &&
          integer(x.r,0,(catalog.rarities ?? 4)-1) && finite(x.lv) &&
          Array.isArray(x.subs) && x.subs.every(s=>Array.isArray(s)&&typeof s[0]==='string'&&finite(s[1])),'gear item');
      }
    }
    if (state.eq != null) {
      mapOf(state.eq,v=>typeof v==='string' && (state.gear||[]).some(x=>x.id===v),'eq');
    }
    if (state.sect != null) assert(integer(state.sect,0,(catalog.sects ?? 5)-1),'sect');
    if (state.viewed != null) mapOf(state.viewed,Array.isArray,'viewed');
    for (const k of ['got2','ql','req','mates','stared','seen','seen2','seenEv'])
      if (state[k] != null) assert(record(state[k]),k);
    if (state.posts != null) assert(Array.isArray(state.posts)&&state.posts.every(x=>record(x)&&typeof x.t==='string'&&known(catalog.missions,x.t)&&finite(x.until)),'posts');
    if (state.req != null) mapOf(state.req,v=>record(v)&&['bring','fight','work','play'].includes(v.t)&&finite(v.n)&&finite(v.until),'req');
    if (state.finger != null) assert(integer(state.finger,0,(catalog.fingers ?? 5)-1),'finger');
    if (state.done != null) assert(integer(state.done,0,10),'done');
    if (state.isl != null) {
      const i=state.isl;
      assert(record(i)&&Array.isArray(i.t)&&i.t.length===54&&i.t.every(k=>integer(k,0,9))&&record(i.c)&&integer(i.pos,0,53)&&finite(i.moves)&&finite(i.hp)&&finite(i.keys)&&finite(i.n),'isl');
    }
    // Preserve the inactive historical S.isle field; mapping its tile IDs is not established.
    const c=state.claimed, tier=c.top?8:c.nascent?4:c.found?2:c.first?1:0;
    if (c.realm==null && tier) c.realm=tier;
    return state;
  }
  const parse = (raw,defaults,catalog) => normalize(JSON.parse(raw),defaults,catalog);
  const encode = state => btoa(encodeURIComponent(JSON.stringify(state)));
  const decode = (encoded,defaults,catalog) => parse(decodeURIComponent(atob(encoded.trim())),defaults,catalog);
  function backup(storage,key,backupKey) {
    const raw=storage.getItem(key);
    if (raw!==null) storage.setItem(backupKey,raw);
    return raw;
  }
  // The primary remains authoritative; the shadow mirrors a completed checkpoint.
  // Read/validation failure is distinct from a migration/backup write failure.
  function load(storage,key,defaults,catalog,validate=()=>{}) {
    const raw=storage.getItem(key);
    const read=source=>{const input=JSON.parse(source),state=normalize(input,defaults,catalog);validate(state);return {input,state}};
    let decoded;
    if(raw!==null){try{decoded=read(raw)}catch(e){/* try validated shadow below */}}
    if(!decoded){
      const shadow=storage.getItem(key+'-bak');
      if(shadow===null){if(raw===null)return {state:defaults,existed:false,migrated:false};throw Error('Invalid primary save');}
      decoded=read(shadow);
      // Do not discard corrupt primary bytes or silently replace a failed migration.
      if(raw!==null)storage.setItem(key+'-before-recovery',raw);
      storage.setItem(key,shadow);
      return {state:decoded.state,existed:true,migrated:false,recovered:true};
    }
    const {input,state}=decoded,migrated=JSON.stringify(input)!==JSON.stringify(state);
    if(migrated && storage.getItem(key+'-pre-migration')!==raw)storage.setItem(key+'-pre-migration',raw);
    return {state,existed:true,migrated};
  }
  function write(storage,key,state,now=Date.now()) {
    const raw=JSON.stringify({...state,t:now});
    storage.setItem(key,raw);
    state.t=now;
    try{storage.setItem(key+'-bak',raw);return true}catch(e){return false}
  }
  function replace(storage,key,state,suffix,now=Date.now()) {
    backup(storage,key,key+suffix);
    return write(storage,key,state,now);
  }
  return {normalize,parse,encode,decode,backup,load,write,replace};
})();
if (typeof module !== 'undefined' && module.exports) module.exports=SaveStore;
