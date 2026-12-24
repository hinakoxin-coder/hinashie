/* BUILD: v14.11-image-scroll-restore-repack-20260815 */
let currentYear = 2026;
const selectedPeople = new Set();
const selectedTypes = new Set();

const relationPortraits = {
  aoi:{url:'https://pbs.twimg.com/media/HKNlOafbwAE9luy?format=jpg&name=large',focus:'50% 28%',zoom:1.28,en:'AOI'},
  nao:{url:'https://pbs.twimg.com/media/HKIaMJWbwAA7Uo0.jpg',focus:'50% 24%',zoom:1.08,en:'NAO'},
  hikaru:{url:'https://pbs.twimg.com/media/HKNtloVbcAAuM5p.jpg',focus:'50% 24%',zoom:1.08,en:'HIKARU'},
  reina:{url:'https://pbs.twimg.com/media/HKIebpqagAAz-w0.jpg',focus:'50% 22%',zoom:1.58,en:'REINA'},
  yukari:{url:'https://pbs.twimg.com/media/HKNkwrQacAE1OYv.jpg:large',focus:'50% 22%',zoom:1.10,en:'YUKARI'}
};

function escapeHtml(value=''){
  return String(value).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
}
function allRelationEvents(){
  return Object.entries(relationTimelineData).flatMap(([year,data])=>(data.events||[]).map((ev,index)=>({...ev,_year:Number(year),_sourceIndex:index})));
}
function getImageList(ev){ return Array.isArray(ev.images)?ev.images:(ev.image?[ev.image]:[]); }
function portraitStyle(key){ const p=relationPortraits[key]||{}; return `--focus:${p.focus||'50% 25%'};--zoom:${p.zoom||1}`; }
function shortName(key){ const p=getRelationPerson(key); return p?p.name:key; }

function initRelationsPage(){
  const params=new URLSearchParams(location.search);
  const yearParam=Number(params.get('year'));
  if(yearParam && relationTimelineData[yearParam]) currentYear=yearParam;
  const user=params.get('user');
  const back=document.getElementById('backBtn');
  if(back) back.href=`cast.html${user?`?user=${encodeURIComponent(user)}&from=relations`:'?from=relations'}`;

  renderHeroCastDeck();
  renderArchiveStats();
  renderPairBoard();
  renderPairPicker();
  renderLegend();
  renderTypeLegend();
  renderYearTabs();
  syncFilterControls();
  reloadTimelineWithLoader({reason:'initial'});
  document.addEventListener('keydown',e=>{
    const pairPicker=document.getElementById('pairPickerOverlay');
    if(pairPicker?.classList.contains('active')){
      if(e.key==='Escape') closePairPicker();
      return;
    }
    const lightbox=document.getElementById('relationImageLightbox');
    if(!lightbox?.classList.contains('active')) return;
    if(e.key==='Escape') closeRelationImage();
    if(e.key==='ArrowLeft') stepRelationGallery(-1);
    if(e.key==='ArrowRight') stepRelationGallery(1);
  });
}

