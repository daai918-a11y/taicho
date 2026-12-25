// 体調管理表: 一度開いた画面を機器に保存し、電波なしでも開けるようにする
// 電波があるときは、まず新しい版を取りにいく（取れなければ保存した版を出す）
var CACHE='taicho-v5';
var FILES=['./','./index.html','./manifest.webmanifest'];
self.addEventListener('install',function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){
    // ブラウザの一時保存を使わず、必ず最新のファイルを取りにいく
    return Promise.all(FILES.map(function(f){
      return fetch(new Request(f,{cache:'reload'})).then(function(r){if(r.ok)return c.put(f,r)});
    }));
  }).then(function(){return self.skipWaiting()}));
});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k!==CACHE}).map(function(k){return caches.delete(k)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener('fetch',function(e){
  if(e.request.method!=='GET')return;
  e.respondWith(caches.open(CACHE).then(function(c){
    return fetch(e.request,{cache:'no-cache'}).then(function(r){
      if(r&&r.ok)c.put(e.request,r.clone());
      return r;
    }).catch(function(){
      return c.match(e.request,{ignoreSearch:true}).then(function(hit){return hit||c.match('./index.html')});
    });
  }));
});
