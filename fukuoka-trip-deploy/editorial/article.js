(() => {
'use strict';
const root=document.getElementById('article'),status=document.getElementById('articleStatus');
const id=new URLSearchParams(location.search).get('id');
if(!id||!/^[a-z0-9-]{1,100}$/.test(id)){status.textContent='記事が見つかりません。';return;}
function renderCastAge(host,article){
 const make=(tag,cls,value)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(value!==undefined)e.textContent=value;return e;};
 const labels={published:'原資料：公表済み',research:'原資料：調査上の確定',strong:'原資料：推定（根拠あり）',uncertain:'原資料：未確定'};
 const todayJst=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Tokyo',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
 const ageAt=(birth,date)=>{if(!/^\d{4}-\d{2}-\d{2}$/.test(birth||''))return null;const [y,m,d]=birth.split('-').map(Number),[ty,tm,td]=date.split('-').map(Number);return ty-y-(tm<m||(tm===m&&td<d)?1:0);};
 const asOf=todayJst();
 const intro=make('div','ed-age-notice','現在の年齢は '+asOf.replaceAll('-','.')+'（日本時間）時点で生年月日から自動計算しています。生年には推定を含み、年齢も推定値となる場合があります。情報区分・根拠は2026年11月26日の調査資料に基づき、一次資料による独立検証は未実施です。');host.append(intro);
 const tools=make('div','ed-age-tools');const tabs=make('div','ed-age-tabs');tabs.setAttribute('role','group');tabs.setAttribute('aria-label','表示方法');const results=make('p','ed-age-count');const search=make('input','ed-age-search');search.type='search';search.placeholder='声優名・根拠を検索';search.setAttribute('aria-label','声優名・根拠を検索');tools.append(search,tabs,results);host.append(tools);
 const area=make('div','ed-age-results');host.append(area);let mode='year',filter='all';
 for(const [key,label] of [['year','学年別'],['age','年齢順']]){const b=make('button','ed-chip',label);b.type='button';b.setAttribute('aria-pressed',String(mode===key));b.addEventListener('click',()=>{mode=key;draw();});tabs.append(b);b.dataset.mode=key;}
 const filters=make('div','ed-age-filters');filters.setAttribute('role','group');filters.setAttribute('aria-label','情報区分');tools.insertBefore(filters,results);
 for(const [key,label] of [['all','すべて'],['published','公表済み'],['research','調査上の確定'],['strong','推定'],['uncertain','未確定']]){const b=make('button','ed-chip',label);b.type='button';b.dataset.filter=key;b.addEventListener('click',()=>{filter=key;draw();});filters.append(b);}
 const castIcons=new Map((window.HATSUBOSHI_CAST||[]).filter(c=>c.name&&c.icon).map(c=>[c.name.replace(/\s/g,''),c.icon]));
 const personCard=p=>{const card=make('article','ed-person');const heading=make('div','ed-person-head');const avatar=make('span','ed-person-avatar');avatar.style.setProperty('--cast-accent',p.star||'#76839b');const fallback=make('span','ed-person-avatar-fallback',p.name.slice(0,1));fallback.setAttribute('aria-hidden','true');avatar.append(fallback);const icon=castIcons.get(p.name.replace(/\s/g,''));if(icon&&/^https:\/\//.test(icon)){const img=make('img','ed-person-avatar-image');img.src=icon;img.alt='';img.loading='lazy';img.decoding='async';img.addEventListener('load',()=>avatar.classList.add('ed-avatar-loaded'),{once:true});img.addEventListener('error',()=>img.remove(),{once:true});avatar.append(img);}heading.append(avatar,make('h3','',p.name));heading.append(make('strong','ed-person-age',(ageAt(p.birthDate,asOf)===null?'年齢未確認':ageAt(p.birthDate,asOf)+'歳'+(['strong','uncertain'].includes(p.status)?'（推定）':''))));card.append(heading);const meta=make('div','ed-person-meta');meta.append(make('span','',p.birthDate?p.birthDate.replaceAll('-','.')+' 生まれ':p.birthday),make('span','ed-person-badge ed-status-'+p.status,labels[p.status]||'未分類'));card.append(meta);card.append(make('p','ed-person-basis',p.basis||'根拠の記載なし'));return card;};
 function draw(){tabs.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));filters.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===filter)));const q=search.value.trim().toLocaleLowerCase('ja');const people=article.people.filter(p=>(filter==='all'||p.status===filter)&&[p.name,p.basis,p.birthday].join(' ').toLocaleLowerCase('ja').includes(q));results.textContent=people.length+' / '+article.people.length+'名を表示';area.replaceChildren();if(!people.length){area.append(make('p','ed-age-empty','条件に一致する声優はいません。'));return;}if(mode==='age'){people.sort((a,b)=>(ageAt(a.birthDate,asOf)??-1)-(ageAt(b.birthDate,asOf)??-1)||a.name.localeCompare(b.name,'ja'));for(const p of people)area.append(personCard(p));}else{const years=[...new Set(people.map(p=>p.year))].sort((a,b)=>b-a);for(const year of years){const section=make('section','ed-age-year');const title=make('h2','ed-age-year-heading',year+'年度生まれ');section.append(title);const grid=make('div','ed-age-year-grid');people.filter(p=>p.year===year).forEach(p=>grid.append(personCard(p)));section.append(grid);area.append(section);}}}
 search.addEventListener('input',draw);draw();document.addEventListener('visibilitychange',()=>{if(!document.hidden&&todayJst()!==asOf)location.reload();});const note=make('p','ed-age-footnote',article.note||'');host.append(note);
}
const getJson=async path=>{const response=await fetch(path,{cache:'no-cache'});if(!response.ok)throw Error('HTTP '+response.status);return response.json();};
Promise.all([getJson('editorial/articles.json?v=20261230-2'),getJson('content-tags.json')]).then(([data,taxonomy])=>{
 const a=Array.isArray(data.articles)&&data.articles.find(x=>x.id===id);
 if(!a){status.textContent='記事が見つかりません。';return;}
 status.remove();document.title=a.title+'｜初星学園プロデューサー手帳';
 const h=document.createElement('h1');h.textContent=a.title;root.append(h);
 if(a.publishedAt){const date=document.createElement('time');date.className='ed-published';date.dateTime=a.publishedAt;date.textContent='公開日 '+a.publishedAt.replaceAll('-','.');root.append(date);}
 if(a.thumbnail&&typeof a.thumbnail.src==='string'){
   const figure=document.createElement('figure');figure.className='ed-article-cover';
   const image=document.createElement('img');image.src=a.thumbnail.src;image.alt=a.thumbnail.alt||a.title;
   image.decoding='async';image.loading='eager';
   if(a.thumbnail.position)image.style.objectPosition=a.thumbnail.position;
   image.addEventListener('error',()=>{figure.classList.add('ed-cover-fallback');image.remove();const label=document.createElement('span');label.textContent='FEATURE';figure.append(label);},{once:true});
   figure.append(image);root.append(figure);
 }
 if(a.summary){const p=document.createElement('p');p.textContent=a.summary;root.append(p);}
 if(Array.isArray(a.tagIds)&&Array.isArray(taxonomy.tags)){
   const dictionary=new Map(taxonomy.tags.filter(t=>typeof t.id==='string'&&typeof t.label==='string').map(t=>[t.id,t]));
   const region=document.createElement('nav');region.className='ed-article-tags';region.setAttribute('aria-label','この記事のタグ');
   for(const tagId of a.tagIds){
     const tag=dictionary.get(tagId);if(!tag)continue;
     const link=document.createElement('a');link.className='ed-tag-chip';link.textContent=tag.label;
     link.href='editorial.html?tag='+encodeURIComponent(tagId);link.setAttribute('aria-label',tag.label+'の記事一覧へ');
     region.append(link);
   }
   if(region.childElementCount)root.append(region);
 }
 if(a.format==='cast-age' && Array.isArray(a.people)){renderCastAge(root,a);}else{const body=document.createElement('div');body.className='ed-body';body.textContent=a.body||'本文は準備中です。';root.append(body);}
 if(Array.isArray(a.sources)&&a.sources.length){
 const section=document.createElement('section');section.className='ed-sources';
 const title=document.createElement('h2');title.textContent='出典';section.append(title);
 const ul=document.createElement('ul');
 for(const s of a.sources){try{const u=new URL(s.url);if(u.protocol!=='https:')continue;const li=document.createElement('li');const link=document.createElement('a');link.href=u.href;link.textContent=s.label||u.hostname;link.target='_blank';link.rel='noopener noreferrer';li.append(link);ul.append(li)}catch(_){}}
 section.append(ul);root.append(section);
 }
}).catch(()=>{status.textContent='記事を読み込めませんでした。';});
})();