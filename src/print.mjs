// معاينة الطباعة داخل الموقع: تعرض الورقة بحجم A4، ثم تطبعها أو تحفظها PDF من نافذة الطباعة نفسها (تعمل على الآيباد أيضًا).
let current=null;
export function showPrintPreview({title,body,variants=null,active=0,onDownload=null}){current={title,body,variants,active,onDownload};draw();document.body.classList.add('print-preview');}
function draw(){const c=current;if(!c)return;let root=document.getElementById('print-root');if(!root){root=document.createElement('div');root.id='print-root';document.body.append(root);}
  const body=c.variants?c.variants[c.active].body:c.body;
  root.innerHTML=`<div class="pp-bar" role="toolbar" aria-label="أدوات الطباعة"><b>${c.title}</b>${c.variants?`<div class="pp-seg">${c.variants.map((v,i)=>`<button data-pp-variant="${i}" aria-pressed="${i===c.active}">${v.label}</button>`).join('')}</div>`:''}<div class="pp-actions"><button class="pp-primary" data-pp="print">طباعة / حفظ PDF</button>${c.onDownload?'<button data-pp="download">تنزيل ملف</button>':''}<button data-pp="close">إغلاق</button></div></div><div class="pp-sheet-wrap"><div class="pp-sheet">${body}</div></div>`;}
export function closePrintPreview(){document.body.classList.remove('print-preview');document.getElementById('print-root')?.remove();current=null;}
document.addEventListener('click',e=>{const b=e.target.closest('#print-root button');if(!b||!current)return;
  if(b.dataset.ppVariant!==undefined){current.active=Number(b.dataset.ppVariant);draw();return;}
  const a=b.dataset.pp;if(a==='print')window.print();if(a==='close')closePrintPreview();if(a==='download')current.onDownload?.(current.active);});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&current)closePrintPreview();});
window.addEventListener('hashchange',()=>{if(current)closePrintPreview();});
window.showPrintPreview=showPrintPreview;
