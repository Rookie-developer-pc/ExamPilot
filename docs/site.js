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

const modes = [
 ['从头讲','先看图，再做一道新题','课堂笔记写着，A 读账单，B 核对收入、C 核对成本都要等 A 完成，D 汇总要等 B 和 C。选 1，从零讲前趋图，再考我一题。'],
 ['排个计划','时间不够，先抓重点','老师只考毛利率和反推成本，公式为毛利率＝（收入－成本）÷收入。我只有 35 分钟，选 2，帮我排计划，留出订正时间。'],
 ['先摸底','逐题找出卡住的步骤','课堂笔记规定 ROE＝净利润÷平均净资产，平均净资产取年初和年末的平均数。选 3，先用三道短题摸底，一次只问一道。']
];
const clients = [
 ['ChatGPT','https://chatgpt.com/','想长期使用，可将纯指令放入项目设置的「说明」。'],
 ['DeepSeek','https://chat.deepseek.com/','下次换对话时，记得带上续学卡和必要材料。'],
 ['Gemini','https://gemini.google.com/','想重复使用，可新建 Gem 保存纯指令。'],
 ['WorkBuddy','downloads/ExamPilot-WorkBuddy-v1.1.zip','打开技能页，选择「添加技能 → 上传技能」，导入专用 ZIP 并启用 ExamPilot。'],
 ['Claude','https://claude.ai/','也可以在 Skills 中上传下方的独立 Skill 包。'],
 ['Kimi','https://www.kimi.com/','Kimi Work 桌面端还可导入下方的独立 Skill 包。'],
 ['Codex','downloads/university-exam-tutor-v1.1.zip','将技能目录解压至项目的 .agents/skills/ 下。重新开启会话后用下方例题调用。']
];
let platform = 0, mode = 0, vote = '';
const promptText = window.examPilotPrompt;
$('prompt').value = promptText;
const lesson = ()=> (platform===6?'$university-exam-tutor ':'')+modes[mode][2];
function highlight(id,index){
  [...$(id).children].forEach((button,i)=>button.setAttribute('aria-pressed',String(i===index)));
}
function update(){
  const [name,url,desc]=clients[platform];
  const download = url.endsWith('.zip');
  highlight('platforms',platform);
  highlight('modes',mode);
  $('instruction').textContent=download?'在 '+name+' 安装技能':'复制后去 '+name+' 试试';
  $('steps').textContent=(download?'':'复制指令和例题，在新对话中一起粘贴发送。')+desc;
  $('sample').textContent=lesson();
  $('chosen').textContent=name;
  $('open').href=url;
  $('open').toggleAttribute('download',download);
  $('open').textContent=download?'下载 '+name+' 技能包 ↓':'打开 '+name+' ↗';
  $('copy').textContent=download?'复制试用例题':'复制指令和例题';
  $('copy').style.order=download?1:0;
  $('copy').onclick=()=>copy((download?'':promptText+'\n\n学生的第一条消息\n')+lesson(),download?'已复制例题，安装后粘贴到新对话':'已复制，去 '+name+' 粘贴发送即可');
}
clients.forEach(([name],i)=>{
  const button = document.createElement('button');
  button.textContent=name;
  button.onclick=()=>{platform=i;update();};
  $('platforms').append(button);
});
modes.forEach(([name,detail],i)=>{
  const button=document.createElement('button');
  button.innerHTML='<b>0'+(i+1)+'</b><span>'+name+'<small>'+detail+'</small></span>';
  button.onclick=()=>{mode=i;update();};
  $('modes').append(button);
});
update();
let timer;
function notice(message) {
  clearTimeout(timer);$('note').textContent=message;$('note').hidden=false;
  timer=setTimeout(()=>$('note').hidden=true,3200);
}
async function copy(text,message){
  try {await navigator.clipboard.writeText(text);notice(message);}
  catch { $('manual').value=text; $('fallback').showModal(); $('manual').select(); }
}
$('close').onclick=()=>$('fallback').close();
$('only').onclick=()=>copy(promptText,'已复制通用教学指令');
$('share').onclick=()=>copy('来试一道题，看看你真的学会了吗？ExamPilot 期末复习助手，无需注册。\nhttps://rookie-developer-pc.github.io/ExamPilot/','已复制分享链接，发给朋友即可');
[...$('votes').children].forEach((b,i)=>b.onclick=()=>{vote=b.textContent;highlight('votes',i);});
highlight('votes',-1);
$('send').onclick=()=>{
  if(!vote){notice('请先选择下次是否愿意使用');$('votes').firstElementChild.focus();return;}
  const comment=$('comment').value.trim();
  copy('ExamPilot V1.1 试用反馈\n'+clients[platform][0]+' · '+modes[mode][0]+'\n下次考试还会用吗？'+vote+(comment?'\n我的体验：'+comment:''),'已复制，请粘贴发给邀请你的朋友');
};