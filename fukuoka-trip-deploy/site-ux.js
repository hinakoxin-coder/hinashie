/* BUILD: bottom-up-ux-v5.13-shared-settings-20260902 */
(()=>{
'use strict';
const qs=(s,r=document)=>r.querySelector(s), qsa=(s,r=document)=>[...r.querySelectorAll(s)];
const params=new URLSearchParams(location.search); const user=params.get('user')||localStorage.getItem('fukuokaActiveUser')||'hinako';
const page=(location.pathname.split('/').pop()||'index.html').toLowerCase();
const key=s=>`fukuokaUX:${user}:${page}:${s}`;
const TRIP_DATES={'2026-09-05':'day1','2026-09-06':'day2','2026-09-07':'day3'};
const fmtDT=iso=>{try{return new Intl.DateTimeFormat('ja-JP',{timeZone:'Asia/Tokyo',month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'}).format(new Date(iso))}catch{return ''}};
function ymd(){return new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Tokyo',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date())}
function hm(){return new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Tokyo',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date())}
function daysUntil(d){return Math.round((new Date(`${d}T00:00:00+09:00`)-new Date(`${ymd()}T00:00:00+09:00`))/86400000)}
function withUser(href){const u=new URL(href,location.href);u.searchParams.set('user',user);return u.href}
function logActivity(type,label,detail=''){if(user!=='hinako')return;try{const st=JSON.parse(localStorage.getItem(`fukuokaSettings:${user}`)||'{}');if(st.history===false)return}catch{};let arr=[];try{arr=JSON.parse(localStorage.getItem(`fukuokaActivity:${user}`)||'[]')}catch{};arr.unshift({at:new Date().toISOString(),type,label,detail,page});localStorage.setItem(`fukuokaActivity:${user}`,JSON.stringify(arr.slice(0,80)))}

// 1) Restore reading position and selected person.
function restoreScroll(){try{const st=JSON.parse(localStorage.getItem(`fukuokaSettings:${user}`)||'{}');if(st.restoreScroll===false)return}catch{};if(location.hash)return; const v=Number(sessionStorage.getItem(key('scroll'))||0); if(v>80) requestAnimationFrame(()=>requestAnimationFrame(()=>scrollTo({top:v,behavior:'auto'}))); let t; addEventListener('scroll',()=>{clearTimeout(t);t=setTimeout(()=>sessionStorage.setItem(key('scroll'),String(scrollY)),120)},{passive:true})}
function rememberSelection(selector,paramName){const nodes=qsa(selector);if(!nodes.length)return;const explicit=paramName?new URLSearchParams(location.search).get(paramName):null;const saved=localStorage.getItem(key('selection'));if(!explicit&&saved){const n=nodes.find(x=>x.id===saved||x.dataset.id===saved||x.dataset.key===saved||x.textContent.trim()===saved);if(n&&!n.classList.contains('active'))setTimeout(()=>n.click(),60)}nodes.forEach(n=>n.addEventListener('click',()=>localStorage.setItem(key('selection'),n.id||n.dataset.id||n.dataset.key||n.textContent.trim())))}

// 2) Tiny nav badges.
function actionFlags(){const d=daysUntil('2026-09-05'); let pack=false; try{const st=JSON.parse(localStorage.getItem(`fukuokaPackingState:${user}`)||'{"checked":{}}').checked||{}; const stages=d<=0?['phoneToday','walletToday','idToday','ticketToday','batteryToday']:d<=1?['clothesPack','toiletriesPack','chargerPack','batteryCharge','umbrella']:d<=3?['ticket','id','wallet','reservationShots','liveGoodsCheck']:d<=7?['battery','cable','clothesCount','toiletriesStock','meds']:[]; pack=stages.some(id=>!st[id])}catch{} return {checklist:d<=7&&pack,risk:daysUntil('2026-08-29')<=0,schedule:d<=0}}
function decorateNav(){try{const st=JSON.parse(localStorage.getItem(`fukuokaSettings:${user}`)||'{}');if(st.navBadges===false){qsa('.ux-nav-dot').forEach(x=>x.remove());return}}catch{};const flags=actionFlags(); qsa('a[href]').forEach(a=>{const h=(a.getAttribute('href')||'').toLowerCase(); const type=h.includes('checklist')?'checklist':h.includes('risk')?'risk':h.includes('schedule')?'schedule':null; if(!type)return; a.style.position=a.style.position||'relative'; let dot=qs('.ux-nav-dot',a); if(flags[type]&&!dot){dot=document.createElement('i');dot.className='ux-nav-dot';dot.setAttribute('aria-label','確認項目あり');a.append(dot)} if(!flags[type]&&dot)dot.remove()})}


// 3) Search for long pages.
const SEARCH_CONFIG = page.includes('cast')&&!page.includes('relations') ? {selector:'.timeline-stage,.movie-archive-card,.relation-feature-card,.oshi-cards',placeholder:'出演・作品・記録を検索'} : page.includes('schedule') ? {selector:'.stop,.route-accordion-item',placeholder:'場所・予定を検索'} : page.includes('feature-ainoshima') ? {selector:'.stop-card,.gallery-card,.video-card',placeholder:'訪れた場所・記録を検索'} : null;
function addSearch(){if(!SEARCH_CONFIG||qs('.ux-search'))return; const targets=qsa(SEARCH_CONFIG.selector); if(!targets.length)return; const bar=document.createElement('div');bar.className='ux-search';bar.innerHTML=`<span>⌕</span><input type="search" aria-label="ページ内検索" placeholder="${SEARCH_CONFIG.placeholder}"><span class="ux-search-count"></span><button type="button">クリア</button>`; const main=qs('main'); (main||document.body).prepend(bar); const input=qs('input',bar),count=qs('.ux-search-count',bar); const run=()=>{const q=input.value.trim().toLowerCase();let shown=0;targets.forEach(el=>{const ok=!q||el.textContent.toLowerCase().includes(q);el.hidden=!ok;if(ok)shown++});count.textContent=q?`${shown}件`:''};input.addEventListener('input',run);qs('button',bar).onclick=()=>{input.value='';run();input.focus()}}

// 4) Filter-state indicator.
function addFilterState(){
  if(!page.includes('relations'))return;
  const el=document.createElement('div');
  el.className='ux-filter-state';
  el.innerHTML='<span></span><button type="button">解除</button>';
  document.body.prepend(el);
  const label=qs('span',el),btn=qs('button',el);
  let lastText='';
  const sync=()=>{
    let text='';
    if(page.includes('relations')){
      const status=qs('#filterStatus');
      if(status&&status.textContent&&!/すべて/.test(status.textContent))text=status.textContent.trim();
    }else{
      const active=qsa('.filter-chips button.active,.filter-chips [aria-pressed="true"]')
        .map(x=>x.textContent.trim()).filter(x=>!/すべて|ALL/i.test(x));
      const input=qs('#searchInput');
      text=[...active,input?.value?`検索: ${input.value}`:''].filter(Boolean).join(' / ');
    }
    const next=text?`絞り込み中：${text}`:'';
    if(next!==lastText){
      label.textContent=next;
      el.classList.toggle('show',!!next);
      lastText=next;
    }
  };
  btn.onclick=()=>{
    if(page.includes('relations')){
      qs('#filterClearBtn')?.click();
    }else{
      qsa('.filter-chips button').find(x=>/すべて|ALL/i.test(x.textContent))?.click();
      const input=qs('#searchInput');
      if(input&&input.value){input.value='';input.dispatchEvent(new Event('input',{bubbles:true}))}
    }
    requestAnimationFrame(sync);
  };
  // Explicit user events only. No DOM observer: prevents self-triggering loops.
  document.addEventListener('click',e=>{
    if(e.target.closest?.('.filter-chips,.member-filter-rail,.category-filter-rail,.pair-picker-grid,#filterClearBtn')){
      requestAnimationFrame(sync);
    }
  });
  document.addEventListener('input',e=>{
    if(e.target?.matches?.('#searchInput,.ux-search input'))requestAnimationFrame(sync);
  });
  window.addEventListener('fukuoka:filter-change',sync);
  sync();
}

// 5) Chatbot stays focused on conversation. No site navigation shortcuts are injected.
function addChatShortcuts(){}

// 6) Map marker -> list linkage.
function enhanceMapList(){
  if(page!=='map.html')return;
  const syncRouteLink=()=>{
    const actions=qs('.spot-detail-actions');
    const name=qs('#detailName')?.textContent?.trim();
    if(!actions||!name||name==='—')return;
    let a=qs('.ux-map-from-here',actions);
    if(!a){
      a=document.createElement('a');
      a.className='ux-map-from-here';
      a.target='_blank';
      a.rel='noopener';
      a.innerHTML='<span>⌖</span><b>現在地から</b>';
      actions.append(a);
    }
    const href=`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(name)}`;
    if(a.getAttribute('href')!==href)a.setAttribute('href',href);
  };
  document.addEventListener('click',e=>{
    const marker=e.target.closest?.('.leaflet-marker-icon');
    const spotTrigger=e.target.closest?.('.spot-item-main,.diag-pick');
    if(!marker&&!spotTrigger)return;
    requestAnimationFrame(()=>{
      syncRouteLink();
      if(marker){
        const selected=qs('.spot-item.selected');
        selected?.scrollIntoView({behavior:'smooth',block:'center'});
      }
    });
  });
  syncRouteLink();
}
function showRiskHistory(){if(page!=='risk.html')return;let confirmed={};try{confirmed=JSON.parse(localStorage.getItem(`fukuokaRiskConfirmed:${user}`)||'{}')}catch{};const map={hotel:'#riskHotel',outbound:'#riskOutbound',weather:'#riskWeather',event:'#riskEvent',live:'#riskLive',return:'#riskReturn'};Object.entries(map).forEach(([k,sel])=>{const card=qs(sel);if(!card||!confirmed[k]||qs('.ux-check-time',card))return;const t=document.createElement('span');t.className='ux-check-time';t.textContent=`最終確認 ${String(confirmed[k]).replaceAll('-','/')}`;const target=qs('.risk-verdict',card)||qs('header',card)||card;target.append(t)})}

// 7) Generic gallery.
function initGallery(){const imgs=qsa('img[data-ux-gallery]');if(!imgs.length)return;const overlay=document.createElement('div');overlay.className='ux-gallery-overlay';overlay.innerHTML='<button class="ux-gallery-close" aria-label="閉じる">×</button><div class="ux-gallery-stage"><button class="ux-gallery-nav ux-gallery-prev" aria-label="前へ"></button><img alt="拡大画像"><button class="ux-gallery-nav ux-gallery-next" aria-label="次へ"></button><span class="ux-gallery-count"></span></div>';document.body.append(overlay);let group=[],idx=0;const image=qs('.ux-gallery-stage img',overlay),count=qs('.ux-gallery-count',overlay);const draw=()=>{image.src=group[idx].src;count.textContent=group.length>1?`${idx+1} / ${group.length}`:'';qsa('.ux-gallery-nav',overlay).forEach(b=>b.hidden=group.length<2)};const open=img=>{const name=img.dataset.uxGallery||'default';group=imgs.filter(x=>(x.dataset.uxGallery||'default')===name);idx=Math.max(0,group.indexOf(img));draw();overlay.classList.add('open');lockPageScroll()};imgs.forEach(img=>{img.style.cursor='zoom-in';img.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();open(img)})});const step=n=>{if(group.length<2)return;idx=(idx+n+group.length)%group.length;draw()};qs('.ux-gallery-prev',overlay).onclick=e=>{e.stopPropagation();step(-1)};qs('.ux-gallery-next',overlay).onclick=e=>{e.stopPropagation();step(1)};qs('.ux-gallery-close',overlay).onclick=()=>{overlay.classList.remove('open');unlockPageScroll()};image.onclick=e=>e.stopPropagation();overlay.onclick=e=>{if(e.target===overlay||e.target.classList.contains('ux-gallery-stage')){overlay.classList.remove('open');unlockPageScroll()}};addEventListener('keydown',e=>{if(!overlay.classList.contains('open'))return;if(e.key==='ArrowLeft')step(-1);if(e.key==='ArrowRight')step(1);if(e.key==='Escape'){overlay.classList.remove('open');unlockPageScroll()}});let sx=0,sy=0;overlay.addEventListener('touchstart',e=>{sx=e.touches[0]?.clientX||0;sy=e.touches[0]?.clientY||0},{passive:true});overlay.addEventListener('touchend',e=>{const dx=(e.changedTouches[0]?.clientX||0)-sx,dy=(e.changedTouches[0]?.clientY||0)-sy;if(Math.abs(dx)>48&&Math.abs(dx)>Math.abs(dy))step(dx<0?1:-1)},{passive:true})}

// 8) Unified page tools. One visible entry; actions live in the shared modal.
function addPageTools(){if(user!=='hinako'||/^(index|main)\.html$/.test(page)||qs('.ux-page-actions'))return;const main=qs('main');if(!main)return;const tools=document.createElement('div');tools.className='ux-page-actions';tools.innerHTML='<button type="button" class="ux-page-menu-btn" data-ux-page-menu aria-haspopup="dialog"><span aria-hidden="true">•••</span><b>ページ操作</b></button>';main.prepend(tools);qs('[data-ux-page-menu]',tools).onclick=openPageMenu}
function buildShareUrl(){const u=new URL(location.href);u.searchParams.set('user',user);if(page==='map.html'){const q=qs('#searchInput')?.value?.trim();const active=qsa('.filter-chips button.active,.filter-chips [aria-pressed="true"]')[0]?.dataset?.cat;if(q)u.searchParams.set('uxq',q);else u.searchParams.delete('uxq');if(active&&active!=='all')u.searchParams.set('uxfilter',active);else u.searchParams.delete('uxfilter')}if(page.includes('relations')){const status=qs('#filterStatus')?.textContent?.trim();if(status&&!/すべて/.test(status))u.searchParams.set('uxrelation',status)}const sel=localStorage.getItem(key('selection'));if(sel)u.searchParams.set('uxselection',sel);u.hash=location.hash;return u.href}
function restoreSharedState(){const p=new URLSearchParams(location.search);const sel=p.get('uxselection');if(sel)localStorage.setItem(key('selection'),sel);if(page==='map.html'){const q=p.get('uxq'),f=p.get('uxfilter');setTimeout(()=>{if(q){const input=qs('#searchInput');if(input){input.value=q;input.dispatchEvent(new Event('input',{bubbles:true}))}}if(f){const b=qs(`.filter-chips [data-cat="${CSS.escape(f)}"]`);b?.click()}},180)}}
async function copyText(text){try{if(navigator.clipboard&&isSecureContext){await navigator.clipboard.writeText(text);return true}}catch{}try{const ta=document.createElement('textarea');ta.value=text;ta.setAttribute('readonly','');ta.style.position='fixed';ta.style.opacity='0';document.body.append(ta);ta.select();const ok=document.execCommand('copy');ta.remove();return ok}catch{return false}}
async function copyShareLink(){const url=buildShareUrl();if(await copyText(url)){showToast('共有リンクをコピーしました');logActivity('share','共有リンクをコピー',document.title)}else showToast('リンクをコピーできませんでした')}
async function nativeShare(){const url=buildShareUrl();if(!navigator.share){await copyShareLink();return}try{await navigator.share({title:document.title,text:document.title,url});logActivity('share','端末の共有メニューを使用',document.title)}catch(e){if(e?.name!=='AbortError')showToast('共有メニューを開けませんでした')}}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function historyHtml(){let arr=[];try{arr=JSON.parse(localStorage.getItem(`fukuokaActivity:${user}`)||'[]')}catch{};return arr.length?`<div class="ux-history-list ux-history-list-modal">${arr.slice(0,30).map(x=>`<article><time>${fmtDT(x.at)}</time><b>${escapeHtml(x.label)}</b>${x.detail?`<p>${escapeHtml(x.detail)}</p>`:''}</article>`).join('')}</div>`:'<div class="ux-info-card compact"><b>まだ履歴はありません</b><p>チェック、確認、コピーなどの操作がここに残ります。</p></div>'}
function openHistory(){const ux=window.FukuokaUX;if(!ux?.openModal){showToast('履歴を開けませんでした');return}ux.openModal('最近の操作','HISTORY',historyHtml())}
function openPageMenu(){const ux=window.FukuokaUX;if(!ux?.openModal){showToast('ページ操作を開けませんでした');return}const shareRow=navigator.share?'<button type="button" data-ux-native-share><span>↗</span><div><b>端末の共有メニュー</b><small>LINEやメッセージなどへ送る</small></div></button>':'';ux.openModal('このページ','PAGE TOOLS',`<div class="ux-page-menu-list"><button type="button" data-ux-copy-share><span>⧉</span><div><b>共有リンクをコピー</b><small>現在の絞り込みや選択状態も含める</small></div></button>${shareRow}<button type="button" data-ux-open-history><span>◷</span><div><b>最近の操作</b><small>この端末に保存された確認・操作を見る</small></div></button><button type="button" data-ux-open-settings><span>⚙</span><div><b>設定</b><small>表示設定・端末間同期</small></div></button></div>`);const root=qs('#uxSystemModal');qs('[data-ux-copy-share]',root).onclick=copyShareLink;const native=qs('[data-ux-native-share]',root);if(native)native.onclick=nativeShare;qs('[data-ux-open-history]',root).onclick=openHistory;qs('[data-ux-open-settings]',root).onclick=()=>ux.openSettings()}

// 9) Inline copy helpers removed in v5.3. Copy/share remains under the page actions menu.
function addCopyButtons(){}

// 10) Per-stop current-location links removed in v5.3 to reduce visual noise.
function addCurrentLocationLinks(){}

// 11) Schedule day mode: only 9/5-9/7. Completion-aware timing.
function parseMinutes(s,useEnd=false){if(!s)return null;const m=String(s).match(/(\d{1,2}):(\d{2})(?:\s*[–〜~-]\s*(\d{1,2}):(\d{2}))?/);if(!m)return null;const h=Number(useEnd&&m[3]?m[3]:m[1]),mi=Number(useEnd&&m[4]?m[4]:m[2]);return h*60+mi}
function nowMinutes(){const [h,m]=hm().split(':').map(Number);return h*60+m}
function scheduleCompletionKey(dayId){return `fukuokaScheduleDone:${user}:${dayId}`}
function loadDone(dayId){try{return JSON.parse(localStorage.getItem(scheduleCompletionKey(dayId))||'{}')}catch{return {}}}
function saveDone(dayId,obj){localStorage.setItem(scheduleCompletionKey(dayId),JSON.stringify(obj))}
function initTripDayMode(){try{const st=JSON.parse(localStorage.getItem(`fukuokaSettings:${user}`)||'{}');if(st.tripAssist===false)return}catch{};if(page!=='schedule.html')return;const dayId=TRIP_DATES[ymd()];if(!dayId)return;const section=qs(`#${dayId}`);if(!section)return;document.body.classList.add('ux-trip-day');const stops=qsa('.stop',section).filter(s=>parseMinutes(qs('.stop-time',s)?.textContent)!=null);const done=loadDone(dayId);stops.forEach((stop,i)=>{stop.dataset.uxStop=String(i);const t=qs('.stop-time',stop);if(!qs('.ux-stop-done',stop)){const b=document.createElement('button');b.type='button';b.className='ux-stop-done';b.textContent=done[i]?'完了済み':'完了';b.setAttribute('aria-pressed',done[i]?'true':'false');b.onclick=e=>{e.stopPropagation();done[i]=!done[i];saveDone(dayId,done);b.textContent=done[i]?'完了済み':'完了';b.setAttribute('aria-pressed',done[i]?'true':'false');logActivity('schedule',done[i]?'予定を完了':'完了を取り消し',stop.textContent.replace(/\s+/g,' ').trim().slice(0,100));renderTripBar()};t?.append(b)}const next=stops[i+1];if(next&&!qs('.ux-gap-badge',stop)){const end=parseMinutes(t?.textContent,true)??parseMinutes(t?.textContent);const ns=parseMinutes(qs('.stop-time',next)?.textContent);if(end!=null&&ns!=null&&ns>end){const gap=ns-end;const badge=document.createElement('span');badge.className='ux-gap-badge';badge.textContent=`次まで ${gap}分`;if(gap<20)badge.dataset.tone='tight';else if(gap<45)badge.dataset.tone='mid';else badge.dataset.tone='safe';stop.append(badge)}}});let bar=qs('.ux-trip-bar');if(!bar){bar=document.createElement('aside');bar.className='ux-trip-bar';bar.innerHTML='<div class="ux-trip-main"><small>REMOTE ASSIST / TODAY</small><b></b><span></span></div><button type="button" class="ux-trip-jump">予定へ</button>';document.body.append(bar);qs('.ux-trip-jump',bar).onclick=()=>{const x=findNext();x?.scrollIntoView({behavior:'smooth',block:'center'})}}
function findNext(){const now=nowMinutes();return stops.find((s,i)=>!done[i]&&(parseMinutes(qs('.stop-time',s)?.textContent)??9999)>=now)||stops.find((s,i)=>!done[i])||null}
function renderTripBar(){const now=nowMinutes();const pending=stops.map((s,i)=>({s,i,min:parseMinutes(qs('.stop-time',s)?.textContent)})).filter(x=>!done[x.i]);const overdue=pending.filter(x=>x.min!=null&&x.min<now);const next=pending.find(x=>x.min!=null&&x.min>=now)||pending[0];const b=qs('.ux-trip-main b',bar),sp=qs('.ux-trip-main span',bar);if(!next){b.textContent='今日の予定は完了';sp.textContent='おつかれさまでした';return}let text=qs('.stop-body',next.s)?.textContent.replace(/コピー|現在地から/g,'').replace(/\s+/g,' ').trim()||'次の予定';b.textContent=text.slice(0,34);if(overdue.length){const late=Math.max(1,now-(overdue[0].min||now));sp.textContent=`未完了 ${overdue.length}件・最初の予定から +${late}分`;bar.dataset.tone='late'}else{const remain=Math.max(0,(next.min||now)-now);sp.textContent=remain===0?'予定時刻です':`あと ${remain}分`;bar.dataset.tone=remain<=15?'soon':'normal'}}
renderTripBar();setInterval(renderTripBar,60000)}

// 12) Sticky current-section label on long pages.
function initSectionTracker(){const config=page.includes('cast')&&!page.includes('relations')?{nodes:'.timeline-stage',name:n=>qs('h2,h3,.stage-title',n)?.textContent||''}:page==='checklist.html'?{nodes:'.all-panel',name:n=>qs('h2',n)?.textContent||''}:null;if(!config)return;const nodes=qsa(config.nodes);if(nodes.length<2)return;const pill=document.createElement('div');pill.className='ux-section-pill';document.body.append(pill);const obs=new IntersectionObserver(entries=>{const vis=entries.filter(e=>e.isIntersecting).sort((a,b)=>a.boundingClientRect.top-b.boundingClientRect.top)[0];if(vis){pill.textContent=config.name(vis.target).trim();pill.classList.toggle('show',!!pill.textContent)}},{rootMargin:'-20% 0px -70% 0px',threshold:0});nodes.forEach(n=>obs.observe(n))}

// 13) Undo toast for checkboxes and destructive schedule plan removal.
let undoTimer=null;function offerUndo(label,fn){let el=qs('.ux-undo-toast');if(!el){el=document.createElement('div');el.className='ux-undo-toast';el.innerHTML='<span></span><button type="button">元に戻す</button>';document.body.append(el)}qs('span',el).textContent=label;el.classList.add('show');clearTimeout(undoTimer);qs('button',el).onclick=()=>{fn();el.classList.remove('show')};undoTimer=setTimeout(()=>el.classList.remove('show'),6000)}
function initUndo(){document.addEventListener('click',e=>{const b=e.target.closest?.('button');if(!b)return;const txt=b.textContent.replace(/\s+/g,' ').trim();if(/確認済み|確認する|更新/.test(txt)&&page==='risk.html')logActivity('risk','リスク確認',txt.slice(0,80));if((b.closest('.filter-chips')||page.includes('relations'))&&/すべて|おすすめ|日本酒|BAR|海鮮|肉|その他|解除|×/.test(txt))logActivity('filter','絞り込み変更',txt.slice(0,60))},true);document.addEventListener('change',e=>{const input=e.target;if(!(input instanceof HTMLInputElement)||input.type!=='checkbox'||input.dataset.uxUndoing==='1')return;const prev=!input.checked;const label=input.closest('label')?.querySelector('b')?.textContent?.trim()||'チェック';logActivity('check',input.checked?'チェック':'チェック解除',label);offerUndo(`${input.checked?'確認済みにしました':'チェックを外しました'}：${label}`,()=>{input.dataset.uxUndoing='1';input.checked=prev;input.dispatchEvent(new Event('change',{bubbles:true}));setTimeout(()=>delete input.dataset.uxUndoing,0)})},true);if(page==='schedule.html'){setTimeout(()=>{const apply=window.applyTourPlanToSchedule;if(typeof apply==='function'&&!apply.__uxWrapped){window.applyTourPlanToSchedule=function(...args){const r=apply.apply(this,args);logActivity('schedule','観光プランを追加',String(args[0]||''));return r};window.applyTourPlanToSchedule.__uxWrapped=true}const orig=window.removeAppliedTourPlan;if(typeof orig!=='function'||orig.__uxWrapped)return;window.removeAppliedTourPlan=function(dayId){const before=localStorage.getItem(`fukuokaTourPlanState:${user}`);orig(dayId);logActivity('schedule','観光プランを削除',dayId);offerUndo('観光プランを削除しました',()=>{if(before!=null)localStorage.setItem(`fukuokaTourPlanState:${user}`,before);location.reload()})};window.removeAppliedTourPlan.__uxWrapped=true},500)}}

// 14) Graceful load failure UI for images/iframes.
function initLoadFallbacks(){try{const st=JSON.parse(localStorage.getItem(`fukuokaSettings:${user}`)||'{}');if(st.loadFallbacks===false)return}catch{};document.addEventListener('error',e=>{const el=e.target;if(!(el instanceof HTMLImageElement||el instanceof HTMLIFrameElement)||el.dataset.uxFallback==='1')return;el.dataset.uxFallback='1';const box=document.createElement('div');box.className='ux-load-fallback';box.innerHTML='<b>表示できませんでした</b><button type="button">再読み込み</button>';el.insertAdjacentElement('afterend',box);el.hidden=true;qs('button',box).onclick=()=>{box.remove();el.hidden=false;el.dataset.uxFallback='0';if(el instanceof HTMLImageElement){const src=el.src;el.src='';requestAnimationFrame(()=>el.src=src)}else el.src=el.src}},true)}

// 15) Offline/PWA shell. Same-origin assets are cached network-first.
function registerOffline(){try{const st=JSON.parse(localStorage.getItem(`fukuokaSettings:${user}`)||'{}');if(st.offline===false)return}catch{};if(!('serviceWorker' in navigator)||!/^https?:$/.test(location.protocol))return;navigator.serviceWorker.register('./service-worker.js').catch(()=>{});addEventListener('online',()=>showToast('オンラインに戻りました'));addEventListener('offline',()=>showToast('オフラインです。保存済みページを利用します'))}

function showToast(text){let el=qs('.ux-toast');if(!el){el=document.createElement('div');el.className='ux-toast';document.body.append(el)}el.textContent=text;el.classList.add('show');clearTimeout(el._t);el._t=setTimeout(()=>el.classList.remove('show'),2400)}

addEventListener('DOMContentLoaded',()=>{restoreSharedState();restoreScroll();decorateNav();addSearch();addFilterState();enhanceMapList();showRiskHistory();initGallery();rememberSelection('.cast-select-btn','cast');rememberSelection('.idol-select-btn','idol');addPageTools();addCopyButtons();addCurrentLocationLinks();initTripDayMode();initSectionTracker();initUndo();initLoadFallbacks();registerOffline()});
})();

/* ===== bottom-up UX v3 / reliability + settings ===== */
(()=>{
'use strict';
const cfg=window.FUKUOKA_SITE_CONFIG||{};
const defaults=cfg.settingsDefaults||{navBadges:true,restoreScroll:true,tripAssist:true,offline:true,history:true,loadFallbacks:true,reduceMotion:false};
const COMMON_SETTINGS=['navBadges','restoreScroll','reduceMotion','offline'];
function settingsUser(){
  const params=new URLSearchParams(location.search);
  const pending=params.has('invite')||new URLSearchParams(location.hash.slice(1)).has('invite');
  if(pending&&!window.FukuokaSync?.ready)return '';
  const requested=params.get('user');
  if(['hinako','shieba'].includes(requested))return requested;
  let stored='';try{stored=localStorage.getItem('fukuokaActiveUser')||''}catch(_){}
  return ['hinako','shieba'].includes(stored)?stored:'';
}
function canManageSettings(){return settingsUser()==='hinako'}
const settingsKey=()=>`fukuokaSettings:${settingsUser()||'guest'}`;
const q=(s,r=document)=>r.querySelector(s), qa=(s,r=document)=>[...r.querySelectorAll(s)];
function readJSON(k,fallback){try{return JSON.parse(localStorage.getItem(k)||JSON.stringify(fallback))}catch{return fallback}}
function settings(){return {...defaults,...readJSON(settingsKey(),{})}}
function saveSettings(next){
  if(!settingsUser())return;
  const allowed=Object.fromEntries(Object.entries(next).filter(([key,value])=>typeof value==='boolean'&&(canManageSettings()||COMMON_SETTINGS.includes(key))));
  if(!Object.keys(allowed).length)return;
  next=allowed;
  localStorage.setItem(settingsKey(),JSON.stringify({...settings(),...next}));applySettings();settingAwareGuards();if('offline' in next&&next.offline&&'serviceWorker' in navigator&&/^https?:$/.test(location.protocol))navigator.serviceWorker.register('./service-worker.js').catch(()=>{});}
function applySettings(){const s=settings();document.documentElement.dataset.uxReduceMotion=s.reduceMotion?'true':'false';document.documentElement.dataset.uxRestoreScroll=s.restoreScroll?'true':'false';document.documentElement.dataset.uxTripAssist=s.tripAssist?'true':'false';document.documentElement.dataset.uxNavBadges=s.navBadges?'true':'false';document.documentElement.dataset.uxHistory=s.history?'true':'false';document.documentElement.dataset.uxFallbacks=s.loadFallbacks?'true':'false';}
applySettings();

function modalBase(){let root=q('#uxSystemModal');if(root)return root;root=document.createElement('div');root.id='uxSystemModal';root.className='ux-system-modal';root.setAttribute('aria-hidden','true');root.innerHTML=`<div class="ux-system-backdrop" data-ux-system-close></div><section class="ux-system-sheet" role="dialog" aria-modal="true" aria-labelledby="uxSystemTitle"><header><div><small id="uxSystemKicker">SITE TOOLS</small><h2 id="uxSystemTitle">設定</h2></div><button type="button" class="ux-system-close" data-ux-system-close aria-label="閉じる">×</button></header><div class="ux-system-body" id="uxSystemBody"></div></section>`;document.body.append(root);root.addEventListener('click',e=>{if(e.target.closest('[data-ux-system-close]'))closeModal()});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&root.classList.contains('open'))closeModal();if(e.key==='Tab'&&root.classList.contains('open'))trapFocus(e,root)});return root}
let restoreFocus=null;
function openModal(title,kicker,html){const r=modalBase();restoreFocus=document.activeElement;q('#uxSystemTitle',r).textContent=title;q('#uxSystemKicker',r).textContent=kicker||'SITE TOOLS';q('#uxSystemBody',r).innerHTML=html;r.classList.add('open');r.setAttribute('aria-hidden','false');document.body.classList.add('ux-modal-open');setTimeout(()=>q('button,input,select,[href]',r)?.focus(),20);}
function closeModal(){const r=q('#uxSystemModal');if(!r)return;r.classList.remove('open');r.setAttribute('aria-hidden','true');document.body.classList.remove('ux-modal-open');restoreFocus?.focus?.();}
function trapFocus(e,root){const f=qa('button:not([disabled]),input:not([disabled]),select:not([disabled]),a[href],[tabindex]:not([tabindex="-1"])',root).filter(x=>x.offsetParent!==null);if(!f.length)return;const first=f[0],last=f[f.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function toast(text){if(typeof window.showToast==='function'){window.showToast(text);return}let x=q('.ux-toast');if(!x){x=document.createElement('div');x.className='ux-toast';x.setAttribute('role','status');x.setAttribute('aria-live','polite');document.body.append(x)}x.textContent=text;x.classList.add('show');clearTimeout(x._t);x._t=setTimeout(()=>x.classList.remove('show'),2200)}

function settingRow(id,title,desc,checked){return `<label class="ux-setting-row"><span><b>${esc(title)}</b><small>${esc(desc)}</small></span><input type="checkbox" data-setting="${id}" ${checked?'checked':''}><i aria-hidden="true"></i></label>`}
function openSettings(){
  if(!settingsUser())return;
  const s=settings(),manager=canManageSettings();
  const rows=[
    ['navBadges','確認が必要なページの通知点','持ち物・リスク・予定に小さい点を表示'],
    ['restoreScroll','前回の位置に戻る','再訪時に前回のスクロール位置を復元'],
    ['tripAssist','遠征当日アシスト','9/5〜9/7だけ次の予定と遅れを表示'],
    ['offline','オフライン保存','対応ページを端末へキャッシュ'],
    ['history','操作履歴を保存','確認・コピー・共有などを端末内に記録'],
    ['loadFallbacks','読み込み失敗を案内','画像等が失敗した時に再読み込みを表示'],
    ['reduceMotion','動きを減らす','アニメーション・スクロール演出を抑える'],
    ['freezeProtection','重要操作を保護','9/4以降、削除・リセット系操作を再確認'],
    ['postTripMode','旅行終了後モード','9/8以降は記録閲覧を中心に切り替える'],
    ['errorLogging','診断ログを保存','JS・画像・通信まわりのエラーを端末内に記録']
  ].filter(([id])=>manager||COMMON_SETTINGS.includes(id));
  const managerActions=manager?'<button type="button" data-ux-backup>バックアップ</button><button type="button" data-ux-diagnostic>自己診断</button><button type="button" data-ux-errors>診断ログ</button><button type="button" data-ux-changelog>更新履歴</button><button type="button" data-ux-reset class="danger">データをリセット</button>':'';
  openModal('サイト設定','SETTINGS',`<div class="ux-settings-list">${rows.map(([id,title,desc])=>settingRow(id,title,desc,s[id])).join('')}</div><div class="ux-settings-actions"><button type="button" data-ux-sync ${window.FukuokaSync?.openSync?'':'disabled'}>端末間同期</button>${managerActions}</div><div class="ux-pwa-slot" id="uxPwaSlot"></div>`);
  const body=q('#uxSystemBody');
  qa('[data-setting]',body).forEach(inp=>inp.addEventListener('change',()=>saveSettings({[inp.dataset.setting]:inp.checked})));
  q('[data-ux-sync]',body)?.addEventListener('click',()=>window.FukuokaSync?.openSync());
  q('[data-ux-backup]',body)?.addEventListener('click',openBackup);
  q('[data-ux-diagnostic]',body)?.addEventListener('click',openDiagnostics);
  q('[data-ux-errors]',body)?.addEventListener('click',()=>window.FukuokaUX?.openErrorLog?.());
  q('[data-ux-changelog]',body)?.addEventListener('click',openChangelog);
  q('[data-ux-reset]',body)?.addEventListener('click',openReset);
  renderInstallOption();
}

function relevantStorage(){const data={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&(/^fukuoka/i.test(k)||/^ph-/i.test(k)))data[k]=localStorage.getItem(k)}return data}
function exportBackup(){if(!canManageSettings())return;const payload={format:'fukuoka-producer-handbook-backup',version:4,schema:Number((window.FUKUOKA_SITE_CONFIG||{}).storageSchema||4),createdAt:new Date().toISOString(),user:settingsUser(),origin:location.origin,data:relevantStorage()};const blob=new Blob([JSON.stringify(payload,null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=`fukuoka-handbook-backup-${settingsUser()}-${new Date().toISOString().slice(0,10)}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);toast('バックアップを書き出しました')}
function importBackup(file){if(!canManageSettings())return;const reader=new FileReader();reader.onload=()=>{if(!canManageSettings())return;try{const p=JSON.parse(reader.result);if(p?.format!=='fukuoka-producer-handbook-backup'||!p.data||typeof p.data!=='object')throw new Error('形式が違います');const count=Object.keys(p.data).length;if(!confirm(`${count}件の保存データを読み込みます。現在の同名データは上書きされます。よろしいですか？`))return;Object.entries(p.data).forEach(([k,v])=>localStorage.setItem(k,String(v)));toast('復元しました。再読み込みします');setTimeout(()=>location.reload(),700)}catch(e){alert(`バックアップを読み込めませんでした。\n${e.message}`)}};reader.readAsText(file)}
function openBackup(){if(!canManageSettings())return;openModal('バックアップ / 復元','DATA SAFETY',`<div class="ux-info-card"><b>サーバーは不要です</b><p>保存状態をJSONファイルとして端末へ書き出し、あとで同じファイルを読み込んで復元できます。</p></div><div class="ux-backup-grid"><button type="button" data-export><span>↓</span><b>JSONを書き出す</b><small>現在の保存状態をバックアップ</small></button><label><span>↑</span><b>JSONを読み込む</b><small>バックアップから復元</small><input type="file" accept="application/json,.json" data-import></label></div><p class="ux-system-note">自動的に別端末へ同期する機能だけは、GAS等の保存先が別途必要です。</p>`);q('[data-export]',q('#uxSystemModal'))?.addEventListener('click',exportBackup);q('[data-import]',q('#uxSystemModal'))?.addEventListener('change',e=>{const f=e.target.files?.[0];if(f)importBackup(f)})}

const RESET_GROUPS={
 checklist:{label:'持ち物チェック',match:k=>/^fukuokaPacking/i.test(k)},
 risk:{label:'リスク確認',match:k=>/^fukuokaRisk|^risk/i.test(k)},
 schedule:{label:'予定・観光プラン',match:k=>/^fukuokaSchedule|^fukuokaTourPlan/i.test(k)},
 ux:{label:'表示設定・履歴',match:k=>/^fukuokaUX|^fukuokaSettings|^fukuokaActivity/i.test(k)}
};
function resetGroup(group){if(!canManageSettings())return;const rule=RESET_GROUPS[group];if(!rule)return;const keys=[];for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&rule.match(k))keys.push(k)}if(!confirm(`${rule.label}の保存データ ${keys.length}件を削除します。よろしいですか？`))return;keys.forEach(k=>localStorage.removeItem(k));toast(`${rule.label}をリセットしました`);setTimeout(()=>location.reload(),600)}
function openReset(){if(!canManageSettings())return;openModal('データをリセット','SAFE RESET',`<div class="ux-info-card warning"><b>必要な範囲だけ削除できます</b><p>先にバックアップを書き出しておくと安全です。</p></div><div class="ux-reset-list">${Object.entries(RESET_GROUPS).map(([id,x])=>`<button type="button" data-reset-group="${id}"><b>${x.label}</b><span>この項目だけ削除</span></button>`).join('')}<button type="button" data-reset-all class="danger"><b>すべての遠征データ</b><span>設定・履歴を含めて削除</span></button></div>`);qa('[data-reset-group]',q('#uxSystemModal')).forEach(b=>b.onclick=()=>resetGroup(b.dataset.resetGroup));q('[data-reset-all]',q('#uxSystemModal')).onclick=()=>{if(!canManageSettings())return;if(!confirm('福岡遠征に関する保存データをすべて削除します。バックアップ済みですか？'))return;const keys=[];for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&/^fukuoka/i.test(k))keys.push(k)}keys.forEach(k=>localStorage.removeItem(k));toast('遠征データをリセットしました');setTimeout(()=>location.reload(),600)}}

function diagnosticReport(){const issues=[];const dup=[...new Set(qa('[id]').map(x=>x.id).filter((id,i,a)=>a.indexOf(id)!==i))];dup.forEach(id=>issues.push({level:'high',title:`重複ID: #${id}`,detail:'同じidが複数あります'}));qa('img').filter(x=>x.complete&&x.naturalWidth===0).forEach(x=>issues.push({level:'high',title:'画像の読み込み失敗',detail:x.currentSrc||x.src||x.alt||'画像'}));qa('a[href]').forEach(a=>{const h=a.getAttribute('href');if(!h||h==='#'||/^javascript:/i.test(h))issues.push({level:'mid',title:'リンク先が未設定',detail:(a.textContent||h||'').trim().slice(0,80)})});qa('body *').forEach(el=>{const r=el.getBoundingClientRect();if(r.width>0&&(r.right>document.documentElement.clientWidth+4||r.left<-4)&&getComputedStyle(el).position!=='fixed')issues.push({level:'mid',title:'横にはみ出している要素',detail:`${el.tagName.toLowerCase()}${el.id?'#'+el.id:''}${el.classList.length?'.'+[...el.classList].slice(0,2).join('.'):''}`})});if(!('serviceWorker'in navigator))issues.push({level:'low',title:'Service Worker非対応',detail:'このブラウザではPWAオフライン機能を使えません'});return issues.slice(0,60)}
function openDiagnostics(){if(!canManageSettings())return;const issues=diagnosticReport();openModal('ページ自己診断','DIAGNOSTICS',`<div class="ux-diagnostic-summary" data-tone="${issues.some(x=>x.level==='high')?'bad':issues.length?'warn':'good'}"><b>${issues.length?`${issues.length}件を確認`:'問題は見つかりませんでした'}</b><span>画面幅 ${innerWidth}px / ${breakpointLabel()}</span></div>${issues.length?`<div class="ux-diagnostic-list">${issues.map(x=>`<article data-level="${x.level}"><i></i><div><b>${esc(x.title)}</b><p>${esc(x.detail)}</p></div></article>`).join('')}</div>`:'<div class="ux-info-card"><b>現在のDOMでは大きな問題なし</b><p>外部リンク先の404まではブラウザ制約上ここでは自動判定しません。</p></div>'}<div class="ux-settings-actions"><button type="button" data-debug-now>${debugEnabled()?'デバッグ表示をOFF':'デバッグ表示をON'}</button></div>`);q('[data-debug-now]',q('#uxSystemModal')).onclick=()=>{setDebug(!debugEnabled());closeModal()}}
function breakpointLabel(){const w=innerWidth;return w<=420?'XS ≤420':w<=620?'SM ≤620':w<=900?'MD ≤900':w<=1200?'LG ≤1200':'XL >1200'}
function debugEnabled(){return canManageSettings()&&(new URLSearchParams(location.search).get('debug')==='1'||sessionStorage.getItem('fukuokaDebug')==='1')}
function setDebug(v){if(!canManageSettings())return;sessionStorage.setItem('fukuokaDebug',v?'1':'0');renderDebug()}
function renderDebug(){q('#uxDebugPanel')?.remove();qa('.ux-debug-overflow').forEach(x=>x.classList.remove('ux-debug-overflow'));if(!debugEnabled())return;const panel=document.createElement('aside');panel.id='uxDebugPanel';panel.className='ux-debug-panel';panel.innerHTML=`<b>DEBUG</b><span id="uxDebugSize"></span><span id="uxDebugOverflow"></span><button type="button">×</button>`;document.body.append(panel);q('button',panel).onclick=()=>setDebug(false);const sync=()=>{const overflow=qa('body *').filter(el=>{const r=el.getBoundingClientRect();return r.width>0&&(r.right>document.documentElement.clientWidth+4||r.left<-4)&&getComputedStyle(el).position!=='fixed'});overflow.slice(0,20).forEach(x=>x.classList.add('ux-debug-overflow'));q('#uxDebugSize').textContent=`${innerWidth}×${innerHeight} / ${breakpointLabel()}`;q('#uxDebugOverflow').textContent=`横はみ出し ${overflow.length}件`};sync();addEventListener('resize',sync,{passive:true})}

function openChangelog(){if(!canManageSettings())return;const logs=cfg.changelog||[];openModal('更新履歴','CHANGELOG',`<div class="ux-changelog">${logs.map(x=>`<article><time>${esc(x.date)}</time><b>${esc(x.version)}</b><p>${esc(x.text)}</p></article>`).join('')||'<p>履歴はありません。</p>'}</div><p class="ux-system-note">現在のビルド: ${esc(cfg.build||'unknown')}</p>`)}

let installPrompt=null;window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;renderInstallOption()});
function renderInstallOption(){const slot=q('#uxPwaSlot');if(!slot)return;const standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;if(standalone){slot.innerHTML='<div class="ux-info-card compact"><b>ホーム画面版で起動中</b><p>オフライン保存とstandalone表示が有効です。</p></div>';return}if(installPrompt){slot.innerHTML='<button type="button" class="ux-install-btn">ホーム画面に追加</button>';q('button',slot).onclick=async()=>{installPrompt.prompt();await installPrompt.userChoice;installPrompt=null;renderInstallOption()};return}if(/iphone|ipad|ipod/i.test(navigator.userAgent)){slot.innerHTML='<div class="ux-info-card compact"><b>iPhoneでホーム画面に追加</b><p>Safariの共有ボタン →「ホーム画面に追加」でアプリのように使えます。</p></div>'}else slot.innerHTML=''}

function injectSettingsEntry(){if(!settingsUser()){q('.ux-nav-settings-group')?.remove();q('.ux-settings-fab')?.remove();return}if(q('[data-ux-settings-nav]'))return;const drawer=q('.ph-nav-body');if(drawer){const group=document.createElement('section');group.className='ph-nav-group ux-nav-settings-group';group.innerHTML=`<div class="ph-nav-group-label">SYSTEM</div><button class="ph-nav-item ux-nav-settings" type="button" data-ux-settings-nav><span class="ph-nav-icon">⚙</span><span class="ph-nav-copy"><b>設定</b><em>表示設定・端末間同期</em></span><span class="ph-nav-arrow">›</span></button>`;drawer.append(group);q('[data-ux-settings-nav]',group).onclick=openSettings;return}let btn=q('.ux-settings-fab');if(!btn){btn=document.createElement('button');btn.className='ux-settings-fab';btn.type='button';btn.dataset.uxSettingsNav='';btn.textContent='⚙';btn.setAttribute('aria-label','サイト設定');document.body.append(btn);btn.onclick=openSettings}}


function a11yPass(){q('.ux-skip-link')?.remove();const main=q('main');if(main&&!main.id)main.id='uxMainContent';qa('img:not([alt])').forEach(x=>x.alt='');qa('button:not([aria-label])').forEach(b=>{if(!b.textContent.trim()&&b.title)b.setAttribute('aria-label',b.title)});const toastEl=q('.ux-toast');if(toastEl){toastEl.setAttribute('role','status');toastEl.setAttribute('aria-live','polite')}}
function performancePass(){qa('img').forEach((img,i)=>{if(i>1&&!img.closest('.story-hero,.hero,.main-visual,.home-hero'))img.loading='lazy';img.decoding='async'});qa('iframe').forEach(f=>{f.loading='lazy';if(!f.title)f.title='埋め込みコンテンツ'});qa('.timeline-stage,.movie-archive-card,.relation-record,.spot-item,.packing-section').forEach(x=>x.classList.add('ux-content-auto'))}
function settingAwareGuards(){const s=settings();if(!s.restoreScroll)sessionStorage.removeItem(`fukuokaUX:${settingsUser()}:${(location.pathname.split('/').pop()||'index.html').toLowerCase()}:scroll`);if(!s.navBadges)qa('.ux-nav-dot').forEach(x=>x.remove());if(!s.tripAssist){q('.ux-trip-bar')?.remove();document.body.classList.remove('ux-trip-day')}if(!s.history)localStorage.removeItem(`fukuokaActivity:${settingsUser()}`);if(!s.offline&&'serviceWorker'in navigator)navigator.serviceWorker.getRegistrations().then(rs=>rs.forEach(r=>r.unregister())).catch(()=>{})}

let uxScrollLockDepth=0, uxLockedScrollY=0, uxPrevBodyStyles=null, uxPrevHtmlStyles=null, uxMobileOverflowLock=false;
function useMobileOverflowLock(){return matchMedia('(max-width: 820px)').matches||matchMedia('(pointer: coarse)').matches}
function lockPageScroll(){
  if(uxScrollLockDepth===0){
    uxLockedScrollY=window.scrollY||window.pageYOffset||0;
    uxPrevBodyStyles={position:document.body.style.position||'',top:document.body.style.top||'',left:document.body.style.left||'',right:document.body.style.right||'',width:document.body.style.width||'',overflow:document.body.style.overflow||'',overscrollBehavior:document.body.style.overscrollBehavior||'',touchAction:document.body.style.touchAction||''};
    uxPrevHtmlStyles={overflow:document.documentElement.style.overflow||'',overscrollBehavior:document.documentElement.style.overscrollBehavior||''};
    uxMobileOverflowLock=useMobileOverflowLock();
    if(uxMobileOverflowLock){
      // iOS/mobile: never change body positioning. Keeping the document in its
      // original scroll coordinate avoids the visible top-of-page flash when
      // an image lightbox closes.
      document.documentElement.style.overflow='hidden';
      document.documentElement.style.overscrollBehavior='none';
      document.body.style.overflow='hidden';
      document.body.style.overscrollBehavior='none';
    }else{
      document.body.style.position='fixed';
      document.body.style.top=`-${uxLockedScrollY}px`;
      document.body.style.left='0';
      document.body.style.right='0';
      document.body.style.width='100%';
      document.body.style.overflow='hidden';
      document.documentElement.style.overflow='hidden';
    }
  }
  uxScrollLockDepth++;
}
function unlockPageScroll(){
  uxScrollLockDepth=Math.max(0,uxScrollLockDepth-1);
  if(uxScrollLockDepth!==0)return;
  const st=uxPrevBodyStyles||{}, hs=uxPrevHtmlStyles||{};
  if(uxMobileOverflowLock){
    // No scroll restoration is necessary here: the page never left its
    // original coordinate while the modal was open.
    document.body.style.overflow=st.overflow||'';
    document.body.style.overscrollBehavior=st.overscrollBehavior||'';
    document.body.style.touchAction=st.touchAction||'';
    document.documentElement.style.overflow=hs.overflow||'';
    document.documentElement.style.overscrollBehavior=hs.overscrollBehavior||'';
  }else{
    document.body.style.position=st.position||'';
    document.body.style.top=st.top||'';
    document.body.style.left=st.left||'';
    document.body.style.right=st.right||'';
    document.body.style.width=st.width||'';
    document.body.style.overflow=st.overflow||'';
    document.body.style.overscrollBehavior=st.overscrollBehavior||'';
    document.body.style.touchAction=st.touchAction||'';
    document.documentElement.style.overflow=hs.overflow||'';
    document.documentElement.style.overscrollBehavior=hs.overscrollBehavior||'';
    window.scrollTo(0,uxLockedScrollY);
  }
  uxPrevBodyStyles=null;uxPrevHtmlStyles=null;uxLockedScrollY=0;uxMobileOverflowLock=false;
}

window.FukuokaUX={settingsUser,canManageSettings,openModal,closeModal,openSettings,openBackup,openDiagnostics,openChangelog,exportBackup,settings,saveSettings,lockPageScroll,unlockPageScroll};
window.addEventListener('DOMContentLoaded',()=>{applySettings();injectSettingsEntry();a11yPass();performancePass();settingAwareGuards();renderDebug();setTimeout(injectSettingsEntry,500)});
function refreshSettingsIdentity(){
  applySettings();injectSettingsEntry();renderDebug();
  const modal=q('#uxSystemModal');
  if(!modal?.classList.contains('open'))return;
  const kind=q('#uxSystemKicker',modal)?.textContent;
  if(!settingsUser()){closeModal();return}
  if(kind==='SETTINGS')openSettings();
  else if(kind==='SYNC')window.FukuokaSync?.openSync();
  else if(!canManageSettings()&&['DATA SAFETY','SAFE RESET','DIAGNOSTICS','ERROR LOG','CHANGELOG'].includes(kind))closeModal();
}
document.addEventListener('fukuoka:identity-ready',refreshSettingsIdentity);
addEventListener('storage',event=>{if(event.key==='fukuokaActiveUser'||event.key===null)refreshSettingsIdentity()});
})();


/* ===== bottom-up UX v4 / resilience + lifecycle ===== */
(()=>{
'use strict';
const q=(s,r=document)=>r.querySelector(s), qa=(s,r=document)=>[...r.querySelectorAll(s)];
const cfg=window.FUKUOKA_SITE_CONFIG||{};
const uid=new URLSearchParams(location.search).get('user')||localStorage.getItem('fukuokaActiveUser')||'hinako';
const SCHEMA=Number(cfg.storageSchema||5), META_KEY=`fukuokaDataMeta:${uid}`, ERR_KEY=`fukuokaErrors:${uid}`, SYNC_KEY=`fukuokaSyncMeta:${uid}`;
const today=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Tokyo',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem(k)||'')||d}catch{return d}};
const currentSettings=()=>({...cfg.settingsDefaults,...read(`fukuokaSettings:${uid}`,{})});
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

function migrateData(){
  const meta=read(META_KEY,{schema:1,migrations:[]}); let version=Number(meta.schema||1), changed=false;
  if(version<2){
    ['hinako','shieba'].forEach(u=>{const k=`fukuokaPackingState:${u}`,v=read(k,null);if(v&&v.checked&&!v.checkedAt){v.checkedAt={};localStorage.setItem(k,JSON.stringify(v));}});
    meta.migrations.push({to:2,at:new Date().toISOString(),note:'持ち物確認日時領域を追加'});version=2;changed=true;
  }
  if(version<3){
    ['hinako','shieba'].forEach(u=>{const k=`fukuokaActivity:${u}`,v=read(k,[]);if(!Array.isArray(v))localStorage.setItem(k,'[]')});
    meta.migrations.push({to:3,at:new Date().toISOString(),note:'操作履歴形式を正規化'});version=3;changed=true;
  }
  if(version<4){
    const sync=read(SYNC_KEY,{keys:{}}); if(!sync.keys)sync.keys={}; sync.schema=4; localStorage.setItem(SYNC_KEY,JSON.stringify(sync));
    meta.migrations.push({to:4,at:new Date().toISOString(),note:'同期競合用メタデータを追加'});version=4;changed=true;
  }
  if(version<5){
    const legacy=localStorage.getItem('fukuokaTourPlanState');
    const next=`fukuokaTourPlanState:${uid}`;
    if(legacy!=null&&!localStorage.getItem(next))localStorage.setItem(next,legacy);
    meta.migrations.push({to:5,at:new Date().toISOString(),note:'観光プラン保存をユーザー別に分離'});version=5;changed=true;
  }
  meta.schema=Math.max(version,SCHEMA);meta.updatedAt=new Date().toISOString();if(changed||!localStorage.getItem(META_KEY))localStorage.setItem(META_KEY,JSON.stringify(meta));
}

function recordError(kind,message,detail=''){
  if(currentSettings().errorLogging===false)return;
  const arr=read(ERR_KEY,[]);arr.unshift({at:new Date().toISOString(),kind,message:String(message||'不明なエラー').slice(0,500),detail:String(detail||'').slice(0,1000),page:location.pathname.split('/').pop()||'index.html'});localStorage.setItem(ERR_KEY,JSON.stringify(arr.slice(0,100)));
}
function initErrorLog(){
  addEventListener('error',e=>{const t=e.target;if(t&&t!==window&&(t.src||t.href)){recordError('resource','外部リソースの読み込み失敗',t.src||t.href);return}recordError('javascript',e.message,`${e.filename||''}:${e.lineno||''}:${e.colno||''}`)},true);
  addEventListener('unhandledrejection',e=>recordError('promise',e.reason?.message||String(e.reason||'Unhandled promise rejection'),e.reason?.stack||''));
}
function openErrorLog(){
  if(!window.FukuokaUX?.canManageSettings?.())return;
  const arr=read(ERR_KEY,[]);const modal=window.FukuokaUX;if(!modal?.openSettings)return;
  // Reuse the settings dialog, then replace its content.
  window.FukuokaUX.openSettings();
  const root=q('#uxSystemModal');
  q('#uxSystemTitle',root).textContent='診断ログ';q('#uxSystemKicker',root).textContent='ERROR LOG';
  q('#uxSystemBody',root).innerHTML=`<div class="ux-diagnostic-summary" data-tone="${arr.length?'warn':'good'}"><b>${arr.length?`${arr.length}件のログ`:'エラー記録はありません'}</b><span>最大100件 / 端末内のみ</span></div>${arr.length?`<div class="ux-error-list">${arr.map(x=>`<article><time>${esc(new Date(x.at).toLocaleString('ja-JP'))}</time><b>${esc(x.kind)} / ${esc(x.message)}</b><p>${esc(x.detail||x.page)}</p></article>`).join('')}</div>`:'<div class="ux-info-card"><b>現在はクリーンです</b><p>JS例外・Promise失敗・画像/スクリプト等の読み込み失敗が起きた時だけここに残ります。</p></div>'}<div class="ux-settings-actions"><button type="button" data-ux-error-clear class="danger">ログを消去</button></div>`;
  q('[data-ux-error-clear]',root)?.addEventListener('click',()=>{if(confirm('診断ログをすべて消去しますか？')){localStorage.removeItem(ERR_KEY);openErrorLog()}});
}

function initSyncMeta(){
  const proto=Storage.prototype, original=proto.setItem;if(original.__fukuokaTracked)return;
  function trackedSetItem(k,v){const result=original.call(this,k,v);try{if(this===localStorage&&/^fukuoka/i.test(k)&&k!==SYNC_KEY&&!window.__fukuokaSyncMetaWriting){window.__fukuokaSyncMetaWriting=true;const m=read(SYNC_KEY,{schema:SCHEMA,keys:{}});m.keys=m.keys||{};m.keys[k]={updatedAt:new Date().toISOString(),device:deviceId()};original.call(localStorage,SYNC_KEY,JSON.stringify(m));window.__fukuokaSyncMetaWriting=false}}catch{window.__fukuokaSyncMetaWriting=false}return result}
  trackedSetItem.__fukuokaTracked=true;trackedSetItem.__original=original;proto.setItem=trackedSetItem;
}
function deviceId(){let id=localStorage.getItem('fukuokaDeviceId');if(!id){id=`dev-${Date.now().toString(36)}-${Math.random().toString(36).slice(2,8)}`;localStorage.setItem('fukuokaDeviceId',id)}return id}
function syncSnapshot(){const meta=read(SYNC_KEY,{keys:{}}),data={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&/^fukuoka/i.test(k)&&k!==SYNC_KEY)data[k]={value:localStorage.getItem(k),updatedAt:meta.keys?.[k]?.updatedAt||new Date(0).toISOString()}}return {format:'fukuoka-sync-v1',schema:SCHEMA,user:uid,device:deviceId(),generatedAt:new Date().toISOString(),data}}
function mergeSyncSnapshot(remote,{apply=true}={}){if(!remote?.data)return {changed:0,conflicts:0};const local=syncSnapshot(),merged={},conflicts=[];const keys=new Set([...Object.keys(local.data),...Object.keys(remote.data)]);for(const k of keys){const l=local.data[k],r=remote.data[k];if(!l){merged[k]=r;continue}if(!r){merged[k]=l;continue}const lt=Date.parse(l.updatedAt||0)||0,rt=Date.parse(r.updatedAt||0)||0;if(l.value===r.value){merged[k]=lt>=rt?l:r;continue}if(rt>lt){merged[k]=r}else if(lt>rt){merged[k]=l}else{merged[k]=l;conflicts.push(k)}}if(apply){Object.entries(merged).forEach(([k,x])=>localStorage.setItem(k,x.value));}return {changed:Object.keys(merged).length,conflicts:conflicts.length,conflictKeys:conflicts,snapshot:{...local,data:merged,generatedAt:new Date().toISOString()}}}

function freezeActive(){return currentSettings().freezeProtection!==false&&today()>=(cfg.freezeFrom||'2026-09-04')}
function initFreezeProtection(){if(!freezeActive())return;document.documentElement.dataset.uxFreeze='true';document.addEventListener('click',e=>{const b=e.target.closest?.('button,a');if(!b||b.dataset.uxFreezeBypass==='1')return;const txt=(b.textContent||b.getAttribute('aria-label')||'').replace(/\s+/g,' ').trim();const risky=/削除|リセット|全消去|取り消し|解除/.test(txt);const scope=b.closest?.('.tour-plan,.all-packing,.all-panel,.risk-card,.ux-reset-list')||/schedule|checklist|risk/.test(location.pathname);if(!risky||!scope)return;e.preventDefault();e.stopImmediatePropagation();if(confirm(`出発直前の保護モードです。「${txt.slice(0,30)}」を実行しますか？`)){b.dataset.uxFreezeBypass='1';queueMicrotask(()=>{b.click();delete b.dataset.uxFreezeBypass})}},true)}

function initPostTrip(){if(currentSettings().postTripMode===false||today()<(cfg.postTripFrom||'2026-09-08'))return;document.body.classList.add('ux-post-trip');q('.ux-trip-bar')?.remove();qa('.ux-nav-dot').forEach(x=>x.remove());return;/* Removed the post-trip banner; relation access is in the trip menu. */const box=document.createElement('aside');box.className='ux-posttrip-banner';box.innerHTML='<div><small>FUKUOKA TRIP / ARCHIVE</small><b>遠征は終了しました</b><span>記録を振り返るモードです。</span></div><nav><a href="feature-ainoshima.html">旅の記録</a><a href="cast-relations.html">関係性</a><a href="cast.html">CAST</a></nav>';box.querySelectorAll('a').forEach(a=>{const u=new URL(a.getAttribute('href'),location.href);u.searchParams.set('user',uid);a.href=u.href});document.body.prepend(box)}

window.openErrorLog=openErrorLog;
window.FukuokaUX=Object.assign(window.FukuokaUX||{},{openErrorLog,syncSnapshot,mergeSyncSnapshot,migrateData,recordError});
migrateData();initErrorLog();initSyncMeta();
addEventListener('DOMContentLoaded',()=>{initFreezeProtection();initPostTrip()});
})();
