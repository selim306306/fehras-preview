/* فهرس 1.97 — نسخة معاينة. الصفحة من الشبكة أولاً، والملفات المخزنة للعمل دون اتصال. */
const BUILD='1.97-preview';
const CACHE='fehras-preview-'+BUILD;
const BASE=self.registration.scope;
const SHELL=['index.html'].map(p=>BASE+p);
const LAZY=['app-197.html','img62.json','img64.json'].map(p=>BASE+p);
const NET_MS=4000;
self.addEventListener('install',e=>{
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c=>Promise.all(SHELL.map(u=>fetch(u,{cache:'reload'}).then(r=>{if(r&&r.ok)return c.put(u,r)}).catch(()=>{})))))
});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{
  const ks=await caches.keys();
  await Promise.all(ks.filter(k=>k.indexOf('fehras-preview-')===0&&k!==CACHE).map(k=>caches.delete(k)));
  try{await self.clients.claim()}catch(e){}
})())});
function withTimeout(p,ms){return new Promise((res,rej)=>{const t=setTimeout(()=>rej(new Error('timeout')),ms);p.then(v=>{clearTimeout(t);res(v)},e=>{clearTimeout(t);rej(e)})})}
self.addEventListener('fetch',e=>{
  const r=e.request; if(r.method!=='GET')return;
  const u=new URL(r.url); if(u.origin!==location.origin)return;
  if(u.pathname.indexOf(new URL(BASE).pathname)!==0)return;
  const key=u.origin+u.pathname, isNav=r.mode==='navigate';
  const isShell=SHELL.includes(key), isLazy=LAZY.includes(key);
  if(!isShell&&!isLazy&&!isNav)return;
  e.respondWith((async()=>{
    const c=await caches.open(CACHE);
    try{
      const resp=await (isNav?fetch(r.url):withTimeout(fetch(key,{cache:'reload'}),NET_MS));
      if(resp&&resp.ok&&(isShell||isLazy)){try{c.put(key,resp.clone())}catch(x){}}
      return resp;
    }catch(err){
      let m=await c.match(key,{ignoreSearch:true});
      if(!m&&isNav) m=await c.match(BASE+'index.html',{ignoreSearch:true});
      if(m) return m;
      return fetch(r);
    }
  })());
});
