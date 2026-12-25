// All records are synthetic. Saves the test downloads under ignored work/.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const fs=require('node:fs');
const {pathToFileURL}=require('node:url');
const root=path.join(__dirname,'..');
fs.mkdirSync(path.join(root,'work'),{recursive:true});
const dir=fs.mkdtempSync(path.join(root,'work','feedback-'));
const tool=pathToFileURL(path.join(root,'evaluation/反馈整理.html')).href;
(async()=>{
 const browser=await chromium.launch({executablePath:process.argv[2],headless:true,args:['--disable-background-networking','--no-first-run']});
 try{
 const p=await browser.newPage({acceptDownloads:true,viewport:{width:390,height:850}});
 p.setDefaultTimeout(4000);
 const requests=[],errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await p.route(/^https?:/,r=>{requests.push(r.request().url());return r.abort();});
 await p.context().setOffline(true);
 await p.goto(tool);
 const exportFile=async id=>{
  const [d]=await Promise.all([p.waitForEvent('download'),p.click('#'+id)]);
  const file=path.join(dir,d.suggestedFilename());await d.saveAs(file);
  return fs.readFileSync(file,'utf8');
 };
 const count=async n=>assert.equal(await p.locator('article').count(),n);
 const consent=async()=>{assert(await p.isDisabled('#text'));assert(await p.isDisabled('#add'));await p.check('#yes');};
 await consent();
 for(const bad of ['','学号 0000000','a@example.invalid','https://example.invalid','13000000000']){
  await p.fill('#text',bad);await p.click('#add');await count(0);
 }
 await p.selectOption('#mode','模拟考试');await p.selectOption('#platform','DeepSeek');
 await p.fill('#text','还没交卷就提前给出答案');await p.click('#suggest');
 assert.equal(await p.inputValue('#category'),'提前泄题');await p.click('#add');await count(1);
 await consent();await p.fill('#text','  =1+2,"模拟"<img>');await p.click('#add');
 await count(2);assert.equal(await p.locator('article img').count(),0);
 await p.selectOption('article:last-child select','图解与表达');
 assert.match(await p.innerText('#summary'),/提前泄题.*1 条.*图解与表达/s);
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 const csv=await exportFile('csv');assert(csv.startsWith('\ufeff'));assert(csv.includes('"\u0027=1+2,""模拟""'));
 const report=await exportFile('report');assert(!report.includes('还没交卷')&&!report.includes('=1+2'));
 assert.match(report,/优先核实 · 提前泄题.*图解与表达.*DeepSeek.*模拟考试/s);
 const json=JSON.parse(await exportFile('save'));assert(json.rows.every(r=>r.consent));
 await p.reload();await count(0);await p.click('section:last-of-type summary');
 const restore=async obj=>{
  assert(await p.isDisabled('#file'));await p.check('#importYes');
  await p.setInputFiles('#file',{name:'test.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(obj))});
  await p.waitForFunction(()=>!document.querySelector('#importYes').checked);
 };
 for(const bad of [{consent:false},{note:'13000000000'},{category:'unknown'},{extra:true}]){
  await restore({...json,rows:[json.rows[0],{...json.rows[1],...bad}]});await count(0);
 }
 await restore(json);await count(2);assert(await p.isDisabled('#file'));
 assert.deepEqual(JSON.parse(await exportFile('save')),json);
 await p.click('article:first-child button');await count(1);
 assert.doesNotMatch(await exportFile('report'),/提前泄题/);
 await p.click('article button');await count(0);assert.deepEqual(JSON.parse(await exportFile('save')).rows,[]);
 assert.deepEqual(requests,[]);assert.deepEqual(errors,[]);
 console.log('PASS offline consent, filtering, classification, CSV, summary, import, removal; 0 HTTP requests');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
