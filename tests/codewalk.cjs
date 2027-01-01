const {chromium}=require('playwright'),path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
(async()=>{
 const b=await chromium.launch({executablePath:process.argv[2],args:['--disable-background-networking']});
 try {
 const base=process.argv[3],proof=process.argv[4],file=pathToFileURL(path.resolve(base)).href;
 for(const width of [1080,390,320]){
   const p=await b.newPage({viewport:{width,height:width===320?650:810},isMobile:width<500});
   p.setDefaultTimeout(3500);
   const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.log(e.message);});
   await p.context().setOffline(true);
   await p.goto(file);
   const click=s=>p.locator('#'+s).click(), get=s=>p.locator(s).innerText();
   assert.match(await get('#title'),/冒泡排序/);
   for(let i=0;i<8;i++)await click('next');
   assert.match(await get('#why'),/A\[0\] 从 5 变成 2/);
   assert.equal(await get('.write strong'),'2');
   assert.equal(await get('.active mark'),'A[j] = A[j+1]');
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
   if(proof && !fs.existsSync(proof+'-'+width+'.png')) await p.screenshot({path:proof+'-'+width+'.png'});
   await click('prev');assert.equal(await get('.write strong'),'5');
   await p.keyboard.press('ArrowRight');await click('next');assert.equal(await get('.write strong'),'5');
   if(width===1080){
     const download=p.waitForEvent('download');await click('save');const item=await download;
     assert.match(item.suggestedFilename(),/step-10.png/);assert((await fs.promises.stat(await item.path())).size>10000);
   }
   await click('restart');await p.selectOption('#speed','750');await click('play');
   await p.waitForFunction(()=>document.querySelector('#seek').value!=='1');await click('play');
   await p.locator('#seek').focus();await p.keyboard.press('End');
   assert.deepEqual(await p.locator('.array strong').allTextContents(),['2','4','5']);
   for(const [name,expected] of [['完整程序','13'],['二分查找','返回 3'],['递归求阶乘','返回 24']]){
     await click('edit');await p.getByText(name,{exact:true}).click();await click('generate');
     await p.locator('#seek').focus();await p.keyboard.press('End');
     assert((await get(name==='完整程序'?'#out':'#why')).includes(expected));
   }
   await click('edit');await p.fill('#src','int main(){ int x=4/0; }');await p.fill('#input','');await click('generate');
   assert.match(await get('#error'),/除数为零/);
   await p.fill('#src',JSON.stringify({source:'print("<img>")',frames:[{line:1,state:{a:[3,5]},why:'<svg onload=1>'}]}));
   await click('generate');assert.equal(await get('#why'),'<svg onload=1>');assert.equal(await p.locator('svg,img').count(),0);
   await click('edit');await p.fill('#src','void change(int B[],int n){B[0]+=n;}');await p.fill('#input','8 1');await click('generate');
   await click('next');assert.equal(await get('.write strong'),'10');
   assert.deepEqual(errors,[]);console.log('PASS UI',width);await p.close();
 }
 if(process.argv[5]){
   const p=await b.newPage({viewport:{width:1070,height:830}});p.setDefaultTimeout(3500);
   await p.context().setOffline(true);
   const sample=name=>pathToFileURL(path.resolve(process.argv[5],name+'.html')).href;
   await p.goto(sample('sum'));
   await p.locator('#seek').focus();await p.keyboard.press('End');
   assert.equal((await p.innerText('#out')).trim().split(/\s+/).pop(),'13');
   await p.goto(sample('python'));await p.click('#next');
   assert.match(await p.innerText('#mode'),/未.*验证/);assert.equal(await p.innerText('.write strong'),'5');
   assert.match(await p.innerText('.active'),/x = x \+ 3/);
   console.log('PASS packaged C and manual examples');await p.close();
 }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
