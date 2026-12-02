// أدوات الحصة داخل الكتاب: عجلة الأسماء، المؤقت، المجموعات، النقاط. لوحة عائمة داخل القارئ فتعمل في ملء الشاشة أيضًا.
import {escape as esc,digit as n} from '../lesson-core.mjs';
import {getRoster,makeGroups} from './data/roster.mjs';

const COLORS=['#0F6E64','#E2A72E','#1D4ED8','#C2410C','#7C3AED','#2E9E6A','#DB2777','#0E7490','#B45309','#4D7C0F'];
const D={g:null,section:'',names:[],out:[],angle:0,spinning:false,tab:'wheel',open:false,big:false,last:'',
  secs:300,total:300,running:false,tid:0,a:0,b:0,groups:null,gcount:4};
const key=g=>'dock-section-'+g.id;
const ico={dock:'<circle cx="12" cy="12" r="9"/><path d="M12 3v9l6.4 6.4M12 12 5.6 5.6M12 12H3"/>',close:'<path d="M6 6l12 12M18 6 6 18"/>',big:'<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',small:'<path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/>'};
const svg=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${ico[k]}</svg>`;
const students=k=>k===1?'طالب واحد':k===2?'طالبان':k<=10?`${n(k)} طلاب`:`${n(k)} طالبًا`;
const clock=s=>`${n(String(Math.floor(s/60)).padStart(2,'0'))}:${n(String(s%60).padStart(2,'0'))}`;

/** زر الفتح في شريط القارئ */
export const dockButton=()=>`<button class="btn btn-soft btn-sm cd-open" data-cd="toggle" aria-expanded="false">${svg('dock')}أدوات الحصة<span class="cd-mini" id="cd-mini" hidden></span></button>`;

/** تُستدعى بعد رسم القارئ: تضيف اللوحة داخل #reader */
export function mountDock(g,host=document.getElementById('reader')){const r=host;if(!r)return;document.getElementById('cdock')?.remove();
  if(D.g?.id!==g.id){let s='';try{s=localStorage.getItem(key(g))||''}catch{}if(!g.sections.some(x=>x.id===s))s=g.sections[0]?.id||'';Object.assign(D,{g,section:s,out:[],last:'',groups:null,a:0,b:0});loadNames();}
  const el=document.createElement('aside');el.className='cdock';el.id='cdock';el.hidden=!D.open;el.setAttribute('aria-label','أدوات الحصة');r.append(el);draw();syncButton();}
function loadNames(){D.names=D.section?getRoster(D.section):[];D.out=D.out.filter(x=>D.names.includes(x));}
const pool=()=>D.names.filter(x=>!D.out.includes(x));

function draw(){const el=document.getElementById('cdock');if(!el)return;el.classList.toggle('big',D.big);
  const g=D.g,tabs=[['wheel','العجلة'],['timer','المؤقت'],['groups','المجموعات'],['points','النقاط']];
  el.innerHTML=`<div class="cd-head"><select data-cd-section aria-label="الفصل">${g.sections.map(s=>`<option value="${s.id}"${s.id===D.section?' selected':''}>${esc(s.name)}</option>`).join('')}</select>
    <div class="cd-tabs" role="tablist">${tabs.map(([k,l])=>`<button role="tab" data-cd-tab="${k}" aria-selected="${D.tab===k}">${l}</button>`).join('')}</div>
    <button class="cd-icon" data-cd="big" aria-label="${D.big?'تصغير اللوحة':'عرض كبير'}">${svg(D.big?'small':'big')}</button><button class="cd-icon" data-cd="toggle" aria-label="إغلاق">${svg('close')}</button></div>
  <div class="cd-body">${D.tab==='wheel'?wheelView():D.tab==='timer'?timerView():D.tab==='groups'?groupsView():pointsView()}</div>`;
  if(D.tab==='wheel')setWheel(false);}

/** فتح العجلة كبيرة من صفحة أدوات الحصة */
export function openWheel(g,sectionId){D.open=true;D.big=true;D.tab='wheel';mountDock(g,document.getElementById('app'));if(sectionId&&sectionId!==D.section&&g.sections.some(x=>x.id===sectionId)){D.section=sectionId;try{localStorage.setItem(key(g),sectionId)}catch{}D.out=[];D.last='';D.groups=null;D.angle=0;loadNames();draw();}}
/* العجلة */
function wheelView(){const p=pool();if(!D.names.length)return emptyNames();
  return `<div class="cd-wheel"><div class="cd-wheel-box"><svg id="cd-wheel" viewBox="-110 -110 220 220" role="img" aria-label="عجلة الأسماء">${slices(p)}</svg><span class="cd-pointer" aria-hidden="true"></span><button class="cd-spin" data-cd="spin"${p.length?'':' disabled'}>أدر</button></div>
  <div class="cd-result" id="cd-result" aria-live="polite">${D.last?`<small>دور</small><b>${esc(D.last)}</b>`:`<small>${students(p.length)} في العجلة</small>`}</div>
  <div class="cd-row">${D.last&&!D.out.includes(D.last)?`<button class="btn btn-soft btn-sm" data-cd="remove">إخراج ${esc(D.last.split(' ')[0])} من العجلة</button>`:''}${D.out.length?`<button class="btn btn-outline btn-sm" data-cd="reset">إرجاع الجميع (${n(D.out.length)})</button>`:''}</div></div>`;}
function slices(p){const k=p.length;if(!k)return '<circle r="100" fill="#ECE9E2"/><text text-anchor="middle" dy="5" font-size="11" fill="#6B7480">انتهت الأسماء</text>';
  if(k===1)return `<circle r="100" fill="${COLORS[0]}"/><text text-anchor="middle" dy="4" font-size="13" fill="#fff" font-weight="700">${esc(p[0])}</text>`;
  const a=2*Math.PI/k,fs=k>30?5.5:k>20?7:k>12?8.5:10.5,max=k>20?16:22;
  return p.map((nm,i)=>{const a0=i*a-Math.PI/2,a1=a0+a,x0=100*Math.cos(a0),y0=100*Math.sin(a0),x1=100*Math.cos(a1),y1=100*Math.sin(a1),mid=(a0+a1)/2,deg=mid*180/Math.PI,short=nm.split(/\s+/).slice(0,2).join(' '),label=short.length>max?short.slice(0,max-1)+'…':short,fz=Math.min(fs,74/(label.length*.52));
    return `<path d="M0 0L${x0.toFixed(2)} ${y0.toFixed(2)}A100 100 0 ${a>Math.PI?1:0} 1 ${x1.toFixed(2)} ${y1.toFixed(2)}Z" fill="${COLORS[i%COLORS.length]}${i%2&&k%COLORS.length===1&&i===k-1?'CC':''}" stroke="#fff" stroke-width=".8"/><text transform="${(((deg%360)+360)%360>90&&((deg%360)+360)%360<270)?`rotate(${(deg+180).toFixed(2)}) translate(-92 0)" text-anchor="end"`:`rotate(${deg.toFixed(2)}) translate(92 0)" text-anchor="start"`} dy="${(fz/3).toFixed(1)}" font-size="${fz.toFixed(1)}" fill="#fff" font-weight="600" direction="rtl">${esc(label)}</text>`;}).join('')+'<circle r="15" fill="#fff"/>';}