function renderHeroCastDeck(){
  const el=document.getElementById('heroCastDeck'); if(!el)return;
  const keys=Object.keys(relationPeopleColors);
  el.innerHTML=keys.map((key,index)=>{
    const p=getRelationPerson(key), pic=relationPortraits[key]||{};
    return `<a class="hero-cast-card" href="${castProfileUrl(key)}" style="--person:${p?.color||'#fff'};${portraitStyle(key)}" aria-label="${escapeHtml(p?.name||key)}のプロフィール">
      <img src="${pic.url||p?.icon||''}" alt="${escapeHtml(p?.name||'')}" loading="eager">
      <b><small>CAST 0${index+1}</small>${escapeHtml(p?.name||'')}</b>
    </a>`;
  }).join('');
}
function renderArchiveStats(){
  const events=allRelationEvents(); const years=Object.keys(relationTimelineData).filter(y=>(relationTimelineData[y].events||[]).length>0);
  document.getElementById('relationTotalCount').textContent=events.length;
  document.getElementById('relationYearCount').textContent=years.length;
  document.getElementById('relationPairCount').textContent=Object.keys(relationPeopleColors).length*(Object.keys(relationPeopleColors).length-1)/2;
}
function countPairs(){
  const keys=Object.keys(relationPeopleColors); const map=new Map();
  keys.forEach((a,i)=>keys.slice(i+1).forEach(b=>map.set([a,b].sort().join('|'),0)));
  allRelationEvents().forEach(ev=>{
    const people=[...new Set(ev.people||[])];
    people.forEach((a,i)=>people.slice(i+1).forEach(b=>{const k=[a,b].sort().join('|');map.set(k,(map.get(k)||0)+1);}));
  });
  return [...map.entries()].map(([key,count])=>({people:key.split('|'),count})).sort((a,b)=>b.count-a.count);
}
function pairCardMarkup(a,b,count,{picker=false}={}){
  const pa=getRelationPerson(a),pb=getRelationPerson(b),ia=relationPortraits[a]||{},ib=relationPortraits[b]||{};
  if(picker){
    return `<button class="pair-picker-option" type="button" data-picker-pair="${a}|${b}" style="--p1:${pa?.color};--p2:${pb?.color}" onclick="selectPairFromPicker('${a}','${b}')">
      <span class="pair-picker-avatars" aria-hidden="true">
        <span><img src="${pa?.icon||ia.url}" alt=""></span><i>×</i><span><img src="${pb?.icon||ib.url}" alt=""></span>
      </span>
      <span class="pair-picker-names"><b>${escapeHtml(pa?.name)}</b><i>×</i><b>${escapeHtml(pb?.name)}</b></span>
      <small>${count}件</small>
    </button>`;
  }
  return `<button class="pair-card" type="button" data-pair="${a}|${b}" style="--p1:${pa?.color};--p2:${pb?.color}" onclick="applyPairFilter('${a}','${b}')">
    <span class="pair-avatars" aria-hidden="true">
      <span class="pair-avatar"><img src="${pa?.icon||ia.url}" alt=""></span>
      <span class="pair-link-mark">×</span>
      <span class="pair-avatar"><img src="${pb?.icon||ib.url}" alt=""></span>
    </span>
    <span class="pair-copy">
      <b><span>${escapeHtml(pa?.name)}</span><i>×</i><span>${escapeHtml(pb?.name)}</span></b>
      <small>PAIR ARCHIVE</small>
    </span>
    <span class="pair-count"><b>${count}</b><small>記録</small></span>
  </button>`;
}
function renderPairBoard(){
  const wrap=document.getElementById('pairBoard'); if(!wrap)return;
  wrap.innerHTML=countPairs().map(({people:[a,b],count})=>pairCardMarkup(a,b,count)).join('');
}
function renderPairPicker(){
  const wrap=document.getElementById('pairPickerGrid'); if(!wrap)return;
  wrap.innerHTML=countPairs().map(({people:[a,b],count})=>pairCardMarkup(a,b,count,{picker:true})).join('');
}
function openPairPicker(){
  const overlay=document.getElementById('pairPickerOverlay'); if(!overlay)return;
  overlay.classList.add('active');
  overlay.setAttribute('aria-hidden','false');
  document.body.classList.add('pair-picker-open');
  requestAnimationFrame(()=>overlay.querySelector('.pair-picker-close')?.focus({preventScroll:true}));
}
function closePairPicker(){
  const overlay=document.getElementById('pairPickerOverlay'); if(!overlay)return;
  overlay.classList.remove('active');
  overlay.setAttribute('aria-hidden','true');
  document.body.classList.remove('pair-picker-open');
}
async function selectPairFromPicker(a,b){
  closePairPicker();
  await applyPairFilter(a,b);
}
async function clearPairPickerSelection(){
  const beforeYear=currentYear;
  selectedPeople.clear();
  selectedTypes.clear();
  closePairPicker();
  updateActiveYearTab();
  syncFilterControls();
  if(beforeYear!==currentYear) await reloadTimelineWithLoader({reason:'pair'}); else renderTimeline();
}

