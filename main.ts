import*as fs from'node:fs';
const{MAKEFUN_INPUT_DIR:I='/input',MAKEFUN_OUTPUT_DIR:O='/output'}=process.env;
const E=c=>({e:c}),isE=v=>v?.e,fl=Math.floor;
const V=E('#VALUE!'),A=E('#N/A'),G=E('#REF!'),U=E('#NUM!'),D=E('#DIV/0!'),Y=E('#NAME?'),C=E('#CIRC!');
const TOK=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?\d+(?::\$?[A-Z]\$?\d+)?)(?![A-Za-z0-9_.(])|([A-Za-z_][A-Za-z0-9_.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
const at=s=>[s.charCodeAt(0)-64,+s.slice(1)];
function parse(src){
const ts=[];let m;TOK.lastIndex=0;
while(TOK.lastIndex<src.length&&(m=TOK.exec(src)))ts.push(m);
let i=0;
const op=v=>ts[i]?.[5]===v;
const bin=(n,o)=>()=>{let a=n();while(ts[i]&&o.includes(ts[i][5]))a=['b',ts[i++][5],a,n()];return a};
const prim=()=>{
const t=ts[i++];
if(t[1])return['l',+t[1]];
if(t[2])return['l',t[2].slice(1,-1).replaceAll('""','"')];
if(t[3]){const[p,q=p]=t[3].replaceAll('$','').split(':').map(at);return p===q?['g',p[0],p[1],p[0],p[1]]:['g',Math.min(p[0],q[0]),Math.min(p[1],q[1]),Math.max(p[0],q[0]),Math.max(p[1],q[1]),1]}
if(t[4]){const w=t[4].toUpperCase(),a=[];if(!op('('))return w==='TRUE'?['l',!0]:w==='FALSE'?['l',!1]:['w',w];for(i++;!op(')');op(',')&&i++)a.push(c());i++;return['f',w,a]}
const e=c();i++;return e};
const un=()=>(op('-')||op('+')?['n',ts[i++][5],un()]:prim());
const pct=()=>{let a=un();for(;op('%');i++)a=['p',a];return a};
let c=pct;for(const o of[['^'],['*','/'],['+','-'],['&'],['=','<>','<','>','<=','>=']])c=bin(c,o);
return c()}
const days=(y,m,d)=>Date.UTC(y,m-1,d)/864e5+25569;
const civil=s=>new Date((s-25569)*864e5).toISOString().slice(0,10).split('-').map(Number);
function workbook(text){
const cells={},order=[];
for(const line of text.split('\n')){
if(!line)continue;
const[g,s]=line.split('\t'),[c,r]=at(g),x={c,r};
if(s[0]==='=')x.a=parse(s.slice(1)),order.push(g);
else x.v=s[0]==="'"?s.slice(1):s==='TRUE'?!0:s==='FALSE'?!1:/^-?\d+(\.\d+)?$/.test(s)?+s:s;
cells[r*32+c]=x}
const fm=Object.values(cells).filter(x=>x.a);
const nm=(n,rs)=>{if(n[0]==='g')rs.push(n);else for(const a of n[0]==='b'?[n[2],n[3]]:n[0]==='f'?n[2]:n[0]==='n'?[n[2]]:n[0]==='p'?[n[1]]:[])nm(a,rs)};
for(const f of fm){const rs=[];nm(f.a,rs);const out=new Set();for(const q of rs)for(const g of fm)if(g.c>=q[1]&&g.c<=q[3]&&g.r>=q[2]&&g.r<=q[4])out.add(g);f.d=[...out]}
const circ=new Set();
{let n=0;const st=[];
const visit=v=>{
v.i=v.l=n++;st.push(v);v.o=1;
for(const w of v.d){if(w.i===undefined){visit(w);v.l=Math.min(v.l,w.l)}else if(w.o)v.l=Math.min(v.l,w.i)}
if(v.l===v.i){const cp=[];let w;do{w=st.pop();w.o=0;cp.push(w)}while(w!==v);if(cp.length>1||v.d.includes(v))for(const x of cp)circ.add(x)}};
for(const f of fm)if(f.i===undefined)visit(f)}
const get=(c,r)=>{const x=cells[r*32+c];return!x?null:!x.a?x.v:circ.has(x)?C:x.v===undefined?(x.v=ev(x.a),x.v===null?(x.v=0):x.v):x.v};
const NT=/^\s*([+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
const toN=v=>{
if(typeof v!='string')return typeof v=='number'?v:v===null?0:isE(v)?v:v?1:0;
const m=NT.exec(v);
return m?m[2]==='%'?+m[1]/100:+m[1]:V};
const toT=v=>typeof v=='string'?v:v===null?'':isE(v)?v:typeof v=='boolean'?(v?'TRUE':'FALSE'):v===0?'0':''+(+v.toPrecision(15));
const toB=v=>typeof v=='boolean'?v:isE(v)?v:v===null?!1:typeof v=='number'?v!==0:(v=v.toUpperCase())==='TRUE'?!0:v==='FALSE'?!1:V;
const fin=x=>isFinite(x)?x:U;
const wh=v=>isE(v)?v:Math.trunc(v);
const rk=v=>typeof v=='number'?0:typeof v=='string'?1:2;
const ord=(a,b)=>{
if(a===null)a=typeof b=='number'?0:typeof b=='string'?'':!1;
if(b===null)b=typeof a=='number'?0:typeof a=='string'?'':!1;
const x=rk(a),y=rk(b);
return x!==y?x<y?-1:1:x===1?(a=a.toLowerCase())<(b=b.toLowerCase())?-1:a>b?1:0:(a=Number(a))<(b=Number(b))?-1:a>b?1:0};
const R=n=>n[0]==='g'?n.slice(1):null;
const all=q=>{const o=[];for(let r=q[1];r<=q[3];r++)for(let c=q[0];c<=q[2];c++)o.push(get(c,r));return o};
const nums=a=>{
const o=[];
for(const n of a){const q=R(n);
if(q!==null){for(const v of all(q)){if(isE(v))return v;if(v===+v)o.push(v)}}
else{const v=toN(ev(n));if(isE(v))return v;o.push(v)}}
return o};
const look=(v,l,t)=>{
let f=-1;
for(let k=0;k<l.length;k++){const x=l[k];
if(x===null||isE(x)||rk(x)!==rk(v))continue;
const o=ord(x,v);
if(t===0){if(o===0)return k}
else if(t===1?o<=0:o>=0)f=k;
else break}
return f};
const cnt=(a,l,h)=>a.length>=l&&a.length<=h;
const F={
SUM:a=>{const x=nums(a);return isE(x)?x:fin(x.reduce((s,v)=>s+v,0))},
AVERAGE:a=>{const x=nums(a);if(isE(x))return x;if(!x.length)return D;return fin(x.reduce((s,v)=>s+v,0)/x.length)},
MIN:a=>{const x=nums(a);return isE(x)?x:x.length?x.reduce((m,v)=>v<m?v:m):0},
MAX:a=>{const x=nums(a);return isE(x)?x:x.length?x.reduce((m,v)=>v>m?v:m):0},
COUNT:a=>{let n=0;for(const x of a){const q=R(x);if(q!==null){for(const v of all(q))n+=v===+v;continue}const v=ev(x);n+=v===+v||typeof v=='boolean'||(typeof v=='string'&&!isE(toN(v)))}return n},
IF:a=>{if(!cnt(a,2,3))return V;const c=toB(ev(a[0]));if(isE(c))return c;return c?ev(a[1]):a.length===3?ev(a[2]):!1},
VLOOKUP:a=>{if(!cnt(a,3,4))return V;const v=ev(a[0]);if(isE(v))return v;if(v===null)return A;const q=R(a[1]);if(q===null)return V;const c=wh(toN(ev(a[2])));if(isE(c))return c;const p=a.length===4?toB(ev(a[3])):!0;if(isE(p))return p;if(c<1)return V;if(c>q[2]-q[0]+1)return G;const k=look(v,all([q[0],q[1],q[0],q[3]]),p?1:0);return k<0?A:get(q[0]+c-1,q[1]+k)},
INDEX:a=>{if(!cnt(a,2,3))return V;const q=R(a[0]);if(q===null)return V;let r=wh(toN(ev(a[1])));if(isE(r))return r;let c=1;if(a.length===3){c=wh(toN(ev(a[2])));if(isE(c))return c}else if(q[1]===q[3]&&q[2]>q[0]){c=r;r=1}if(r<1||c<1)return V;if(r>q[3]-q[1]+1||c>q[2]-q[0]+1)return G;return get(q[0]+c-1,q[1]+r-1)},
MATCH:a=>{if(!cnt(a,2,3))return V;const v=ev(a[0]);if(isE(v))return v;if(v===null)return A;const q=R(a[1]);if(q===null)return V;let t=1;if(a.length===3){t=wh(toN(ev(a[2])));if(isE(t))return t;t=Math.sign(t)}if(q[1]!==q[3]&&q[0]!==q[2])return A;const k=look(v,all(q),t);return k<0?A:k+1},
CONCAT:a=>{let s='';for(const x of a){const q=R(x);for(const v of q!==null?all(q):[ev(x)]){const t=toT(v);if(isE(t))return t;s+=t}}return s},
LEFT:a=>side(a,1),
RIGHT:a=>side(a,0),
LEN:a=>{if(!cnt(a,1,1))return V;const t=toT(ev(a[0]));return isE(t)?t:t.length},
DATE:a=>{if(!cnt(a,3,3))return V;const p=[];for(const x of a){const v=wh(toN(ev(x)));if(isE(v))return v;p.push(v)}if(p[0]<1900||p[0]>9999)return U;const mo=p[0]*12+(p[1]-1),yy=fl(mo/12),s=days(yy,mo-yy*12+1,1)+p[2]-1;return s<61||s>2958465?U:s},
YEAR:a=>part(a,0),
MONTH:a=>part(a,1),
DAY:a=>part(a,2)};
function side(a,l){
if(!cnt(a,1,2))return V;
const t=toT(ev(a[0]));if(isE(t))return t;
const n=a.length===2?wh(toN(ev(a[1]))):1;
if(isE(n))return n;
if(n<0)return V;
return l?t.slice(0,n):n===0?'':t.slice(-n)}
function part(a,k){
if(!cnt(a,1,1))return V;
let n=toN(ev(a[0]));if(isE(n))return n;
n=fl(n);
if(n<61||n>2958465)return U;
return civil(n)[k]}
function ev(n){
const k=n[0];
if(k==='l')return n[1];
if(k==='g')return n.length>5?V:get(n[1],n[2]);
if(k==='w')return Y;
if(k==='n'){const v=ev(n[2]);if(n[1]==='+')return v;const x=toN(v);return isE(x)?x:x===0?0:-x}
if(k==='p'){const x=toN(ev(n[1]));return isE(x)?x:x/100}
if(k==='f'){const f=F[n[1]];return f?f(n[2]):Y}
return bn(n[1],ev(n[2]),ev(n[3]))}
function bn(op,a,b){
if(op==='&'){const s=toT(a);if(isE(s))return s;const t=toT(b);return isE(t)?t:s+t}
if('<=>'.includes(op[0])){
if(isE(a))return a;if(isE(b))return b;
const o=ord(a,b);
return op==='='?o===0:op==='<>'?o!==0:op==='<'?o<0:op==='>'?o>0:op==='<='?o<=0:o>=0}
const x=toN(a);if(isE(x))return x;
const y=toN(b);if(isE(y))return y;
if(op==='+')return fin(x+y);
if(op==='-')return fin(x-y);
if(op==='*')return fin(x*y);
if(op==='/')return y===0?D:fin(x/y);
if(x===0&&y===0)return U;
if(x===0&&y<0)return D;
const p=x**y;
return p!==p?U:fin(p)}
const fmt=v=>isE(v)?v.e:typeof v=='boolean'?(v?'TRUE':'FALSE'):typeof v=='string'?JSON.stringify(v):String(v);
return order.map(g=>g+'\t'+fmt(get(g.charCodeAt(0)-64,+g.slice(1)))+'\n').join('')}
for(const id of fs.readdirSync(I).sort()){
fs.mkdirSync(O+'/'+id,{recursive:!0});
fs.writeFileSync(O+'/'+id+'/values.txt',workbook(fs.readFileSync(I+'/'+id+'/workbook.txt','utf8')))}
