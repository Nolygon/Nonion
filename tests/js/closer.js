let kept = [], lost = [], map = new Map, set = new Set, weak = new WeakMap, symbols = {}, names = {}, more = [], big = {};
class One { #secret; constructor(i) { this.i = i; this['n' + i % 50] = [i, 'text ' + i]; this.#secret = { i }; } get secret() { return this.#secret.i; } }
function* counts(i) { let o = { i }; while (true) { yield o.i; o = { i: o.i + 1 }; } }
for (let i = 0; i < 120000; i++) {
  let o = new One(i);
  if (i % 4) { lost.push(o, { a: i, b: [i] }); continue; }
  kept.push(o);
  map.set(o, { i }); set.add(o); weak.set(o, { i });
  if (i % 400 == 0) {
    let s = Symbol('s' + i); symbols[s] = i; names['name' + i] = s;
    let it = counts(i); it.next();
    let bound = function (a) { return this.i + a; }.bind(o, 1);
    more.push({ o, it, bound, says: () => o.i, bytes: new Uint8Array([i % 256, 7]), proxy: new Proxy(o, {}), long: BigInt(i) ** 9n, joined: 'x'.repeat(i % 7) + i, s, ref: new WeakRef(o) });
    for (let k = 0; k < 30; k++) big['k' + i + '_' + k] = k;
  }
}
let gone = new WeakRef(lost[0]);
let walk = map.entries(); walk.next();
lost = null;
let turn = 0;
function check(what, words) { if (!what) throw new Error(words); }
function look() {
  turn++;
  check(kept.length == 30000 && map.size == 30000 && set.size == 30000, 'sizes');
  for (let k = 0; k < kept.length; k++) {
    let o = kept[k], i = k * 4;
    check(o.i == i && o.secret == i && o['n' + i % 50][1] == 'text ' + i, 'object ' + i);
    check(map.get(o).i == i && set.has(o) && weak.get(o).i == i, 'maps ' + i);
  }
  check(gone.deref() === undefined, 'gone');
  check(walk.next().value[0] === kept[turn], 'walk');
  for (let k = 0; k < more.length; k++) {
    let m = more[k], i = k * 400;
    check(m.o === kept[i / 4] && m.it.next().value == i + turn && m.bound() == i + 1 && m.says() == i, 'more ' + i);
    check(m.bytes[0] == i % 256 && m.bytes[1] == 7 && m.proxy.i == i && m.long == BigInt(i) ** 9n && m.joined == 'x'.repeat(i % 7) + i, 'kinds ' + i);
    check(symbols[m.s] == i && names['name' + i] === m.s && m.ref.deref() === m.o && big['k' + i + '_29'] == 29, 'names ' + i);
  }
  // New holes for the next time.
  let junk = []; for (let i = 0; i < 40000; i++) { let j = { i, t: 't' + i }; if (i % 3 == 0) more[i % more.length].last = j; else junk.push(j); }
  print('good');
  Promise.resolve(kept[5]).then(o => print(o.i == 20 ? 'good' : 'promise'));
}
