// يبني sw.js: قائمة ملفات الموقع التي تُحفظ للعمل بدون إنترنت + رقم إصدار من محتواها.
// شغّله بعد أي تعديل: node tools/build-sw.mjs   (وللتحقق فقط: --check)
import {readFileSync,writeFileSync,readdirSync,statSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {join,relative} from 'node:path';
const root=new URL('..',import.meta.url).pathname;
const SKIP_DIRS=new Set(['.git','tests','server','tools','node_modules','cmaps','standard_fonts']);
const SKIP=/(\.md|\.txt|LICENSE|sw\.js|lesson-demo\.html|lesson-offline-preview\.html|sample-lesson\.json|\.DS_Store)$/;
const KEEP=/\.(html|css|m?js|json|webmanifest|woff2|png|jpg|svg|wasm)$/;
function walk(dir){return readdirSync(dir).flatMap(f=>{const p=join(dir,f);if(statSync(p).isDirectory())return SKIP_DIRS.has(f)?[]:walk(p);return [p];});}
export function coreFiles(){return walk(root).map(p=>relative(root,p).split('\\').join('/')).filter(f=>KEEP.test(f)&&!SKIP.test(f)&&!f.startsWith('.')).sort();}
export function buildSW(){const files=coreFiles(),h=createHash('sha256');for(const f of files){h.update(f);h.update(readFileSync(join(root,f)));}
  const version=h.digest('hex').slice(0,12),tpl=readFileSync(join(root,'tools/sw.template.js'),'utf8');
  return tpl.replace('__VERSION__',version).replace('__CORE__',JSON.stringify(['./',...files.map(f=>'./'+f)],null,0));}
if(process.argv[1]&&import.meta.url.endsWith(process.argv[1].split('/').pop())){const out=buildSW(),p=join(root,'sw.js');
  if(process.argv.includes('--check')){let cur='';try{cur=readFileSync(p,'utf8')}catch{}if(cur!==out){console.error('sw.js قديم: شغّل node tools/build-sw.mjs');process.exit(1);}console.log('sw.js محدّث');}
  else{writeFileSync(p,out);console.log('كُتب sw.js');}}