function setWheel(anim){const w=document.getElementById('cd-wheel');if(!w)return;w.style.transition=anim?'transform 4.2s cubic-bezier(.12,.6,.1,1)':'none';w.style.transform=`rotate(${D.angle}deg)`;}
function spin(){const p=pool();if(D.spinning||!p.length)return;D.spinning=true;const i=Math.floor(Math.random()*p.length),k=p.length,seg=360/k;
  // المؤشر في الأعلى: نريد أن يقف منتصف الشريحة i عنده
  const target=-(i*seg+seg/2)+(Math.random()-.5)*seg*.6,cur=((D.angle%360)+360)%360;let delta=((target%360)+360)%360-cur;if(delta<0)delta+=360;
  D.angle+=delta+360*(5+Math.floor(Math.random()*2));setWheel(true);tick(4200);const btn=document.querySelector('[data-cd="spin"]');if(btn)btn.disabled=true;
  setTimeout(()=>{D.spinning=false;D.last=p[i];draw();chime(660,.15);},4300);}

/* المؤقت */
function timerView(){return `<div class="cd-timer"><div class="cd-clock${D.secs===0?' done':D.secs<=30&&D.running?' warn':''}" id="cd-clock">${clock(D.secs)}</div>
  <div class="cd-row">${[1,2,3,5,10].map(m=>`<button class="btn btn-outline btn-sm" data-cd-min="${m}">${n(m)} د</button>`).join('')}</div>
  <div class="cd-row"><button class="btn btn-primary" data-cd="timer">${D.running?'إيقاف مؤقت':'ابدأ'}</button><button class="btn btn-outline" data-cd="treset">إعادة</button><button class="btn btn-outline btn-sm" data-cd-add="60">+١ د</button></div></div>`;}
function stopTimer(){clearInterval(D.tid);D.tid=0;D.running=false;}
function timerTick(){if(!document.getElementById('cdock')){stopTimer();return;}D.secs=Math.max(0,D.secs-1);if(!D.secs){stopTimer();D.done=true;chime(880,.6);setTimeout(()=>chime(880,.6),700);}
  const c=document.getElementById('cd-clock');if(c){c.textContent=clock(D.secs);c.className='cd-clock'+(D.secs===0?' done':D.secs<=30?' warn':'');}if(!D.running&&D.tab==='timer')draw();syncButton();}

/* المجموعات والنقاط */
function groupsView(){if(!D.names.length)return emptyNames();return `<div class="cd-groups"><div class="cd-row"><label>عدد المجموعات <select data-cd-gcount>${[2,3,4,5,6,7,8].map(k=>`<option${k===D.gcount?' selected':''}>${k}</option>`).join('')}</select></label><button class="btn btn-primary btn-sm" data-cd="groups">${D.groups?'وزّع من جديد':'وزّع الطلاب'}</button></div>
  ${D.groups?`<div class="cd-glist">${D.groups.map((m,i)=>`<div class="cd-group" style="--c:${COLORS[i%COLORS.length]}"><b>المجموعة ${n(i+1)}</b>${m.map(x=>`<span>${esc(x)}</span>`).join('')}</div>`).join('')}</div>`:''}</div>`;}
