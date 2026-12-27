/* Güncelleme (yalnızca Android uygulamasında).
   Yeni sürümün dosyaları uygulamanın içine indirilir; APK kurmak gerekmez.
   Android tarafı değiştiyse (NATIVE numarası farklıysa) yeni APK tarayıcıda indirilir. */
(async()=>{
 const C=window.Capacitor;if(!C?.isNativePlatform?.())return;
 const U=C.Plugins.CapacitorUpdater;
 /* Uygulama düzgün açıldıysa bildir; bildirilmezse eklenti önceki sürüme geri döner */
 if(U){let n=0;const t=setInterval(()=>{if(window.APP_OK){clearInterval(t);U.notifyAppReady().catch(()=>{})}else if(++n>100)clearInterval(t)},250)}
 let rel;try{rel=await(await fetch('https://api.github.com/repos/'+window.APP_REPO+'/releases/latest',{cache:'no-store'})).json()}catch(e){return}
 const n=parseInt(String(rel.tag_name||'').replace(/^v/,''),10);
 if(!(n>window.APP_BUILD))return;
 const find=f=>(rel.assets||[]).find(f);
 const apk=find(a=>a.name.endsWith('.apk')),web=U&&find(a=>a.name==='web-n'+window.APP_NATIVE+'.zip'&&String(a.digest).startsWith('sha256:'));
 if(!web&&!apk)return;
 const el=(t,s,txt)=>{const e=document.createElement(t);e.style.cssText=s;if(txt)e.textContent=txt;return e};
 const back=el('div','position:fixed;inset:0;z-index:2147483647;background:#000b;display:flex;align-items:center;justify-content:center;padding:24px;font-family:system-ui,sans-serif');
 const box=el('div','background:#fff;color:#111;border-radius:16px;padding:20px;width:100%;max-width:320px;text-align:center');
 const msg=el('p','margin:0 0 16px;font-size:15px;line-height:1.5',web?'Yeni sürüm hazır. Güncelle dediğinizde uygulamanın içine inip yeniden açılır. Yazılarınız korunur.':'Yeni sürüm hazır. Bu kez yeni APK kurmanız gerekiyor: inen dosyaya dokunup yükleyin.');
 const btn='font:600 15px system-ui,sans-serif;border:0;border-radius:24px;padding:12px 20px;margin:4px;';
 const later=el('button',btn+'background:#e5e7eb;color:#111','Sonra'),go=el('button',btn+'background:#2563eb;color:#fff','Güncelle');
 const browser=()=>{back.remove();location.href=apk.browser_download_url};
 later.onclick=()=>back.remove();
 go.onclick=async()=>{
  if(!web)return browser();
  later.style.display=go.style.display='none';msg.textContent='İndiriliyor… Uygulamayı kapatmayın.';
  try{
   /* Eklenti doğrulama kodu (SHA-256) olmadan indirmeyi reddeder; GitHub her dosya için verir */
   const b=await U.download({url:web.browser_download_url,version:String(n),checksum:web.digest.slice(7)});
   msg.textContent='Yazılar kaydediliyor…';
   if(window.appBeforeUpdate)await window.appBeforeUpdate();
   await U.set({id:b.id});
  }catch(e){
   msg.textContent='Güncellenemedi. İnterneti kontrol edip yeniden deneyin. ('+String(e&&e.message||e).slice(0,120)+')';
   later.style.display=go.style.display='';go.textContent='Tekrar dene';later.textContent='Sonra';
  }
 };
 box.append(el('h3','margin:0 0 8px;font-size:18px','Güncelleme var'),msg,later,go);back.append(box);document.body.append(back);
})();
