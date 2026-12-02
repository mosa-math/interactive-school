// صفحة الفصل: الدرجات، الأسماء، ملخص الأداء. كل البيانات على هذا الجهاز فقط.
import {escape as esc,digit as n} from '../lesson-core.mjs';
import {getRoster} from './data/roster.mjs';
import {getMarks,addColumn,removeColumn,setScore,fillColumn,studentStats,columnStats,summary,toCSV,KINDS,LEVELS} from './data/marks.mjs';
import {getSettings} from './data/settings.mjs';
import {PAPER_CSS} from '../assessment.mjs';

const pct=v=>v==null?'—':n(Math.round(v))+'٪';
const num=v=>v==null?'':n(Math.round(v*100)/100).replace('.', '٫');
const lv=l=>l?`<span class="lv lv-${l.id}">${l.label}</span>`:'<span class="lv lv-none">—</span>';
const students=k=>k===1?'طالب واحد':k===2?'طالبان':k<=10?`${n(k)} طلاب`:`${n(k)} طالبًا`;
let ctx=null;

export function classAverage(sectionId){const names=getRoster(sectionId),b=getMarks(sectionId);if(!b.cols.length||!names.length)return null;return summary(b,names);}

export function rosterView(g,s,tab){const names=getRoster(s.id),book=getMarks(s.id);ctx={g,s};
  if(!['marks','names','summary'].includes(tab))tab=names.length?'marks':'names';
  const tabs=[['marks','الدرجات'],['summary','ملخص الأداء'],['names','الأسماء']].map(([k,l])=>`<a role="tab" href="#roster/${g.id}/${s.id}/${k}" aria-selected="${k===tab}">${l}</a>`).join('');
  const body=tab==='names'?namesView(g,s,names):tab==='summary'?summaryView(g,s,names,book):marksView(g,s,names,book);
  return `<nav class="mx-crumbs"><a href="#home">صفوفي</a><span aria-hidden="true">/</span><a href="#grade/${g.id}">الصف ${esc(g.name)}</a><span aria-hidden="true">/</span><span>${esc(s.name)}</span></nav>
  <section class="mx-row"><div><h1 class="mx-title">${esc(s.name)}</h1><p class="mx-muted">${names.length?students(names.length):'لا توجد أسماء بعد'}${book.cols.length?`، ${book.cols.length===1?'تقييم واحد':book.cols.length===2?'تقييمان':n(book.cols.length)+' '+(book.cols.length<=10?'تقييمات':'تقييمًا')}`:''}</p></div><div class="chips"><a class="btn btn-soft" href="#tools/${g.id}/${s.id}">ابدأ الحصة</a></div></section>
  <div class="tabs mk-tabs" role="tablist">${tabs}</div><p id="mk-status" class="mk-status" role="status" aria-live="polite"></p>${body}`;}

function namesView(g,s,names){return `<section class="mx-panel"><label for="roster-names">أسماء الطلاب، اسم في كل سطر</label><p class="mx-note">يمكنك لصق الأسماء من نظام نور أو من ملف Excel. تُحفظ على هذا الجهاز وهذا المتصفح فقط، ولا تُرفع إلى الموقع أو إلى أي خادم. الدرجات مربوطة بالاسم، فإن عدّلت اسمًا انفصلت عنه درجاته السابقة.</p><textarea id="roster-names" class="roster" maxlength="20000" placeholder="محمد أحمد&#10;عبدالله سعد&#10;...">${esc(names.join('\n'))}</textarea><div class="chips"><button class="btn btn-primary" data-save-roster="${s.id}" data-grade="${g.id}">حفظ الكشف</button><button class="btn btn-outline" data-clear-roster="${s.id}" data-grade="${g.id}">مسح الكشف</button></div><p id="roster-status" role="status"></p></section>`;}

