/* BUILD: v18.7-map-mobile-sheet-20260814 */
/* =========================================================
   HATSUBOSHI P-DEPT ARCHIVE — data & interactions
   ========================================================= */

const HOTEL = { lat: 33.5910, lng: 130.4130, name: 'P科 遠征拠点', desc: '福岡県福岡市博多区祇園町5-1（宿泊地）' };

// カテゴリ定義（表示名・地図アイコン色・フィルタチップ）
const CATEGORIES = {
  sake: { label: '日本酒特化・角打ち', short: '日本酒', dot: '酒', color: 'linear-gradient(135deg, #e08c3c, #b5601f)' },
  bar:  { label: '日本酒専門バー',       short: 'バー',   dot: 'BAR', color: 'linear-gradient(135deg, #b48be0, #8a5fc4)' },
  food: { label: '海鮮・郷土料理',       short: '肴',    dot: '肴', color: 'linear-gradient(135deg, #5fc99a, #2f9e6f)' },
  meat: { label: '高級焼肉・もつ焼き',   short: '肉',    dot: '肉', color: 'linear-gradient(135deg, #e0716a, #b23c35)' },
  other:{ label: 'その他・宴会向け',     short: 'その他', dot: '他', color: 'linear-gradient(135deg, #8e97a8, #5c6478)' },
};

