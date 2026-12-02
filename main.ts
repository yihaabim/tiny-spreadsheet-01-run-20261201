import{mkdirSync,readdirSync,readFileSync,writeFileSync}from'node:fs';
import{join}from'node:path';
const I=process.env.MAKEFUN_INPUT_DIR??'/input',O=process.env.MAKEFUN_OUTPUT_DIR??'/output';
const E=c=>({e:c}),isE=v=>v!=null&&typeof v=='object'&&typeof v.e=='string',fl=Math.floor;
const TOK=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)(?![A-Za-z0-9_.(])|([A-Za-z_][A-Za-z0-9_.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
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
if(t[3]){const[p,q=p]=t[3].replaceAll('$','').split(':').map(at);return p===q?['r',p[0],p[1]]:['g',Math.min(p[0],q[0]),Math.min(p[1],q[1]),Math.max(p[0],q[0]),Math.max(p[1],q[1])]}
if(t[4]){const w=t[4].toUpperCase(),a=[];if(!op('('))return w==='TRUE'?['l',!0]:w==='FALSE'?['l',!1]:['w',w];for(i++;!op(')');op(',')&&i++)a.push(cmp());i++;return['f',w,a]}
const e=cmp();i++;return e};
const un=()=>(op('-')||op('+')?['n',ts[i++][5],un()]:prim());
const pct=()=>{let a=un();for(;op('%');i++)a=['p',a];return a};
const cmp=bin(bin(bin(bin(bin(pct,['^']),['*','/']),['+','-']),['&']),['=','<>','<','>','<=','>=']);
return cmp()}
const days=(y,m,d)=>{y-=m<=2?1:0;const e=fl(y/400),o=y-e*400;return e*146097+o*365+fl(o/4)-fl(o/100)+fl((153*(m+(m>2?-3:9))+2)/5)+d-1-719468};
const civil=z=>{z+=719468;const e=fl(z/146097),d=z-e*146097,o=fl((d-fl(d/1460)+fl(d/36524)-fl(d/146096))/365),y=d-(365*o+fl(o/4)-fl(o/100)),p=fl((5*y+2)/153),m=p+(p<10?3:-9);return[o+e*400+(m<=2?1:0),m,y-fl((153*p+2)/5)+1]};
const EP=days(1899,12,30);
function workbook(text){
const cells=new Map(),order=[];
for(const line of text.split('\n')){
if(!line)continue;
const t=line.indexOf('\t'),s=line.slice(t+1),[c,r]=at(line.slice(0,t)),x={c,r};
if(s[0]==='=')x.a=parse(s.slice(1)),order.push(line.slice(0,t));
else x.v=s[0]==="'"?s.slice(1):s==='TRUE'?!0:s==='FALSE'?!1:/^-?\d+(\.\d+)?$/.test(s)?+s:s;
cells.set(r*32+c,x)}
const fs=[...cells.values()].filter(x=>x.a),deps=new Map();
const nm=(n,ss,rs)=>{
if(n[0]==='r')ss.push(n);
else if(n[0]==='g')rs.push(n);
else if(n[0]==='b')nm(n[2],ss,rs),nm(n[3],ss,rs);
else if(n[0]==='n')nm(n[2],ss,rs);
else if(n[0]==='p')nm(n[1],ss,rs);
else if(n[0]==='f')for(const a of n[2])nm(a,ss,rs)};
for(const f of fs){
const ss=[],rs=[];nm(f.a,ss,rs);const out=new Set();
for(const s of ss){const g=cells.get(s[2]*32+s[1]);if(g&&g.a)out.add(g)}
for(const q of rs)for(const g of fs)if(g.c>=q[1]&&g.c<=q[3]&&g.r>=q[2]&&g.r<=q[4])out.add(g);
deps.set(f,[...out])}
const circ=new Set();
{let n=0;const ix=new Map(),lo=new Map(),st=[],on=new Set();
const visit=v=>{
ix.set(v,n);lo.set(v,n);n++;st.push(v);on.add(v);
for(const w of deps.get(v)){if(!ix.has(w)){visit(w);lo.set(v,Math.min(lo.get(v),lo.get(w)))}else if(on.has(w))lo.set(v,Math.min(lo.get(v),ix.get(w)))}
if(lo.get(v)===ix.get(v)){const cp=[];let w;do{w=st.pop();on.delete(w);cp.push(w)}while(w!==v);if(cp.length>1||deps.get(v).includes(v))for(const x of cp)circ.add(x)}};
for(const f of fs)if(!ix.has(f))visit(f)}
const get=(c,r)=>{
const x=cells.get(r*32+c);
if(!x)return null;
if(!x.a)return x.v;
if(circ.has(x))return E('#CIRC!');
if(x.v===undefined)x.v=res(ev(x.a));
return x.v};
const res=v=>v===null?0:v===undefined?E('#VALUE!'):v;
const NT=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
const toN=v=>{
if(typeof v=='number')return v;
if(v===null)return 0;
if(isE(v))return v;
if(typeof v=='boolean')return v?1:0;
const m=NT.exec(v);
return m===null?E('#VALUE!'):m[2]==='%'?+m[1]/100:+m[1]};
const nT=n=>n===0?'0':String(Number(n.toPrecision(15)));
const toT=v=>{
if(typeof v=='string')return v;
if(v===null)return'';
if(isE(v))return v;
if(typeof v=='boolean')return v?'TRUE':'FALSE';
return nT(v)};
const toB=v=>{
if(typeof v=='boolean')return v;
if(isE(v))return v;
if(v===null)return!1;
if(typeof v=='number')return v!==0;
const u=v.toUpperCase();
return u==='TRUE'?!0:u==='FALSE'?!1:E('#VALUE!')};
const fin=x=>Number.isFinite(x)?x:E('#NUM!');
const wh=v=>isE(v)?v:Math.trunc(v);
const rk=v=>typeof v=='number'?0:typeof v=='string'?1:2;
const ord=(a,b)=>{
if(a===null||b===null){
if(a===null&&b===null)return 0;
if(a===null)a=typeof b=='number'?0:typeof b=='string'?'':!1;
else b=typeof a=='number'?0:typeof a=='string'?'':!1}
const x=rk(a),y=rk(b);
if(x!==y)return x<y?-1:1;
if(x===1){const u=a.toLowerCase(),w=b.toLowerCase();return u<w?-1:u>w?1:0}
const p=Number(a),q=Number(b);
return p<q?-1:p>q?1:0};
const same=(a,b)=>a!==null&&b!==null&&!isE(a)&&!isE(b)&&rk(a)===rk(b);
const R=n=>n[0]==='r'?[n[1],n[2],n[1],n[2]]:n[0]==='g'?n.slice(1):null;
const all=q=>{const o=[];for(let r=q[1];r<=q[3];r++)for(let c=q[0];c<=q[2];c++)o.push(get(c,r));return o};
const nums=a=>{
const o=[];
for(const n of a){const q=R(n);
if(q!==null){for(const v of all(q)){if(isE(v))return v;if(typeof v=='number')o.push(v)}}
else{const v=toN(ev(n));if(isE(v))return v;o.push(v)}}
return o};
const look=(v,l,t)=>{
let f=-1;
for(let k=0;k<l.length;k++){const x=l[k];
if(!same(x,v))continue;
const o=ord(x,v);
if(t===0){if(o===0)return k}
else if(t===1?o<=0:o>=0)f=k;
else break}
return f};
const cnt=(a,l,h)=>a.length>=l&&a.length<=h;
const F={
SUM:a=>{const x=nums(a);if(isE(x))return x;let s=0;for(const v of x)s+=v;return fin(s)},
AVERAGE:a=>{const x=nums(a);if(isE(x))return x;if(!x.length)return E('#DIV/0!');let s=0;for(const v of x)s+=v;return fin(s/x.length)},
MIN:a=>{const x=nums(a);if(isE(x))return x;let m=x.length?x[0]:0;for(const v of x)if(v<m)m=v;return m},
MAX:a=>{const x=nums(a);if(isE(x))return x;let m=x.length?x[0]:0;for(const v of x)if(v>m)m=v;return m},
COUNT:a=>{let n=0;for(const x of a){const q=R(x);if(q!==null){for(const v of all(q))if(typeof v=='number')n++;continue}const v=ev(x);if(typeof v=='number')n++;else if(typeof v=='boolean'||(typeof v=='string'&&!isE(toN(v))))n++}return n},
IF:a=>{if(!cnt(a,2,3))return E('#VALUE!');const c=toB(ev(a[0]));if(isE(c))return c;return c?ev(a[1]):a.length===3?ev(a[2]):!1},
VLOOKUP:a=>{if(!cnt(a,3,4))return E('#VALUE!');const v=ev(a[0]);if(isE(v))return v;if(v===null)return E('#N/A');const q=R(a[1]);if(q===null)return E('#VALUE!');const c=wh(toN(ev(a[2])));if(isE(c))return c;const p=a.length===4?toB(ev(a[3])):!0;if(isE(p))return p;if(c<1)return E('#VALUE!');if(c>q[2]-q[0]+1)return E('#REF!');const k=look(v,all([q[0],q[1],q[0],q[3]]),p?1:0);return k<0?E('#N/A'):get(q[0]+c-1,q[1]+k)},
INDEX:a=>{if(!cnt(a,2,3))return E('#VALUE!');const q=R(a[0]);if(q===null)return E('#VALUE!');let r=wh(toN(ev(a[1])));if(isE(r))return r;let c=1;if(a.length===3){c=wh(toN(ev(a[2])));if(isE(c))return c}else if(q[1]===q[3]&&q[2]>q[0]){c=r;r=1}if(r<1||c<1)return E('#VALUE!');if(r>q[3]-q[1]+1||c>q[2]-q[0]+1)return E('#REF!');return get(q[0]+c-1,q[1]+r-1)},
MATCH:a=>{if(!cnt(a,2,3))return E('#VALUE!');const v=ev(a[0]);if(isE(v))return v;if(v===null)return E('#N/A');const q=R(a[1]);if(q===null)return E('#VALUE!');let t=1;if(a.length===3){t=wh(toN(ev(a[2])));if(isE(t))return t;t=Math.sign(t)}if(q[1]!==q[3]&&q[0]!==q[2])return E('#N/A');const k=look(v,all(q),t);return k<0?E('#N/A'):k+1},
CONCAT:a=>{let s='';for(const x of a){const q=R(x);for(const v of q!==null?all(q):[ev(x)]){const t=toT(v);if(isE(t))return t;s+=t}}return s},
LEFT:a=>side(a,1),
RIGHT:a=>side(a,0),
LEN:a=>{if(!cnt(a,1,1))return E('#VALUE!');const t=toT(ev(a[0]));return isE(t)?t:t.length},
DATE:a=>{if(!cnt(a,3,3))return E('#VALUE!');const p=[];for(const x of a){const v=wh(toN(ev(x)));if(isE(v))return v;p.push(v)}const[y,m,d]=p;if(y<1900||y>9999)return E('#NUM!');const mo=y*12+(m-1),yy=fl(mo/12),s=days(yy,mo-yy*12+1,1)+(d-1)-EP;return s<61||s>2958465?E('#NUM!'):s},
YEAR:a=>part(a,0),
MONTH:a=>part(a,1),
DAY:a=>part(a,2)};
function side(a,l){
if(!cnt(a,1,2))return E('#VALUE!');
const t=toT(ev(a[0]));if(isE(t))return t;
const n=a.length===2?wh(toN(ev(a[1]))):1;
if(isE(n))return n;
if(n<0)return E('#VALUE!');
return l?t.slice(0,n):n===0?'':t.slice(-n)}
function part(a,k){
if(!cnt(a,1,1))return E('#VALUE!');
let n=toN(ev(a[0]));if(isE(n))return n;
n=fl(n);
if(n<61||n>2958465)return E('#NUM!');
return civil(n+EP)[k]}
function ev(n){
const k=n[0];
if(k==='l')return n[1];
if(k==='r')return get(n[1],n[2]);
if(k==='g')return E('#VALUE!');
if(k==='w')return E('#NAME?');
if(k==='n'){const v=ev(n[2]);if(n[1]==='+')return v;const x=toN(v);return isE(x)?x:x===0?0:-x}
if(k==='p'){const x=toN(ev(n[1]));return isE(x)?x:x/100}
if(k==='f'){const f=Object.hasOwn(F,n[1])?F[n[1]]:0;return f?f(n[2]):E('#NAME?')}
return bn(n[1],ev(n[2]),ev(n[3]))}
function bn(op,a,b){
if(op==='&'){const s=toT(a);if(isE(s))return s;const t=toT(b);return isE(t)?t:s+t}
if(op==='='||op==='<>'||op==='<'||op==='>'||op==='<='||op==='>='){
if(isE(a))return a;if(isE(b))return b;
const o=ord(a,b);
return op==='='?o===0:op==='<>'?o!==0:op==='<'?o<0:op==='>'?o>0:op==='<='?o<=0:o>=0}
const x=toN(a);if(isE(x))return x;
const y=toN(b);if(isE(y))return y;
if(op==='+')return fin(x+y);
if(op==='-')return fin(x-y);
if(op==='*')return fin(x*y);
if(op==='/')return y===0?E('#DIV/0!'):fin(x/y);
if(x===0&&y===0)return E('#NUM!');
if(x===0&&y<0)return E('#DIV/0!');
const p=Math.pow(x,y);
return Number.isNaN(p)?E('#NUM!'):fin(p)}
const fmt=v=>isE(v)?v.e:typeof v=='boolean'?(v?'TRUE':'FALSE'):typeof v=='string'?JSON.stringify(v):v===null?'0':String(v===0?0:v);
return order.map(ref=>{const[c,r]=at(ref);return ref+'\t'+fmt(get(c,r))+'\n'}).join('')}
for(const id of readdirSync(I).sort()){
mkdirSync(join(O,id),{recursive:!0});
writeFileSync(join(O,id,'values.txt'),workbook(readFileSync(join(I,id,'workbook.txt'),'utf8')))}
