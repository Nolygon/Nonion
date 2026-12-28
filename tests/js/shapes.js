function s(v) {
  return v === undefined ? "u" : String(v);
}

// 1. 1 to 6 shapes at one step in turn (each arity gets its own step/cache).
function r1(o) { return o.x; }
function r2(o) { return o.x; }
function r3(o) { return o.x; }
function r4(o) { return o.x; }
function r5(o) { return o.x; }
function r6(o) { return o.x; }

let sh = [
  { x: 1 },
  { a: 0, x: 2 },
  { a: 0, b: 0, x: 3 },
  { a: 0, b: 0, c: 0, x: 4 },
  { a: 0, b: 0, c: 0, d: 0, x: 5 },
  { a: 0, b: 0, c: 0, d: 0, e: 0, x: 6 },
];
let readers = [r1, r2, r3, r4, r5, r6];
let poly = [];
for (let k = 1; k <= 6; k++) {
  let fn = readers[k - 1];
  let sum = 0;
  for (let round = 0; round < 20; round++) {
    for (let i = 0; i < k; i++) sum += fn(sh[i]);
  }
  poly.push(sum);
}
// Skewed / bursty reads on a 2-shape site (tests promotion back to primary).
let burst = 0;
for (let i = 0; i < 100; i++) burst += r2(sh[0]);
burst += r2(sh[1]);
for (let i = 0; i < 100; i++) burst += r2(sh[0]);
poly.push(burst);
print("poly: " + poly.join(","));

// 2. Own and inherited values at the same step.
{
  let p1 = { v: 10 };
  let p2 = Object.create(p1);
  let p3 = { v: 30 };
  let o1 = { v: 1 };
  let o2 = Object.create(p1);
  let o3 = Object.create(p2);
  let o4 = Object.create(p3);
  o4.a = 1;
  function getV(o) { return o.v; }
  let sum = 0;
  for (let i = 0; i < 5; i++) {
    sum += getV(o1) + getV(o2) + getV(o3) + getV(o4);
  }
  print("own_inherited: " + sum);
}

// 3. A prototype whose value changes in place.
{
  let p = { k: 100 };
  let a = Object.create(p);
  let b = Object.create(p);
  b.extra = 1;
  let c = { k: 5 };
  function readK(o) { return o.k; }
  for (let i = 0; i < 3; i++) { readK(a); readK(b); readK(c); }
  let before = [readK(a), readK(b), readK(c)].join(",");
  p.k = 200;
  let after = [readK(a), readK(b), readK(c)].join(",");
  print("proto_value_change: " + before + " -> " + after);
}

// 4. A name added to a prototype between reads.
{
  let gp = { m: "gp" };
  let p = Object.create(gp);
  let a = Object.create(p);
  let b = Object.create(p);
  b.z = 1;
  function readM(o) { return o.m; }
  for (let i = 0; i < 3; i++) { readM(a); readM(b); }
  let r_1 = [readM(a), readM(b)].join(",");
  p.m = "p";
  let r_2 = [readM(a), readM(b)].join(",");
  a.m = "a";
  let r_3 = [readM(a), readM(b)].join(",");
  print("proto_add: " + r_1 + " -> " + r_2 + " -> " + r_3);
}

// 5. A deleted name (own and on prototype).
{
  let p = { d: "from_p" };
  let a = Object.create(p);
  a.d = "own_a";
  let b = Object.create(p);
  b.y = 1;
  b.d = "own_b";
  let c = Object.create(p);
  function readD(o) { return o.d; }
  for (let i = 0; i < 3; i++) { readD(a); readD(b); readD(c); }
  let d1 = [s(readD(a)), s(readD(b)), s(readD(c))].join(",");
  delete a.d;
  let d2 = [s(readD(a)), s(readD(b)), s(readD(c))].join(",");
  delete p.d;
  let d3 = [s(readD(a)), s(readD(b)), s(readD(c))].join(",");
  delete b.d;
  let d4 = [s(readD(a)), s(readD(b)), s(readD(c))].join(",");
  print("deleted: " + d1 + " -> " + d2 + " -> " + d3 + " -> " + d4);
}

