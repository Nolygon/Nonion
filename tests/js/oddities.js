function t(n,f){let r;try{r=f()}catch(e){r="! "+e}print(n+": "+String(r))}
t("own",()=>(()=>{}).hasOwnProperty("name"));t("own2",()=>Object.getOwnPropertyDescriptor(function f(a,b){},"length").value);
t("len",()=>{class C{static m(a,b,){}};return C.m.length});t("len2",()=>((a=1,b)=>{}).length);t("len3",()=>(([a,b])=>{}).length);
t("throwobj",()=>{try{(function(){throw {a:1}})()}catch(e){return e.a}});
t("num",()=>[2.5,1.1,.5,10.01e2,1e-1,0.1e1]);
t("cmp",()=>[2**-Infinity,(-1)%1,-1&&-1,Infinity===+Infinity,1/((-1)%1), 1%-1]);
t("order",()=>{function E1(){};var trace="";try{(function(){trace+=1;throw new E1})()+(function(){trace+=2;throw 3})()}catch(e){return trace+(e instanceof E1)+(e.constructor===E1)}});
t("ctor",()=>{function F(){this.a=1} F.prototype=1; return new F().constructor===Object});
t("fn proto",()=>{function F(){} F.prototype=1; return typeof F.prototype});
t("gen",()=>{function*g(){} return [g.hasOwnProperty("prototype"),Object.getOwnPropertyNames(g)]});
t("priv",()=>{class C{#m(){} n(){return this.#m.name}} return new C().n()});
t("sw",()=>{switch(NaN){case NaN:return 1;default:return 2}});
t("brk",()=>{var i=0;for(var x of [1,2]){try{throw 0}catch(e){break;i=9}i=8}return i});
t("brk2",()=>{var i=0;for(var x of [1,2]){try{}finally{break;i=9}i=8}return i});
t("with",()=>{var o={x:1};with(o){(function(){x+=1;})();} return o.x});
t("with2",()=>{var scope={x:1};with(scope){x*=(delete scope.x,2)}return scope.x});
t("ext",()=>{class A{};class B extends A{};return new B instanceof A});
t("cu",()=>{let C=class extends (class{}){};return typeof C});
t("isM",()=>{try{undefined.x}catch(e){return e.constructor===TypeError}});
t("priv",()=>{let self=globalThis; class C{[self.#f]='x';#f=1}; return "no"})
t("priv2",()=>{let self=globalThis; class C{[self.#f]=1;static get #f(){return 2}}; return "no"})
t("with",()=>{let o={value:1};(function(){with(o){value='a';var value='v'};print(value)})();return o.value})
t("with2",()=>{let o={value:1};(function(){with(o){value='a';throw 1}})();return o.value})
t("await",()=>{return eval("aw\\u0061it: 1")})
t("sub",()=>{return Object.is(-0-0,-0)+" "+Object.is(-0-1+1,0)})
var myObj={value:'q',p1:1};
try{ (function(){ with(myObj){ p1='x1'; value='value'; throw value}})() }catch(e){print(e)}
try{ with(myObj){ var value='value'; throw value} }catch(e){print(e)}
print(value)
t("a",()=>{function f(){return value; var value=1}return f()})
t("b",()=>{function f(){with({}){return value; var value=1}}return f()})
t("c",()=>{function f(){with({}){x=value;}; var value=1;var x;return x}return f()})
t("d",()=>{var f=function(){return value; del = delete p3;var value=1};with({value:3}){return f()}})