function renderLegend(){
  const wrap=document.getElementById('legendPeople'); if(!wrap)return;
  wrap.innerHTML=Object.keys(relationPeopleColors).map(key=>{
    const p=getRelationPerson(key),pic=relationPortraits[key]||{};
    return `<button class="legend-btn" id="legend-${key}" type="button" style="--person-color:${p.color}" onclick="togglePersonFilter('${key}')">
      <span class="legend-avatar"><img src="${p.icon||pic.url}" alt="${escapeHtml(p.name)}"></span>${escapeHtml(p.name)}
    </button>`;
  }).join('');
}
function renderTypeLegend(){
  const wrap=document.getElementById('legendTypes'); if(!wrap)return;
  wrap.innerHTML=Object.keys(relationTypes).map(key=>{const t=relationTypes[key];return `<button class="legend-btn" id="legend-type-${key}" type="button" style="--person-color:${t.color}" onclick="toggleTypeFilter('${key}')">${t.emoji} ${escapeHtml(t.label)}</button>`;}).join('');
}
function renderYearTabs(){
  const wrap=document.getElementById('yearTabs'); if(!wrap)return;
  const years=Object.keys(relationTimelineData).sort((a,b)=>Number(a)-Number(b));
  wrap.innerHTML=years.map(y=>{const c=(relationTimelineData[y].events||[]).length;return `<button class="year-tab-btn" id="year-${y}" type="button" onclick="switchYear(${y})"><b>${y}</b><span class="count">${c?c+' moments':'準備中'}</span></button>`;}).join('');
  updateActiveYearTab();
}
function updateActiveYearTab(){
  Object.keys(relationTimelineData).forEach(y=>document.getElementById(`year-${y}`)?.classList.toggle('active',Number(y)===Number(currentYear)));
  const label=document.getElementById('timelineYearLabel'); if(label)label.textContent=currentYear;
}
function castProfileUrl(key){const p=new URLSearchParams(location.search);const user=p.get('user');return `cast.html?cast=${key}${user?`&user=${encodeURIComponent(user)}`:''}`;}

async function togglePersonFilter(key){selectedPeople.has(key)?selectedPeople.delete(key):selectedPeople.add(key);syncFilterControls();renderTimeline();}
async function toggleTypeFilter(key){selectedTypes.has(key)?selectedTypes.delete(key):selectedTypes.add(key);syncFilterControls();renderTimeline();}
async function switchYear(year){currentYear=Number(year);updateActiveYearTab();await reloadTimelineWithLoader({reason:'year'});}
function clearRelationsFilters(){selectedPeople.clear();selectedTypes.clear();syncFilterControls();renderTimeline();}
async function applyPairFilter(a,b){
  const same=selectedPeople.size===2&&selectedPeople.has(a)&&selectedPeople.has(b)&&selectedTypes.size===0;
  const beforeYear=currentYear;
  selectedPeople.clear();selectedTypes.clear();
  if(!same){selectedPeople.add(a);selectedPeople.add(b);const latest=findLatestYearForPeople([a,b]);if(latest)currentYear=latest;}
  updateActiveYearTab();syncFilterControls();
  if(beforeYear!==currentYear) await reloadTimelineWithLoader({reason:'pair'}); else renderTimeline();
  document.querySelector('.timeline-shell')?.scrollIntoView({behavior:'smooth',block:'start'});
}
function findLatestYearForPeople(keys){
  return Object.keys(relationTimelineData).map(Number).sort((a,b)=>b-a).find(y=>(relationTimelineData[y].events||[]).some(ev=>keys.every(k=>(ev.people||[]).includes(k))));
}
function syncFilterControls(){
  Object.keys(relationPeopleColors).forEach(k=>document.getElementById(`legend-${k}`)?.classList.toggle('active',selectedPeople.has(k)));
  Object.keys(relationTypes).forEach(k=>document.getElementById(`legend-type-${k}`)?.classList.toggle('active',selectedTypes.has(k)));
  const pairSelected=selectedPeople.size===2;
  document.querySelectorAll('.pair-card').forEach(card=>{const[a,b]=card.dataset.pair.split('|');card.classList.toggle('active',pairSelected&&selectedPeople.has(a)&&selectedPeople.has(b)&&selectedTypes.size===0);});
  document.querySelectorAll('.pair-picker-option').forEach(card=>{const[a,b]=card.dataset.pickerPair.split('|');card.classList.toggle('active',pairSelected&&selectedPeople.has(a)&&selectedPeople.has(b));});
  const pickerLabel=document.getElementById('pairPickerTriggerLabel');
  const pickerTrigger=document.getElementById('pairPickerTrigger');
  if(pickerLabel){
    pickerLabel.textContent=pairSelected?[...selectedPeople].map(shortName).join(' × '):'カップリングを選ぶ';
  }
  if(pickerTrigger) pickerTrigger.classList.toggle('has-selection',pairSelected);
  const parts=[];
  if(selectedPeople.size)parts.push([...selectedPeople].map(shortName).join(' × '));
  if(selectedTypes.size)parts.push([...selectedTypes].map(k=>relationTypes[k]?.label||k).join(' / '));
  const status=document.getElementById('filterStatus'); if(status)status.textContent=parts.length?`絞り込み：${parts.join(' ・ ')}`:'すべての記録を表示中';
  const clear=document.getElementById('filterClearBtn'); if(clear)clear.disabled=!selectedPeople.size&&!selectedTypes.size;
}

