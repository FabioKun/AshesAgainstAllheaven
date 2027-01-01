/* True browser gate, separate from the VM tests. Run after installing Playwright and Chromium. */
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const http=require('node:http');
const path=require('node:path');
const os=require('node:os');
const {pathToFileURL}=require('node:url');
const root=path.resolve(__dirname,'..');
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.webp':'image/webp'};
const itemIds=Object.keys(require('./item-art-integrity.json'));
const petIds=Object.keys(require('./pet-art-integrity.json'));
const storyIds=Object.keys(require('./story-art-integrity.json'));
const equipmentIds=Object.keys(require('./equipment-art-integrity.json')).sort();
const assets=[...Object.keys(require('./skill-art-integrity.json')).map(id=>'assets/skills/'+id+'.webp'),...equipmentIds.map(id=>'assets/equipment/gear_'+id+'.webp'),...storyIds.map(id=>'assets/story/'+id+'.webp'),...petIds.map(id=>'assets/pets/'+id+'.webp'),...Object.keys(require('./baseline-integrity.json').assets),...itemIds.map(id=>'assets/items/'+id+'.webp'),...Object.keys(require('./currency-beast-art-integrity.json'))];
(async()=>{
  const server=http.createServer(async(req,res)=>{
    const prefix='/game/';
    if(!req.url.startsWith(prefix)){res.writeHead(404).end();return}
    const file=path.resolve(root,decodeURIComponent(req.url.slice(prefix.length)));
    if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return}
    try{const bytes=await fs.readFile(file);res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'}).end(bytes)}
    catch{res.writeHead(404).end()}
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  let browser;
  try{
    browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});
    const targets=[pathToFileURL(path.join(root,'index.html')).href,`http://127.0.0.1:${server.address().port}/game/index.html`];
    for(const url of targets){
      const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
      const page=await ctx.newPage();const errors=[];page.on('pageerror',error=>errors.push(String(error)));
      await page.route('https://fonts.googleapis.com/**',r=>r.abort());
      await page.goto(url);await page.locator('#cn').waitFor();
      assert.equal(await page.locator('#modal h2').innerText(),'Hatch your phoenix');
      await page.evaluate(async files=>{await Promise.all(files.map(src=>new Promise((resolve,reject)=>{
        const i=new Image();i.onload=resolve;i.onerror=()=>reject(Error('Missing artwork: '+src));i.src=src;
      })))},assets);
      await page.locator('#cn').fill('Browser Smoke');
      await page.locator('#modal button').first().click();
      assert.equal(await page.locator('#modal h2').innerText(),'Your fate');
      await page.locator('#modal button').first().click();
      assert.match(await page.locator('#modal h2').innerText(),/Chapter 1/);
      assert.equal(await page.locator('#modal .story-cinema').getAttribute('src'),'assets/story/ch01_breakfast.webp');
      assert.equal(await page.locator('#modal .story-cinema').evaluate(async img=>{await img.decode();return img.naturalWidth}),1536);
      await page.getByRole('button',{name:'Skip chapter',exact:true}).click();
      await page.waitForTimeout(300);
      assert.equal(await page.evaluate(()=>S.ch.name),'Browser Smoke');
      assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem(KEY)).ch.name),'Browser Smoke');
      await page.locator('[data-a="tab:stats"]').click();
      await page.locator('#main h3').filter({hasText:/^Stats$/}).waitFor();
      assert.equal(await page.locator('#main [data-a="hunt"],#main [data-a="roc"]').count(),0);
      await page.locator('[data-a="tab:act"]').click();
      await page.locator('#main [data-a="hunt"]').waitFor();
      assert.equal(await page.locator('#main [data-a="mini:hunt"]').count(),1);
      assert.equal(await page.locator('#main [data-a="roc"]').count(),0);
      await page.getByRole('button',{name:'Hunt a beast',exact:true}).click();
      assert.equal(await page.locator('#modal h2').innerText(),'Wild Spirit Beast');
      await page.getByRole('button',{name:'Flee',exact:true}).click();
      await page.locator('#modal').waitFor({state:'hidden'});
      // Exercise the existing forge and inventory in this disposable browser profile.
      await page.evaluate(()=>{S.j=800});
      await page.locator('[data-a="tab:gear"]').click();
      await page.locator('[data-a="draw:1"]').click();
      const gearPath=await page.evaluate(()=>'assets/equipment/gear_'+String(S.gear[0].i).padStart(2,'0')+'.webp');
      assert.equal(await page.locator('#modal .gear-icon--inline').getAttribute('src'),gearPath);
      await page.locator('#modal button').first().click();
      const gearButton=page.locator('#main [data-a^="gitem:"]').first();
      await gearButton.waitFor();
      assert.equal(await gearButton.locator('img').getAttribute('src'),gearPath);
      await gearButton.click();
      const detail=page.locator('#modal .gear-icon--detail');
      assert.equal(await detail.getAttribute('src'),gearPath);
      assert.deepEqual(await detail.evaluate(async img=>{await img.decode();return [img.naturalWidth,img.naturalHeight]}),[256,256]);
      await page.getByRole('button',{name:'Equip',exact:true}).click();
      await page.getByRole('button',{name:'Unequip',exact:true}).waitFor();
      await page.reload();
      assert.equal(await page.evaluate(()=>Object.values(S.eq).includes(S.gear[0].id)),true);
      // Isolated grid with all tile IDs. Disposable browser profile.
      await page.evaluate(()=>{
        tab='isle';
        S.isl={...isle(),t:Array.from({length:54},(_,i)=>i%10),c:{50:1},pos:50};
        document.getElementById('main').innerHTML=viewIsle();

      });
      const tiles=await page.locator('#main .island-sprite').evaluateAll(imgs=>Promise.all(imgs.map(async img=>{
        await img.decode();
        return [img.getAttribute('src'),img.width>0,img.height>0,img.naturalWidth,img.naturalHeight];
      })));
      assert.equal(tiles.length,53);
      for(let i=0;i<10;i++)assert.deepEqual(tiles[i],['assets/island/tiles/tile_0'+i+'.webp',true,true,256,256]);
      await page.locator('.island-grid .boss b').first().waitFor();
      await page.evaluate(()=>{S.isl.pos=44;S.isl.moves=3;S.isl.hp=.4});
      await page.locator('[data-a="quit"]').click();
      await page.getByText('Back at the entrance',{exact:true}).waitFor();
      assert.deepEqual(await page.evaluate(()=>[S.isl.pos,S.isl.moves,S.isl.hp]),[50,12,1]);
      await page.reload();
      // Verify all live hunt sprites decode and use canvas drawing instead of emoji.
      assert.equal(await page.evaluate(async()=>{loadHuntImages();await Promise.all(Object.values(huntImages).map(i=>i.decode()));let draws=0;const ctx={drawImage(){draws++},fillText(){throw Error('Missing hunt sprite')}};for(const s of [...GAME,...BIG.map(b=>[b[0],'fly',2.4,'hcore',76])])drawHuntBeast(ctx,{s,x:150,y:100});return draws}),10);
      assert.equal(await page.locator('#jade .currency-icon').count(),1);
      assert.equal(await page.locator('#flames .currency-icon').count(),1);
      await page.locator('[data-a="tab:fate"]').click();
      await page.locator('#main .currency-icon').first().waitFor();
      assert.equal(await page.locator('#main .currency-icon').count(),2);
      await page.reload();
      assert.equal(await page.evaluate(()=>S.ch.name),'Browser Smoke');
      // Exercise ownership and feeding via actual mobile Arts controls.
      await page.evaluate(()=>{S.j=500;S.mats.core=1});
      await page.locator('[data-a="tab:tech"]').click();
      await page.locator('.art-row[data-a="artFocus:mend"]').click();
      assert.equal(await page.locator('.art-row .skill-icon').count(),31);
      assert.equal(await page.locator('.art-blood .skill-icon').count(),5);
      assert.equal(await page.locator('.art-row .skill-icon').first().evaluate(async img=>{await img.decode();return img.width}),40);
      await page.locator('[data-a="imprint:mend,core"]').click();
      await page.locator('.art-row[data-a="artFocus:buffet"]').click();
      await page.locator('[data-a="learn:buffet"]').click();
      await page.locator('[data-a="unlearn:buffet"]').click();
      await page.reload();
      assert.deepEqual(await page.evaluate(()=>[S.learned.buffet,S.tech.includes('buffet'),S.imprint.mend,S.mats.core]),['Jade',false,3,0]);
      await page.locator('[data-a="tab:tech"]').click();
      await page.locator('.art-row[data-a="artFocus:buffet"]').click();
      await page.locator('[data-a="learn:buffet"]').click();
      await page.locator('[data-a="unlearn:buffet"]').waitFor();
      // Exercise real DOM choices, a combat turn, the live tribulation canvas,
      // and the Admin backup/restore flow in this isolated test context.
      await page.locator('[data-a="tab:story"]').click();
      await page.locator('#main [data-a="intro"]').waitFor();
      assert.equal(await page.locator('#main img[src^="assets/story/"]').count(),0);
      await page.evaluate(()=>play(2));
      assert.equal(await page.locator('#modal .story-cinema').getAttribute('src'),'assets/story/ch02_chase.webp');
      await page.getByRole('button',{name:'Roll around between the vulture’s legs',exact:true}).click();
      await page.getByRole('button',{name:'Continue',exact:true}).click();
      await page.getByRole('button',{name:'Roll toward the unknown',exact:true}).click();
      await page.getByRole('button',{name:'Continue',exact:true}).click();
      assert.equal(await page.evaluate(()=>S.done),2);
      await page.getByRole('button',{name:'Continue',exact:true}).click();
      // Test both branch images in a disposable scene without altering actual route choices.
      for(const [choice,id] of [['Run toward the marsh','ch04_marsh'],['Run toward the forest','ch04_forest']]){
        await page.evaluate(()=>play(4));
        assert.equal(await page.locator('#modal .story-cinema').count(),0);
        await page.getByRole('button',{name:choice,exact:true}).click();
        assert.equal(await page.locator('#modal .story-cinema').getAttribute('src'),'assets/story/'+id+'.webp');
        assert.equal(await page.locator('#modal .story-cinema').evaluate(async img=>{await img.decode();return img.naturalHeight}),864);
      }
      await page.evaluate(()=>{A.all();fight('Smoke Beast',0,()=>modal('Victory','Test fight complete'));});
      await page.getByRole('button',{name:'Talon Strike',exact:true}).click();
      assert.equal(await page.locator('#modal h2').innerText(),'Victory');
      await page.getByRole('button',{name:'Continue',exact:true}).click();
      // Closing Victory allows the original Admin-unlocked Golden Finger
      // to appear. Acknowledge it before continuing to another interaction.
      await page.getByRole('heading',{name:'Your Golden Finger awakens',exact:true}).waitFor();
      await page.getByRole('button',{name:'Continue',exact:true}).click();
      await page.locator('#modal').waitFor({state:'hidden'});
      await page.locator('[data-a="tab:pet"]').click();
      await page.waitForFunction(()=>document.querySelectorAll('#main .pet-icon').length===7);
      assert.deepEqual(await page.locator('#main .pet-icon').evaluateAll(async images=>{
        await Promise.all(images.map(i=>i.decode()));
        return images.map(i=>[i.getAttribute('src'),i.naturalWidth,i.naturalHeight]);
      }),petIds.map(id=>['assets/pets/'+id+'.webp',256,256]));
      await page.locator('[data-a="tab:inv"]').click();
      await page.waitForFunction(()=>document.querySelectorAll('#main .item-icon').length===17);
      assert.deepEqual(await page.locator('#main .item-icon').evaluateAll(async images=>{
        await Promise.all(images.map(i=>i.decode()));
        return images.map(i=>[i.getAttribute('src'),i.naturalWidth,i.naturalHeight]);
      }),itemIds.map(id=>['assets/items/'+id+'.webp',256,256]));
      for(const id of ['bag','qi','rcore','koi']){
        await page.locator('[data-a="item:'+id+'"]').click();
        const img=page.locator('#modal .item-icon--detail');
        await img.waitFor();
        assert.equal(await img.getAttribute('src'),'assets/items/'+id+'.webp');
        assert.equal(await img.evaluate(async i=>{await i.decode();return i.naturalWidth}),256);
        await page.getByRole('button',{name:'Close',exact:true}).click();
        await page.locator('#modal').waitFor({state:'hidden'});
      }
      await page.evaluate(()=>tribulation(3,hp=>{window.smokeTribulationHp=hp},.2));
      await page.waitForFunction(()=>Number.isFinite(window.smokeTribulationHp));
      assert.ok(await page.evaluate(()=>window.smokeTribulationHp>0));
      await page.evaluate(()=>{A.restore();render()});
      assert.equal(await page.evaluate(()=>S.done),2);
      assert.equal(await page.evaluate(()=>!!S.admin),false);
      assert.equal(await page.evaluate(()=>S.ch.name),'Browser Smoke');
      await page.locator('[data-a="tab:lore"]').click();
      await page.locator('[data-a="exp"]').click();
      const exported=await page.locator('#save').inputValue();assert.ok(exported.length>20);
      await page.locator('#save').fill('not a valid save');await page.locator('[data-a="imp"]').click();
      assert.match(await page.locator('#modal h2').innerText(),/Import failed/);
      assert.equal(await page.evaluate(()=>S.ch.name),'Browser Smoke');
      assert.deepEqual(errors,[]);
      console.log('Browser smoke passed:',url.startsWith('file:')?'file URL':'hosted subpath');
      await ctx.close();
    }
    // A real persistent profile, closed and reopened in a new Chromium process.
    // No direct invocation of save(): only ordinary player input.
    const profile=await fs.mkdtemp(path.join(os.tmpdir(),'ashes-normal-'));
    const url=targets[1];const opts={headless:true,viewport:{width:390,height:844},isMobile:true,hasTouch:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})};
    let persistent;
    try{
      persistent=await chromium.launchPersistentContext(profile,opts);
      let page=persistent.pages()[0]||await persistent.newPage();await page.route('https://fonts.googleapis.com/**',r=>r.abort());await page.goto(url);
      await page.locator('#cn').fill('Persistent Ember');await page.locator('#modal button').first().click();await page.locator('#modal button').first().click();await page.getByRole('button',{name:'Skip chapter',exact:true}).click();
      assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem(KEY)).intro),1);
      await page.evaluate(()=>S.q=cost());await page.getByRole('button',{name:'Break through',exact:true}).click();
      await page.locator('#fan').waitFor({state:'visible'});assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem(KEY)).r),1);assert.equal(await page.locator('#fgo').count(),0);
      await persistent.close();persistent=null;
      persistent=await chromium.launchPersistentContext(profile,opts);
      page=persistent.pages()[0]||await persistent.newPage();await page.route('https://fonts.googleapis.com/**',r=>r.abort());await page.goto(url);
      assert.deepEqual(await page.evaluate(()=>({name:S.ch?.name,realm:S.r,intro:S.intro,admin:!!S.admin})),{name:'Persistent Ember',realm:1,intro:1,admin:false});
      assert.match(await page.locator('#last-saved').innerText(),/Saved/);
      assert.equal(await page.getByText('A chapter is waiting',{exact:false}).count(),0);
      await page.locator('[data-a="tab:story"]').click();await page.getByText('Chapter 2: The Chase',{exact:false}).first().waitFor();
      // Simulate missing primary with intact shadow in a disposable profile only.
      await page.evaluate(()=>localStorage.removeItem(KEY));await page.reload();assert.equal(await page.evaluate(()=>S.ch?.name),'Persistent Ember');
      console.log('Normal-mode persistent browser restart passed');
    }finally{if(persistent)await persistent.close();await fs.rm(profile,{recursive:true,force:true})}
  }finally{if(browser)await browser.close();server.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
