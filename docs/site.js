'use strict';
const $ = id => document.getElementById(id);
const rounds = [
  {income:80, cost:60, choices:['25%','33.3%','75%'], key:0,
   why:['毛利占收入的四分之一。','这个选项是毛利占成本的比例。','这是成本占收入的比例。']},
  {income:120, cost:72, choices:['60%','40%','66.7%'], key:1,
   why:['这个比例对应的是成本。','这次选对了分母。','这个结果用了成本作分母。']}
];
let round = 0;
function exercise() {
  const {income,cost,choices,key,why} = rounds[round];
  $('round').textContent = (round?'换题复测　02':'课堂小测　01')+' / 02';
  $('question').replaceChildren('收入 '+income+' 万元，成本 '+cost+' 万元。',document.createElement('br'),'毛利率是多少？');
  $('cost').style.width = cost/income*100+'%';
  $('cost').textContent = '成本 '+cost+' 万';
  $('profit').textContent = '毛利 '+(income-cost)+' 万';
  $('income').textContent = '营业收入 '+income+' 万元';
  $('explain').textContent = round?'换一组数字，再独立算一次。':'选一个答案，看看分母该用谁。';
  $('next').hidden = true;
  const buttons = choices.map((v,i)=>{
    const btn = document.createElement('button');
    btn.textContent = v;
    btn.onclick = ()=>{
      buttons.forEach((b,j)=>{ b.disabled=true; if(j===key)b.className='right'; });
      if(i!==key) btn.className='wrong';
      $('explain').textContent = (i===key?'答对了！':'再看分母。')+why[i]+'毛利率要看黄色部分占整条收入的比例。毛利 '+(income-cost)+' 万元 ÷ 收入 '+income+' 万元 = '+choices[key]+'。';
      $('next').textContent = round?'再练一遍 ↺':'换一道题复测 →';
      $('next').hidden = false;
    };
    return btn;
  });
  $('answers').replaceChildren(...buttons);
}
$('next').onclick = ()=>{round=1-round;exercise();$('answers').firstChild.focus({preventScroll:true});};
exercise();

// Settings stay in this page. Only the clipboard receives the composed request.
const clients = [
 ['DeepSeek','https://chat.deepseek.com/'],
 ['DeepSeek Harness',null,'复制后打开桌面端，在新会话粘贴发送。无需预装，也不用输入“调用插件”。'],
 ['豆包','https://www.doubao.com/chat/'],
 ['Kimi','https://www.kimi.com/'],
 ['ChatGPT','https://chatgpt.com/'],
 ['Gemini','https://gemini.google.com/'],
 ['Claude','https://claude.ai/'],
 ['WorkBuddy',null,'直接粘贴到 WorkBuddy 新对话。长期使用可在下方安装专用包。'],
 ['Codex',null,'打开 Codex，在新会话粘贴发送。无需安装 Skill。']
];
let mode=0, platform=location.hash==='#harness'?1:0, demo=true;
const drafts=modes.map(()=>'');
function selectGroup(id,items,choose){
  items.forEach(([title,desc],i)=>{
    const button=document.createElement('button');
    button.textContent=title;
    if(id==='modes'){
      const small=document.createElement('small');
      small.textContent=desc;
      button.appendChild(small);
    }
    button.onclick=()=>{choose(i);refresh();};
    $(id).appendChild(button);
  });
}
selectGroup('platforms',clients,i=>platform=i);
window.addEventListener('hashchange',()=>{
  if(location.hash==='#harness'){platform=1;refresh();$('platforms').scrollIntoView({block:'center'});}
});
selectGroup('modes',modes,i=>{
  drafts[mode]=$('context').value;
  mode=i;
  $('context').value=drafts[mode];
});
function refresh(){
  $('note').hidden=true;
  const [name,url,tip]=clients[platform];
  const [, ,label,hint,,sample]=modes[mode];
  for(const [id,selected] of [['platforms',platform],['modes',mode]]){
    [...$(id).children].forEach((b,i)=>b.setAttribute('aria-pressed',i===selected));
  }
  $('own').setAttribute('aria-pressed',!demo);
  $('demo').setAttribute('aria-pressed',demo);
  $('custom').hidden=demo;
  $('contextLabel').textContent=label+'（选填）';
  $('context').placeholder=hint;
  $('sample').hidden=!demo;
  $('sample').textContent=sample;
  $('copy').hidden=!url;
  $('steps').textContent=(tip||'网页版打开后粘贴发送。手机 App 可选「只复制指令」。')+(demo?'':'请另附材料。');
  $('go').textContent=url?'复制并打开 '+name+' ↗':'复制 '+name+' 指令';
  if(url)$('open').href=url;else $('open').removeAttribute('href');
  $('open').textContent='打开 '+name+' ↗';
  $('ready').textContent='';
}
$('own').onclick=()=>{demo=false;refresh();};
$('demo').onclick=()=>{demo=true;refresh();};
refresh();
function compose(){
  return composeTask(mode,demo,$('course').value,$('context').value,clients[platform][0]==='DeepSeek Harness');
}
let timer;
function notice(msg){
  clearTimeout(timer);$('note').textContent=msg;$('note').hidden=false;
  timer=setTimeout(()=>$('note').hidden=true,2800);
}
function preview(text,success,link){
  $('manual').value=text;
  $('dialogTitle').textContent=success?'预览完整指令':'请手动复制';
  $('help').textContent=success?'长按或全选下方文字即可复制。也可返回后点绿色按钮。':'浏览器未允许自动复制，请长按或全选复制。';
  $('open').hidden=!link;
  $('fallback').showModal();
  if(!success){$('manual').focus();$('manual').select();$('manual').setSelectionRange(0,text.length);}
}
$('close').onclick=()=>$('fallback').close();
$('view').onclick=()=>preview(compose(),true,false);
async function copy(start){
  const text=compose(), [name,url]=clients[platform];
  $('go').disabled=$('copy').disabled=true;
  try{
    await navigator.clipboard.writeText(text);
  }catch{
    preview(text,false,!!url);
    if(url)$('open').href=url;
    $('open').textContent='打开 '+name+' ↗';
    return;
  }finally{
    $('go').disabled=$('copy').disabled=false;
  }
  notice('已复制，在 '+name+' 粘贴发送');
  if(!url) $('ready').textContent='已复制。请切换到 '+name+' → 新会话 → 粘贴并发送。';
  if(start&&url){
    const retry=document.createElement('a');
    retry.href=url;retry.textContent='没有跳转？手动打开 '+name+' ↗';
    retry.className='inline';$('ready').replaceChildren(retry);
    // Same-tab navigation avoids popup blockers and never forwards the prompt.
    window.location.assign(url);
  }
}
$('go').onclick=()=>copy(true);
$('copy').onclick=()=>copy(false);
$('share').onclick=async()=>{
  const msg='来试试 ExamPilot，选一个功能，复制到你常用的 AI 就能学。\n'+publicUrl;
  try{await navigator.clipboard.writeText(msg);notice('已复制分享链接');}
  catch{preview(msg,false,false);}
};

$('showQR').onclick=()=>{
  $('codeImg').src=$('saveQR').href;
  $('urlLabel').textContent=publicUrl;
  $('codeBox').showModal();
};
$('closeQR').onclick=()=>$('codeBox').close();