// 全店舗データ（ランキング・その他・肉系すべてを統合）
const SPOTS = [
  { rank: 1, cat: 'sake', tag: '酒蔵直営', name: '博多百年蔵（石蔵酒造）', addr: '博多区堅粕1-30-1',
    desc: '酒蔵直営。出来立ての酒や限定酒が飲める。P科の現地調査としてまず名前が挙がる最重要スポット。',
    dist: '約1.2km (徒歩15分)', cost: '2,000円〜5,000円', note: 'P科推奨度: 最上級', stars: 5,
    lat: 33.6010, lng: 130.4250, query: '博多百年蔵 福岡市博多区堅粕1-30-1' },

  { rank: 2, cat: 'sake', tag: '角打ち・酒販店', name: '住吉酒販 博多駅店', addr: '博多駅デイトス みやげもん市場内',
    desc: '九州酒に非常に強い名店。電車の合間や、スケジュール調整の隙間にサクッと立ち寄れる神立地。',
    dist: '約1.0km (徒歩12分)', cost: '1,500円〜3,000円', note: 'P科推奨度: 高効率', stars: 5,
    lat: 33.5898, lng: 130.4207, query: '住吉酒販 博多駅店 福岡市博多区博多駅中央街1-1' },

  { rank: 3, cat: 'food', tag: '名店居酒屋', name: 'うわのそら', addr: '中央区警固1-9-2',
    desc: 'とどろき酒店プロデュース。全国屈指の日本酒ラインナップを誇る、P科の秘密の会合（打ち上げ）定番。',
    dist: '約2.2km (地下鉄/徒歩25分)', cost: '8,000円〜12,000円', note: 'P科推奨度: 祝勝会向け', stars: 5,
    lat: 33.5830, lng: 130.3980, query: 'うわのそら 福岡市中央区警固1-9-2' },

  { rank: 4, cat: 'sake', tag: '駅チカ人気店', name: '酒と旅と語らいの店 ポン介', addr: '博多駅デイトス1F（ほろよい通り）',
    desc: '博多駅で最も気軽に日本酒を楽しめる人気店。同期のP同士で今日の反省会をするのに最適。',
    dist: '約1.0km (徒歩12分)', cost: '2,500円〜4,000円', note: 'P科推奨度: 反省会向け', stars: 5,
    lat: 33.5895, lng: 130.4205, query: '酒と旅と語らいの店 ポン介 福岡市博多区博多駅中央街1-1' },

  { rank: 5, cat: 'bar', tag: '専門バー', name: '日本酒bar Nomokka', addr: '中央区大名',
    desc: '全国100種類以上。豊富な飲み比べで、自分の好みの銘柄を発見するレッスンができる。',
    dist: '約2.5km (タクシー等約10分)', cost: '3,000円〜5,000円', note: 'P科推奨度: 研究用', stars: 5,
    lat: 33.5860, lng: 130.3950, query: '日本酒bar Nomokka 福岡市中央区大名' },

  { rank: 6, cat: 'sake', tag: '佐賀酒専門', name: 'Saga Sake Dining さが蔵（酒佳蔵）', addr: '博多区店屋町4-28',
    desc: '佐賀酒専門。鍋島・東一・七田など、名酒を心ゆくまで浴びるように（節度を持って）堪能できる。',
    dist: '約0.9km (徒歩11分)', cost: '4,000円〜6,000円', note: 'P科推奨度: 個性派', stars: 5,
    lat: 33.5930, lng: 130.4100, query: 'Saga Sake Dining さが蔵 福岡市博多区店屋町4-28' },

  { rank: 7, cat: 'bar', tag: '体験型スポット', name: '日本酒の学校', addr: "中央区大名2-3-2 T'S SQUARE大名4F",
    desc: 'プロデューサーとしての知的好奇心を刺激する専門バー兼スペース。学びが多い場所。',
    dist: '約2.7km (地下鉄等約12分)', cost: '3,000円〜5,000円', note: 'P科推奨度: スキルアップ', stars: 5,
    lat: 33.5870, lng: 130.3960, query: '日本酒の学校 福岡市中央区大名2-3-2' },

  { rank: 8, cat: 'bar', tag: '小料理', name: '和酒処 小料理 酒幸', addr: '中央区 / 博多区周辺',
    desc: '絶品小料理と希少酒のペアリング。静かに頭を冷やして戦略を練りたい夜の隠れ家。',
    dist: '約1.1km (徒歩13分)', cost: '5,000円〜8,000円', note: 'P科推奨度: 隠れ家', stars: 5,
    lat: 33.5880, lng: 130.4070, query: '和酒処 小料理 酒幸 福岡市中央区春吉' },

  { rank: 9, cat: 'food', tag: '和食・デート', name: '博多 灯（ともり）', addr: '博多区住吉1-6-13 1F',
    desc: '全国の地酒と上質な和食。雰囲気抜群で、先輩Pが後輩Pを連れていく定番ルート。',
    dist: '約0.6km (徒歩7分)', cost: '5,000円〜7,000円', note: 'P科推奨度: 雰囲気重視', stars: 4,
    lat: 33.5880, lng: 130.4150, query: '博多灯 福岡市博多区住吉1-6-13' },

  { rank: 10, cat: 'food', tag: '炉端・海鮮', name: '博多炉端 魚男（フィッシュマン）', addr: '中央区今泉1-4-23',
    desc: '海鮮・炉端焼きと日本酒を高次元で融合。活気ある店内でモチベーションを高められる一軒。',
    dist: '約1.8km (徒歩22分)', cost: '4,000円〜6,000円', note: 'P科推奨度: 活気重視', stars: 4,
    lat: 33.5820, lng: 130.4010, query: '博多炉端 魚男 福岡市中央区今泉1-4-23' },

  { cat: 'sake', tag: '日本酒特化', name: '九州郷土料理 蕨', addr: '博多区博多駅前2-7-3',
    desc: '九州郷土料理と地酒。遠征で疲れた体を癒やす抜群の安定感。',
    dist: '約0.7km (徒歩8分)', cost: '4,000円〜6,000円', note: '安定感抜群', stars: 4,
    lat: 33.5910, lng: 130.4180, query: '九州郷土料理 蕨 福岡市博多区博多駅前2-7-3' },

  { cat: 'sake', tag: '日本酒特化', name: 'あずまや（四阿）', addr: '博多区博多駅前3-18-25',
    desc: '落ち着いた和食店。静かにグラスを傾けながら次の一手を考えられる。',
    dist: '約0.9km (徒歩11分)', cost: '5,000円〜7,000円', note: '静寂の空間', stars: 4,
    lat: 33.5890, lng: 130.4150, query: 'あずまや 四阿 福岡市博多区博多駅前3-18-25' },

  { cat: 'sake', tag: '日本酒特化', name: '博多たいな', addr: '博多区博多駅前4-11-13',
    desc: '魚料理に非常に強く、日本酒とのペアリングの妙を学べる隠れ家的存在。',
    dist: '約1.1km (徒歩13分)', cost: '4,000円〜6,000円', note: 'ペアリング秀逸', stars: 4,
    lat: 33.5870, lng: 130.4190, query: '博多たいな 福岡市博多区博多駅前4-11-13' },

  { cat: 'sake', tag: '日本酒特化', name: '博多酒場ヨカタイ', addr: 'KITTE博多 B1F',
    desc: '気軽に九州酒を飲める大衆酒場。短時間のスタミナ回復に。',
    dist: '約0.9km (徒歩11分)', cost: '2,000円〜3,500円', note: '高コスパ', stars: 3,
    lat: 33.5890, lng: 130.4200, query: '博多酒場ヨカタイ KITTE博多' },

  { cat: 'bar', tag: '専門バー', name: 'Japanese Sake 優友', addr: '福岡市中央区周辺',
    desc: '全国銘柄が豊富。マイペースに日本酒と向き合えるP御用達バー。',
    dist: '約1.0km (徒歩12分)', cost: '3,500円〜5,500円', note: '専門バー', stars: 5,
    lat: 33.5870, lng: 130.4060, query: 'Japanese Sake 優友 福岡市中央区春吉' },

  { cat: 'food', tag: '海鮮・料理重視', name: '肴やだんじ', addr: '福岡市中央区 / 博多区',
    desc: '魚介が極めて評判高く、厳選された日本酒とのシナジーが強烈。',
    dist: '約1.1km (徒歩13分)', cost: '5,000円〜7,000円', note: '海鮮絶品', stars: 4,
    lat: 33.5865, lng: 130.4065, query: '肴やだんじ 福岡市中央区春吉' },

  { cat: 'food', tag: '海鮮・料理重視', name: 'あら鍋', addr: '福岡市内',
    desc: '高級魚クエ専門店。ビッグプロジェクト成功時のプレミアム褒賞に。',
    dist: '約1.0km (徒歩12分)', cost: '10,000円〜20,000円', note: '最高級褒賞', stars: 4,
    lat: 33.5865, lng: 130.4030, query: 'あら鍋 クエ料理 福岡市' },

  { cat: 'food', tag: '海鮮・料理重視', name: 'トロ壱', addr: '福岡市内',
    desc: 'マグロ専門居酒屋。マグロの旨味と多彩な日本酒のコンビネーション。',
    dist: '約1.1km (徒歩13分)', cost: '4,000円〜6,000円', note: 'マグロ特化', stars: 3,
    lat: 33.5875, lng: 130.4055, query: 'トロ壱 福岡市中央区春吉' },

  { cat: 'meat', tag: '高級焼肉', name: '川端志史', addr: '博多区下川端町10-4',
    desc: '高級焼肉店。日本酒もしっかり網羅されており、肉欲と酒欲を同時に満たす。',
    dist: '約0.9km (徒歩11分)', cost: '8,000円〜12,000円', note: '肉質極上', stars: 3,
    lat: 33.5950, lng: 130.4080, query: '川端志史 福岡市博多区下川端町10-4' },

  { cat: 'meat', tag: 'ブランド牛', name: '焼肉処 石原牛', addr: '博多区下川端町3-1 博多リバレイン1F',
    desc: 'ブランド牛と日本酒の上質なペアリング。ワンランク上の大人な夜に。',
    dist: '約0.9km (徒歩11分)', cost: '10,000円〜15,000円', note: 'リッチ空間', stars: 3,
    lat: 33.5940, lng: 130.4085, query: '焼肉処 石原牛 福岡市博多区下川端町3-1' },

  { cat: 'meat', tag: 'もつ焼き', name: 'もつ焼き 狼煙', addr: '博多区上川端町6-135',
    desc: 'もつ焼きと九州の地酒。気のおけない仲間と熱く語り合うのに最適。',
    dist: '約0.7km (徒歩8分)', cost: '3,000円〜5,000円', note: '熱気ムンムン', stars: 3,
    lat: 33.5920, lng: 130.4100, query: 'もつ焼き 狼煙 福岡市博多区上川端町6-135' },

  { cat: 'other', tag: '焼き鳥', name: 'ちんぷんかんぷん', addr: '福岡市内各地',
    desc: '焼き鳥メインの人気店。純粋な日本酒追求よりワイワイ楽しみたい時用。',
    dist: '約1.2km〜 (店舗による)', cost: '3,000円〜4,500円', note: 'ワイワイ向け', stars: 2,
    lat: 33.5900, lng: 130.3990, query: 'ちんぷんかんぷん 福岡市' },
];


