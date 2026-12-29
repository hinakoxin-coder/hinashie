#!/usr/bin/env node
'use strict';
// Local, review-gated editorial publishing. Never publishes an AI draft automatically.
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const catalogPath=path.join(root,'editorial/articles.json');
const tagPath=path.join(root,'content-tags.json');
const input=process.argv[2];
if(!input){console.error('Usage: node editorial/prepare-article.cjs path/to/draft.json');process.exit(2);}
const draft=JSON.parse(fs.readFileSync(path.resolve(input),'utf8'));
const catalog=JSON.parse(fs.readFileSync(catalogPath,'utf8'));
const taxonomy=JSON.parse(fs.readFileSync(tagPath,'utf8'));
const errors=[];
const check=(ok,message)=>{if(!ok)errors.push(message)};
const validDate=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&!Number.isNaN(Date.parse(s+'T00:00:00Z'));
const article=draft.article;
check(draft.review?.approved===true,'Human review approval is required (review.approved=true)');
check(typeof draft.review?.reviewer==='string'&&draft.review.reviewer.trim(),'Reviewer name is required');
check(validDate(draft.review?.reviewedAt),'Review date is required');
check(article&&typeof article==='object'&&!Array.isArray(article),'article object is required');
if(article&&typeof article==='object'){
 check(typeof article.id==='string'&&/^[a-z0-9-]{1,100}$/.test(article.id),'Invalid article ID');
 check(!catalog.articles.some(a=>a.id===article.id),'Article ID already exists');
 check(typeof article.title==='string'&&article.title.trim(),'Title required');
 check(typeof article.summary==='string'&&article.summary.trim(),'Summary required');
 check(typeof article.body==='string'&&article.body.trim(),'Body required');
 check(validDate(article.publishedAt),'Publication date required');
 check(catalog.categories.some(c=>c.id===article.category),'Unknown category');
 check(Array.isArray(article.tagIds)&&article.tagIds.length>0,'At least one tag required');
 for(const id of article.tagIds||[])check(taxonomy.tags.some(t=>t.id===id),'Unknown tag: '+id);
 check(Array.isArray(article.sources)&&article.sources.length>0,'At least one source required');
 for(const [i,s] of (article.sources||[]).entries()){
  check(typeof s.label==='string'&&s.label.trim(),'Source label required #'+i);
  check(typeof s.url==='string'&&/^https:\/\//.test(s.url),'HTTPS source required #'+i);
  check(['primary','secondary','reference'].includes(s.kind),'Source kind required #'+i);
  check(s.verification==='verified','All sources must be checked against originals before publication #'+i);
  check(validDate(s.accessedAt),'Actual source verification date required #'+i);
 }
 if(article.thumbnail?.src){
  const p=article.thumbnail.src;
  check(typeof p==='string'&&!p.includes('..')&&!path.isAbsolute(p)&&!/^https?:/.test(p),'Unsafe thumbnail path');
  if(typeof p==='string'&&!p.includes('..'))check(fs.existsSync(path.join(root,p)),'Thumbnail file not found: '+p);
 }
 check(article.format!=='cast-age','Cast-age articles require dedicated data review; use existing catalog process');
}
if(errors.length){errors.forEach(e=>console.error('ERROR:',e));process.exit(1);}
const output={...catalog,articles:[article,...catalog.articles]};
const outputPath=path.resolve(process.argv[3]||path.join(__dirname,'articles.preview.json'));
fs.writeFileSync(outputPath,JSON.stringify(output,null,2)+'\n');
console.log('Prepared review-gated catalog:',outputPath);
console.log('No published files were changed. Review the diff, then explicitly replace editorial/articles.json and commit.');
