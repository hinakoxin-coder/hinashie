'use strict';
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../fukuoka-trip-deploy');
const read=(p)=>fs.readFileSync(path.join(root,p),'utf8');
const catalog=JSON.parse(read('editorial/articles.json'));
const taxonomy=JSON.parse(read('content-tags.json'));
assert.equal(catalog.schemaVersion,1);
assert.equal(taxonomy.schemaVersion,1);
assert.ok(Array.isArray(catalog.articles));
assert.ok(Array.isArray(taxonomy.tags));
const tags=new Set();
for(const tag of taxonomy.tags){
 assert.match(tag.id,/^[a-z0-9-]+$/);
 assert.ok(tag.label);
 assert.ok(!tags.has(tag.id),'duplicate tag: '+tag.id);
 tags.add(tag.id);
}
const articles=new Set();
for(const article of catalog.articles){
 assert.match(article.id,/^[a-z0-9-]{1,100}$/);
 assert.ok(article.title);
 assert.ok(!articles.has(article.id),'duplicate article: '+article.id);
 articles.add(article.id);
 for(const id of article.tagIds||[])assert.ok(tags.has(id),'unknown tag '+id+' in '+article.id);
 if(article.format==='cast-age')assert.ok(Array.isArray(article.people)&&article.people.length>0);
}
for(const p of ['editorial/editorial.js','editorial/article.js','site-nav.js'])new vm.Script(read(p),{filename:p});
for(const [html,script] of [['editorial.html','editorial/editorial.js'],['editorial-article.html','editorial/article.js']])assert.ok(read(html).includes(script),'missing script '+script);
console.log('Editorial static checks passed: '+catalog.articles.length+' articles, '+tags.size+' tags.');
