var seed=+(typeof S=='undefined'?1:S);function R(n){seed=(seed*48271)%2147483647;return seed%n}
function pick(a){return a[R(a.length)]}
function atom(d){return pick([()=>pick(['a','b','c','x','.','\\d','\\w','\\W','\\s','[ab]','[^a]','[a-c]','\\b','^','$','\\B','é','[^\\w]','1','\\1','\\2']),()=>pick(['a','b','ab','abc']),()=>d>3?'a':'('+alt(d+1)+')',()=>d>3?'b':'(?:'+alt(d+1)+')',()=>d>3?'c':pick(['(?=','(?!','(?<=','(?<!'])+alt(d+1)+')'])()}
function term(d){var a=atom(d);if(R(3)==0&&!/^(\\[bB]|[$^]|\(\?<?[=!])/.test(a))a+=pick(['*','+','?','*?','+?','??','{2}','{1,2}','{0,2}?','{2,}']);return a}
function seq(d){var o='';for(var i=R(4);i>=0;i--)o+=term(d);return o}function alt(d){var o=seq(d);while(R(4)==0)o+='|'+seq(d);return o}
function str(){var o='';for(var i=R(12);i>0;i--)o+=pick(['a','b','c','A','B','x','1',' ','é','\n','ab','abc','É','_','😀']);return o}
for(var i=0;i<120;i++){var p=alt(0),f=pick(['','i','g','m','s','u','iu','gm','y','gi','gu','d']);try{var r=new RegExp(p,f)}catch(e){print(p+f+e.name);continue}
for(var j=0;j<4;j++){var s=str();var q=JSON.stringify([p,f,s]);var m=r.exec(s);print(q+JSON.stringify(m)+(m?m.index:'')+r.lastIndex);r.lastIndex=0;print(JSON.stringify([s.replace(r,'[$1$&]'),s.split(r),s.match(r),s.search(r)]));r.lastIndex=0}}
