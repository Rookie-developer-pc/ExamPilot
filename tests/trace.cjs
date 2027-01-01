const trace=require('../web/code/engine.js'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const js=fs.readFileSync(path.join(__dirname,'../web/code/view.js'),'utf8');
// Extract just the first fixture, without evaluating the browser program.
const sort=js.split("['冒泡排序','5 2 4',[")[1].split(']]')[0].trim().split('\n').map(s=>s.trim().replace(/^'|'[,]?$/g,'')).join('\n');
const run=(s,input='')=>trace(s,input).frames;
const a=run(sort,'5 2 4');
assert.equal(a.length,28);
assert.deepEqual(a.slice(7,10).map(f=>[f.line,f.state.A,f.state.temp,f.write]),[
  [6,[5,2,4],5,'temp'],[7,[2,2,4],5,'A[0]'],[8,[2,5,4],5,'A[1]']]);
assert.match(a[8].why,/还保存在 temp/);
assert.deepEqual(a.at(-1).state.A,[2,4,5]);
assert.equal(a.filter(f=>f.line===5).length,3);
let trials=0;
function check(prefix){
 if(prefix.length){
   const fs=run(sort,prefix.join(' '));
   assert.deepEqual(fs.at(-1).state.A,[...prefix].sort((a,b)=>a-b));
   assert.deepEqual(fs[0].state.A,prefix);
   trials++;
 }
 if(prefix.length<5)for(const x of [-3,0,1])check([...prefix,x]);
}
check([]);
assert.equal(run(sort,'1 2 3').filter(f=>f.write.startsWith('A[')).length,0);
const program='#include <stdio.h>\nint sq(int a){return a*a;}\nint main(void){int x;scanf("%d",&x);printf("%d",sq(x));return 0;}';
assert.equal(run(program,'-5').at(-1).output,'25');
assert.equal(run('int f(int n){if(n<2)return 1;return n*f(n-1);}','6').at(-1).why,'返回 720。');
assert.equal(run('int main(){int a[]={1,2,3,4}; int i=0,s=0; while(i<4){i++;if(i==2)continue;if(i==4)break;s+=a[i-1];}return s;}').at(-1).why,'返回 4。');
assert.equal(run('int main(){int n=0; if(n && 1/n) return 1;else return -7/2;}').at(-1).why,'返回 -3。');
assert.equal(run('int main(){int x=1; {int x=2; x++;} return x;}').at(-1).state.x,1);
assert.equal(run('int main(){int a[4]={1,2};return sizeof(a)/sizeof(a[0]);}').at(-1).why,'返回 4。');
assert.equal(run('int main(){int x=0;for(int i=0;i<5;++i){x+=i;}return x;}').at(-1).state.x,10);
const invalid=[
 ['int main(){int a[3];a[-1]=0;}',/越界/],
 ['int main(){int x;return x;}',/尚未赋值/],
 ['int main(){return 3/0;}',/除数为零/],
 ['int main(){for (;;) {}}',/预算/],
 ['int main(){return main();}',/24 层/],
 ['int main(){ int a[65];}',/64/],
 ['int main(){int a; scanf("%d",&a);}',/scanf/],
 ['int main(){return 2147483647+1;}',/溢出/],
 ['int main(){system("test");}',/暂不支持/],
 ['int main(){return 0;',/行/],
 ['print(2)',/第 1 行/]
];
for(const [code,re] of invalid)assert.throws(()=>run(code),re);
console.log('PASS',trials,'sort arrays, swap snapshots, program flow, recursion, I/O and',invalid.length,'error cases');
