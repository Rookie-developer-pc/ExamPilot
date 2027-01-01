// Usage: node test.cjs <chromium> <folder containing site/>
const {chromium}=require('playwright'),path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
const target=path.resolve(process.argv[3]),url=pathToFileURL(path.join(target,'site','index.html')).href;
const names=['DeepSeek','豆包','Kimi','ChatGPT','DeepSeek Harness','Gemini','Claude','WorkBuddy','Codex'];
const tasks=['图解教学','复习计划','考前摸底','模拟考试','错题复测','考前速记'];
const dest=['https://chat.deepseek.com/','https://www.doubao.com/chat/','https://www.kimi.com/','https://chatgpt.com/',null,'https://gemini.google.com/','https://claude.ai/',null,null];
(async()=>{
 const b=await chromium.launch({executablePath:process.argv[2],args:['--disable-background-networking']});
 try{
 for(const width of [390,320,820,1360]){
 const p=await b.newPage({viewport:{width,height:width===320?610:850},reducedMotion:'reduce',isMobile:width<600,hasTouch:width<600});
 p.setDefaultTimeout(6500);
 const errors=[],requests=[],outside=[];
 p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>requests.push(r.url().slice(0,120)));
 await p.route(/^https?:/,r=>{outside.push([r.request().url(),r.request().postData()]);return r.fulfill({body:'test'});});
 let text='',deny=false;
 await p.exposeFunction('clip',s=>{if(deny)throw Error('denied');text=s});
 await p.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:window.clip}}));
 const click=s=>p.click(s),fit=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&[...document.querySelectorAll('dialog[open]')].every(d=>d.scrollWidth<=d.clientWidth+1)),'overflow '+width);
 const play=async(time)=>{await p.waitForFunction(t=>{const v=document.querySelector('video');return !v.paused&&v.currentTime>t&&v.currentTime<t+3&&v.videoWidth===720&&Math.abs(v.duration-34)<0.1},time);await fit();};
 await p.goto(url);await fit();
 assert(!requests.some(u=>u.includes('code.html')));
 await click('.walk');await p.waitForSelector('#seek');await click('#next');await p.goBack();await fit();
 assert(!requests.some(u=>u.includes('.mp4')));assert.equal(await p.getAttribute('#film','src'),null);
 await click('#watch');await play(.05);await click('#resume');await p.waitForFunction(()=>document.querySelector('video').paused);
 await click('#modes button:first-child');await click('#platforms button:nth-child(2)');await click('#own');await p.fill('#course','测试课');await click('#go');
 await p.waitForSelector('#after[open]');assert(text.includes('测试课')&&text.includes('完整代码'));await fit();
 await click('#watchPaste');await play(11);await click('#dismiss');
 assert(await p.isVisible('#after'));await click('#again');await p.waitForFunction(()=>document.getElementById('ready').innerText.includes('重新复制'));
 await click('#back');await click('#demo');await click('#view');assert(!(await p.inputValue('#manual')).includes('测试课'));await click('#close');
 await click('#share');await p.waitForSelector('#note');assert(!text.includes('测试课'));
 await click('#showQR');assert(text.endsWith(await p.innerText('#urlLabel')));await click('#closeQR');
 await click('#answers button:nth-child(2)');assert.match(await p.innerText('#explain'),/25%/);await click('#next');await click('#answers button:nth-child(2)');assert.match(await p.innerText('#explain'),/40%/);
 await p.goto(url+'#harness');await p.waitForSelector('#extras button[aria-pressed=true]');
 deny=true;await click('#go');await p.waitForSelector('#fallback[open]');assert(await p.isHidden('#open'));assert.match(await p.inputValue('#manual'),/不读写本地文件/);await fit();await click('#close');deny=false;
 assert.equal(outside.length,0);
 if(width===1360){
 let count=0;
 for(let i=0;i<9;i++){
   await click(i<4?'#platforms button:nth-child('+(i+1)+')':'#extras button:nth-child('+(i-3)+')');
   for(let j=0;j<6;j++){
    await click('#modes button:nth-child('+(j+1)+')');
    for(const own of [true,false]){
     await click(own?'#own':'#demo');text='';await click('#go');await p.waitForSelector('#after[open]');
     assert((await p.innerText('#to')).includes(names[i]));assert(text.includes('任务 · '+tasks[j])&&text.includes('不要扫描电脑'));
     assert.equal(text.includes('测试课'),own);assert.equal(text.includes('模拟课堂材料'),!own);
     assert.equal(text.includes('纯对话练习'),i===4);
     assert.equal(await p.getAttribute('#launch','href'),dest[i]);assert.equal(await p.isVisible('#launch'),!!dest[i]);
     assert.equal(await p.isVisible('#fast'),!!dest[i]);await click('#back');count++;
    }
   }
 }
 console.log('task matrix',count);
 await click('#platforms button:first-child');await Promise.all([p.waitForURL(dest[0]),click('#fast')]);assert.deepEqual(outside,[[dest[0],null]]);
 }
 await p.goto(new URL('lite.html',url).href);await click('#quick');await p.waitForFunction(()=>document.getElementById('msg').innerText.includes('已复制'));await fit();
 await p.context().setOffline(true);await p.goto(new URL('downloads/ExamPilot-Offline-v1.5.html',url).href);
 await click('.walk');const inside=p.frameLocator('#lesson iframe');
 await inside.locator('#next').click();assert.match(await inside.locator('#count').innerText(),/^2 /);
 await click('#lesson button');
 await click('#watch');await play(.05);await click('#dismiss');await click('#go');await p.waitForSelector('#after[open]');
 assert.equal(await p.locator('a[download]').count(),5);assert.deepEqual(errors,[]);
 console.log('PASS',width,'guidance, playback, lazy loading, manual copy, QR, quiz, lite, offline');await p.close();
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
