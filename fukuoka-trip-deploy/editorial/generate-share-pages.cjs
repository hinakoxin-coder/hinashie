#!/usr/bin/env node
'use strict';
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),data=JSON.parse(fs.readFileSync(path.join(root,'editorial/articles.json'),'utf8'));
const base='https://hinakoxin-coder.github.io/hinashie/fukuoka-trip-deploy/';
const escape=s=>String(s||'').replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const dir=path.join(root,'editorial/share'),check=process.argv.includes('--check');if(!check)fs.mkdirSync(dir,{recursive:true});let failures=0;
for(const a of data.articles){
 if(!/^[a-z0-9-]+$/.test(a.id))throw Error('Invalid article ID');
 const canonical=base+'editorial/share/'+a.id+'.html';
 const image=a.thumbnail?.src?new URL(a.thumbnail.src,base).href:'';
 const meta='<meta name="description" content="'+escape(a.summary)+'"><meta property="og:type" content="article"><meta property="og:site_name" content="初星学園プロデューサー手帳"><meta property="og:title" content="'+escape(a.title)+'"><meta property="og:description" content="'+escape(a.summary)+'"><meta property="og:url" content="'+canonical+'"><meta name="twitter:card" content="'+(image?'summary_large_image':'summary')+'"><meta name="twitter:title" content="'+escape(a.title)+'"><meta name="twitter:description" content="'+escape(a.summary)+'">'+(image?'<meta property="og:image" content="'+escape(image)+'"><meta name="twitter:image" content="'+escape(image)+'">':'');
 const version=a.format==='activity-archive'?'20270102-2':'20261231-4';
 const html='<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><base href="'+base+'"><title>'+escape(a.title)+'｜初星学園プロデューサー手帳</title><link rel="canonical" href="'+canonical+'">'+meta+'<link rel="stylesheet" href="site-nav.css"><link rel="stylesheet" href="editorial/editorial.css?v='+version+'"><script src="site-nav.js" defer></script><script src="cast-directory.js" defer></script><script src="editorial/article.js?v='+version+'" defer></script></head><body class="portal-page editorial-page"><main class="ed-shell"><article class="ed-article" id="article"><a href="editorial.html">← FEATURES一覧</a><p id="articleStatus" role="status">記事を読み込んでいます…</p></article></main></body></html>\n';
 const file=path.join(dir,a.id+'.html');
 // Preserve existing custom static fallback article bodies.
 if(fs.existsSync(file)&&fs.readFileSync(file,'utf8').includes('id="articleStaticFallback"')){console.log('Preserved custom static article:',a.id);continue;}
 if(check){if(!fs.existsSync(file)||fs.readFileSync(file,'utf8')!==html){console.error('Outdated social card page:',a.id);failures++;}else console.log('Verified',a.id);}
 else{fs.writeFileSync(file,html);console.log('Generated',a.id);}
}

if(check&&failures){console.error('Run node fukuoka-trip-deploy/editorial/generate-share-pages.cjs and commit the generated files.');process.exitCode=1;}


