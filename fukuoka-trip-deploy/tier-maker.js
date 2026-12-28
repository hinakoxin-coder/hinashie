/* BUILD: v2.5-export-readiness-mobile-device-save-20260816 */
(() => {
  'use strict';

  const STORAGE_KEY = 'gakumasTierStudio:v1';
  const DEFAULT_LANES = ['ss', 's', 'a', 'b', 'c'];
  const TIER_PRESETS = [
    { key:'s5', label:'S5', color:'#f3cb61', colors:['#fff2a9','#80e8df','#72b8f5','#bd93ed','#f090b9','#ffb171','#fff2a9'], effect:'crown' },
    { key:'s4', label:'S4', color:'#8ddfd8', colors:['#8ee9d5','#77c4f2','#9c9bea','#e58fc8','#ffad7e','#f5df78','#8ee9d5'], effect:'aurora' },
    { key:'sss', label:'SSS', color:'#7acde0', colors:['#67d7d0','#70bbed','#9e97e8','#e28ac1','#f3a174','#ead66f','#67d7d0'], effect:'prism' },
    { key:'ss', label:'SS', color:'#c85f70' },
    { key:'s', label:'S', color:'#ce9138' },
    { key:'a', label:'A', color:'#3f88a8' },
    { key:'b', label:'B', color:'#6373aa' },
    { key:'c', label:'C', color:'#4f8f70' },
    { key:'d', label:'D', color:'#6e7b89' }
  ];
  const TIER_MAP = new Map(TIER_PRESETS.map(item => [item.key,item]));
  const MODE_META = {
    songs: { label:'楽曲', library:'配置する楽曲', title:'私の学マス楽曲ティア表', placeholder:'曲名・歌唱者で検索' },
    idols: { label:'アイドル', library:'配置するアイドル', title:'私の学マスアイドルティア表', placeholder:'アイドル名・声優名で検索' },
    cast: { label:'声優', library:'配置する声優', title:'私の学マス声優ティア表', placeholder:'声優名・役名で検索' }
  };
  const SONG_GROUPS = [
    { id:'all', label:'すべて' },
    { id:'main', label:'全体・校歌・ツアー' },
    { id:'solo', label:'ソロ曲' },
    { id:'unit', label:'ユニット・シーズン' },
    { id:'cover', label:'カバー・コラボ・越境' },
    { id:'other', label:'その他' }
  ];
  const PEOPLE_GROUPS = [
    { id:'all', label:'すべて' },
    { id:'hatsuboshi-idol', label:'初星学園 アイドル科' },
    { id:'kyokugetsu', label:'極月学園' },
    { id:'hatsuboshi-general', label:'初星学園 普通科' },
    { id:'hatsuboshi-teacher', label:'初星学園 教師' },
    { id:'100pro', label:'100プロ' },
    { id:'unknown', label:'所属不明' }
  ];
  const IDOL_ORDER = ['花海咲季','月村手毬','藤田ことね','有村麻央','葛城リーリヤ','倉本千奈','紫雲清夏','篠澤広','姫崎莉波','花海佑芽','秦谷美鈴','十王星南','雨夜燕'];
  const LOCAL_IDOL_IMAGES = {
    saki:'tier-assets/idol-saki.jpg', temari:'tier-assets/idol-temari.jpg', kotone:'tier-assets/idol-kotone.jpg',
    mao:'tier-assets/idol-mao.jpg', lilja:'tier-assets/idol-lilja.jpg', china:'tier-assets/idol-china.png',
    sumika:'tier-assets/idol-sumika.png', hiro:'tier-assets/idol-hiro.jpg', rinami:'tier-assets/idol-rinami.jpg',
    ume:'tier-assets/idol-ume.jpg', misuzu:'tier-assets/idol-misuzu.png', sena:'tier-assets/idol-sena.png', tsubame:'tier-assets/idol-tsubame.jpg'
  };
  const EXTRA_IDOL_ITEMS = [
    { id:'rinwa', name:'賀陽燐羽', cast:'浅見 香月', group:'kyokugetsu', focus:'50% 30%', zoom:1.08 },
    { id:'shion', name:'白草四音', cast:'田中 美海', group:'kyokugetsu', focus:'50% 35%', zoom:1.05 },
    { id:'nadeshiko', name:'藍井撫子', cast:'若井 友希', group:'kyokugetsu', focus:'50% 28%', zoom:1.08 },
    { id:'gekka', name:'白草月花', cast:'芹澤 優', group:'kyokugetsu', focus:'50% 28%', zoom:1.08 },
    { id:'yu', name:'真城優', cast:'村田 綾香', group:'hatsuboshi-general', focus:'50% 26%', zoom:1.08 },
    { id:'kanae', name:'氷渡香名江', cast:'安倍 彩野夏', group:'hatsuboshi-idol', focus:'50% 26%', zoom:1.08 },
    { id:'asari', name:'根緒 亜紗里', cast:'古賀 葵', group:'hatsuboshi-teacher', focus:'50% 30%', zoom:1.04 },
    { id:'murasame-shuka', name:'村雨 愁佳', cast:'', group:'100pro' },
    { id:'oboro', name:'おぼろ', cast:'', group:'100pro' },
    { id:'mizushima-serina', name:'水嶋 芹菜', cast:'', group:'100pro' },
    { id:'mystery-girl-100pro', name:'謎の少女', cast:'', group:'unknown' }
  ];
  const CAST_ITEMS = [
    { id:'aoi', name:'長月あおい', role:'花海咲季 役', group:'hatsuboshi-idol', image:'https://pbs.twimg.com/media/HKNlOafbwAE9luy?format=jpg&name=large', focus:'50% 42%', zoom:1.55 },
    { id:'nao', name:'小鹿なお', role:'月村手毬 役', image:'https://pbs.twimg.com/media/HKIaMJWbwAA7Uo0.jpg', focus:'50% 33%', zoom:1 },
    { id:'hikaru', name:'飯田ヒカル', role:'藤田ことね 役', image:'https://pbs.twimg.com/media/HKNtloVbcAAuM5p.jpg', focus:'50% 33%', zoom:1 },
    { id:'tsumugi', name:'七瀬つむぎ', role:'有村麻央 役', image:'https://pbs.twimg.com/media/HKNiWgabwAANMUw?format=jpg&name=large', focus:'50% 28%', zoom:1.08 },
    { id:'kana', name:'花岩香奈', role:'葛城リーリヤ 役', image:'https://pbs.twimg.com/media/HKIcUoIbMAAKnXI?format=jpg&name=large', focus:'50% 28%', zoom:1.08 },
    { id:'maito', name:'伊藤舞音', role:'倉本千奈 役', image:'https://pbs.twimg.com/media/HKIr3j_awAAUDjW?format=jpg&name=large', focus:'50% 29%', zoom:1.08 },
    { id:'miya', name:'湊みや', role:'紫雲清夏 役', image:'https://pbs.twimg.com/media/HKNtTfgagAAwG0x?format=jpg&name=large', focus:'50% 17%', zoom:1.48 },
    { id:'reina', name:'川村玲奈', role:'篠澤広 役', group:'hatsuboshi-idol', image:'https://pbs.twimg.com/media/HKIebpqagAAz-w0.jpg', focus:'50% 40%', zoom:1.82 },
    { id:'yuri', name:'薄井友里', role:'姫崎莉波 役', image:'https://pbs.twimg.com/media/HKIYJ3YawAAzDq6?format=jpg&name=large', focus:'50% 28%', zoom:1.08 },
    { id:'ayane', name:'松田彩音', role:'花海佑芽 役', group:'hatsuboshi-idol', image:'https://pbs.twimg.com/media/HKNsInTbAAAE340?format=jpg&name=large', focus:'50% 48%', zoom:1.72 },
    { id:'non', name:'春咲暖', role:'秦谷美鈴 役', group:'hatsuboshi-idol', image:'https://pbs.twimg.com/media/HKIZ-GKbcAAG16O?format=jpg&name=large', focus:'50% 23%', zoom:1.38 },
    { id:'mashiro', name:'陽高真白', role:'十王星南 役', group:'hatsuboshi-idol', image:'https://pbs.twimg.com/media/HKiF8n5bsAAHid4?format=jpg&name=large', focus:'50% 18%', zoom:1.38 },
    { id:'yukari', name:'天音ゆかり', role:'雨夜燕 役', group:'hatsuboshi-idol', image:'https://pbs.twimg.com/media/HKNkwrQacAE1OYv.jpg:large', focus:'50% 34%', zoom:1 },
    { id:'katsuki', name:'浅見 香月', role:'賀陽燐羽 役', group:'kyokugetsu', image:'https://pbs.twimg.com/media/Gzu1LHkbcAACw67.jpg', focus:'50% 30%', zoom:1.05 },
    { id:'minami', name:'田中 美海', role:'白草四音 役', group:'kyokugetsu', image:'tier-assets/cast-minami.webp', focus:'50% 25%', zoom:1.08 },
    { id:'yuki', name:'若井 友希', role:'藍井撫子 役', group:'kyokugetsu', image:'https://pbs.twimg.com/media/HKx-zgqbcAA7MUO?format=jpg&name=large', focus:'50% 25%', zoom:1.1 },
    { id:'serizawa', name:'芹澤 優', role:'白草月花 役', group:'kyokugetsu', image:'https://pbs.twimg.com/media/HNmJ_YzbwAA1Pns?format=jpg&name=large', focus:'50% 24%', zoom:1.1 },
    { id:'ayaka', name:'村田 綾香', role:'真城優 役', group:'hatsuboshi-general', image:'https://pbs.twimg.com/media/G1Ss81AbQAYoVyK?format=jpg&name=large', focus:'50% 27%', zoom:1.08 },
    { id:'ayanoka', name:'安倍 彩野夏', role:'氷渡香名江 役', group:'hatsuboshi-idol', image:'https://pbs.twimg.com/media/HKiS2mDbIAISvP_?format=jpg&name=large', focus:'50% 26%', zoom:1.08 },
    { id:'aoi-koga', name:'古賀 葵', role:'根緒 亜紗里 役', group:'hatsuboshi-teacher', image:'tier-assets/cast-aoi-koga.jpg', focus:'50% 25%', zoom:1.08 }
  ];
  CAST_ITEMS.forEach(item => { if (!item.group) item.group='hatsuboshi-idol'; });

  const ui = {};
  const transient = {
    activeLaneId:null,
    movingItemId:null,
    search:'',
    category:'all',
    dragItemId:null,
    nativeDragElement:null,
    pickerLaneId:null,
    pickerSelected:new Set(),
    pickerSearch:'',
    pickerCategory:'all',
    touchDrag:null,
    suppressClickUntil:0,
    saveTimer:0,
    previousFocus:null,
    exportUrl:'',
    exportCanvas:null,
    exportBlob:null,
    exportBusy:false
  };
  let dataByMode = { songs:[], idols:[], cast:[] };
  let itemMaps = { songs:new Map(), idols:new Map(), cast:new Map() };
  let state = loadState();
  const decodedImagePool = new Map();
  const exportImagePool = new Map();

  function deepClone(value) {
    if (typeof structuredClone === 'function') return structuredClone(value);
    return JSON.parse(JSON.stringify(value));
  }

  function uid(prefix='id') {
    if (window.crypto?.randomUUID) return `${prefix}-${window.crypto.randomUUID()}`;
    return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2,8)}`;
  }

  function cleanKey(value='') {
    return String(value).normalize('NFKC').replace(/[?？]/g,'').replace(/\s+/g,' ').trim().toLowerCase();
  }

  function exportProxyUrl(src,size=1000) {
    const value=String(src||'').trim();
    if(!/^https?:\/\//i.test(value))return value;
    return `https://wsrv.nl/?url=${encodeURIComponent(value)}&w=${size}&h=${size}&fit=cover&a=attention&output=png`;
  }

  function hashText(value='') {
    let hash = 2166136261;
    for (const char of value) {
      hash ^= char.charCodeAt(0);
      hash = Math.imul(hash,16777619);
    }
    return (hash >>> 0).toString(36);
  }

  function esc(value='') {
    return String(value).replace(/[&<>"]/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[char]));
  }

  function songGroup(category='') {
    const value = String(category);
    if (/ソロ|誕/.test(value)) return 'solo';
    if (/ユニット|クラス|シーズン/.test(value)) return 'unit';
    if (/カバー|コラボ|越境|外部|特典/.test(value)) return 'cover';
    if (/全体|校歌|ツアー|音楽祭/.test(value)) return 'main';
    return 'other';
  }

  function groupLabel(groupId) {
    return PEOPLE_GROUPS.find(group => group.id===groupId)?.label || SONG_GROUPS.find(group => group.id===groupId)?.label || 'その他';
  }

  function groupsForMode(mode=state.activeMode) {
    return mode==='songs' ? SONG_GROUPS : PEOPLE_GROUPS;
  }

  function presetFromValue(value='') {
    const normalized=cleanKey(value);
    return TIER_PRESETS.find(item=>item.key===normalized||cleanKey(item.label)===normalized) || null;
  }

  function makePresetLane(key) {
    const preset=TIER_MAP.get(key) || TIER_MAP.get('d');
    return { id:uid('lane'), tierKey:preset.key, label:preset.label, color:preset.color, items:[] };
  }

  function buildSongItems() {
    const setlist = Array.isArray(window.SETLIST_SOURCE?.songs) ? window.SETLIST_SOURCE.songs : [];
    const archive = Array.isArray(window.ARCHIVE_SONG_META?.songs) ? window.ARCHIVE_SONG_META.songs : [];
    const merged = new Map();
    const add = (source, priority) => {
      const title = String(source?.title || '').trim();
      if (!title) return;
      const key = cleanKey(title);
      const current = merged.get(key) || { key, order:merged.size, priority:-1 };
      const suggested = Array.isArray(source.suggested) ? source.suggested.filter(Boolean) : [];
      const singer = source.singer || suggested.join('・') || current.singer || '';
      merged.set(key, {
        ...current,
        title: priority >= current.priority ? title : current.title,
        category: source.category || current.category || 'その他',
        singer: singer || current.singer || '',
        image: (priority >= current.priority ? (source.image || current.image) : (current.image || source.image)) || '',
        note: source.note || current.note || '',
        priority:Math.max(priority,current.priority)
      });
    };
    setlist.forEach(song => add(song,2));
    archive.forEach(song => add(song,3));
    const releaseDates = window.HATSUBOSHI_RELEASE_DATES || {};
    const datesByKey = new Map(Object.entries(releaseDates).map(([title,date]) => [cleanKey(title),date]));
    const releaseOf = song => {
      const date = datesByKey.get(song.key);
      return typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : null;
    };
    return [...merged.values()].sort((a,b)=>{
      const da=releaseOf(a), db=releaseOf(b);
      if(da && db) return da.localeCompare(db) || a.title.localeCompare(b.title,'ja');
      if(da) return -1;
      if(db) return 1;
      return a.title.localeCompare(b.title,'ja');
    }).map(song => ({
      id:`song-${hashText(song.key)}`,
      mode:'songs',
      name:song.title,
      sub:song.singer || song.category,
      category:song.category,
      group: /^(L'Espoir|春と光)$/.test(song.title) ? 'solo' : songGroup(song.category),
      image:song.image || '',
      focus:'50% 50%',
      zoom:1
    }));
  }

  function buildIdolItems() {
    const source = window.IDOL_ICON_DATA || {};
    const existing=IDOL_ORDER.map(name => ({ name, ...(source[name] || {}) })).filter(item=>item.url).map(item => ({
      id:`idol-${item.id || hashText(item.name)}`,
      mode:'idols',
      name:item.name,
      sub:item.cast ? `${item.cast} 役` : '',
      category:'初星学園 アイドル科',
      group:'hatsuboshi-idol',
      image:LOCAL_IDOL_IMAGES[item.id] || item.url,
      focus:'50% 50%',
      zoom:1,
      accent:item.color || '#d4af37'
    }));
    const extra=EXTRA_IDOL_ITEMS.map(item=>({
      id:`idol-${item.id}`, mode:'idols', name:item.name, sub:item.cast ? `${item.cast} 役` : (item.id==='mystery-girl-100pro' ? '???' : ''),
      category:groupLabel(item.group), group:item.group, image:window.IDOL_EXTRA_ICON_DATA?.[item.name.replace(/\s+/g,'')] || '',
      focus:item.focus||'50% 50%', zoom:item.zoom||1, accent:'#d4af37'
    }));
    return [...existing,...extra];
  }

  function buildCastItems() {
    return CAST_ITEMS.map(item => ({
      id:`cast-${item.id}`,
      mode:'cast',
      name:item.name,
      sub:item.role,
      category:groupLabel(item.group),
      group:item.group,
      image:item.image,
      focus:item.focus,
      zoom:item.zoom
    }));
  }

  function makeDefaultDraft(mode) {
    return {
      title:MODE_META[mode].title,
      lanes:DEFAULT_LANES.map(key=>makePresetLane(key))
    };
  }

  function sanitizeDraft(draft,mode) {
    if (!draft || !Array.isArray(draft.lanes) || !draft.lanes.length) return makeDefaultDraft(mode);
    return {
      title:String(draft.title || MODE_META[mode].title).slice(0,60),
      lanes:draft.lanes.map((lane,index)=>{
        const preset=TIER_MAP.get(String(lane.tierKey||'')) || presetFromValue(lane.label);
        return {
          id:String(lane.id || uid('lane')),
          tierKey:preset?.key || 'custom',
          label:String(preset?.label || lane.label || `TIER ${index+1}`).slice(0,12),
          color:String(preset?.color || lane.color || '#8f7ee7'),
          items:Array.isArray(lane.items) ? [...new Set(lane.items.map(String))] : []
        };
      })
    };
  }

  function loadState() {
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null'); } catch (_) {}
    const activeMode = MODE_META[saved?.activeMode] ? saved.activeMode : 'songs';
    return {
      activeMode,
      drafts:{
        songs:sanitizeDraft(saved?.drafts?.songs,'songs'),
        idols:sanitizeDraft(saved?.drafts?.idols,'idols'),
        cast:sanitizeDraft(saved?.drafts?.cast,'cast')
      },
      saved:Array.isArray(saved?.saved) ? saved.saved.slice(0,50) : []
    };
  }

  function currentDraft() { return state.drafts[state.activeMode]; }
  function currentItems() { return dataByMode[state.activeMode]; }
  function currentMap() { return itemMaps[state.activeMode]; }

  function repairDraftItems() {
    Object.keys(MODE_META).forEach(mode => {
      const valid = itemMaps[mode];
      const used = new Set();
      state.drafts[mode].lanes.forEach(lane => {
        lane.items = lane.items.filter(id => valid.has(id) && !used.has(id) && used.add(id));
      });
    });
  }

  function cacheUI() {
    ['tierTitle','saveState','addLaneBtn','snapshotBtn','savedBtn','savedCount','resetBtn','exportBtn','boardShell','tierBoard','itemLibrary','libraryTitle','librarySummary','itemSearch','clearSearch','categoryRow','itemGrid','emptyState','toastRegion','laneModal','lanePresetGrid','customLaneName','customLaneColor','addCustomLaneBtn','itemPickerModal','itemPickerLaneName','itemPickerSearch','clearItemPickerSearch','itemPickerCategories','itemPickerGrid','itemPickerEmpty','itemPickerCount','confirmItemPicker','savedModal','savedList','exportModal','exportPreview','exportPreviewImage','exportProgress'].forEach(id => { ui[id] = document.getElementById(id); });
    ui.modeButtons = [...document.querySelectorAll('.tm-mode-switch [data-mode]')];
    ui.modals = [...document.querySelectorAll('.tm-modal')];
  }

  function persistSoon() {
    ui.saveState?.classList.add('is-saving');
    if (ui.saveState) ui.saveState.querySelector('span').textContent = '保存しています…';
    clearTimeout(transient.saveTimer);
    transient.saveTimer = window.setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_KEY,JSON.stringify(state));
        ui.saveState?.classList.remove('is-saving');
        if (ui.saveState) ui.saveState.querySelector('span').textContent = 'この端末に自動保存済み';
      } catch (_) {
        ui.saveState?.classList.remove('is-saving');
        if (ui.saveState) ui.saveState.querySelector('span').textContent = '保存容量を確認してください';
      }
    },180);
  }

  function placedIds() {
    return new Set(currentDraft().lanes.flatMap(lane=>lane.items));
  }

  function findLaneByItem(itemId) {
    return currentDraft().lanes.find(lane=>lane.items.includes(itemId)) || null;
  }

  function ensureActiveLane() {
    const lanes = currentDraft().lanes;
    if (!lanes.some(lane=>lane.id===transient.activeLaneId)) transient.activeLaneId = lanes[0]?.id || null;
    return lanes.find(lane=>lane.id===transient.activeLaneId) || lanes[0];
  }

  function imageMarkup(item,variant) {
    const style = `--item-focus:${esc(item.focus || '50% 50%')};--item-zoom:${Number(item.zoom)||1};${['idol-murasame-shuka','idol-oboro','idol-mizushima-serina'].includes(item.id)?'background:linear-gradient(145deg,#ffffff 0%,#f4fbff 42%,#dceff8 100%);':''}`;
    const fallbackClass = variant === 'library' || variant === 'picker' ? 'tm-library-item-fallback' : 'tm-tier-item-fallback';
    const fallback = `<span class="${fallbackClass}" aria-hidden="true">${esc(item.name)}</span>`;
    if (!item.image) return fallback;
    const immediate=variant==='tier'||variant==='picker';
    const loading=immediate?'eager':'lazy',decoding=variant==='tier'?'sync':'async';
    return `${fallback}<img src="${esc(item.image)}" alt="" loading="${loading}" decoding="${decoding}" referrerpolicy="no-referrer" onerror="if(!this.dataset.retry){this.dataset.retry='1';this.src='https://wsrv.nl/?url='+encodeURIComponent(this.src)+'&amp;w=500&amp;h=500&amp;fit=cover';}else{this.remove();}" style="${style}">`;
  }

  function tierItemMarkup(item) {
    return `<div class="tm-tier-item${transient.movingItemId===item.id?' is-moving':''}" role="button" tabindex="0" draggable="${!isTouchLayout()}" data-tier-item="${esc(item.id)}" data-item-name="${esc(item.name)}" title="${esc(item.name)}">
      <span class="tm-tier-item-visual">${imageMarkup(item,'tier')}</span>
      <button class="tm-tier-remove" type="button" data-remove-item="${esc(item.id)}" aria-label="${esc(item.name)}をレーンから外す">×</button>
    </div>`;
  }

  function itemSelector(attribute,itemId) {
    const value=window.CSS?.escape?window.CSS.escape(String(itemId)):String(itemId).replace(/["\\]/g,'\\$&');
    return `[${attribute}="${value}"]`;
  }

  function imagePoolKey(itemId) {
    return `${state.activeMode}:${itemId}`;
  }

  function rememberDecodedImage(image) {
    if(!image?.complete||image.naturalWidth<=0)return;
    const owner=image.closest?.('[data-tier-item],[data-library-item],[data-picker-item]');
    const itemId=owner?.dataset?.tierItem||owner?.dataset?.libraryItem||owner?.dataset?.pickerItem;
    if(itemId)decodedImagePool.set(imagePoolKey(itemId),image);
  }

  function attachImageFallback(root) {
    root?.querySelectorAll?.('img').forEach(img=>{
      if(img.complete&&img.naturalWidth>0)rememberDecodedImage(img);
      img.addEventListener('load',()=>rememberDecodedImage(img),{once:true});
      img.addEventListener('error',()=>{img.hidden=true;},{once:true});
    });
  }

  function captureDecodedImages(root,attribute) {
    const images=new Map();
    root?.querySelectorAll?.(`[${attribute}]`).forEach(element=>{
      const image=element.querySelector('img'),id=element.getAttribute(attribute);
      if(id&&image?.complete&&image.naturalWidth>0){images.set(id,image);decodedImagePool.set(imagePoolKey(id),image);}
    });
    return images;
  }

  function restoreDecodedImages(root,attribute,images) {
    root?.querySelectorAll?.(`[${attribute}]`).forEach(element=>{
      const id=element.getAttribute(attribute),placeholder=element.querySelector('img');
      const image=images?.get(id)||decodedImagePool.get(imagePoolKey(id));
      if(placeholder&&image&&image!==placeholder){placeholder.replaceWith(image);decodedImagePool.set(imagePoolKey(id),image);}
    });
  }

  function seedPickerDecodedImages() {
    ui.itemPickerGrid?.querySelectorAll?.('[data-picker-item]').forEach(element=>{
      const id=element.dataset.pickerItem;
      const source=decodedImagePool.get(imagePoolKey(id))||ui.itemGrid?.querySelector?.(`${itemSelector('data-library-item',id)} img`);
      const placeholder=element.querySelector('img');
      if(source?.complete&&source.naturalWidth>0&&placeholder){placeholder.replaceWith(source);decodedImagePool.set(imagePoolKey(id),source);}
    });
  }

  function takeDecodedImage(itemId) {
    const pooled=decodedImagePool.get(imagePoolKey(itemId));
    if(pooled?.complete&&pooled.naturalWidth>0)return pooled;
    const selectors=[itemSelector('data-tier-item',itemId),itemSelector('data-library-item',itemId),itemSelector('data-picker-item',itemId)];
    for(const selector of selectors){
      const image=document.querySelector(`${selector} img`);
      if(image?.complete&&image.naturalWidth>0){decodedImagePool.set(imagePoolKey(itemId),image);return image;}
    }
    return null;
  }

  function createTierItemElement(item) {
    const template=document.createElement('template');template.innerHTML=tierItemMarkup(item).trim();
    const element=template.content.firstElementChild;
    const decoded=takeDecodedImage(item.id),placeholder=element?.querySelector('img');
    if(decoded&&placeholder)placeholder.replaceWith(decoded);
    attachImageFallback(element);
    return element;
  }

  function syncBoardItemPosition(itemId,laneId,beforeItemId='') {
    const laneElement=ui.tierBoard.querySelector(itemSelector('data-lane-id',laneId));
    const target=laneElement?.querySelector('.tm-lane-items');if(!target)return false;
    let element=ui.tierBoard.querySelector(itemSelector('data-tier-item',itemId));
    if(!element){const item=currentMap().get(itemId);if(!item)return false;element=createTierItemElement(item);if(!element)return false;}
    const before=beforeItemId?target.querySelector(itemSelector('data-tier-item',beforeItemId)):null;
    target.insertBefore(element,before||null);element.classList.remove('is-moving');setActiveLaneVisuals(laneId);
    return true;
  }

  function isTouchLayout() {
    return window.matchMedia('(max-width: 760px)').matches;
  }

  function haptic(duration=9) {
    try { navigator.vibrate?.(duration); } catch (_) {}
  }

  function setActiveLaneVisuals(laneId) {
    const lane=currentDraft().lanes.find(item=>item.id===laneId);if(!lane)return;
    transient.activeLaneId=laneId;
    ui.tierBoard.querySelectorAll('.tm-lane').forEach(element=>element.classList.toggle('is-active',element.dataset.laneId===laneId));
  }

  function renderBoard() {
    const draft = currentDraft();
    const map = currentMap();
    const active = ensureActiveLane();
    const decodedImages=captureDecodedImages(ui.tierBoard,'data-tier-item');
    ui.tierBoard.innerHTML = draft.lanes.map((lane,index) => {
      const items = lane.items.map(itemId => map.get(itemId)).filter(Boolean);
      const preset=TIER_MAP.get(lane.tierKey);
      const customEditor=lane.tierKey==='custom' ? `<div class="tm-custom-tier-editor">
        <input type="text" maxlength="12" value="${esc(lane.label)}" data-custom-lane-name="${esc(lane.id)}" aria-label="カスタムティア名">
        <input type="color" value="${esc(lane.color)}" data-custom-lane-color="${esc(lane.id)}" aria-label="カスタムティアの色">
      </div>` : '';
      return `<article class="tm-lane${lane.id===active?.id?' is-active':''}" data-lane-id="${esc(lane.id)}" data-tier-key="${esc(lane.tierKey||'custom')}" style="--lane:${esc(lane.color)}">
        <button class="tm-lane-swipe-delete" type="button" data-lane-action="delete" data-lane-id="${esc(lane.id)}" aria-label="${esc(lane.label)}レーンを削除"><span>削除</span></button>
        <div class="tm-lane-swipe-surface">
          <div class="tm-lane-label" data-select-lane="${esc(lane.id)}">
            <select class="tm-lane-tier-select" data-lane-tier="${esc(lane.id)}" aria-label="ティアを変更">
              ${TIER_PRESETS.map(option=>`<option value="${option.key}"${lane.tierKey===option.key?' selected':''}>${option.label}</option>`).join('')}
              <option value="custom"${lane.tierKey==='custom'?' selected':''}>カスタム</option>
            </select>
            ${customEditor}
            <div class="tm-lane-controls">
              <button type="button" data-lane-action="up" data-lane-id="${esc(lane.id)}" aria-label="上へ移動" ${index===0?'disabled':''}>↑</button>
              <button type="button" data-lane-action="down" data-lane-id="${esc(lane.id)}" aria-label="下へ移動" ${index===draft.lanes.length-1?'disabled':''}>↓</button>
              <button class="tm-lane-delete-standard" type="button" data-lane-action="delete" data-lane-id="${esc(lane.id)}" aria-label="レーンを削除">×</button>
            </div>
          </div>
          <div class="tm-lane-items" data-select-lane="${esc(lane.id)}">
            ${items.map(tierItemMarkup).join('')}
          </div>
        </div>
      </article>`;
    }).join('');
    restoreDecodedImages(ui.tierBoard,'data-tier-item',decodedImages);
    attachImageFallback(ui.tierBoard);
  }

  function renderCategories() {
    const used=placedIds(),available=currentItems().filter(item=>!used.has(item.id));
    const counts = available.reduce((acc,item)=>{acc[item.group]=(acc[item.group]||0)+1;return acc;},{});
    ui.categoryRow.innerHTML = groupsForMode().map(group=>`<button type="button" data-category="${group.id}" aria-pressed="${transient.category===group.id}">${group.label}${group.id==='all'?` ${available.length}`:` ${counts[group.id]||0}`}</button>`).join('');
  }

  function renderLibrary() {
    const items = currentItems();
    const used = placedIds();
    const decodedImages=captureDecodedImages(ui.itemGrid,'data-library-item');
    const query = cleanKey(transient.search);
    const filtered = items.filter(item => {
      if (used.has(item.id)) return false;
      if (transient.category!=='all' && item.group!==transient.category) return false;
      if (query && !cleanKey(`${item.name} ${item.sub} ${item.category}`).includes(query)) return false;
      return true;
    });
    const card=item=>{
      return `<button type="button" class="tm-library-item" data-library-item="${esc(item.id)}" data-item-name="${esc(item.name)}" draggable="${!isTouchLayout()}" title="${esc(item.name)}" aria-label="${esc(item.name)}を追加">
        <span class="tm-library-item-visual">${imageMarkup(item,'library')}</span>
        <span class="tm-library-item-copy"><b>${esc(item.name)}</b></span>
      </button>`;
    };
    const groups=groupsForMode().filter(group=>group.id!=='all').map(group=>({
      ...group, items:filtered.filter(item=>item.group===group.id)
    })).filter(group=>group.items.length);
    ui.itemGrid.innerHTML=groups.map(group=>`<section class="tm-item-group">
      <header class="tm-item-group-head"><span>${esc(group.label)}</span><small>${group.items.length}件</small></header>
      <div class="tm-item-group-grid">${group.items.map(card).join('')}</div>
    </section>`).join('');
    restoreDecodedImages(ui.itemGrid,'data-library-item',decodedImages);
    attachImageFallback(ui.itemGrid);
    ui.emptyState.hidden = filtered.length > 0;
    const unplaced = items.length - used.size;
    ui.librarySummary.textContent = `未配置 ${Math.max(0,unplaced)}件 / 現在 ${filtered.length}件を表示`;
  }

  function pickerAvailableItems() {
    const used=placedIds();
    return currentItems().filter(item=>!used.has(item.id));
  }

  function renderItemPickerCategories() {
    const items=pickerAvailableItems();
    const counts=items.reduce((acc,item)=>{acc[item.group]=(acc[item.group]||0)+1;return acc;},{});
    ui.itemPickerCategories.innerHTML=groupsForMode().map(group=>`<button type="button" data-picker-category="${group.id}" aria-pressed="${transient.pickerCategory===group.id}">${group.label}${group.id==='all'?` ${items.length}`:` ${counts[group.id]||0}`}</button>`).join('');
  }

  function renderItemPicker() {
    const decodedImages=captureDecodedImages(ui.itemPickerGrid,'data-picker-item');
    const query=cleanKey(transient.pickerSearch);
    const items=pickerAvailableItems().filter(item=>{
      if(transient.pickerCategory!=='all'&&item.group!==transient.pickerCategory)return false;
      if(query&&!cleanKey(`${item.name} ${item.sub} ${item.category}`).includes(query))return false;
      return true;
    });
    ui.itemPickerGrid.innerHTML=items.map(item=>`<button type="button" class="tm-picker-item${transient.pickerSelected.has(item.id)?' is-selected':''}" data-picker-item="${esc(item.id)}" data-item-name="${esc(item.name)}" title="${esc(item.name)}" aria-label="${esc(item.name)}を選択" aria-pressed="${transient.pickerSelected.has(item.id)}">
      <span class="tm-library-item-visual">${imageMarkup(item,'picker')}</span><i>✓</i>
    </button>`).join('');
    restoreDecodedImages(ui.itemPickerGrid,'data-picker-item',decodedImages);
    seedPickerDecodedImages();
    attachImageFallback(ui.itemPickerGrid);
    ui.itemPickerEmpty.hidden=items.length>0;
    ui.itemPickerCount.textContent=String(transient.pickerSelected.size);
    ui.confirmItemPicker.disabled=transient.pickerSelected.size===0;
  }

  function openItemPicker(laneId) {
    const lane=currentDraft().lanes.find(entry=>entry.id===laneId);if(!lane)return;
    transient.activeLaneId=lane.id;transient.pickerLaneId=lane.id;transient.pickerSelected=new Set();transient.pickerSearch='';transient.pickerCategory='all';
    setActiveLaneVisuals(lane.id);ui.itemPickerLaneName.textContent=lane.label;ui.itemPickerSearch.value='';ui.itemPickerSearch.placeholder=MODE_META[state.activeMode].placeholder;
    renderItemPickerCategories();renderItemPicker();openModal(ui.itemPickerModal);
    window.requestAnimationFrame(()=>ui.itemPickerSearch.focus());
  }

  function confirmItemPicker() {
    const lane=currentDraft().lanes.find(entry=>entry.id===transient.pickerLaneId);if(!lane)return;
    const available=new Set(pickerAvailableItems().map(item=>item.id));
    const selected=currentItems().filter(item=>transient.pickerSelected.has(item.id)&&available.has(item.id)).map(item=>item.id);
    if(!selected.length)return;
    lane.items.push(...selected);transient.activeLaneId=lane.id;
    selected.forEach(itemId=>syncBoardItemPosition(itemId,lane.id));
    closeModal(ui.itemPickerModal);renderCategories();renderLibrary();persistSoon();haptic(18);toast(`${selected.length}件追加しました`);
  }

  function renderSavedCount() {
    ui.savedCount.textContent = String(state.saved.length);
  }

  function renderAll() {
    const mode = state.activeMode;
    const meta = MODE_META[mode];
    ui.modeButtons.forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.mode===mode)));
    ui.tierTitle.value = currentDraft().title;
    ui.libraryTitle.textContent = meta.library;
    ui.itemSearch.placeholder = meta.placeholder;
    ui.itemSearch.value = transient.search;
    renderCategories();
    renderBoard();
    renderLibrary();
    renderSavedCount();
  }

  function toast(message) {
    const el = document.createElement('div');
    el.className='tm-toast';
    el.textContent=message;
    ui.toastRegion.appendChild(el);
    window.setTimeout(()=>el.remove(),2600);
  }

  function switchMode(mode) {
    if (!MODE_META[mode] || mode===state.activeMode) return;
    state.activeMode=mode;
    transient.activeLaneId=null;
    transient.movingItemId=null;
    transient.search='';
    transient.category='all';
    renderAll();
    persistSoon();
  }

  function selectLane(laneId) {
    const draft=currentDraft();
    const target=draft.lanes.find(lane=>lane.id===laneId);
    if(!target) return;
    if(transient.movingItemId){
      const movingItemId=transient.movingItemId;
      transient.movingItemId=null;
      moveItemToLane(movingItemId,laneId);
      haptic(18);
      toast(`「${target.label}」へ移動しました`);
      return;
    }
    transient.activeLaneId=laneId;
    setActiveLaneVisuals(laneId);
    haptic();
  }

  function addItemToLane(itemId,laneId=ensureActiveLane()?.id) {
    const draft=currentDraft();
    const target=draft.lanes.find(lane=>lane.id===laneId);
    if(!target || !currentMap().has(itemId)) return;
    const existing=findLaneByItem(itemId);
    if(existing){
      transient.activeLaneId=existing.id;
      setActiveLaneVisuals(existing.id);
      toast(`「${existing.label}」に配置済みです`);
      return;
    }
    target.items.push(itemId);
    transient.activeLaneId=target.id;
    haptic(13);
    if(!syncBoardItemPosition(itemId,target.id))renderBoard();renderCategories();renderLibrary();persistSoon();
    toast(`「${target.label}」に追加しました`);
  }

  function moveItemToLane(itemId,laneId,beforeItemId='') {
    const draft=currentDraft();
    const target=draft.lanes.find(lane=>lane.id===laneId);
    if(!target) return;
    const wasPlaced=Boolean(findLaneByItem(itemId));
    draft.lanes.forEach(lane=>{lane.items=lane.items.filter(id=>id!==itemId);});
    const insertAt=beforeItemId&&beforeItemId!==itemId ? target.items.indexOf(beforeItemId) : -1;
    if(insertAt>=0)target.items.splice(insertAt,0,itemId);else target.items.push(itemId);
    transient.activeLaneId=target.id;
    haptic(13);
    if(!syncBoardItemPosition(itemId,target.id,beforeItemId))renderBoard();
    if(!wasPlaced){renderCategories();renderLibrary();}
    persistSoon();
  }

  function removeItem(itemId) {
    const lane=findLaneByItem(itemId);
    if(!lane) return;
    const element=ui.tierBoard.querySelector(itemSelector('data-tier-item',itemId));
    lane.items=lane.items.filter(id=>id!==itemId);
    if(transient.movingItemId===itemId) transient.movingItemId=null;
    element?.remove();renderCategories();renderLibrary();persistSoon();
  }

  function addLane(tierKey='custom',customLabel='推し',customColor='#8f7ee7') {
    const draft=currentDraft();
    const preset=TIER_MAP.get(tierKey);
    const lane=preset ? makePresetLane(preset.key) : {id:uid('lane'),tierKey:'custom',label:String(customLabel||'カスタム').slice(0,12),color:String(customColor||'#8f7ee7'),items:[]};
    draft.lanes.push(lane);transient.activeLaneId=lane.id;
    renderBoard();persistSoon();closeModal(ui.laneModal);toast(`「${lane.label}」レーンを追加しました`);
  }

  function renderLanePicker() {
    const used=new Set(currentDraft().lanes.map(lane=>lane.tierKey));
    ui.lanePresetGrid.innerHTML=TIER_PRESETS.map(preset=>`<button type="button" data-add-tier="${preset.key}" data-tier-key="${preset.key}" style="--lane:${preset.color}">
      <span>${preset.label}</span><b>${used.has(preset.key)?'使用中・もう1つ追加':'このティアを追加'}</b>
    </button>`).join('');
  }

  function laneAction(action,laneId) {
    const lanes=currentDraft().lanes;
    const index=lanes.findIndex(lane=>lane.id===laneId);
    if(index<0) return;
    if(action==='up'&&index>0) [lanes[index-1],lanes[index]]=[lanes[index],lanes[index-1]];
    if(action==='down'&&index<lanes.length-1) [lanes[index+1],lanes[index]]=[lanes[index],lanes[index+1]];
    if(action==='delete'){
      if(lanes.length===1){toast('レーンは1つ以上必要です');return;}
      if(!window.confirm(`「${lanes[index].label}」レーンを削除しますか？\n配置中の画像はライブラリへ戻ります。`)) return;
      lanes.splice(index,1);
      if(transient.activeLaneId===laneId) transient.activeLaneId=lanes[Math.max(0,index-1)]?.id;
    }
    renderBoard();renderCategories();renderLibrary();persistSoon();
  }

  function closeLaneSwipeMenus(exceptLaneId='') {
    ui.tierBoard?.querySelectorAll?.('.tm-lane.swipe-open,.tm-lane.is-swiping').forEach(lane=>{
      if(exceptLaneId&&lane.dataset.laneId===exceptLaneId)return;
      lane.classList.remove('swipe-open','is-swiping');
      lane.style.removeProperty('--tm-lane-swipe-x');
    });
  }

  function bindLaneSwipeDelete() {
    let swipe=null;
    ui.tierBoard.addEventListener('pointerdown',event=>{
      if(!isTouchLayout()||event.pointerType==='mouse'||event.button!==0||event.target.closest('button,a,input,select,.tm-tier-item'))return;
      const lane=event.target.closest('.tm-lane');if(!lane)return;
      const wasOpen=lane.classList.contains('swipe-open');
      closeLaneSwipeMenus(lane.dataset.laneId);
      swipe={lane,pointerId:event.pointerId,startX:event.clientX,startY:event.clientY,base:wasOpen?-78:0,horizontal:false,vertical:false};
      const move=moveEvent=>{
        if(!swipe||moveEvent.pointerId!==swipe.pointerId)return;
        const dx=moveEvent.clientX-swipe.startX,dy=moveEvent.clientY-swipe.startY;
        if(!swipe.horizontal&&!swipe.vertical&&Math.hypot(dx,dy)>8){
          if(Math.abs(dx)>Math.abs(dy)*1.18)swipe.horizontal=true;else swipe.vertical=true;
        }
        if(!swipe.horizontal)return;
        moveEvent.preventDefault();
        const x=Math.max(-82,Math.min(0,swipe.base+dx));
        swipe.lane.classList.add('is-swiping');
        swipe.lane.style.setProperty('--tm-lane-swipe-x',`${x}px`);
      };
      const finish=finishEvent=>{
        if(!swipe||finishEvent.pointerId!==swipe.pointerId)return;
        const dx=finishEvent.clientX-swipe.startX,finalX=Math.max(-82,Math.min(0,swipe.base+dx));
        if(swipe.horizontal){transient.suppressClickUntil=Date.now()+350;finishEvent.preventDefault();}
        swipe.lane.classList.remove('is-swiping');swipe.lane.style.removeProperty('--tm-lane-swipe-x');
        swipe.lane.classList.toggle('swipe-open',swipe.horizontal&&finalX<-42);
        swipe=null;cleanup();
      };
      const cancel=()=>{if(swipe){swipe.lane.classList.remove('is-swiping');swipe.lane.style.removeProperty('--tm-lane-swipe-x');swipe=null;}cleanup();};
      const cleanup=()=>{document.removeEventListener('pointermove',move);document.removeEventListener('pointerup',finish);document.removeEventListener('pointercancel',cancel);};
      document.addEventListener('pointermove',move,{passive:false});
      document.addEventListener('pointerup',finish,{passive:false});
      document.addEventListener('pointercancel',cancel,{passive:true});
    },{passive:true});
    document.addEventListener('pointerdown',event=>{if(!event.target.closest('.tm-lane.swipe-open'))closeLaneSwipeMenus();},{passive:true});
  }

  function resetDraft() {
    if(!window.confirm(`${MODE_META[state.activeMode].label}ティア表を初期状態に戻しますか？\n名前を付けて保存した表は削除されません。`)) return;
    state.drafts[state.activeMode]=makeDefaultDraft(state.activeMode);
    transient.activeLaneId=null;transient.movingItemId=null;transient.search='';transient.category='all';
    renderAll();persistSoon();toast('初期状態に戻しました');
  }

  function saveSnapshot() {
    const draft=currentDraft();
    const now=new Date();
    state.saved.unshift({id:uid('saved'),mode:state.activeMode,title:draft.title||MODE_META[state.activeMode].title,savedAt:now.toISOString(),draft:deepClone(draft)});
    state.saved=state.saved.slice(0,50);
    renderSavedCount();persistSoon();toast('現在のティア表を保存しました');
  }

  function formatDate(value) {
    try{return new Intl.DateTimeFormat('ja-JP',{year:'numeric',month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'}).format(new Date(value));}catch(_){return ''}
  }

  function renderSavedList() {
    if(!state.saved.length){ui.savedList.innerHTML='<div class="tm-saved-empty">保存したティア表はまだありません。</div>';return;}
    ui.savedList.innerHTML=state.saved.map(entry=>`<article class="tm-saved-entry" data-saved-id="${esc(entry.id)}"><div><h3>${esc(entry.title)}</h3><p>${esc(MODE_META[entry.mode]?.label||'ティア表')} ・ ${esc(formatDate(entry.savedAt))} ・ ${entry.draft?.lanes?.length||0}レーン</p></div><div class="tm-saved-entry-actions"><button type="button" data-saved-action="load">開く</button><button type="button" data-saved-action="delete">削除</button></div></article>`).join('');
  }

  function openModal(modal) {
    transient.previousFocus=document.activeElement;
    modal.classList.add('is-open');modal.setAttribute('aria-hidden','false');document.body.classList.add('tm-modal-open');
    modal.querySelector('.tm-modal-card>header>button')?.focus();
  }

  function closeModal(modal) {
    modal.classList.remove('is-open');modal.setAttribute('aria-hidden','true');
    if(!ui.modals.some(item=>item.classList.contains('is-open'))) document.body.classList.remove('tm-modal-open');
    if(modal===ui.itemPickerModal)renderLibrary();
    transient.previousFocus?.focus?.();
  }

  function loadSaved(id) {
    const entry=state.saved.find(item=>item.id===id);
    if(!entry||!MODE_META[entry.mode]) return;
    state.activeMode=entry.mode;
    state.drafts[entry.mode]=sanitizeDraft(deepClone(entry.draft),entry.mode);
    transient.activeLaneId=null;transient.movingItemId=null;transient.search='';transient.category='all';
    repairDraftItems();renderAll();persistSoon();closeModal(ui.savedModal);toast('保存したティア表を開きました');
  }

  function deleteSaved(id) {
    const entry=state.saved.find(item=>item.id===id);
    if(!entry||!window.confirm(`保存済みの「${entry.title}」を削除しますか？`)) return;
    state.saved=state.saved.filter(item=>item.id!==id);renderSavedList();renderSavedCount();persistSoon();
  }

  function parseFocus(value='50% 50%') {
    const values=String(value).match(/[\d.]+/g)||['50','50'];
    return [Math.min(100,Math.max(0,Number(values[0])||50))/100,Math.min(100,Math.max(0,Number(values[1])||50))/100];
  }

  function roundedRect(ctx,x,y,w,h,r) {
    const radius=Math.min(r,w/2,h/2);
    ctx.beginPath();ctx.moveTo(x+radius,y);ctx.arcTo(x+w,y,x+w,y+h,radius);ctx.arcTo(x+w,y+h,x,y+h,radius);ctx.arcTo(x,y+h,x,y,radius);ctx.arcTo(x,y,x+w,y,radius);ctx.closePath();
  }

  function drawCover(ctx,img,x,y,size,item) {
    const zoom=Math.max(.1,Number(item.zoom)||1);
    const [fx,fy]=parseFocus(item.focus);
    const scale=Math.max(size/img.naturalWidth,size/img.naturalHeight)*zoom;
    const w=img.naturalWidth*scale,h=img.naturalHeight*scale;
    const dx=x+(size-w)*fx,dy=y+(size-h)*fy;
    ctx.save();roundedRect(ctx,x,y,size,size,10);ctx.clip();ctx.drawImage(img,dx,dy,w,h);ctx.restore();
  }

  function loadCanvasImageSource(src) {
    const key=String(src||'').trim();if(!key)return Promise.resolve(null);if(exportImagePool.has(key))return exportImagePool.get(key);
    const task=new Promise(resolve=>{
      const img=new Image();let done=false,timer=0;
      const finish=value=>{if(done)return;done=true;clearTimeout(timer);if(!value)exportImagePool.delete(key);resolve(value)};
      img.crossOrigin='anonymous';img.referrerPolicy='no-referrer';img.onload=()=>finish(img);img.onerror=()=>finish(null);img.src=key;
      timer=setTimeout(()=>finish(null),10000);
    });
    exportImagePool.set(key,task);return task;
  }

  async function loadCanvasImage(src) {
    const value=String(src||'').trim();if(!value)return null;
    const candidates=/^https?:\/\//i.test(value)?[value,exportProxyUrl(value)]:[value];
    for(const candidate of candidates){const image=await loadCanvasImageSource(candidate);if(image)return image;}
    return null;
  }

  function drawFallback(ctx,item,x,y,size) {
    const gradient=ctx.createLinearGradient(x,y,x+size,y+size);gradient.addColorStop(0,'#263a69');gradient.addColorStop(1,'#111a35');
    ctx.save();roundedRect(ctx,x,y,size,size,10);ctx.fillStyle=gradient;ctx.fill();ctx.strokeStyle='rgba(212,175,55,.55)';ctx.lineWidth=2;ctx.stroke();
    ctx.fillStyle='#ffe589';ctx.strokeStyle='#27345f';ctx.lineWidth=3;ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='800 14px "Kaisei Decol", serif';
    const name=String(item.name||'').slice(0,12);const middle=Math.ceil(name.length/2);
    ctx.strokeText(name.slice(0,middle),x+size/2,y+size/2-(name.length>6?9:0),size-12);ctx.fillText(name.slice(0,middle),x+size/2,y+size/2-(name.length>6?9:0),size-12);
    if(name.length>6){ctx.strokeText(name.slice(middle),x+size/2,y+size/2+11,size-12);ctx.fillText(name.slice(middle),x+size/2,y+size/2+11,size-12);}
    ctx.restore();
  }

  function exportLayout(draft,minimumWidth=0) {
    const margin=52,labelWidth=178,tile=112,gap=10,rowHeight=124;
    const maxLaneItems=Math.max(1,...draft.lanes.map(lane=>lane.items.length));
    const desiredColumns=Math.min(10,maxLaneItems);
    const desiredContentWidth=desiredColumns*tile+Math.max(0,desiredColumns-1)*gap;
    const width=Math.max(520,Math.min(2600,Math.max(Number(minimumWidth)||0,margin*2+labelWidth+16+desiredContentWidth)));
    const contentWidth=width-margin*2-labelWidth-16;
    const columns=Math.max(1,Math.floor((contentWidth+gap)/(tile+gap)));
    const compact=width<760;
    const laneHeights=draft.lanes.map(lane=>Math.max(150,14+Math.max(1,Math.ceil(lane.items.length/columns))*rowHeight));
    const headerHeight=132,footerHeight=42;
    const height=Math.ceil(margin+headerHeight+laneHeights.reduce((total,value)=>total+value,0)+footerHeight+30);
    return {width,height,margin,labelWidth,tile,gap,rowHeight,columns,compact,laneHeights,headerHeight,footerHeight};
  }

  function resolveExportLayout(draft,title,measureTitle) {
    let layout=exportLayout(draft),titleFontSize=layout.compact?32:44;
    const minimumFontSize=24;
    const available=()=>layout.width-layout.margin*2;
    while(titleFontSize>minimumFontSize&&measureTitle(title,titleFontSize)>available())titleFontSize-=1;
    let measured=measureTitle(title,titleFontSize);
    if(measured>available()){
      layout=exportLayout(draft,Math.ceil(measured+layout.margin*2));
      while(titleFontSize>16&&measureTitle(title,titleFontSize)>available())titleFontSize-=1;
      measured=measureTitle(title,titleFontSize);
    }
    return {...layout,titleFontSize,titleWidth:Math.ceil(measured),titleFits:measured<=available()};
  }

  async function renderCanvas() {
    const draft=deepClone(currentDraft());
    const map=currentMap();
    const placed=draft.lanes.flatMap(lane=>lane.items).map(id=>map.get(id)).filter(Boolean);
    const images=new Map();
    await Promise.all(placed.map(async item=>{if(!images.has(item.id)) images.set(item.id,await loadCanvasImage(item.image));}));
    const missing=placed.filter(item=>item.image&&!images.get(item.id));
    if(missing.length)throw new Error(`画像を読み込み中です（${missing.slice(0,3).map(item=>item.name).join('、')}）。通信を確認して、もう一度お試しください`);
    if(document.fonts?.ready) await document.fonts.ready;

    const titleText=draft.title||MODE_META[state.activeMode].title;
    const measureCanvas=document.createElement('canvas'),measureContext=measureCanvas.getContext('2d');
    const measureTitle=(textValue,fontSize)=>{measureContext.font=`700 ${fontSize}px "Kaisei Decol", serif`;return measureContext.measureText(String(textValue||'')).width;};
    const {width,height,margin,labelWidth,tile,gap,rowHeight,columns,compact,laneHeights,headerHeight,titleFontSize,titleWidth,titleFits}=resolveExportLayout(draft,titleText,measureTitle);
    window.TIER_MAKER_LAST_EXPORT={width,height,title:titleText,titleFontSize,titleWidth,titleAvailable:width-margin*2,titleFits,columns};
    const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
    const ctx=canvas.getContext('2d',{alpha:false});
    const bg=ctx.createLinearGradient(0,0,width,height);bg.addColorStop(0,'#edf9fc');bg.addColorStop(.62,'#f8fcfd');bg.addColorStop(1,'#fff4ee');ctx.fillStyle=bg;ctx.fillRect(0,0,width,height);
    ctx.fillStyle='rgba(41,134,168,.035)';for(let x=0;x<width;x+=34)ctx.fillRect(x,0,1,height);for(let y=0;y<height;y+=34)ctx.fillRect(0,y,width,1);
    ctx.strokeStyle='rgba(49,157,188,.40)';ctx.lineWidth=2;roundedRect(ctx,24,24,width-48,height-48,24);ctx.stroke();

    ctx.fillStyle='#278fb3';ctx.font=`800 ${compact?14:17}px "JetBrains Mono", monospace`;ctx.textAlign='left';ctx.fillText('GAKUMAS / TIER TABLE STUDIO',margin,58);
    if(compact){
      ctx.fillStyle='#6b8498';ctx.font='700 12px "Zen Kaku Gothic New", sans-serif';ctx.fillText(`${MODE_META[state.activeMode].label}ティア ・ ${placed.length} ITEMS`,margin,82);
      ctx.fillStyle='#173b57';ctx.font=`700 ${titleFontSize}px "Kaisei Decol", serif`;ctx.fillText(titleText,margin,124);
    }else{
      ctx.fillStyle='#6b8498';ctx.font='700 15px "Zen Kaku Gothic New", sans-serif';ctx.textAlign='right';ctx.fillText(`${MODE_META[state.activeMode].label}ティア ・ ${placed.length} ITEMS`,width-margin,62);
      ctx.fillStyle='#e96854';ctx.font='800 13px "JetBrains Mono", monospace';ctx.fillText(new Intl.DateTimeFormat('ja-JP',{year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date()),width-margin,86);
      ctx.fillStyle='#173b57';ctx.font=`700 ${titleFontSize}px "Kaisei Decol", serif`;ctx.textAlign='left';ctx.fillText(titleText,margin,124);
    }

    let y=margin+headerHeight;
    draft.lanes.forEach((lane,laneIndex)=>{
      const laneHeight=laneHeights[laneIndex],color=lane.color||'#8f7ee7',preset=TIER_MAP.get(lane.tierKey);
      ctx.fillStyle=laneIndex%2?'#f3f0e8':'#fbf8f1';ctx.fillRect(margin,y,width-margin*2,laneHeight-1);
      if(preset?.colors?.length){
        const laneGradient=ctx.createLinearGradient(margin,y,margin+labelWidth,y+laneHeight);
        preset.colors.forEach((value,index)=>laneGradient.addColorStop(index/(preset.colors.length-1),value));
        ctx.fillStyle=laneGradient;
      }else ctx.fillStyle=color;
      ctx.fillRect(margin,y,labelWidth,laneHeight-1);
      if(preset?.effect){
        ctx.save();
        ctx.strokeStyle=preset.effect==='crown'?'rgba(255,245,180,.94)':preset.effect==='aurora'?'rgba(255,255,255,.70)':'rgba(255,255,255,.46)';
        ctx.lineWidth=preset.effect==='crown'?4:2;
        ctx.strokeRect(margin+2,y+2,labelWidth-4,laneHeight-5);
        if(preset.effect==='crown'){
          ctx.fillStyle='rgba(255,255,255,.34)';
          for(let sparkle=0;sparkle<5;sparkle+=1){
            const sx=margin+18+sparkle*((labelWidth-36)/4),sy=y+14+(sparkle%2)*8;
            ctx.beginPath();ctx.arc(sx,sy,2.4,0,Math.PI*2);ctx.fill();
          }
        }
        ctx.restore();
      }
      ctx.fillStyle='rgba(17,26,53,.10)';ctx.fillRect(margin+labelWidth-5,y,5,laneHeight-1);
      ctx.fillStyle='#111a35';ctx.textAlign='center';ctx.textBaseline='middle';
      let labelSize=42;ctx.font=`900 ${labelSize}px "JetBrains Mono", monospace`;
      while(labelSize>20&&ctx.measureText(lane.label).width>labelWidth-24){labelSize-=2;ctx.font=`900 ${labelSize}px "JetBrains Mono", monospace`;}
      ctx.fillText(lane.label,margin+labelWidth/2,y+laneHeight/2);

      lane.items.map(id=>map.get(id)).filter(Boolean).forEach((item,itemIndex)=>{
        const col=itemIndex%columns,row=Math.floor(itemIndex/columns);
        const x=margin+labelWidth+14+col*(tile+gap),itemY=y+10+row*rowHeight;
        ctx.fillStyle='#fff';ctx.shadowColor='rgba(17,26,53,.16)';ctx.shadowBlur=8;ctx.shadowOffsetY=3;roundedRect(ctx,x,itemY,tile,tile,10);ctx.fill();ctx.shadowColor='transparent';
        const img=images.get(item.id);if(img){if(['idol-murasame-shuka','idol-oboro','idol-mizushima-serina'].includes(item.id)){ctx.save();roundedRect(ctx,x,itemY,tile,tile,10);const grad=ctx.createLinearGradient(x,itemY,x+tile,itemY+tile);grad.addColorStop(0,'#ffffff');grad.addColorStop(.42,'#f4fbff');grad.addColorStop(1,'#dceff8');ctx.fillStyle=grad;ctx.fill();ctx.restore();}drawCover(ctx,img,x,itemY,tile,item);}else drawFallback(ctx,item,x,itemY,tile);
        ctx.strokeStyle=color;ctx.lineWidth=2;roundedRect(ctx,x,itemY,tile,tile,10);ctx.stroke();
      });
      ctx.strokeStyle='rgba(17,26,53,.14)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(margin,y+laneHeight-.5);ctx.lineTo(width-margin,y+laneHeight-.5);ctx.stroke();
      y+=laneHeight;
    });

    ctx.fillStyle='#278fb3';ctx.textAlign='left';ctx.textBaseline='alphabetic';ctx.font='800 12px "JetBrains Mono", monospace';ctx.fillText('HATSUBOSHI ACADEMY / PRODUCER HANDBOOK',margin,height-47);
    ctx.fillStyle='#6b8498';ctx.textAlign='right';ctx.font='700 11px "Zen Kaku Gothic New", sans-serif';ctx.fillText('学マスを、あなたの基準で。',width-margin,height-47);
    return canvas;
  }

  function canvasBlob(canvas,type) {
    return new Promise((resolve,reject)=>{
      try{canvas.toBlob(blob=>blob?resolve(blob):reject(new Error('画像を作成できませんでした')),type,type==='image/jpeg'?.92:1);}catch(error){reject(error)}
    });
  }

  function safeFilename(ext) {
    const base=(currentDraft().title||MODE_META[state.activeMode].title).replace(/[\\/:*?"<>|]/g,'-').trim().slice(0,48)||'gakumas-tier';
    return `${base}.${ext}`;
  }

  function downloadBlob(blob,filename) {
    const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),3000);
  }

  function setTierExportBusy(busy,label='画像を読み込んでいます…') {
    transient.exportBusy=busy;
    ui.exportModal?.setAttribute('aria-busy',String(busy));
    ui.exportModal?.querySelectorAll('[data-export]').forEach(button=>{button.disabled=busy});
    ui.exportProgress.hidden=!busy;
    const copy=ui.exportProgress.querySelector('span');if(copy)copy.textContent=label;
  }

  function showExportPreview(blob) {
    if(transient.exportUrl)URL.revokeObjectURL(transient.exportUrl);
    transient.exportUrl=URL.createObjectURL(blob);
    ui.exportPreviewImage.src=transient.exportUrl;
    ui.exportPreviewImage.hidden=false;
    ui.exportPreview.classList.add('has-image');
    ui.exportPreview.querySelector('.tm-export-placeholder')?.setAttribute('hidden','');
  }

  async function prepareExportPreview() {
    if(transient.exportBusy)return false;
    setTierExportBusy(true);
    try{
      transient.exportCanvas=await renderCanvas();
      transient.exportBlob=await canvasBlob(transient.exportCanvas,'image/png');
      showExportPreview(transient.exportBlob);
      try{await ui.exportPreviewImage.decode?.()}catch(_){}
      return true;
    }catch(error){
      transient.exportCanvas=null;transient.exportBlob=null;
      console.error(error);toast(error?.message||'画像の作成に失敗しました。もう一度お試しください');
      return false;
    }finally{setTierExportBusy(false)}
  }

  async function exportImage(action) {
    if(transient.exportBusy)return;
    if(!transient.exportCanvas){const ready=await prepareExportPreview();if(!ready)return;}
    setTierExportBusy(true,'保存用画像を準備しています…');
    try{
      const isJpg=action==='jpg',mime=isJpg?'image/jpeg':'image/png',ext=isJpg?'jpg':'png';
      const blob=!isJpg&&transient.exportBlob?transient.exportBlob:await canvasBlob(transient.exportCanvas,mime);
      if(action==='device'){
        const file=new File([blob],safeFilename('png'),{type:'image/png'});
        if(navigator.share&&(!navigator.canShare||navigator.canShare({files:[file]}))){
          await navigator.share({title:currentDraft().title,files:[file]});
          toast('端末の保存画面を開きました');
        }else{
          downloadBlob(blob,safeFilename('png'));toast('画像を端末に保存しました');
        }
      }else{
        downloadBlob(blob,safeFilename(ext));toast(`${ext.toUpperCase()}画像を保存しました`);
      }
    }catch(error){
      if(error?.name!=='AbortError'){console.error(error);toast(error?.message||'画像の作成に失敗しました。もう一度お試しください');}
    }finally{setTierExportBusy(false)}
  }

  function clearDropVisuals() {
    document.querySelectorAll('.is-drop-target,.is-touch-before,.is-touch-after').forEach(element=>element.classList.remove('is-drop-target','is-touch-before','is-touch-after'));
  }

  function locateTouchDrop(clientX,clientY,itemId) {
    const element=document.elementFromPoint(clientX,clientY);
    const laneItemsElement=element?.closest?.('.tm-lane-items');
    const laneElement=laneItemsElement?.closest?.('.tm-lane');
    if(!laneElement||!ui.tierBoard.contains(laneElement))return null;
    const lane=currentDraft().lanes.find(entry=>entry.id===laneElement.dataset.laneId);
    if(!lane)return null;
    const targetElement=element.closest?.('[data-tier-item]');
    const targetId=targetElement?.dataset.tierItem||'';
    if(targetId===itemId)return {laneId:lane.id,beforeItemId:'',laneElement,targetElement,sameItem:true,after:false};
    let beforeItemId='',after=false;
    if(targetElement&&targetId){
      const rect=targetElement.getBoundingClientRect();
      const horizontalBand=Math.abs(clientY-(rect.top+rect.height/2))<rect.height*.32;
      after=horizontalBand?clientX>rect.left+rect.width/2:clientY>rect.top+rect.height/2;
      const ordered=lane.items.filter(id=>id!==itemId);
      const targetIndex=ordered.indexOf(targetId);
      beforeItemId=after&&targetIndex>=0?ordered[targetIndex+1]||'':targetId;
    }
    return {laneId:lane.id,beforeItemId,laneElement,targetElement,sameItem:false,after};
  }

  function paintTouchDrop(drag) {
    clearDropVisuals();
    const drop=locateTouchDrop(drag.lastX,drag.lastY,drag.itemId);
    drag.drop=drop;
    if(!drop)return;
    drop.laneElement.classList.add('is-drop-target');
    if(drop.targetElement&&!drop.sameItem)drop.targetElement.classList.add(drop.after?'is-touch-after':'is-touch-before');
  }

  function positionTouchGhost(drag) {
    if(!drag.ghost)return;
    drag.ghost.style.left=`${drag.lastX-drag.offsetX}px`;
    drag.ghost.style.top=`${drag.lastY-drag.offsetY}px`;
  }

  function runTouchAutoScroll(drag) {
    const tick=()=>{
      if(transient.touchDrag!==drag||!drag.started)return;
      const edge=96;
      let delta=0;
      if(drag.lastY<edge)delta=-Math.min(18,Math.max(4,(edge-drag.lastY)/5));
      else if(drag.lastY>window.innerHeight-edge)delta=Math.min(18,Math.max(4,(drag.lastY-(window.innerHeight-edge))/5));
      if(delta){window.scrollBy(0,delta);paintTouchDrop(drag);}
      drag.scrollFrame=requestAnimationFrame(tick);
    };
    drag.scrollFrame=requestAnimationFrame(tick);
  }

  function beginTouchDrag(drag) {
    if(transient.touchDrag!==drag)return;
    drag.started=true;
    try{drag.source.setPointerCapture?.(drag.pointerId);}catch(_){}
    drag.source.classList.add('is-touch-dragging');
    const visual=drag.source.querySelector('.tm-tier-item-visual,.tm-library-item-visual')?.cloneNode(true);
    const ghost=document.createElement('div');ghost.className='tm-touch-ghost';ghost.setAttribute('aria-hidden','true');
    if(visual)ghost.appendChild(visual);
    ghost.style.width=`${drag.width}px`;ghost.style.height=`${drag.height}px`;ghost.style.transformOrigin=`${drag.offsetX}px ${drag.offsetY}px`;
    document.body.appendChild(ghost);drag.ghost=ghost;
    document.body.classList.add('tm-touch-dragging');
    positionTouchGhost(drag);paintTouchDrop(drag);runTouchAutoScroll(drag);haptic(24);
  }

  function cleanupTouchDrag() {
    const drag=transient.touchDrag;if(!drag)return;
    clearTimeout(drag.timer);cancelAnimationFrame(drag.scrollFrame||0);
    try{if(drag.source?.hasPointerCapture?.(drag.pointerId))drag.source.releasePointerCapture(drag.pointerId);}catch(_){}
    drag.ghost?.remove();drag.source?.classList.remove('is-touch-dragging');
    document.body.classList.remove('tm-touch-dragging');clearDropVisuals();transient.touchDrag=null;
  }

  function completeTouchDrag(drag,clientX,clientY) {
    if(!drag||transient.touchDrag!==drag)return;
    clearTimeout(drag.timer);
    if(!drag.started){cleanupTouchDrag();return;}
    drag.lastX=Number.isFinite(clientX)?clientX:drag.lastX;
    drag.lastY=Number.isFinite(clientY)?clientY:drag.lastY;
    const drop=locateTouchDrop(drag.lastX,drag.lastY,drag.itemId)||drag.drop;
    transient.suppressClickUntil=Date.now()+500;cleanupTouchDrag();
    if(drop&&!drop.sameItem)moveItemToLane(drag.itemId,drop.laneId,drop.beforeItemId);
  }

  function bindTouchDrag() {
    const startCandidate=event=>{
      if(!isTouchLayout()||event.pointerType==='mouse'||event.button!==0||event.target.closest('.tm-tier-remove,.tm-lane-controls,input,select'))return;
      const source=event.target.closest('[data-tier-item],[data-library-item]');if(!source)return;
      cleanupTouchDrag();
      const rect=source.getBoundingClientRect();
      const drag={pointerId:event.pointerId,itemId:source.dataset.tierItem||source.dataset.libraryItem,source,startX:event.clientX,startY:event.clientY,lastX:event.clientX,lastY:event.clientY,offsetX:event.clientX-rect.left,offsetY:event.clientY-rect.top,width:rect.width,height:rect.height,started:false,drop:null,ghost:null,scrollFrame:0,timer:0};
      transient.touchDrag=drag;
      drag.timer=window.setTimeout(()=>beginTouchDrag(drag),230);
    };
    ui.tierBoard.addEventListener('pointerdown',startCandidate,{passive:true});
    ui.itemGrid.addEventListener('pointerdown',startCandidate,{passive:true});
    document.addEventListener('pointermove',event=>{
      const drag=transient.touchDrag;if(!drag||drag.pointerId!==event.pointerId)return;
      drag.lastX=event.clientX;drag.lastY=event.clientY;
      if(!drag.started){
        if(Math.hypot(drag.lastX-drag.startX,drag.lastY-drag.startY)>14)cleanupTouchDrag();
        return;
      }
      event.preventDefault();positionTouchGhost(drag);paintTouchDrop(drag);
    },{passive:false});
    document.addEventListener('touchmove',event=>{
      const drag=transient.touchDrag;if(!drag?.started)return;
      event.preventDefault();
      const touch=event.touches[0];if(!touch)return;
      drag.lastX=touch.clientX;drag.lastY=touch.clientY;
      positionTouchGhost(drag);paintTouchDrop(drag);
    },{passive:false});
    const finish=event=>{
      const drag=transient.touchDrag;if(!drag||drag.pointerId!==event.pointerId)return;
      if(drag.started)event.preventDefault();
      completeTouchDrag(drag,event.clientX,event.clientY);
    };
    document.addEventListener('pointerup',finish,{passive:false});
    document.addEventListener('touchend',event=>{
      const drag=transient.touchDrag;if(!drag?.started)return;
      event.preventDefault();
      const touch=event.changedTouches[0];
      completeTouchDrag(drag,touch?.clientX,touch?.clientY);
    },{passive:false});
    document.addEventListener('pointercancel',event=>{if(transient.touchDrag?.pointerId===event.pointerId)cleanupTouchDrag();},{passive:true});
    const suppressNativeTouchHold=event=>{if(isTouchLayout()&&event.target.closest('[data-tier-item],[data-library-item]'))event.preventDefault();};
    ui.tierBoard.addEventListener('contextmenu',suppressNativeTouchHold);
    ui.itemGrid.addEventListener('contextmenu',suppressNativeTouchHold);
    ui.tierBoard.addEventListener('selectstart',suppressNativeTouchHold);
    ui.itemGrid.addEventListener('selectstart',suppressNativeTouchHold);
  }

  function bindEvents() {
    ui.modeButtons.forEach(button=>button.addEventListener('click',()=>switchMode(button.dataset.mode)));
    ui.tierTitle.addEventListener('input',()=>{currentDraft().title=ui.tierTitle.value.slice(0,60);persistSoon();});
    ui.addLaneBtn.addEventListener('click',()=>{renderLanePicker();openModal(ui.laneModal);});
    ui.lanePresetGrid.addEventListener('click',event=>{const button=event.target.closest('[data-add-tier]');if(button)addLane(button.dataset.addTier);});
    ui.addCustomLaneBtn.addEventListener('click',()=>{const name=ui.customLaneName.value.trim();if(!name){ui.customLaneName.focus();toast('カスタムティアの名前を入力してください');return;}addLane('custom',name,ui.customLaneColor.value);});
    ui.snapshotBtn.addEventListener('click',saveSnapshot);
    ui.savedBtn.addEventListener('click',()=>{renderSavedList();openModal(ui.savedModal);});
    ui.resetBtn.addEventListener('click',resetDraft);
    ui.exportBtn.addEventListener('click',()=>{transient.exportCanvas=null;transient.exportBlob=null;openModal(ui.exportModal);requestAnimationFrame(prepareExportPreview)});
    ui.clearSearch.addEventListener('click',()=>{transient.search='';ui.itemSearch.value='';renderLibrary();ui.itemSearch.focus();});
    ui.itemSearch.addEventListener('input',()=>{transient.search=ui.itemSearch.value;renderLibrary();});
    ui.categoryRow.addEventListener('click',event=>{const button=event.target.closest('[data-category]');if(!button)return;transient.category=button.dataset.category;renderCategories();renderLibrary();});
    ui.clearItemPickerSearch.addEventListener('click',()=>{transient.pickerSearch='';ui.itemPickerSearch.value='';renderItemPicker();ui.itemPickerSearch.focus();});
    ui.itemPickerSearch.addEventListener('input',()=>{transient.pickerSearch=ui.itemPickerSearch.value;renderItemPicker();});
    ui.itemPickerCategories.addEventListener('click',event=>{const button=event.target.closest('[data-picker-category]');if(!button)return;transient.pickerCategory=button.dataset.pickerCategory;renderItemPickerCategories();renderItemPicker();});
    ui.itemPickerGrid.addEventListener('click',event=>{const button=event.target.closest('[data-picker-item]');if(!button)return;const id=button.dataset.pickerItem;if(transient.pickerSelected.has(id))transient.pickerSelected.delete(id);else transient.pickerSelected.add(id);haptic(8);renderItemPicker();});
    ui.confirmItemPicker.addEventListener('click',confirmItemPicker);
    bindTouchDrag();
    bindLaneSwipeDelete();
    ui.tierBoard.addEventListener('click',event=>{
      if(Date.now()<transient.suppressClickUntil){event.preventDefault();event.stopPropagation();return;}
      const remove=event.target.closest('[data-remove-item]');if(remove){event.stopPropagation();removeItem(remove.dataset.removeItem);return;}
      const control=event.target.closest('[data-lane-action]');if(control){event.stopPropagation();laneAction(control.dataset.laneAction,control.dataset.laneId);return;}
      if(event.target.matches('[data-lane-tier],[data-custom-lane-name],[data-custom-lane-color]'))return;
      const placed=event.target.closest('[data-tier-item]');
      if(placed)return;
      const laneArea=event.target.closest('.tm-lane-items');if(laneArea){openItemPicker(laneArea.dataset.selectLane);return;}
      const lane=event.target.closest('[data-select-lane]');if(lane)selectLane(lane.dataset.selectLane);
    });
    ui.tierBoard.addEventListener('keydown',event=>{if((event.key==='Enter'||event.key===' ')&&event.target.matches('[data-tier-item]')){event.preventDefault();transient.movingItemId=event.target.dataset.tierItem;renderBoard();toast('移動先のレーンを選択してください');}});
    ui.tierBoard.addEventListener('change',event=>{
      if(!event.target.matches('[data-lane-tier]'))return;
      const lane=currentDraft().lanes.find(item=>item.id===event.target.dataset.laneTier);if(!lane)return;
      const preset=TIER_MAP.get(event.target.value);
      if(preset){lane.tierKey=preset.key;lane.label=preset.label;lane.color=preset.color;}
      else{lane.tierKey='custom';lane.label=lane.label||'カスタム';lane.color=lane.color||'#8f7ee7';}
      renderBoard();persistSoon();
    });
    ui.tierBoard.addEventListener('input',event=>{
      const laneId=event.target.dataset.customLaneName||event.target.dataset.customLaneColor;if(!laneId)return;
      const lane=currentDraft().lanes.find(item=>item.id===laneId);if(!lane)return;
      if(event.target.dataset.customLaneName)lane.label=event.target.value.slice(0,12);
      if(event.target.dataset.customLaneColor)lane.color=event.target.value;
      persistSoon();
      if(event.target.dataset.customLaneColor)event.target.closest('.tm-lane')?.style.setProperty('--lane',lane.color);
    });

    ui.itemGrid.addEventListener('click',event=>{const item=event.target.closest('[data-library-item]');if(item)addItemToLane(item.dataset.libraryItem);});
    document.addEventListener('dragstart',event=>{const item=event.target.closest('[data-tier-item],[data-library-item]');if(!item)return;const id=item.dataset.tierItem||item.dataset.libraryItem;if(findLaneByItem(id)&&item.matches('.tm-library-item')){event.preventDefault();return;}transient.dragItemId=id;transient.nativeDragElement=item;item.classList.add('is-native-dragging');item.setAttribute('aria-grabbed','true');event.dataTransfer.effectAllowed='move';event.dataTransfer.setData('text/plain',id);});
    document.addEventListener('dragend',()=>{transient.nativeDragElement?.classList.remove('is-native-dragging');transient.nativeDragElement?.removeAttribute('aria-grabbed');transient.nativeDragElement=null;transient.dragItemId=null;clearDropVisuals();});
    ui.tierBoard.addEventListener('dragover',event=>{const lane=event.target.closest('.tm-lane');if(!lane)return;event.preventDefault();event.dataTransfer.dropEffect='move';document.querySelectorAll('.is-drop-target').forEach(el=>el.classList.toggle('is-drop-target',el===lane));});
    ui.tierBoard.addEventListener('dragleave',event=>{const lane=event.target.closest('.tm-lane');if(lane&&!lane.contains(event.relatedTarget))lane.classList.remove('is-drop-target');});
    ui.tierBoard.addEventListener('drop',event=>{const lane=event.target.closest('.tm-lane');if(!lane)return;event.preventDefault();const id=transient.dragItemId||event.dataTransfer.getData('text/plain');const beforeItemId=event.target.closest('[data-tier-item]')?.dataset.tierItem||'';lane.classList.remove('is-drop-target');if(id)moveItemToLane(id,lane.dataset.laneId,beforeItemId);});
    ui.itemGrid.addEventListener('dragover',event=>{if(transient.dragItemId&&findLaneByItem(transient.dragItemId)){event.preventDefault();event.dataTransfer.dropEffect='move';}});
    ui.itemGrid.addEventListener('drop',event=>{event.preventDefault();if(transient.dragItemId)removeItem(transient.dragItemId);});

    ui.savedList.addEventListener('click',event=>{const action=event.target.closest('[data-saved-action]');if(!action)return;const id=action.closest('[data-saved-id]')?.dataset.savedId;if(action.dataset.savedAction==='load')loadSaved(id);else deleteSaved(id);});
    ui.modals.forEach(modal=>modal.querySelectorAll('[data-close-modal]').forEach(button=>button.addEventListener('click',()=>closeModal(modal))));
    ui.exportModal.querySelectorAll('[data-export]').forEach(button=>button.addEventListener('click',()=>exportImage(button.dataset.export)));
    document.addEventListener('keydown',event=>{if(event.key!=='Escape')return;const modal=ui.modals.find(item=>item.classList.contains('is-open'));if(modal)closeModal(modal);else if(transient.movingItemId){transient.movingItemId=null;renderBoard();}});
  }

  function boot() {
    const app=document.getElementById('tierMakerApp');if(!app)return;
    dataByMode={songs:buildSongItems(),idols:buildIdolItems(),cast:buildCastItems()};
    itemMaps=Object.fromEntries(Object.entries(dataByMode).map(([mode,items])=>[mode,new Map(items.map(item=>[item.id,item]))]));
    repairDraftItems();cacheUI();bindEvents();renderAll();
    window.TIER_MAKER_DIAGNOSTICS={build:'v2.5-export-readiness-mobile-device-save-20260816',counts:Object.fromEntries(Object.entries(dataByMode).map(([mode,items])=>[mode,items.length])),groups:Object.fromEntries(Object.entries(dataByMode).map(([mode,items])=>[mode,Object.fromEntries(groupsForMode(mode).map(group=>[group.id,group.id==='all'?items.length:items.filter(item=>item.group===group.id).length]))])),desktop:{nativeHtmlDrag:true,draggableItems:true,directLaneDrop:true},touch:{verticalBoard:true,longPressDrag:true,longPressMs:230,pointerCapture:true,fingerAlignedGhost:true,dropOnLaneSurface:true,crossLaneDrop:true,inLaneReorder:true,swipeBoard:false,calloutSuppressed:true,scrollBlockedAfterLongPress:true,touchMoveFallback:true,haptics:true},rendering:{keyedItemDomReuse:true,placedMoveRebuildsBoard:false,placedMoveRebuildsLibrary:false,decodedImageTransfer:true,tierImagesEager:true},export:{adaptiveWidth:true,fixedAspectRatio:false,itemNames:false,fullTitleSingleLine:true,titleCanExtendCanvas:true,waitsForAllImages:true,mobileDeviceSave:true},library:{placedItemsRemainVisible:false,staticCategorySections:true,itemNamesBelowImages:true,itemNameOnHover:false},picker:{openFromLaneSpace:true,multiSelect:true,unplacedOnly:true,eagerImages:true,decodedLibraryClone:true},ui:{modeTabsInFlow:true},portraitCrop:{mashiro:'strong-top-focus'},missingImages:dataByMode.songs.filter(item=>!item.image).map(item=>item.name)};
    window.__uxReady?.();
  }

  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();
