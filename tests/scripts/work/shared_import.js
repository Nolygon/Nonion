onconnect = e => {
  const port = e.ports[0];
  port.onmessage = () => {
    let there = false;
    import('./shared_late.js?slow=300').then(() => there = true);
    const { port1, port2 } = new MessageChannel();
    port1.onmessage = () => setTimeout(() => port.postMessage(['message', 'timer', there]), 5);
    port2.postMessage(1);
  };
};