function pointsView(){const team=(k,l,c)=>`<div class="cd-team" style="--c:${c}"><b>${l}</b><span class="cd-score">${n(D[k])}</span><div class="cd-row"><button class="btn btn-outline btn-sm" data-cd-pt="${k}" data-d="-1" aria-label="إنقاص ${l}">−</button><button class="btn btn-primary btn-sm" data-cd-pt="${k}" data-d="1" aria-label="زيادة ${l}">+١</button><button class="btn btn-soft btn-sm" data-cd-pt="${k}" data-d="5">+٥</button></div></div>`;
  return `<div class="cd-points">${team('a','الفريق الأول','#0F6E64')}${team('b','الفريق الثاني','#C2410C')}</div><div class="cd-row"><button class="btn btn-outline btn-sm" data-cd="preset">تصفير</button></div>`;}
function emptyNames(){const g=D.g;return `<div class="cd-empty"><p>لا توجد أسماء لهذا الفصل بعد.</p><a class="btn btn-primary btn-sm" href="#roster/${g.id}/${D.section}/names">أضف أسماء الطلاب</a></div>`;}

/* صوت خفيف بلا ملفات */
let ac=null;function chime(f,d){try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();const o=ac.createOscillator(),v=ac.createGain();o.frequency.value=f;o.type='sine';v.gain.setValueAtTime(.0001,ac.currentTime);v.gain.exponentialRampToValueAtTime(.25,ac.currentTime+.02);v.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+d);o.connect(v).connect(ac.destination);o.start();o.stop(ac.currentTime+d+.05);}catch{}}
function tick(ms){try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();const t0=ac.currentTime;let t=0,gap=.04;while(t<ms/1000-.3){const o=ac.createOscillator(),v=ac.createGain();o.frequency.value=1400;v.gain.setValueAtTime(.05,t0+t);v.gain.exponentialRampToValueAtTime(.0001,t0+t+.025);o.connect(v).connect(ac.destination);o.start(t0+t);o.stop(t0+t+.03);t+=gap;gap*=1.09;}}catch{}}

function syncButton(){const b=document.querySelector('.cd-open');if(!b)return;b.setAttribute('aria-expanded',String(D.open));const m=document.getElementById('cd-mini');if(m){m.hidden=!(D.running||D.done);m.textContent=D.done?'انتهى':clock(D.secs);m.classList.toggle('done',!!D.done);}}

document.addEventListener('click',e=>{const b=e.target.closest('[data-cd],[data-cd-tab],[data-cd-min],[data-cd-add],[data-cd-pt]');if(!b||!D.g)return;const el=document.getElementById('cdock'),a=b.dataset.cd;
  if(a==='toggle'){D.open=!D.open;if(el)el.hidden=!D.open;syncButton();if(D.open&&D.tab==='wheel')setWheel(false);return;}
  if(a==='big'){D.big=!D.big;draw();return;}
  if(b.dataset.cdTab){D.tab=b.dataset.cdTab;draw();return;}
  if(a==='spin')spin();
  if(a==='remove'){if(D.last&&!D.out.includes(D.last))D.out.push(D.last);D.last='';D.angle=0;draw();}
  if(a==='reset'){D.out=[];D.last='';D.angle=0;draw();}
  if(b.dataset.cdMin){stopTimer();D.done=false;D.secs=D.total=Number(b.dataset.cdMin)*60;draw();syncButton();}
  if(b.dataset.cdAdd){D.done=false;D.secs+=Number(b.dataset.cdAdd);D.total=Math.max(D.total,D.secs);draw();syncButton();}
  if(a==='timer'){if(D.running)stopTimer();else if(D.secs>0){D.running=true;D.tid=setInterval(timerTick,1000);}draw();syncButton();}
  if(a==='treset'){stopTimer();D.done=false;D.secs=D.total;draw();syncButton();}
  if(a==='groups'){D.groups=makeGroups(D.names,D.gcount);draw();}
  if(b.dataset.cdPt){const k=b.dataset.cdPt;D[k]=Math.max(0,D[k]+Number(b.dataset.d));draw();}
  if(a==='preset'){D.a=D.b=0;draw();}});
document.addEventListener('change',e=>{if(!D.g)return;if(e.target.matches('[data-cd-section]')){D.section=e.target.value;try{localStorage.setItem(key(D.g),D.section)}catch{}D.out=[];D.last='';D.groups=null;D.angle=0;loadNames();draw();}
  if(e.target.matches('[data-cd-gcount]')){D.gcount=Number(e.target.value);D.groups=null;draw();}});
document.addEventListener('keydown',e=>{if(!D.open||!document.getElementById('cdock'))return;if(e.key===' '&&D.tab==='wheel'&&!/INPUT|SELECT|TEXTAREA|BUTTON/.test(e.target.tagName)){e.preventDefault();spin();}});
