#!/usr/bin/env node
'use strict';
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),data=JSON.parse(fs.readFileSync(path.join(root,'editorial/articles.json'),'utf8'));
const base='https://hinakoxin-coder.github.io/hinashie/fukuoka-trip-deploy/';
const escape=s=>String(s||'').replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;');

function activityMarkup(a,canonical){
 const esc=escape,arr=x=>Array.isArray(x)?x:[],tag=(name,cls,inner)=>'<'+name+(cls?' class="'+cls+'"':'')+'>'+inner+'</'+name+'>';
 const external=(url,label,cls='ed-activity-link')=>{try{const u=new URL(url);return u.protocol==='https:'?'<a class="'+cls+'" target="_blank" rel="noopener noreferrer" href="'+esc(u.href)+'">'+esc(label)+'</a>':''}catch{return ''}};
 const p=(s,cls='')=>tag('p',cls,esc(s)),h3=s=>tag('h3','',esc(s));
 const fig=(i,cls='',zoom=false,hero=false)=>{if(!i?.src)return '';const img='<img src="'+esc(i.src)+'" alt="'+esc(i.alt)+'" loading="'+(hero?'eager':'lazy')+'" decoding="async"'+(hero?' fetchpriority="high"':'')+'>';return tag('figure',cls,(zoom?'<a class="ed-activity-zoom" href="'+esc(i.src)+'" target="_blank" rel="noopener" aria-label="'+esc(i.alt)+'を拡大">'+img+'</a>':img)+(i.caption?tag('figcaption','',esc(i.caption)+(i.url?external(i.url,'出典'):'')):''))};
 const sections=[];
 const section=(id,title,en,inner)=>{sections.push({id,title,html:'<section class="ed-activity-section" id="'+id+'">'+tag('div','ed-activity-heading',tag('span','',en)+tag('h2','',title))+inner+'</section>'})};
 section('profile','プロフィール','PROFILE',tag('dl','ed-activity-facts',arr(a.profile).filter(x=>x.label!=='英字表記').map(x=>tag('div','',tag('dt','',esc(x.label))+tag('dd','',esc(x.value)))).join('')));
 section('history','活動年表','HISTORY',tag('ol','ed-activity-timeline',arr(a.timeline).map(x=>tag('li','',tag('time','',esc(x.date))+tag('div','',h3(x.title)+p(x.text)+external(x.url,'出典を読む')))).join('')));
 section('interviews','インタビューから','INTERVIEW',arr(a.chapters).map(x=>tag('article','ed-activity-story',tag('div','',p(x.date,'ed-activity-date')+h3(x.title)+arr(x.paragraphs).map(y=>p(y)).join('')+tag('div','ed-activity-links',arr(x.links).map(y=>external(y.url,y.label)).join('')))+fig(x.image))).join(''));
 section('topics','好きなもの・エピソード','ABOUT',tag('div','ed-activity-grid',arr(a.topics).map(x=>tag('article','ed-activity-card',h3(x.title)+p(x.text))).join('')));
 if(a.movie){const m=a.movie;section('movie','出演映像','MOVIE',tag('article','ed-activity-movie',fig({src:m.poster,alt:m.title},'ed-activity-movie-poster')+tag('div','',p(m.date,'ed-activity-date')+h3(m.title)+p(m.description)+external(m.url,'YouTube公式動画を見る','ed-activity-share'))))}
 section('showroom','SHOWROOM配信記録','SHOWROOM',p(a.broadcastNote,'ed-activity-note')+tag('div','ed-activity-broadcasts',arr(a.broadcasts).map(x=>tag('article','ed-activity-card',h3(x.time)+p(x.duration,'ed-activity-date'))).join('')));
 section('gallery','公式写真・資料','GALLERY',tag('div','ed-activity-gallery',arr(a.gallery).map(x=>fig(x,'',true)).join('')));
 const refs=tag('details','ed-activity-references',tag('summary','','配信の出典・時刻')+p(a.coverageNote,'ed-activity-note')+tag('ul','',arr(a.topics).filter(x=>x.evidence||x.url).map(x=>tag('li','',tag('strong','',esc(x.title)+'：')+esc(String(x.evidence||'').replace(/｜自動文字起こし2モデルで照合・聞き取り未確認/g,''))+(x.url?external(x.url,'インタビュー'):'' ) ) ).join('')));
 const sources=tag('details','ed-activity-references',tag('summary','','記事の参考資料（'+arr(a.sources).length+'件）')+tag('ul','',arr(a.sources).map(x=>tag('li','',external(x.url,x.label)+(x.note?p(x.note,'ed-source-note'):'') ) ).join('')));
 const crumbs=tag('div','ed-activity-crumb','<a href="editorial.html">特集一覧</a><span> / 活動アーカイブ</span>'+tag('time','',esc(a.publishedAt?.replaceAll('-','.'))));
 const share='https://twitter.com/intent/tweet?'+new URLSearchParams({text:a.title,url:canonical});
 const hero=tag('header','ed-activity-hero',tag('div','ed-activity-copy',p(arr(a.profile).find(x=>x.label==='英字表記')?.value||'Activity archive','ed-activity-en')+tag('h1','',esc(a.title))+p(a.body,'ed-activity-lead')+external(share,'Xでシェア','ed-activity-share'))+fig(a.hero||{...a.thumbnail,caption:a.thumbnail?.credit},'ed-activity-hero-photo',false,true));
 const nav='<nav class="ed-activity-nav" aria-label="記事内の目次">'+sections.map(x=>'<a href="'+esc(canonical)+'#'+x.id+'">'+x.title+'</a>').join('')+'</nav>';
 return crumbs+hero+nav+sections.map(x=>x.html).join('')+refs+sources;
}

