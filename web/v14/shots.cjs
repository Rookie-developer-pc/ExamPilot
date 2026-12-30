const {chromium}=require('playwright'),path=require('path'),fs=require('fs'),{pathToFileURL}=require('url');
(async()=>{
 const b=await chromium.launch({executablePath:process.argv[2],args:['--disable-background-networking']});
 const folder=path.resolve(process.argv[3]);
 const save=(p,name)=>p.screenshot({path:path.join(folder,name+'.png')});
 const url=pathToFileURL(path.join(folder,'site','index.html')).href;
 try{
 const p=await b.newPage({viewport:{width:1360,height:890}});
 await p.goto(url);await save(p,'hero');
 const q=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,reducedMotion:'reduce',isMobile:true,hasTouch:true});
 await q.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:async()=>{}}}));
 await q.goto(url);
 const snap=async (name,sel)=>{await save(q,name);console.log(name,await q.locator(sel).boundingBox());};
 await snap('start','#modes button:first-child');
 await q.click('#modes button:first-child');
 await snap('choose','#platforms button:nth-child(2)');
 await q.click('#platforms button:nth-child(2)');
 await snap('doubao','#own');
 await q.click('#own');await snap('own','#go');
 await q.click('#go');await snap('after','#after');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
