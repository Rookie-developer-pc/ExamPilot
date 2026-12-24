// Run with Node.js and Playwright. Optional argument = local Chromium executable.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const fs=require('node:fs');
const {pathToFileURL}=require('node:url');
const root=path.join(__dirname,'..');
const dir=fs.mkdtempSync(path.join(fs.mkdirSync(path.join(root,'work'),{recursive:true})||path.join(root,'work'),'site-'));
(async()=>{
 const browser=await chromium.launch({executablePath:process.argv[2],headless:true,args:['--disable-background-networking','--no-first-run']});
 try{
 for(const width of [1360,390,320,820]) {
 const page=await browser.newPage({viewport:{width,height:width>850?880:850},reducedMotion:'reduce'});
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.setDefaultTimeout(4500);
 await page.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:async t=>{window.lastCopy=t}}}));
 await page.goto(pathToFileURL(path.join(root,'docs','index.html')).href);
 const check=async()=>assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'horizontal overflow '+width);
 const copied=async()=>await page.evaluate(()=>window.lastCopy);
 await check();
 await page.screenshot({path:path.join(dir,width+'.png'),fullPage:width===390});
 if(width===1360)await page.screenshot({path:path.join(dir,'preview.png'),clip:{x:0,y:0,width:1360,height:695}});
 await page.click('#answers button:nth-child(2)');
 assert.match(await page.innerText('#explain'),/20 万元 ÷ 收入 80 万元 = 25%/);
 await page.click('#next');await page.click('#answers button:nth-child(2)');
 assert.match(await page.innerText('#explain'),/答对了.*40%/);
 await page.click('#next');await page.click('#share');
 assert.match(await copied(),/github\.io\/ExamPilot\/$/);
 const prompt=fs.readFileSync(path.join(root,'docs/downloads/ExamPilot.txt'),'utf8').trim();
 await page.click('summary');await page.click('#only');
 assert.equal(await copied(),prompt);
 for(let p=1;p<=7;p++){
 await page.click('#platforms button:nth-child('+p+')');
 const href=await page.getAttribute('#open','href');
 const zip=href.endsWith('.zip');
 if(zip)assert(fs.existsSync(path.join(root,'docs',href)));
 for(let m=1;m<=3;m++){
 await page.click('#modes button:nth-child('+m+')');await page.click('#copy');
 const sample=await page.innerText('#sample');
 assert((await copied()).endsWith(sample));
 assert.equal((await copied()).startsWith(prompt),!zip);
 await check();
 }}
 await page.click('#votes button:first-child'); await page.fill('#comment','复测想再来两题');
 await page.click('#send');assert.match(await copied(),/Codex.*先摸底.*愿意.*复测想再来两题/s);
 await page.evaluate(()=>navigator.clipboard.writeText=async()=>{throw Error('blocked')});
 await page.click('#copy');assert.equal(await page.inputValue('#manual'),await page.innerText('#sample'));await page.click('#close');
 assert.deepEqual(errors,[]);
 await page.close();console.log('PASS',width);
 }
 }finally{console.log(dir);await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
