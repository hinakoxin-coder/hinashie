(() => {
'use strict';
const root=document.getElementById('article'),status=document.getElementById('articleStatus');
const id=new URLSearchParams(location.search).get('id') || (location.pathname.match(/\/editorial\/share\/([a-z0-9-]+)\.html$/)||[])[1];
if(!id||!/^[a-z0-9-]{1,100}$/.test(id)){status.textContent='記事が見つかりません。';return;}
function renderCastAge(host,article){
 const make=(tag,cls,value)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(value!==undefined)e.textContent=value;return e;};
 const labels={published:'公表済み',research:'ひなこ調べで確定',strong:'ひなこ調べでほぼ確',uncertain:'未確定'};
 const todayJst=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Tokyo',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
 const ageAt=(birth,date)=>{if(!/^\d{4}-\d{2}-\d{2}$/.test(birth||''))return null;const [y,m,d]=birth.split('-').map(Number),[ty,tm,td]=date.split('-').map(Number);return ty-y-(tm<m||(tm===m&&td<d)?1:0);};
 const asOf=todayJst();
 const intro=make('div','ed-age-notice','現在の年齢は '+asOf.replaceAll('-','.')+'（日本時間）時点で生年月日から自動計算しています。生年には推定を含み、年齢も推定値となる場合があります。公表済み・調査による確定・ほぼ確定・未確定を区別して掲載しています。');host.append(intro);
 const tools=make('div','ed-age-tools');const tabs=make('div','ed-age-tabs');tabs.setAttribute('role','group');tabs.setAttribute('aria-label','表示方法');const results=make('p','ed-age-count');const search=make('input','ed-age-search');search.type='search';search.placeholder='声優名・根拠を検索';search.setAttribute('aria-label','声優名・根拠を検索');tools.append(search,tabs,results);host.append(tools);
 const area=make('div','ed-age-results');host.append(area);let mode='year',filter='all';
 for(const [key,label] of [['year','学年別'],['age','年齢順']]){const b=make('button','ed-chip',label);b.type='button';b.setAttribute('aria-pressed',String(mode===key));b.addEventListener('click',()=>{mode=key;draw();});tabs.append(b);b.dataset.mode=key;}
 const filters=make('div','ed-age-filters');filters.setAttribute('role','group');filters.setAttribute('aria-label','情報区分');tools.insertBefore(filters,results);
 for(const [key,label] of [['all','すべて'],['published','公表済み'],['research','ひなこ調べで確定'],['strong','ほぼ確'],['uncertain','未確定']]){const b=make('button','ed-chip',label);b.type='button';b.dataset.filter=key;b.addEventListener('click',()=>{filter=key;draw();});filters.append(b);}
 const castIcons=new Map((window.HATSUBOSHI_CAST||[]).filter(c=>c.name&&c.icon).map(c=>[c.name.replace(/\s/g,''),c.icon]));
 const personCard=p=>{const card=make('article','ed-person');const heading=make('div','ed-person-head');const avatar=make('span','ed-person-avatar');avatar.style.setProperty('--cast-accent',p.star||'#76839b');const fallback=make('span','ed-person-avatar-fallback',p.name.slice(0,1));fallback.setAttribute('aria-hidden','true');avatar.append(fallback);const icon=castIcons.get(p.name.replace(/\s/g,''));if(icon&&/^https:\/\//.test(icon)){const img=make('img','ed-person-avatar-image');img.src=icon;img.alt='';img.loading='lazy';img.decoding='async';img.addEventListener('load',()=>avatar.classList.add('ed-avatar-loaded'),{once:true});img.addEventListener('error',()=>img.remove(),{once:true});avatar.append(img);}heading.append(avatar,make('h3','',p.name));heading.append(make('strong','ed-person-age',(ageAt(p.birthDate,asOf)===null?'年齢未確認':ageAt(p.birthDate,asOf)+'歳'+(['strong','uncertain'].includes(p.status)?'（推定）':''))));card.append(heading);const meta=make('div','ed-person-meta');meta.append(make('span','',p.birthDate?p.birthDate.replaceAll('-','.')+' 生まれ':p.birthday),make('span','ed-person-badge ed-status-'+p.status,labels[p.status]||'未分類'));card.append(meta);if(p.basis)card.append(make('p','ed-person-basis',p.basis));return card;};
 function draw(){tabs.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));filters.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===filter)));const q=search.value.trim().toLocaleLowerCase('ja');const people=article.people.filter(p=>(filter==='all'||p.status===filter)&&[p.name,p.basis,p.birthday].join(' ').toLocaleLowerCase('ja').includes(q));results.textContent=people.length+' / '+article.people.length+'名を表示';area.replaceChildren();if(!people.length){area.append(make('p','ed-age-empty','条件に一致する声優はいません。'));return;}if(mode==='age'){people.sort((a,b)=>(ageAt(a.birthDate,asOf)??-1)-(ageAt(b.birthDate,asOf)??-1)||a.name.localeCompare(b.name,'ja'));for(const p of people)area.append(personCard(p));}else{const years=[...new Set(people.map(p=>p.year))].sort((a,b)=>b-a);for(const year of years){const section=make('section','ed-age-year');const title=make('h2','ed-age-year-heading',year+'年度生まれ');section.append(title);const grid=make('div','ed-age-year-grid');people.filter(p=>p.year===year).forEach(p=>grid.append(personCard(p)));section.append(grid);area.append(section);}}}
 search.addEventListener('input',draw);draw();document.addEventListener('visibilitychange',()=>{if(!document.hidden&&todayJst()!==asOf)location.reload();});const note=make('p','ed-age-footnote',article.note||'');host.append(note);
}
function renderEditorialProse(host,source){
 const blocks=String(source||'').split(/\\n\\s*\\n/).map(x=>x.trim()).filter(Boolean);
 const bullet=/^[・•●]\\s*/;
 for(const block of blocks){
  const lines=block.split('\\n');
  const glossary=lines.length>=2&&lines.length%2===0&&lines.every((line,i)=>i%2===0?/^[「『].+[」』]$/.test(line.trim()):/^→/.test(line.trim()));
  if(glossary){
   const list=document.createElement('dl');list.className='ed-reading-glossary';
   for(let i=0;i<lines.length;i+=2){
    const item=document.createElement('div');item.className='ed-reading-definition';
    const term=document.createElement('dt');term.textContent=lines[i].trim();
    const meaning=document.createElement('dd');meaning.textContent=lines[i+1].trim().replace(/^→\\s*/,'');
    item.append(term,meaning);list.append(item);
   }
   host.append(list);continue;
  }
  const comparison=lines.length>=2&&lines.every(line=>/^[-・•●]\\s*[^：:]+[：:]/.test(line.trim()));
  if(comparison){
   const list=document.createElement('dl');list.className='ed-reading-glossary ed-reading-comparison';
   for(const line of lines){const m=line.trim().match(/^[-・•●]\\s*([^：:]+)[：:]\\s*(.*)$/);if(!m)continue;const item=document.createElement('div');item.className='ed-reading-definition';const dt=document.createElement('dt');dt.textContent=m[1];const dd=document.createElement('dd');dd.textContent=m[2];item.append(dt,dd);list.append(item);}
   host.append(list);continue;
  }
  const allBullets=lines.every(line=>bullet.test(line.trim()));
  if(allBullets){
   const list=document.createElement('ul');list.className='ed-reading-list';
   for(const line of lines){const li=document.createElement('li');li.textContent=line.trim().replace(bullet,'');list.append(li);}
   host.append(list);continue;
  }
  const paragraph=document.createElement('p');paragraph.className='ed-reading-paragraph';
  if(lines.length===1&&(/^(つまり|だから|この楽曲は|二人が目指しているのは|ここで初めて)/.test(block)||/という意味。$/.test(block)))paragraph.classList.add('ed-reading-emphasis');
  paragraph.textContent=block;host.append(paragraph);
 }
}
function renderLyricsAnalysis(host,article){
 const wrapper=document.createElement('div');wrapper.className='ed-lyrics-article';
 const player=document.createElement('section');player.className='ed-song-player';player.setAttribute('aria-label','楽曲プレイヤー');
 const title=document.createElement('h2');title.textContent='楽曲を聴きながら読む';player.append(title);
 const videoId=(()=>{try{const u=new URL(article.videoUrl);return ['www.youtube.com','youtube.com','youtu.be'].includes(u.hostname)?(u.hostname==='youtu.be'?u.pathname.slice(1):u.searchParams.get('v')):null;}catch{return null;}})();
 if(videoId&&/^[\w-]{11}$/.test(videoId)){
  const frame=document.createElement('iframe');frame.className='ed-song-video';frame.src='https://www.youtube-nocookie.com/embed/'+videoId;frame.title=article.title+' 公式動画';frame.loading='lazy';frame.allow='accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';frame.referrerPolicy='strict-origin-when-cross-origin';frame.allowFullscreen=true;player.append(frame);
 }
 if(article.streamUrl){const link=document.createElement('a');link.href=article.streamUrl;link.target='_blank';link.rel='noopener noreferrer';link.textContent='音楽配信サービスで聴く';player.append(link);}
 wrapper.append(player);
 const toolbar=document.createElement('div');toolbar.className='ed-lyrics-toolbar';
 const toggle=document.createElement('button');toggle.type='button';toggle.className='ed-chip';toggle.textContent='考察を非表示';toggle.setAttribute('aria-pressed','false');
 toggle.addEventListener('click',()=>{const hidden=wrapper.classList.toggle('ed-lyrics-only');toggle.textContent=hidden?'考察を表示':'考察を非表示';toggle.setAttribute('aria-pressed',String(hidden));});
 toolbar.append(toggle);wrapper.append(toolbar);
 const chapters=[{title:'水面に映る、二人の距離',start:0,end:3},{title:'届かなかった言葉と後悔',start:3,end:9},{title:'虚像から、本当の相手へ',start:9,end:14},{title:'選び直す未来',start:14,end:article.sections.length}];
 for(const chapter of chapters){
  const group=document.createElement('section');group.className='ed-essay-chapter';
  const heading=document.createElement('h2');heading.className='ed-essay-heading';heading.textContent=chapter.title;group.append(heading);
  article.sections.slice(chapter.start,chapter.end).forEach(part=>{
   const passage=document.createElement('div');passage.className='ed-essay-passage';
   const lyrics=document.createElement('blockquote');lyrics.className='ed-essay-quote';lyrics.textContent=part.lyrics;passage.append(lyrics);
   const analysis=document.createElement('div');analysis.className='ed-essay-prose';renderEditorialProse(analysis,part.analysis);passage.append(analysis);
   group.append(passage);
  });
  wrapper.append(group);
 }
 host.append(wrapper);
}
function renderPhotoArchive(host,a){
 const node=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n;};
 const safe=(url,domains)=>{try{const u=new URL(url);return u.protocol==='https:'&&domains.includes(u.hostname)?u.href:null;}catch{return null;}};
 const link=(url,label,domains,cls)=>{const href=safe(url,domains);if(!href)return null;const n=node('a',cls,label);n.href=href;n.target='_blank';n.rel='noopener noreferrer';return n;};
 const wrapper=node('div','ed-photo-feature');host.closest('.ed-shell')?.classList.add('ed-photo-shell');
 const section=(title)=>{const s=node('section','ed-photo-section');s.append(node('h2','',title));wrapper.append(s);return s;};
 const profile=section('プロフィール'),list=node('dl','ed-photo-profile');
 for(const item of a.profile||[]){const row=node('div','');row.append(node('dt','',item.label),node('dd','',item.value));list.append(row);}profile.append(list);
 if(a.profileNote)profile.append(node('p','ed-photo-note',a.profileNote));
 const history=section('活動年表'),timeline=node('ol','ed-photo-timeline');
 for(const item of a.timeline||[]){const li=node('li','');const t=node('time','',item.date.replaceAll('-','.'));t.dateTime=item.date;const content=node('div','');content.append(node('h3','',item.title),node('p','',item.text));const source=link(item.url,'公式投稿を見る',['x.com'],'ed-photo-source');if(source)content.append(source);li.append(t,content);timeline.append(li);}history.append(timeline);
 const gallery=section('フォトギャラリー');
 if(a.galleryNote)gallery.append(node('p','ed-photo-note',a.galleryNote));
 const insta=node('div','ed-instagram-gallery');
 for(const item of a.officialInstagram||[]){const href=safe(item.url,['www.instagram.com','instagram.com']);if(!href)continue;const card=node('article','ed-ig-card');const u=new URL(href);if(/^\/p\/[A-Za-z0-9_-]+\/$/.test(u.pathname)){const frame=node('iframe','ed-ig-frame');frame.src=u.origin+u.pathname+'embed/';frame.title=item.label;frame.loading='lazy';frame.referrerPolicy='strict-origin-when-cross-origin';card.append(frame);}const source=link(href,item.label+'（元投稿）',['www.instagram.com','instagram.com'],'ed-photo-source');if(source)card.append(source);insta.append(card);}if(insta.childElementCount)gallery.append(insta);
 const grid=node('div','ed-photo-grid'),items=(a.gallery||[]).filter(p=>safe(p.src,['pbs.twimg.com'])&&safe(p.url,['x.com']));const dialog=node('dialog','ed-photo-lightbox');dialog.setAttribute('aria-label','写真を拡大');
 const close=node('button','ed-photo-close','×'),prev=node('button','ed-photo-prev','‹'),next=node('button','ed-photo-next','›'),large=node('img','ed-photo-large'),caption=node('div','ed-photo-caption');for(const [b,title] of [[close,'閉じる'],[prev,'前の写真'],[next,'次の写真']]){b.type='button';b.setAttribute('aria-label',title);}dialog.append(close,prev,large,next,caption);let index=0;
 const draw=i=>{if(!items.length)return;index=(i+items.length)%items.length;const item=items[index];large.src=item.src;large.alt=item.caption+'の公式写真';caption.replaceChildren(node('span','',item.date+'　'+item.caption+'　'+(index+1)+' / '+items.length));const source=link(item.url,'公式X',['x.com'],'ed-photo-source');if(source)caption.append(source);};
 items.forEach((item,i)=>{const card=node('figure','ed-photo-card'),b=node('button','ed-photo-zoom'),img=node('img','');b.type='button';b.setAttribute('aria-label',item.date+'の写真を拡大');img.src=item.src;img.alt=item.caption+'の公式写真';img.loading='lazy';img.decoding='async';img.addEventListener('error',()=>{img.hidden=true;b.textContent='画像は元投稿で確認できます';},{once:true});b.append(img);b.addEventListener('click',()=>{draw(i);dialog.showModal();});const cap=node('figcaption','');cap.append(node('span','',item.date.replaceAll('-','.')+'　'+item.caption));const source=link(item.url,'公式X',['x.com'],'ed-photo-source');if(source)cap.append(source);if(item.position)cap.append(node('small','', '写真位置（提供者注記）：'+item.position));card.append(b,cap);grid.append(card);});
 close.addEventListener('click',()=>dialog.close());prev.addEventListener('click',()=>draw(index-1));next.addEventListener('click',()=>draw(index+1));dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});dialog.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')draw(index-1);if(e.key==='ArrowRight')draw(index+1);});gallery.append(grid,dialog);
 const movie=section('保存写真・映像');const archive=link(a.archiveUrl,a.archiveLabel||'アーカイブを見る',[new URL(a.archiveUrl).hostname],'ed-photo-archive-link');if(archive)movie.append(archive);movie.append(node('p','ed-photo-note','提供写真と保存映像を本人限定ページで閲覧できます。'));
 host.append(wrapper);
}
const getJson=async path=>{const response=await fetch(path,{cache:'no-cache'});if(!response.ok)throw Error('HTTP '+response.status);return response.json();};
Promise.all([getJson('editorial/articles.json?v=20261231-1'),getJson('content-tags.json')]).then(([data,taxonomy])=>{
 const a=Array.isArray(data.articles)&&data.articles.find(x=>x.id===id);
 if(!a){status.textContent='記事が見つかりません。';return;}
 status.remove();const fallback=document.getElementById('articleStaticFallback');if(fallback)fallback.remove();document.title=a.title+'｜初星学園プロデューサー手帳';
 const h=document.createElement('h1');h.textContent=a.title;root.append(h);
 const shareUrl=new URL('editorial/share/'+encodeURIComponent(a.id)+'.html',document.baseURI).href;
 const share=document.createElement('a');share.className='ed-share-button';share.href='https://twitter.com/intent/tweet?'+new URLSearchParams({text:a.title,url:shareUrl}).toString();share.target='_blank';share.rel='noopener noreferrer';share.textContent='𝕏 で記事を共有';share.setAttribute('aria-label','Xでこの記事を共有する');root.append(share);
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
 if(a.format==='cast-age' && Array.isArray(a.people)){renderCastAge(root,a);}else if(a.format==='lyrics-analysis' && Array.isArray(a.sections)){renderLyricsAnalysis(root,a);}else if(a.format==='photo-archive'){renderPhotoArchive(root,a);}else{const body=document.createElement('div');body.className='ed-body';body.textContent=a.body||'本文は準備中です。';root.append(body);}
 if(Array.isArray(a.sources)&&a.sources.length){
  const section=document.createElement('section');section.className='ed-sources';section.setAttribute('aria-label','出典と検証状況');
  const title=document.createElement('h2');title.textContent='出典・参考資料';section.append(title);
  const intro=document.createElement('p');intro.className='ed-sources-intro';intro.textContent='記事内の情報の確認に使用した資料です。出典の種類と確認状況を区別して表示します。';section.append(intro);
  const ul=document.createElement('ul');ul.className='ed-source-list';
  const kinds={primary:'一次資料',secondary:'二次資料',reference:'参考資料'};
  const checks={verified:'原文確認済み',unverified:'未検証'};
  for(const source of a.sources){
   try{
    const url=new URL(source.url);if(url.protocol!=='https:')continue;
    const li=document.createElement('li');li.className='ed-source-item';
    const link=document.createElement('a');link.href=url.href;link.textContent=source.label||url.hostname;link.target='_blank';link.rel='noopener noreferrer';li.append(link);
    const meta=document.createElement('div');meta.className='ed-source-meta';
    for(const value of [kinds[source.kind]||kinds.reference,checks[source.verification]||checks.unverified,source.accessedAt?'確認日 '+source.accessedAt:'']){
     if(!value)continue;const chip=document.createElement('span');chip.className='ed-source-chip';chip.textContent=value;meta.append(chip);
    }
    li.append(meta);
    if(source.note){const note=document.createElement('p');note.className='ed-source-note';note.textContent=source.note;li.append(note);}
    ul.append(li);
   }catch(_){}
  }
  section.append(ul);root.append(section);

 }
}).catch(()=>{status.textContent='記事を読み込めませんでした。';});
})();
