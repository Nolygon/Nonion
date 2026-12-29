self.addEventListener('activate', e => e.waitUntil(clients.claim()));
self.addEventListener('fetch', e => {
  const r = e.request;
  const path = new URL(r.url).pathname;
  if (path.endsWith('/program.css')) {
    const ok = r.destination === 'style' && r.mode === 'no-cors' && r.method === 'GET' &&
      r.referrer.endsWith('/serving_program.https.html') && !!e.clientId && !e.resultingClientId;
    e.respondWith(new Response(new ReadableStream({
      start(c) {
        const encoder = new TextEncoder();
        c.enqueue(encoder.encode('#target { width: '));
        c.enqueue(encoder.encode(ok ? '73px }' : '42px }'));
        c.close();
      }
    }), {headers: {'Content-Type': 'text/css'}}));
  } else if (path.endsWith('/program-error.css')) {
    e.respondWith(Response.error());
  } else if (path.endsWith('/program.png') && r.destination === 'image') {
    const png = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10, 0, 0, 0, 13, 73, 72, 68, 82, 0, 0, 0, 2, 0, 0, 0, 1, 8, 2, 0, 0, 0, 123, 64, 232, 221, 0, 0, 0, 11, 73, 68, 65, 84, 120, 156, 99, 96, 0, 3, 0, 0, 7, 0, 1, 178, 134, 172, 244, 0, 0, 0, 0, 73, 69, 78, 68, 174, 66, 96, 130]);
    e.respondWith(new Response(png, {headers: {'Content-Type': 'image/png'}}));
  } else if (path.endsWith('/program-frame')) {
    const ok = r.mode === 'navigate' && r.destination === 'iframe' && r.redirect === 'manual' &&
      !e.clientId && !!e.resultingClientId;
    const html = `<!doctype html><script>
      fetch('program-client').then(r => r.text()).then(id => {
        parent.postMessage([${ok}, !!navigator.serviceWorker.controller, id === '${e.resultingClientId}'], '*');
      });
    </script>`;
    e.respondWith(new Response(html, {headers: {'Content-Type': 'text/html'}}));
  } else if (path.endsWith('/program-client')) {
    e.respondWith(new Response(e.clientId));
  }
});
