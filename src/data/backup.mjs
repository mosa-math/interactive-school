// نسخة احتياطية كاملة لبيانات المعلم المحفوظة على هذا الجهاز، في ملف واحد يحفظه المعلم بنفسه.
// تشمل: الصفوف، الإعدادات، كشوف الطلاب، الدرجات، تفضيلات القلم، ملاحظات الكتاب، الدروس المحضّرة. لا تشمل ملفات الكتب PDF.
import {openSchoolDB} from './database.mjs';
export const LOCAL_KEYS=['teacher-grade-folders-v1','teacher-school-settings','class-rosters-v1','class-marks-v1','ink-prefs-v1'];
const NOTES_DB='book-notes-v1',NOTES='pages';
const idb=(name,store)=>new Promise((res,rej)=>{const r=indexedDB.open(name,1);r.onupgradeneeded=()=>{if(!r.result.objectStoreNames.contains(store))r.result.createObjectStore(store);};r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error);});
async function readNotes(){const d=await idb(NOTES_DB,NOTES);try{return await new Promise((res,rej)=>{const out={},t=d.transaction(NOTES,'readonly'),c=t.objectStore(NOTES).openCursor();c.onsuccess=()=>{const k=c.result;if(k){out[k.key]=k.value;k.continue();}};t.oncomplete=()=>res(out);t.onerror=()=>rej(t.error);});}finally{d.close();}}
async function writeNotes(notes){const d=await idb(NOTES_DB,NOTES);try{await new Promise((res,rej)=>{const t=d.transaction(NOTES,'readwrite'),s=t.objectStore(NOTES);s.clear();for(const [k,v] of Object.entries(notes))if(typeof k==='string'&&Array.isArray(v))s.put(v,k);t.oncomplete=res;t.onerror=()=>rej(t.error);});}finally{d.close();}}
async function readLessons(){const d=await openSchoolDB();try{return await new Promise((res,rej)=>{const t=d.transaction('lessons','readonly'),r=t.objectStore('lessons').getAll();t.oncomplete=()=>res(r.result||[]);t.onerror=()=>rej(t.error);});}finally{d.close();}}
async function writeLessons(rows){const d=await openSchoolDB();try{await new Promise((res,rej)=>{const t=d.transaction('lessons','readwrite'),s=t.objectStore('lessons');for(const l of rows)if(l&&typeof l.id==='string')s.put(l);t.oncomplete=res;t.onerror=()=>rej(t.error);});}finally{d.close();}}

export async function makeBackup(storage=localStorage){const local={};for(const k of LOCAL_KEYS){const v=storage.getItem(k);if(v!=null)local[k]=v;}
  let notes={},lessons=[];try{notes=await readNotes();}catch{}try{lessons=await readLessons();}catch{}
  return {app:'minasati-backup',version:1,created:new Date().toISOString(),local,notes,lessons};}
export function validBackup(d){return !!d&&d.app==='minasati-backup'&&d.version===1&&d.local&&typeof d.local==='object'&&Object.entries(d.local).every(([k,v])=>LOCAL_KEYS.includes(k)&&typeof v==='string'&&(()=>{try{JSON.parse(v);return true}catch{return false}})());}
export function backupSummary(d){let students=0,cols=0;try{students=Object.values(JSON.parse(d.local['class-rosters-v1']||'{}')).reduce((a,r)=>a+(Array.isArray(r)?r.length:0),0);}catch{}try{cols=Object.values(JSON.parse(d.local['class-marks-v1']||'{}')).reduce((a,b)=>a+(b.cols?.length||0),0);}catch{}
  return {students,cols,notes:Object.keys(d.notes||{}).length,lessons:(d.lessons||[]).length,created:d.created};}
export async function restoreBackup(d,storage=localStorage){if(!validBackup(d))throw Error('ملف النسخة الاحتياطية غير صالح.');
  for(const k of LOCAL_KEYS){if(k in d.local)storage.setItem(k,d.local[k]);}
  if(d.notes&&typeof d.notes==='object')await writeNotes(d.notes);
  if(Array.isArray(d.lessons)&&d.lessons.length)await writeLessons(d.lessons);}
export function backupFileName(){const t=new Date(),p=x=>String(x).padStart(2,'0');return `نسخة-منصتي-${t.getFullYear()}-${p(t.getMonth()+1)}-${p(t.getDate())}.json`;}
const LAST='last-backup-at';
export const lastBackup=()=>{try{return localStorage.getItem(LAST)||''}catch{return ''}};
export const markBackup=()=>{try{localStorage.setItem(LAST,new Date().toISOString())}catch{}};