function mapsURL(query){return`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`}
function tabelogURL(name,addr){return`https://www.google.com/search?q=${encodeURIComponent('site:tabelog.com '+name+' 福岡 '+addr)}`}
SPOTS.forEach((spot,idx)=>{spot._idx=idx;spot._search=(spot.name+' '+spot.addr+' '+spot.desc+' '+spot.tag).toLowerCase()});
const ROUTES={
  hakata:['住吉酒販 博多駅店','酒と旅と語らいの店 ポン介','九州郷土料理 蕨','博多たいな'],
  brewery:['博多百年蔵（石蔵酒造）','住吉酒販 博多駅店'],
  tenjin:['うわのそら','日本酒bar Nomokka','博多炉端 魚男（フィッシュマン）','和酒処 小料理 酒幸']
};
const $=id=>document.getElementById(id),spotList=$('spotList'),searchInput=$('searchInput'),chips=[...document.querySelectorAll('.chip')];
let activeCat='all',selectedIndex=null,routeFocus=new Set();

const mobileMapMode=window.matchMedia('(pointer: coarse)').matches||window.innerWidth<=900;
const map=L.map('map',{scrollWheelZoom:false,zoomControl:true,dragging:!mobileMapMode,touchZoom:!mobileMapMode,doubleClickZoom:!mobileMapMode,boxZoom:!mobileMapMode,keyboard:!mobileMapMode}).setView([HOTEL.lat,HOTEL.lng],14);
L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png',{attribution:'&copy; OpenStreetMap contributors &copy; CARTO',maxZoom:19,subdomains:'abcd'}).addTo(map);
const mapCanvas=$('mapCanvas'),mapInteractionToggle=$('mapInteractionToggle');
function setMapInteraction(enabled){
  const handlers=[map.dragging,map.touchZoom,map.doubleClickZoom,map.boxZoom,map.keyboard].filter(Boolean);
  handlers.forEach(handler=>enabled?handler.enable():handler.disable());
  mapCanvas.dataset.interactive=String(enabled);
  mapInteractionToggle.setAttribute('aria-pressed',String(enabled));
  mapInteractionToggle.textContent=enabled?'ページスクロールに戻す':'地図を操作';
}
if(mobileMapMode)setMapInteraction(false);else{mapCanvas.dataset.interactive='true';mapInteractionToggle.hidden=true}
mapInteractionToggle.addEventListener('click',()=>setMapInteraction(mapCanvas.dataset.interactive!=='true'));
function customIcon(bg,text,size){return L.divIcon({className:'custom-div-icon',html:`<div style="background:${bg};width:${size}px;height:${size}px;border-radius:12px;border:2px solid rgba(255,255,255,.9);box-shadow:0 5px 14px rgba(19,29,60,.20);display:flex;align-items:center;justify-content:center;color:#fff;font-weight:900;font-size:${text.length>2?'9':'11'}px">${text}</div>`,iconSize:[size,size],iconAnchor:[size/2,size/2],popupAnchor:[0,-size/2]})}
L.marker([HOTEL.lat,HOTEL.lng],{icon:customIcon('linear-gradient(135deg,#d7ad3d,#a87c1f)','宿',38)}).addTo(map).bindPopup(`<div class="popup-name">${HOTEL.name}</div><div class="popup-addr">${HOTEL.desc}</div>`);
const markers=SPOTS.map((spot,idx)=>{
  const c=CATEGORIES[spot.cat];
  const marker=L.marker([spot.lat,spot.lng],{icon:customIcon(c.color,c.dot,34)}).addTo(map);
  marker.bindPopup(`<div class="popup-name">${spot.name}</div><div class="popup-addr">${spot.addr}</div>`);
  marker.on('click',()=>selectSpot(idx,{focus:false,keepPopup:true}));
  return marker;
});

