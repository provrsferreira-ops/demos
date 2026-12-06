self.addEventListener('install',e=>self.skipWaiting());self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('push',e=>{let d={};try{d=e.data.json()}catch(_){d={titulo:'Glossd',corpo:e.data&&e.data.text()}}
e.waitUntil(self.registration.showNotification(d.titulo||'Glossd',{body:d.corpo||'',tag:d.tag,icon:'../img/glossd-icon-180.png',badge:'../img/favicon.png',data:{url:d.url||'./'}}))});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.matchAll({type:'window'}).then(ws=>{for(const w of ws){if(w.url.includes('/glossd/admin')){w.focus();return w.navigate(w.url)}}return clients.openWindow(e.notification.data.url)}))});
