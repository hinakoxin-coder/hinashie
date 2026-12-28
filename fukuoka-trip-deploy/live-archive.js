// BUILD: v5.54-fukui-day2-cache-bump-20260821
(()=>{'use strict';
const H=window.LIVE_HISTORY||{members:[],events:[]},MASTER=(window.SETLIST_SOURCE||{}).songs||[],ARCHIVE_META=(window.ARCHIVE_SONG_META||{}).songs||[];
// STEP 5: Archive performance details remain in LIVE_HISTORY; identity and
// public concert metadata come from the shared registry, keyed by stable ID.
const CONCERT_REGISTRY=window.LIVE_EVENT_REGISTRY;
if(CONCERT_REGISTRY){
 for(const event of H.events||[]){
  const canonical=CONCERT_REGISTRY.get(event.id);
  if(!canonical||canonical.actualSetlistId!==event.id)continue;
  event.series=canonical.series;
  event.seriesId=canonical.seriesId||event.seriesId;
  event.day=canonical.day;
  event.date=canonical.date;
  event.venue=canonical.venue||event.venue;
  event.sourceUrl=canonical.officialUrl||event.sourceUrl;
 }
}
// Share the same verified local portraits as the tier maker.
const TIER_PORTRAITS={
 saki:'jpg',temari:'jpg',kotone:'jpg',mao:'jpg',lilja:'jpg',china:'png',sumika:'png',
 hiro:'jpg',rinami:'jpg',ume:'jpg',misuzu:'png',sena:'png',tsubame:'jpg',kanae:'png'
};
for(const member of H.members||[]){
 const ext=TIER_PORTRAITS[member.id];
 if(ext)member.image='tier-assets/idol-'+member.id+'.'+ext;
}
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=(v='')=>String(v).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
function normalize(s=''){let v=String(s||'').normalize('NFKC').replace(/[?？]/g,'').replace(/\s*\(新曲\)\s*/g,' ').replace(/\s*\(short ver\.\)\s*/gi,' ').replace(/\s+(?:学園|765AS|ミリオン|シャニ|シンデレラ|SideM|IM@S|その他|塊魂|961プロ|ヴイアラ)$/,'').replace(/\s+/g,' ').trim();if(v.startsWith('ミラクルナナウ'))return 'ミラクルナナウ';return v.toLocaleLowerCase('en-US')}
const masterMap=new Map(MASTER.map(x=>[normalize(x.title),x]));
const archiveMetaMap=new Map(ARCHIVE_META.map(x=>[normalize(x.title),x]));
const songMaster=title=>masterMap.get(normalize(title));
function songMeta(title,row,ev){const key=normalize(title);let a=Object.assign({},archiveMetaMap.get(key)||{}),m=masterMap.get(key)||{};let versionApplied=false,appliedIndex=undefined;try{
    if(a.versions && row && ev){
      // Prefer matching by cast names: require the cast set to exactly match a defined lineup
      const actual = rowMembers(row,ev) || [];
      const actualCasts = new Set(actual.map(m=>m.cast));
      const fixed = FIXED_LINEUPS.get(normalize(title));
      if(Array.isArray(fixed) && fixed.length){
        for(let i=0;i<fixed.length;i++){
          const lineupNames = fixed[i]||[]; // lineup defined as idol or cast names
          const lineupCasts = lineupNames.map(name=>{const mem=H.members.find(x=>x.idol===name||x.cast===name);return mem?mem.cast:null}).filter(Boolean);
          if(lineupCasts.length && lineupCasts.length===actualCasts.size && lineupCasts.every(c=>actualCasts.has(c))){
            const v=a.versions[i];
            if(v){a=Object.assign({},a,v);versionApplied=true;appliedIndex=i}
            break;
          }
        }
      }
      // If no exact cast-match found, fallback to versions[1] if provided (per rule: use ② as default)
      if(!versionApplied && Array.isArray(a.versions) && a.versions[1]){
        a=Object.assign({},a,a.versions[1]);versionApplied=true;appliedIndex=1
      }
    }
  }catch(e){}
let image = a.image||m.image||''; // Central artwork metadata takes precedence; setlist is legacy fallback.
const streamUrl = a.streamUrl||m.streamUrl||'';
let videoUrl='';
// fallback for 修楽旅行 default jacket when master lacks image (syugaku_ryokou_jacket.png)
try{if(!image && normalize(title)===normalize('修楽旅行') && !versionApplied){image = 'syugaku_ryokou_jacket.png'}}catch(e){}
// If a version was applied but it didn't specify singer, try to derive singer from FIXED_LINEUPS for that title
let derivedSinger='';try{if(typeof appliedIndex!=='undefined' && (!a.singer || String(a.singer).trim()==='')){const fixed=FIXED_LINEUPS.get(normalize(title));if(Array.isArray(fixed) && fixed[appliedIndex]){derivedSinger = fixed[appliedIndex].join('・')}}}catch(e){}let videoType='';if(versionApplied){videoUrl = a.videoUrl||m.videoUrl||a.videoUrl||'';videoType = a.videoType || (m.videoUrl?'公式動画':'');}else{const archiveMv = Boolean(a.videoUrl&&a.videoType==='公式MV');videoUrl = a.videoUrl||m.videoUrl||'';videoType = archiveMv ? '公式MV' : (a.videoType||(m.videoUrl?'公式動画':''));}
const finalSinger = derivedSinger || a.singer || (m.suggested?m.suggested.join('・'): '');
return {title:a.title||m.title||title,category:a.category||m.category||'',image:image,lyrics:a.lyrics||m.lyrics||'',compose:a.compose||m.compose||'',arrange:a.arrange||m.arrange||'',singer:finalSinger,streamUrl:streamUrl,videoUrl:videoUrl,videoType:videoType}}
let mode='events',memberFilters=new Set(),sort='count-desc',catalog='gakumas',memberSort='total-desc',memberSongSort='count-desc';
const memberByCast=new Map(H.members.map(m=>[m.cast,m]));
const memberById=new Map(H.members.map(m=>[m.id,m]));
const FUKUOKA_IDS=new Set(H.fukuokaMemberIds||['saki','temari','kotone','hiro','tsubame']);
function eventMembers(ev){return (ev.participants||[]).map(c=>memberByCast.get(c)).filter(Boolean)}
function rowMembers(row,ev){const raw=String(row.performers||'');const text=raw.replace(/[（(](?:バックダンス|友情出演)[^）)]*[）)]/g,'');let ms;if(text.includes('全員')||text.trim()==='学園アイドルマスター')ms=eventMembers(ev);else ms=H.members.filter(m=>text.includes(m.cast)||text.includes(m.idol));const excluded=H.members.filter(m=>text.includes(m.cast+'を除く')||text.includes(m.idol+'を除く')||text.includes(m.cast+'を除')||text.includes(m.idol+'を除'));if(excluded.length)ms=ms.filter(m=>!excluded.includes(m));return [...new Map(ms.map(m=>[m.id,m])).values()]}
function performerDisplay(row,ev){const raw=String(row.performers||'').trim(),ms=rowMembers(row,ev);if(raw.includes('全員')||raw==='学園アイドルマスター'){if(ms.length===H.members.length)return '全員';return ms.length?ms.map(m=>m.idol).join('・'):raw}return raw}
function performancePosition(row){return row.positionLabel||`#${String(row.order).padStart(2,'0')}`}
function performanceFaces(ms){return ms.length?`<span class="la-inline-performers">${ms.map(m=>`<img src="${esc(m.image)}" alt="${esc(m.idol)}" title="${esc(m.idol)}" loading="lazy" referrerpolicy="no-referrer">`).join('')}</span>`:''}
const FIXED_LINEUPS=new Map([
 [normalize('冠菊'),[['葛城リーリヤ','花海咲季','藤田ことね']]],
 [normalize('キミとセミブルー'),[['有村麻央','紫雲清夏','姫崎莉波']]],
 [normalize('仮装狂騒曲'),[['月村手毬','篠澤広','倉本千奈']]],
 [normalize('White Night! White Wish!'),[['葛城リーリヤ','花海佑芽','藤田ことね']]],
 [normalize('ハッピーミルフィーユ'),[['篠澤広','十王星南','姫崎莉波']]],
 [normalize('雪解けに'),[['有村麻央','倉本千奈','月村手毬']]],
 [normalize('桜フォトグラフ'),[['葛城リーリヤ','紫雲清夏','花海咲季']]],
 // Support both small-kana and regular variants for this title so normalization mismatches won't break lineup detection
 [normalize('「ねえ、言っちゃうよ。」'),[['月村手毬','秦谷美鈴','十王星南']]],
 [normalize('「ねぇ、言っちゃうよ。」'),[['月村手毬','秦谷美鈴','十王星南']]],
 // 修楽旅行: 3つの分割ラインナップを定義。index 0 が ototoy のジャケットに対応
 [normalize('修楽旅行'),[['有村麻央','葛城リーリヤ','花海佑芽','姫崎莉波'],['花海咲季','月村手毬','藤田ことね','篠澤広','雨夜燕'],['倉本千奈','紫雲清夏','十王星南','秦谷美鈴']]],
 [normalize('がむしゃらに行こう！'),[['花海咲季','月村手毬','藤田ことね'],['葛城リーリヤ','倉本千奈','姫崎莉波'],['有村麻央','紫雲清夏','篠澤広'],['花海佑芽','秦谷美鈴','十王星南']]],
 [normalize('Howling over the World'),[['花海咲季','月村手毬','藤田ことね'],['葛城リーリヤ','倉本千奈','姫崎莉波'],['有村麻央','紫雲清夏','篠澤広'],['花海佑芽','秦谷美鈴','十王星南']]],
 [normalize('ミラクルナナウ'),[['花海咲季','月村手毬','藤田ことね'],['葛城リーリヤ','倉本千奈','姫崎莉波'],['有村麻央','紫雲清夏','篠澤広'],['花海佑芽','秦谷美鈴','十王星南']]],
 [normalize('ENDLESS DANCE'),[['花海咲季','月村手毬','藤田ことね'],['葛城リーリヤ','倉本千奈','姫崎莉波'],['有村麻央','紫雲清夏','篠澤広'],['花海佑芽','秦谷美鈴','十王星南']]]
]);
function isAllMemberSong(title){const key=normalize(title),m=masterMap.get(key)||{},a=archiveMetaMap.get(key)||{};return m.allMembers===true||m.groupSection==='全体曲'||m.category==='全体'||a.category==='全体'}
function regularLineups(title){const key=normalize(title),fixed=FIXED_LINEUPS.get(key);if(fixed)return fixed.map(names=>names.map(name=>H.members.find(x=>x.idol===name||x.cast===name)).filter(Boolean));const a=archiveMetaMap.get(key)||{},m=masterMap.get(key)||{},raw=String(a.singer||'');let ms=H.members.filter(x=>raw.includes(x.idol)||raw.includes(x.cast));if(!ms.length&&Array.isArray(m.suggested)&&m.suggested.length&&Number(m.slotCount||0)===m.suggested.length)ms=H.members.filter(x=>m.suggested.includes(x.idol)||m.suggested.includes(x.cast));ms=[...new Map(ms.map(x=>[x.id,x])).values()];return ms.length?[ms]:[]}
function regularMembers(title){return regularLineups(title)[0]||[]}
function outsideGakumasPerformerText(row){let t=String(row.performers||'').replace(/[（(](?:バックダンス|友情出演)[^）)]*[）)]/g,'');for(let i=0;i<2;i++)t=t.replace(/([^,，、\/（）()]+)[（(]([^）)]*)[）)]/g,(all,label,inside)=>H.members.some(m=>inside.includes(m.idol)||inside.includes(m.cast))?inside:all);for(const m of H.members)t=t.split(m.idol).join('').split(m.cast).join('');t=t.replace(/(?:初星バンド(?:\s*&\s*初星ブラスバンド)?|初星ブラスバンド|アコースティックギター|会場&配信&LVのプロデューサー|会場|配信|LV|プロデューサー|全員|学園アイドルマスター|And You!!)/gi,'');t=t.replace(/(?:を除く|を除|from初星学園|from 初星学園|役)/g,'');return t.replace(/[\s,，、\/\\:：;；&＆+＋・.。!！?？※＊*()（）\[\]【】「」『』<>＜＞=_\-–—0-9]+/g,'').trim()}
function isNonRegularPerformance(row,ev){if(isAllMemberSong(row.title))return false;const lineups=regularLineups(row.title);if(!lineups.length)return false;const actual=rowMembers(row,ev),actualIds=new Set(actual.map(m=>m.id));const exact=lineups.some(lineup=>lineup.length===actualIds.size&&lineup.every(m=>actualIds.has(m.id)));return !exact||Boolean(outsideGakumasPerformerText(row))}
function altVocalBadge(row,ev){if(!isNonRegularPerformance(row,ev))return '';const lineups=regularLineups(row.title),label=lineups.length?lineups.map(xs=>xs.map(m=>m.idol).join('・')).join(' / '):String(songMeta(row.title).singer||'');return `<span class="la-alt-vocal" title="正規歌唱：${esc(label)}" aria-label="正規メンバー以外を含む披露"><i>◆</i>別歌唱</span>`}
function isRelevant(row,ev){return rowMembers(row,ev).some(m=>FUKUOKA_IDS.has(m.id))}
function imageTag(title,cls='',row,ev){const meta=songMeta(title,row,ev);const src=meta.image||'';if(!src)return `<span class="${cls}">♪</span>`;return `<img class="${cls}" src="${esc(src)}" alt="${esc(title)}" loading="lazy" referrerpolicy="no-referrer" onerror="if(!this.dataset.retry){this.dataset.retry='1';this.src='https://wsrv.nl/?url='+encodeURIComponent(this.src)+'&amp;w=500&amp;h=500&amp;fit=cover';}else{this.replaceWith(Object.assign(document.createElement('span'),{className:this.className,textContent:'♪'}))}">`}
function faces(ms,size='mini'){return `<div class="la-song-faces">${ms.map(m=>`<img class="la-mini-face" src="${esc(m.image)}" alt="${esc(m.idol)}" title="${esc(m.idol)}" loading="lazy" referrerpolicy="no-referrer">`).join('')}</div>`}
function historyIndex(){const map=new Map();for(const ev of H.events){for(const row of ev.setlist){const key=normalize(row.title),master=songMaster(row.title),display=master?.title||(key==='ミラクルナナウ'?'ミラクルナナウ(゜∀゜)！':key||row.title);if(!map.has(key))map.set(key,{title:display,items:[],members:new Set()});const rec=map.get(key);const ms=rowMembers(row,ev);ms.forEach(m=>rec.members.add(m.id));rec.items.push({event:ev,row,members:ms})}}return map}
const HISTORY=historyIndex();
// Include released Gakumas songs even when no live performance has been recorded.
for(const song of ARCHIVE_META){const key=normalize(song.title);if(!HISTORY.has(key))HISTORY.set(key,{title:song.title,items:[],members:new Set()});}
const GAKUMAS_KEYS=new Set([...MASTER,...ARCHIVE_META].map(x=>normalize(x.title)));
const OTHER_BRAND_KEYS=new Set(['VOY@GER','CRYST@LOUD','GO MY WAY!!','READY!!','エージェント夜を往く'].map(normalize));
const isGakumasKey=key=>GAKUMAS_KEYS.has(normalize(key))&&!OTHER_BRAND_KEYS.has(normalize(key));
function relevantRows(ev){return ev.setlist.filter(row=>isRelevant(row,ev))}
function shortSeriesName(series=''){
 return String(series)
  .replace(/^学園アイドルマスター\s*/, '')
  .replace(/^THE IDOLM@STER\s*/, '')
  .trim();
}
function eventFamily(ev){
 const s=String(ev.series||'');
 // Recognize the LIVE TOUR "標" series and group it under a dedicated family
 if(s.includes('LIVE TOUR -標')||s.includes('LIVE TOUR -標-'))return {key:'shirube',order:9,kicker:'LIVE TOUR -標',title:shortSeriesName(s),tone:'tour'};
 if(s.includes('IDOL WORLD SUPER FESTIVAL 2026'))return {key:'iwsf',order:1,kicker:'IDOL WORLD SUPER FESTIVAL 2026',title:'IDOL WORLD SUPER FESTIVAL 2026',tone:'iwsf'};
 if(s.includes('The 2nd Period'))return {key:'second',order:2,kicker:'THE 2ND PERIOD',title:'The 2nd Period',tone:'second'};
 if(s.includes('初星音楽祭'))return {key:'musicfestival',order:3,kicker:'HATSUBOSHI MUSIC FESTIVAL',title:'初星音楽祭',tone:'music'};
 if(s.includes('クラス対抗初星大運動会'))return {key:'undokai',order:4,kicker:'HATSUBOSHI SPORTS FESTIVAL',title:'クラス対抗初星大運動会',tone:'sports'};
 if(s.includes('M@STERS OF IDOL WORLD 2025'))return {key:'moiw',order:5,kicker:'M@STERS OF IDOL WORLD',title:'M@STERS OF IDOL WORLD 2025',tone:'moiw'};
 if(s.includes('The 1st Period'))return {key:'first',order:6,kicker:'THE 1ST PERIOD',title:'The 1st Period',tone:'first'};
 if(s.includes('DEBUT LIVE 初 TOUR'))return {key:'debut',order:7,kicker:'DEBUT LIVE 初 TOUR',title:'DEBUT LIVE 初 TOUR',tone:'debut'};
 if(s.includes('MASTER EXPO'))return {key:'expo',order:8,kicker:'MASTER EXPO',title:'MASTER EXPO',tone:'expo'};
 if(ev.external)return {key:'external',order:90,kicker:'GUEST / EXTERNAL PERFORMANCE',title:'ゲスト・外部公演',tone:'external'};
 return {key:'other',order:99,kicker:'OTHER LIVE',title:shortSeriesName(s)||'その他',tone:'other'};
}
function eventSubgroup(ev){
 const s=String(ev.series||'');
 if(s.includes('IDOL WORLD SUPER FESTIVAL 2026'))return 'MORE RE@LITY LIVE';
 if(ev.external)return s;
 if(s.includes('Hatsuboshi IDOL FESTIVAL'))return 'Hatsuboshi IDOL FESTIVAL';
 if(s.includes('H.I.F選抜試験'))return 'H.I.F選抜試験';
 if(s.includes('Spotlight Star'))return 'Spotlight Star';
 if(s.includes('Harmony Star'))return 'Harmony Star';
 const debut=s.match(/-(初声公演|初心公演|初恋公演|初陣公演)-/);
 if(debut)return debut[1];
 if(s.includes('エキスポステージ'))return '学園アイドルマスター エキスポミニライブ';
 // Special handling for LIVE TOUR -標-: prefer a region label (福井/福岡/岩手) when available
 if(s.includes('LIVE TOUR -標')||s.includes('LIVE TOUR -標-')){
   const id = String(ev.id||'').toLowerCase();
   if(id.includes('fukui')) return '福井公演';
   if(id.includes('fukuoka')) return '福岡公演';
   if(id.includes('iwate')||id.includes('iwate')) return '岩手公演';
   const v = String(ev.venue||'');
   if(v.includes('福岡')) return '福岡公演';
   if(v.includes('福井')) return '福井公演';
   if(v.includes('岩手')) return '岩手公演';
 }
 return shortSeriesName(s);
}
function eventDateRange(events){
 const dates=[...events].map(e=>e.date).sort();
 if(!dates.length)return '';
 const fmt=d=>d.replaceAll('-','.');
 return dates[0]===dates.at(-1)?fmt(dates[0]):`${fmt(dates[0])} — ${fmt(dates.at(-1))}`;
}
function eventRowLabel(ev){return ev.day||'';}
function eventChronoRank(ev){
 const t=String(ev.day||'');
 const day=t.match(/DAY\s*(\d+)/i);
 if(day)return Number(day[1])*10;
 if(t.includes('昼'))return 10;
 if(t.includes('夜'))return 20;
 return 50;
}
function compareEventsChronologically(a,b){
 const dateDiff=Date.parse(a.date)-Date.parse(b.date);
 if(dateDiff)return dateDiff;
 const rankDiff=eventChronoRank(a)-eventChronoRank(b);
 if(rankDiff)return rankDiff;
 return String(a.day||'').localeCompare(String(b.day||''),'ja');
}
function historyGroupName(ev){
 const fam=eventFamily(ev),sub=eventSubgroup(ev);
 if(fam.key==='debut')return `${fam.title} / ${sub}`;
 if(fam.key==='second'||fam.key==='first')return `${fam.title} / ${sub}`;
 return fam.title;
}
function yearGroupedHistory(items){
 const years=new Map();
 for(const item of items){
  const year=item.event.date.slice(0,4);
  if(!years.has(year))years.set(year,new Map());
  const groups=years.get(year),name=historyGroupName(item.event);
  if(!groups.has(name))groups.set(name,[]);
  groups.get(name).push(item);
 }
 return years;
}
function eventFaces(ev){const ms=eventMembers(ev),max=4,shown=ms.slice(0,max);if(!shown.length)return ev.external?`<span class="la-event-external">学マス楽曲披露</span>`:'';return `<span class="la-event-participants">${shown.map(m=>`<img src="${esc(m.image)}" alt="${esc(m.idol)}" title="${esc(m.idol)}" loading="lazy" referrerpolicy="no-referrer">`).join('')}${ms.length>max?`<i>+${ms.length-max}</i>`:''}</span>`}
function youtubeEmbed(url=''){try{const u=new URL(url,location.href);let id='';if(u.hostname.includes('youtu.be'))id=u.pathname.slice(1);else if(u.hostname.includes('youtube.com'))id=u.searchParams.get('v')||u.pathname.match(/\/(?:embed|shorts)\/([^/?]+)/)?.[1]||'';return id?`https://www.youtube.com/embed/${id}`:''}catch(_){return ''}}
function renderStats(){const unique=HISTORY.size,total=H.events.reduce((n,e)=>n+e.setlist.length,0);$('#laHeroStats').innerHTML=`<div class="la-stat"><small>REGISTERED LIVE</small><b>${H.events.length}</b><span>収録公演</span><span class="la-stat-coverage">${esc(H.coverageLabel)}</span></div><div class="la-stat"><small>PERFORMANCES</small><b>${total}</b><span>セットリスト枠</span></div><div class="la-stat"><small>UNIQUE SONGS</small><b>${unique}</b><span>登録楽曲</span></div>`;}
function renderMissingVideoTimes(){
 const grid=$('#laEventGrid'),parent=grid?.parentElement;if(!parent)return;
 let section=parent.querySelector('#laMissingVideoTimes');
 const missing=H.events.filter(ev=>window.LIVE_VIEWING_VIDEOS?.[ev.id]&&!window.LIVE_VIEWING_VALID?.(ev.id));
 if(!missing.length){section?.remove();return}
 if(!section){section=document.createElement('section');section.id='laMissingVideoTimes';section.className='la-event-family';section.setAttribute('aria-label','映像あり・時間未登録の公演');grid.before(section)}
 section.innerHTML=`<header class="la-event-family-head"><div><small>VIDEO CHAPTERS / TODO</small><h3>映像あり・時間未登録</h3></div><span>${missing.length}公演</span></header><div class="la-event-list">${missing.map(ev=>`<a class="la-event-row has-video" href="?watch=${encodeURIComponent(ev.id)}"><span class="la-event-date"><b>${esc(ev.date.slice(5).replace('-','.'))}</b><small>${esc(ev.date.slice(0,4))}</small></span><span class="la-event-row-main"><b>${esc(ev.series)} ${esc(ev.day)}</b><small>動画登録済み・チャプター時刻未登録</small></span><span class="la-event-row-meta"><span class="la-video-badge">映像あり</span><b>時間未登録</b></span><span class="la-event-arrow">›</span></a>`).join('')}</div>`;
}
function renderEventCards(){
	const grid=$('#laEventGrid');
 renderMissingVideoTimes();
	const sourceEvents=H.events;
	const families=new Map();
	for(const ev of sourceEvents){const f=eventFamily(ev);if(!families.has(f.key))families.set(f.key,{...f,events:[]});families.get(f.key).events.push(ev)}
	let groups=[...families.values()];
	groups.sort((a,b)=>{
		const maxDate=a.events.reduce((m,e)=>Math.max(m,Date.parse(e.date)),0);
		const maxDateB=b.events.reduce((m,e)=>Math.max(m,Date.parse(e.date)),0);
		return maxDateB - maxDate || a.order - b.order;
	});
	$('#laEventCount').textContent=`${sourceEvents.length}公演 / ${groups.length} SERIES`;
	if(!sourceEvents.length){grid.innerHTML='<div class="la-empty"><b>該当する公演がありません</b></div>';return}
	grid.innerHTML=groups.map(group=>{
	 const subgroups=new Map();
	 const groupComparator = (a,b)=>compareEventsChronologically(b,a);
	 group.events.sort(groupComparator);
	 group.events.forEach(ev=>{const sub=eventSubgroup(ev);if(!subgroups.has(sub))subgroups.set(sub,[]);subgroups.get(sub).push(ev)});
	 for(const events of subgroups.values())events.sort((a,b)=>compareEventsChronologically(a,b));
	 const subMarkup=[...subgroups.entries()].map(([sub,events])=>`<div class="la-event-subgroup"><div class="la-event-subhead"><b>${esc(sub)}</b><span>${events.length}公演</span></div><div class="la-event-list">${events.map(ev=>{return `<button class="la-event-row ${ev.external?'external':''} ${window.LIVE_VIEWING_VIDEOS?.[ev.id]?'has-video':''}" data-event="${ev.id}"><span class="la-event-date"><b>${ev.date.slice(5).replace('-','.')}</b><small>${ev.date.slice(0,4)}</small></span><span class="la-event-row-main"><b>${esc(eventRowLabel(ev))}</b><small>${ev.venue?esc(ev.venue):'会場情報なし'}</small></span>${eventFaces(ev)}<span class="la-event-row-meta">${window.LIVE_VIEWING_VIDEOS?.[ev.id]?`<span class="la-video-badge" aria-label="ライブ映像あり"><svg viewBox="0 0 24 24" width="13" height="13" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="m10 8 6 4-6 4z" fill="currentColor"/></svg> 映像あり</span>`:''}<b>${ev.partial?`${ev.setlist.length}曲収録`:`${ev.setlist.length}曲`}</b><small>${ev.external?'外部公演':`${ev.setlist.length}曲収録`}</small></span><span class="la-event-arrow">›</span></button>`}).join('')}</div></div>`).join('');
	 return `<section class="la-event-family tone-${group.tone}"><header class="la-event-family-head"><div><small>${esc(group.kicker)}</small><h3>${esc(group.title)}</h3><p>${esc(eventDateRange(group.events))}</p></div><span>${group.events.length} LIVE</span></header><div class="la-event-family-body">${subMarkup}</div></section>`;
	}).join('');
	$$('[data-event]').forEach(b=>b.addEventListener('click',()=>openEvent(b.dataset.event)));
}

