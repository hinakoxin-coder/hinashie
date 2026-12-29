#!/usr/bin/env node
'use strict';
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),cp=require('node:child_process'),assert=require('node:assert/strict');
const original=path.resolve(__dirname,'..'),temp=fs.mkdtempSync(path.join(os.tmpdir(),'editorial-publish-test-'));
try{
 fs.mkdirSync(path.join(temp,'editorial'),{recursive:true});
 for(const name of ['articles.json','prepare-article.cjs','publish-approved.cjs','validate-catalog.cjs','generate-share-pages.cjs'])fs.copyFileSync(path.join(original,'editorial',name),path.join(temp,'editorial',name));
 fs.copyFileSync(path.join(original,'content-tags.json'),path.join(temp,'content-tags.json'));
 const catalog=JSON.parse(fs.readFileSync(path.join(temp,'editorial/articles.json'),'utf8'));
 // The fixture needs no thumbnail or network. The unapproved draft must be rejected.
 const article={id:'publication-test',title:'テスト記事',summary:'検証用',category:catalog.categories[0].id,categoryLabel:catalog.categories[0].label,publishedAt:'2026-12-30',tagIds:[JSON.parse(fs.readFileSync(path.join(temp,'content-tags.json'),'utf8')).tags[0].id],body:'本文',sources:[{label:'検証用',url:'https://example.com/',kind:'primary',verification:'verified',accessedAt:'2026-12-30'}]};
 const draftPath=path.join(temp,'draft.json'),catalogPath=path.join(temp,'editorial/articles.json');
 const before=fs.readFileSync(catalogPath);
 const run=()=>cp.spawnSync(process.execPath,[path.join(temp,'editorial/publish-approved.cjs'),draftPath],{encoding:'utf8'});
 fs.writeFileSync(draftPath,JSON.stringify({review:{approved:false,reviewer:'tester',reviewedAt:'2026-12-30'},article}));
 let result=run();assert.notEqual(result.status,0,'Unapproved draft must fail');assert.deepEqual(fs.readFileSync(catalogPath),before,'Catalog must not change on rejection');
 // Approved draft must also fail safely when the original article assets are unavailable in the isolated fixture.
 fs.writeFileSync(draftPath,JSON.stringify({review:{approved:true,reviewer:'tester',reviewedAt:'2026-12-30'},article}));
 result=run();assert.notEqual(result.status,0,'Missing source assets must fail validation');assert.deepEqual(fs.readFileSync(catalogPath),before,'Catalog must roll back on validation failure');
 assert.equal(fs.existsSync(path.join(temp,'editorial/share/publication-test.html')),false,'Failed publication must not leave a share page');
 console.log('Editorial publication rejection and rollback tests passed.');
}finally{fs.rmSync(temp,{recursive:true,force:true});}
