// إعدادات المعلم والمدرسة: تُحفظ على هذا الجهاز فقط وتُستعمل في الترحيب وترويسة الطباعة.
const KEY='teacher-school-settings';
const clip=(v,m)=>typeof v==='string'?v.slice(0,m):'';
export function getSettings(){let d={};try{d=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch{}
  const lines=Array.isArray(d.lines)?d.lines.filter(x=>typeof x==='string').map(x=>x.slice(0,120)).slice(0,5):clip(d.school,180)?[clip(d.school,180)]:[];
  return {lines,school:lines.join(' • '),teacher:clip(d.teacher,100),subject:clip(d.subject,60)||'الرياضيات',term:clip(d.term,80)};}
export function saveSettings(s){const lines=(s.lines||[]).map(x=>String(x).trim().slice(0,120)).filter(Boolean).slice(0,5);
  localStorage.setItem(KEY,JSON.stringify({lines,school:lines.join(' • ').slice(0,180),teacher:clip(s.teacher,100).trim(),subject:clip(s.subject,60).trim(),term:clip(s.term,80).trim()}));}
