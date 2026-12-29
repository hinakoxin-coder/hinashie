(() => {
'use strict';
const root=document.getElementById('article'),status=document.getElementById('articleStatus');
const id=new URLSearchParams(location.search).get('id');
if(!id||!/^[a-z0-9-]{1,100}$/.test(id)){status.textContent='記事が見つかりません。';return;}
fetch('editorial/articles.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error('fetch');return r.json()}).then(data=>{
 const a=Array.isArray(data.articles)&&data.articles.find(x=>x.id===id);
 if(!a){status.textContent='記事が見つかりません。';return;}
 status.remove();document.title=a.title+'｜初星学園プロデューサー手帳';
 const h=document.createElement('h1');h.textContent=a.title;root.append(h);
 if(a.summary){const p=document.createElement('p');p.textContent=a.summary;root.append(p);}
 const body=document.createElement('div');body.className='ed-body';body.textContent=a.body||'本文は準備中です。';root.append(body);
 if(Array.isArray(a.sources)&&a.sources.length){
 const section=document.createElement('section');section.className='ed-sources';
 const title=document.createElement('h2');title.textContent='出典';section.append(title);
 const ul=document.createElement('ul');
 for(const s of a.sources){try{const u=new URL(s.url);if(u.protocol!=='https:')continue;const li=document.createElement('li');const link=document.createElement('a');link.href=u.href;link.textContent=s.label||u.hostname;link.target='_blank';link.rel='noopener noreferrer';li.append(link);ul.append(li)}catch(_){}}
 section.append(ul);root.append(section);
 }
}).catch(()=>{status.textContent='記事を読み込めませんでした。';});
})();