function addForm(book){const k=book.cols.length;return `<details class="mx-panel mk-add"${k?'':' open'}><summary>إضافة تقييم</summary><div class="mk-form">
  <label>النوع<select id="mk-kind">${KINDS.map(x=>`<option>${x}</option>`).join('')}</select></label>
  <label>الاسم<input id="mk-title" maxlength="60" placeholder="مثل: اختبار قصير ١ — الضرب"></label>
  <label>الدرجة العظمى<input id="mk-max" inputmode="decimal" value="١٠" maxlength="5"></label>
  <button class="btn btn-primary" data-mk-add>إضافة</button></div></details>`;}

function marksView(g,s,names,book){
  if(!names.length)return `<section class="mx-panel mk-empty"><h2 class="mx-h2">أضف أسماء الطلاب أولًا</h2><p class="mx-note">بعد إضافة الكشف يظهر جدول الدرجات هنا.</p><a class="btn btn-primary" href="#roster/${g.id}/${s.id}/names">إضافة الأسماء</a></section>`;
  if(!book.cols.length)return addForm(book)+`<p class="mx-note">أضف أول تقييم (اختبار قصير، ورقة عمل، واجب…) ثم ارصد الدرجات في الجدول. اكتب الدرجة واضغط Enter للانتقال إلى الطالب التالي.</p>`;
  const head=book.cols.map(c=>`<th class="mk-col" scope="col"><div class="mk-ch"><b title="${esc(c.title)}">${esc(c.title)}</b><small>${esc(c.kind)}، من ${n(c.max)}</small><div class="mk-cact"><button data-mk-fill="${c.id}" title="الدرجة الكاملة لكل خانة فارغة">كامل للفارغ</button><button data-mk-del="${c.id}" aria-label="حذف ${esc(c.title)}">حذف</button></div></div></th>`).join('');
  const rows=names.map((nm,i)=>{const st=studentStats(book,nm);return `<tr data-name="${esc(nm)}"><td class="mk-i">${n(i+1)}</td><th scope="row" class="mk-name">${esc(nm)}</th>${book.cols.map((c,j)=>`<td><input class="mk-cell" inputmode="decimal" autocomplete="off" data-col="${c.id}" data-r="${i}" data-c="${j}" value="${num(book.scores[c.id]?.[nm])}" aria-label="${esc(nm)} — ${esc(c.title)}"></td>`).join('')}<td class="mk-pct">${pct(st.pct)}</td><td class="mk-lv">${lv(st.level)}</td></tr>`;}).join('');
  const foot=book.cols.map(c=>{const cs=columnStats(book,c,names);return `<td data-foot="${c.id}">${cs.avg==null?'—':num(cs.avg)}</td>`;}).join('');
  const sm=summary(book,names);
  return addForm(book)+`<div class="mk-wrap"><table class="mk-table"><thead><tr><th class="mk-i">م</th><th class="mk-name" scope="col">الطالب</th>${head}<th>النسبة</th><th>المستوى</th></tr></thead><tbody>${rows}</tbody><tfoot><tr><td></td><th scope="row" class="mk-name">متوسط الفصل</th>${foot}<td id="mk-avg">${pct(sm.avg)}</td><td>${lv(sm.level)}</td></tr></tfoot></table></div>
  <div class="chips"><a class="btn btn-soft" href="#roster/${g.id}/${s.id}/summary">ملخص الأداء</a><button class="btn btn-outline" data-mk-print="1">طباعة كشف الدرجات</button><button class="btn btn-outline" data-mk-csv>تصدير Excel</button></div>
  <p class="mx-note">النسبة تُحسب من التقييمات المرصودة للطالب فقط، فالخانة الفارغة لا تُحسب صفرًا. اكتب ٠ إن كانت الدرجة صفرًا.</p>`;}