function markerText(spot){return spot.rank?String(spot.rank):(CATEGORIES[spot.cat]?.dot||'・')}
const COST_TIER_LABEL={light:'安め',mid:'標準',high:'高め'};
const DIST_TIER_LABEL={near:'近い',mid:'標準',far:'遠い'};
function spotItemHTML(spot){
  const c=CATEGORIES[spot.cat];
  const rankLabel=spot.rank?`RANK ${String(spot.rank).padStart(2,'0')}`:(c?.short||spot.tag);
  return `<article class="spot-item" data-idx="${spot._idx}" data-cat="${spot.cat}">
    <span class="spot-item-accent" aria-hidden="true"></span>
    <button class="spot-item-main" type="button" data-idx="${spot._idx}" aria-label="${spot.name}の詳細を見る">
      <span class="spot-item-top">
        <span class="spot-item-mark ${spot.cat}">${markerText(spot)}</span>
        <span class="spot-item-kicker">${rankLabel}</span>
      </span>
      <span class="spot-item-copy"><b>${spot.name}</b><small>${spot.tag}</small></span>
      <span class="spot-item-desc">${spot.desc}</span>
      <span class="spot-item-meta">
        <span class="spot-metric" data-tier="${spot._costTier}"><i>¥</i><span><small>予算 <em>${COST_TIER_LABEL[spot._costTier]}</em></small><b>${spot.cost.replace('〜','–')}</b></span></span>
        <span class="spot-metric" data-tier="${spot._distTier}"><i>↔</i><span><small>拠点から <em>${DIST_TIER_LABEL[spot._distTier]}</em></small><b>${spot.dist}</b></span></span>
      </span>
      <span class="spot-item-foot"><span class="spot-item-score"><small>おすすめ度</small><b>${spot.stars}/5</b></span><span class="spot-item-open">DETAIL <i>↗</i></span></span>
    </button>
    <span class="spot-item-links">
      <a href="${mapsURL(spot.query)}" target="_blank" rel="noopener"><span>⌖</span> 地図</a>
      <a href="${tabelogURL(spot.name,spot.addr)}" target="_blank" rel="noopener"><span>↗</span> 食べログ</a>
    </span>
  </article>`
}
function matchesSpot(spot){const term=searchInput.value.trim().toLowerCase();const catMatch=activeCat==='all'?true:activeCat==='top'?Boolean(spot.rank):spot.cat===activeCat;return catMatch&&(!term||spot._search.includes(term))}

