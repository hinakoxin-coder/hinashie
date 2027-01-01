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
 const n=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e};
 const safe=(url,hosts)=>{try{const u=new URL(url);return u.protocol==='https:'&&hosts.includes(u.hostname)?u.href:null}catch{return null}};
 const ext=(url,label,hosts,cls)=>{const href=safe(url,hosts);if(!href)return null;const e=n('a',cls,label);e.href=href;e.target='_blank';e.rel='noopener noreferrer';return e};
 const localImg=(src,alt,cls)=>{const i=n('img',cls);const remote=safe(src,['pbs.twimg.com']);if(remote||(/^editorial\/images\/[a-zA-Z0-9._-]+$/.test(src||'')))i.src=remote||src;i.alt=alt||'';i.loading='lazy';i.decoding='async';return i};
 const idOf=url=>{try{const u=new URL(url);return ['x.com','twitter.com','www.x.com'].includes(u.hostname)?u.pathname.match(/\/status\/(\d+)\/?$/)?.[1]:null}catch{return null}};
 const posts=a.archiveRecords||[],byUrl=new Map(posts.map(p=>[p.url,p]));
 host.closest('.ed-shell')?.classList.add('ed-photo-shell');host.classList.add('ed-photo-page');host.replaceChildren();document.body.classList.add('ed-photo-body');
 const wrap=n('div','ed-photo-feature'),heroData=a.hero||{};
 const makeSection=(id,label,title)=>{const s=n('section','ed-photo-section');s.id=id;s.append(n('p','ed-photo-kicker',label),n('h2','ed-photo-heading',title));wrap.append(s);return s};
 const photoFig=(p,cls)=>{const f=n('figure',cls),i=localImg(p.src,p.caption||'公式公開写真');f.append(i);const cap=n('figcaption','');const l=ext(p.url,p.date? p.date.replaceAll('-','.')+' / 公式X':'公式X',['x.com'],'ed-photo-source');if(l)cap.append(l);f.append(cap);return f};
 const crumbs=n('div','ed-photo-crumbs');const back=n('a','','特集一覧');back.href='editorial.html';crumbs.append(back,n('span','','/'),n('span','','ファンアーカイブ'));if(a.publishedAt){const date=n('time','ed-photo-published','公開日 '+a.publishedAt.replaceAll('-','.'));date.dateTime=a.publishedAt;crumbs.append(date)}wrap.append(crumbs);
 const hero=n('section','ed-photo-hero'),copy=n('div','ed-photo-hero-copy');copy.append(n('p','ed-photo-kicker',heroData.eyebrow||''));const h=n('h1','');
 for(const line of heroData.titleLines||[a.title])h.append(n('span','',line));copy.append(h,n('p','ed-photo-lead',heroData.lead||a.summary));const photoJump=n('a','ed-photo-primary','写真を見る');photoJump.href=location.href.split('#')[0]+'#gallery';const share=n('a','ed-photo-share','Xでシェア');const canonical='https://hinakoxin-coder.github.io/hinashie/fukuoka-trip-deploy/editorial/share/'+a.id+'.html';const shareUrl=new URL('https://twitter.com/intent/tweet');shareUrl.searchParams.set('text',a.title+'｜初星学園プロデューサー手帳');shareUrl.searchParams.set('url',canonical);share.href=shareUrl.href;share.target='_blank';share.rel='noopener noreferrer';const actions=n('div','ed-photo-actions');actions.append(photoJump,share);copy.append(actions,n('p','ed-photo-note','非公式ファン特集'));
 const heroFig=photoFig({src:a.thumbnail?.src,url:heroData.sourceUrl,date:heroData.sourceDate||'',caption:a.thumbnail?.alt},'ed-photo-hero-figure');heroFig.firstChild.loading='eager';heroFig.firstChild.fetchPriority='high';hero.append(copy,heroFig);wrap.append(hero);
 const ticker=n('div','ed-photo-milestones');for(const x of heroData.milestones||[])ticker.append(n('span','',x));wrap.append(ticker);
 const nav=n('nav','ed-photo-subnav');nav.setAttribute('aria-label','特集内ナビゲーション');for(const [id,label] of [['profile','プロフィール'],['story','活動記録'],['gallery','写真'],['movie','映像'],['archive','公式投稿']]){const l=n('a','',label);l.href=location.href.split('#')[0]+'#'+id;nav.append(l)}wrap.append(nav);
 const profile=makeSection('profile','PROFILE','ろくじょうさんとは？'),pg=n('div','ed-photo-profile-layout'),pc=n('div','ed-photo-profile-copy');if(a.profileImage)pg.append(photoFig(a.profileImage,'ed-photo-profile-figure'));pc.append(n('p','ed-photo-profile-name',(a.profile||[]).find(x=>x.label==='活動名')?.value+(a.profileRoman?' / '+a.profileRoman:'')),n('p','ed-photo-paragraph',a.profileIntro||a.body));const dl=n('dl','ed-photo-profile');for(const item of a.profile||[]){if(item.label==='活動名')continue;const row=n('div','');row.append(n('dt','',item.label),n('dd','',item.value));dl.append(row)}pc.append(dl,n('p','ed-photo-note',a.profileNote));pg.append(pc);profile.append(pg);
 // The original post remains visible as an accessible fallback while X loads.
 let widgetsPromise;
 function widgets(){if(widgetsPromise)return widgetsPromise;widgetsPromise=new Promise(resolve=>{if(window.twttr?.widgets?.createTweet){resolve(window.twttr.widgets);return}let s=document.querySelector('script[data-ed-x-widgets]');if(!s){s=document.createElement('script');s.src='https://platform.twitter.com/widgets.js';s.async=true;s.dataset.edXWidgets='1';document.head.append(s)}let done=false;const finish=()=>{if(done)return;done=true;resolve(window.twttr?.widgets||null)};s.addEventListener('error',finish,{once:true});s.addEventListener('load',()=>{if(window.twttr?.ready)window.twttr.ready(finish);else finish()},{once:true});setTimeout(finish,9000)});return widgetsPromise}
 const observer='IntersectionObserver' in window?new IntersectionObserver(entries=>{for(const ent of entries)if(ent.isIntersecting){observer.unobserve(ent.target);loadX(ent.target)}},{rootMargin:'220px 0px'}):null;
 async function loadX(card){if(card.dataset.loaded)return;card.dataset.loaded='1';const id=card.dataset.postId,slot=card.querySelector('.ed-x-slot'),fallback=card.querySelector('.ed-x-fallback');if(!id||!slot)return;try{const w=await widgets();if(!w?.createTweet||!card.isConnected)return;const t=await w.createTweet(id,slot,{theme:'light',lang:'ja',dnt:true,conversation:'none',align:'center'});if(t&&card.isConnected){fallback.hidden=true;card.classList.add('ed-x-ready')}}catch{}}
 function embed(url,label,archiveMode=false){const rec=byUrl.get(url),card=n('div','ed-x-embed'),fallback=n('div','ed-x-fallback');card.dataset.postId=idOf(url)||'';const top=n('div','ed-x-byline');top.append(n('strong','','あっとほぉーむカフェ'),n('span','','@athome_cafe · X'));fallback.append(top);if(rec){fallback.append(n('p','',rec.summary),n('time','',rec.date));const photos=(a.gallery||[]).filter(p=>p.url===url);for(const photo of archiveMode?photos:photos.slice(0,1))fallback.append(localImg(photo.src,photo.caption,'ed-x-fallback-photo'))}const l=ext(url,label||'元投稿を表示',['x.com','twitter.com'],'ed-photo-source');if(l)fallback.append(l);const slot=n('div','ed-x-slot');card.append(fallback,slot);if(archiveMode){const positions=[...new Set((a.gallery||[]).filter(p=>p.url===url&&p.position).map(p=>p.position))];if(positions.length)card.append(n('p','ed-photo-note ed-x-position','写真位置（提供者注記）：'+positions.join('／')))}if(observer)observer.observe(card);else queueMicrotask(()=>loadX(card));return card}
 const story=makeSection('story','STORY','お給仕の思い出'),stack=n('div','ed-story-stack');
 for(const chapter of a.chapters||[]){const item=n('article','ed-story-chapter'),head=n('div','ed-story-chapter-copy');head.append(n('p','ed-photo-kicker',chapter.date),n('h3','',chapter.title),n('p','ed-photo-paragraph',chapter.body));if(chapter.image)head.append(photoFig(chapter.image,'ed-story-photo'));item.append(head);const evidence=n('div','ed-story-evidence'),controls=n('div','ed-story-post-tabs'),slot=n('div','');const links=chapter.posts||[];const select=i=>{slot.replaceChildren(embed(links[i].url,'公式Xで見る'));[...controls.children].forEach((b,k)=>b.setAttribute('aria-pressed',String(i===k)))};links.forEach((p,i)=>{const b=n('button','ed-photo-filter',p.label);b.type='button';b.addEventListener('click',()=>select(i));controls.append(b)});if(links.length){evidence.append(controls,slot);select(0);item.append(evidence)}stack.append(item)}story.append(stack);
 const gallery=makeSection('gallery','GALLERY','フォトアルバム');gallery.append(n('p','ed-photo-note','写真をクリックで拡大。左右の矢印で次の写真へ。'));
 gallery.append(n('h3','ed-photo-subheading','Instagram フォト'));
 const provided=(a.providedGallery||[]).filter(p=>/^editorial\/images\/[a-zA-Z0-9._-]+$/.test(p.src||''));
 if(provided.length){const album=n('div','ed-provided-grid');provided.forEach((p,i)=>{const f=n('figure','ed-provided-card'),b=n('button','ed-photo-zoom');b.type='button';b.setAttribute('aria-label',p.caption+'を拡大');b.append(localImg(p.src,p.caption));b.addEventListener('click',()=>openPhoto(i,provided));f.append(b);album.append(f)});gallery.append(album,n('p','ed-photo-note','提供された写真。元投稿との個別の対応・撮影日は未照合です。'))}
 const insta=n('div','ed-instagram-gallery');
 for(const item of a.officialInstagram||[]){const href=safe(item.url,['www.instagram.com','instagram.com']);if(!href)continue;const card=n('div','ed-ig-card'),u=new URL(href);if(/^\/p\/[A-Za-z0-9_-]+\/$/.test(u.pathname)){const frame=n('iframe','ed-ig-frame');frame.src=u.origin+u.pathname+'embed/';frame.title=item.label;frame.loading='lazy';frame.referrerPolicy='strict-origin-when-cross-origin';card.append(frame)}const l=ext(href,item.label+'（元投稿）',['www.instagram.com','instagram.com'],'ed-photo-source');if(l)card.append(l);insta.append(card)}gallery.append(insta);
 const dialog=n('dialog','ed-photo-lightbox');dialog.setAttribute('aria-label','写真を拡大');const close=n('button','ed-photo-close','×'),prev=n('button','ed-photo-prev','‹'),next=n('button','ed-photo-next','›'),large=n('img','ed-photo-large'),cap=n('div','ed-photo-caption');for(const [b,t] of [[close,'閉じる'],[prev,'前の写真'],[next,'次の写真']]){b.type='button';b.setAttribute('aria-label',t)}dialog.append(close,prev,large,next,cap);gallery.append(dialog);let index=0,lightboxItems=provided;
 function draw(i){if(!lightboxItems.length)return;index=(i+lightboxItems.length)%lightboxItems.length;const p=lightboxItems[index];large.src=p.src;large.alt=p.caption||'写真';cap.replaceChildren(n('span','',[p.date,p.caption,(index+1)+' / '+lightboxItems.length].filter(Boolean).join('　')));const l=ext(p.url,'公式X',['x.com'],'ed-photo-source');if(l)cap.append(l)}
 function openPhoto(i,items){lightboxItems=items;draw(i);dialog.showModal()}
 close.addEventListener('click',()=>dialog.close());prev.addEventListener('click',()=>draw(index-1));next.addEventListener('click',()=>draw(index+1));dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});dialog.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')draw(index-1);if(e.key==='ArrowRight')draw(index+1)});
 const movie=makeSection('movie','MOVIE','映像に残るろくじょうさん'),m=a.movie||{},mg=n('div','ed-photo-movie-grid'),still=n('div','ed-photo-movie-still');
 const parts=(m.parts||[]).filter(p=>/^editorial\/media\/[a-z0-9-]+\/part-\d+\.bin$/.test(p));
 if(parts.length){
   const video=n('video','ed-inline-video');video.controls=true;video.playsInline=true;video.preload='none';video.poster=m.poster||a.thumbnail?.src||'';video.setAttribute('aria-label','保存動画');
   const play=n('button','ed-photo-play','▶ 動画を再生');play.type='button';const status=n('span','ed-video-status');status.setAttribute('role','status');still.append(video,play,status);
   play.addEventListener('click',async()=>{play.disabled=true;let loaded=0;const buffers=[];try{for(let i=0;i<parts.length;i+=3){const batch=await Promise.all(parts.slice(i,i+3).map(async path=>{const r=await fetch(path);if(!r.ok)throw Error('HTTP '+r.status);return r.arrayBuffer()}));buffers.push(...batch);loaded+=batch.reduce((s,b)=>s+b.byteLength,0);status.textContent='読み込み中 '+Math.min(100,Math.round(loaded/m.size*100))+'%';play.textContent='読み込み中…'}if(loaded!==m.size)throw Error('動画サイズ不一致');const url=URL.createObjectURL(new Blob(buffers,{type:'video/mp4'}));video.src=url;video.load();play.hidden=true;status.textContent='';video.play().catch(()=>{});window.addEventListener('pagehide',e=>{if(!e.persisted)URL.revokeObjectURL(url)},{once:true})}catch(e){status.textContent='読み込みに失敗しました。もう一度お試しください。';play.disabled=false;play.textContent='再試行'}});
 }else{still.append(localImg(m.poster||a.thumbnail?.src,'映像企画の写真'))}
 const mc=n('div','ed-photo-movie-copy');mc.append(n('p','ed-photo-kicker',m.date),n('h3','',m.title||'公式映像企画'),n('p','ed-photo-paragraph',m.description||''));if(m.sourceUrl)mc.append(embed(m.sourceUrl,'公開告知を見る'));mg.append(still,mc);movie.append(mg);const programs=n('div','ed-photo-programs');for(const p of m.programs||[]){const l=ext(p.url,p.title+'　'+p.date,['live.nicovideo.jp'],'ed-photo-program');if(l)programs.append(l)}if(programs.childElementCount){movie.append(n('h3','ed-photo-subheading','ニコニコ生放送'),programs)}
 const archive=makeSection('archive','ARCHIVE','公式投稿アーカイブ');archive.append(n('p','ed-photo-note','公式投稿を埋め込みでまとめました。年や投稿種別で探せます。'));const tools=n('div','ed-photo-archive-controls'),year=n('select',''),type=n('select',''),search=n('input',''),count=n('p','ed-photo-note'),records=n('div','ed-photo-records'),more=n('button','ed-photo-filter','さらに表示');more.type='button';count.setAttribute('role','status');search.type='search';search.placeholder='店舗・イベント名など';for(const [select,opts] of [[year,[['all','すべての年'],['2020','2020'],['2021','2021'],['2022','2022']]],[type,[['all','すべての種別'],['milestone','節目・イベント・配信'],['daily','日常のお給仕']]]])for(const [v,l] of opts){const o=n('option','',l);o.value=v;select.append(o)}
 for(const [label,input] of [['年',year],['種別',type],['検索',search]]){const l=n('label','',label);l.append(input);tools.append(l)}archive.append(tools,count,records,more);
 let limit=6;const daily=p=>['開店告知','閉店告知'].includes(p.category)&&!/(イベント|フェア|コスデー|誕生日|バレンタイン|SP|クリスマス|周年|卒業日)/.test(p.summary);
 function renderRecords(reset){const q=search.value.trim().toLocaleLowerCase('ja'),matches=posts.filter(p=>(year.value==='all'||p.date.startsWith(year.value))&&(type.value==='all'||(type.value==='daily'?daily(p):!daily(p)))&&[p.date,p.category,p.location,p.summary].join(' ').toLocaleLowerCase('ja').includes(q));if(reset)records.replaceChildren();const start=records.childElementCount;matches.slice(start,limit).forEach(p=>{const r=n('article','ed-photo-record');r.append(n('p','ed-photo-kicker',p.date.replaceAll('-','.')+' ｜ '+p.category),embed(p.url,'公式Xで見る',true));records.append(r)});count.textContent=matches.length+'件の投稿（'+Math.min(limit,matches.length)+'件表示）';more.hidden=matches.length<=limit}
 for(const control of [year,type,search])control.addEventListener(control===search?'input':'change',()=>{limit=6;renderRecords(true)});more.addEventListener('click',()=>{limit+=6;renderRecords(false)});renderRecords(true);
 const footer=n('footer','ed-photo-footer');footer.append(n('p','','当時の公開活動を振り返る非公式ファン特集。写真・映像の権利は各権利者に帰属します。'));const official=ext('https://www.cafe-athome.com/','あっとほぉーむカフェ公式サイト',['www.cafe-athome.com'],'ed-photo-source');if(official)footer.append(official);wrap.append(footer);host.append(wrap)
}

