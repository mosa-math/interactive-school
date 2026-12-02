// العمل بدون إنترنت: تسجيل sw.js، تنبيه التحديث، مؤشر الاتصال، وطلب حفظ دائم للبيانات.
const LOADED=Date.now();
const state={supported:'serviceWorker' in navigator,ready:false,persisted:null,reg:null,version:''};
export const offlineState=()=>state;

function banner(html,cls=''){let el=document.getElementById('net-banner');if(!html){el?.remove();return;}
  if(!el){el=document.createElement('div');el.id='net-banner';el.setAttribute('role','status');document.body.append(el);}
  el.className='net-banner '+cls;el.innerHTML=html;}
function showUpdate(w){if(Date.now()-LOADED<20000){w.postMessage('skip');return;}banner('<span>نسخة أحدث من الموقع جاهزة.</span><button data-sw-update>تحديث الآن</button><button data-sw-later aria-label="لاحقًا">لاحقًا</button>','update');
  document.querySelector('[data-sw-update]').onclick=()=>w.postMessage('skip');document.querySelector('[data-sw-later]').onclick=()=>banner('');}
function online(){document.body.classList.toggle('is-offline',!navigator.onLine);let pill=document.getElementById('net-pill');
  if(!navigator.onLine){if(!pill){pill=document.createElement('span');pill.id='net-pill';pill.className='net-pill';pill.textContent='بدون إنترنت';pill.title=state.ready?'الموقع محفوظ على جهازك ويعمل كاملًا عدا توليد العروض بالذكاء الاصطناعي.':'الموقع لم يُحفظ على هذا الجهاز بعد.';document.querySelector('.topbar-in')?.append(pill);}}
  else pill?.remove();}

export async function storageInfo(){const out={persisted:null,usage:null,quota:null};try{out.persisted=await navigator.storage?.persisted?.()??null;const e=await navigator.storage?.estimate?.();if(e){out.usage=e.usage;out.quota=e.quota;}}catch{}return out;}
export async function askPersist(){try{state.persisted=await navigator.storage?.persist?.()??null;}catch{state.persisted=null;}return state.persisted;}

async function init(){online();addEventListener('online',online);addEventListener('offline',online);
  if(!state.supported||!/^https:|^http:\/\/(localhost|127\.0\.0\.1)/.test(location.href))return;
  try{const reg=await navigator.serviceWorker.register('./sw.js');state.reg=reg;
    let reloading=false;const hadController=!!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener('controllerchange',()=>{if(hadController&&!reloading){reloading=true;location.reload();}});
    navigator.serviceWorker.addEventListener('message',e=>{if(e.data?.version)state.version=e.data.version;});
    const check=()=>{if(reg.waiting&&navigator.serviceWorker.controller)showUpdate(reg.waiting);};check();
    reg.addEventListener('updatefound',()=>{const w=reg.installing;w?.addEventListener('statechange',()=>{if(w.state==='installed'){if(navigator.serviceWorker.controller)showUpdate(w);else{state.ready=true;document.dispatchEvent(new Event('offline-ready'));}}});});
    await navigator.serviceWorker.ready;state.ready=true;navigator.serviceWorker.controller?.postMessage('version');document.dispatchEvent(new Event('offline-ready'));
    document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&navigator.onLine)reg.update().catch(()=>{});});
  }catch{state.supported=false;}
  // الكشوف والدرجات والكتب محفوظة في المتصفح؛ نطلب ألا يمسحها المتصفح تلقائيًا عند امتلاء التخزين.
  try{if(!(await navigator.storage?.persisted?.()))await askPersist();else state.persisted=true;}catch{}}
init();
