#!/usr/bin/env node
'use strict';
// Publish a previously approved draft only after the existing validation gate passes.
// The approval metadata is a workflow record, not an authentication mechanism.
const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process');
const dir=__dirname,root=path.resolve(dir,'..');
const input=process.argv[2];
if(!input){console.error('Usage: node editorial/publish-approved.cjs path/to/approved-draft.json');process.exit(2);}
const draftPath=path.resolve(input);
const catalogPath=path.join(dir,'articles.json');
const previewPath=path.join(dir,'articles.preview.json');
const original=fs.readFileSync(catalogPath,'utf8');
const shareDir=path.join(dir,'share');
const originalCards=new Map(fs.existsSync(shareDir)?fs.readdirSync(shareDir).filter(n=>n.endsWith('.html')).map(n=>[n,fs.readFileSync(path.join(shareDir,n))]):[]);
if(fs.existsSync(previewPath)){console.error('Existing preview file must be cleared before publishing:',previewPath);process.exit(1);}
try{
 cp.execFileSync(process.execPath,[path.join(dir,'prepare-article.cjs'),draftPath,previewPath],{stdio:'inherit'});
 const preview=JSON.parse(fs.readFileSync(previewPath,'utf8'));
 const draft=JSON.parse(fs.readFileSync(draftPath,'utf8'));
 if(preview.articles[0]?.id!==draft.article?.id)throw Error('Preview article does not match approved draft');
 fs.writeFileSync(catalogPath,JSON.stringify(preview,null,2)+'\n');
 cp.execFileSync(process.execPath,[path.join(dir,'validate-catalog.cjs')],{stdio:'inherit'});
 cp.execFileSync(process.execPath,[path.join(dir,'generate-share-pages.cjs')],{stdio:'inherit'});
 cp.execFileSync(process.execPath,[path.join(dir,'generate-share-pages.cjs'),'--check'],{stdio:'inherit'});
 console.log('Approved article added to catalog and share cards generated. Git commit and deployment are separate.');
}catch(error){
 fs.writeFileSync(catalogPath,original);
 if(fs.existsSync(shareDir))for(const name of fs.readdirSync(shareDir).filter(n=>n.endsWith('.html'))){if(!originalCards.has(name))fs.unlinkSync(path.join(shareDir,name));}
 for(const [name,bytes] of originalCards)fs.writeFileSync(path.join(shareDir,name),bytes);
 console.error('Publication preparation failed; catalog restored:',error.message);
 process.exitCode=1;
}finally{if(fs.existsSync(previewPath))fs.unlinkSync(previewPath);}
