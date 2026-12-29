self.addEventListener('activate', e => e.waitUntil(
  registration.navigationPreload.enable().then(() => clients.claim())
));
self.addEventListener('fetch', e => {
  const r = e.request;
  const path = new URL(r.url).pathname;
  if (path === '/sw-test/direct') {
    e.respondWith(Response.redirect('/sw-test/there'));
  } else if (path === '/sw-test/clear') {
    e.respondWith(Response.redirect('/sw-test/there#'));
  } else if (path === '/sw-test/network' || path === '/sw-test/post') {
    e.respondWith(fetch(r));
  } else if (path === '/sw-test/there' || path === '/sw-test/plain') {
    e.respondWith(new Response('<script>parent.postMessage(location.pathname + location.hash, "*")</script>',
      {status: path === '/sw-test/plain' ? 302 : 200, headers: {'Content-Type': 'text/html'}}));
  } else if (path === '/move.css') {
    e.respondWith(Response.redirect('/serving-redirect.css'));
  } else if (path === '/first.css') {
    const foreign = new URL('/serving-redirect.css', location.href);
    foreign.hostname = location.hostname === '127.0.0.1' ? 'localhost' : 'www.web-platform.test';
    const res = fetch(foreign.href, {mode: 'no-cors'});
    e.waitUntil(res.then(answer => {
      const c = answer.clone();
      return caches.open('sw-copy').then(k => k.put(r, c))
        .then(() => clients.get(e.clientId)).then(client => client.postMessage(answer.type));
    }));
    e.respondWith(res);
  } else if (path === '/again.css') {
    e.respondWith(caches.match('/first.css'));
  }
});
