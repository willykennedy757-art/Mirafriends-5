'use strict';
const CACHE_NAME='mirafriends-shell-v5.3.2-runtime-version-fix';
const SHELL=['./','./index.html','./app.css','./big-update.css','./redesign.css','./miraculous-themes.css','./reference-interface.css','./kwami-system.css','./miragames-3d.css','./revolution-5.3.css','./app.js','./ui-enhancements.js','./kwami-local.js','./miragames-3d.js','./mf-cloud-config.js','./manifest.webmanifest','./MiraDM__admin__index.html','./MiraDM__index.html','./MiraDM__app.js','./MiraDM__app.css','./MiraDM__mf-cloud-config.js','./MiraDM__manifest.webmanifest','./MiraDM__assets__icon.svg','./MiraDM__assets__pwa-192.png','./MiraDM__assets__pwa-512.png','./assets__icon.svg','./assets__logo.svg','./assets__mirafriends-logo-oficial.jpg','./assets__login__snowy-mountains.jpg','./assets__miraculous-selector-wheel.jpg','./assets__kwami__birth-reference.jpg','./assets__kwami__food__base.png','./assets__kwami__food__joaninha.png','./assets__kwami__food__gato.png','./assets__kwami__food__raposa.png','./assets__kwami__food__tartaruga.png','./assets__kwami__food__abelha.png','./assets__kwami__food__borboleta.png','./assets__kwami__food__pavao.png','./assets__kwami__food__serpente.png','./assets__kwami__food__dragao.png','./assets__kwami__food__cavalo.png','./assets__kwami__food__coelho.png','./assets__kwami__food__rato.png','./assets__kwami__food__boi.png','./assets__kwami__food__tigre.png','./assets__kwami__food__porco.png','./assets__kwami__food__cao.png','./assets__kwami__food__galo.png','./assets__kwami__food__cabra.png','./assets__kwami__food__macaco.png','./assets__pwa-192.png','./assets__pwa-512.png','./assets__apple-touch-icon.png'];
self.addEventListener('install',event=>{event.waitUntil(caches.open(CACHE_NAME).then(cache=>cache.addAll(SHELL)).catch(()=>{}).then(()=>self.skipWaiting()));});
self.addEventListener('activate',event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('mirafriends-shell-')&&key!==CACHE_NAME).map(key=>caches.delete(key)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',event=>{
  const request=event.request;
  const url=new URL(request.url);
  const isRuntimeConfig=request.method==='GET' && url.origin===self.location.origin &&
    (url.pathname.endsWith('/app.js') || url.pathname.endsWith('/mf-cloud-config.js'));
  if(isRuntimeConfig){
    event.respondWith(fetch(new Request(request,{cache:'no-store'})).catch(()=>caches.match(request)));
    return;
  }

  if(request.method!=='GET')return;
  if(url.origin!==self.location.origin||url.pathname.includes('/api/'))return;
  const isNavigation=request.mode==='navigate';
  const isStatic=/\.(?:js|css|png|jpe?g|webp|gif|svg|webmanifest|ico)$/i.test(url.pathname);
  if(!isNavigation&&!isStatic)return;
  if(isNavigation){
    event.respondWith(fetch(request).then(response=>{if(response.ok){const copy=response.clone();caches.open(CACHE_NAME).then(cache=>cache.put('./index.html',copy));}return response;}).catch(()=>caches.match('./index.html')));
    return;
  }
  event.respondWith(caches.match(request).then(cached=>{
    const fresh=fetch(request).then(response=>{if(response.ok){const copy=response.clone();caches.open(CACHE_NAME).then(cache=>cache.put(request,copy));}return response;});
    return cached||fresh;
  }));
});
self.addEventListener('push',event=>{
  let data={};
  try{data=event.data?event.data.json():{};}catch{data={body:event.data?.text?.()||'Você tem uma nova atualização no MiraFriends.'};}
  const type=String(data.type||'');
  const defaults={message:'Nova mensagem',follow:'Novo seguidor',follow_request:'Pedido para seguir você',follow_request_accepted:'Pedido aceito',like:'Curtiram sua publicação',comment:'Novo comentário',story:'Novo Story',event:'Novo evento',miraculous_call:'Chamada Miraculous',miraculous_call_accepted:'Chamada aceita',missed_call:'Chamada perdida',direct_call_missed:'Chamada perdida',game_invite:'Convite para MiraGames',account_suspended:'Aviso sobre sua conta',account_reactivated:'Conta reativada',account_banned:'Aviso sobre sua conta',profile_label_updated:'Etiqueta oficial atualizada',friend_request:'Nova solicitação de amizade',friend_request_accepted:'Solicitação de amizade aceita'};
  const title=String(data.title||defaults[type]||'MiraFriends');
  const body=String(data.body||'Você tem uma nova atualização na comunidade.');
  const target=String(data.url||'./');
  const tag=String(data.tag||`mf-${type||'notification'}-${data.id||Date.now()}`);
  const options={body,icon:'assets__pwa-192.png',badge:'assets__icon.svg',tag,renotify:true,requireInteraction:type==='miraculous_call',vibrate:type==='miraculous_call'?[450,180,450,180,450]:[100,60,100],data:{url:target,type,call_id:data.payload?.call_id||data.call_id||null,notification_id:data.notification_id||data.id||null}};
  event.waitUntil(self.registration.showNotification(title,options));
});
self.addEventListener('notificationclick',event=>{
  event.notification.close();
  const url=new URL(event.notification.data?.url||'./',self.registration.scope).href;
  event.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(list=>{for(const client of list){if('focus' in client){client.navigate?.(url);return client.focus();}}return self.clients.openWindow?self.clients.openWindow(url):undefined;}));
});