function getFilteredEvents(){
  const all=[...(relationTimelineData[currentYear]?.events||[])].map((ev,index)=>({...ev,_index:index})).sort((a,b)=>a.date.localeCompare(b.date));
  return all.filter(ev=>(selectedPeople.size===0||[...selectedPeople].every(p=>(ev.people||[]).includes(p)))&&(selectedTypes.size===0||selectedTypes.has(ev.type)));
}
function renderTimeline({animate=true}={}){
  const container=document.getElementById('relationTimeline'); if(!container)return;
  const commit=()=>{
    const events=getFilteredEvents();
    container.innerHTML=buildTimelineHtml(events);
    document.getElementById('visibleCount').textContent=events.length;
    updateActiveYearTab();
    requestAnimationFrame(()=>container.querySelectorAll('.relation-item').forEach((el,i)=>el.style.setProperty('--delay',`${Math.min(i,12)*26}ms`)));
    hydrateEmbeds(container);
  };
  if(animate&&document.startViewTransition){document.startViewTransition(commit);}else commit();
}

function relationLoaderHtml(){
  return `<div class="relation-loading" role="status" aria-live="polite">
    <div class="relation-loading-orbit" aria-hidden="true"><i></i><i></i><span></span></div>
    <div class="relation-loading-copy"><b class="mono">SYNCING MOMENTS</b><small>写真と投稿を読み込んでいます</small></div>
    <div class="relation-loading-bar"><span></span></div>
  </div>`;
}

async function waitForTwitterReady(scope, timeout=1800){
  const rawTweets=scope.querySelectorAll('blockquote.twitter-tweet');
  if(!rawTweets.length) return;
  const started=Date.now();
  while(!(window.twttr&&window.twttr.widgets)&&Date.now()-started<timeout){
    await new Promise(r=>setTimeout(r,80));
  }
  if(!(window.twttr&&window.twttr.widgets)) return;
  try{
    const result=window.twttr.widgets.load(scope);
    if(result&&typeof result.then==='function') await Promise.race([result,new Promise(r=>setTimeout(r,timeout))]);
  }catch(_){ }
  // Give the widget script a paint to replace raw blockquotes before the timeline is revealed.
  await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
}

