/* EM実験ノート：オフラインで開けるようにする（アプリ本体だけを保存。データは扱いません） */
const V='20261210152400-25e72b26';
const SHELL=['./','./index.html','./manifest.webmanifest','./firebase.js','./icon-192.png','./icon-512.png','./apple-touch-icon.png'];
const RT_HOSTS=['cdn.jsdelivr.net','cdnjs.cloudflare.com','fonts.googleapis.com','fonts.gstatic.com','unpkg.com'];
self.addEventListener('install',e=>{e.waitUntil(caches.open('shell-'+V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('shell-')&&k!=='shell-'+V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
const timeout=(p,ms)=>new Promise((res,rej)=>{const t=setTimeout(()=>rej(new Error('timeout')),ms);p.then(v=>{clearTimeout(t);res(v)},e=>{clearTimeout(t);rej(e)})});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
  if(u.origin===location.origin){
    if(r.mode==='navigate'||u.pathname.endsWith('/')||u.pathname.endsWith('/index.html')){
      /* 本体はネットを優先（＝いつも最新）。つながらなければ保存したもの */
      e.respondWith(timeout(fetch(r,{cache:'no-store'}),5000).then(res=>{if(res.ok){const cp=res.clone();caches.open('shell-'+V).then(c=>c.put('./index.html',cp))}return res}).catch(()=>caches.match('./index.html',{ignoreSearch:true})));return}
    e.respondWith(caches.match(r,{ignoreSearch:false}).then(hit=>{const net=fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open('shell-'+V).then(c=>c.put(r,cp))}return res}).catch(()=>hit);return hit||net}));return}
  if(RT_HOSTS.includes(u.hostname)){e.respondWith(caches.open('rt').then(c=>c.match(r).then(hit=>{const net=fetch(r).then(res=>{if(res.ok||res.type==='opaque')c.put(r,res.clone());return res}).catch(()=>hit);return hit||net})))}
});
