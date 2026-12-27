// Usage: node tests/performance.cjs chromiumPath oldPublishDir newPublishDir
// Deterministic size and request counts. Timings use 180 ms latency per request
// plus 100 KB/s per resource in parallel, not an end-user network measurement.
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const wait=t=>new Promise(r=>setTimeout(r,t));
(async()=>{
 const browser=await chromium.launch({executablePath:process.argv[2],headless:true});
 try{
 for(const [dir,file] of [[process.argv[3],'index.html'],[process.argv[4],'index.html'],[process.argv[4],'lite.html']]){
  let times=[];
  for(let i=0;i<5;i++){
   const page=await browser.newPage({viewport:{width:390,height:844},serviceWorkers:'block'});
   let bytes=0,count=0;
   await page.route('**/*',async r=>{
    const p=new URL(r.request().url()).pathname;
    const f=path.join(dir,p);
    bytes+=fs.statSync(f).size;count++;
    await wait(180+fs.statSync(f).size/100);
    await r.fulfill({path:f});
   });
   await page.goto('https://test.invalid/'+file);
   times.push(await page.evaluate(()=>Math.round(performance.getEntriesByType('navigation')[0].domContentLoadedEventEnd)));
   assert.equal(await page.locator('#modes button,#task option').count(),6);
   if(dir===process.argv[4])assert.equal(count,1);
   await page.close();
   if(i===4)console.log(path.basename(dir),file,count,bytes,times,'median ms',times.sort((a,b)=>a-b)[2]);
  }
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