async function reloadTimelineWithLoader({reason='update'}={}){
  const container=document.getElementById('relationTimeline'); if(!container)return;
  const events=getFilteredEvents();
  document.getElementById('visibleCount').textContent=events.length;
  container.innerHTML=relationLoaderHtml();
  container.classList.add('is-loading');

  const temp=document.createElement('div');
  temp.className='relation-preload-stage';
  temp.setAttribute('aria-hidden','true');
  temp.innerHTML=buildTimelineHtml(events);
  document.body.appendChild(temp);

  const minDelay=new Promise(r=>setTimeout(r,reason==='year'?420:260));
  await Promise.all([minDelay,waitForTwitterReady(temp)]);

  const commit=()=>{
    const fragment=document.createDocumentFragment();
    while(temp.firstChild) fragment.appendChild(temp.firstChild);
    container.replaceChildren(fragment);
    container.classList.remove('is-loading');
    temp.remove();
    updateActiveYearTab();
    requestAnimationFrame(()=>container.querySelectorAll('.relation-item').forEach((el,i)=>el.style.setProperty('--delay',`${Math.min(i,12)*26}ms`)));
    // Re-hydrate in the visible DOM as a safety net. Raw blockquotes are hidden by CSS until transformed.
    hydrateEmbeds(container);
  };
  if(document.startViewTransition){document.startViewTransition(commit);}else commit();
}
function buildTimelineHtml(events=getFilteredEvents()){
  if(!events.length){const hasAny=(relationTimelineData[currentYear]?.events||[]).length>0;return `<div class="relation-empty"><span class="big">${currentYear}年の記録はありません</span>${hasAny?'この条件に一致する記録はありません。':'この年の記録はまだ登録されていません。'}</div>`;}
  let lastMonth='';
  return events.map((ev,displayIndex)=>{
    const month=ev.date.slice(0,7);let monthLabel='';
    if(month!==lastMonth){const[,m]=month.split('-');monthLabel=`<div class="relation-month-label">${Number(m)}月 <span>MONTH ${String(Number(m)).padStart(2,'0')}</span></div>`;lastMonth=month;}
    return monthLabel+renderRelationItem(ev);
  }).join('');
}
function renderRelationItem(ev){
  const type=relationTypes[ev.type]||relationTypes.costar; const images=getImageList(ev); const hasEmbed=!!ev.embed;
  const mode=hasEmbed?'has-embed':images.length>=3?'feature':images.length? 'has-media':'text-only';
  const people=ev.people||[];
  const peopleChips=people.map(key=>{
    const p=getRelationPerson(key),pic=relationPortraits[key]||{};
    return p?`<a class="relation-person-chip" href="${castProfileUrl(key)}" title="${escapeHtml(p.name)}のプロフィールを見る" style="--person-color:${p.color}"><span class="relation-person-avatar"><img src="${p.icon||pic.url}" alt=""></span><b>${escapeHtml(p.name)}</b></a>`:'';
  }).join('');
  const media=renderTimelineMedia(ev,images);
  const source=ev.sourceUrl?`<a class="relation-source" href="${ev.sourceUrl}" target="_blank" rel="noopener noreferrer">元投稿を見る ↗</a>`:'';
  return `<article class="relation-item ${mode}" style="--type-color:${type.color}">
    <div class="relation-top-row"><div class="relation-person-line">${peopleChips}</div><div class="relation-type-tag">${type.emoji} ${escapeHtml(type.label)}</div></div>
    <div class="relation-date">${escapeHtml(ev.date)}</div>
    <div class="relation-body">
      <div class="relation-text"><h3 class="relation-title">${escapeHtml(ev.title)}</h3><div class="relation-desc">${escapeHtml(ev.desc||'')}</div>${source}</div>
      ${media}
    </div>
  </article>`;
}
function renderTimelineMedia(ev,images){
  if(ev.embed)return `<div class="relation-media"><div class="relation-embed">${ev.embed}</div></div>`;
  if(!images.length)return '';
  const cls=images.length===1?'count-1':images.length===2?'count-2':images.length===3?'count-3':images.length===4?'count-4':'count-many';
  const encodedGallery=encodeURIComponent(JSON.stringify(images));
  return `<div class="relation-media"><div class="media-mosaic ${cls}">${images.map((url,i)=>`<button class="media-shot" type="button" onclick="openRelationGallery(decodeURIComponent('${encodedGallery}'), ${i})" aria-label="写真${i+1}を拡大"><img src="${url}" alt="${escapeHtml(ev.title)} 写真${i+1}" loading="lazy"><span class="media-shot-badge">PHOTO ${String(i+1).padStart(2,'0')}</span></button>`).join('')}</div></div>`;
}
function hydrateEmbeds(scope){
  let tries=0;const run=()=>{if(window.twttr?.widgets){window.twttr.widgets.load(scope);return;}if(tries++<12)setTimeout(run,300);};run();
}