// 6. A getter that comes later (own, on prototype, and replacing missing).
{
  let p = { g: 10 };
  let a = { g: 1 };
  let b = Object.create(p);
  let c = Object.create(p);
  c.u = 1;
  function readG(o) { return o.g; }
  for (let i = 0; i < 3; i++) { readG(a); readG(b); readG(c); }
  let g1 = [readG(a), readG(b), readG(c)].join(",");
  let count = 0;
  Object.defineProperty(a, "g", { get() { return ++count; }, configurable: true });
  let g2 = [readG(a), readG(b), readG(c), readG(a)].join(",");
  Object.defineProperty(p, "g", { get() { return this === b ? "B" : "C"; }, configurable: true });
  let g3 = [readG(b), readG(c), readG(b), readG(c)].join(",");

  let p2 = {};
  let x1 = Object.create(p2);
  let x2 = Object.create(p2);
  x2.q = 1;
  function readMG(o) { return o.mg; }
  for (let i = 0; i < 3; i++) { readMG(x1); readMG(x2); }
  let g4 = [s(readMG(x1)), s(readMG(x2))].join(",");
  let n = 0;
  Object.defineProperty(p2, "mg", { get() { return "g" + (++n); }, configurable: true });
  let g5 = [readMG(x1), readMG(x2), readMG(x1)].join(",");
  print("getter_later: " + g1 + " -> " + g2 + " -> " + g3 + " -> " + g4 + " -> " + g5);
}

// 7. setPrototypeOf (on intermediate prototype, on object, and to null).
{
  let p1 = { s: "p1" };
  let p2 = { s: "p2" };
  let p3 = { s: "p3" };
  let mid = Object.create(p1);
  let a = Object.create(mid);
  let b = Object.create(mid);
  b.k = 1;
  function readS(o) { return o.s; }
  for (let i = 0; i < 3; i++) { readS(a); readS(b); }
  let s1 = [s(readS(a)), s(readS(b))].join(",");
  Object.setPrototypeOf(mid, p2);
  let s2 = [s(readS(a)), s(readS(b))].join(",");
  Object.setPrototypeOf(a, p3);
  let s3 = [s(readS(a)), s(readS(b))].join(",");
  Object.setPrototypeOf(a, null);
  let s4 = [s(readS(a)), s(readS(b))].join(",");
  print("set_proto: " + s1 + " -> " + s2 + " -> " + s3 + " -> " + s4);
}

// 8. Missing names that appear later on the object, on the prototype, and on Object.prototype.
{
  let proto = {};
  let a = Object.create(proto);
  let b = Object.create(proto);
  b.p = 1;
  let c = { q: 2 };
  let d = Object.create(null);
  function readMiss(o) { return o.lateProp; }
  for (let i = 0; i < 3; i++) { readMiss(a); readMiss(b); readMiss(c); readMiss(d); }
  let m1 = [s(readMiss(a)), s(readMiss(b)), s(readMiss(c)), s(readMiss(d))].join(",");
  a.lateProp = "on_a";
  let m2 = [s(readMiss(a)), s(readMiss(b)), s(readMiss(c)), s(readMiss(d))].join(",");
  proto.lateProp = "on_proto";
  let m3 = [s(readMiss(a)), s(readMiss(b)), s(readMiss(c)), s(readMiss(d))].join(",");
  Object.prototype.lateProp = "on_obj_proto";
  let m4 = [s(readMiss(a)), s(readMiss(b)), s(readMiss(c)), s(readMiss(d))].join(",");
  delete Object.prototype.lateProp;
  let m5 = [s(readMiss(a)), s(readMiss(b)), s(readMiss(c)), s(readMiss(d))].join(",");
  print("missing_later: " + m1 + " -> " + m2 + " -> " + m3 + " -> " + m4 + " -> " + m5);
}

// 9. Frozen objects (own, inherited, missing, and frozen after caching).
{
  let fp = Object.freeze({ z: 7 });
  let f1 = Object.freeze({ z: 1 });
  let f2 = Object.freeze({ a: 0, z: 2 });
  let f3 = Object.freeze(Object.create(fp));
  let f4 = Object.freeze({ a: 0 });
  function readZ(o) { return o.z; }
  for (let i = 0; i < 4; i++) { readZ(f1); readZ(f2); readZ(f3); readZ(f4); }
  let res = [s(readZ(f1)), s(readZ(f2)), s(readZ(f3)), s(readZ(f4))];
  let m = { z: 9 };
  res.push(s(readZ(m)));
  Object.freeze(m);
  res.push(s(readZ(m)));
  print("frozen: " + res.join(","));
}

