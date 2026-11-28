// عارض الدرس البصري: شرائح ١٦:٩ بتصميم الموقع، كشف الخطوات بالنقر، أسئلة تفاعلية، رسوم رياضية، وقلم ومؤشر فوق الشريحة.
import {escape as esc,digit as n,calculationCheck} from '../lesson-core.mjs';
import {ink,attach,undo,updateCursor,savePrefs,COLORS} from './ink.mjs';

let P=null; // {g,lesson,i,shown,pick}
const svgI={close:'<path d="M6 6l12 12M18 6 6 18"/>',next:'<path d="m15 6-6 6 6 6"/>',prev:'<path d="m9 6 6 6-6 6"/>',full:'<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',hand:'<path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V11M11 10V4.5a1.5 1.5 0 0 1 3 0V11M14 10.5V6a1.5 1.5 0 0 1 3 0v8.5a6.5 6.5 0 0 1-13 0V12a1.5 1.5 0 0 1 3 0v1"/>',pen:'<path d="m4 20 4-1 11-11-3-3L5 16z"/><path d="M14 6l3 3"/>',laser:'<circle cx="12" cy="12" r="3.2" fill="#EF2323" stroke="none"/><circle cx="12" cy="12" r="7" stroke-opacity=".45"/>',erase:'<path d="m7 21-4-4L14 6l6 6-9 9z"/><path d="M7 21h13M9 11l6 6"/>',undo:'<path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-2"/>',check:'<path d="m5 12 4 4L19 6"/>'};
const ic=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${svgI[k]}</svg>`;
const KIND={cover:'',goals:'الأهداف',concept:'شرح',example:'مثال محلول',activity:'نشاط',quiz:'سؤال',summary:'الخلاصة'};
const ar=v=>n(v);

/* الرسوم */
function trailingZeros(x){let z=0;while(x>0&&x%10===0){z++;x/=10;}return z;}
function patternVisual(v,shown,total){const rows=v.rows||[],k=Math.max(1,Math.min(rows.length,Math.ceil(rows.length*(shown+1)/(total+1))));
  return `<table class="v-pattern"><tbody>${rows.slice(0,k).map(([a,b])=>{const r=a*b,z=trailingZeros(b),txt=String(r),head=txt.slice(0,txt.length-z),tail=txt.slice(txt.length-z);
    const zb=t=>t?`<b class="z">${ar(t)}</b>`:'';return `<tr><td>${ar(a)}</td><td class="op">×</td><td>${ar(String(b).slice(0,String(b).length-z))}${zb(String(b).slice(String(b).length-z))}</td><td class="op">=</td><td>${ar(head)}${zb(tail)}</td></tr>`;}).join('')}</tbody></table>`;}
function columnVisual(v,shown){const {a,b}=v,tens=Math.floor(b/10),prod=a*b,partial=String(a*tens);const res=shown>=2?ar(partial)+'<b class="z">'+ar(0)+'</b>':shown>=1?'<b class="z">'+ar(0)+'</b>':'';
  return `<div class="v-column" dir="ltr"><div class="row">${ar(a)}</div><div class="row"><span class="op">×</span>${ar(tens)}<span class="${shown>=1?'z':''}">${ar(0)}</span></div><div class="rule"></div><div class="row res">${res||'&nbsp;'}</div></div>`;}
function visualHTML(s,shown){const v=s.visual;if(!v)return '';if(v.type==='pattern')return patternVisual(v,shown,s.steps.length);if(v.type==='column')return columnVisual(v,shown);return '';}
function imageSrc(l,s){const a=l.assets?.[s.imageIndex];return a?.image||'';}

/* الشريحة */
function slideHTML(){const {lesson:l,i,shown}=P,s=l.slides[i],steps=s.steps||[],calc=s.calculation&&s.calculation.a>=0?calculationCheck(s):null,img=imageSrc(l,s),vis=visualHTML(s,shown);
  const stepList=(cls='')=>steps.length?`<ol class="s-steps ${cls}">${steps.map((t,k)=>`<li class="${k<shown?'on':''}${k===shown-1?' now':''}"><span class="num">${ar(k+1)}</span><span>${esc(t)}</span></li>`).join('')}</ol>`:'';
  const tag=KIND[s.kind]?`<span class="s-tag k-${s.kind}">${KIND[s.kind]}</span>`:'';
  const page=s.page?`<span class="s-page">كتابي ص ${ar(s.page)}</span>`:'';
  if(s.kind==='cover')return `<div class="pslide s-cover"><span class="s-kicker">${esc(l.chapter||'')}</span><h1>${esc(s.title)}</h1><p>${esc(s.body)}</p><span class="s-mark" aria-hidden="true">${ar(l.code||'')}</span></div>`;
  if(s.kind==='quiz'){const pick=P.pick;return `<div class="pslide s-quiz">${tag}${page}<h2>${esc(s.question||s.title)}</h2><div class="opts">${(s.options||[]).map((o,k)=>{const st=pick===null?'':k===s.correct?' right':k===pick?' wrong':' dim';return `<button class="opt${st}" data-opt="${k}"><span class="key">${['أ','ب','ج','د'][k]}</span>${esc(o)}</button>`;}).join('')}</div>${pick!==null?`<p class="expl ${pick===s.correct?'good':'bad'}">${pick===s.correct?'إجابة صحيحة. ':'الإجابة الصحيحة: '+esc(s.options[s.correct])+'. '}${esc(s.explanation||'')}</p>`:`<p class="expl hint">اختر إجابة، أو اضغط «التالي» لإظهارها.</p>`}</div>`;}
  const side=vis||(img?`<img class="s-img" src="${esc(img)}" alt="">`:'');
  return `<div class="pslide s-${s.kind}${side?' has-side':''}"><div class="s-main">${tag}${page}<h2>${esc(s.title)}</h2>${s.body?`<p class="s-body">${esc(s.body)}</p>`:''}${stepList(s.kind==='goals'||s.kind==='summary'?'big':'')}${calc&&shown>=steps.length&&calc.state==='ok'?`<span class="s-ok">${ic('check')}تحقق آلي من الحساب</span>`:''}</div>${side?`<div class="s-side">${side}</div>`:''}</div>`;}

function toolsHTML(){const t=ink.tool,tools=[['view','hand','تصفح'],['pen','pen','قلم'],['laser','laser','مؤشر'],['erase','erase','ممحاة']];
  return `<div class="p-tools">${tools.map(([k,i,l])=>`<button class="p-btn${t===k?' on':''}" data-ptool="${k}" aria-pressed="${t===k}" title="${l}">${ic(i)}<span>${l}</span></button>`).join('')}${t==='pen'?COLORS.slice(0,4).map(([c,name])=>`<button class="p-sw${ink.color===c?' on':''}" style="background:${c}" data-pcolor="${c}" aria-label="${name}"></button>`).join(''):''}<button class="p-btn" data-pundo title="تراجع">${ic('undo')}<span>تراجع</span></button></div>`;}
function chrome(){const {lesson:l,i}=P,total=l.slides.length,s=l.slides[i],more=(s.steps?.length||0)>P.shown||(s.kind==='quiz'&&P.pick===null&&s.options?.length);
  return `<div class="p-top"><a class="p-btn" href="#grade/${P.g.id}" aria-label="إغلاق العرض">${ic('close')}</a><div class="p-title"><b>${esc(l.title)}</b><small>${ar(i+1)} / ${ar(total)}</small></div><button class="p-btn" data-pfull title="ملء الشاشة">${ic('full')}<span>${document.fullscreenElement||document.webkitFullscreenElement?'خروج من ملء الشاشة':'ملء الشاشة'}</span></button></div>
  <div class="p-stage" id="p-stage"><div class="p-frame" id="p-frame"><div id="p-slide"></div><canvas id="p-ink" class="ink"></canvas><canvas id="p-over" class="ink over" aria-hidden="true"></canvas></div></div>
  <div class="p-bottom">${toolsHTML()}<div class="p-nav"><button class="p-btn" data-pgo="-1" aria-label="السابق"${i===0&&P.shown===0?' disabled':''}>${ic('prev')}</button><div class="p-dots" aria-hidden="true">${l.slides.map((_,k)=>`<i class="${k===i?'on':k<i?'past':''}"></i>`).join('')}</div><button class="p-btn p-next" data-pgo="1">${more?'أظهر التالي':i===total-1?'النهاية':'التالي'}${ic('next')}</button></div></div>`;}

function fit(){const st=document.getElementById('p-stage'),fr=document.getElementById('p-frame');if(!st||!fr)return;const W=st.clientWidth-8,H=st.clientHeight-8,w=Math.min(W,H*16/9),h=w*9/16;fr.style.width=w+'px';fr.style.height=h+'px';fr.style.setProperty('--u',(w/100)+'px');
  const dpr=Math.min(window.devicePixelRatio||1,2);for(const id of ['p-ink','p-over']){const c=document.getElementById(id);c.width=Math.round(w*dpr);c.height=Math.round(h*dpr);c.style.width=w+'px';c.style.height=h+'px';}
  shrink();attach(document.getElementById('p-ink'),`slide:${P.lesson.id}:${P.i}`,document.getElementById('p-over'));}
function draw(full=false){const root=document.getElementById('pres');if(!root)return;if(full){root.innerHTML=chrome();fit();}else{const tmp=document.createElement('div');tmp.innerHTML=chrome();root.querySelector('.p-top').replaceWith(tmp.querySelector('.p-top'));root.querySelector('.p-bottom').replaceWith(tmp.querySelector('.p-bottom'));}
  document.getElementById('p-slide').innerHTML=slideHTML();shrink();updateCursor();}
function shrink(){const el=document.querySelector('#p-slide .pslide');if(!el)return;let k=1;el.style.setProperty('--k',1);const over=()=>[el,...el.querySelectorAll('.s-main,.s-side')].some(x=>x.scrollHeight>x.clientHeight+2);while(over()&&k>.55){k-=.06;el.style.setProperty('--k',k);}}
function go(d){const l=P.lesson,s=l.slides[P.i];
  if(d>0){if((s.steps?.length||0)>P.shown){P.shown++;return draw();}if(s.kind==='quiz'&&P.pick===null&&s.options?.length){P.pick=-2;return draw();}if(P.i<l.slides.length-1){P.i++;P.shown=0;P.pick=null;draw();fit();}}
  else{if(P.shown>0&&(s.steps?.length||0)){P.shown--;return draw();}if(P.i>0){P.i--;const p=l.slides[P.i];P.shown=p.steps?.length||0;P.pick=null;draw();fit();}}
  history.replaceState(null,'',`#present/${P.g.id}/${encodeURIComponent(l.id)}/${P.i+1}`);}

