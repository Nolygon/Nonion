let count = 0;
onconnect = e => {
  count += 1;
  const n = count;
  const port = e.ports[0];
  const ev = e.type + ':' + (e.data === '') + ':' + (e.source === port) + ':' + e.ports.length + ':' + Object.isFrozen(e.ports);
  port.onmessage = m => {
    if (m.data === 'info') {
      port.postMessage({
        count: n,
        now: count,
        name: self.name,
        scope: self instanceof SharedWorkerGlobalScope,
        hasPost: 'postMessage' in self,
        ev
      });
    } else if (m.data === 'close') {
      port.postMessage('closing');
      close();
    } else {
      port.postMessage('echo:' + m.data + ':' + count);
    }
  };
};