const dir=path.join(root,'editorial/share'),check=process.argv.includes('--check');if(!check)fs.mkdirSync(dir,{recursive:true});let failures=0;
for(const a of data.articles){
 if(!/^[a-z0-9-]+$/.test(a.id))throw Error('Invalid article ID');
 const canonical=base+'editorial/share/'+a.id+'.html';
 const image=a.thumbnail?.src?new URL(a.thumbnail.src,base).href:'';
 const meta='<meta name="description" content="'+escape(a.summary)+'"><meta property="og:type" content="article"><meta property="og:site_name" content="初星学園プロデューサー手帳"><meta property="og:title" content="'+escape(a.title)+'"><meta property="og:description" content="'+escape(a.summary)+'"><meta property="og:url" content="'+canonical+'"><meta name="twitter:card" content="'+(image?'summary_large_image':'summary')+'"><meta name="twitter:title" content="'+escape(a.title)+'"><meta name="twitter:description" content="'+escape(a.summary)+'">'+(image?'<meta property="og:image" content="'+escape(image)+'"><meta name="twitter:image" content="'+escape(image)+'">':'');
 const version=a.format==='activity-archive'?'20270102-2':'20261231-4';
 const staticActivity=a.format==='activity-archive';
 const html='<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><base href="'+base+'"><title>'+escape(a.title)+'｜初星学園プロデューサー手帳</title><link rel="canonical" href="'+canonical+'">'+meta+'<link rel="stylesheet" href="site-nav.css"><link rel="stylesheet" href="editorial/editorial.css?v='+version+'"><script src="site-nav.js" defer></script><script src="cast-directory.js" defer></script>'+(staticActivity?'':'<script src="editorial/article.js?v='+version+'" defer></script>')+'</head><body class="portal-page editorial-page'+(staticActivity?' ed-activity-body':'')+'"><main class="ed-shell'+(staticActivity?' ed-activity-shell':'')+'"><article class="ed-article'+(staticActivity?' ed-activity-page'+(a.theme==='rose'?' ed-activity-rose':''):'')+'" id="article">'+(staticActivity?activityMarkup(a,canonical):'<a href="editorial.html">← FEATURES一覧</a><p id="articleStatus" role="status">記事を読み込んでいます…</p>')+'</article></main></body></html>\n';
 const file=path.join(dir,a.id+'.html');
 // Preserve existing custom static fallback article bodies.
 if(!staticActivity&&fs.existsSync(file)&&fs.readFileSync(file,'utf8').includes('id="articleStaticFallback"')){console.log('Preserved custom static article:',a.id);continue;}
 if(check){if(!fs.existsSync(file)||fs.readFileSync(file,'utf8')!==html){console.error('Outdated social card page:',a.id);failures++;}else console.log('Verified',a.id);}
 else{fs.writeFileSync(file,html);console.log('Generated',a.id);}
}

if(check&&failures){console.error('Run node fukuoka-trip-deploy/editorial/generate-share-pages.cjs and commit the generated files.');process.exitCode=1;}