// 10. Functions and lists as objects (plus strange objects sharing root shapes).
{
  function readName(o) { return o.name; }
  function readProtoProp(o) { return o.prototype; }
  let fpObj = Object.create(Function.prototype);
  function f1() {}
  function f2(a) {}
  let f3 = () => {};
  let names = [readName(fpObj), readName(f1), readName(f2), readName(f3), readName(fpObj)];
  let protos = [s(readProtoProp(fpObj)), typeof readProtoProp(f1), typeof readProtoProp(f3), s(readProtoProp(fpObj))];

  function readTag(o) { return o.tag; }
  function fnA() {}
  fnA.tag = "fnA";
  function fnB() {}
  fnB.other = 1;
  fnB.tag = "fnB";
  let arrA = [1, 2, 3];
  arrA.tag = "arrA";
  let arrB = [4, 5];
  for (let i = 0; i < 3; i++) { readTag(fnA); readTag(fnB); readTag(arrA); readTag(arrB); }
  let t1 = [s(readTag(fnA)), s(readTag(fnB)), s(readTag(arrA)), s(readTag(arrB))].join(",");
  Array.prototype.tag = "arrProto";
  let t2 = [s(readTag(fnA)), s(readTag(fnB)), s(readTag(arrA)), s(readTag(arrB))].join(",");
  delete Array.prototype.tag;

  // Compound assignment on `length` uses Op.get_property; must not cache missing `length` for shape shared with lists.
  function readLenOp(o) { return o.length += 0; }
  function getLen(o) { return o.length; }
  let n1 = Object.create(null);
  readLenOp(n1);
  let arrNull = Object.setPrototypeOf([10, 20, 30], null);
  let n2 = Object.create(null);
  let lens = [readLenOp(arrNull), getLen([1, 2]), getLen(arrNull), s(getLen(n2))].join(",");

  // Proxy shares first_shape(null) with Object.create(null).
  function readPx(o) { return o.px; }
  let bare = Object.create(null);
  let prox = new Proxy({ px: 42 }, {});
  readPx(bare);
  let px = [s(readPx(bare)), s(readPx(prox)), s(readPx(bare))].join(",");

  print("funcs_lists: " + names.join(",") + " | " + protos.join(",") + " | " + t1 + " -> " + t2 + " | " + lens + " | " + px);
}

// 11. Many short-lived shapes so that memory is cleaned in between.
{
  let keep1 = { v: 111 };
  let keep2 = { k: 1, v: 222 };
  let keepProto = { v: 333 };
  let keep3 = Object.create(keepProto);
  let dyingProto = { v: 444 };
  let mid = Object.create(dyingProto);
  let child = Object.create(mid);

  function readGC(o) { return o.v; }
  function readGCMiss(o) { return o.missingV; }

  for (let i = 0; i < 3; i++) {
    readGC(keep1); readGC(keep2); readGC(keep3); readGC(child);
    readGCMiss(keep1); readGCMiss(keep2); readGCMiss(keep3);
  }
  // Detach dyingProto so its holder entry becomes dead on the next GC.
  Object.setPrototypeOf(mid, { v: 555 });
  dyingProto = null;

  let sum = 0;
  for (let i = 0; i < 20000; i++) {
    let tmp = {};
    tmp["p" + (i % 500)] = i;
    tmp["q" + i] = i;
    tmp.v = i;
    sum += readGC(tmp);
    if (readGCMiss(tmp) !== undefined) throw new Error("unexpected miss value");
    let pad = [i, i + 1, i + 2, i + 3, i + 4, i + 5, i + 6, i + 7];
    if (pad[0] !== i) throw new Error("unexpected pad");
  }

  let afterVals = [readGC(keep1), readGC(keep2), readGC(keep3), readGC(child)].join(",");
  let afterMiss = [s(readGCMiss(keep1)), s(readGCMiss(keep2)), s(readGCMiss(keep3)), s(readGCMiss(child))].join(",");

  // Put keep1 in more_caches and a short-lived shape in primary, then trigger GC so primary clears while keep1 survives.
  function readPromote(o) { return o.v; }
  readPromote(keep1);
  {
    readPromote(Object.create({ v: 999 }));
  }
  for (let i = 0; i < 40000; i++) {
    let junk = [i, i, i, i, i, i, i, i, i, i, i, i, i, i, i, i];
    if (junk.length !== 16) throw new Error("bad junk");
  }
  let promoted = [readPromote(keep1), readPromote(keep1)].join(",");
  print("gc_shapes: " + sum + " | " + afterVals + " | " + afterMiss + " | " + promoted);
}

// 12. A list has a length of its own, whatever its prototype says.
{
  function grow(o) { return o.length += 0; }
  function cut(o) { o.length = 1; }
  let P = { length: 5 }, a = Object.create(P), l = Object.setPrototypeOf([1, 2, 3], P);
  grow(a);
  let grown = grow(l);
  let Q = {}, b = Object.create(Q), m = Object.setPrototypeOf([1, 2, 3], Q);
  cut(b); cut(m);
  print("lengths: " + grown + "," + m.length);
}