let listRenderTimer=null;
function syncCardStates(){
  spotList.querySelectorAll('.spot-item').forEach(card=>{
    const idx=Number(card.dataset.idx);
    card.classList.toggle('selected',idx===selectedIndex);
    card.classList.toggle('route-focus',routeFocus.has(idx));
  });
}
function bindSpotCards(){
  spotList.querySelectorAll('.spot-item').forEach((card,i)=>{
    const idx=Number(card.dataset.idx);
    card.style.setProperty('--stagger',`${Math.min(i,12)*24}ms`);
    card.classList.add('card-enter');
    card.querySelector('.spot-item-main')?.addEventListener('click',()=>selectSpot(idx,{focus:true}));
  });
  syncCardStates();
}
function commitListRender(){
  const visible=SPOTS.filter(matchesSpot);
  spotList.innerHTML=visible.map(spotItemHTML).join('');
  $('resultCount').textContent=`${visible.length} / ${SPOTS.length}`;
  $('noResults').classList.toggle('show',visible.length===0);
  SPOTS.forEach((spot,idx)=>markers[idx].setOpacity(matchesSpot(spot)?1:.18));
  requestAnimationFrame(()=>{
    spotList.classList.remove('grid-updating');
    bindSpotCards();
  });
}
function renderList({animate=true}={}){
  clearTimeout(listRenderTimer);
  if(animate&&spotList.children.length){
    spotList.classList.add('grid-updating');
    listRenderTimer=setTimeout(commitListRender,120);
  }else{
    commitListRender();
  }
}
chips.forEach(chip=>chip.addEventListener('click',()=>{
  if(chip.classList.contains('active'))return;
  chips.forEach(c=>c.classList.remove('active'));
  chip.classList.add('active');
  activeCat=chip.dataset.cat;
  routeFocus.clear();
  renderList({animate:true});
}));
let searchTimer=null;
searchInput.addEventListener('input',()=>{
  routeFocus.clear();
  clearTimeout(searchTimer);
  searchTimer=setTimeout(()=>renderList({animate:true}),90);
});