function bar(p,cls=''){return `<span class="mk-bar ${cls}"><i style="width:${Math.max(0,Math.min(100,p||0))}%"></i></span>`;}
function summaryView(g,s,names,book){
  if(!names.length||!book.cols.length)return `<section class="mx-panel mk-empty"><h2 class="mx-h2">لا توجد درجات بعد</h2><p class="mx-note">يظهر الملخص بعد رصد أول تقييم.</p><a class="btn btn-primary" href="#roster/${g.id}/${s.id}/${names.length?'marks':'names'}">${names.length?'رصد الدرجات':'إضافة الأسماء'}</a></section>`;
  const sm=summary(book,names);
  const kpi=`<div class="mk-kpis"><div class="mk-kpi"><small>متوسط الفصل</small><b>${pct(sm.avg)}</b>${lv(sm.level)}</div><div class="mk-kpi"><small>التقييمات</small><b>${n(book.cols.length)}</b><span class="mx-note">${sm.missing?`${students(sm.missing)} لم تكتمل درجاتهم`:'كل الدرجات مرصودة'}</span></div><div class="mk-kpi"><small>متقن</small><b>${n(sm.dist[0].count)}</b><span class="mx-note">من ${students(sm.rated)}</span></div><div class="mk-kpi warn"><small>يحتاج دعمًا</small><b>${n(sm.support.length)}</b><span class="mx-note">أقل من ٦٠٪</span></div></div>`;
  const dist=`<section class="mx-panel"><h2 class="mx-h2">توزيع المستويات</h2><div class="mk-dist">${sm.dist.map(d=>d.count?`<span class="lvbg-${d.id}" style="flex:${d.count}" title="${d.label}: ${n(d.count)}">${n(d.count)}</span>`:'').join('')}</div><div class="mk-legend">${sm.dist.map(d=>`<span><i class="lvbg-${d.id}"></i>${d.label} (${d.id==='low'?'أقل من ٦٠':'من '+n(d.min)}٪): <b>${n(d.count)}</b></span>`).join('')}</div></section>`;
  const cols=`<section class="mx-panel"><h2 class="mx-h2">متوسط كل تقييم</h2><div class="mk-rows">${sm.cols.map(c=>`<div class="mk-r"><span><b>${esc(c.col.title)}</b><small>${esc(c.col.kind)}، رُصد ${n(c.count)} من ${n(names.length)}</small></span>${bar(c.pct,c.pct!=null&&c.pct<60?'low':'')}<b>${pct(c.pct)}</b></div>`).join('')}</div></section>`;
  const weakest=st=>st.items.filter(x=>x.pct<60).sort((a,b)=>a.pct-b.pct).slice(0,2).map(x=>esc(x.col.title)).join('، ');
  const sup=`<section class="mx-panel"><h2 class="mx-h2">طلاب يحتاجون دعمًا</h2>${sm.support.length?`<div class="mk-rows">${sm.support.map(st=>`<div class="mk-r"><span><b>${esc(st.name)}</b>${weakest(st)?`<small>أضعف: ${weakest(st)}</small>`:''}</span>${bar(st.pct,'low')}<b>${pct(st.pct)}</b></div>`).join('')}</div>`:'<p class="mx-note">لا يوجد طالب أقل من ٦٠٪.</p>'}</section>`;
  const top=`<section class="mx-panel"><h2 class="mx-h2">المتميزون</h2>${sm.top.length?`<div class="mk-rows">${sm.top.map(st=>`<div class="mk-r"><span><b>${esc(st.name)}</b></span>${bar(st.pct)}<b>${pct(st.pct)}</b></div>`).join('')}</div>`:'<p class="mx-note">لا يوجد طالب بنسبة ٩٠٪ فأعلى بعد.</p>'}</section>`;
  return kpi+`<div class="mk-grid">${dist}${cols}${sup}${top}</div><div class="chips"><button class="btn btn-primary" data-mk-print="0">طباعة الملخص</button><button class="btn btn-outline" data-mk-csv>تصدير Excel</button></div>`;}

