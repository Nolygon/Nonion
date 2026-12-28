// The second time it runs, it never gets to its end when the cache `hang` is there.
if (await caches.has('hang')) await new Promise(() => {});
self.oninstall = e => e.waitUntil(self.skipWaiting());
self.onfetch = e => {
  if (e.request.url.endsWith('/kept-answer')) e.respondWith(new Response('from the worker for ' + (e.clientId ? 'a client' : 'nobody')));
};