function updateSongFilterReset(){
 const b=$('#laFilterReset');if(!b)return;
 const q=($('#laSearch')?.value||'').trim();
 const active=Boolean(q)||memberFilters.size>0||catalog!=='gakumas';
 b.disabled=!active;b.classList.toggle('active',active);
}
function resetSongFilters(){
 memberFilters.clear();catalog='gakumas';const search=$('#laSearch');if(search)search.value='';
 renderCatalogButtons();renderMemberFilter();renderSongs();renderMemberStats();updateSongFilterReset();
}
function renderMemberFilter(){
 const w=$('#laMemberFilter');
 const members=H.members;
 const allowed=new Set(members.map(m=>m.id));
 memberFilters=new Set([...memberFilters].filter(id=>allowed.has(id)));
 const selected=[...memberFilters];
 w.innerHTML=`<div class="la-member-filter-head"><div><b>歌唱メンバー</b><small>複数選択可・選んだ全員が同じ披露に参加</small></div>${selected.length?`<span>${selected.length}人選択</span>`:''}</div><div class="la-member-filter-buttons"><button class="${selected.length===0?'active':''}" data-member="all"><span class="la-filter-all">ALL</span>指定なし</button>${members.map(m=>`<button class="${memberFilters.has(m.id)?'active':''}" data-member="${m.id}" aria-pressed="${memberFilters.has(m.id)}"><img src="${esc(m.image)}" alt="">${esc(m.idol)}</button>`).join('')}</div>`;
 w.querySelectorAll('[data-member]').forEach(b=>b.addEventListener('click',()=>{const id=b.dataset.member;if(id==='all')memberFilters.clear();else if(memberFilters.has(id))memberFilters.delete(id);else memberFilters.add(id);renderMemberFilter();renderSongs();updateSongFilterReset()}));
 updateSongFilterReset();
}
function songRows(){
 const q=($('#laSearch')?.value||'').trim().toLowerCase();let list=[...HISTORY.values()];

 if(catalog==='gakumas')list=list.filter(r=>isGakumasKey(r.title));
 if(memberFilters.size){const selected=[...memberFilters];list=list.filter(r=>r.items.some(item=>selected.every(id=>item.members.some(m=>m.id===id))))}
 if(q)list=list.filter(r=>r.title.toLowerCase().includes(q));
 const latestDate=r=>r.items.length?Math.max(...r.items.map(x=>Date.parse(x.event.date))):0;
 list.sort((a,b)=>{
  if(sort==='count-asc')return a.items.length-b.items.length||a.title.localeCompare(b.title,'ja');
  if(sort==='latest-desc')return latestDate(b)-latestDate(a)||a.title.localeCompare(b.title,'ja');
  if(sort==='latest-asc')return latestDate(a)-latestDate(b)||a.title.localeCompare(b.title,'ja');
  return b.items.length-a.items.length||a.title.localeCompare(b.title,'ja');
 });
 return list;
}
function renderSongs(){const grid=$('#laSongGrid'),list=songRows();$('#laSongCount').textContent=`${list.length} SONGS`;if(!list.length){grid.innerHTML='<div class="la-empty"><b>該当する楽曲がありません</b>表示範囲や検索条件を変えてください。</div>';return}grid.innerHTML=list.map(rec=>{const latest=[...rec.items].sort((a,b)=>Date.parse(b.event.date)-Date.parse(a.event.date))[0],ms=[...rec.members].map(id=>memberById.get(id)).filter(Boolean);const display=songMeta(rec.title).title||rec.title;return `<button class="la-song-card" data-song="${esc(normalize(rec.title))}"><span class="la-art">${imageTag(rec.title)}</span><span class="la-song-copy"><small>${ms.length?ms.map(m=>m.idol).join(' / '):'ALL SONGS'}</small><b>${esc(display)}</b><span class="la-song-last">${latest?`最終 ${latest.event.date.replaceAll('-','.')} / ${latest.event.day}`:'ライブ披露履歴なし'}</span>${faces(ms)}</span><span class="la-song-count"><strong>${rec.items.length}</strong><small>披露</small></span></button>`}).join('');$$('[data-song]').forEach(b=>b.addEventListener('click',()=>openSong(b.dataset.song)))}
let archiveModalScrollLocked=false,archiveModalUsesSharedLock=false;
function releaseArchiveModalLock(){
 document.documentElement.classList.remove('la-modal-lock');
 document.body.classList.remove('la-modal-lock');
 if(archiveModalUsesSharedLock&&window.FukuokaUX?.unlockPageScroll)window.FukuokaUX.unlockPageScroll();
 archiveModalUsesSharedLock=false;archiveModalScrollLocked=false;
}
function repairArchiveModalLock(){if(!$('.la-modal.open'))releaseArchiveModalLock()}
function syncModalLock(){
 const on=Boolean($('.la-modal.open'));
 if(!on){releaseArchiveModalLock();return;}
 document.documentElement.classList.add('la-modal-lock');
 document.body.classList.add('la-modal-lock');
 if(archiveModalScrollLocked)return;
 archiveModalScrollLocked=true;
 archiveModalUsesSharedLock=Boolean(window.FukuokaUX?.lockPageScroll);
 if(archiveModalUsesSharedLock)window.FukuokaUX.lockPageScroll();
}
function openModal(id){$$('.la-modal.open').forEach(m=>{if(m.id!==id){m.classList.remove('open');m.setAttribute('aria-hidden','true')}});const e=$('#'+id);e.classList.add('open');e.setAttribute('aria-hidden','false');syncModalLock()}
function closeModal(id){const e=$('#'+id);if(!e)return;try{const iframes=e.querySelectorAll('iframe');iframes.forEach(f=>{try{f.src=''}catch(_){}});const media=e.querySelectorAll('video,audio');media.forEach(m=>{try{m.pause();m.currentTime=0}catch(_){}});}catch(_){ }e.classList.remove('open');e.setAttribute('aria-hidden','true');syncModalLock();if(id==='laSongModal'&&new URLSearchParams(location.search).get('embedSong')==='1'&&window.parent!==window)window.parent.postMessage({type:'archive-song-close'},location.origin)}
function openEvent(id){
 const ev=H.events.find(e=>e.id===id);if(!ev)return;let encore=false;
 const rows=ev.setlist.map((row,idx)=>{let divider='';if(row.encore&&!encore){encore=true;divider='<tr class="la-set-section"><td colspan="3"><span>ENCORE</span></td></tr>'}const ms=rowMembers(row,ev),memberFaces=performanceFaces(ms),display=songMeta(row.title)?.title||row.title,alt=altVocalBadge(row,ev);const jacket=imageTag(row.title,'la-jacket-img',row,ev);return `${divider}<tr class="la-set-table-row" data-event-song="${esc(normalize(row.title))}" data-row-index="${idx}" tabindex="0" role="button" aria-label="${esc(display)}の披露履歴を見る"><td class="la-table-no"><span>${esc(performancePosition(row))}</span></td><td class="la-table-song"><div class="la-song-row"><span class="la-jacket">${jacket}</span><div class="la-song-meta"><b>${esc(display)}</b>${alt}</div></div></td><td class="la-table-performer"><span class="la-performer-text">${esc(performerDisplay(row,ev))}</span>${memberFaces}</td></tr>`}).join('');
 const people=eventMembers(ev),peopleHtml=people.length?`<div class="la-detail-participants"><span>出演</span>${people.map(m=>`<div><img src="${esc(m.image)}" alt="${esc(m.idol)}"><b>${esc(m.idol)}</b></div>`).join('')}</div>`:ev.external?`<div class="la-detail-external">${esc(ev.externalLabel||'ゲスト・外部公演')}</div>`:'';
 $('#laEventDetail').innerHTML=`<div class="la-detail-hero"><small>${esc(ev.dateLabel)}${ev.venue?` / ${esc(ev.venue)}`:''}</small><h2>${esc(ev.series)} ${esc(ev.day)}</h2><div class="la-detail-stats"><span>${ev.partial?`${ev.setlist.length} SONG RECORDED`:`${ev.setlist.length} SONGS`}</span></div>${peopleHtml}${window.LIVE_VIEWING_VIDEOS?.[ev.id]?`<a class="lv-watch-link" href="?watch=${encodeURIComponent(ev.id)}">▶ ライブを視聴 <span>セットリストと一緒に見る →</span></a>`:''}</div><div class="la-set-table-wrap"><table class="la-set-table"><thead><tr><th>曲順</th><th>楽曲</th><th>歌唱</th></tr></thead><tbody>${rows}</tbody></table></div>`;
 $('#laEventDetail').querySelectorAll('[data-event-song]').forEach(row=>{const open=()=>openSong(row.dataset.eventSong,{returnEventId:ev.id,rowIndex:row.dataset.rowIndex});row.addEventListener('click',open);row.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open()}})});openModal('laEventModal')
}
function openSong(key,nav={}){
 const rec=HISTORY.get(key)||(nav.fallbackTitle?{title:nav.fallbackTitle,items:[],members:new Set()}:null);if(!rec)return;
 // sort performances first to determine a sensible default context (latest performance)
 const sorted=[...rec.items].sort((a,b)=>Date.parse(b.event.date)-Date.parse(a.event.date));
 const latest=sorted[0],first=sorted[sorted.length-1];
 let contextEvent=null,contextRow=null;
 if((nav.returnEventId!==undefined||nav.contextEventId!==undefined)&&nav.rowIndex!==undefined){
   contextEvent=H.events.find(e=>e.id===(nav.contextEventId||nav.returnEventId));
   if(contextEvent)contextRow=contextEvent.setlist[Number(nav.rowIndex)];
 } else {
   // No explicit context: use the latest recorded performance as context so versions are applied sensibly
   contextEvent = latest?.event || null;
   contextRow = latest?.row || null;
 }
 const meta=songMeta(rec.title,contextRow,contextEvent);
 const ms=[...rec.members].map(id=>memberById.get(id)).filter(Boolean);
 const years=yearGroupedHistory(sorted);
 const history=[...years.entries()].sort((a,b)=>Number(b[0])-Number(a[0])).map(([year,groups])=>{const yearCount=[...groups.values()].reduce((n,x)=>n+x.length,0);const groupHtml=[...groups.entries()].map(([name,items])=>`<section class="la-history-event-group"><header><b>${esc(name)}</b><span>${items.length}回</span></header><div>${items.map(x=>{const ims=rowMembers(x.row,x.event),alt=altVocalBadge(x.row,x.event),rowIndex=x.event.setlist.indexOf(x.row),seconds=window.LIVE_VIEWING_SONG_TIME?.(x.event.id,rowIndex),watchUrl=window.LIVE_VIEWING_VIDEOS?.[x.event.id]?`live-archive.html?watch=${encodeURIComponent(x.event.id)}${seconds!=null?`&t=${seconds}`:''}`:'';return `<div class="la-history-row"><span class="la-history-day"><b>${x.event.date.slice(5).replace('-','.')}</b><small>${esc(x.event.day)}</small></span><span class="la-history-performance"><span class="la-history-vocal-line"><b>${esc(performerDisplay(x.row,x.event))}</b>${alt}</span>${performanceFaces(ims)}${x.event.venue?`<small>${esc(x.event.venue)}</small>`:''}${watchUrl?`<a class="la-history-watch" href="${esc(watchUrl)}" target="_top">▶ この披露を見る</a>`:''}</span><span class="la-history-pos ${x.row.encore?'encore':''}">${esc(performancePosition(x.row))}${x.row.encore?'<small>EC</small>':''}</span></div>`}).join('')}</div></section>`).join('');return `<section class="la-history-year"><header class="la-history-year-head"><b>${year}</b><span>${yearCount}回披露</span></header>${groupHtml}</section>`}).join('');
 const hasInfo=meta.lyrics||meta.compose||meta.arrange||meta.streamUrl,embed=youtubeEmbed(meta.videoUrl||''),hasVideo=Boolean(embed);
 const info=`<div class="la-song-info"><div class="la-credit-cards"><div><small>作詞</small><b>${esc(meta.lyrics||'—')}</b></div><div><small>作曲</small><b>${esc(meta.compose||'—')}</b></div><div><small>編曲</small><b>${esc(meta.arrange||'—')}</b></div></div>${meta.singer?`<div class="la-original-singer"><small>ORIGINAL VOCAL</small><b>${esc(meta.singer)}</b></div>`:''}${meta.streamUrl?`<a class="la-stream-link" href="${esc(meta.streamUrl)}" target="_blank" rel="noopener"><span>♪</span><div><small>STREAMING / DOWNLOAD</small><b>配信サイトで聴く</b></div><i>↗</i></a>`:''}</div>`;
 const video=hasVideo?`<div class="la-song-video"><div class="la-video-label"><small>${esc(meta.videoType||'OFFICIAL VIDEO')}</small><b>${esc(meta.title)}</b></div><div class="la-youtube"><iframe src="${embed}" title="${esc(meta.title)} 動画" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe></div><a href="${esc(meta.videoUrl)}" target="_blank" rel="noopener">YouTubeで開く ↗</a></div>`:'';
 const chartCore=window.HATSUBOSHI_CHART_CORE, chartWeeks=window.HATSUBOSHI_CHART_DATA?.weeks||[],chartParam=new URLSearchParams(location.search).get('week');
 const chartWeek=chartParam?chartWeeks.find(w=>w.week===chartParam):[...chartWeeks].filter(w=>chartCore?.overallMode(w)).sort((a,b)=>b.week.localeCompare(a.week))[0];
 const ranking=chartCore&&chartWeek?['overall',...chartCore.IDS].map(id=>{const r=chartCore.rowsFor(chartWeek,id).find(x=>x.id===chartCore.key(rec.title));const label=id==='overall'?'参考総合':chartCore.SOURCES[id].name;const value=r?(id==='overall'?r.rank+'位 · '+r.value.toFixed(1)+'点':r.rank+(id==='apple'?'番目':'位')):'掲載なし・未集計';return `<div class="la-rank-cell"><small>${esc(label)}</small><b>${esc(value)}</b></div>`}).join(''):'';
 const rankingHtml=ranking?`<div class="la-ranking-content"><p>${esc(chartWeek.sources?.apple?.observedDate||chartWeek.week)} 確認時点の参考値</p><div class="la-ranking-grid">${ranking}</div><p>Apple Musicは確認できた上位100曲、JOYSOUNDは取得済み一覧を使用しています。週間再生数ではありません。</p><a href="music-directory.html?view=ranking" target="_top">人気ランキングを見る ↗</a></div>`:'<div class="la-ranking-content"><p>ランキングデータはまだありません。</p></div>';
 const tabs=`<div class="la-song-tabs">${hasInfo?'<button data-la-song-tab="info">楽曲情報</button>':''}${hasVideo?'<button data-la-song-tab="video">公式動画</button>':''}<button class="active" data-la-song-tab="history">披露履歴</button><button data-la-song-tab="ranking">人気ランキング</button></div>`;
 const back=nav.returnMemberId?`<button class="la-dialog-back" data-return-member="${esc(nav.returnMemberId)}">← メンバー別データに戻る</button>`:nav.returnEventId?`<button class="la-dialog-back" data-return-event="${esc(nav.returnEventId)}">← 公演セットリストに戻る</button>`:'';
 $('#laSongDetail').innerHTML=`${back}<div class="la-song-detail-head"><span class="la-art">${imageTag(rec.title,'',contextRow,contextEvent)}</span><div class="la-song-detail-copy"><small>SONG PERFORMANCE HISTORY</small><h2>${esc(meta.title||rec.title)}</h2><div class="la-song-bigstats"><span><b>${rec.items.length}</b> 回披露</span>${latest?`<span>最終 <b>${latest.event.date.replaceAll('-','.')}</b></span><span>初回 <b>${first.event.date.replaceAll('-','.')}</b></span>`:'<span>ライブ披露履歴なし</span>'}</div><div style="margin-top:12px">${faces(ms)}</div></div></div>${tabs}<div class="la-song-tab-panels"><section class="la-song-tab-panel" data-la-song-panel="ranking">${rankingHtml}</section><section class="la-song-tab-panel active" data-la-song-panel="history"><div class="la-history-list">${history||'<div class="la-empty">ライブ披露履歴はまだありません。</div>'}</div></section>${hasInfo?`<section class="la-song-tab-panel" data-la-song-panel="info">${info}</section>`:''}${hasVideo?`<section class="la-song-tab-panel" data-la-song-panel="video">${video}</section>`:''}</div>`;
 $('#laSongDetail').querySelectorAll('[data-la-song-tab]').forEach(b=>b.addEventListener('click',()=>{$('#laSongDetail').querySelectorAll('[data-la-song-tab]').forEach(x=>x.classList.toggle('active',x===b));$('#laSongDetail').querySelectorAll('[data-la-song-panel]').forEach(p=>p.classList.toggle('active',p.dataset.laSongPanel===b.dataset.laSongTab))}));
 if(nav.initialTab==='ranking'||nav.initialTab==='info')$('#laSongDetail [data-la-song-tab='+nav.initialTab+']')?.click();
 $('#laSongDetail [data-return-member]')?.addEventListener('click',e=>{const id=e.currentTarget.dataset.returnMember;closeModal('laSongModal');openMember(id)});
 $('#laSongDetail [data-return-event]')?.addEventListener('click',e=>{const id=e.currentTarget.dataset.returnEvent;closeModal('laSongModal');openEvent(id)});
 openModal('laSongModal');
}
function currentScopeMembers(){return H.members}
function memberStats(memberId){
 const songs=new Map(),events=new Set();let total=0;
 for(const ev of H.events){for(const row of ev.setlist){const key=normalize(row.title);if(catalog==='gakumas'&&!isGakumasKey(key))continue;const ms=rowMembers(row,ev);if(!ms.some(m=>m.id===memberId))continue;total++;events.add(ev.id);if(!songs.has(key))songs.set(key,{key,title:HISTORY.get(key)?.title||key,count:0,latest:'',items:[]});const rec=songs.get(key);rec.count++;rec.items.push({event:ev,row});if(!rec.latest||Date.parse(ev.date)>Date.parse(rec.latest))rec.latest=ev.date}}
 return {total,songs,events};
}
function renderCatalogButtons(){$$('[data-catalog-toggle]').forEach(b=>{const on=catalog==='gakumas';b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on));const label=b.querySelector('b'),small=b.querySelector('small');if(label)label.textContent='学マスの曲のみ';if(small)small.textContent=on?'ON・他ブランド曲を除外':'OFF・他ブランド曲も表示'})}
function setCatalog(next){repairArchiveModalLock();catalog=next||'all';renderCatalogButtons();renderSongs();renderMemberStats();updateSongFilterReset();repairArchiveModalLock()}
function renderMemberStats(){
 const grid=$('#laMemberStatsGrid');if(!grid)return;const members=currentScopeMembers();$('#laMemberCount').textContent=`${members.length} MEMBERS`;
 const data=members.map(m=>({member:m,stats:memberStats(m.id)}));
 data.sort((a,b)=>{if(memberSort==='total-asc')return a.stats.total-b.stats.total||a.member.idol.localeCompare(b.member.idol,'ja');if(memberSort==='songs-desc')return b.stats.songs.size-a.stats.songs.size||b.stats.total-a.stats.total;if(memberSort==='events-desc')return b.stats.events.size-a.stats.events.size||b.stats.total-a.stats.total;return b.stats.total-a.stats.total||a.member.idol.localeCompare(b.member.idol,'ja')});
 $$('[data-member-sort]').forEach(x=>x.classList.toggle('active',x.dataset.memberSort===memberSort));
 grid.innerHTML=data.map(({member:m,stats:st})=>`<button class="la-member-stat-card" data-member-stat="${m.id}" style="--member-color:${esc(m.color||'#7289ad')}"><span class="la-member-stat-face"><img src="${esc(m.image)}" alt="${esc(m.idol)}" loading="lazy" referrerpolicy="no-referrer"></span><span class="la-member-stat-copy"><small>${esc(m.cast)}</small><b>${esc(m.idol)}</b><span><strong>${st.total}</strong> 歌唱</span></span><span class="la-member-stat-data"><em><b>${st.songs.size}</b><small>楽曲</small></em><em><b>${st.events.size}</b><small>公演</small></em></span><i>›</i></button>`).join('');
 $$('[data-member-stat]').forEach(b=>b.addEventListener('click',()=>openMember(b.dataset.memberStat)));
}
function memberSongRowsHtml(id){
 const st=memberStats(id),songs=[...st.songs.values()];songs.sort((a,b)=>{if(memberSongSort==='count-asc')return a.count-b.count||a.title.localeCompare(b.title,'ja');if(memberSongSort==='latest-desc')return Date.parse(b.latest)-Date.parse(a.latest)||b.count-a.count;if(memberSongSort==='latest-asc')return Date.parse(a.latest)-Date.parse(b.latest)||b.count-a.count;return b.count-a.count||Date.parse(b.latest)-Date.parse(a.latest)||a.title.localeCompare(b.title,'ja')});return songs.map((r,n)=>`<button class="la-member-song-row" data-member-song="${esc(r.key)}"><span class="la-member-song-rank">${String(n+1).padStart(2,'0')}</span><span class="la-member-song-art">${imageTag(r.title)}</span><span class="la-member-song-copy"><b>${esc(r.title)}</b><small>最終 ${r.latest?esc(r.latest.replaceAll('-','.')):'—'}</small></span><span class="la-member-song-count"><b>${r.count}</b><small>回</small></span></button>`).join('')||'<div class="la-empty"><b>該当データがありません</b></div>';
}
function bindMemberSongRows(id){$('#laMemberDetail').querySelectorAll('[data-member-song]').forEach(b=>b.addEventListener('click',()=>{const key=b.dataset.memberSong;closeModal('laMemberModal');openSong(key,{returnMemberId:id})}));$('#laMemberDetail').querySelectorAll('[data-member-song-sort]').forEach(b=>b.addEventListener('click',()=>{memberSongSort=b.dataset.memberSongSort;$('#laMemberDetail').querySelectorAll('[data-member-song-sort]').forEach(x=>x.classList.toggle('active',x===b));const list=$('#laMemberDetail .la-member-song-list');if(list){list.innerHTML=memberSongRowsHtml(id);bindMemberSongRows(id)}}))}
function openMember(id){
 const m=memberById.get(id);if(!m)return;memberSongSort='count-desc';const st=memberStats(id);
 $('#laMemberDetail').innerHTML=`<div class="la-member-detail-head" style="--member-color:${esc(m.color||'#7289ad')}"><img src="${esc(m.image)}" alt="${esc(m.idol)}"><div><small>${esc(m.cast)} / MEMBER PERFORMANCE</small><h2>${esc(m.idol)}</h2><div class="la-member-detail-stats"><span><b>${st.total}</b>歌唱</span><span><b>${st.songs.size}</b>楽曲</span><span><b>${st.events.size}</b>公演</span></div></div></div><div class="la-member-song-head"><div><small>SONG BREAKDOWN</small><b>曲別の歌唱回数</b></div><span>${catalog==='gakumas'?'学マスの曲のみ・ON':'学マスの曲のみ・OFF'}</span></div><div class="la-member-song-sort"><button class="active" data-member-song-sort="count-desc">回数 多い</button><button data-member-song-sort="count-asc">回数 少ない</button><button data-member-song-sort="latest-desc">最終 新しい</button><button data-member-song-sort="latest-asc">最終 古い</button></div><div class="la-member-song-list">${memberSongRowsHtml(id)}</div>`;
 bindMemberSongRows(id);openModal('laMemberModal');
}
function setMode(v){repairArchiveModalLock();mode=v;$$('[data-mode]').forEach(b=>b.classList.toggle('active',b.dataset.mode===v));$$('[data-panel]').forEach(p=>p.classList.toggle('active',p.dataset.panel===v));if(v==='events')renderEventCards();if(v==='members')renderMemberStats();repairArchiveModalLock()}
function init(){repairArchiveModalLock();renderStats();renderEventCards();renderCatalogButtons();renderMemberFilter();renderSongs();renderMemberStats();updateSongFilterReset();$$('[data-member-sort]').forEach(b=>b.addEventListener('click',()=>{memberSort=b.dataset.memberSort;renderMemberStats()}));$$('[data-mode]').forEach(b=>b.addEventListener('click',()=>setMode(b.dataset.mode)));$$('[data-catalog-toggle]').forEach(b=>b.addEventListener('click',()=>setCatalog(catalog==='gakumas'?'all':'gakumas')));$$('[data-sort]').forEach(b=>b.addEventListener('click',()=>{sort=b.dataset.sort;$$('[data-sort]').forEach(x=>x.classList.toggle('active',x===b));renderSongs()}));$('#laSearch').addEventListener('input',()=>{renderSongs();updateSongFilterReset()});$('#laFilterReset')?.addEventListener('click',resetSongFilters);$$('[data-close]').forEach(b=>b.addEventListener('click',()=>closeModal(b.dataset.close)));$$('.la-modal').forEach(m=>m.addEventListener('click',e=>{if(e.target===m)closeModal(m.id)}));document.addEventListener('keydown',e=>{if(e.key==='Escape'){const m=$('.la-modal.open');if(m)closeModal(m.id)}});document.addEventListener('touchmove',e=>{if(!$('.la-modal.open'))return;if(!e.target.closest('.la-dialog'))e.preventDefault()},{passive:false});window.addEventListener('pageshow',repairArchiveModalLock);document.addEventListener('visibilitychange',()=>{if(!document.hidden)repairArchiveModalLock()});window.__uxReady?.()}
window.getArchiveWatchVisuals=(index,eventId)=>{const ev=H.events.find(e=>e.id===eventId),row=ev?.setlist?.[index];if(!row)return null;const base=row.title.replace(/\s*[（(](?:Piano|Orchestra)\s+ver\.?[）)]\s*$/i,'');const artTitle=songMeta(row.title,row,ev).image?row.title:base;return {art:imageTag(artTitle,'lv-art-img',row,ev),members:rowMembers(row,ev).map(m=>({name:m.idol,image:m.image}))}};
window.openArchiveWatchSong=(index,eventId)=>{const ev=H.events.find(e=>e.id===eventId);const row=ev?.setlist?.[index];if(row)openSong(normalize(row.title),{contextEventId:ev.id,rowIndex:index})};
const setup=()=>{init();const q=new URLSearchParams(location.search),id=q.get('event');if(id&&H.events.some(e=>e.id===id))openEvent(id);if(q.get('embedSong')==='1'&&q.get('song'))openSong(normalize(q.get('song')),{initialTab:q.get('tab'),fallbackTitle:q.get('song')})};
document.readyState==='loading'?document.addEventListener('DOMContentLoaded',setup):setup();
})();