let relationGalleryImages=[];
let relationGalleryIndex=0;
let relationGalleryScrollPosition=null;
let relationTouchStartX=null;
let relationTouchStartY=null;

function restoreRelationGalleryScrollPosition(){
  const position=relationGalleryScrollPosition;
  relationGalleryScrollPosition=null;
  if(!position)return;

  const root=document.documentElement;
  const previousBehavior=root.style.scrollBehavior;
  root.style.scrollBehavior='auto';

  const restore=()=>window.scrollTo(position.x,position.y);
  restore();
  requestAnimationFrame(()=>{
    restore();
    requestAnimationFrame(()=>{
      restore();
      if(previousBehavior)root.style.scrollBehavior=previousBehavior;
      else root.style.removeProperty('scroll-behavior');
    });
  });
}

function normalizeRelationGallery(input){
  if(Array.isArray(input)) return input.filter(Boolean);
  if(typeof input==='string'){
    try{
      const parsed=JSON.parse(input);
      if(Array.isArray(parsed)) return parsed.filter(Boolean);
    }catch(_err){
      if(input) return [input];
    }
  }
  return [];
}

function updateRelationGallery(){
  const o=document.getElementById('relationImageLightbox');
  const img=document.getElementById('relationLightboxImg');
  const prev=document.getElementById('relationLightboxPrev');
  const next=document.getElementById('relationLightboxNext');
  const counter=document.getElementById('relationLightboxCounter');
  if(!o||!img||!relationGalleryImages.length)return;

  relationGalleryIndex=(relationGalleryIndex+relationGalleryImages.length)%relationGalleryImages.length;
  img.classList.remove('is-changing');
  void img.offsetWidth;
  img.src=relationGalleryImages[relationGalleryIndex];
  img.classList.add('is-changing');

  const multiple=relationGalleryImages.length>1;
  o.classList.toggle('is-single',!multiple);
  o.classList.toggle('is-gallery',multiple);
  if(prev) prev.hidden=!multiple;
  if(next) next.hidden=!multiple;
  if(counter){
    counter.hidden=!multiple;
    counter.textContent=`${relationGalleryIndex+1} / ${relationGalleryImages.length}`;
  }

  if(multiple){
    const ahead=new Image();
    ahead.src=relationGalleryImages[(relationGalleryIndex+1)%relationGalleryImages.length];
    const behind=new Image();
    behind.src=relationGalleryImages[(relationGalleryIndex-1+relationGalleryImages.length)%relationGalleryImages.length];
  }
}

function openRelationGallery(images,index=0){
  const o=document.getElementById('relationImageLightbox');
  if(!o)return;
  relationGalleryImages=normalizeRelationGallery(images);
  if(!relationGalleryImages.length)return;
  relationGalleryIndex=Math.max(0,Math.min(Number(index)||0,relationGalleryImages.length-1));
  updateRelationGallery();
  if(!o.classList.contains('active')){
    relationGalleryScrollPosition={
      x:window.scrollX||window.pageXOffset||0,
      y:window.scrollY||window.pageYOffset||0
    };
    window.FukuokaUX?.lockPageScroll?.();
  }
  o.classList.add('active');
  o.setAttribute('aria-hidden','false');
  document.body.classList.add('relation-modal-open');
}

