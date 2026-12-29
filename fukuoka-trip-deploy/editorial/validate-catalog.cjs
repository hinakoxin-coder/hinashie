#!/usr/bin/env node
'use strict';
const fs=require('node:fs');
const path=require('node:path');
const base=path.resolve(__dirname,'..');
const read=name=>JSON.parse(fs.readFileSync(path.join(base,name),'utf8'));
const articles=read('editorial/articles.json'),taxonomy=read('content-tags.json');
const errors=[],warn=[];
const assert=(ok,msg)=>{if(!ok)errors.push(msg)};
const ids=new Set(),tags=new Set((taxonomy.tags||[]).map(t=>t.id));
const datestr=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&!Number.isNaN(Date.parse(s+'T00:00:00Z'));
assert(articles.schemaVersion===1,'Unsupported article schema');
assert(taxonomy.schemaVersion===1,'Unsupported taxonomy schema');
for(const t of taxonomy.tags||[]){assert(typeof t.id==='string'&&typeof t.label==='string','Invalid tag');assert((taxonomy.dimensions||[]).some(d=>d.id===t.dimension),'Unknown tag dimension: '+t.id);}
for(const a of articles.articles||[]){
 const key=a.id||'<missing id>';
 assert(/^[a-z0-9-]+$/.test(key),'Invalid article ID: '+key);
 assert(!ids.has(key),'Duplicate article: '+key);ids.add(key);
 assert(typeof a.title==='string'&&a.title.trim(),'Missing title: '+key);
 assert(datestr(a.publishedAt),'Invalid publication date: '+key);
 assert((articles.categories||[]).some(c=>c.id===a.category),'Unknown category: '+key);
 for(const id of a.tagIds||[])assert(tags.has(id),'Unknown tag '+id+' in '+key);
 if(a.thumbnail?.src){const p=a.thumbnail.src;assert(!/^(?:https?:)?\/\//.test(p),'External thumbnail not allowed: '+key);assert(!p.includes('..'),'Unsafe thumbnail path: '+key);assert(fs.existsSync(path.join(base,p)),'Missing thumbnail: '+p);}
 for(const [i,s] of (a.sources||[]).entries()){assert(s&&typeof s.label==='string'&&s.label.trim(),'Missing source label: '+key+' #'+i);assert(typeof s.url==='string'&&/^https:\/\//.test(s.url),'Invalid source URL: '+key+' #'+i);assert(['primary','secondary','reference'].includes(s.kind),'Invalid source kind: '+key+' #'+i);assert(['verified','unverified'].includes(s.verification),'Invalid verification status: '+key+' #'+i);if(s.accessedAt!==undefined)assert(datestr(s.accessedAt),'Invalid source access date: '+key+' #'+i);}
 if(a.format==='cast-age'){
  assert(Array.isArray(a.people)&&a.people.length>0,'Missing cast-age people: '+key);
  for(const p of a.people||[]){
   assert(datestr(p.birthDate),'Invalid birth date: '+p.name);
   const [y,m]=String(p.birthDate).split('-').map(Number);
   assert(p.year===y-(m<=3?1:0),'School-year mismatch: '+p.name);
   assert(['published','research','strong','uncertain'].includes(p.status),'Invalid evidence status: '+p.name);
   if(p.status!=='published'&&!p.basis)warn.push('Missing research basis: '+p.name);
  }
 }
 if(!(a.sources||[]).length)warn.push('No independently linked sources: '+key);
}
for(const x of warn)console.warn('WARN:',x);
if(errors.length){for(const x of errors)console.error('ERROR:',x);process.exitCode=1;}
else console.log('Editorial validation passed: '+ids.size+' articles, '+tags.size+' tags.');