function renderActivityArchive(host,a){
 const n=(tag,cls='',value)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(value!==undefined)e.textContent=value;return e};
 const link=(url,label,cls='ed-activity-link')=>{try{const u=new URL(url);if(u.protocol!=='https:')return null;const l=n('a',cls,label);l.href=u.href;l.target='_blank';l.rel='noopener noreferrer';return l}catch{return null}};
 const addLink=(el,url,label,cls)=>{const l=link(url,label,cls);if(l)el.append(l)};
 const figure=(p,cls='')=>{const f=n('figure',cls);const im=n('img');im.src=p.src;im.alt=p.alt||'';im.loading='lazy';im.decoding='async';f.append(im);if(p.caption){const cap=n('figcaption','',p.caption);if(p.url)addLink(cap,p.url,'出典');f.append(cap)}return f};
 host.classList.add('ed-activity-page');host.closest('.ed-shell')?.classList.add('ed-activity-shell');document.body.classList.add('ed-activity-body');if(a.theme==='rose')host.classList.add('ed-activity-rose');host.replaceChildren();
 const crumbs=n('div','ed-activity-crumb');const back=n('a','','特集一覧');back.href='editorial.html';crumbs.append(back,n('span','',' / 活動アーカイブ'),n('time','',a.publishedAt?.replaceAll('-','.')));host.append(crumbs);
 const hero=n('header','ed-activity-hero'),copy=n('div','ed-activity-copy'),en=n('p','ed-activity-en',(a.profile||[]).find(x=>x.label==='英字表記')?.value||'Activity archive');
 copy.append(en,n('h1','',a.title),n('p','ed-activity-lead',a.body));
 const share=n('a','ed-activity-share','Xでシェア');share.href='https://twitter.com/intent/tweet?'+new URLSearchParams({text:a.title,url:location.href.split('#')[0]});share.target='_blank';share.rel='noopener noreferrer';copy.append(share);
 const portrait=figure(a.hero||{...a.thumbnail,caption:a.thumbnail.credit},'ed-activity-hero-photo');portrait.firstChild.loading='eager';portrait.firstChild.fetchPriority='high';hero.append(copy,portrait);host.append(hero);
 const nav=n('nav','ed-activity-nav');nav.setAttribute('aria-label','記事内の目次');
 const section=(id,title,en)=>{const s=n('section','ed-activity-section');s.id=id;const h=n('div','ed-activity-heading');h.append(n('span','',en),n('h2','',title));s.append(h);host.append(s);const l=n('a','',title);l.href=location.href.split('#')[0]+'#'+id;nav.append(l);return s};host.append(nav);
 const profile=section('profile','プロフィール','PROFILE'),dl=n('dl','ed-activity-facts');
 for(const p of a.profile||[]){if(p.label==='英字表記')continue;const row=n('div');row.append(n('dt','',p.label),n('dd','',p.value));dl.append(row)}profile.append(dl);
 const history=section('history','活動年表','HISTORY'),timeline=n('ol','ed-activity-timeline');
 for(const t of a.timeline||[]){const li=n('li'),d=n('time','',t.date),body=n('div');body.append(n('h3','',t.title),n('p','',t.text));if(t.url)addLink(body,t.url,'出典を読む');li.append(d,body);timeline.append(li)}history.append(timeline);
 const stories=section('interviews','インタビューから','INTERVIEW');for(const c of a.chapters||[]){const item=n('article','ed-activity-story'),body=n('div');body.append(n('p','ed-activity-date',c.date),n('h3','',c.title));for(const p of c.paragraphs||[])body.append(n('p','',p));const links=n('div','ed-activity-links');for(const l of c.links||[])addLink(links,l.url,l.label);body.append(links);item.append(body);if(c.image)item.append(figure(c.image));stories.append(item)}
 const topics=section('topics','好きなもの・エピソード','ABOUT'),tg=n('div','ed-activity-grid');for(const p of a.topics||[]){const card=n('article','ed-activity-card');card.append(n('h3','',p.title),n('p','',p.text));tg.append(card)}topics.append(tg);
 if(a.movie){const s=section('movie','出演映像','MOVIE'),m=a.movie,card=n('article','ed-activity-movie'),f=figure({src:m.poster,alt:m.title},'ed-activity-movie-poster'),body=n('div');body.append(n('p','ed-activity-date',m.date),n('h3','',m.title),n('p','',m.description));addLink(body,m.url,'YouTube公式動画を見る','ed-activity-share');card.append(f,body);s.append(card)}
 const show=section('showroom','SHOWROOM配信記録','SHOWROOM');show.append(n('p','ed-activity-note',a.broadcastNote));const grid=n('div','ed-activity-broadcasts');for(const b of a.broadcasts||[]){const c=n('article','ed-activity-card');c.append(n('h3','',b.time),n('p','ed-activity-date',b.duration));grid.append(c)}show.append(grid);
 const gall=section('gallery','公式写真・資料','GALLERY'),gg=n('div','ed-activity-gallery');for(const p of a.gallery||[]){const f=figure(p);const img=f.firstChild;const b=n('button','ed-activity-zoom');b.type='button';b.setAttribute('aria-label',p.alt+'を拡大');img.replaceWith(b);b.append(img);b.addEventListener('click',()=>{large.src=p.src;large.alt=p.alt;caption.textContent=p.caption;dialog.showModal()});gg.append(f)}gall.append(gg);
 const dialog=n('dialog','ed-activity-dialog'),close=n('button','','閉じる'),large=n('img'),caption=n('p');close.type='button';close.addEventListener('click',()=>dialog.close());dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});dialog.append(close,large,caption);gall.append(dialog);
 const cov=n('details','ed-activity-references');cov.append(n('summary','','配信の出典・時刻'),n('p','ed-activity-note',a.coverageNote));const ul=n('ul');for(const p of a.topics||[]){if(p.evidence||p.url){const li=n('li');li.append(n('strong','',p.title+'：'));if(p.evidence)li.append(n('span','',p.evidence.replace(/｜自動文字起こし2モデルで照合・聞き取り未確認/g,'')));if(p.url)addLink(li,p.url,'インタビュー');ul.append(li)}}cov.append(ul);host.append(cov);
}

const getJson=async path=>{const response=await fetch(path,{cache:'no-cache'});if(!response.ok)throw Error('HTTP '+response.status);return response.json();};
Promise.all([getJson('editorial/articles.json?v=20261231-4'),getJson('content-tags.json')]).then(([data,taxonomy])=>{
 const a=Array.isArray(data.articles)&&data.articles.find(x=>x.id===id);
 if(!a){status.textContent='記事が見つかりません。';return;}
 status.remove();const fallback=document.getElementById('articleStaticFallback');if(fallback)fallback.remove();document.title=a.title+'｜初星学園プロデューサー手帳';
 if(a.format==='photo-archive'){renderPhotoArchive(root,a);return;}
 if(a.format==='activity-archive'){renderActivityArchive(root,a);}else {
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
 }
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
  section.append(ul);if(a.format==='activity-archive'){const details=document.createElement('details');details.className='ed-activity-references';const summary=document.createElement('summary');summary.textContent='記事の参考資料（'+a.sources.length+'件）';details.append(summary,section);root.append(details);}else root.append(section);

 }
}).catch(()=>{status.textContent='記事を読み込めませんでした。';});
})();

