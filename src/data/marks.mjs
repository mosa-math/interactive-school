// درجات الطلاب: تُحفظ في هذا المتصفح فقط مثل الكشوف، ولا تُرفع إلى الموقع أو أي خادم.
const KEY='class-marks-v1';
const MAX_COLS=60;
export const KINDS=['اختبار قصير','ورقة عمل','واجب','مشاركة','مهمة أدائية','اختبار'];
export const LEVELS=[
  {id:'top',label:'متقن',min:90},
  {id:'good',label:'متقدم',min:75},
  {id:'ok',label:'متمكن',min:60},
  {id:'low',label:'يحتاج دعمًا',min:0}
];
const ar=v=>String(v).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]).replace('.', '٫');
const okId=id=>typeof id==='string'&&/^[a-zA-Z0-9-]{1,80}$/.test(id);
function all(storage=globalThis.localStorage){try{const d=JSON.parse(storage.getItem(KEY)||'{}');return d&&typeof d==='object'&&!Array.isArray(d)?d:{}}catch{return {}}}
function put(d,storage=globalThis.localStorage){storage.setItem(KEY,JSON.stringify(d));}

/** يحوّل «٨٫٥» أو «8,5» أو «٨.٥» إلى رقم، ويعيد null للفارغ وNaN للنص غير الصالح. */
export function toNumber(v){const s=String(v??'').trim().replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٫,،]/g,'.');if(!s)return null;return /^\d+(\.\d+)?$/.test(s)?Number(s):NaN;}

export function getMarks(sectionId,storage){const b=all(storage)[sectionId]||{};
  const cols=Array.isArray(b.cols)?b.cols.filter(c=>c&&okId(c.id)&&typeof c.title==='string'&&c.max>0).slice(0,MAX_COLS):[];
  const scores={};for(const c of cols){const m=b.scores?.[c.id];scores[c.id]={};if(m&&typeof m==='object')for(const [k,v] of Object.entries(m))if(typeof v==='number'&&v>=0&&v<=c.max)scores[c.id][k]=v;}
  return {cols,scores};}
function save(sectionId,book,storage){if(!okId(sectionId))throw Error('فصل غير صالح.');const d=all(storage);if(book.cols.length)d[sectionId]=book;else delete d[sectionId];put(d,storage);}

export function addColumn(sectionId,{title,max,kind,date},storage){const b=getMarks(sectionId,storage);if(b.cols.length>=MAX_COLS)throw Error('الحد الأقصى ٦٠ تقييمًا للفصل.');
  const t=String(title||'').trim().slice(0,60),m=toNumber(max);if(!t)throw Error('اكتب اسم التقييم.');if(!(m>0&&m<=100))throw Error('الدرجة العظمى بين ١ و١٠٠.');
  const col={id:'c'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),title:t,max:m,kind:KINDS.includes(kind)?kind:KINDS[0],date:String(date||'').slice(0,10)};
  b.cols.push(col);b.scores[col.id]={};save(sectionId,b,storage);return col;}
export function removeColumn(sectionId,colId,storage){const b=getMarks(sectionId,storage);b.cols=b.cols.filter(c=>c.id!==colId);delete b.scores[colId];save(sectionId,b,storage);}
export function setScore(sectionId,colId,name,value,storage){const b=getMarks(sectionId,storage),c=b.cols.find(x=>x.id===colId);if(!c)throw Error('التقييم غير موجود.');
  const v=typeof value==='number'?value:toNumber(value);if(Number.isNaN(v))throw Error('اكتب رقمًا.');if(v!==null&&(v<0||v>c.max))throw Error(`الدرجة بين ٠ و${ar(c.max)}.`);
  if(v===null)delete b.scores[colId][name];else b.scores[colId][name]=Math.round(v*100)/100;save(sectionId,b,storage);return v;}
export function fillColumn(sectionId,colId,names,storage){const b=getMarks(sectionId,storage),c=b.cols.find(x=>x.id===colId);if(!c)return 0;let k=0;for(const nm of names)if(b.scores[colId][nm]===undefined){b.scores[colId][nm]=c.max;k++;}save(sectionId,b,storage);return k;}

export const levelOf=pct=>pct==null?null:LEVELS.find(l=>pct>=l.min);
/** نسبة الطالب = مجموع درجاته ÷ مجموع العظمى للتقييمات التي رُصدت له. */
export function studentStats(book,name){let got=0,max=0,count=0;const items=[];for(const c of book.cols){const v=book.scores[c.id]?.[name];if(v===undefined)continue;got+=v;max+=c.max;count++;items.push({col:c,v,pct:v/c.max*100});}
  const pct=max?got/max*100:null;return {name,pct,count,items,level:levelOf(pct)};}
export function columnStats(book,c,names){const vs=names.map(nm=>book.scores[c.id]?.[nm]).filter(v=>v!==undefined);const avg=vs.length?vs.reduce((a,b)=>a+b,0)/vs.length:null;return {col:c,count:vs.length,avg,pct:avg==null?null:avg/c.max*100};}
export function summary(book,names){const st=names.map(nm=>studentStats(book,nm)),rated=st.filter(s=>s.pct!=null);
  const avg=rated.length?rated.reduce((a,s)=>a+s.pct,0)/rated.length:null;
  const dist=LEVELS.map(l=>({...l,count:rated.filter(s=>s.level.id===l.id).length}));
  return {students:st,rated:rated.length,avg,level:levelOf(avg),dist,cols:book.cols.map(c=>columnStats(book,c,names)),
    support:rated.filter(s=>s.level.id==='low').sort((a,b)=>a.pct-b.pct),top:[...rated].sort((a,b)=>b.pct-a.pct).filter(s=>s.level.id==='top').slice(0,5),
    missing:st.filter(s=>s.count<book.cols.length&&book.cols.length).length};}
/** ملف CSV يفتحه Excel بالعربية (BOM + فاصلة). */
export function toCSV(book,names){const q=v=>{const s=String(v);return /[",\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s;};
  const head=['م','اسم الطالب',...book.cols.map(c=>`${c.title} (${c.max})`),'النسبة','المستوى'];
  const rows=names.map((nm,i)=>{const s=studentStats(book,nm);return [i+1,nm,...book.cols.map(c=>book.scores[c.id]?.[nm]??''),s.pct==null?'':Math.round(s.pct)+'%',s.level?.label||''];});
  return '﻿'+[head,...rows].map(r=>r.map(q).join(',')).join('\r\n');}
