/* CNC Contour alpha: cache only known shell resources. */
const ROOT=self.registration.scope;
const PREFIX='cnc-contour:'+ROOT+':';
const CACHE=PREFIX+'v3';
const SHELL=["./","./index.html","./geometry.mjs","./geometry.mjs?v=3","./manifest.webmanifest","./icon-draft.svg","../../../assets/tokens.css","../../../assets/components.css","../tokens.css","../skin.css","../icons/line.svg","../icons/arc.svg","../icons/chamfer.svg","../icons/radius.svg","../icons/groove.svg","../icons/zoom.svg","../icons/table.svg","../icons/export.svg"];
const ALLOWED=new Set(SHELL.map(p=>new URL(p,ROOT).href));
self.addEventListener('install',event=>event.waitUntil((async()=>{const cache=await caches.open(CACHE);await cache.addAll(SHELL.map(p=>new Request(new URL(p,ROOT),{cache:'reload'})));await self.skipWaiting();})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith(PREFIX)&&k!==CACHE)await caches.delete(k);await self.clients.claim();})()));
self.addEventListener('fetch',event=>{
 const req=event.request,url=new URL(req.url);
 if(req.method!=='GET'||url.origin!==self.location.origin)return;
 const nav=req.mode==='navigate'&&(url.pathname===new URL(ROOT).pathname||url.pathname===new URL('index.html',ROOT).pathname);
 if(nav){event.respondWith((async()=>{try{const response=await fetch(req);if(response.ok)return response;}catch{}const cache=await caches.open(CACHE);return await cache.match(new URL('index.html',ROOT))||Response.error();})());return;}
 if(!ALLOWED.has(url.href))return;
 event.respondWith((async()=>{const cache=await caches.open(CACHE);return await cache.match(req)||fetch(req);})());
});