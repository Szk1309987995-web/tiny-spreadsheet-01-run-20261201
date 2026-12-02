import*as f from'node:fs';
const e=process.env,I=e.MAKEFUN_INPUT_DIR??'/input',O=e.MAKEFUN_OUTPUT_DIR??'/output';
const[D,V,R,M,X,U,C]=['#DIV/0!','#VALUE!','#REF!','#NAME?','#N/A','#NUM!','#CIRC!'].map(c=>({e:c}));
const isE=v=>v&&v.e!==undefined;
const at=s=>[s.charCodeAt(0)-64,+s.slice(1)];
const TK=/\s*(?:(\d+\.?\d*)|("[^"]*")|(\$?[A-Z]\$?\d{1,3}(?::\$?[A-Z]\$?\d{1,3})?)(?![\w.(])|([A-Za-z_][\w.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
function parse(src,dc){
const ts=[];let m;TK.lastIndex=0;
while(TK.lastIndex<src.length&&(m=TK.exec(src)))ts.push(m);
let i=0;
const op=v=>ts[i]&&ts[i][5]===v;
const P={'=':1,'<>':1,'<':1,'>':1,'<=':1,'>=':1,'&':2,'+':3,'-':3,'*':4,'/':4,'^':5};
const prim=()=>{
const t=ts[i++];
if(t[1])return['l',+t[1]];
if(t[2])return['l',t[2].slice(1,-1)];
if(t[3]){const p=t[3].replaceAll('$','').split(':'),a=at(p[0]),b=p[1]?at(p[1]):a,x1=Math.min(a[0],b[0]),y1=Math.min(a[1],b[1]),x2=Math.max(a[0],b[0]),y2=Math.max(a[1],b[1]);
for(let r=y1;r<=y2;r++)for(let c=x1;c<=x2;c++)dc.push(r*32+c);
return p[1]?['g',x1,y1,x2,y2]:['r',a[0],a[1]];}
if(t[4]){const w=t[4].toUpperCase();
if(op('(')){i++;const a=[];do{a.push(ex(0));}while(op(',')&&(i++,1));i++;return['f',w,a];}
return w==='TRUE'?['l',true]:w==='FALSE'?['l',false]:['n',w];}
const e=ex(0);i++;return e;
};
const un=()=>op('-')?['u',ts[i++][5],un()]:op('+')?(i++,un()):prim();
const pc=()=>{let a=un();while(op('%')){i++;a=['b','/',a,['l',100]];}return a;};
const ex=p=>{let a=pc();while(ts[i]&&P[ts[i][5]]>p){const o=ts[i++][5];a=['b',o,a,ex(P[o])];}return a;};
return ex(0);
}
function workbook(text){
const cells=new Map(),order=[];
for(const line of text.split('\n')){
if(!line)continue;
const[ref,s]=line.split('\t'),[c,r]=at(ref),x={};
if(s[0]==='='){const o=[];x.a=parse(s.slice(1),o);x.d=o;order.push([ref,c,r]);}
else x.v=s[0]==="'"?s.slice(1):s==='TRUE'?true:s==='FALSE'?false:/^-?\d+(\.\d+)?$/.test(s)?+s:s;
cells.set(r*32+c,x);
}
const fs=[...cells].filter(([,x])=>x.a),circ=new Set();
for(const[k,x]of fs){
const s=new Set([k]),q=x.d;
while(q.length){const w=q.pop();if(w===k){circ.add(k);break;}if(cells.get(w)?.a&&!s.has(w)){s.add(w);q.push(...cells.get(w).d);}}
}
const val=(c,r)=>{const k=r*32+c,x=cells.get(k);return!x?null:!x.a?x.v:circ.has(k)?C:x.v??=ev(x.a)??0;};
const NR=/^([+-]?\d*\.?\d+(?:[eE][+-]?\d+)?)\s*(%?)$/;
const N=v=>{if(typeof v!=='string')return typeof v==='number'?v:v===null?0:isE(v)?v:+v;const m=NR.exec(v.trim());return m?m[2]?+m[1]/100:+m[1]:V;};
const S=v=>{if(typeof v!=='number')return typeof v==='string'?v:v===null?'':isE(v)?v:v?'TRUE':'FALSE';return String(+v.toPrecision(15));};
const Y=v=>{if(typeof v!=='string')return typeof v==='boolean'?v:isE(v)?v:v===null?false:!!v;const u=v.toUpperCase();return{TRUE:true,FALSE:false}[u]??V;};
const K=v=>typeof v==='number'?0:typeof v==='string'?1:2;
const z=(v,o)=>v===null?typeof o==='number'?0:typeof o==='string'?'':false:v;
const O=(a,b)=>{a=z(a,b);b=z(b,a);const x=K(a)-K(b);if(x)return x<0?-1:1;if(typeof a==='string'){a=a.toLowerCase();b=b.toLowerCase();}return a<b?-1:a>b?1:0;};
const fin=x=>isE(x)?x:Number.isFinite(x)?x:U;
const G=n=>n[0]==='g'?n:n[0]==='r'?['g',n[1],n[2],n[1],n[2]]:0;
const A=q=>{const o=[];for(let r=q[2];r<=q[4];r++)for(let c=q[1];c<=q[3];c++)o.push(val(c,r));return o;};
const nums=a=>{const o=[];for(const n of a){const q=G(n);for(const v of q?A(q):[N(ev(n))]){if(isE(v))return v;if(typeof v==='number')o.push(v);}}return o;};
const look=(v,l,t)=>{let f=-1;for(const[k,x]of l.entries()){if(x==null||isE(x)||K(x)!==K(v))continue;const o=O(x,v);if(!t&&!o)return k;if(t&&(t===1?o<=0:o>=0))f=k;else if(t)break;}return f;};
const wi=(a,i)=>{const v=N(ev(a[i]));return isE(v)?v:Math.trunc(v);};
const vm=a=>{const v=ev(a[0]);if(isE(v))return v;if(v===null)return X;const q=G(a[1]);return q?[v,q]:V;};
const sd=(a,l)=>{const t=S(ev(a[0]));if(isE(t))return t;const n=a.length===2?wi(a,1):1;if(isE(n))return n;return l?t.slice(0,n):n===0?'':t.slice(-n);};
const pt=(a,k)=>{const n=N(ev(a[0]));if(isE(n))return n;const d=new Date((n-25569)*864e5);return[d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate()][k];};
const ag=(a,m)=>{const x=nums(a);if(isE(x))return x;let s=m<2?0:x.length?x[0]:0;for(const v of x)s=m===2?v<s?v:s:m===3?v>s?v:s:s+v;return m<2?(m?x.length?fin(s/x.length):D:fin(s)):s;};
const nc=v=>typeof v==='number'||typeof v==='boolean'||typeof v==='string'&&!isE(N(v));
const pk=(q,r,c)=>r<1||c<1?V:r>q[4]-q[2]+1||c>q[3]-q[1]+1?R:val(q[1]+c-1,q[2]+r-1);
const F={
SUM:a=>ag(a,0),
AVERAGE:a=>ag(a,1),
MIN:a=>ag(a,2),
MAX:a=>ag(a,3),
COUNT:a=>{let n=0;for(const x of a){const q=G(x);if(q){for(const v of A(q))if(typeof v==='number')n++;}else if(nc(ev(x)))n++;}return n;},
IF:a=>{const c=Y(ev(a[0]));if(isE(c))return c;return c?ev(a[1]):a.length===3?ev(a[2]):false;},
VLOOKUP:a=>{const z=vm(a);if(isE(z))return z;const v=z[0],q=z[1];const col=wi(a,2);if(isE(col))return col;const ap=a.length===4?Y(ev(a[3])):true;if(isE(ap))return ap;if(col>q[3]-q[1]+1)return R;const k=look(v,A([0,q[1],q[2],q[1],q[4]]),ap?1:0);return k<0?X:pk(q,k+1,col);},
INDEX:a=>{const q=G(a[0]);if(!q)return V;let row=wi(a,1),col=1;if(a.length===3)col=wi(a,2);else if(q[2]===q[4]&&q[3]>q[1])col=row,row=1;if(isE(row))return row;if(isE(col))return col;return pk(q,row,col);},
MATCH:a=>{const z=vm(a);if(isE(z))return z;const v=z[0],q=z[1];let t=1;if(a.length===3){t=wi(a,2);if(isE(t))return t;t=Math.sign(t);}const k=look(v,A(q),t);return k<0?X:k+1;},
CONCAT:a=>{let s='';for(const x of a){const q=G(x);for(const v of q?A(q):[ev(x)]){const t=S(v);if(isE(t))return t;s+=t;}}return s;},
LEFT:a=>sd(a,1),
RIGHT:a=>sd(a,0),
LEN:a=>{const t=S(ev(a[0]));return isE(t)?t:t.length;},
DATE:a=>{const p=a.map((_,i)=>wi(a,i));for(const v of p)if(isE(v))return v;if(p[0]<1900||p[0]>9999)return U;const s=Date.UTC(p[0],p[1]-1,p[2])/864e5+25569;return s;},
YEAR:a=>pt(a,0),
MONTH:a=>pt(a,1),
DAY:a=>pt(a,2),
};
function ev(n){
if(!n)return V;
switch(n[0]){
case'l':return n[1];
case'r':return val(n[1],n[2]);
case'u':{const x=N(ev(n[2]));return isE(x)?x:-x||0;}
case'f':return Object.hasOwn(F,n[1])?F[n[1]](n[2]):M;
default:return n[0]==='b'?bn(n[1],ev(n[2]),ev(n[3])):n[0]==='g'?V:M;
}
}
function bn(op,a,b){
if(op==='&'){const s=S(a),t=S(b);return isE(s)?s:isE(t)?t:s+t;}
if('=<>'.includes(op[0])){if(isE(a))return a;if(isE(b))return b;const o=O(a,b);return{'=':o===0,'<>':o!==0,'<':o<0,'>':o>0,'<=':o<=0,'>=':o>=0}[op];}
let x=N(a),y;
if(isE(x))return x;
y=N(b);
if(isE(y))return y;
if(op==='/')return y===0?D:fin(x/y);
if(op==='^'){if(x===0)return y?y<0?D:0:U;const p=Math.pow(x,y);return isNaN(p)?U:fin(p);}
return fin(op==='+'?x+y:op==='-'?x-y:x*y);
}
const fmt=v=>isE(v)?v.e:v==null?'0':typeof v==='string'?JSON.stringify(v):typeof v==='boolean'?v?'TRUE':'FALSE':v||0;
return order.map(([ref,c,r])=>`${ref}\t${fmt(val(c,r))}\n`).join('');
}
for(const id of f.readdirSync(I)){
const o=O+'/'+id;
f.mkdirSync(o,{recursive:true});
f.writeFileSync(o+'/values.txt',workbook(f.readFileSync(I+'/'+id+'/workbook.txt','utf8')));
}
