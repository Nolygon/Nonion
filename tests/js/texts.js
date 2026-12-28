function t(f){try{var v=f();print(typeof v=='object'&&v!==null?(Array.isArray(v)?'['+v.map(x=>x===undefined?'u':String(x)).join('|')+']'+v.length:Object.prototype.toString.call(v)):typeof v+':'+String(v))}catch(e){print('throws '+e.name)}}
var s='Hello Wörld ß ǆ İ ΑΣ, 😀x\ud800';
for(var k of 'toLowerCase toUpperCase trim normalize isWellFormed toWellFormed big length'.split(' '))t(()=>typeof s[k]=='function'?s[k]():s[k]);
for(var i of [-3,0,1,5,99,NaN,undefined,'2'])for(var m of 'at charAt charCodeAt codePointAt slice substr substring padEnd padStart lastIndexOf'.split(' '))t(()=>s[m](i));
for(var a of ['l','o W','','zz','😀'])for(var m of 'indexOf lastIndexOf includes startsWith endsWith split concat'.split(' ')){t(()=>s[m](a));t(()=>s[m](a,3))}
t(()=>'abcabc'.replace('b','[$&$`$\'$$$1]'));t(()=>'abcabc'.replaceAll('b',(x,i)=>i));t(()=>'a-b-c'.split('-',2));t(()=>'ab'.repeat(3));t(()=>'ab'.repeat(-1));
t(()=>'Ä\u0308\u1e9b\u0323'.normalize('NFKD').split('').map(x=>x.charCodeAt(0)));t(()=>'가각힣'.normalize('NFD').length);t(()=>'\u1100\u1161\u11a8'.normalize());t(()=>'x'.normalize('q'));
t(()=>['b','a','C','B','ä','z','_','1','10','9'].sort((x,y)=>x.localeCompare(y)));
t(()=>String.raw`a\n${1}b`);t(()=>String.fromCodePoint(128512,65));t(()=>String.fromCodePoint(-1));t(()=>[...'a😀b']);
t(()=>new String('abc').length);t(()=>Object.keys(new String('abc')));t(()=>'abc'[1]);t(()=>Object('abc')[5]);t(()=>String(Symbol('q')));t(()=>`${Symbol('q')}`);
for(var b of ['0','','  12 ','0x1f','-0x1','1n','1.5','-000123456789012345678901234567890','0b101'])t(()=>BigInt(b));
var A=[0n,1n,-1n,7n,-13n,123456789012345678901234567890n,-98765432109876543210n,2n**64n,-(2n**63n),1073741823n,1073741824n,(1n<<200n)-1n,-(1n<<120n)];
for(var x of A){t(()=>-x);t(()=>~x);t(()=>x.toString(16)+x.toString(36)+x.toString(2));t(()=>Number(x));t(()=>BigInt.asIntN(64,x));t(()=>BigInt.asUintN(64,x));t(()=>BigInt.asUintN(13,x));t(()=>BigInt.asIntN(200,x));for(var y of A){t(()=>x+y);t(()=>x-y);t(()=>x*y);t(()=>x/y);t(()=>x%y);t(()=>x&y);t(()=>x|y);t(()=>x^y);t(()=>x<y);t(()=>x==y);if(y<1000n&&y>-1000n){t(()=>x**y);t(()=>x<<y);t(()=>x>>y)}}for(var z of [1.5,0,'7',1e30,NaN,Infinity,true]){t(()=>x<z);t(()=>x>=z);t(()=>x==z)}t(()=>x+1);t(()=>x>>>1n);t(()=>x+'a')}
t(()=>typeof 1n);t(()=>BigInt(1e30));t(()=>BigInt(1.5));t(()=>new BigInt(1));t(()=>BigInt(undefined));t(()=>1n+1);t(()=>+1n);t(()=>123456789n.toLocaleString());t(()=>1234567.891.toLocaleString());
var L=[5,3,,9,1,'x',undefined,null,NaN,[1,[2,[3]]]];
for(var m of 'at concat entries flat indexOf includes join keys lastIndexOf pop reverse shift slice sort splice toReversed toSorted toSpliced toString unshift values push fill copyWithin with'.split(' '))for(var a of [[],[1],[-2,1],[1,2,'q'],[undefined]]){var c=L.slice();t(()=>c[m](...a));t(()=>c)}
for(var m of 'every filter find findIndex findLast findLastIndex forEach map some reduce reduceRight flatMap'.split(' ')){t(()=>L[m]((a,b)=>a>2||b));t(()=>L[m](function(){return this===undefined}));t(()=>L[m]())}
t(()=>Array.from({length:3},(x,i)=>i*2));t(()=>Array.from('abc'));t(()=>Array.of(7,8));t(()=>new Array(3));t(()=>new Array(-1));t(()=>Array(2,3));t(()=>Object.groupBy([1,2,3],x=>x%2?'o':'e').o);
t(()=>[3,20,100].sort());t(()=>[3,20,100].sort((a,b)=>b-a));t(()=>{var a=[1,2,3];a.length=1;return a});t(()=>{var a=[];a[5]=1;a[100000]=2;return a.length+Object.keys(a).join()});
t(()=>[1,2,3].values().map(x=>x*2).filter(x=>x>2).toArray());t(()=>[1,2,3].values().take(2).toArray());t(()=>[1,2,3].values().drop(1).toArray());t(()=>[1,2].values().flatMap(x=>[x,x]).toArray());t(()=>[4,5].values().reduce((a,b)=>a+b));t(()=>Iterator.from({next(){return{done:true}}}).toArray());
t(()=>JSON===undefined);for(var q of ['12px','0x10','','-5.5e3x','.5','Infinity','1e1000','abc'])for(var r of [undefined,2,16,36]){t(()=>parseInt(q,r));t(()=>parseFloat(q));t(()=>Number(q))}
t(()=>encodeURIComponent('ä b/😀'));t(()=>decodeURIComponent('%C3%A4%20'));t(()=>decodeURI('%2f%41'));t(()=>decodeURI('%ff'));t(()=>encodeURI('\ud800'));t(()=>escape('ä€'));t(()=>unescape('%u20ac%e4'));
