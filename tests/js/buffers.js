const T=[Int8Array,Uint8Array,Uint8ClampedArray,Int16Array,Uint16Array,Int32Array,Uint32Array,Float32Array,Float64Array,BigInt64Array,BigUint64Array];
const N=[0,-0,1,-1,127,128,255,256,-129,1.5,2.5,254.5,0.49999,65535,65536,-32769,2147483648,-2147483649,4294967296,4294967295,1e20,-1e20,NaN,Infinity,-Infinity,0.1,1/3,3.4028235e38,3.4028236e38,1e-45,7e-46,1.17549435e-38,1.401298464324817e-45,5e-324,1e308,"7","x",null,undefined,true];
function t(n,f){let r;try{r=f()}catch(e){r="! "+e.name}print(n+": "+(typeof r==="bigint"?r+"n":Object.is(r,-0)?"-0":String(r)))}
for(const C of T){const big=C.name.startsWith("Big");
 for(const n of N)t(C.name+" "+String(n),()=>{const a=new C(1);a[0]=big?(typeof n==="number"&&Number.isInteger(n)?BigInt(n):n):n;return [a[0],Array.from(new Uint8Array(a.buffer)).join()].join("|")});
 const v=x=>big?BigInt(x):x;
 t("from",()=>C.from([3,1,2].map(v)));t("of",()=>C.of(v(5),v(6)));t("sort",()=>new C([5,3,9,-1,2].map(v)).sort());
 t("sort2",()=>new C([5,3,9,1,2].map(v)).sort((a,b)=>a<b?1:-1));t("map",()=>new C([1,2,3].map(v)).map(x=>x*v(2)));
 t("filter",()=>new C([1,2,3].map(v)).filter(x=>x>v(1)));t("sub",()=>new C([1,2,3,4].map(v)).subarray(1,-1));t("slice",()=>new C([1,2,3,4].map(v)).slice(-3,3));
 t("set",()=>{const a=new C(5);a.set([1,2].map(v),2);a.set(a.subarray(2,4),0);return a});t("cw",()=>new C([1,2,3,4,5].map(v)).copyWithin(0,2));t("cw2",()=>new C([1,2,3,4,5].map(v)).copyWithin(1,0));
 t("fill",()=>new C(4).fill(v(7),1,3));t("rev",()=>new C([1,2,3].map(v)).reverse());t("with",()=>new C([1,2,3].map(v)).with(-1,v(9)));t("tos",()=>new C([3,2].map(v)).toSorted());t("tor",()=>new C([3,2].map(v)).toReversed());
 t("idx",()=>[new C([1,2,1].map(v)).indexOf(v(1),1),new C([1,2,1].map(v)).lastIndexOf(v(1),-2),new C([1,2].map(v)).includes(v(2)),new C(2).at(-1),new C(2)[5],new C(3).length]);
 t("red",()=>[new C([1,2,3].map(v)).reduce((a,b)=>a+b),new C([1,2,3].map(v)).reduceRight((a,b)=>a+"-"+b)]);
 t("find",()=>[new C([1,2,3].map(v)).find(x=>x>v(1)),new C([1,2,3].map(v)).findLastIndex(x=>x<v(3)),new C([1,2]. map(v)).every(x=>x>0),new C([1]. map(v)).some(x=>x>4)]);
 t("tag",()=>[Object.prototype.toString.call(new C(1)),C.name,C.length,C.BYTES_PER_ELEMENT,Object.keys(new C(2)),JSON.stringify(big?0:new C(2)),[...new C(2).entries()].join("/")]);
 t("bad",()=>new C(new ArrayBuffer(9),1));t("bad2",()=>new C(-1));t("bad3",()=>C(1));t("mix",()=>new C(big?[1]:[1n]));t("def",()=>Object.defineProperty(new C(1),0,{value:v(3)})[0]);t("def2",()=>Object.defineProperty(new C(1),0,{value:v(3),writable:false})[0]);t("frz",()=>Object.freeze(new C(1)));t("keys",()=>["-0" in new C(1),"1.0" in new C(1),"0" in new C(1),"1" in new C(1),delete new C(1)[4]]);
}
const dv=new DataView(new ArrayBuffer(24),3,17);
for(const k of ["Int8","Uint8","Int16","Uint16","Int32","Uint32","Float32","Float64","BigInt64","BigUint64"])for(const o of [0,1,5,9,13,17,-1])for(const l of [true,false])t(k+o+l,()=>{dv["set"+k](o,k[0]=="B"?-123456789012345n:-1234.5678,l);return [dv["get"+k](o,l),dv["get"+k](o,!l),Array.from(new Uint8Array(dv.buffer))]});
t("rs",()=>{const b=new ArrayBuffer(4,{maxByteLength:8});const u=new Uint8Array(b),w=new Uint8Array(b,2,2),o=[];u.fill(3);for(const n of [8,3,2,1,0,6]){b.resize(n);o.push(u.length+","+w.length+","+w.byteOffset+":"+u)}return o.join(" ")});
t("tr",()=>{const b=new Uint8Array([1,2,3]).buffer,c=b.transfer(5);return [b.detached,b.byteLength,c.byteLength,new Uint8Array(c)]});
t("bs",()=>new Uint8Array(new Uint8Array([1,2,3,4,5]).buffer.slice(1,-1)));
t("shared",()=>{const s=new SharedArrayBuffer(8),i=new Int32Array(s);return [Atomics.add(i,0,5),Atomics.load(i,0),Atomics.compareExchange(i,0,5,9),i[0],Atomics.exchange(i,1,-1),Atomics.and(i,1,255),Atomics.xor(i,1,1),Atomics.store(i,0,"3.7"),Atomics.notify(i,0),Atomics.wait(i,0,3,1),Atomics.wait(i,0,1,1),i]});
// Proxies
const log=[];const h=new Proxy({},{get(_,k){return function(...a){log.push(String(k)+":"+a.slice(1).map(x=>typeof x==="object"||typeof x==="function"?"o":String(x)));return Reflect[k](...a)}}});
const P=new Proxy({a:1,get b(){return this===P},[Symbol.iterator]:3},h);
t("p1",()=>[P.a,P.b,P.c,"a" in P,delete P.a,Object.keys(P),P.z=4,JSON.stringify(P),Object.getOwnPropertyDescriptor(P,"z").value]);
t("p2",()=>{for(const k in P)log.push(k);return {...P}.z});t("p3",()=>[Object.isFrozen(P),Object.freeze(P)===P,Object.isFrozen(P),P instanceof Object,Object.getPrototypeOf(P)===Object.prototype]);
print(log.join("\n"));
t("p4",()=>{const f=new Proxy(function(a){this.x=a},{apply(t,s,a){return a.length+"call"},construct(t,a,n){return {n:n===f,a}}});return [f(1,2),new f(3).n,typeof f,Object.prototype.toString.call(new Proxy([],{})),Array.isArray(new Proxy([],{}))]});
t("p5",()=>{const {proxy,revoke}=Proxy.revocable({},{});revoke();revoke();return proxy.a});
t("p6",()=>new Proxy(Object.freeze({a:1}),{get:()=>2}).a);t("p7",()=>Object.keys(new Proxy({},{ownKeys:()=>["a","a"]})));t("p8",()=>"a" in new Proxy(Object.freeze({a:1}),{has:()=>false}));
t("p9",()=>{const l=new Proxy([1,2,3],{});l.push(4);return [l.length,l.map(x=>x*2),l.concat([5]),[...l]]});
t("r",()=>[Reflect.ownKeys({b:1,2:1,a:1,1:1,[Symbol.iterator]:1}).map(String),Reflect.construct(Date,[0]).getTime(),Reflect.apply(Math.max,null,[1,3]),Reflect.has({x:1},"x"),Reflect.set(Object.freeze({x:1}),"x",2),Reflect.construct(function(){return new.target===Array},[],Array) instanceof Array]);
t("deep",()=>{let p={};for(let i=0;i<100000;i++)p=new Proxy(p,{});return p.x});
