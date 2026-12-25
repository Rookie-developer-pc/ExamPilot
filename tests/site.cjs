// Node.js + Playwright. Pass a Chromium executable as the first argument if needed.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const fs=require('node:fs');
const {pathToFileURL}=require('node:url');
const root=path.join(__dirname,'..');
fs.mkdirSync(path.join(root,'work'),{recursive:true});
const dir=fs.mkdtempSync(path.join(root,'work','test12-'));
const site=pathToFileURL(path.join(root,'docs/index.html')).href;
const ai=['https://chat.deepseek.com/','https://www.doubao.com/chat/','https://www.kimi.com/','https://chatgpt.com/','https://gemini.google.com/','https://claude.ai/','https://www.workbuddy.cn/','https://chatgpt.com/codex'];
const functions=['图解教学','复习计划','考前摸底','模拟考试','错题复测','考前速记'];
const prompt=fs.readFileSync(path.join(root,'docs/downloads/ExamPilot.txt'),'utf8').trim();
(async()=>{
 const browser=await chromium.launch({executablePath:process.argv[2],headless:true,args:['--disable-background-networking','--no-first-run']});
 try{
 for(const width of [1360,390,320,820]){
  const page=await browser.newPage({viewport:{width,height:width>850?900:850},reducedMotion:'reduce'});
  page.setDefaultTimeout(4000);
  let copied='',blocked=false;
  const requests=[],errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.exposeFunction('copyTest',s=>{if(blocked)throw Error('clipboard blocked');copied=s;});
  await page.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:window.copyTest}}));
  // Even the navigation itself is intercepted. Never send a test message or contact an AI.
  await page.route(/^https?:/,async r=>{
    requests.push([r.request().url(),copied,r.request().postData()]);
    await r.fulfill({status:200,contentType:'text/html',body:'<p>Mock destination</p>'});
  });
  await page.goto(site);
  const fit=async()=>assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'overflow at '+width);
  await fit();
  const noSurvey=async()=>assert.equal(await page.locator('#feedback,#comment,#votes,form[action]').count(),0);
  await noSurvey();
  await page.screenshot({path:path.join(dir,width+'.png'),fullPage:width===390});
  await page.click('#share');await page.waitForSelector('#note');
  assert.match(copied,/github\.io\/ExamPilot\/$/);
  await page.click('#answers button:nth-child(2)');
  assert.match(await page.innerText('#explain'),/20 万元 ÷ 收入 80 万元 = 25%/);
  await page.click('#next');await page.click('#answers button:nth-child(2)');
  assert.match(await page.innerText('#explain'),/答对了.*40%/);
  await page.fill('#course','例课');await page.fill('#context','只讲分母');
  await page.click('#modes button:nth-child(2)');
  assert.equal(await page.inputValue('#context'),'');
  await page.click('#modes button:first-child');
  await page.click('#view');assert.match(await page.inputValue('#manual'),/例课.*只讲分母/s);
  await page.click('#close');await page.click('#demo');await page.click('#view');
  assert.doesNotMatch(await page.inputValue('#manual'),/例课|只讲分母/);
  await page.click('#close');await fit();await page.click('#own');
  blocked=true;await page.click('#go');await page.waitForSelector('#manual');
  assert.equal(page.url(),site);assert.match(await page.inputValue('#manual'),/只讲分母/);
  assert.equal(await page.getAttribute('#open','href'),ai[0]);
  await page.click('#close');blocked=false;await page.click('#copy');
  await page.waitForFunction(()=>!document.querySelector('#copy').disabled);
  assert.match(copied,/只讲分母/);assert.equal(requests.length,0);
  if(width===1360){
   for(const [p,url] of ai.entries())for(const [m,name] of functions.entries()){
    for(const demo of [false,true]){
     await page.goto(site);
     await page.click('#platforms button:nth-child('+(p+1)+')');
     await page.click('#modes button:nth-child('+(m+1)+')');
     if(demo)await page.click('#demo');else await page.fill('#course','财务管理测试');
     const expected=demo?await page.innerText('#sample'):'财务管理测试';
     copied='';
     await Promise.all([page.waitForURL(url),page.click('#go')]);
     const [target,message,post]=requests.at(-1);
     assert.equal(target,url);assert.equal(post,null);
     assert(message.startsWith(prompt)&&message.includes('任务 · '+name)&&message.includes(expected));
    }
   }
   assert.equal(requests.length,96);
  }
  await page.context().setOffline(true);
  await page.goto(pathToFileURL(path.join(root,'docs/downloads/ExamPilot-Offline-v1.2.html')).href);
  await page.click('#demo');await page.click('#copy');await page.waitForSelector('#note');
  assert.match(copied,/前趋图/);await noSurvey();await fit();
  const links=await page.locator('a[download]').all();assert.equal(links.length,5);
  for(const a of links){
   const file=await a.getAttribute('download'),url=await a.getAttribute('href');
   const src=path.join(root,'docs',file.endsWith('.png')?'':'downloads',file);
   assert.deepEqual(Buffer.from(url.split(',')[1],'base64'),fs.readFileSync(src));
  }
  assert.deepEqual(errors,[]);console.log('PASS',width,requests.length,'intercepted navigations');
  await page.close();
 }
 }finally{console.log(dir);await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
