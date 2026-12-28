const ports = {};
onmessage = e => {
  if (e.data && e.data.register) {
    const name = e.data.register;
    const port = e.ports[0];
    ports[name] = port;
    port.onmessage = m => {
      const next = name === 'f2' ? 'f1' : 'f2';
      ports[next].postMessage('w:' + m.data);
    };
    postMessage('ready:' + name);
  }
};
