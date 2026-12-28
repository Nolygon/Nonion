onconnect = e => {
  const port = e.ports[0];
  port.onmessage = () => {
    setTimeout(() => { throw new Error('later') }, 5);
    port.postMessage('here');
  };
};
throw new Error('at first');
