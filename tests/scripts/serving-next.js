import './serving-import.js';
self.oninstall = e => e.waitUntil(self.skipWaiting());
self.onactivate = e => e.waitUntil(self.clients.claim());
