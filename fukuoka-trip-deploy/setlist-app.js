/* BUILD: v5.50-fukuoka-member-filter-20260829 */
(()=>{'use strict';
const SRC=window.SETLIST_SOURCE||{members:[],songs:[]};
const LIVE_H=window.LIVE_HISTORY||{members:[],events:[]};
const META_SONGS=window.ARCHIVE_SONG_META?.songs||[];
const LIVE_MEMBERS=[...new Set([...(LIVE_H.members||[]).map(x=>x.idol),...Object.keys(window.IDOL_ICON_DATA||{}),...META_SONGS.filter(x=>x.category==='ソロ').map(x=>String(x.singer||'').trim()).filter(x=>/^氷渡香名江$/.test(x))])];
const MEMBERS=[...new Set([...(SRC.members||[]),...LIVE_MEMBERS,...META_SONGS.flatMap(x=>LIVE_MEMBERS.filter(m=>String(x.singer||'').includes(m)) )])];
const S=[...(SRC.songs||[])];
const sourceTitles=new Set(S.map(x=>x.title.normalize('NFKC').trim()));
META_SONGS.forEach((x,n)=>{const key=String(x.title||'').normalize('NFKC').trim();if(!key||sourceTitles.has(key))return;sourceTitles.add(key);
 const suggested=LIVE_MEMBERS.filter(m=>String(x.singer||'').includes(m));
 const isExercise=x.title==='初星体操第一';
 S.push({id:'archive:'+n,title:x.title,category:isExercise?'運動会':(x.category||'その他'),suggested,slotCount:isExercise?1:Math.max(1,suggested.length),allMembers:/全員/.test(x.singer||''),image:x.image||'',lyrics:x.lyrics||'',compose:x.compose||'',arrange:x.arrange||'',streamUrl:x.streamUrl||'',videoUrl:x.videoUrl||''});
});
const REGISTRY=window.LIVE_EVENT_REGISTRY;
if(!REGISTRY?.validate?.().ok)throw new Error('Concert registry unavailable or invalid');
const EVENTS=REGISTRY.events.map(e=>({...e,title:'学園アイドルマスター '+e.series+(e.day?' '+e.day:''),venue:e.venue||'会場未登録'}));
const ACTIVE_EVENTS=[...EVENTS].sort((a,b)=>a.date.localeCompare(b.date));
const selectedEventId=()=>REGISTRY.resolveId(new URLSearchParams(location.search).get('event')||localStorage.getItem('setlist:selectedEvent')||EVENTS.find(e=>REGISTRY.dateStatus(e)!=='held')?.id||EVENTS.at(-1)?.id);
let activeEvent=ACTIVE_EVENTS.find(e=>e.id===selectedEventId())||ACTIVE_EVENTS.find(e=>REGISTRY.dateStatus(e)!=='held')||ACTIVE_EVENTS.at(-1);
let FIXED_META={title:activeEvent.title,date:activeEvent.date.replaceAll('-','.'),venue:activeEvent.venue};
const ICON_DATA=window.IDOL_ICON_DATA||{};
const MEMBER_IMAGES={
 '花海咲季':ICON_DATA['花海咲季']?.url||'https://shop.asobistore.jp/simages/feature/gkmas_livetourshirube_fukuoka/img/idol/btn_saki.jpg',
 '月村手毬':ICON_DATA['月村手毬']?.url||'https://shop.asobistore.jp/simages/feature/gkmas_livetourshirube_fukuoka/img/idol/btn_temari.jpg',
 '藤田ことね':ICON_DATA['藤田ことね']?.url||'https://shop.asobistore.jp/simages/feature/gkmas_livetourshirube_fukuoka/img/idol/btn_kotone.jpg',
 '篠澤広':ICON_DATA['篠澤広']?.url||'https://shop.asobistore.jp/simages/feature/gkmas_livetourshirube_fukuoka/img/idol/btn_hiro.jpg',
 '雨夜燕':ICON_DATA['雨夜燕']?.url||'https://shop.asobistore.jp/simages/feature/gkmas_livetourshirube_fukuoka/img/idol/btn_tsubame.jpg'
};
const MEMBER_EXPORT_IMAGES={
 '花海咲季':'https://gakuen.idolmaster-official.jp/assets/img/footer/chara/saki/chara.png',
 '月村手毬':'https://gakuen.idolmaster-official.jp/assets/img/footer/chara/temari/chara.png',
 '藤田ことね':'https://gakuen.idolmaster-official.jp/assets/img/footer/chara/kotone/chara.png',
 '篠澤広':'https://gakuen.idolmaster-official.jp/assets/img/footer/chara/hiro/chara.png',
 '雨夜燕':'https://gakuen.idolmaster-official.jp/assets/img/footer/chara/tsubame/chara.png'
};
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const user=()=>{const p=new URLSearchParams(location.search).get('user');return ['hinako','shieba'].includes(p)?p:(localStorage.getItem('fukuokaActiveUser')||'hinako')};
const KEY=()=>`setlistStudio:v3:${user()}:${activeEvent.id}`;
const legacyKeys=()=>{
 const ids=Object.entries(REGISTRY.aliases).filter(([,canonical])=>canonical===activeEvent.id).map(([old])=>old);
 const keys=[`setlistStudio:v2:${user()}:${activeEvent.id}`,...ids.map(id=>`setlistStudio:v2:${user()}:${id}`)];
 if(activeEvent.id==='shirube_fukuoka_day2_2026_09_06')keys.unshift(`fukuokaSetlistStudio:${user()}`);
 return keys;
};
const esc=(v='')=>String(v).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const clean=v=>String(v||'').trim();
const uid=p=>`${p}_${Date.now()}_${Math.random().toString(36).slice(2,7)}`;

function normalizeImageUrl(src=''){return String(src||'').trim()}
function proxyImageUrl(src,w=900,h=900){const u=normalizeImageUrl(src);if(!/^https?:\/\//i.test(u))return u;return `https://wsrv.nl/?url=${encodeURIComponent(u)}&w=${Math.max(1,Math.round(w))}&h=${Math.max(1,Math.round(h))}&fit=cover&a=attention&output=png`}
function artFallback(alt=''){const label=[...clean(alt)].slice(0,2).join('')||'♪';return `<span class="sl-art-fallback" aria-hidden="true"><i>♪</i><b>${esc(label)}</b></span>`}
function imageTag(src,alt=''){const u=clean(src),fb=artFallback(alt),loader='<span class="sl-art-loader" aria-hidden="true"><i></i></span>';if(!u)return fb;const proxy=proxyImageUrl(u,900,900);return `${fb}${loader}<img src="${esc(u)}" data-proxy="${esc(proxy)}" alt="${esc(alt)}" loading="lazy" onload="var p=this.parentElement;if(p){p.classList.add('is-loaded');var l=p.querySelector('.sl-art-loader');if(l)l.remove();}" onerror="if(!this.dataset.slProxyTried&&this.dataset.proxy&&this.src!==this.dataset.proxy){this.dataset.slProxyTried='1';this.referrerPolicy='no-referrer';this.src=this.dataset.proxy;return;}this.onerror=null;var p=this.parentElement;if(p){p.classList.add('is-fallback');var l=p.querySelector('.sl-art-loader');if(l)l.remove();}this.remove();">`}
function memberImageTag(name,alt='',size=320){
 const src=MEMBER_IMAGES[name]||'';
 const proxy=proxyImageUrl(src,size,size);
 const color=ICON_DATA[name]?.color||'#58769a';
 const short=Array.from(name).slice(0,1).join('');
 const fallback='<span class="sl-member-avatar-fallback" style="--avatar-color:'+esc(color)+'" aria-hidden="true">'+esc(short)+'</span>';
 if(!src)return fallback;
 // The text avatar is always present underneath; if the remote image fails it stays visible.
 return '<span class="sl-member-avatar">'+fallback+'<img src="'+esc(src)+'" data-proxy="'+esc(proxy)+'" alt="" loading="lazy" onerror="if(!this.dataset.slProxyTried&&this.dataset.proxy){this.dataset.slProxyTried=\'1\';this.src=this.dataset.proxy;return;}this.remove()"></span>';
}
function memberShort(name=''){return MEMBER_SHORT[name]||name}
function posterSpec(fmt){return fmt==='a4'?{w:2480,h:3508,pad:120,label:'A4縦'}:{w:2160,h:4500,pad:110,label:'スマホ縦'}}
function formatStageTitle(){const t=$('#slStageTitle');if(t)t.innerHTML=FIXED_TITLE_HTML()}
const song=id=>{const fromSource=S.find(x=>x.id===id);if(fromSource)return fromSource;const custom=(state?.items||[]).find(item=>item.type==='song'&&item.songId===id&&item.customSong);if(custom)return {id:custom.songId,title:custom.title,category:custom.category||'その他',slotCount:custom.requiredVocals||1,suggested:uniqueVocals(custom.vocals),image:'',customSong:true};return null;};
const HIST_CAST_TO_IDOL=new Map((LIVE_H.members||[]).map(m=>[m.cast,m.idol]));
function histNorm(s=''){let v=String(s||'').normalize('NFKC').replace(/[?？]/g,'').replace(/\s*\(新曲\)\s*/g,' ').replace(/\s*\(short ver\.\)\s*/gi,' ').replace(/\s+(?:学園|765AS|ミリオン|シャニ|シンデレラ|SideM|IM@S|その他|塊魂|961プロ|ヴイアラ)$/,'').replace(/\s+/g,' ').trim();if(v.startsWith('ミラクルナナウ'))return 'ミラクルナナウ';return v.toLocaleLowerCase('en-US')}
function histForTitle(title){const key=histNorm(title),hits=[];for(const ev of LIVE_H.events||[]){for(const row of ev.setlist||[]){if(histNorm(row.title)===key)hits.push({event:ev,row})}}return hits.sort((a,b)=>Date.parse(b.event.date)-Date.parse(a.event.date))}
function histMemberNames(row,ev){const text=String(row.performers||'').replace(/[（(](?:バックダンス|友情出演)[^）)]*[）)]/g,'');if(text.includes('全員')||text.trim()==='学園アイドルマスター'){const eventCasts=ev?.participants||[];return eventCasts.map(c=>HIST_CAST_TO_IDOL.get(c)).filter(x=>MEMBERS.includes(x))}return (LIVE_H.members||[]).filter(m=>text.includes(m.cast)||text.includes(m.idol)).map(m=>m.idol).filter(x=>MEMBERS.includes(x))}
function historyMini(title){const h=histForTitle(title);if(!h.length)return '';return `<div class="sl-history-mini"><b>${h.length}回披露</b><span>最終 ${h[0].event.date.replaceAll('-','.')}</span></div>`}
function histPerformerDisplay(row,ev){const raw=String(row.performers||'').trim(),ms=histMemberNames(row,ev);if(raw.includes('全員')||raw==='学園アイドルマスター')return ms.length?ms.join('・'):raw;return raw}
function historyPanel(title){const h=histForTitle(title);if(!h.length)return '<div class="sl-history-empty">登録公演での披露履歴はありません。</div>';const years=new Map();h.forEach(x=>{const y=x.event.date.slice(0,4);if(!years.has(y))years.set(y,[]);years.get(y).push(x)});const groups=[...years.entries()].sort((a,b)=>Number(b[0])-Number(a[0])).map(([year,items])=>`<section class="sl-history-year"><header><b>${year}</b><span>${items.length}回</span></header><div>${items.map(x=>{const ms=histMemberNames(x.row,x.event),pos=x.row.positionLabel||`#${String(x.row.order).padStart(2,'0')}`;return `<div class="sl-history-row"><div class="sl-history-date"><b>${x.event.date.slice(5).replace('-','.')}</b><small>${x.event.day}</small></div><div class="sl-history-copy"><b>${esc(x.event.series)}</b><span>${esc(histPerformerDisplay(x.row,x.event))}</span>${ms.length?`<div>${ms.map(memberBadge).join('')}</div>`:''}</div><em class="${x.row.encore?'encore':''}">${esc(pos)}</em></div>`}).join('')}</div></section>`).join('');return `<div class="sl-history-summary"><div><b>${h.length}</b><span>回披露</span></div><p>最終披露 <strong>${h[0].event.date.replaceAll('-','.')}</strong><small>現在登録されている過去公演内の集計です。</small></p></div><div class="sl-history-list">${groups}</div><a class="sl-history-archive-link" href="live-archive.html?user=${encodeURIComponent(user())}">過去公演アーカイブを開く →</a>`}

const MEMBER_COLORS=Object.fromEntries(MEMBERS.map(m=>[m,ICON_DATA[m]?.color||(LIVE_H.members||[]).find(x=>x.idol===m)?.color||'#8aa0bf']));
const MEMBER_SHORT=Object.fromEntries(MEMBERS.map(m=>[m,m.replace(/^花海/,'').replace(/^月村/,'').replace(/^藤田/,'').replace(/^篠澤/,'')]));
const FIXED_TITLE_HTML=()=>'<span class="sl-title-lock">学園アイドルマスター</span> '+esc(FIXED_META.title.replace(/^学園アイドルマスター\s*/,''));
const fresh=()=>({schemaVersion:531,meta:{...FIXED_META,author:user()==='shieba'?'しえば':'ひなこ',memo:''},items:[],saved:[]});
function uniqueVocals(arr){return [...new Set((arr||[]).filter(x=>MEMBERS.includes(x)))]}
function normalizeItems(items=[],migrate=false){return items.map(i=>{if(i.type!=='song')return {...i,title:i.type==='mc'?'MC':i.type==='encore'?'ENCORE':'MEMO',cue:'',members:uniqueVocals(i.members||i.participants||[])};const x=song(i.songId);if(!x)return i;const need=Math.max(1,x.slotCount||1);let vocals=uniqueVocals(i.vocals);if(migrate&&!Array.isArray(i.vocals))vocals=uniqueVocals(x.suggested);return {...i,title:x.title,category:x.category,requiredVocals:need,vocals};})}
function normalizeState(raw){const b=fresh(),r=raw&&typeof raw==='object'?raw:{};const migrate=Number(r.schemaVersion||0)<531;return {...b,...r,schemaVersion:531,meta:{...b.meta,...r.meta,...FIXED_META},items:normalizeItems(r.items,migrate),saved:Array.isArray(r.saved)?r.saved:[]}}
function load(){
 const existing=localStorage.getItem(KEY());
 if(existing!==null){try{return normalizeState(JSON.parse(existing))}catch(err){console.warn('Saved setlist unreadable',err);return fresh()}}
 for(const key of legacyKeys()){
  const raw=localStorage.getItem(key);
  if(raw===null)continue;
  try{const migrated=normalizeState(JSON.parse(raw));localStorage.setItem(KEY(),JSON.stringify(migrated));return migrated}
  catch(err){console.warn('Legacy setlist unreadable',key,err)}
 }
 return fresh();
}
function save(){localStorage.setItem(KEY(),JSON.stringify(state))}
let state;state=load();let editingId='',posterDataUrl='',posterCanvas=null,dragId='',filterKey='all',exportFormat='phone',exportHeightMode='fixed',dragPlacement='',previewTask=null,songDetailReturnsToPicker=false;save();
function isMobileSongFlow(){return window.matchMedia?.('(max-width: 820px)').matches===true}
const exportAssetCache=new Map();
function openModal(id){const el=$('#'+id);if(!el)return;el.classList.add('open');el.setAttribute('aria-hidden','false');document.body.classList.add('sl-modal-lock')}
function closeModal(id,force=false){const el=$('#'+id);if(!el)return;if(id==='slEditModal'&&!force){const cur=state.items.find(x=>x.id===editingId);if(cur?.type==='song'&&uniqueVocals(cur.vocals).length===0){toast('⚠ 歌唱メンバーを1人以上選んでください');activateEditTab('members');return}}// Stop any media inside this modal (YouTube iframe or video/audio) to ensure playback stops when dialog closes
try{const iframes = el.querySelectorAll('iframe');iframes.forEach(iframe=>{try{iframe.src = '';}catch(e){}});const vids = el.querySelectorAll('video,audio');vids.forEach(v=>{try{v.pause();v.currentTime = 0;}catch(e){}});}catch(e){}
el.classList.remove('open');el.setAttribute('aria-hidden','true');if(id==='slEditModal')editingId='';if(id==='slSongModal')songDetailReturnsToPicker=false;if(id==='slSongDetailModal'){const picker=$('#slSongModal');if(songDetailReturnsToPicker&&picker){songDetailReturnsToPicker=false;picker.classList.add('open');picker.classList.remove('is-underlay');picker.setAttribute('aria-hidden','false');document.body.classList.add('sl-modal-lock')}else if(picker?.classList.contains('open')){picker.classList.remove('is-underlay');picker.setAttribute('aria-hidden','false')}}if(!$('.sl-modal.open'))document.body.classList.remove('sl-modal-lock')}

// --- Reset confirmation modal (non-native) for setlist reset ---
function createResetModalIfNeeded(){if($('#slResetConfirmModal'))return;const stageTitle = $('#slStageTitle')?.textContent||'';const fixedEventHtml = stageTitle?`<div class="sl-fixed-event"><small>${esc(stageTitle.split('\n')[0]||'')}</small><b>${esc(stageTitle)}</b></div>`:'';const html = `
  <div id="slResetConfirmModal" class="sl-modal sl-center" aria-hidden="true">
    <div class="sl-dialog sl-settings-dialog" role="dialog" aria-modal="true">
      <header class="sl-dialog-head">
        <div><small>CONFIRM</small><h2>セトリのリセット</h2></div>
      </header>
      ${fixedEventHtml}
      <div class="sl-form-grid compact">
        <label class="wide">注意<p class="sl-muted">この操作は取り消せません。保存していない予想は失われます。</p></label>
      </div>
      <footer class="sl-dialog-foot">
        <button id="slResetCancel" class="sl-btn subtle">キャンセル</button>
        <button id="slResetConfirm" class="sl-btn danger">リセットする</button>
      </footer>
    </div>
  </div>`;document.body.insertAdjacentHTML('beforeend',html);const modal=$('#slResetConfirmModal');if(!modal)return;/* overlay click disabled for confirmation modal to avoid accidental dismissal */$('#slResetCancel')?.addEventListener('click',()=>closeModal('slResetConfirmModal'));$('#slResetConfirm')?.addEventListener('click',()=>{performReset();closeModal('slResetConfirmModal')})}

function openResetConfirm(){createResetModalIfNeeded();openModal('slResetConfirmModal')}

let customSongDraft={title:'',category:'全体',memo:'',vocals:[]};
function renderCustomSongEditor(){const wrap=$('#slCustomSongEditor');if(!wrap)return;const draft=customSongDraft;const item={type:'song',songId:'custom-draft',title:draft.title||'',category:draft.category||'全体',requiredVocals:Math.max(1,uniqueVocals(draft.vocals).length||1),vocals:uniqueVocals(draft.vocals),memo:draft.memo||'',customSong:true};wrap.innerHTML=`<div class="sl-edit-content"><div class="sl-edit-song"><span class="sl-edit-art">${imageTag('', item.title || '未登録曲')}</span><div><small>自分で追加した曲</small><h3>${esc(item.title || '未登録曲')}</h3><div class="sl-source-mini">${esc(sourceReferenceText(item))}</div></div></div><div class="sl-edit-fields"><label>曲名<input class="sl-input" type="text" data-custom-field="title" value="${esc(item.title||'')}" placeholder="曲名を入力"></label><label>カテゴリ<select class="sl-input" data-custom-field="category"><option value="全体" ${item.category==='全体'?'selected':''}>全体</option><option value="ユニット" ${item.category==='ユニット'?'selected':''}>ユニット</option><option value="ソロ" ${item.category==='ソロ'?'selected':''}>ソロ</option><option value="クラス" ${item.category==='クラス'?'selected':''}>クラス</option><option value="校歌" ${item.category==='校歌'?'selected':''}>校歌</option><option value="ツアー・イベント" ${item.category==='ツアー・イベント'?'selected':''}>ツアー・イベント</option><option value="シーズン" ${item.category==='シーズン'?'selected':''}>シーズン</option><option value="その他" ${item.category==='その他'?'selected':''}>その他</option></select></label></div>${vocalPicker(item)}<div class="sl-edit-fields"><label>予想メモ<textarea class="sl-textarea" data-custom-field="memo" placeholder="予想メモや演出メモを残せます">${esc(item.memo||'')}</textarea></label></div></div>`;wrap.querySelectorAll('[data-custom-field]').forEach(el=>el.addEventListener('input',()=>{const field=el.dataset.customField;if(field==='title'){customSongDraft.title=clean(el.value||'');const heading=wrap.querySelector('.sl-edit-song h3');if(heading)heading.textContent=customSongDraft.title||'未登録曲';const mini=wrap.querySelector('.sl-source-mini');if(mini){const draftItem={type:'song',songId:'custom-draft',title:customSongDraft.title||'',category:customSongDraft.category||'全体',requiredVocals:Math.max(1,uniqueVocals(customSongDraft.vocals).length||1),vocals:uniqueVocals(customSongDraft.vocals),memo:customSongDraft.memo||'',customSong:true};mini.textContent=sourceReferenceText(draftItem)};return;}if(field==='category'){customSongDraft.category=el.value||'その他';return;}if(field==='memo'){customSongDraft.memo=el.value||'';return;}}));wrap.querySelectorAll('[data-toggle-member]').forEach(el=>el.addEventListener('click',()=>{toggleCustomSongMember(el.dataset.toggleMember)}));}
function toggleCustomSongMember(name){if(!name)return;const next=uniqueVocals(customSongDraft.vocals);if(next.includes(name))customSongDraft.vocals=next.filter(x=>x!==name);else customSongDraft.vocals=[...next,name];renderCustomSongEditor()}
function openCustomSongModal(){customSongDraft={title:'',category:'全体',memo:'',vocals:[]};renderCustomSongEditor();openModal('slCustomSongModal');requestAnimationFrame(()=>{const input=$('#slCustomSongEditor [data-custom-field="title"]');if(input){input.focus();try{input.setSelectionRange(input.value.length,input.value.length)}catch(_){}}})}

function addCustomSongFromModal(){const title=clean(customSongDraft.title||'');if(!title){toast('曲名を入力してください');const input=$('#slCustomSongEditor [data-custom-field="title"]');if(input)input.focus();return}const category=customSongDraft.category||'その他';const memo=customSongDraft.memo||'';const vocals=uniqueVocals(customSongDraft.vocals);const item={id:uid('song'),type:'song',songId:`custom_${Date.now()}_${Math.random().toString(36).slice(2,8)}`,title,category,requiredVocals:Math.max(1,vocals.length||1),vocals,memo,customSong:true};state.items.push(item);save();closeModal('slCustomSongModal');closeModal('slSongModal');render();toast('未登録曲をセットリストに追加しました')}

function performReset(){// Reset state to fresh template but preserve author if possible
 const prevUser = state?.meta?.author || null;const prevSaved = Array.isArray(state?.saved)?state.saved.slice():[];state = fresh();if(prevUser) state.meta.author = prevUser;/* preserve saved predictions so reset only clears working slate */if(prevSaved.length) state.saved = prevSaved;save();render();toast('セトリをリセットしました')}

function toast(t){const e=$('#slToast');if(!e)return;e.textContent=t;e.classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove('show'),1500)}
function slots(x){return uniqueVocals(x?.suggested||[])}
function requiredCount(i){if(i.type!=='song')return 0;const x=song(i.songId);return Math.max(1,x?.slotCount||i.requiredVocals||1)}
function missingCount(i){return Math.max(0,requiredCount(i)-uniqueVocals(i.vocals).length)}
function sourceInfo(i){if(i.type!=='song')return {need:0,known:[],current:[],diff:false,isCustom:false};const x=song(i.songId),isCustom=!!(i.customSong||x?.customSong),need=Math.max(1,i.requiredVocals||x?.slotCount||1),known=isCustom?[]:slots(x),current=uniqueVocals(i.vocals);const diff=!isCustom&&(current.length!==need||known.some(m=>!current.includes(m)));return {need,known,current,diff,isCustom}}
function sourceReferenceText(i){const r=sourceInfo(i);if(r.isCustom)return `自由設定曲 / 予想 ${r.need}人曲${r.current.length?` / 現在の歌唱：${r.current.join('・')}`:' / 歌唱メンバーを選択してください'}`;return `原曲 ${r.need}人曲${r.known.length?` / 登録メンバーの既存歌唱：${r.known.join('・')}`:' / 登録メンバーの既存歌唱なし'}`}
function noVocal(i){return i?.type==='song'&&uniqueVocals(i.vocals).length===0}
function firstNoVocalSong(){return state.items.find(i=>noVocal(i))||null}
function ensureMinimumVocals(openEditor=true){const bad=firstNoVocalSong();if(!bad)return true;toast(`⚠ 「${bad.title}」の歌唱メンバーを1人以上選んでください`);if(openEditor){closeSwipeMenus();requestAnimationFrame(()=>openEdit(bad.id))}return false}
function memberBadge(name){const c=MEMBER_COLORS[name]||'#8aa0bf',short=memberShort(name).slice(0,1);return `<span class="sl-vocal"><span class="sl-vocal-face" style="--member-color:${c}"><i>${esc(short)}</i>${name&&MEMBER_IMAGES[name]?memberImageTag(name,'',180):''}</span>${esc(name)}</span>`}
function cardGradient(i){
 const v=uniqueVocals(i.vocals),cols=v.map(m=>MEMBER_COLORS[m]).filter(Boolean);
 if(!cols.length)return 'linear-gradient(110deg,rgba(255,255,255,.98),rgba(246,249,253,.96))';
 if(cols.length===1)return `linear-gradient(110deg,color-mix(in srgb, ${cols[0]} 10%, white),rgba(255,255,255,.98) 72%)`;
 const stops=cols.map((c,n)=>`color-mix(in srgb, ${c} 11%, white) ${Math.round((n/Math.max(1,cols.length-1))*100)}%`).join(',');
 return `linear-gradient(110deg,${stops})`;
}
function friendlyCategory(x){const need=Math.max(1,x.slotCount||1);if(x.category==='ユニット')return `ユニット · ${need}人曲`;if(x.category==='ソロ')return `ソロ · ${need}人曲`;if(x.category==='シーズン')return `シーズン · ${need}人曲`;if(/^ツアー/.test(x.category||''))return `ツアー・イベント · ${need}人曲`;if(x.category==='全体')return '全体曲';if(x.category==='クラス')return `クラス曲 · ${need}人`;if(x.category==='校歌')return '校歌';return x.category||'楽曲'}
const LIVE_ACTION_DEFS=[
 {key:'call',short:'CALL',label:'コール',note:'練習推奨'},
 {key:'furicopy',short:'振り',label:'振りコピ',note:'振り確認'},
 {key:'clap',short:'CLAP',label:'クラップ',note:'手拍子'},
 {key:'jump',short:'JUMP',label:'ジャンプ',note:'ジャンプ'}
];
function liveActions(x){return {...{call:false,furicopy:false,clap:false,jump:false},...(x?.liveActions||{})}}
function liveActionChips(x,compact=false){const a=liveActions(x),on=LIVE_ACTION_DEFS.filter(d=>a[d.key]);if(!on.length)return '';return `<span class="sl-live-chips ${compact?'compact':''}">${on.map(d=>`<span class="sl-live-chip is-${d.key}" title="${esc(d.label)}"><b>${esc(d.short)}</b>${!compact&&d.key==='call'?'<i>練習</i>':''}</span>`).join('')}</span>`}
function liveActionPanel(x){const a=liveActions(x);return `<div class="sl-live-panel"><div class="sl-live-panel-head"><div><small>LIVE ACTION</small><b>ライブ中の動き</b></div>${a.call?'<strong>CALLは練習推奨</strong>':''}</div><div class="sl-live-action-grid">${LIVE_ACTION_DEFS.map(d=>`<div class="sl-live-action ${a[d.key]?'on':'off'} is-${d.key}"><span>${a[d.key]?'✓':'—'}</span><div><b>${esc(d.label)}</b><small>${a[d.key]?esc(d.note):'特になし'}</small></div></div>`).join('')}</div></div>`}
function youtubeEmbed(url=''){try{const u=new URL(url,location.href);let id='';if(u.hostname.includes('youtu.be'))id=u.pathname.slice(1);else if(u.hostname.includes('youtube.com'))id=u.searchParams.get('v')||u.pathname.match(/\/(?:embed|shorts)\/([^/?]+)/)?.[1]||'';return id?`https://www.youtube.com/embed/${id}`:''}catch(_){return ''}}
function renderMemberLine(){const w=$('#slMemberLine');if(!w)return;w.innerHTML=MEMBERS.map((m,n)=>`<div class="sl-member-portrait" style="--member-index:${n};--member-color:${MEMBER_COLORS[m]}" title="${esc(m)}"><i class="sl-portrait-fallback">${esc(memberShort(m).slice(0,1))}</i>${memberImageTag(m,m,320)}<span>${esc(m)}</span></div>`).join('')}
function singerLabel(x){const a=slots(x),need=Math.max(1,x.slotCount||1);if(need===1&&a[0])return a[0];if(a.length===need)return `${need}人曲 · ${a.join('・')}`;if(a.length)return `${need}人曲 · 初期${a.length}人`;return `${need}人曲 · 歌唱担当を選択`}
function bucket(x){
 if((x.slotCount||1)===1&&(x.suggested||[]).length===1&&MEMBERS.includes(x.suggested[0]))return 'member:'+x.suggested[0];
 const c=x.category||'';
 if(/コラボ|カバー/.test(c))return 'collab';
 if(/ブランド越境|外部|特典/.test(c))return 'other';
 if(/運動会/.test(c))return 'group';
 return 'group';
}
function categoryTone(c=''){if(/^ツアー/.test(c))return 'tour';if(c==='シーズン')return 'season';if(c==='ユニット')return 'unit';if(c==='ソロ')return 'solo';if(c==='クラス')return 'class';if(c==='校歌')return 'school';if(c==='全体')return 'all';return 'group'}
function groupSection(c=''){if(/^ツアー/.test(c))return ['01','ツアー・イベント','tour'];if(c==='シーズン')return ['02','シーズン','season'];if(c==='全体')return ['03','全体曲','all'];if(c==='校歌')return ['04','校歌','school'];if(c==='運動会')return ['06','運動会','group'];if(c==='ユニット')return ['05','ユニット','unit'];if(c==='クラス')return ['06','クラス','class'];return ['07',c||'その他','group']}
function renderFilters(){const w=$('#slFilters');if(!w)return;const data=[['all','すべて'],...MEMBERS.map(m=>['member:'+m,m]),['group','全体・ユニット'],['collab','コラボ'],['other','他媒体']];w.innerHTML=data.map(([k,l])=>`<button class="sl-filter-btn ${k===filterKey?'active':''} ${k.startsWith('member:')?'member':''}" data-filter="${esc(k)}">${k.startsWith('member:')?`${memberImageTag(l,'',180)}`:''}<span>${esc(l)}</span></button>`).join('');$$('[data-filter]').forEach(b=>b.addEventListener('click',()=>{filterKey=b.dataset.filter;renderFilters();renderLibrary()}))}
function songCard(x){return `<button class="sl-song-card tone-${categoryTone(x.category)}" data-song="${x.id}"><span class="art">${imageTag(x.image,x.title)}</span><span class="copy"><small>${esc(friendlyCategory(x))}</small><b>${esc(x.title)}</b><span>${esc(singerLabel(x))}</span>${liveActionChips(x,true)}</span><span class="arrow">＋</span></button>`}
function renderLibrary(){
 const q=($('#slSearch')?.value||'').trim().toLowerCase();
 const list=S.filter(x=>(filterKey==='all'||bucket(x)===filterKey||(x.extraBuckets||[]).includes(filterKey))&&(!q||`${x.title} ${x.category} ${(x.suggested||[]).join(' ')}`.toLowerCase().includes(q)));
 const w=$('#slSongGrid');if(!w)return;
 if(!list.length){w.innerHTML='<div class="sl-empty"><b>該当する曲がありません</b>検索条件を変えてください。</div>';return}
 if(filterKey==='group'){
   const order=['tour','season','all','school','unit','class','group'];
   const grouped=new Map();
   list.forEach(x=>{let [no,label,tone]=groupSection(x.category);if(x.groupSection==='全体曲'){[no,label,tone]=['03','全体曲','all'];}if(!grouped.has(tone))grouped.set(tone,{no,label,tone,songs:[]});grouped.get(tone).songs.push(x)});
   w.innerHTML=order.filter(k=>grouped.has(k)).map(k=>{const g=grouped.get(k);return `<section class="sl-library-section tone-${g.tone}"><header><span>${g.no}</span><div><small>CATEGORY</small><b>${esc(g.label)}</b></div><em>${g.songs.length}曲</em></header><div class="sl-library-section-grid">${g.songs.map(songCard).join('')}</div></section>`}).join('');
 }else w.innerHTML=list.map(songCard).join('');
 $$('[data-song]').forEach(b=>b.addEventListener('click',()=>showSong(b.dataset.song)))
}
function partLabel(i){return i.type==='mc'?'MC':i.type==='encore'?'ENCORE':'MEMO'}
function partMembers(i){return i?.type==='mc'?uniqueVocals(i.members||[]):[]}
function partMemberBadge(name){const c=MEMBER_COLORS[name]||'#8aa0bf';return `<span class="sl-break-member" style="--member-color:${c}"><span>${memberShort(name).slice(0,1)}</span>${memberImageTag(name,'',140)}<b>${esc(memberShort(name))}</b></span>`}
function render(){
 const w=$('#slSet');if(!w)return;const songsOnly=state.items.filter(i=>i.type==='song');$('#slSetCount').textContent=`${songsOnly.length} SONGS`;
 if(!state.items.length){w.innerHTML='<div class="sl-empty"><b>まだ予想は空です。</b>「曲を追加」から最初の1曲を選んでください。</div>';return}
 let songNo=0;
 w.innerHTML=state.items.map((i,itemIdx)=>{
   const upDisabled=itemIdx===0?'disabled':'',downDisabled=itemIdx===state.items.length-1?'disabled':'';
   if(i.type!=='song'){
     const pm=partMembers(i),memberHtml=pm.length?`<span class="sl-break-members">${pm.map(partMemberBadge).join('')}</span>`:'';
     return `<article class="sl-break sl-break-${i.type}" data-id="${i.id}" tabindex="0" role="button" aria-label="${esc(partLabel(i))}を編集"><button class="sl-swipe-delete" type="button" data-swipe-delete="${i.id}" aria-label="${esc(partLabel(i))}を削除"><span>削除</span></button><span class="sl-break-line"></span><span class="sl-break-label"><b>${esc(partLabel(i))}</b>${memberHtml}${i.memo?`<small>${esc(i.memo)}</small>`:''}</span><span class="sl-break-line"></span><span class="sl-break-actions"><button class="sl-move-icon" type="button" data-move="${i.id}" data-delta="-1" ${upDisabled} aria-label="ひとつ上へ">↑</button><button class="sl-move-icon" type="button" data-move="${i.id}" data-delta="1" ${downDisabled} aria-label="ひとつ下へ">↓</button><span class="sl-grip compact" aria-hidden="true" title="ドラッグして移動"><i></i><i></i><i></i><i></i><i></i><i></i></span></span></article>`;
   }
   const x=song(i.songId),img=x?.image||'',ref=sourceInfo(i),voc=ref.current;songNo++;const no=String(songNo).padStart(2,'0');
   return `<article class="sl-item sl-type-song ${ref.diff?'source-diff':''} ${voc.length===0?'invalid-vocal':''} tone-${categoryTone(i.category)}" style="--song-bg:${cardGradient(i)}" data-id="${i.id}" aria-label="${esc(i.title)}を並び替え"><button class="sl-swipe-delete" type="button" data-swipe-delete="${i.id}" aria-label="${esc(i.title)}を削除"><span>削除</span></button><div class="sl-item-num">${no}</div><div class="sl-item-art">${imageTag(img,i.title)}</div><div class="sl-item-main"><div class="sl-item-title">${esc(i.title)}</div><div class="sl-item-sub">${voc.map(memberBadge).join('')}${voc.length===0?'<span class="sl-vocal-required">⚠ 歌唱メンバー必須</span>':''}${ref.diff?`<span class="sl-source-alert">⚠ 原曲${ref.need}人</span>`:''}${liveActionChips(x,true)}</div>${i.memo?`<div class="sl-item-note">${esc(i.memo)}</div>`:''}</div><div class="sl-item-actions"><button class="sl-edit-btn" type="button" data-edit="${i.id}" aria-label="${esc(i.title)}を編集"><span>編集</span></button><button class="sl-move-icon" type="button" data-move="${i.id}" data-delta="-1" ${upDisabled} aria-label="${esc(i.title)}をひとつ上へ">↑</button><button class="sl-move-icon" type="button" data-move="${i.id}" data-delta="1" ${downDisabled} aria-label="${esc(i.title)}をひとつ下へ">↓</button><span class="sl-grip" aria-hidden="true" title="ドラッグして移動"><i></i><i></i><i></i><i></i><i></i><i></i></span></div></article>`
 }).join('');
 $$('.sl-break').forEach(el=>{el.addEventListener('click',e=>{if(Date.now()<suppressClickUntil||e.target.closest('button'))return;openEdit(el.dataset.id)});el.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&!e.target.closest('button')){e.preventDefault();openEdit(el.dataset.id)}})});
 $$('[data-edit]').forEach(b=>b.addEventListener('click',e=>{e.stopPropagation();openEdit(b.dataset.edit)}));
 $$('[data-move]').forEach(b=>b.addEventListener('click',e=>{e.stopPropagation();moveItem(b.dataset.move,Number(b.dataset.delta))}));
 $$('[data-swipe-delete]').forEach(b=>b.addEventListener('click',e=>{e.stopPropagation();deleteItemById(b.dataset.swipeDelete)}));
 bindSmoothDrag();
 bindSwipeDelete();
}
function defaultPartCopy(type){return type==='mc'?'トーク・告知・転換':type==='encore'?'アンコール開始':'SE・映像・幕間など'}
function clearDragMarkers(){$$('.sl-item.drag-before,.sl-item.drag-after,.sl-break.drag-before,.sl-break.drag-after').forEach(x=>x.classList.remove('drag-before','drag-after'));$$('.sl-drop-guide').forEach(x=>x.remove())}
function showDropGuide(hit,placement){const g=document.createElement('span');g.className=`sl-drop-guide ${placement}`;g.innerHTML='<i></i><b>ここに移動</b><i></i>';hit.appendChild(g)}
function moveItem(id,delta){const idx=state.items.findIndex(x=>x.id===id),to=idx+delta;if(idx<0||to<0||to>=state.items.length)return;const [m]=state.items.splice(idx,1);state.items.splice(to,0,m);save();render()}
function deleteItemById(id){const idx=state.items.findIndex(x=>x.id===id);if(idx<0)return;state.items.splice(idx,1);save();closeSwipeMenus();render();toast('削除しました')}
function closeSwipeMenus(exceptId=''){$$('.sl-item.swipe-open,.sl-break.swipe-open,.sl-item.sl-swiping,.sl-break.sl-swiping').forEach(el=>{if(exceptId&&el.dataset.id===exceptId)return;el.classList.remove('swipe-open','sl-swiping');el.style.removeProperty('--sl-swipe-x')})}
function bindSwipeDelete(){if(!window.matchMedia('(max-width: 820px) and (pointer: coarse)').matches)return;$$('.sl-item,.sl-break').forEach(el=>{let sw=null;el.addEventListener('pointerdown',e=>{if(e.pointerType!=='touch'||e.target.closest('button,a,input,textarea,iframe'))return;const wasOpen=el.classList.contains('swipe-open');closeSwipeMenus(el.dataset.id);sw={pointerId:e.pointerId,startX:e.clientX,startY:e.clientY,lastX:e.clientX,locked:false,vertical:false,base:wasOpen?-86:0};const move=ev=>{if(!sw||ev.pointerId!==sw.pointerId)return;if(pointerDrag?.active){sw.vertical=true;return}const dx=ev.clientX-sw.startX,dy=ev.clientY-sw.startY;if(!sw.locked&&!sw.vertical&&Math.hypot(dx,dy)>8){if(Math.abs(dx)>Math.abs(dy)*1.2)sw.locked=true;else sw.vertical=true}if(sw.vertical)return;if(sw.locked){ev.preventDefault();const x=Math.max(-92,Math.min(0,sw.base+dx));sw.lastX=ev.clientX;el.classList.add('sl-swiping');el.style.setProperty('--sl-swipe-x',`${x}px`)}};const finish=ev=>{if(!sw||ev.pointerId!==sw.pointerId)return;const dx=ev.clientX-sw.startX,finalX=Math.max(-92,Math.min(0,sw.base+dx));el.classList.remove('sl-swiping');el.style.removeProperty('--sl-swipe-x');if(sw.locked&&finalX<-42)el.classList.add('swipe-open');else el.classList.remove('swipe-open');sw=null;cleanup()};const cancel=()=>{el.classList.remove('sl-swiping');el.style.removeProperty('--sl-swipe-x');sw=null;cleanup()};const cleanup=()=>{document.removeEventListener('pointermove',move);document.removeEventListener('pointerup',finish);document.removeEventListener('pointercancel',cancel)};document.addEventListener('pointermove',move,{passive:false});document.addEventListener('pointerup',finish,{passive:true});document.addEventListener('pointercancel',cancel,{passive:true})},{passive:true})})}
function reorderTo(id,targetId,placement){if(!id||!targetId||id===targetId)return;const from=state.items.findIndex(i=>i.id===id);if(from<0)return;const [m]=state.items.splice(from,1);let to=state.items.findIndex(i=>i.id===targetId);if(to<0){state.items.splice(from,0,m);return}if(placement==='after')to+=1;state.items.splice(to,0,m);save();render()}
let pointerDrag=null,suppressClickUntil=0;
function bindSmoothDrag(){
 const mobileTouchDrag=window.matchMedia('(max-width: 820px) and (pointer: coarse)').matches&&('ontouchstart' in window||navigator.maxTouchPoints>0);
 $$('.sl-item,.sl-break').forEach(el=>{
   if(mobileTouchDrag)bindTouchLongPressDrag(el);
   el.addEventListener('pointerdown',e=>{
     if(mobileTouchDrag&&e.pointerType==='touch')return;
     if(e.button!==0||el.classList.contains('swipe-open')||e.target.closest('button,a,input,textarea,iframe'))return;
     const touch=e.pointerType==='touch';
     const d={id:el.dataset.id,el,pointerId:e.pointerId,startX:e.clientX,startY:e.clientY,lastX:e.clientX,lastY:e.clientY,active:false,ghost:null,targetId:'',placement:'',offsetY:e.clientY-el.getBoundingClientRect().top,timer:0,cancelled:false,touch,scrollLock:null};
     pointerDrag=d;
     const begin=()=>{if(pointerDrag!==d||d.cancelled||d.active)return;startPointerDrag(d,e)};
     if(touch)d.timer=setTimeout(begin,180);
     const onMove=ev=>{if(pointerDrag!==d||ev.pointerId!==d.pointerId)return;d.lastX=ev.clientX;d.lastY=ev.clientY;const dist=Math.hypot(ev.clientX-d.startX,ev.clientY-d.startY);if(!d.active){if(touch&&dist>10){d.cancelled=true;clearTimeout(d.timer);cleanup();return}if(!touch&&dist>6)begin();if(!d.active)return}ev.preventDefault();updatePointerDrag(d,ev)};
     const finish=ev=>{if(pointerDrag!==d||ev.pointerId!==d.pointerId)return;clearTimeout(d.timer);if(d.active){ev.preventDefault();const tid=d.targetId,place=d.placement;suppressClickUntil=Date.now()+260;endPointerDrag(d);if(tid)reorderTo(d.id,tid,place)}cleanup()};
     const cancel=()=>{clearTimeout(d.timer);if(d.active)endPointerDrag(d);cleanup()};
     const cleanup=()=>{document.removeEventListener('pointermove',onMove);document.removeEventListener('pointerup',finish);document.removeEventListener('pointercancel',cancel);if(pointerDrag===d)pointerDrag=null};
     document.addEventListener('pointermove',onMove,{passive:false});document.addEventListener('pointerup',finish,{passive:false});document.addEventListener('pointercancel',cancel);
   });
 });
}
function bindTouchLongPressDrag(el){
 el.addEventListener('touchstart',start,{passive:true});
 function start(event){
   if(event.touches.length!==1||el.classList.contains('swipe-open')||event.target.closest('button,a,input,textarea,iframe'))return;
   const touch=event.changedTouches[0];
   const d={id:el.dataset.id,el,pointerId:null,touchId:touch.identifier,startX:touch.clientX,startY:touch.clientY,lastX:touch.clientX,lastY:touch.clientY,active:false,ghost:null,targetId:'',placement:'',offsetY:touch.clientY-el.getBoundingClientRect().top,timer:0,cancelled:false,touch:true,scrollLock:null};
   pointerDrag=d;
   const findTouch=list=>Array.from(list||[]).find(item=>item.identifier===d.touchId);
   const begin=()=>{if(pointerDrag!==d||d.cancelled||d.active)return;startPointerDrag(d)};
   const move=ev=>{
     if(pointerDrag!==d)return;
     const point=findTouch(ev.touches);if(!point)return;
     d.lastX=point.clientX;d.lastY=point.clientY;
     const dist=Math.hypot(point.clientX-d.startX,point.clientY-d.startY);
     if(!d.active){
       if(dist>10){d.cancelled=true;clearTimeout(d.timer);cleanup();return}
       return;
     }
     if(ev.cancelable)ev.preventDefault();
     updatePointerDrag(d,point);
   };
   const finish=ev=>{
     if(pointerDrag!==d||!findTouch(ev.changedTouches))return;
     clearTimeout(d.timer);
     if(d.active){
       if(ev.cancelable)ev.preventDefault();
       const tid=d.targetId,place=d.placement;suppressClickUntil=Date.now()+320;
       endPointerDrag(d);if(tid)reorderTo(d.id,tid,place);
     }
     cleanup();
   };
   const cancel=()=>{clearTimeout(d.timer);if(d.active)endPointerDrag(d);cleanup()};
   const cleanup=()=>{
     document.removeEventListener('touchmove',move,true);
     document.removeEventListener('touchend',finish,true);
     document.removeEventListener('touchcancel',cancel,true);
     if(pointerDrag===d)pointerDrag=null;
   };
   d.timer=setTimeout(begin,220);
   document.addEventListener('touchmove',move,{passive:false,capture:true});
   document.addEventListener('touchend',finish,{passive:false,capture:true});
   document.addEventListener('touchcancel',cancel,{passive:true,capture:true});
 }
}
function lockTouchDragViewport(d){
 if(!d.touch||d.scrollLock)return;
 const body=document.body,html=document.documentElement,y=window.scrollY||window.pageYOffset||0;
 d.scrollLock={y,bodyPosition:body.style.position,bodyTop:body.style.top,bodyLeft:body.style.left,bodyRight:body.style.right,bodyWidth:body.style.width,bodyOverflow:body.style.overflow,htmlOverscroll:html.style.overscrollBehavior};
 Object.assign(body.style,{position:'fixed',top:`-${y}px`,left:'0',right:'0',width:'100%',overflow:'hidden'});
 html.style.overscrollBehavior='none';
}
function unlockTouchDragViewport(d){
 const lock=d.scrollLock;if(!lock)return;
 const body=document.body,html=document.documentElement;
 Object.assign(body.style,{position:lock.bodyPosition,top:lock.bodyTop,left:lock.bodyLeft,right:lock.bodyRight,width:lock.bodyWidth,overflow:lock.bodyOverflow});
 html.style.overscrollBehavior=lock.htmlOverscroll;
 d.scrollLock=null;
 window.scrollTo(0,lock.y);
}
function startPointerDrag(d){d.active=true;clearTimeout(d.timer);window.getSelection?.()?.removeAllRanges?.();if(d.pointerId!=null){try{d.el.setPointerCapture?.(d.pointerId)}catch(_){ }}lockTouchDragViewport(d);const r=d.el.getBoundingClientRect();const ghost=d.el.cloneNode(true);ghost.classList.add('sl-pointer-ghost');ghost.removeAttribute('data-id');ghost.querySelectorAll('button').forEach(b=>b.setAttribute('tabindex','-1'));Object.assign(ghost.style,{width:`${r.width}px`,height:`${r.height}px`,left:`${r.left}px`,top:`${r.top}px`,transform:'translate3d(0,0,0) scale(.985)'});document.body.appendChild(ghost);d.ghost=ghost;d.el.classList.add('drag-source');document.body.classList.add('sl-drag-active');updatePointerDrag(d,{clientX:d.lastX,clientY:d.lastY});navigator.vibrate?.(8)}
function updatePointerDrag(d,e){if(!d.ghost)return;const dx=e.clientX-d.startX,dy=e.clientY-d.startY;d.ghost.style.transform=`translate3d(${dx}px,${dy}px,0) scale(.985)`;clearDragMarkers();const hit=document.elementFromPoint(e.clientX,e.clientY)?.closest('.sl-item,.sl-break');if(hit&&hit.dataset.id&&hit.dataset.id!==d.id){const r=hit.getBoundingClientRect();d.targetId=hit.dataset.id;d.placement=e.clientY<r.top+r.height/2?'before':'after';hit.classList.add(d.placement==='before'?'drag-before':'drag-after');showDropGuide(hit,d.placement)}else{d.targetId='';d.placement=''}if(!d.touch){const edge=110;if(e.clientY<edge){const v=Math.max(6,Math.round((edge-e.clientY)/5));window.scrollBy(0,-v)}else if(e.clientY>innerHeight-edge){const v=Math.max(6,Math.round((e.clientY-(innerHeight-edge))/5));window.scrollBy(0,v)}}}
function endPointerDrag(d){clearDragMarkers();d.el?.classList.remove('drag-source');d.ghost?.remove();document.body.classList.remove('sl-drag-active');if(d.pointerId!=null){try{d.el?.releasePointerCapture?.(d.pointerId)}catch(_){ }}unlockTouchDragViewport(d)}
function showSong(id){const x=song(id);if(!x)return;const initial=slots(x),need=Math.max(1,x.slotCount||1),detail=$('#slSongDetail');detail.innerHTML=`<div class="sl-track-hero tone-${categoryTone(x.category)}"><div class="sl-track-art">${imageTag(x.image,x.title)}</div><div class="sl-track-copy"><div class="label">${esc(friendlyCategory(x))}</div><h2>${esc(x.title)}</h2><div class="sl-track-singer">${initial.map(memberBadge).join('')}</div><p class="sl-source-lineup">原曲 ${need}人曲${initial.length?` / 登録メンバーの既存歌唱：${esc(initial.join('・'))}`:''}</p>${x.sourceLineup?`<p class="sl-source-lineup">サブスク掲載構成：${esc(x.sourceLineup)}</p>`:''}${historyMini(x.title)}${liveActionPanel(x)}</div></div><div class="sl-track-info"><div class="sl-credit-grid"><div class="sl-credit"><small>作詞</small><b>${esc(clean(x.lyrics)||'—')}</b></div><div class="sl-credit"><small>作曲</small><b>${esc(clean(x.compose)||'—')}</b></div><div class="sl-credit"><small>編曲</small><b>${esc(clean(x.arrange)||'—')}</b></div></div><div class="sl-linkrow">${x.streamUrl?`<a href="${x.streamUrl}" target="_blank" rel="noopener">配信 ↗</a>`:''}${x.videoUrl?`<a href="${x.videoUrl}" target="_blank" rel="noopener">公式動画 ↗</a>`:''}</div><button type="button" class="sl-track-add" id="slConfirmAdd">この曲をセットリストに追加</button></div>`;const mobileTitle=$('#slMobileTrackTitle');if(mobileTitle)mobileTitle.textContent=x.title;const picker=$('#slSongModal'),mobileFlow=isMobileSongFlow();songDetailReturnsToPicker=false;if(picker?.classList.contains('open')){if(mobileFlow){songDetailReturnsToPicker=true;picker.classList.remove('open','is-underlay');picker.setAttribute('aria-hidden','true')}else{picker.classList.add('is-underlay');picker.setAttribute('aria-hidden','true')}}
 const confirmAdd=()=>{songDetailReturnsToPicker=false;const item={id:uid('song'),type:'song',songId:x.id,title:x.title,category:x.category,vocals:initial,requiredVocals:Math.max(1,x.slotCount||1),memo:''};state.items.push(item);save();closeModal('slSongDetailModal');closeModal('slSongModal');render();if(uniqueVocals(item.vocals).length===0){toast('⚠ 歌唱メンバーを1人以上選んでください');requestAnimationFrame(()=>openEdit(item.id))}else toast('1曲追加しました')};$('#slConfirmAdd').onclick=confirmAdd;const mobileAdd=$('#slMobileConfirmAdd');if(mobileAdd)mobileAdd.onclick=confirmAdd;openModal('slSongDetailModal');requestAnimationFrame(()=>{detail.scrollTop=0})}
function addPart(type){state.items.push({id:uid(type),type,title:type==='mc'?'MC':type==='encore'?'ENCORE':'MEMO',category:'',vocals:[],members:[],memo:''});save();closeModal('slPartModal');render();openEdit(state.items.at(-1).id)}
function vocalPicker(i){const selected=uniqueVocals(i.vocals),ref=sourceInfo(i),empty=selected.length===0;return `<div class="sl-vocal-editor ${empty?'is-required':''}"><div class="sl-vocal-summary"><div><b>歌唱メンバー</b><small>予想 ${selected.length}人 / 原曲 ${ref.need}人</small></div>${empty?'<strong class="required">⚠ 1人以上必須</strong>':ref.diff?'<strong>⚠ 原曲構成と異なる予想</strong>':'<strong class="ok">原曲構成ベース</strong>'}</div><div class="sl-source-reference"><b>参考</b><span>${esc(sourceReferenceText(i))}</span><small>人数もメンバーも自由に変えて予想できます。</small></div><div class="sl-selected-members">${selected.length?selected.map(m=>`<button class="sl-selected-member" data-toggle-member="${esc(m)}">${memberImageTag(m,'',220)}<span>${esc(m)}</span><i>×</i></button>`).join(''):'<div class="sl-no-member">歌唱メンバー未選択</div>'}</div><div class="sl-member-picker-label">タップで追加・削除</div><div class="sl-member-picker">${MEMBERS.map(m=>`<button class="sl-member-choice ${selected.includes(m)?'selected':''}" data-toggle-member="${esc(m)}">${memberImageTag(m,'',220)}<span>${esc(m)}</span><i>${selected.includes(m)?'✓':'＋'}</i></button>`).join('')}</div></div>`}
function partMemberPicker(i){const selected=partMembers(i);return `<div class="sl-vocal-editor sl-mc-member-editor"><div class="sl-vocal-summary"><div><b>MC参加メンバー</b><small>${selected.length?`${selected.length}人を予想中`:'まだ未定'}</small></div></div><div class="sl-selected-members">${selected.length?selected.map(m=>`<button class="sl-selected-member" data-toggle-part-member="${esc(m)}">${memberImageTag(m,'',220)}<span>${esc(m)}</span><i>×</i></button>`).join(''):'<div class="sl-no-member">参加メンバー未選択</div>'}</div><div class="sl-member-picker-label">タップで追加・削除</div><div class="sl-member-picker">${MEMBERS.map(m=>`<button class="sl-member-choice ${selected.includes(m)?'selected':''}" data-toggle-part-member="${esc(m)}">${memberImageTag(m,'',240)}<span>${esc(m)}</span><i>${selected.includes(m)?'✓':'＋'}</i></button>`).join('')}</div></div>`}
function togglePartMember(id,m){const i=state.items.find(x=>x.id===id);if(!i||i.type!=='mc')return;let v=partMembers(i);if(v.includes(m))v=v.filter(x=>x!==m);else v.push(m);i.members=uniqueVocals(v);save();render();openEdit(id)}
function activateEditTab(tab){$$('#slEditBody [data-edit-tab]').forEach(b=>b.classList.toggle('active',b.dataset.editTab===tab));$$('#slEditBody [data-edit-panel]').forEach(p=>p.classList.toggle('active',p.dataset.editPanel===tab))}
function openEdit(id){editingId=id;const i=state.items.find(x=>x.id===id);if(!i)return;const idx=state.items.findIndex(x=>x.id===id),x=i.type==='song'?song(i.songId):null,ref=i.type==='song'?sourceInfo(i):null,isCustom=i.type==='song'&&!!(i.customSong||x?.customSong);$('#slEditHeading').textContent=i.type==='song'?(isCustom?'未登録曲を編集':'曲の予想を編集'):`${partLabel(i)}を編集`;
 if(i.type==='song'&&isCustom){
   $('#slEditBody').innerHTML=`<div class="sl-edit-content"><div class="sl-edit-song"><span class="sl-edit-art">${imageTag('',i.title)}</span><div><small>自分で追加した曲</small><h3>${esc(i.title)}</h3><div class="sl-source-mini">${esc(sourceReferenceText(i))}</div></div></div><div class="sl-edit-fields"><label>曲名<input class="sl-input" type="text" data-edit-field="title" value="${esc(i.title||'')}" placeholder="曲名を入力"></label><label>カテゴリ<select class="sl-input" data-edit-field="category"><option value="全体" ${i.category==='全体'?'selected':''}>全体</option><option value="ユニット" ${i.category==='ユニット'?'selected':''}>ユニット</option><option value="クラス" ${i.category==='クラス'?'selected':''}>クラス</option><option value="校歌" ${i.category==='校歌'?'selected':''}>校歌</option><option value="ツアー・イベント" ${i.category==='ツアー・イベント'?'selected':''}>ツアー・イベント</option><option value="シーズン" ${i.category==='シーズン'?'selected':''}>シーズン</option><option value="その他" ${i.category==='その他'?'selected':''}>その他</option></select></label></div>${vocalPicker(i)}<div class="sl-edit-fields"><label>予想メモ<textarea class="sl-textarea" data-edit-field="memo" placeholder="予想メモや演出メモを残せます">${esc(i.memo||'')}</textarea></label></div></div>`;
 }else if(i.type==='song'){
   const embed=youtubeEmbed(x?.videoUrl||'');
   $('#slEditBody').innerHTML=`<div class="sl-edit-content"><div class="sl-edit-song"><span class="sl-edit-art">${imageTag(x?.image||'',i.title)}</span><div><small>${esc(friendlyCategory(x||{}))}</small><h3>${esc(i.title)}</h3><div class="sl-source-mini ${ref?.diff?'warn':''}">${ref?.diff?'⚠ ':''}${esc(sourceReferenceText(i))}</div></div></div><div class="sl-edit-tabs"><button class="active" data-edit-tab="members">歌唱メンバー${uniqueVocals(i.vocals).length===0?' <i>⚠</i>':ref?.diff?' <i>⚠</i>':''}</button><button data-edit-tab="live">ライブ準備${liveActions(x).call?' <i>●</i>':''}</button><button data-edit-tab="history">ライブ履歴${histForTitle(i.title).length?` <i>${histForTitle(i.title).length}</i>`:''}</button><button data-edit-tab="memo">メモ</button>${embed?'<button data-edit-tab="video">公式動画</button>':''}</div><div class="sl-edit-panels"><section class="sl-edit-panel active" data-edit-panel="members">${vocalPicker(i)}</section><section class="sl-edit-panel" data-edit-panel="live">${liveActionPanel(x)}</section><section class="sl-edit-panel" data-edit-panel="history">${historyPanel(i.title)}</section><section class="sl-edit-panel" data-edit-panel="memo"><label>予想メモ<textarea class="sl-textarea" data-edit-field="memo" placeholder="MC明け、ラス曲候補、演出予想など必要なことだけ">${esc(i.memo||'')}</textarea></label></section>${embed?`<section class="sl-edit-panel sl-video-panel" data-edit-panel="video"><div class="sl-youtube"><iframe src="${embed}" title="${esc(i.title)} 公式動画" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe></div><div class="sl-media-links">${x?.streamUrl?`<a class="sl-stream-external" href="${x.streamUrl}" target="_blank" rel="noopener"><span>♪</span><b>配信サイトで聴く</b><small>サブスク / ダウンロード</small></a>`:''}<a class="sl-video-external" href="${x.videoUrl}" target="_blank" rel="noopener">YouTubeで開く ↗</a></div></section>`:''}</div></div>`;
 }else{
   $('#slEditBody').innerHTML=`<div class="sl-edit-content"><div class="sl-part-edit-hero sl-type-${i.type}"><span>${partLabel(i)}</span><b>${defaultPartCopy(i.type)}</b></div>${i.type==='mc'?partMemberPicker(i):''}<div class="sl-edit-fields"><label>メモ<textarea class="sl-textarea" data-edit-field="memo" placeholder="内容を必要な時だけメモ">${esc(i.memo||'')}</textarea></label></div></div>`;
 }
 $('#slEditBody').querySelectorAll('[data-edit-field]').forEach(e=>e.addEventListener('input',()=>{const cur=state.items.find(x=>x.id===editingId);if(!cur)return;const field=e.dataset.editField;let value=e.value;if(field==='requiredVocals'){value=Math.max(1,Number(e.value)||1);e.value=String(value);}if(field==='title'){value=clean(e.value||'');if(!value){toast('曲名を入力してください');return}e.value=value;}cur[field]=value;save();render()}));$('#slEditBody').querySelectorAll('[data-toggle-member]').forEach(b=>b.addEventListener('click',()=>toggleMember(editingId,b.dataset.toggleMember)));$('#slEditBody').querySelectorAll('[data-toggle-part-member]').forEach(b=>b.addEventListener('click',()=>togglePartMember(editingId,b.dataset.togglePartMember)));$('#slEditBody').querySelectorAll('[data-edit-tab]').forEach(b=>b.addEventListener('click',()=>activateEditTab(b.dataset.editTab)));const done=$('#slEditModal .sl-dialog-foot [data-close="slEditModal"]');if(done){const empty=i.type==='song'&&uniqueVocals(i.vocals).length===0;done.disabled=empty;done.textContent=empty?'⚠ 1人以上選択':'完了';}openModal('slEditModal')}
function toggleMember(id,m){const i=state.items.find(x=>x.id===id);if(!i)return;let v=uniqueVocals(i.vocals);if(v.includes(m)){if(v.length===1){toast('⚠ 歌唱メンバーは最低1人必要です');activateEditTab('members');return}v=v.filter(x=>x!==m)}else v.push(m);i.vocals=uniqueVocals(v);save();render();openEdit(id)}
function moveEditing(delta){const id=editingId,idx=state.items.findIndex(x=>x.id===id),to=idx+delta;if(idx<0||to<0||to>=state.items.length)return;const [m]=state.items.splice(idx,1);state.items.splice(to,0,m);save();render();openEdit(id)}
function deleteEditing(){const idx=state.items.findIndex(x=>x.id===editingId);if(idx<0)return;state.items.splice(idx,1);save();closeModal('slEditModal',true);render();toast('削除しました')}
function bindMeta(){const e=$('[data-meta="memo"]');if(e){e.value=state.meta.memo||'';e.addEventListener('input',()=>{state.meta.memo=e.value;save()})}}
function refreshMeta(){state.meta={...state.meta,...FIXED_META,author:user()==='shieba'?'しえば':'ひなこ'};const e=$('[data-meta="memo"]');if(e)e.value=state.meta.memo||'';$('#slFixedAuthor')&&($('#slFixedAuthor').textContent=state.meta.author);formatStageTitle()}
function snapshot(){if(!ensureMinimumVocals(true))return;state.saved=state.saved||[];state.saved.unshift({id:uid('save'),at:Date.now(),meta:JSON.parse(JSON.stringify(state.meta)),items:JSON.parse(JSON.stringify(state.items))});state.saved=state.saved.slice(0,10);save();renderSaved();toast('別案として保存しました')}
function renderSaved(){const w=$('#slSaved');if(!w)return;if(!state.saved?.length){w.innerHTML='<div class="sl-empty" style="padding:34px 10px">保存した別案はまだありません。</div>';return}w.innerHTML=state.saved.map(s=>`<div class="sl-saved-row"><div><b>${esc(FIXED_META.title)}</b><small>${new Date(s.at).toLocaleString('ja-JP')} / ${s.items?.filter(i=>i.type==='song').length||0}曲</small></div><button class="sl-btn subtle" data-load-save="${s.id}">開く</button><button class="sl-btn danger" data-delete-save="${s.id}">削除</button></div>`).join('');$$('[data-load-save]').forEach(b=>b.addEventListener('click',()=>{const s=state.saved.find(x=>x.id===b.dataset.loadSave);if(!s)return;state.meta={...state.meta,...s.meta,...FIXED_META};state.items=normalizeItems(s.items,true);save();refreshMeta();render();closeModal('slSavedModal');toast('読み込みました')}));$$('[data-delete-save]').forEach(b=>b.addEventListener('click',()=>{state.saved=state.saved.filter(x=>x.id!==b.dataset.deleteSave);save();renderSaved()}))}
function roundedRect(ctx,x,y,w,h,r){const rr=Math.min(r,w/2,h/2);ctx.beginPath();ctx.moveTo(x+rr,y);ctx.arcTo(x+w,y,x+w,y+h,rr);ctx.arcTo(x+w,y+h,x,y+h,rr);ctx.arcTo(x,y+h,x,y,rr);ctx.arcTo(x,y,x+w,y,rr);ctx.closePath()}
function wrapLines(ctx,text,maxWidth,maxLines=2){const chars=[...String(text||'')],lines=[];let line='';for(const ch of chars){const t=line+ch;if(ctx.measureText(t).width>maxWidth&&line){lines.push(line);line=ch;if(lines.length>=maxLines-1)break}else line=t}if(line&&lines.length<maxLines)lines.push(line);return lines}

function wrapAllLines(ctx,text,maxWidth){const chars=[...String(text||'')],lines=[];let line='';for(const ch of chars){const test=line+ch;if(line&&ctx.measureText(test).width>maxWidth){lines.push(line);line=ch}else line=test}if(line)lines.push(line);return lines.length?lines:['']}
function fitTitleLines(ctx,text,maxWidth,maxLines,baseSize,minSize){let size=baseSize,lines=[];for(;size>=minSize;size-=2){ctx.font=`800 ${size}px "Zen Kaku Gothic New",sans-serif`;lines=wrapAllLines(ctx,text,maxWidth);if(lines.length<=maxLines)return {size,lines,lineHeight:Math.round(size*1.08)}}ctx.font=`800 ${minSize}px "Zen Kaku Gothic New",sans-serif`;lines=wrapAllLines(ctx,text,maxWidth);if(lines.length<=maxLines)return {size:minSize,lines,lineHeight:Math.round(minSize*1.08)};const chars=[...String(text||'')],split=Math.ceil(chars.length/2);let a=chars.slice(0,split).join(''),b=chars.slice(split).join(''),fallback=minSize;while(fallback>20&&(ctx.measureText(a).width>maxWidth||ctx.measureText(b).width>maxWidth)){fallback-=1;ctx.font=`800 ${fallback}px "Zen Kaku Gothic New",sans-serif`}return {size:fallback,lines:[a,b],lineHeight:Math.round(fallback*1.08)}}
function drawTitleLines(ctx,fit,x,centerY){ctx.font=`800 ${fit.size}px "Zen Kaku Gothic New",sans-serif`;ctx.textBaseline='middle';const start=centerY-(fit.lines.length-1)*fit.lineHeight/2;fit.lines.forEach((line,n)=>ctx.fillText(line,x,start+n*fit.lineHeight));ctx.textBaseline='alphabetic'}
function loadExportImage(src){
 const key=normalizeImageUrl(src);if(!key)return Promise.resolve(null);if(exportAssetCache.has(key))return exportAssetCache.get(key);
 const task=new Promise(resolve=>{const im=new Image();im.crossOrigin='anonymous';let done=false,timer=0;const fin=v=>{if(done)return;done=true;clearTimeout(timer);if(!v)exportAssetCache.delete(key);resolve(v)};im.onload=()=>fin(im);im.onerror=()=>fin(null);im.src=key;timer=setTimeout(()=>fin(null),9000)});
 exportAssetCache.set(key,task);return task;
}
async function loadExportImageCandidates(list=[],w=900,h=900){for(const src of list.filter(Boolean)){const candidates=/^https?:\/\//i.test(src)?[src,proxyImageUrl(src,w,h)]:[src];for(const candidate of candidates){const im=await loadExportImage(candidate);if(im)return im}}return null}
function breakColors(type){return type==='mc'?['#62cbe5','#2d94c8']:type==='encore'?['#e58abf','#7a66df']:['#e2bd62','#ba8b36']}
function drawAvatar(ctx,img,x,y,size,fallbackColor,label=''){
  ctx.save();ctx.beginPath();ctx.arc(x+size/2,y+size/2,size/2,0,Math.PI*2);ctx.closePath();ctx.clip();
  if(img){const sw=img.naturalWidth||img.width,sh=img.naturalHeight||img.height;if(sw&&sh){const crop=Math.min(sw,sh);const sx=Math.max(0,(sw-crop)/2),sy=Math.max(0,Math.min(sh-crop,(sh-crop)*.14));ctx.drawImage(img,sx,sy,crop,crop,x,y,size,size)}else ctx.drawImage(img,x,y,size,size)}else{const g=ctx.createLinearGradient(x,y,x+size,y+size);g.addColorStop(0,fallbackColor||'#9fb5d1');g.addColorStop(1,'#f8fbff');ctx.fillStyle=g;ctx.fillRect(x,y,size,size);ctx.fillStyle='#fff';ctx.font=`900 ${Math.floor(size*.38)}px \"Zen Kaku Gothic New\",sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(label||'?',x+size/2,y+size/2+1);ctx.textAlign='left';ctx.textBaseline='alphabetic'}ctx.restore();
}
function titleLinesForCanvas(ctx,maxWidth){
  const full=FIXED_META.title;
  const line1='学園アイドルマスター';
  const line2=FIXED_META.title.replace(/^学園アイドルマスター\s*/,'');
  if(ctx.measureText(full).width<=maxWidth)return [full];
  if(ctx.measureText(line1).width<=maxWidth && ctx.measureText(line2).width<=maxWidth)return [line1,line2];
  return wrapLines(ctx,full,maxWidth,2);
}
function drawVocalChips(ctx,rightX,centerY,names,memberMap,scale=1){
  const chipH=Math.round(66*scale),avatar=Math.round(50*scale),padX=Math.round(14*scale),gap=Math.round(12*scale),textPad=Math.round(10*scale),fontSize=Math.round(27*scale);
  const widths=names.map(name=>{ctx.font=`800 ${fontSize}px \"Zen Kaku Gothic New\",sans-serif`;return Math.max(avatar+padX*2+textPad+ctx.measureText(memberShort(name)).width,112*scale)});
  let total=widths.reduce((a,b)=>a+b,0)+gap*Math.max(0,widths.length-1),x=rightX-total;
  for(let idx=0;idx<names.length;idx++){
    const name=names[idx],w=widths[idx],color=MEMBER_COLORS[name]||'#8aa0bf',y=centerY-chipH/2,bg=ctx.createLinearGradient(x,y,x+w,y+chipH);bg.addColorStop(0,color+'20');bg.addColorStop(1,'rgba(255,255,255,.98)');ctx.fillStyle=bg;roundedRect(ctx,x,y,w,chipH,chipH/2);ctx.fill();ctx.strokeStyle=color;ctx.lineWidth=Math.max(1.5,2*scale);roundedRect(ctx,x,y,w,chipH,chipH/2);ctx.stroke();drawAvatar(ctx,memberMap.get(name),x+8*scale,y+8*scale,avatar,color,memberShort(name).slice(0,1));ctx.fillStyle='#26374f';ctx.font=`800 ${fontSize}px \"Zen Kaku Gothic New\",sans-serif`;ctx.textBaseline='middle';ctx.fillText(memberShort(name),x+8*scale+avatar+textPad,y+chipH/2+1);ctx.textBaseline='alphabetic';x+=w+gap;
  }
}
function drawVocalChipsLeft(ctx,leftX,centerY,names,memberMap,maxWidth,scale=1){
  const chipH=50*scale,avatar=34*scale,padX=10*scale,gap=7*scale,textPad=7*scale,fontSize=Math.round(21*scale);let x=leftX;
  for(const name of names){ctx.font=`800 ${fontSize}px "Zen Kaku Gothic New",sans-serif`;const label=memberShort(name),w=Math.max(74*scale,avatar+padX*2+textPad+ctx.measureText(label).width);if(x+w>leftX+maxWidth)break;const color=MEMBER_COLORS[name]||'#8aa0bf',y=centerY-chipH/2,bg=ctx.createLinearGradient(x,y,x+w,y+chipH);bg.addColorStop(0,color+'22');bg.addColorStop(1,'rgba(255,255,255,.96)');ctx.fillStyle=bg;roundedRect(ctx,x,y,w,chipH,chipH/2);ctx.fill();ctx.strokeStyle=color;ctx.lineWidth=1.5*scale;roundedRect(ctx,x,y,w,chipH,chipH/2);ctx.stroke();drawAvatar(ctx,memberMap.get(name),x+6*scale,y+7*scale,avatar,color,label.slice(0,1));ctx.fillStyle='#26374f';ctx.textBaseline='middle';ctx.fillText(label,x+6*scale+avatar+textPad,y+chipH/2+1);ctx.textBaseline='alphabetic';x+=w+gap}
}
async function renderPosterCanvas(){
 const spec=posterSpec(exportFormat),W=spec.w,H=spec.h,pad=spec.pad,canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;const ctx=canvas.getContext('2d');
 try{await document.fonts?.ready}catch(_){ }
 ctx.fillStyle='#fbfaf7';ctx.fillRect(0,0,W,H);const bg=ctx.createLinearGradient(0,0,W,H);bg.addColorStop(0,'rgba(199,234,248,.54)');bg.addColorStop(.46,'rgba(255,255,255,0)');bg.addColorStop(1,'rgba(238,220,249,.50)');ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);ctx.fillStyle='rgba(255,255,255,.58)';roundedRect(ctx,pad,pad,W-pad*2,H-pad*2,46);ctx.fill();
 const metaW=610,metaH=320,metaX=W-pad-metaW,metaY=pad+4,titleWidth=metaX-pad-76;
 ctx.fillStyle='#45617f';ctx.font='800 36px "Zen Kaku Gothic New",sans-serif';ctx.fillText('SETLIST PREDICTION',pad+20,pad+52);
 ctx.fillStyle='#172842';ctx.font='700 98px "Kaisei Decol","Zen Kaku Gothic New",serif';const titleLines=titleLinesForCanvas(ctx,titleWidth);titleLines.forEach((l,n)=>ctx.fillText(l,pad+20,pad+158+n*108));
 const note=$('#slExportNote')?.value||'';let noteBottom=pad+202+Math.max(0,titleLines.length-1)*108;if(note){ctx.font='600 34px "Zen Kaku Gothic New",sans-serif';ctx.fillStyle='#66758a';const noteLines=wrapLines(ctx,note,titleWidth,3);noteLines.forEach((l,n)=>ctx.fillText(l,pad+20,pad+246+Math.max(0,titleLines.length-1)*108+n*46));noteBottom=pad+246+Math.max(0,titleLines.length-1)*108+noteLines.length*46}
 const mg=ctx.createLinearGradient(metaX,metaY,metaX+metaW,metaY+metaH);mg.addColorStop(0,'#142943');mg.addColorStop(.58,'#244c73');mg.addColorStop(1,'#51497e');ctx.fillStyle=mg;roundedRect(ctx,metaX,metaY,metaW,metaH,34);ctx.fill();ctx.fillStyle='rgba(255,255,255,.12)';roundedRect(ctx,metaX+20,metaY+20,metaW-40,metaH-40,24);ctx.fill();
 ctx.fillStyle='#a3eff7';ctx.font='800 24px "JetBrains Mono",monospace';ctx.fillText('LIVE / '+FIXED_META.date,metaX+34,metaY+48);ctx.fillStyle='#fff';ctx.font='900 92px "JetBrains Mono",monospace';ctx.fillText('09.06',metaX+32,metaY+142);ctx.font='800 31px "Zen Kaku Gothic New",sans-serif';ctx.fillStyle='#d7e7f5';ctx.fillText(FIXED_META.date,metaX+385,metaY+132);ctx.fillStyle='#fff';ctx.font='850 38px "Zen Kaku Gothic New",sans-serif';ctx.fillText(FIXED_META.venue,metaX+34,metaY+204);ctx.fillStyle='#cbd9ea';ctx.font='700 26px "Zen Kaku Gothic New",sans-serif';ctx.fillText(`作成者  ${state.meta.author||'—'}`,metaX+34,metaY+276);ctx.textAlign='right';ctx.fillStyle='#fff';ctx.font='900 30px "JetBrains Mono",monospace';ctx.fillText(`${state.items.filter(i=>i.type==='song').length} SONGS`,metaX+metaW-34,metaY+276);ctx.textAlign='left';
 const contentTop=Math.max(metaY+metaH+72,noteBottom+76),contentBottom=H-126,availableH=contentBottom-contentTop,showVocals=$('#slExportVocals')?.checked!==false,showNotes=$('#slExportNotes')?.checked===true,songItems=state.items.filter(i=>i.type==='song'),partCount=state.items.length-songItems.length;
 const estimatedOne=songItems.length*184+partCount*78+Math.max(0,state.items.length-1)*14,columns=estimatedOne>availableH?2:1,colGap=44,contentX=pad+20,totalW=W-contentX*2,colW=(totalW-colGap*(columns-1))/columns;
 let rowH,partH;if(columns===1){partH=76;rowH=Math.max(142,Math.min(194,Math.floor((availableH-partCount*partH-Math.max(0,state.items.length-1)*14)/Math.max(1,songItems.length))))}else{partH=66;const targetSongs=Math.ceil(songItems.length/2),targetParts=Math.ceil(partCount/2);rowH=Math.max(150,Math.min(184,Math.floor((availableH-targetParts*partH-18*Math.max(0,targetSongs-1))/Math.max(1,targetSongs))))}
 const songNumberMap=new Map();let sn=0;state.items.forEach(i=>{if(i.type==='song')songNumberMap.set(i.id,++sn)});const heights=i=>i.type==='song'?rowH+14:partH;let columnItems=[state.items];
 if(columns===2){const total=state.items.reduce((a,i)=>a+heights(i),0),target=total/2,a=[],b=[];let acc=0,switched=false;for(const i of state.items){if(!switched&&a.length&&acc>=target)switched=true;if(switched)b.push(i);else{a.push(i);acc+=heights(i)}}if(!b.length&&a.length>1)b.push(a.pop());columnItems=[a,b]}
 const missingAssets=[],imageMap=new Map();await Promise.all(songItems.map(async i=>{const source=song(i.songId)?.image||'',image=await loadExportImageCandidates([source],1000,1000);imageMap.set(i.id,image);if(source&&!image)missingAssets.push(i.title)}));
 const usedMembers=[...new Set([...songItems.flatMap(i=>uniqueVocals(i.vocals)),...state.items.filter(i=>i.type==='mc').flatMap(i=>partMembers(i))])],memberIconMap=new Map();await Promise.all(usedMembers.map(async m=>{const sources=[MEMBER_IMAGES[m],MEMBER_EXPORT_IMAGES[m]].filter(Boolean),image=await loadExportImageCandidates(sources,420,420);memberIconMap.set(m,image);if(sources.length&&!image)missingAssets.push(m)}));
 if(missingAssets.length)throw new Error(`画像を読み込み中です（${[...new Set(missingAssets)].slice(0,3).join('、')}）。通信を確認して、もう一度お試しください`);
 function drawBreak(i,x,y,w){const [c1,c2]=breakColors(i.type),cy=y+partH/2,g=ctx.createLinearGradient(x,0,x+w,0);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.15,c1);g.addColorStop(.85,c2);g.addColorStop(1,'rgba(0,0,0,0)');ctx.strokeStyle=g;ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(x,cy);ctx.lineTo(x+w,cy);ctx.stroke();ctx.font=`900 ${columns===1?26:22}px "JetBrains Mono",monospace`;const label=partLabel(i),pm=partMembers(i),memberText=pm.length?`  ${pm.map(memberShort).join('・')}`:'',full=label+memberText,tw=Math.min(w*.82,ctx.measureText(full).width+64),lg=ctx.createLinearGradient(x+w/2-tw/2,0,x+w/2+tw/2,0);lg.addColorStop(0,c1);lg.addColorStop(1,c2);ctx.fillStyle='#fbfaf7';ctx.fillRect(x+w/2-tw/2-14,cy-31,tw+28,62);ctx.fillStyle=lg;roundedRect(ctx,x+w/2-tw/2,cy-23,tw,46,23);ctx.fill();ctx.fillStyle='#fff';ctx.textAlign='center';ctx.fillText(full,x+w/2,cy+9);ctx.textAlign='left'}
 function drawSong(i,x,y,w){const img=imageMap.get(i.id),num=songNumberMap.get(i.id),rh=rowH,vocals=uniqueVocals(i.vocals),cardX=x,cardY=y,cardW=w;ctx.shadowColor='rgba(24,36,60,.08)';ctx.shadowBlur=26;ctx.shadowOffsetY=9;ctx.fillStyle='rgba(255,255,255,.965)';roundedRect(ctx,cardX,cardY,cardW,rh,28);ctx.fill();ctx.shadowColor='transparent';ctx.strokeStyle='#dfe6ef';ctx.lineWidth=2;roundedRect(ctx,cardX,cardY,cardW,rh,28);ctx.stroke();const accent=ctx.createLinearGradient(cardX,cardY,cardX,cardY+rh),accentColors=(vocals.length?vocals:['花海咲季']).map(v=>MEMBER_COLORS[v]||'#8aa0bf');accentColors.forEach((c,idx)=>accent.addColorStop(idx/Math.max(1,accentColors.length-1),c));ctx.fillStyle=accent;roundedRect(ctx,cardX,cardY,12,rh,28);ctx.fill();const scale=columns===1?Math.max(.86,Math.min(1.08,rh/176)):Math.max(.82,Math.min(1,rh/170));ctx.fillStyle='#526b8e';ctx.font=`900 ${Math.round((columns===1?32:28)*scale)}px "JetBrains Mono",monospace`;ctx.fillText(String(num).padStart(2,'0'),cardX+24,cardY+rh/2+10*scale);const art=Math.round((columns===1?116:100)*scale),ax=cardX+(columns===1?96:82),ay=cardY+(rh-art)/2;roundedRect(ctx,ax,ay,art,art,18);ctx.save();ctx.clip();if(img)ctx.drawImage(img,ax,ay,art,art);else{const pg=ctx.createLinearGradient(ax,ay,ax+art,ay+art);pg.addColorStop(0,'#dceaf3');pg.addColorStop(1,'#e5dcf5');ctx.fillStyle=pg;ctx.fillRect(ax,ay,art,art);ctx.fillStyle='#647a9a';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font=`900 ${Math.round(34*scale)}px sans-serif`;ctx.fillText('♪',ax+art/2,ay+art/2);ctx.textAlign='left';ctx.textBaseline='alphabetic'}ctx.restore();const tx=ax+art+24,rightPad=22,titleMax=cardX+cardW-tx-rightPad,titleSize=Math.round((columns===1?52:40)*scale);ctx.fillStyle='#17263d';if(columns===1&&showVocals){const reserve=Math.min(760,cardW*.42),max=titleMax-reserve,fit=fitTitleLines(ctx,i.title,max,2,titleSize,Math.round(34*scale)),titleCenter=showNotes&&i.memo?cardY+rh/2-18*scale:cardY+rh/2;drawTitleLines(ctx,fit,tx,titleCenter);if(showNotes&&i.memo){ctx.fillStyle='#6f7e92';ctx.font=`600 ${Math.round(23*scale)}px "Zen Kaku Gothic New",sans-serif`;ctx.textBaseline='middle';ctx.fillText(wrapLines(ctx,i.memo,max,1)[0]||'',tx,cardY+rh-24*scale);ctx.textBaseline='alphabetic'}if(vocals.length)drawVocalChips(ctx,cardX+cardW-24,cardY+rh/2,vocals,memberIconMap,scale)}else{const max=titleMax,fit=fitTitleLines(ctx,i.title,max,2,titleSize,Math.round(28*scale)),titleCenter=cardY+rh*(fit.lines.length>1?.30:.34);drawTitleLines(ctx,fit,tx,titleCenter);if(showVocals&&vocals.length)drawVocalChipsLeft(ctx,tx,cardY+rh*.73,vocals,memberIconMap,max,scale*.92);else if(showVocals&&!vocals.length){ctx.fillStyle='#8a97aa';ctx.font=`700 ${Math.round(22*scale)}px sans-serif`;ctx.fillText('歌唱メンバー未定',tx,cardY+rh*.75)}if(showNotes&&i.memo){ctx.fillStyle='#6f7e92';ctx.font=`600 ${Math.round(18*scale)}px sans-serif`;ctx.fillText(wrapLines(ctx,i.memo,max,1)[0]||'',tx,cardY+rh*.92)}}ctx.textBaseline='alphabetic'}
 let maxContentY=contentTop;for(let ci=0;ci<columnItems.length;ci++){let y=contentTop,x=contentX+ci*(colW+colGap);for(const i of columnItems[ci]){if(i.type==='song'){drawSong(i,x,y,colW);y+=rowH+14}else{drawBreak(i,x,y,colW);y+=partH}}maxContentY=Math.max(maxContentY,y)}
 const drawFooter=(target,targetH)=>{target.fillStyle='#78869a';target.font='700 24px "Zen Kaku Gothic New",sans-serif';target.textAlign='left';target.fillText('GAKUEN IDOLMASTER / SETLIST PREDICTION',pad+20,targetH-56);target.textAlign='right';target.fillText(columns===2?'2-COLUMN / MY SETLIST PREDICTION':'MY SETLIST PREDICTION',W-pad-20,targetH-56);target.textAlign='left'};
 if(exportHeightMode==='trim'){
  const minimumHeight=Math.max(pad*2+420,contentTop+260),trimmedHeight=Math.min(H,Math.ceil(Math.max(minimumHeight,maxContentY+112)));
  if(trimmedHeight<H){const output=document.createElement('canvas');output.width=W;output.height=trimmedHeight;const out=output.getContext('2d');out.fillStyle='#fbfaf7';out.fillRect(0,0,W,trimmedHeight);const outBg=out.createLinearGradient(0,0,W,trimmedHeight);outBg.addColorStop(0,'rgba(199,234,248,.54)');outBg.addColorStop(.46,'rgba(255,255,255,0)');outBg.addColorStop(1,'rgba(238,220,249,.50)');out.fillStyle=outBg;out.fillRect(0,0,W,trimmedHeight);out.save();roundedRect(out,pad,pad,W-pad*2,trimmedHeight-pad*2,46);out.clip();out.drawImage(canvas,0,0);out.restore();drawFooter(out,trimmedHeight);return output}
 }
 drawFooter(ctx,H);return canvas}

function setExportBusy(busy,label='画像を読み込んでいます…'){
 const modal=$('#slExportModal'),status=$('#slExportStatus');modal?.setAttribute('aria-busy',String(busy));
 if(status){status.hidden=!busy;const copy=status.querySelector('span');if(copy)copy.textContent=label}
 ['slRefreshPreview','slDlPng','slDlJpg','slDeviceSave'].forEach(id=>{const button=$('#'+id);if(button)button.disabled=busy});
}
async function refreshPreview(){
 if(previewTask)return previewTask;
 previewTask=(async()=>{setExportBusy(true);try{const canvas=await renderPosterCanvas();posterCanvas=canvas;posterDataUrl=canvas.toDataURL('image/png');const preview=$('#slPosterImg');preview.src=posterDataUrl;try{await preview.decode?.()}catch(_){}return true}catch(err){posterCanvas=null;posterDataUrl='';toast(err?.message||'画像生成に失敗しました');return false}finally{setExportBusy(false)}})();
 const result=await previewTask;previewTask=null;return result;
}
function triggerDownload(url,name){const a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove()}
function canvasBlob(canvas,type='image/png',quality=1){return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(new Error('画像を保存用データに変換できませんでした')),type,quality))}
function downloadBlob(blob,name){const url=URL.createObjectURL(blob);triggerDownload(url,name);setTimeout(()=>URL.revokeObjectURL(url),3000)}
async function ensurePosterCanvas(){if(posterCanvas)return true;return refreshPreview()}
async function download(kind){if(!ensureMinimumVocals(true)||!await ensurePosterCanvas())return;setExportBusy(true,'保存用画像を準備しています…');try{const jpg=kind==='jpg',blob=await canvasBlob(posterCanvas,jpg?'image/jpeg':'image/png',jpg ? 0.94 : 1);downloadBlob(blob,`setlist-prediction.${jpg?'jpg':'png'}`)}catch(error){toast(error?.message||'画像保存に失敗しました')}finally{setExportBusy(false)}}
async function saveToDevice(){if(!ensureMinimumVocals(true)||!await ensurePosterCanvas())return;setExportBusy(true,'端末保存用の画像を準備しています…');try{const blob=await canvasBlob(posterCanvas,'image/png',1),file=new File([blob],'setlist-prediction.png',{type:'image/png'});if(navigator.share&&(!navigator.canShare||navigator.canShare({files:[file]}))){await navigator.share({title:'セットリスト予想',files:[file]});toast('端末の保存画面を開きました')}else{downloadBlob(blob,file.name);toast('画像を端末に保存しました')}}catch(error){if(error?.name!=='AbortError')toast(error?.message||'端末への保存に失敗しました')}finally{setExportBusy(false)}}
function initEventPicker(){
 const hero=$('.sl-hero-copy');if(!hero)return;
 const wrap=document.createElement('div');wrap.className='sl-event-picker';
 const label=document.createElement('span');label.className='sl-event-picker-label';label.textContent='予想する公演';
 const trigger=document.createElement('button');trigger.type='button';trigger.id='slOpenEventPicker';trigger.className='sl-event-trigger';
 trigger.innerHTML='<span><strong>'+esc(activeEvent.series)+'</strong><small>'+esc([activeEvent.day,activeEvent.date,activeEvent.venue].filter(Boolean).join(' / '))+'</small></span><span aria-hidden="true">変更する ›</span>';
 trigger.addEventListener('click',()=>{renderEventPicker();openModal('slEventModal')});
 wrap.append(label,trigger);hero.insertBefore(wrap,hero.querySelector('.sl-event-facts'));
 const search=$('#slEventSearch'),list=$('#slEventList');
 const tabs=$$('[data-event-scope]');
 let scope='upcoming';
 const now=new Date();
 if(REGISTRY.dateStatus(activeEvent,now)==='held')scope='past';
 const updateTabs=()=>tabs.forEach(t=>{const on=t.dataset.eventScope===scope;t.classList.toggle('active',on);t.setAttribute('aria-pressed',String(on))});
 function renderEventPicker(){
  if(!list)return;
  updateTabs();
  const q=(search?.value||'').normalize('NFKC').trim().toLocaleLowerCase('ja-JP');
  const rows=ACTIVE_EVENTS.filter(e=>(scope==='all'||(scope==='upcoming'?REGISTRY.dateStatus(e,now)!=='held':REGISTRY.dateStatus(e,now)==='held'))&&(!q||[e.title,e.series,e.day,e.date,e.venue].join(' ').normalize('NFKC').toLocaleLowerCase('ja-JP').includes(q)));
  // Group by series, then by venue/date block. DAY1 always precedes DAY2.
  const groups=new Map();
  for(const e of rows){
   const key=e.seriesId||e.series;
   if(!groups.has(key))groups.set(key,{name:e.series,events:[]});
   groups.get(key).events.push(e);
  }
  const sorted=[...groups.values()].sort((x,y)=>{
   const first=g=>g.events.reduce((d,e)=>e.date<d?e.date:d,'9999-12-31');
   const last=g=>g.events.reduce((d,e)=>e.date>d?e.date:d,'0000-01-01');
   return scope==='past'?last(y).localeCompare(last(x)):first(x).localeCompare(first(y));
  });
  const dayOrder=e=>{const m=String(e.day||'').match(/DAY\\s*(\\d+)/i);return m?Number(m[1]):99};
  const cards=items=>items.sort((x,y)=>x.date.localeCompare(y.date)||dayOrder(x)-dayOrder(y)).map(e=>
   '<button type="button" class="sl-event-card'+(e.id===activeEvent.id?' selected':'')+'" data-pick-event="'+esc(e.id)+'" aria-current="'+(e.id===activeEvent.id?'true':'false')+'"><span class="sl-event-card-day">'+esc(e.day||'公演')+'</span><span class="sl-event-card-body"><strong>'+esc(e.date.replaceAll('-','.'))+'</strong><small>'+esc(e.venue||'会場未登録')+'</small></span><span class="sl-event-card-action">'+(e.id===activeEvent.id?'選択中':'選択')+'</span></button>'
  ).join('');
  const sections=sorted.map(g=>{
   const locations=new Map();
   for(const e of g.events){
    const venue=e.venue||'会場未登録';
    if(!locations.has(venue))locations.set(venue,[]);
    locations.get(venue).push(e);
   }
   const blocks=[...locations.entries()].sort((a,b)=>a[1][0].date.localeCompare(b[1][0].date));
   const body=blocks.map(([venue,items])=>'<div class="sl-event-venue"><div class="sl-event-venue-label"><strong>'+esc(venue)+'</strong><small>'+items.length+'公演</small></div><div class="sl-event-cards">'+cards(items)+'</div></div>').join('');
   return '<section class="sl-event-group"><header><strong>'+esc(g.name)+'</strong><span>'+g.events.length+'公演</span></header>'+body+'</section>';
  });
  list.innerHTML=sections.length?sections.join(''):'<p class="sl-event-empty">該当する公演はありません。</p>';
  $$('[data-pick-event]').forEach(btn=>btn.addEventListener('click',()=>{
   const id=btn.dataset.pickEvent;
   if(!REGISTRY.get(id))return;
   localStorage.setItem('setlist:selectedEvent',id);
   const next=new URL(location.href);next.searchParams.set('event',id);
   location.assign(next.toString());
  }));
 }
 tabs.forEach(t=>t.addEventListener('click',()=>{scope=t.dataset.eventScope;renderEventPicker()}));
 search?.addEventListener('input',renderEventPicker);
 const kicker=hero.querySelector('.sl-kicker');if(kicker)kicker.textContent='SETLIST PREDICTION';
 const heading=hero.querySelector('h1');if(heading)heading.textContent='セトリ予想';
 const intro=hero.querySelector('p');if(intro)intro.textContent='公演を選んで、自分だけのセットリストを予想しよう。';
 const facts=hero.querySelector('.sl-event-facts');if(facts)facts.innerHTML='<span>'+esc(FIXED_META.date)+'</span><b>'+esc(FIXED_META.venue)+'</b>';
 const fixed=$$('.sl-export-fixed, #slSettingsModal .sl-fixed-event');fixed.forEach(el=>{el.innerHTML='<small>公演情報</small><b>'+esc(FIXED_META.title)+'</b><span>'+esc(FIXED_META.date)+' / '+esc(FIXED_META.venue)+'</span>'});
}

