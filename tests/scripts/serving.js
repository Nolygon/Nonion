'use strict';
importScripts('serving-import.js');
const order = [];
let skipped = false;
self.oninstall = e => {
  if (self.registration.scope.endsWith('/slow/')) {
    e.waitUntil(new Promise(() => {}));
    return;
  }
  order.push('install');
  e.waitUntil(skipWaiting().then(value => skipped = value === undefined));
  e.waitUntil(caches.open('serving').then(cache => cache.put('cached', new Response(importedValue))));
};
self.onactivate = e => {
  order.push('activate');
  e.waitUntil(self.clients.claim());
};
let sender;
self.onmessage = e => {
  if (e.data === 'self') {
    sender = e.source;
    self.serviceWorker.postMessage('loop');
    return;
  }
  if (e.data === 'loop') {
    sender.postMessage([skipped, e.source === self.serviceWorker]);
    return;
  }
  e.waitUntil(self.clients.get(e.source.id).then(client => {
    let late = 'accepted';
    const later = 'serving-next.js';
    try { importScripts(later); } catch (error) { late = error.name; }
    client.postMessage([order.join(' '), e.data, late, typeof Worker, typeof XMLHttpRequest,
      typeof localStorage, self.registration.active === self.serviceWorker].join(' '));
  }));
};
self.onfetch = e => {
  const name = new URL(e.request.url).pathname.split('/').pop();
  if (name === 'foreign') e.respondWith(new Response('hello', {headers: {'X-Custom': 'yes'}}));
  if (name === 'go') e.respondWith(Response.redirect('dest'));
  if (name === 'dest') e.respondWith(new Response('there'));
  if (name === 'cached') e.respondWith(caches.match(e.request));
  if (name === 'made') e.respondWith(new Response(new Uint8Array([0, 128, 255]), {status: 201}));
  if (name === 'broken') e.respondWith(Response.error());
  if (name === 'used') {
    const r = new Response('used');
    e.respondWith(r.text().then(() => r));
  }
  if (name === 'locked') {
    const r = new Response('locked');
    r.body.getReader();
    e.respondWith(r);
  }
};