const mapDetailBackdrop=$('mapDetailBackdrop');
function setMobileDetailOpen(open){
  if(!mobileMapMode)return;
  document.body.classList.toggle('map-detail-open',open);
  if(mapDetailBackdrop){
    mapDetailBackdrop.classList.toggle('open',open);
    mapDetailBackdrop.setAttribute('aria-hidden',String(!open));
  }
}
mapDetailBackdrop?.addEventListener('click',()=>clearDetail());

function selectSpot(idx,{focus=true,keepPopup=false}={}){
  selectedIndex=idx;
  const spot=SPOTS[idx];
  $('spotDetail').dataset.open='true';
  setMobileDetailOpen(true);
  $('spotDetailContent').hidden=false;
  $('detailRank').textContent=spot.rank?`RANK ${spot.rank}`:'';
  $('detailTag').textContent=spot.tag;
  $('detailName').textContent=spot.name;
  $('detailDist').textContent=spot.dist;
  $('detailCost').textContent=spot.cost;
  $('detailDistTier').textContent=DIST_TIER_LABEL[spot._distTier];
  $('detailCostTier').textContent=COST_TIER_LABEL[spot._costTier];
  $('detailDistMetric').dataset.tier=spot._distTier;
  $('detailCostMetric').dataset.tier=spot._costTier;
  $('detailDesc').textContent=spot.desc;
  $('detailMaps').href=mapsURL(spot.query);
  $('detailTabelog').href=tabelogURL(spot.name,spot.addr);
  if(focus){map.flyTo([spot.lat,spot.lng],16,{duration:.55});markers[idx].openPopup()}
  else if(!keepPopup){markers[idx].openPopup()}
  syncCardStates();
  const card=spotList.querySelector(`.spot-item[data-idx="${idx}"]`);
  if(card){
    card.classList.remove('selection-pulse');
    void card.offsetWidth;
    card.classList.add('selection-pulse');
    setTimeout(()=>card.classList.remove('selection-pulse'),760);
  }
}
function clearDetail(){selectedIndex=null;$('spotDetail').dataset.open='false';$('spotDetailContent').hidden=true;setMobileDetailOpen(false);map.closePopup();syncCardStates()}
$('spotDetailClose').addEventListener('click',clearDetail);