function openRelationImage(url){openRelationGallery([url],0);}
function stepRelationGallery(direction){
  if(relationGalleryImages.length<2)return;
  relationGalleryIndex+=direction;
  updateRelationGallery();
}
function closeRelationImage(){
  const o=document.getElementById('relationImageLightbox');
  if(!o?.classList.contains('active'))return;
  o.classList.remove('active','is-single','is-gallery');
  o.setAttribute('aria-hidden','true');
  document.body.classList.remove('relation-modal-open');
  window.FukuokaUX?.unlockPageScroll?.();
  restoreRelationGalleryScrollPosition();
  relationTouchStartX=null;
  relationTouchStartY=null;
  relationTouchDeltaX=0;
  resetRelationDrag({animate:false});
}
function openRelationModal(url){openRelationImage(url)}
function closeRelationModal(){closeRelationImage()}

// ライトボックス内の「画像ではない余白」をクリックした時だけ閉じる。
// 画像本体や左右ナビは閉じる操作として扱わない。
function handleRelationStageClick(event){
  if(event.target===event.currentTarget){
    closeRelationImage();
    return;
  }
  event.stopPropagation();
}

let relationTouchDeltaX=0;
function handleRelationTouchStart(e){
  const t=e.touches?.[0];
  if(!t)return;
  relationTouchStartX=t.clientX;
  relationTouchStartY=t.clientY;
  relationTouchDeltaX=0;
  document.querySelector('.image-lightbox-stage')?.classList.add('is-dragging');
}
function handleRelationTouchMove(e){
  if(relationTouchStartX===null||relationTouchStartY===null||relationGalleryImages.length<2)return;
  const t=e.touches?.[0];
  if(!t)return;
  const dx=t.clientX-relationTouchStartX;
  const dy=t.clientY-relationTouchStartY;
  if(Math.abs(dx)<=Math.abs(dy))return;
  relationTouchDeltaX=dx;
  e.preventDefault();
  const img=document.getElementById('relationLightboxImg');
  if(img){
    img.style.transition='none';
    img.style.transform=`translate3d(${dx*.86}px,0,0) scale(.985)`;
    img.style.opacity=String(Math.max(.58,1-Math.abs(dx)/(window.innerWidth*.9)));
  }
}
function resetRelationDrag({animate=true}={}){
  const img=document.getElementById('relationLightboxImg');
  document.querySelector('.image-lightbox-stage')?.classList.remove('is-dragging');
  if(!img)return;
  img.style.transition=animate?'transform .22s cubic-bezier(.2,.8,.2,1), opacity .22s ease':'none';
  img.style.transform='';
  img.style.opacity='';
  setTimeout(()=>{if(img)img.style.transition=''},240);
}
function handleRelationTouchEnd(e){
  if(relationTouchStartX===null||relationTouchStartY===null){resetRelationDrag();return}
  const t=e.changedTouches?.[0];
  const dx=t ? t.clientX-relationTouchStartX : relationTouchDeltaX;
  const dy=t ? t.clientY-relationTouchStartY : 0;
  relationTouchStartX=null;
  relationTouchStartY=null;
  relationTouchDeltaX=0;
  if(relationGalleryImages.length>1&&Math.abs(dx)>46&&Math.abs(dx)>Math.abs(dy)){
    const img=document.getElementById('relationLightboxImg');
    if(img){
      img.style.transition='transform .14s ease, opacity .14s ease';
      img.style.transform=`translate3d(${dx<0?'-22vw':'22vw'},0,0) scale(.98)`;
      img.style.opacity='.35';
    }
    setTimeout(()=>{
      stepRelationGallery(dx<0?1:-1);
      resetRelationDrag({animate:false});
    },120);
  }else{
    resetRelationDrag();
  }
}
function handleRelationTouchCancel(){
  relationTouchStartX=null;
  relationTouchStartY=null;
  relationTouchDeltaX=0;
  resetRelationDrag();
}

document.addEventListener('DOMContentLoaded',initRelationsPage);