/* الطباعة */
function header(title,g,s){const h=getSettings(),lines=h.lines.length?h.lines:['المملكة العربية السعودية','وزارة التعليم'];
  return `<header class="p-head"><div class="p-lines">${lines.map(l=>`<div>${esc(l)}</div>`).join('')}</div><div class="p-titlebox"><b>${esc(s.name)}</b><span>${esc(title)}</span></div><div class="p-info"><div><b>المادة:</b> ${esc(h.subject)}</div><div><b>الصف:</b> ${esc(g.name)}</div>${h.term?`<div>${esc(h.term)}</div>`:''}</div></header>`;}
function foot(){const t=getSettings().teacher;return `<footer class="p-foot"><span>تاريخ الطباعة: ${new Date().toLocaleDateString('ar-SA-u-ca-islamic-umalqura',{day:'numeric',month:'long',year:'numeric'})}</span><span>${t?'المعلم: '+esc(t):''}</span></footer>`;}
function sheetPaper(g,s,names,book){const many=book.cols.length>8;
  return `<div class="paper mk-paper${many?' tight':''}">${header('كشف الدرجات',g,s)}<table class="mk-ptable"><thead><tr><th>م</th><th class="nm">اسم الطالب</th>${book.cols.map(c=>`<th><span>${esc(c.title)}</span><small>${n(c.max)}</small></th>`).join('')}<th>النسبة</th><th>المستوى</th></tr></thead><tbody>${names.map((nm,i)=>{const st=studentStats(book,nm);return `<tr><td>${n(i+1)}</td><td class="nm">${esc(nm)}</td>${book.cols.map(c=>`<td>${num(book.scores[c.id]?.[nm])}</td>`).join('')}<td>${pct(st.pct)}</td><td>${st.level?st.level.label:''}</td></tr>`;}).join('')}</tbody></table>${foot()}</div>`;}
function summaryPaper(g,s,names,book){const sm=summary(book,names);
  return `<div class="paper mk-paper">${header('ملخص أداء الفصل',g,s)}<div class="mk-pkpi"><div><small>متوسط الفصل</small><b>${pct(sm.avg)}</b></div><div><small>عدد الطلاب</small><b>${n(names.length)}</b></div><div><small>التقييمات</small><b>${n(book.cols.length)}</b></div>${sm.dist.map(d=>`<div><small>${d.label}</small><b>${n(d.count)}</b></div>`).join('')}</div>
  <h3 class="mk-ph">متوسط كل تقييم</h3><table class="mk-ptable"><thead><tr><th class="nm">التقييم</th><th>النوع</th><th>العظمى</th><th>المتوسط</th><th>النسبة</th><th>المرصود</th></tr></thead><tbody>${sm.cols.map(c=>`<tr><td class="nm">${esc(c.col.title)}</td><td>${esc(c.col.kind)}</td><td>${n(c.col.max)}</td><td>${c.avg==null?'—':num(c.avg)}</td><td>${pct(c.pct)}</td><td>${n(c.count)}</td></tr>`).join('')}</tbody></table>
  <div class="mk-p2"><div><h3 class="mk-ph">يحتاجون دعمًا</h3>${sm.support.length?`<table class="mk-ptable"><tbody>${sm.support.map(st=>`<tr><td class="nm">${esc(st.name)}</td><td>${pct(st.pct)}</td></tr>`).join('')}</tbody></table>`:'<p>لا يوجد.</p>'}</div><div><h3 class="mk-ph">المتميزون</h3>${sm.top.length?`<table class="mk-ptable"><tbody>${sm.top.map(st=>`<tr><td class="nm">${esc(st.name)}</td><td>${pct(st.pct)}</td></tr>`).join('')}</tbody></table>`:'<p>لا يوجد بعد.</p>'}</div></div>
  <div class="mk-plan"><b>خطة المعالجة المقترحة:</b><div></div><div></div><div></div></div>${foot()}</div>`;}

