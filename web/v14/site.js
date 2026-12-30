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
const situations=['这章没听懂','复习没头绪','想测测水平','想做模拟卷','总错同类题','明天就考试'];
const main=[0,2,3,4],others=[1,5,6,7,8];
let mode=0,platform=0,demo=true;
const drafts=modes.map(()=>'');
function addButton(group,title,info,fn){
  const b=document.createElement('button');
  b.textContent=title;
  if(info){const sm=document.createElement('small');sm.textContent=info;b.append(sm);}
  b.onclick=fn;$(group).append(b);
}
situations.forEach((v,i)=>addButton('modes',v,modes[i][0]+' · '+['从头讲','排时间','逐题练','按分值','找错因','抓重点'][i],()=>{
  drafts[mode]=$('context').value;mode=i;$('context').value=drafts[i];refresh();
  if(matchMedia('(max-width:880px)').matches)$('choose').scrollIntoView({block:'start'});
}));
function expand(open){
  $('extras').hidden=!open;$('more').setAttribute('aria-expanded',open);
  $('more').textContent=open?'收起更多平台 －':'更多 AI 和桌面工具 ＋';
}
$('more').onclick=()=>{expand($('extras').hidden);};
for(const i of [...main,...others]) addButton(main.includes(i)?'platforms':'extras',clients[i][0],null,()=>{
  platform=i;refresh();
});
function mark(group,ids,selected){
  [...$(group).children].forEach((b,i)=>b.setAttribute('aria-pressed',ids[i]===selected));
}
function refresh(){
  $('note').hidden=true;
  const [name,url]=clients[platform];
  $('chosen').textContent=modes[mode][0]+' · '+name;
  mark('modes',modes.map((_,i)=>i),mode);mark('platforms',main,platform);mark('extras',others,platform);
  $('own').setAttribute('aria-pressed',!demo);$('demo').setAttribute('aria-pressed',demo);
  $('custom').hidden=demo;$('sample').hidden=!demo;
  $('contextLabel').textContent=modes[mode][2]+'（选填）';$('context').placeholder=modes[mode][3];
  $('sample').textContent=modes[mode][5];
  $('steps').textContent=(demo?'例题已写进提问。':'稍后在 AI 里附上课件或题目。')+'复制后，请到 '+name+(url?'':' 桌面端')+' 粘贴、发送。';
  $('fast').hidden=!url;$('launch').hidden=!url;
  if(url){$('launch').href=url;$('launch').textContent='打开 '+name+' 网页版 ↗';}
  else $('launch').removeAttribute('href');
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
  $('dialogTitle').textContent=success?'预览提问':'请手动复制';
  $('help').textContent=success?'长按或全选下方文字即可复制。也可返回后点绿色按钮。':'复制受限，请长按下方文字并全选复制。回到 AI 新对话，粘贴后发送。';
  $('open').hidden=!link;
  $('fallback').showModal();
  if(!success){$('manual').focus();$('manual').select();$('manual').setSelectionRange(0,text.length);}
}
$('close').onclick=()=>$('fallback').close();
$('view').onclick=()=>preview(compose(),true,false);
function showNext(){
  const [name,url]=clients[platform];
  $('to').textContent='打开 '+name+(url?'':' 桌面端')+'，新建对话。';
  $('send').textContent=demo?'已附例题，直接点发送。':'附上已脱敏的课件或粘贴题目，再点发送。';
  $('ready').textContent=url?'用手机 App？直接切换过去即可。':'无需安装 Skill，也不用输入“调用插件”。';
  if(!$('after').open)$('after').showModal();
}
async function copy(action){
  const text=compose(),url=clients[platform][1];
  try{await navigator.clipboard.writeText(text);}catch{
    $('after').close();preview(text,false,!!url);
    if(url){$('open').href=url;$('open').textContent='打开 '+clients[platform][0]+' ↗';}
    return;
  }
  if(action==='fast'&&url){window.location.assign(url);return;}
  if(action==='only'){notice('已复制，请在 '+clients[platform][0]+' 新对话中粘贴发送');return;}
  if(action==='again'){$('ready').textContent='已重新复制，可以去粘贴了。';return;}
  showNext();
}
$('back').onclick=()=>$('after').close();
$('go').onclick=()=>copy('guide');
$('again').onclick=()=>copy('again');
$('copy').onclick=()=>copy('only');
$('fast').onclick=()=>copy('fast');
function playGuide(at){
  const v=$('film');
  $('player').showModal();$('unavailable').hidden=true;$('words').open=false;
  if(!v.hasAttribute('src'))v.src='guide-v1.4.mp4';
  v.currentTime=at;
  v.play().catch(e=>{if(e.name==='NotSupportedError')v.onerror();});
}
$('film').onerror=()=>{$('unavailable').hidden=false;$('words').open=true;};
$('watch').onclick=()=>playGuide(0);
$('watchPaste').onclick=()=>playGuide(11);
$('dismiss').onclick=$('resume').onclick=()=>$('player').close();
$('player').onclose=()=>$('film').pause();
function deepLink(){
 if(location.hash==='#harness'){platform=1;expand(true);refresh();$('choose').scrollIntoView({block:'start'});}
 if(location.hash==='#guide'&&!$('player').open)playGuide(0);
}
window.addEventListener('hashchange',deepLink);
deepLink();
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
