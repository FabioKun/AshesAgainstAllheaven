/* True browser gate, separate from the VM tests. Run after installing Playwright and Chromium. */
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const http=require('node:http');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const root=path.resolve(__dirname,'..');
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.webp':'image/webp'};
const assets=Object.keys(require('./baseline-integrity.json').assets);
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
    browser=await chromium.launch({headless:true});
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
      await page.getByRole('button',{name:'Skip chapter',exact:true}).click();
      await page.waitForTimeout(300);
      assert.equal(await page.evaluate(()=>S.ch.name),'Browser Smoke');
      await page.evaluate(()=>save());
      await page.reload();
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
  }finally{if(browser)await browser.close();server.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