/* الأحداث */
const status=t=>{const el=document.getElementById('mk-status');if(el)el.textContent=t;};
const rerender=()=>window.renderGradeFolders?.();
function updateRow(input){const {s}=ctx,book=getMarks(s.id),names=getRoster(s.id),tr=input.closest('tr'),st=studentStats(book,tr.dataset.name);
  tr.querySelector('.mk-pct').textContent=pct(st.pct);tr.querySelector('.mk-lv').innerHTML=lv(st.level);
  const c=book.cols.find(x=>x.id===input.dataset.col),cs=columnStats(book,c,names),f=document.querySelector(`[data-foot="${c.id}"]`);if(f)f.textContent=cs.avg==null?'—':num(cs.avg);
  const sm=summary(book,names),a=document.getElementById('mk-avg');if(a){a.textContent=pct(sm.avg);a.nextElementSibling.innerHTML=lv(sm.level);}}
function commit(input){if(!ctx)return true;try{const v=setScore(ctx.s.id,input.dataset.col,input.closest('tr').dataset.name,input.value);input.value=num(v);input.removeAttribute('aria-invalid');updateRow(input);status('');return true;}catch(e){input.setAttribute('aria-invalid','true');status(e.message);return false;}}
document.addEventListener('change',e=>{if(e.target.classList?.contains('mk-cell'))commit(e.target);});
document.addEventListener('keydown',e=>{const t=e.target;if(!t.classList?.contains('mk-cell'))return;
  const go=(dr,dc)=>{const x=document.querySelector(`.mk-cell[data-r="${+t.dataset.r+dr}"][data-c="${+t.dataset.c+dc}"]`);if(x){e.preventDefault();x.focus();x.select();}};
  if(e.key==='Enter'||e.key==='ArrowDown'){if(e.key==='Enter'&&!commit(t)){e.preventDefault();return;}go(1,0);}else if(e.key==='ArrowUp')go(-1,0);});
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!ctx)return;const {g,s}=ctx;
  try{
    if(b.hasAttribute('data-mk-add')){const kind=document.getElementById('mk-kind').value,title=document.getElementById('mk-title').value.trim()||`${kind} ${n(getMarks(s.id).cols.filter(c=>c.kind===kind).length+1)}`;addColumn(s.id,{title,kind,max:document.getElementById('mk-max').value});rerender();requestAnimationFrame(()=>{const w=document.querySelector('.mk-wrap');if(w)w.scrollLeft=-w.scrollWidth;const cells=document.querySelectorAll('.mk-cell[data-r="0"]');cells[cells.length-1]?.focus();});}
    if(b.dataset.mkDel){const c=getMarks(s.id).cols.find(x=>x.id===b.dataset.mkDel);if(c&&confirm(`حذف «${c.title}» ودرجاته من هذا الجهاز؟`)){removeColumn(s.id,c.id);rerender();}}
    if(b.dataset.mkFill){const k=fillColumn(s.id,b.dataset.mkFill,getRoster(s.id));rerender();requestAnimationFrame(()=>status(k?`رُصدت الدرجة الكاملة لـ ${students(k)}.`:'لا توجد خانات فارغة.'));}
    if(b.dataset.mkPrint!==undefined){if(!document.getElementById('paper-css')){const st=document.createElement('style');st.id='paper-css';st.textContent=PAPER_CSS;document.head.append(st);}const names=getRoster(s.id),book=getMarks(s.id);
      window.showPrintPreview({title:esc(s.name),active:Number(b.dataset.mkPrint),variants:[{label:'ملخص الأداء',body:summaryPaper(g,s,names,book)},{label:'كشف الدرجات',body:sheetPaper(g,s,names,book)}]});}
    if(b.hasAttribute('data-mk-csv')){const a=document.createElement('a'),url=URL.createObjectURL(new Blob([toCSV(getMarks(s.id),getRoster(s.id))],{type:'text/csv;charset=utf-8'}));a.href=url;a.download=`درجات ${g.name} ${s.name}.csv`;a.click();setTimeout(()=>URL.revokeObjectURL(url),3000);}
  }catch(err){status(err.message);}});
export {LEVELS};
