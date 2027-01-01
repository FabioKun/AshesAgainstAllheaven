const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
const baseline=require('./baseline-integrity.json');
const root=path.join(__dirname,'..');
const read=f=>fs.readFileSync(path.join(root,f));
const sha=data=>crypto.createHash('sha256').update(data).digest('hex');
test('owner story, Book and ending/encounter sections are unchanged',()=>{
  const text=read('src/main.js').toString('utf8');
  for(const [name,entry] of Object.entries(baseline.story)){
    const match=text.match(new RegExp(entry.pattern));assert.ok(match,name);
    assert.equal(sha(match[0]),entry.sha256,name);
  }
});
test('all 38 extracted WebP files match exact baseline bytes',()=>{
  const js=read('src/main.js').toString('utf8');
  for(const [file,expected] of Object.entries(baseline.assets)){assert.equal(sha(read(file)),expected,file);assert.ok(js.includes(file),file);}
  assert.ok(!js.includes('data:image/webp;base64,'));
});
test('canonical and compatibility editor paths retain original contents',()=>{
  for(const [file,expected] of Object.entries(baseline.editors)){
    assert.equal(sha(read(file)),expected,file);
    assert.equal(sha(read('tools/'+file)),expected,file);
  }
});
test('shell references loadable classic JS and stylesheet',()=>{
  const html=read('index.html').toString('utf8');
  assert.match(html,/<script src="src\/core\/save.js"><\/script>\s*<script src="src\/main.js"><\/script>/);
  assert.match(html,/<link rel="stylesheet" href="styles\/game.css">/);
  assert.ok(!html.includes('data:image/'));
});
