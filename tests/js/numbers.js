var xs=[0,-0,1,-1,0.5,-0.5,0.1,0.3,0.7,0.99,1e-10,-1e-10,1e-300,2,3,-3,10,100,1000,-1000,1e10,1e22,-1e22,1e300,1.5707963267948966,3.141592653589793,6.283185307179586,710,709.5,-745,0.4142,0.41421,-0.29,12345.678,1e5,823549.6,823550,5e-324,NaN,Infinity,-Infinity,1.7976931348623157e308,2.5,3.5,-2.5,4503599627370497.5,1e15,22.5,0.785,0.8,4,8,1e-5,65504,65520,65519.99,1.1754943508222875e-38];
var r=1;for(var i=0;i<200;i++){r=(r*16807)%2147483647;xs.push(r/1e6-1000);xs.push(r/2147483647);xs.push((r/2147483647)*Math.pow(2,(r%200)-100))}
xs=xs.filter((x,i)=>i%4==0||i<45);
for(var n of 'abs acos acosh asin asinh atan atanh cbrt ceil clz32 cos cosh exp expm1 floor fround log log1p log10 log2 round sign sin sinh sqrt tan tanh trunc'.split(' '))for(var x of xs)print(n+' '+x+' '+Math[n](x));
for(var i=0;i<xs.length;i++)for(var y of [2,0.5,-1,3,xs[(i*7)%xs.length],xs[(i*13+1)%xs.length]/100]){print('pow '+xs[i]+' '+y+' '+Math.pow(xs[i],y).toPrecision(13));print('atan2 '+xs[i]+' '+y+' '+Math.atan2(xs[i],y)+' '+Math.hypot(xs[i],y)+' '+xs[i]%y+' '+Math.imul(xs[i],y)+' '+Math.max(xs[i],y)+' '+Math.min(xs[i],y))}
for(var x of xs)for(var d of [0,1,2,7,20]){print(x+' '+d+' '+x.toFixed(d)+' '+x.toExponential(d)+' '+(d?x.toPrecision(d):'')+' '+x.toString(2+d)+' '+x.toExponential())}
for (const value of [-1234.5, 0.1, 1, 1e4])
  print([value.toLocaleString('de'), new Intl.NumberFormat('en', {style: 'currency', currency: 'USD'}).format(value),
    new Intl.NumberFormat('en', {style: 'unit', unit: 'bit', unitDisplay: 'long', notation: 'scientific'}).format(value)].join(' '))