document.querySelectorAll('[data-route]').forEach(btn=>btn.addEventListener('click',()=>{
  const names=ROUTES[btn.dataset.route]||[];
  const indices=names.map(name=>SPOTS.findIndex(s=>s.name===name)).filter(i=>i>=0);
  routeFocus=new Set(indices);
  const points=indices.map(i=>[SPOTS[i].lat,SPOTS[i].lng]);
  if(points.length)map.fitBounds(points,{padding:[42,42],maxZoom:15});
  syncCardStates();
}));

const DIAG_QUESTIONS=[
  {key:'cat',title:'今夜は、どんなお店で過ごしたいですか？',options:[
    {label:'🍶 日本酒を中心に楽しみたい',value:'sake'},
    {label:'🥃 BARでじっくり飲みたい',value:'bar'},
    {label:'🐟 海鮮や肴も楽しみたい',value:'food'},
    {label:'🥩 肉料理をしっかり食べたい',value:'meat'},
    {label:'✨ ジャンルにはこだわらない',value:'all'}
  ]},
  {key:'budget',title:'1人あたりの予算は、どのくらいを考えていますか？',options:[
    {label:'3,000円以内で軽く楽しみたい',value:'light'},
    {label:'3,000〜7,000円くらい',value:'mid'},
    {label:'7,000円以上でも良いお店を選びたい',value:'high'},
    {label:'予算は特に決めていない',value:'any'}
  ]},
  {key:'dist',title:'ホテルから、どのくらいの距離までなら移動できますか？',options:[
    {label:'徒歩10分くらいまでがいい',value:'near'},
    {label:'少し歩くくらいなら大丈夫',value:'mid'},
    {label:'タクシーで移動する距離でもOK',value:'far'}
  ]}
];
function parseAvgCost(costStr){const nums=(costStr.match(/[\d,]+(?=円)/g)||[]).map(n=>parseInt(n.replace(/,/g,''),10));return nums.length?nums.reduce((a,b)=>a+b,0)/nums.length:5000}
function parseKm(distStr){const m=distStr.match(/([\d.]+)km/);return m?parseFloat(m[1]):1.5}
SPOTS.forEach(s=>{const avg=parseAvgCost(s.cost);s._costTier=avg<=3500?'light':avg<=7000?'mid':'high';const km=parseKm(s.dist);s._distTier=km<=1?'near':km<=2?'mid':'far'});
function pickResults(a){let pool=SPOTS.filter(s=>a.cat==='all'||s.cat===a.cat);if(!pool.length)pool=SPOTS.slice();return pool.map(s=>({s,score:s.stars*3+(s.rank?11-s.rank:0)+(a.budget!=='any'&&s._costTier===a.budget?12:0)+(s._distTier===a.dist?8:0)})).sort((x,y)=>y.score-x.score).slice(0,3).map(x=>x.s)}
const diagOverlay=$('diagOverlay'),diagContent=$('diagContent'),diagProgress=$('diagProgress');let diagStep=0,diagAnswers={};
function renderDiagProgress(){diagProgress.innerHTML=DIAG_QUESTIONS.map((_,i)=>`<i class="diag-dot ${i<diagStep?'done':i===diagStep?'active':''}"></i>`).join('')}
function renderQuestion(){renderDiagProgress();const q=DIAG_QUESTIONS[diagStep];diagContent.innerHTML=`<div class="diag-eyebrow">質問 ${diagStep+1} / 3</div><div class="diag-question">${q.title}</div><div class="diag-options">${q.options.map(o=>`<button class="diag-option" type="button" data-value="${o.value}">${o.label}</button>`).join('')}</div>${diagStep>0?'<button class="diag-back" id="diagBack" type="button">← 前の質問に戻る</button>':''}`;diagContent.querySelectorAll('.diag-option').forEach(btn=>btn.addEventListener('click',()=>{diagAnswers[q.key]=btn.dataset.value;diagStep++;diagStep>=DIAG_QUESTIONS.length?renderResult():renderQuestion()}));$('diagBack')?.addEventListener('click',()=>{diagStep--;renderQuestion()})}
function renderResult(){diagProgress.innerHTML=DIAG_QUESTIONS.map(()=>'<i class="diag-dot done"></i>').join('');const picks=pickResults(diagAnswers);diagContent.innerHTML=`<div class="diag-eyebrow">RESULT</div><div class="diag-result-title">あなたに合いそうなお店を3軒選びました</div>${picks.map((s,i)=>`<button class="diag-pick ${i===0?'top':''}" type="button" data-idx="${s._idx}"><div class="diag-pick-flag">${i===0?'おすすめ':`0${i+1}`}</div><div class="diag-pick-name">${s.name}</div><div class="diag-pick-meta"><span>${s.cost}</span><span>${s.dist}</span></div></button>`).join('')}<button class="diag-restart" id="diagRestart" type="button">やり直す</button>`;diagContent.querySelectorAll('.diag-pick').forEach(btn=>btn.addEventListener('click',()=>{closeDiagnosis();selectSpot(Number(btn.dataset.idx),{focus:true})}));$('diagRestart').addEventListener('click',startDiagnosis)}
function startDiagnosis(){diagStep=0;diagAnswers={};renderQuestion()}
function openDiagnosis(){startDiagnosis();diagOverlay.classList.add('open');diagOverlay.setAttribute('aria-hidden','false');document.body.style.overflow='hidden'}
function closeDiagnosis(){diagOverlay.classList.remove('open');diagOverlay.setAttribute('aria-hidden','true');document.body.style.overflow=''}
$('diagnosisTrigger').addEventListener('click',openDiagnosis);$('diagClose').addEventListener('click',closeDiagnosis);diagOverlay.addEventListener('click',e=>{if(e.target===diagOverlay)closeDiagnosis()});document.addEventListener('keydown',e=>{if(e.key==='Escape')closeDiagnosis()});
renderList({animate:false});window.__uxReady?.();


