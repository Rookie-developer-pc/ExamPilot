// A bounded teaching interpreter. Source is data, never JS or a shell command.
function traceC(source,input) {
  const fail=(t,msg)=>{ throw Error('第 '+(t?.line||1)+' 行 · '+msg); };
  if(input.length>4096)throw Error('输入太长，请缩小测试规模。');
  if(!source.trim()||source.length>16000)throw Error('请提供 1 至 16,000 个字符的代码。');
  const tokens=[];
  const rx=/\s+|\/\/[^\n]*|\/\*[\s\S]*?\*\/|#\s*include\s*[<"][a-zA-Z0-9_./]+[>"]|"(?:\\.|[^"\\\n])*"|[A-Za-z_]\w*|\d+|\+\+|--|[+\-*/%!=<>]=|&&|\|\||[()[\]{},;%=+*/!<>−&-]/y;
  let line=1,pos=0,lineStart=0;
  while(pos<source.length){
    rx.lastIndex=pos;const m=rx.exec(source);
    if(!m)fail({line},'暂不支持这个符号。可用下方的 AI 分步讲解。');
    const s=m[0];
    if(/^[a-zA-Z_]/.test(s)&&s.length>60)fail({line},"标识符过长。");
    if(!/^(\s|\/\/|\/\*|#)/.test(s))tokens.push({s,line,col:pos-lineStart});
    pos+=s.length;
    if(s.includes('\n')){line+=s.split('\n').length-1;if(line>1500)fail({line},'代码超过 1500 行，请缩小范围。');lineStart=pos-s.length+s.lastIndexOf('\n')+1;}
  }
  tokens.push({s:'<结束>',line,col:0});
  let k=0;
  const peek=()=>tokens[k],is=s=>peek().s===s,eat=s=>is(s)?tokens[k++]:null;
  const take=s=>eat(s)||fail(peek(),'这里需要 '+s+'，读到了 '+peek().s+'。');
  function name(){
    const t=peek();
    if(!/^[A-Za-z_]/.test(t.s)||/^(int|return|void|if|for|while|else|break|continue)$/.test(t.s))fail(t,'这里需要变量或函数名。');
    k++;return t;
  }
  const prec={'||':1,'&&':2,'==':3,'!=':3,'>':4,'<':4,'>=':4,'<=':4,'+':5,'-':5,'*':6,'/':6,'%':6};
  const loc=(t,extra)=>({...t,...extra,end:tokens[k-1].line===t.line?tokens[k-1].col+tokens[k-1].s.length:null});
  function expr(min=1){
    const t=peek();let a;
    if(eat('(')){a=expr();take(')');}
    else if(eat('!')||eat('-')||eat('+'))a={...t,kind:'unary',arg:expr(7)};
    else if(/^\d+$/.test(t.s)){
      if(/^0\d/.test(t.s))fail(t,'请用不带前导零的十进制整数。');
      k++;a={...t,kind:'num'};
    }else if(t.s.startsWith('"')){k++;a={...t,kind:'str'};}
    else if(eat('&')){a={...t,kind:'address',arg:expr(7)};}
    else{
      const id=name();
      if(eat('(')){
        const args=[];if(!is(')'))do{args.push(expr());}while(eat(','));
        take(')');a={...id,kind:'call',args};
      }else{
        const index=eat('[')?expr():null;if(index)take(']');
        a={...id,kind:'var',index};
      }
    }
    while(Object.hasOwn(prec,peek().s)&&prec[peek().s]>=min){
      const op=tokens[k++];a={...op,kind:'op',a,b:expr(prec[op.s]+1)};
    }
    return a;
  }
  function simple(){
    const t=peek();
    if(eat('int')){
      const decl=[];
      do{
        const id=name(),array=!!eat('[');let size=null,value=null;
        if(array){if(!is(']'))size=expr();take(']');}
        if(eat('=')){
          if(array){
            take('{');value=[];
            if(!is('}'))do{value.push(expr());}while(eat(',')&&!is('}'));
            take('}');
          }else value=expr();
        }
        decl.push({id,array,size,value});
      }while(eat(','));
      return loc(t,{kind:'decl',decl});
    }
    const pre=eat('++')||eat('--'),lhs=expr(7);
    if(lhs.kind==='call'&&!pre)return loc(t,{kind:'invoke',lhs});
    if(lhs.kind!=='var')fail(t,'这条语句暂时无法推演。');
    const op=pre||tokens[k++];
    if(!/^(?:[+\-*/%]?=|\+\+|--)$/.test(op.s))fail(op,'需要赋值、递增或递减操作。');
    const rhs=['++','--'].includes(op.s)?null:expr();
    return loc(t,{kind:'set',lhs,op:op.s,rhs});
  }
  function statement(){
    const t=peek();
    if(eat('{')){
      const list=[];while(!is('}'))list.push(statement());
      return {...t,kind:'block',list,last:take('}')};
    }
    if(eat('for')){
      take('(');const init=is(';')?null:simple();take(';');
      const p=peek(),test=is(';')?null:expr(),check=loc(p,{});take(';');
      const inc=is(')')?null:simple();take(')');
      return {...t,kind:'for',init,test,check,inc,body:statement()};
    }
    if(eat('if')||eat('while')){
      take('(');const test=expr();take(')');const check=loc(t,{}),body=statement();
      return {...t,kind:t.s,test,check,body,alt:t.s==='if'&&eat('else')?statement():null};
    }
    if(eat('return')||eat('break')||eat('continue')){
      const arg=t.s==='return'&&!is(';')?expr():null;
      take(';');return loc(t,{kind:t.s,arg});
    }
    if(eat(';'))return {...t,kind:'empty'};
    const cmd=simple();take(';');return cmd;
  }
  const funcs=new Map();
  while(!is('<结束>')){
    const type=eat('void')||take('int'),f=name(),args=[];
    take('(');
    if(!eat('void')&&!is(')'))do{
      eat('const');take('int');const pointer=!!eat('*'),id=name();let array=pointer;
      if(eat('[')){array=true;if(!is(']'))expr();take(']');}
      args.push({id,array});
    }while(eat(','));
    take(')');
    if(eat(';'))continue;
    if(!is('{'))fail(peek(),'请提供完整函数体。');
    if(funcs.has(f.s))fail(f,'函数重复定义。');
    funcs.set(f.s,{...f,args,type:type.s,body:statement()});
  }
  if(!funcs.size)throw Error('没有找到函数，请贴出含函数头和大括号的完整代码。');
  const entry=funcs.get('main')||[...funcs.values()].at(-1);
  const frames=[],stack=[];let reads=[],write='',output='',steps=0,scalarCount=0;
  function num(n,t){
    if(!Number.isInteger(n)||n< -2147483648||n>2147483647)fail(t,'需要有效的 32 位整数，请检查未赋值的变量或运算溢出。');
    return n;
  }
  function values(s){
    if(!s.trim())return [];
    return s.trim().split(/[\s,，]+/).map(v=>{
      if(!/^[+-]?\d+$/.test(v))fail(entry,'输入只接受用空格或逗号分隔的整数。');
      return num(Number(v),entry);
    });
  }
  const current=()=>stack.at(-1);
  function tick(t){
    if(++steps>25000||frames.length>=2000)fail(t,'超过 2,000 步或推演预算。请缩短输入，检查循环能否结束。');
  }
  function snap(t,why){
    tick(t);
    const state=Object.create(null);
    for(const scope of current().scopes)for(const [id,x] of scope)state[id]=Array.isArray(x)?x.slice():x;
    if(Object.keys(state).length>32||Object.values(state).flat().length>144)fail(t,'可见变量太多，请拆成更小的函数。');
    frames.push({line:t.line,col:t.col,end:t.end,why,state,reads:[...new Set(reads)],write,output,scope:stack.map(x=>x.f.s).join(' → ')});
    reads=[];write='';
  }
  function calc(op,a,b,t){
    num(a,t);num(b,t);
    if((op==='/'||op==='%')&&b===0)fail(t,'除数为零，不能继续。');
    switch(op){
      case '+':return num(a+b,t);case '-':return num(a-b,t);case '*':return num(a*b,t);
      case '/':return num(Math.trunc(a/b),t);case '%':return num(a%b,t);
      case '<':return +(a<b);case '>':return +(a>b);case '<=':return +(a<=b);case '>=':return +(a>=b);
      case '==':return +(a===b);case '!=':return +(a!==b);case '&&':return +(a&&b?1:0);case '||':return +(a||b?1:0);
      default:fail(t,'不支持此运算。');
    }
  }
  function ref(t){
    if(t.kind!=='var')fail(t,'需要整数变量或数组元素。');
    const store=current().scopes.findLast(m=>m.has(t.s));
    if(!store)fail(t,'找不到变量 '+t.s+'，请检查声明和作用域。');
    const v=store.get(t.s);
    if(!t.index)return {id:t.s,get:()=>store.get(t.s),put:x=>store.set(t.s,x)};
    const i=num(evaluate(t.index),t);
    if(!Array.isArray(v))fail(t,'这里需要数组。');
    if(i<0||i>=v.length)fail(t,t.s+'['+i+'] 越界，合法下标是 0 到 '+(v?.length-1)+'。');
    return {id:t.s+'['+i+']',get:()=>v[i],put:x=>v[i]=x};
  }
  let detail='';
  function evaluate(t){
    tick(t);
    if(t.kind==='var'){
      const r=ref(t),v=r.get();reads.push(r.id);
      if(v===null)fail(t,r.id+' 尚未赋值，不能读取。');
      return v;
    }
    if(t.kind==='num')return num(Number(t.s),t);
    if(t.kind==='unary'){
      const a=num(evaluate(t.arg),t);
      return num(t.s==='-'?-a:t.s==='!'?+!a:a,t);
    }
    if(t.kind==='op'){
      const a=num(evaluate(t.a),t);
      if(t.s==='&&'&&!a||t.s==='||'&&a){detail='左边已决定结果，跳过右边';return +!!a;}
      const b=num(evaluate(t.b),t),v=calc(t.s,a,b,t);
      detail=a+' '+t.s+' '+b;return v;
    }
    if(t.kind!=='call')fail(t,'只能在 printf 或 scanf 中使用格式串和地址。');
    if(t.s==='printf'||t.s==='scanf')return io(t);
    if(t.s==='sizeof'){
      const arg=t.args[0];
      if(t.args.length!==1||arg?.kind!=='var')fail(t,'仅支持 sizeof(变量) 和 sizeof(数组元素)。');
      const v=ref(arg).get();
      if(Array.isArray(v)&&current().f.args.some(x=>x.id.s===arg.s))fail(t,'数组形参的 sizeof 依赖指针宽度。');
      return Array.isArray(v)?v.length*4:4;
    }
    const f=funcs.get(t.s);if(!f)fail(t,'暂不支持调用 '+t.s+'。');
    const args=t.args.map(evaluate),saved=reads;reads=[];
    const result=call(f,args,t);reads=saved;
    return result;
  }
  const parts=input.trim().split(/[;；]/),stdin=entry.s==='main'?values(input):[];
  let cursor=0;
  function io(t){
    const [fmt,...args]=t.args;
    if(fmt?.kind!=='str')fail(t,'需要格式字符串。');
    let pattern;try{pattern=JSON.parse(fmt.s);}catch{fail(t,'格式字符串暂不支持。');}
    if(pattern.replace(/%%|%d/g,'').includes('%'))fail(t,'暂只支持 %d 格式。');
    let i=0;
    if(t.s==='scanf'){
      if(!/^(?:\s*%d\s*)+$/.test(pattern)||pattern.match(/%d/g).length!==args.length)fail(t,'scanf 只支持空格分隔的 %d。');
      for(const a of args){
        if(a.kind!=='address')fail(t,'请检查 scanf 中的 &。');
        const r=ref(a.arg);if(Array.isArray(r.get())||cursor>=stdin.length)fail(t,'请为每个 scanf 提供一个输入整数。');
        write=r.id;r.put(stdin[cursor++]);
      }
      detail='读入 '+stdin.slice(cursor-args.length,cursor).join('、');return args.length;
    }
    const s=pattern.replace(/%%|%d/g,x=>{
      if(x==='%%')return '%';
      if(!args[i])fail(t,'printf 缺少参数。');
      return String(num(evaluate(args[i++]),t));
    });
    if(i!==args.length)fail(t,'printf 参数个数不匹配。');
    output+=s;if(output.length>1500)fail(t,'输出过长。');
    detail='输出 '+JSON.stringify(s);return s.length;
  }
  function check(c,inside,outside){
    detail='';
    const ok=c.test?num(evaluate(c.test),c):1;
    snap(c.check,((c.test?.kind==='op'&&detail)||'条件值 '+ok)+(ok?' 成立，'+inside:' 不成立，'+outside)+'。');
    return ok;
  }
  function run(c){
    tick(c);
    const scopes=current().scopes;
    switch(c.kind){
      case 'block':{
        scopes.push(new Map());let flow;
        for(const s of c.list){flow=run(s);if(flow)break;}
        scopes.pop();return flow;
      }
      case 'empty':return;
      case 'decl':{
        const names=[];
        for(const {id,array,size,value} of c.decl){
          const env=scopes.at(-1);
          if(env.has(id.s))fail(id,'重复声明 '+id.s);
          let v=null;env.set(id.s,null);
          if(array){
            const n=size?num(evaluate(size),id):value?.length;
            if(!(n>=1&&n<=64)||value?.length>n)fail(id,'数组长度须为 1 至 64，且不能少于初始值个数。');
            v=Array(n).fill(value?0:null);
            if(value)value.forEach((expr,i)=>v[i]=num(evaluate(expr),expr));
          }else if(value)v=num(evaluate(value),id);
          env.set(id.s,v);names.push(id.s+(array?'（'+v.length+' 个位置）':v===null?'（待赋值）':' = '+v));
        }
        snap(c,'声明 '+names.join('、')+'。');return;
      }
      case 'set':{
        const r=ref(c.lhs),old=r.get();if(Array.isArray(old))fail(c,'不能整体赋值给数组。');
        const b=c.rhs?num(evaluate(c.rhs),c):1;
        const v=c.op==='='?b:calc(c.op[0],old,b,c);
        r.put(v);write=r.id;
        const info=old===null?'首次赋值为 '+v:(old===v?'仍为 '+v:'从 '+old+' 变成 '+v);
        const sourceId=c.rhs?.kind==='var'&&c.op==='='?reads.at(-1):'';
        let why=r.id+' '+info+'。'+(sourceId?'取值来自 '+sourceId+'。':'');
        const last=frames.at(-1);
        if(sourceId&&old!==null&&old!==v&&last?.write&&last.reads.includes(r.id)&&last.state[last.write]===old)
          why+='原来的 '+old+' 还保存在 '+last.write+' 里。';
        snap(c,why);
        return;
      }
      case 'invoke':{
        detail='';const result=evaluate(c.lhs);
        snap(c,['printf','scanf'].includes(c.lhs.s)?detail:'回到 '+current().f.s+'，'+c.lhs.s+' 调用完成。');return;
      }
      case 'if':if(check(c,'进入分支',c.alt?'进入 else':'跳过这个分支'))return run(c.body);else if(c.alt)return run(c.alt);return;
      case 'while':case 'for':{
        scopes.push(new Map());if(c.init)run(c.init);
        let flow;
        while(check(c,'进入循环','结束这一层循环')){
          const r=run(c.body);if(r?.kind==='return'){flow=r;break;}
          if(r?.kind==='break')break;
          if(c.inc)run(c.inc);
        }
        scopes.pop();return flow;
      }
      case 'break':case 'continue':snap(c,c.kind==='break'?'退出这一层循环。':'跳过本轮剩余语句，准备下一轮。');return {kind:c.kind};
      case 'return':{
        const val=c.arg?num(evaluate(c.arg),c):undefined;
        snap(c,val===undefined?'函数返回。':'返回 '+val+'。');return {kind:'return',val};
      }
    }
  }
  function call(f,args,t){
    if(stack.length>=24)fail(t,'函数嵌套超过 24 层，请检查递归终止条件。');
    if(args.length!==f.args.length)fail(t,f.s+' 的参数个数不匹配。');
    const bindings=new Map();
    f.args.forEach(({id,array},i)=>{
      if(array!==Array.isArray(args[i]))fail(t,'请核对 '+id.s+' 的参数类型。');
      if(bindings.has(id.s))fail(id,'重复的形参名。');
      if(!array)num(args[i],t);bindings.set(id.s,args[i]);
    });
    stack.push({f,scopes:[bindings]});
    snap(f,'进入 '+f.s+'。'+(bindings.size?'参数已就位，先看初始值。':'接下来从函数体开始。'));
    let flow;
    for(const c of f.body.list){flow=run(c);if(flow)break;}
    if(flow&&flow.kind!=='return')fail(f,'break 或 continue 需要位于循环内。');
    if(!flow){
      if(f.type==='int'&&f.s!=='main')fail(f,'未返回整数，请检查 return。');
      snap(f.body.last,'执行结束，图中保留最后的状态。');
    }else if((f.type==='int')!==(flow.val!==undefined))fail(f,'返回值与函数声明不匹配。');
    stack.pop();return flow?.val;
  }
  const arrayCount=entry.args.filter(a=>a.array).length;
  if(arrayCount>1)fail(entry,'单独演示函数时只接受一个数组形参，多数组请提供 main 调用。');
  const arr=arrayCount?values(parts[0]):[];
  if(arrayCount&&(!arr.length||arr.length>64))fail(entry,'请提供 1 至 64 个数组元素。');
  const nums=entry.s==='main'?[]:values(parts[arrayCount]||'');
  if(parts.length>arrayCount+1)fail(entry,'输入格式为数组元素；其余整数形参。');
  const args=entry.args.map(({id,array})=>{
    if(array)return arr;
    const v=nums[scalarCount++];
    if(v!==undefined)return v;
    if(arrayCount&&/^(n|len|length|size|count)$/i.test(id.s))return arr.length;
    fail(id,'缺少形参 '+id.s+'。'+(arrayCount?'在数组后加分号，依序填入所有整数形参。':'依序填入整数形参。'));
  });
  if(nums.length>scalarCount)fail(entry,'整数形参过多，请检查输入。');
  call(entry,args,entry);
  if(cursor<stdin.length)fail(entry,'main 有未使用的输入。若数组已写在代码里，请清空输入框。');
  return {title:entry.s,source,frames};
}
if(typeof module!=='undefined')module.exports=traceC;