export function renderPresenter(root,g,lesson,start=1){P={g,lesson,i:Math.min(Math.max(0,(Number(start)||1)-1),lesson.slides.length-1),shown:0,pick:null};ink.tool='view';
  document.body.classList.add('presenting');root.innerHTML='<div class="pres" id="pres" dir="rtl"></div>';draw(true);}
export function closePresenter(){document.body.classList.remove('presenting');P=null;}

const fsEl=()=>document.fullscreenElement||document.webkitFullscreenElement;
document.addEventListener('click',e=>{if(!P||!document.getElementById('pres'))return;const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.pgo)go(Number(d.pgo));
  if(d.opt!==undefined&&P.pick===null){P.pick=Number(d.opt);draw();}
  if(d.ptool){ink.tool=d.ptool;draw();}
  if(d.pcolor){ink.color=d.pcolor;savePrefs();draw();}
  if('pundo' in d)undo();
  if('pfull' in d){const el=document.getElementById('pres');try{if(fsEl())(document.exitFullscreen||document.webkitExitFullscreen).call(document);else if(el.requestFullscreen)el.requestFullscreen().catch(()=>{});else el.webkitRequestFullscreen?.();}catch{}}});
for(const ev of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(ev,()=>{if(P&&document.getElementById('pres')){draw();setTimeout(fit,150);}});
document.addEventListener('keydown',e=>{if(!P||!document.getElementById('pres')||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;
  if(['ArrowLeft','PageDown',' ','Enter'].includes(e.key)){e.preventDefault();go(1);}else if(['ArrowRight','PageUp','Backspace'].includes(e.key)){e.preventDefault();go(-1);}
  else if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();undo();}});
let rz;window.addEventListener('resize',()=>{if(!P||!document.getElementById('pres'))return;clearTimeout(rz);rz=setTimeout(fit,120);});
/* السحب الأفقي يغيّر الشريحة، ويمنع Safari من سحب الشاشة للخروج من ملء الشاشة */
const sw={on:false,x:0,y:0};
document.addEventListener('touchstart',e=>{if(!P||!e.target.closest?.('#p-stage')||e.touches.length!==1||ink.tool!=='view')return;sw.on=true;sw.x=e.touches[0].clientX;sw.y=e.touches[0].clientY;},{passive:true,capture:true});
document.addEventListener('touchmove',e=>{if(P&&e.target.closest?.('#pres'))e.preventDefault();},{passive:false,capture:true});
document.addEventListener('touchend',e=>{if(!sw.on)return;sw.on=false;const t=e.changedTouches[0],dx=t.clientX-sw.x,dy=t.clientY-sw.y;if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*1.4)go(dx>0?1:-1);},{capture:true});
