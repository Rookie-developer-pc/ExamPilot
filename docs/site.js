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
const modes = [
 ['图解教学','看懂一个考点','讲解偏好','例如，基础薄弱，请用生活例子讲。',
  '选 1，从头讲。用一幅可见的例题图带我读懂一个考点，给出考场写法。再出一道新题，等我答，不给答案。',
  '操作系统笔记：A 读账单，B 核收入、C 核成本都要等 A，D 汇总要等 B 和 C。请讲前趋图。'],
 ['复习计划','把时间分给重点','时间与目标','例如，3 天后考试，每天 60 分钟，目标 80 分。',
  '选 2，先排可修改的复习计划。按已给材料和可用时间分配，标出依据、验收方式和订正时间，核对总时长。没有时间信息时先询问。',
  '财务分析只考毛利率和反推成本。我会背定义，计算较弱。今天总共 35 分钟，请跳过定义。'],
 ['考前摸底','逐题定位薄弱点','想检查的范围','例如，重点考我怎样选择公式。',
  '选 3，先摸底。按概念、方法和迁移设计三道短题，每轮只出一道，不提前提供答案。做完总结薄弱步骤。',
  '笔记：净资产收益率等于净利润除以平均净资产，平均净资产取期初与期末平均值。'],
 ['模拟考试','按老师分值组卷','考试范围与分值','例如，单选 3 道各 2 分，计算 2 道各 7 分，总分 20。',
  '按本次考试要求组卷。先复核题型、分值、选做和合计，冲突先问，缺失部分先提出建议供确认。只发学生卷，分批交卷期间仅记录最新原答，最终交卷才批改。',
  '老师只考毛利与毛利率。毛利＝收入－成本，毛利率＝毛利÷收入。单选 3 题每题 2 分，计算 2 题每题 7 分，满分 20 分。'],
 ['错题复测','找错因，换题练','原题、原答和思路','例如，给出题干和我的解题步骤，或稍后附截图。',
  '请独立复算，指出我答对的部分和最先偏离题意的步骤，不凭结果推断思路。缺原题或原答先索取。纠错后只改一个关键条件复测，不给新题答案。',
  '课堂要求用净利润除以平均净资产算 ROE。净利润 15 万元，年初和年末净资产各为 80、120 万元。我用 15÷120 得出 12.5%。'],
 ['考前速记','压缩成一页要点','考试形式与剩余时间','例如，还有 10 分钟，闭卷，重点看易混公式。',
  '只按已提供的材料做一页考前速记，列出触发条件、核心概念或公式、易错点和自检方法，标明依据。不要额外出卷。',
  '计网闭卷，剩 10 分钟。笔记：发送时延＝数据量（bit）÷速率（bit/s），传播时延＝距离÷传播速度，1 B＝8 bit。']
];
const clients = [
 ['DeepSeek','https://chat.deepseek.com/'],
 ['豆包','https://www.doubao.com/chat/'],
 ['Kimi','https://www.kimi.com/'],
 ['ChatGPT','https://chatgpt.com/'],
 ['Gemini','https://gemini.google.com/'],
 ['Claude','https://claude.ai/'],
 ['WorkBuddy','https://www.workbuddy.cn/','将打开 WorkBuddy 官网。已安装用户可只复制，在桌面客户端粘贴。'],
 ['Codex','https://chatgpt.com/codex','将打开 Codex 网页入口。桌面端可只复制，粘贴到新对话。']
];
let mode=0, platform=0, demo=false;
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
selectGroup('modes',modes,i=>{
  drafts[mode]=$('context').value;
  mode=i;
  $('context').value=drafts[mode];
});
function refresh(){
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
  $('steps').textContent=(tip||'打开后，在新对话中粘贴并发送。')+(demo?'已带模拟材料。':'课件请在目标平台添加。');
  $('go').textContent='复制并打开 '+name+' ↗';
  $('open').href=url;
  $('open').textContent='打开 '+name+' ↗';
  $('ready').textContent='';
}
$('own').onclick=()=>{demo=false;refresh();};
$('demo').onclick=()=>{demo=true;refresh();};
refresh();
function compose(){
  const [title,,label,,task,sample]=modes[mode];
  const course=$('course').value.trim(),extra=$('context').value.trim();
  const personal=[course?'科目或考点：'+course:'',extra?label+'：'+extra:''].filter(Boolean);
  return [window.examPilotPrompt,'本次复习任务 · '+title,task,
    demo?sample:personal.join('\n'),demo?'':'如果当前资料不足，先请我补充必要的笔记、题目或课件。记住已选任务，不重复询问学习方式。'
  ].filter(Boolean).join('\n\n');
}
let timer;
function notice(msg){
  clearTimeout(timer);$('note').textContent=msg;$('note').hidden=false;
  timer=setTimeout(()=>$('note').hidden=true,2800);
}
function preview(text,success,link){
  $('manual').value=text;
  $('dialogTitle').textContent=success?'预览完整指令':'请手动复制';
  $('help').textContent=success?'确认后返回，点击「复制并打开」。':'浏览器未允许自动复制，请长按或全选复制。';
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
    preview(text,false,true);
    $('open').href=url;
    $('open').textContent='打开 '+name+' ↗';
    return;
  }finally{
    $('go').disabled=$('copy').disabled=false;
  }
  notice('已复制，在 '+name+' 粘贴发送');
  if(start){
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
  const msg='来试试 ExamPilot，选一个功能，复制到你常用的 AI 就能学。\nhttps://rookie-developer-pc.github.io/ExamPilot/';
  try{await navigator.clipboard.writeText(msg);notice('已复制分享链接');}
  catch{preview(msg,false,false);}
};