// v18.6: mobile search/filter controls stay collapsed until requested.
const mapControlsToggle=document.getElementById('mapControlsToggle');
const mapControlsPanel=document.getElementById('mapControlsPanel');
const mapControlsSummary=document.getElementById('mapControlsSummary');
function syncMapControlsSummary(){
  if(!mapControlsSummary)return;
  const active=document.querySelector('.filter-chips .chip.active');
  const term=searchInput?.value?.trim();
  const bits=[];
  if(active&&active.dataset.cat!=='all')bits.push(active.textContent.replace(/\s+/g,' ').trim());
  if(term)bits.push(`「${term}」`);
  mapControlsSummary.textContent=bits.length?bits.join(' / '):'すべて';
}
if(mapControlsToggle&&mapControlsPanel){
  mapControlsToggle.addEventListener('click',()=>{
    const open=mapControlsToggle.getAttribute('aria-expanded')==='true';
    mapControlsToggle.setAttribute('aria-expanded',String(!open));
    mapControlsPanel.classList.toggle('mobile-open',!open);
  });
  document.querySelectorAll('.filter-chips .chip').forEach(btn=>btn.addEventListener('click',()=>{
    syncMapControlsSummary();
    if(window.innerWidth<=900){
      mapControlsToggle.setAttribute('aria-expanded','false');
      mapControlsPanel.classList.remove('mobile-open');
    }
    window.dispatchEvent(new Event('fukuoka:filter-change'));
  }));
  searchInput?.addEventListener('input',syncMapControlsSummary);
  syncMapControlsSummary();
}
