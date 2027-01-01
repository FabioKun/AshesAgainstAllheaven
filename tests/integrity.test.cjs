const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
const baseline=require('./baseline-integrity.json');
const root=path.join(__dirname,'..');
const read=f=>fs.readFileSync(path.join(root,f));
const sha=data=>crypto.createHash('sha256').update(data).digest('hex');
const html=read('index.html').toString('utf8');
const scripts=[...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m=>m[1]);
const js=scripts.map(f=>read(f).toString('utf8')).join('\n');
test('owner story, Book and ending/encounter sections are unchanged',()=>{
  const text=read('src/story/content.js').toString('utf8');
  const engine=read('src/story/engine.js').toString('utf8');
  const block=(s,start)=>{const a=s.indexOf(start);assert.ok(a>=0,start);const b=s.indexOf('\n\n',a);assert.ok(b>a,start);return s.slice(a,b)};
  // Match the exact original protected blocks, normalizing only moved declaration names.
  // The old final +sky bonus wrapper is covered by the P0 formula-parity test.
  const parts={
    early_chapters:text.match(new RegExp(baseline.story.early_chapters.pattern))[0],
    book:block(text,'const BOOK=')+'\n',
    ending:"// The ending: storm, then duel, then choice. It happens once per sky.\n"+
      "const bon4=bonus;bonus=k=>bon4(k)+(['qi','jade','atk'].includes(k)?.25*(S.sky||0):0);\n"+
      block(engine,'const actionDefy=').replace('const actionDefy=','A.defy=')+'\n'+
      block(engine,'function finish_run()')+'\n'+
      block(engine,'const actionSky=').replace('const actionSky=','A.sky=')+'\n',
    encounters:"// Encounters are rare, happen once each, and follow from a chapter you have finished\n"+
      block(text,'const EVENTS=')+'\n'+
      block(engine,'function encounter()').replace('function encounter()','encounter=function()')+';\n'
  };
  for(const [name,entry] of Object.entries(baseline.story))assert.equal(sha(parts[name]),entry.sha256,name);
});
test('all 38 extracted WebP files match exact baseline bytes',()=>{
  const art=read('src/ui/phoenix.js').toString('utf8');
  for(const [file,expected] of Object.entries(baseline.assets)){assert.equal(sha(read(file)),expected,file);assert.ok(art.includes(file),file);}
  assert.ok(!js.includes('data:image/webp;base64,'));
});
test('canonical and compatibility editor paths retain original contents',()=>{
  for(const [file,expected] of Object.entries(baseline.editors)){
    assert.equal(sha(read(file)),expected,file);
    assert.equal(sha(read('tools/'+file)),expected,file);
  }
});
test('shell references loadable ordered classic scripts and stylesheet',()=>{
  assert.equal(scripts[0],'src/core/save.js');
  assert.equal(scripts.at(-1),'src/main.js');
  assert.equal(new Set(scripts).size,scripts.length);
  for(const f of scripts){assert.ok(fs.existsSync(path.join(root,f)),f);new (require('node:vm').Script)(read(f).toString('utf8'),{filename:f});}
  assert.match(html,/<link rel="stylesheet" href="styles\/game.css">/);
  assert.ok(!html.includes('data:image/'));
});
test('game actions and views are registered once; old runtime overrides and style injection are gone',()=>{
  assert.doesNotMatch(js,/(?:^|;)[ \t]*(?:A|V|MINI)\.\w+\s*=/m);
  assert.doesNotMatch(js,/Object\.assign\((?:A|V|MINI),/);
  assert.doesNotMatch(js,/document\.head\.insertAdjacentHTML/);
});
test('the four P0 runtime CSS blocks are retained in the original order',{skip:!process.env.P0_MAIN},()=>{
  const original=fs.readFileSync(process.env.P0_MAIN,'utf8');
  const blocks=[...original.matchAll(/<style>([\s\S]*?)<\/style>/g)].map(m=>m[1]);
  assert.equal(blocks.length,4);
  const css=read('styles/game.css').toString('utf8');
  let last=0;
  for(const block of blocks){const at=css.indexOf(block,last);assert.ok(at>=last,'CSS block missing or reordered');last=at+block.length;}
});

test('17 supplied lossless WebP item files have exact hashes, dimensions and alpha',()=>{
  const items=require('./item-art-integrity.json');
  assert.equal(Object.keys(items).length,17);
  for(const [id,entry] of Object.entries(items)){
    const file='assets/items/'+id+'.webp',bytes=read(file);
    assert.equal(sha(bytes),entry.sha256,id);
    assert.equal(bytes.length,entry.bytes,id);
    assert.equal(bytes.toString('ascii',0,4),'RIFF');
    assert.equal(bytes.toString('ascii',8,12),'WEBP');
    // VP8L pixel header records width, height and alpha use.
    let lossless=false;
    for(let i=12;i+8<=bytes.length;){
      const size=bytes.readUInt32LE(i+4),kind=bytes.toString('ascii',i,i+4);
      assert.notEqual(kind,'VP8 ',id);
      if(kind==='VP8L'){
        lossless=true;assert.equal(bytes[i+8],0x2f,id);
        const header=bytes.readUInt32LE(i+9);
        assert.equal((header&0x3fff)+1,256,id);
        assert.equal(((header>>>14)&0x3fff)+1,256,id);
        assert.equal((header>>>28)&1,1,id);
      }
      i+=8+size+(size%2);
    }
    assert.ok(lossless,id);
    assert.ok(js.includes(file),id);
  }
});

test('all 18 currency and beast runtime assets are exact lossless alpha WebPs; heavenly art is staged only',()=>{
  const manifest=require('./currency-beast-art-integrity.json');
  assert.equal(Object.keys(manifest).length,18);
  assert.equal(Object.values(manifest).filter(x=>x.staged).length,4);
  for(const [file,entry] of Object.entries(manifest)){
    const bytes=read(file);assert.equal(sha(bytes),entry.sha256,file);assert.equal(bytes.length,entry.bytes,file);
    assert.equal(bytes.toString('ascii',0,4),'RIFF');assert.equal(bytes.toString('ascii',8,12),'WEBP');
    let lossless=false;for(let i=12;i+8<=bytes.length;){const size=bytes.readUInt32LE(i+4),kind=bytes.toString('ascii',i,i+4);assert.notEqual(kind,'VP8 ',file);if(kind==='VP8L'){lossless=true;assert.equal(bytes[i+8],0x2f,file);const h=bytes.readUInt32LE(i+9);assert.equal((h&0x3fff)+1,256,file);assert.equal(((h>>>14)&0x3fff)+1,256,file);assert.equal((h>>>28)&1,1,file);}i+=8+size+(size%2);}
    assert.ok(lossless,file);assert.equal(js.includes(file),!entry.staged,file);
  }
});

test('seven supplied pet icons are exact lossless alpha WebP files',()=>{
 const pets=require('./pet-art-integrity.json');assert.equal(Object.keys(pets).length,7);
 for(const [id,entry] of Object.entries(pets)){
  const file='assets/pets/'+id+'.webp',b=read(file);
  assert.equal(sha(b),entry.sha256,id);assert.equal(b.length,entry.bytes,id);
  assert.equal(b.toString('ascii',0,4),'RIFF');assert.equal(b.toString('ascii',8,12),'WEBP');
  let lossless=false;for(let i=12;i+8<=b.length;){const n=b.readUInt32LE(i+4),k=b.toString('ascii',i,i+4);assert.notEqual(k,'VP8 ',id);if(k==='VP8L'){lossless=true;assert.equal(b[i+8],0x2f);const h=b.readUInt32LE(i+9);assert.equal((h&0x3fff)+1,256);assert.equal(((h>>>14)&0x3fff)+1,256);assert.equal((h>>>28)&1,1)}i+=8+n+(n%2)}
  assert.ok(lossless);assert.ok(js.includes(file));
 }
});

test('five supplied story illustrations preserve exact WebP bytes and dimensions',()=>{
 const art=require('./story-art-integrity.json');assert.equal(Object.keys(art).length,5);
 for(const [id,entry] of Object.entries(art)){
  const file='assets/story/'+id+'.webp',b=read(file);
  assert.equal(sha(b),entry.sha256,id);assert.equal(b.length,entry.bytes,id);assert.equal(b.toString('ascii',0,4),'RIFF');assert.equal(b.toString('ascii',8,12),'WEBP');
  let dimensions;
  for(let i=12;i+8<=b.length;){const n=b.readUInt32LE(i+4),k=b.toString('ascii',i,i+4),p=i+8;
   if(k==='VP8X'){assert.equal(b[p]&16,0,'opaque');dimensions=[1+b.readUIntLE(p+4,3),1+b.readUIntLE(p+7,3)]}
   if(k==='VP8 '&&!dimensions){assert.equal(b.toString('hex',p+3,p+6),'9d012a');dimensions=[b.readUInt16LE(p+6)&0x3fff,b.readUInt16LE(p+8)&0x3fff]}
   if(k==='VP8L'&&!dimensions){const h=b.readUInt32LE(p+1);assert.equal((h>>>28)&1,0);dimensions=[(h&0x3fff)+1,((h>>>14)&0x3fff)+1]}
   i+=8+n+(n%2)
  }assert.deepEqual(dimensions,[1536,864],id);assert.ok(js.includes(file));
 }
});
