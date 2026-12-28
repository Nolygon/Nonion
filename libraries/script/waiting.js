// Parts of the engine that wait for something in between. `disposers.na` says what the values here are.
(method, canMake, call, define, fail, lengthOf, toObject, suppress, asyncIterator, iterator) => [
  async (maker, items, map, that) => {
    if (map !== undefined && typeof map !== 'function') fail('the second value of `Array.fromAsync` has to be a function')
    let how = method(items, asyncIterator), key = asyncIterator
    if (how === undefined) {
      how = method(items, iterator)
      key = iterator
    }
    let k = 0
    if (how !== undefined) {
      const out = canMake(maker) ? new maker() : []
      for await (let v of {__proto__: null, [key]: () => call(how, items)}) {
        if (map !== undefined) v = await call(map, that, v, k)
        define(out, k, v)
        k++
      }
      out.length = k
      return out
    }
    const from = toObject(items), count = lengthOf(from)
    const out = canMake(maker) ? new maker(count) : lengthOf(from, count)
    while (k < count) {
      let v = await from[k]
      if (map !== undefined) v = await call(map, that, v, k)
      define(out, k, v)
      k++
    }
    out.length = count
    return out
  },
  async (list, count) => {
    let failed = false, mistake, waits = false, waited = false
    for (let i = count - 3; i >= 0; i -= 3) {
      const f = list[i + 1]
      if (f === undefined) {
        waits = true
        continue
      }
      try {
        const out = call(f, list[i])
        waited = true
        await (list[i + 2] === null ? undefined : out)
      } catch (error) {
        mistake = failed ? suppress(error, mistake) : error
        failed = true
      }
    }
    if (waits && !waited) await undefined
    if (failed) throw mistake
  }
]