function init(){
 // Bind critical controls first; a rendering failure must not disable the Add Song button.
 const addSong=$('#slAddSong');
 if(addSong)addSong.addEventListener('click',()=>{
  try{openModal('slSongModal')}catch(err){console.error('Add Song failed',err);alert('曲の選択画面を開けませんでした: '+err.message)}
 });
 const stages=[['公演選択',initEventPicker],['タイトル',formatStageTitle],['フィルター',renderFilters],['メモ',bindMeta],['公演情報',refreshMeta],['予想表示',render],['保存済み予想',renderSaved],['曲一覧',renderLibrary]];
 const errors=[];
 for(const [name,fn] of stages){try{fn()}catch(err){console.error('Setlist initialization: '+name,err);errors.push(name+': '+err.message)}}
 if(errors.length){const target=$('#slStageTitle');if(target)target.textContent='一部の表示を読み込めませんでした';const msg=document.createElement('div');msg.setAttribute('role','alert');msg.style.cssText='margin:12px 20px;padding:12px;background:#fff1f0;color:#802a2a;border-radius:8px;white-space:pre-wrap';msg.textContent='読み込みエラー: '+errors.join(' / ');$('#slSet')?.before(msg)}
 $('#slAddCustomSong')?.addEventListener('click',openCustomSongModal);$('#slCustomSongConfirm')?.addEventListener('click',addCustomSongFromModal);$('#slAddPart').addEventListener('click',()=>openModal('slPartModal'));$('#slSearch').addEventListener('input',renderLibrary);$('#slOpenSettings').addEventListener('click',()=>{refreshMeta();openModal('slSettingsModal')});$('#slOpenSaved').addEventListener('click',()=>{renderSaved();openModal('slSavedModal')});const resetBtn=$('#slReset');if(resetBtn){resetBtn.addEventListener('click',openResetConfirm);}$('#slSave').addEventListener('click',snapshot);$('#slOpenExport').addEventListener('click',()=>{if(!ensureMinimumVocals(true))return;posterCanvas=null;posterDataUrl='';$('#slExportNote').value=state.meta.memo||'';openModal('slExportModal');requestAnimationFrame(refreshPreview)});$$('[data-format]').forEach(b=>b.addEventListener('click',()=>{exportFormat=b.dataset.format;posterCanvas=null;$$('[data-format]').forEach(x=>x.classList.toggle('active',x===b));refreshPreview()}));$$('[data-height-mode]').forEach(b=>b.addEventListener('click',()=>{exportHeightMode=b.dataset.heightMode||'fixed';posterCanvas=null;$$('[data-height-mode]').forEach(x=>x.classList.toggle('active',x===b));refreshPreview()}));$('#slRefreshPreview').addEventListener('click',()=>{posterCanvas=null;refreshPreview()});$('#slDlPng').addEventListener('click',()=>download('png'));$('#slDlJpg').addEventListener('click',()=>download('jpg'));$('#slDeviceSave').addEventListener('click',saveToDevice);$('#slDeleteItem').addEventListener('click',deleteEditing);$$('[data-part]').forEach(b=>b.addEventListener('click',()=>addPart(b.dataset.part)));$$('[data-close]').forEach(b=>b.addEventListener('click',()=>closeModal(b.dataset.close)));$$('.sl-modal').forEach(m=>m.addEventListener('click',e=>{if(e.target===m)closeModal(m.id)}));document.addEventListener('click',e=>{const customToggle=e.target.closest('[data-toggle-custom-member]');if(customToggle){e.preventDefault();toggleCustomSongMember(customToggle.dataset.toggleCustomMember)}});document.addEventListener('pointerdown',e=>{if(!e.target.closest('.sl-item.swipe-open,.sl-break.swipe-open'))closeSwipeMenus()},{passive:true});document.addEventListener('touchmove',e=>{if(pointerDrag?.active||document.body.classList.contains('sl-drag-active'))e.preventDefault()},{passive:false,capture:true});document.addEventListener('selectstart',e=>{if(document.body.classList.contains('sl-drag-active')||e.target.closest('.sl-item,.sl-break'))e.preventDefault()},{passive:false});document.addEventListener('keydown',e=>{if(e.key==='Escape'){const open=$$('.sl-modal.open').at(-1);if(open)closeModal(open.id)}});window.__uxReady?.()}
document.readyState==='loading'?document.addEventListener('DOMContentLoaded',init):init();
})();
