import test from 'node:test';
import assert from 'node:assert/strict';
import {toNumber,getMarks,addColumn,removeColumn,setScore,fillColumn,summary,studentStats,toCSV} from '../src/data/marks.mjs';
const mem=()=>{const m={};return {getItem:k=>m[k]??null,setItem:(k,v)=>{m[k]=v}};};

test('Arabic digits and decimal separators parse',()=>{assert.equal(toNumber('٨٫٥'),8.5);assert.equal(toNumber('9,5'),9.5);assert.equal(toNumber(''),null);assert.ok(Number.isNaN(toNumber('abc')));});

test('columns, scores, limits and removal',()=>{const s=mem();const c=addColumn('g4-1',{title:'اختبار ١',max:'١٠'},s);
  setScore('g4-1',c.id,'محمد','٩',s);setScore('g4-1',c.id,'سعد',4,s);
  assert.throws(()=>setScore('g4-1',c.id,'سعد',11,s));assert.throws(()=>setScore('g4-1',c.id,'سعد','x',s));
  assert.equal(getMarks('g4-1',s).scores[c.id]['محمد'],9);
  setScore('g4-1',c.id,'سعد','',s);assert.equal(getMarks('g4-1',s).scores[c.id]['سعد'],undefined);
  assert.equal(fillColumn('g4-1',c.id,['محمد','سعد','خالد'],s),2);assert.equal(getMarks('g4-1',s).scores[c.id]['محمد'],9);
  removeColumn('g4-1',c.id,s);assert.equal(getMarks('g4-1',s).cols.length,0);
  assert.throws(()=>addColumn('bad id!',{title:'x',max:5},s));assert.throws(()=>addColumn('g4-1',{title:'',max:5},s));});

test('summary levels use only rated assessments',()=>{const s=mem();const a=addColumn('x',{title:'أ',max:10},s),b=addColumn('x',{title:'ب',max:20},s);
  setScore('x',a.id,'متقن',10,s);setScore('x',b.id,'متقن',18,s);setScore('x',a.id,'ضعيف',3,s);
  const book=getMarks('x',s),sum=summary(book,['متقن','ضعيف','غائب']);
  assert.equal(Math.round(studentStats(book,'متقن').pct),93);assert.equal(studentStats(book,'ضعيف').level.id,'low');
  assert.equal(sum.rated,2);assert.equal(sum.support[0].name,'ضعيف');assert.equal(sum.top[0].name,'متقن');
  const csv=toCSV(book,['متقن','ضعيف']);assert.ok(csv.startsWith('﻿'));assert.ok(csv.includes('أ (10)'));assert.ok(csv.includes('93%'));});
