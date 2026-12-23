/* Keeps the site working on a bad connection: pages from the network when it answers fast enough, everything else from the phone. */
var C='aliou-mxz1azdv',CORE=['./','anton.woff2','roboto.woff2','basker.woff2','courier.woff2'];
self.addEventListener('install',function(e){self.skipWaiting();e.waitUntil(caches.open(C).then(function(c){return Promise.all(CORE.map(function(u){return c.add(u).catch(function(){})}))}))});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(n){return n.indexOf('aliou-')===0&&n!==C}).map(function(n){return caches.delete(n)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener('fetch',function(e){
  var r=e.request,u=new URL(r.url);
  if(r.method!=='GET'||u.origin!==location.origin||/\.pdf$/.test(u.pathname)||r.headers.get('range')) return;
  var net=function(){return fetch(r).then(function(a){if(a.ok){var k=a.clone();e.waitUntil(caches.open(C).then(function(c){return c.put(r,k)}))}return a})};
  if(r.mode==='navigate'){
    e.respondWith(caches.match(r,{ignoreSearch:true}).then(function(old){
      if(!old) return net();
      return Promise.race([net().catch(function(){return old}),new Promise(function(ok){setTimeout(function(){ok(old)},3500)})]);
    }));
  }else e.respondWith(caches.match(r).then(function(old){return old||net()}));
});
