/* BUILD: v18.7-shieba-travel-role-20260829 */
(() => {
  'use strict';

  const USERS = new Set(['hinako','shieba']);
  const LABELS = { hinako:'ひなこ', shieba:'しえば' };
  const TRIP_DATE = '2026-09-05';
  const STAGE_ORDER = { week:1, three:2, eve:3, today:4 };
  const STAGE_UNLOCK = { week:7, three:3, eve:1, today:0 };
  const STAGES = [
    { key:'week', date:'8/29', icon:'🔎', title:'不足品を確認', detail:'買い足しが必要かだけ見る', unlockDate:'2026-08-29' },
    { key:'three', date:'9/2', icon:'🎫', title:'必須品を確認', detail:'チケット・身分証・決済・予約', unlockDate:'2026-09-02' },
    { key:'eve', date:'9/4', icon:'🎒', title:'荷詰めする', detail:'メインバッグと手荷物を完成', unlockDate:'2026-09-04' },
    { key:'today', date:'9/5', icon:'✅', title:'最後の5点', detail:'家を出る直前に確認', unlockDate:'2026-09-05' }
  ];

  const COMMON_FINAL_ITEMS = [
    {id:'phoneToday',icon:'📱',label:'スマホ',detail:'家を出る直前に確認',stage:'today',place:'ポケット'},
    {id:'walletToday',icon:'👛',label:'財布',detail:'家を出る直前に確認',stage:'today',place:'手荷物'},
    {id:'idToday',icon:'🪪',label:'本人確認書類',detail:'財布に入っているか確認',stage:'today',place:'手荷物'},
    {id:'ticketToday',icon:'🎫',label:'航空券・ライブチケット表示',detail:'スマホで開ける',stage:'today',place:'スマホ'},
    {id:'batteryToday',icon:'🔋',label:'モバイルバッテリー',detail:'充電済みで持ったか確認',stage:'today',place:'手荷物'}
  ];

  const ITEMS_BY_USER = {
    hinako: [
      {id:'buySunscreen',icon:'☀️',label:'日焼け止めを買う',detail:'福岡の屋外移動・志賀島対策',stage:'week',place:'買い足し'},
      {id:'buyDeodorant',icon:'🧼',label:'制汗剤・デオドラントを買う',detail:'ライブと暑さ対策',stage:'week',place:'買い足し'},
      {id:'buyDayBag',icon:'🎒',label:'小型バッグを用意',detail:'ファスナー付き15〜20L。ライブ当日に使用',stage:'week',place:'買い足し'},
      {id:'buyZipBags',icon:'🗂️',label:'ジップ袋を買う',detail:'薬・ケーブル・ちびぬいの仕分け用',stage:'week',place:'買い足し'},
      {id:'battery',icon:'🔋',label:'モバイルバッテリー',detail:'持っているか・正常に充電できるか確認',stage:'week',place:'手荷物'},
      {id:'medsStock',icon:'💊',label:'薬の残量を確認',detail:'フィナステリド・ミノキシジル・頭皮系を3日分＋予備',stage:'week',place:'手荷物'},
      {id:'clothesCount',icon:'👕',label:'衣類が足りるか確認',detail:'半袖上3枚・下着3組・靴下3組・ボトムス1本',stage:'week',place:'メインリュック'},

      {id:'liveTicket',icon:'🎫',label:'ライブチケット',detail:'スマホでログイン・表示できる',stage:'three',place:'スマホ'},
      {id:'idWalletIc',icon:'🪪',label:'財布・身分証・ICカード',detail:'すべて財布に入っているか確認',stage:'three',place:'手荷物'},
      {id:'reservationShots',icon:'📸',label:'ANA・ホテル予約情報',detail:'オフラインでも見られるようスクショ',stage:'three',place:'スマホ'},
      {id:'liveGoodsCheck',icon:'✨',label:'ライブグッズを確認',detail:'法被・UO・ライブ用タオル・ちびぬい4体',stage:'three',place:'小型バッグ'},
      {id:'electronicsCheck',icon:'🎧',label:'電子機器を確認',detail:'イヤホン2つ・充電器2つ・充電ケーブル・HDMI',stage:'three',place:'手荷物'},
      {id:'rainCheck',icon:'☂️',label:'折りたたみ傘を確認',detail:'壊れていないか・リュックに入るか',stage:'three',place:'メインリュック'},

      {id:'clothesPack',icon:'👕',label:'洋服・下着・靴下',detail:'着ていく半袖1枚＋収納2枚。ボトムスは1本でOK',stage:'eve',place:'メインリュック'},
      {id:'sleepwearPack',icon:'🌙',label:'寝巻き',detail:'黒と普通の2日分。減らすなら1セットでも可',stage:'eve',place:'メインリュック'},
      {id:'medsPack',icon:'💊',label:'薬・頭皮用品',detail:'フィナステリド・ミノキシジル・頭皮系',stage:'eve',place:'ジップ袋'},
      {id:'skinCarePack',icon:'🧴',label:'化粧水・乳液・ボディ保湿',detail:'液漏れしないようまとめる',stage:'eve',place:'ジップ袋'},
      {id:'oralCarePack',icon:'🪥',label:'歯ブラシ・舌ブラシ',detail:'洗面用品としてまとめる',stage:'eve',place:'洗面ポーチ'},
      {id:'groomingPack',icon:'🪮',label:'身だしなみ用品',detail:'銀のブラシ・ヘアバンド・ひげ剃り・顔剃り',stage:'eve',place:'洗面ポーチ'},
      {id:'sunDeoPack',icon:'☀️',label:'日焼け止め・制汗剤',detail:'朝すぐ使える場所へ',stage:'eve',place:'小型バッグ'},
      {id:'sleepPack',icon:'😴',label:'アイマスク',detail:'ホテル・移動中用',stage:'eve',place:'手荷物'},
      {id:'earphonesPack',icon:'🎧',label:'イヤホン2つ',detail:'両方とも充電・動作確認',stage:'eve',place:'手荷物'},
      {id:'chargersPack',icon:'⚡',label:'充電器2つ・充電ケーブル',detail:'朝使う物は出発前に入れる',stage:'eve',place:'ジップ袋'},
      {id:'hdmiPack',icon:'🖥️',label:'HDMIケーブル',detail:'ホテルで使う場合のみ',stage:'eve',place:'ジップ袋'},
      {id:'liveGoodsPack',icon:'✨',label:'法被・UO・ライブ用タオル',detail:'ライブ当日は小型バッグへ移す',stage:'eve',place:'メインリュック'},
      {id:'plushPack',icon:'🧸',label:'ちびぬい4体',detail:'汚れ防止のジップ袋にまとめる',stage:'eve',place:'ジップ袋'},
      {id:'sweatTowelPack',icon:'🧻',label:'汗拭き用タオル',detail:'ライブ用タオルとは別',stage:'eve',place:'小型バッグ'},
      {id:'tissuesPack',icon:'🧻',label:'ティッシュ・ウェットティッシュ',detail:'すぐ取り出せる場所へ',stage:'eve',place:'小型バッグ'},
      {id:'bagsPack',icon:'🛍️',label:'ビニール袋・ジップ袋',detail:'汗をかいた服・濡れた物・小物の仕分け用',stage:'eve',place:'メインリュック'},
      {id:'umbrella',icon:'☂️',label:'折りたたみ傘',detail:'前日の天気に関係なく携帯',stage:'eve',place:'メインリュック'},
      {id:'onlineCheckin',icon:'✈️',label:'2人分をオンラインチェックイン',detail:'hinako・shiebaを選択し、shieba用の搭乗券QRを共有',stage:'eve',place:'スマホ'},
      {id:'batteryCharge',icon:'🔋',label:'モバイルバッテリーを満充電',detail:'スマホが航空券・予約情報を兼ねるため必須',stage:'eve',place:'手荷物'},
      ...COMMON_FINAL_ITEMS
    ],
    shieba: [
      {id:'battery',icon:'🔋',label:'モバイルバッテリー',detail:'持っているか・充電できるか確認',stage:'week',place:'手荷物'},
      {id:'cable',icon:'🔌',label:'充電器・充電ケーブル',detail:'スマホ用があるか確認',stage:'week',place:'手荷物'},
      {id:'clothesCount',icon:'👕',label:'着替え・下着・靴下',detail:'2泊3日分が足りるか確認',stage:'week',place:'メインバッグ'},
      {id:'toiletriesStock',icon:'🪥',label:'必要な洗面用品',detail:'歯ブラシなど自分が普段使う物だけ確認',stage:'week',place:'メインバッグ'},
      {id:'liveGoodsCheck',icon:'✨',label:'持っていくライブグッズ',detail:'タオル・ぬい・その他本人が使う物を確認',stage:'week',place:'ライブ用バッグ'},

      {id:'liveTicket',icon:'🎫',label:'ライブチケット',detail:'スマホでログイン・表示できる',stage:'three',place:'スマホ'},
      {id:'id',icon:'🪪',label:'本人確認書類',detail:'有効なものを用意',stage:'three',place:'手荷物'},
      {id:'wallet',icon:'👛',label:'財布・決済手段・ICカード',detail:'現金やカードも必要に応じて確認',stage:'three',place:'手荷物'},
      {id:'clothesPack',icon:'👕',label:'着替え・下着・靴下を詰める',detail:'2泊3日分',stage:'eve',place:'メインバッグ'},
      {id:'toiletriesPack',icon:'🪥',label:'必要な洗面用品を詰める',detail:'化粧品などは本人が必要な物だけ',stage:'eve',place:'メインバッグ'},
      {id:'liveGoodsPack',icon:'✨',label:'ライブグッズを詰める',detail:'ライブ用タオル・ぬい・その他使う物',stage:'eve',place:'ライブ用バッグ'},
      {id:'boardingPassReceived',icon:'✈️',label:'自分用の搭乗券を保存',detail:'hinakoから届いたQRコードをスマホに保存',stage:'eve',place:'スマホ'},
      {id:'chargerPack',icon:'⚡',label:'充電器・充電ケーブル',detail:'朝使う物は出発前に入れる',stage:'eve',place:'手荷物'},
      {id:'batteryCharge',icon:'🔋',label:'モバイルバッテリーを満充電',detail:'夜に充電',stage:'eve',place:'手荷物'},
      {id:'umbrella',icon:'☂️',label:'折りたたみ傘',detail:'前日の天気に関係なく携帯',stage:'eve',place:'メインバッグ'},
      ...COMMON_FINAL_ITEMS
    ]
  };

  const finalIds = ['phoneToday','walletToday','idToday','ticketToday','batteryToday'];
  const $ = id => document.getElementById(id);

  const params = new URLSearchParams(location.search);
  const requested = params.get('user');
  const stored = localStorage.getItem('fukuokaActiveUser');
  const user = USERS.has(requested) ? requested : (USERS.has(stored) ? stored : 'hinako');
  localStorage.setItem('fukuokaActiveUser', user);
  if (requested !== user) {
    const u = new URL(location.href);
    u.searchParams.set('user', user);
    history.replaceState(null, '', u);
  }

  const items = ITEMS_BY_USER[user];
  const STORAGE_KEY = `fukuokaPackingState:${user}`;
  let state = load();

  function load(){
    try{
      const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{"checked":{}}');
      return parsed && typeof parsed === 'object' ? {checked:parsed.checked || {}, checkedAt:parsed.checkedAt || {}} : {checked:{},checkedAt:{}};
    }catch{return {checked:{},checkedAt:{}};}
  }
  function save(){ localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }

  function tokyoDateString(){
    return new Intl.DateTimeFormat('en-CA', {
      timeZone:'Asia/Tokyo', year:'numeric', month:'2-digit', day:'2-digit'
    }).format(new Date());
  }
  function daysUntil(date){
    const today = new Date(`${tokyoDateString()}T00:00:00+09:00`);
    const target = new Date(`${date}T00:00:00+09:00`);
    return Math.round((target - today) / 86400000);
  }
  function isUnlocked(stage){ return daysUntil(TRIP_DATE) <= STAGE_UNLOCK[stage]; }
  function currentStage(){
    const d = daysUntil(TRIP_DATE);
    if(d > 7) return null;
    if(d > 3) return 'week';
    if(d > 1) return 'three';
    if(d === 1) return 'eve';
    if(d === 0) return 'today';
    return null;
  }
  function nextStage(){
    const current = currentStage();
    if(current){
      const next = STAGES.find(s => STAGE_ORDER[s.key] === STAGE_ORDER[current] + 1);
      return next || null;
    }
    return STAGES.find(s => daysUntil(s.unlockDate) >= 0) || null;
  }
  function phaseData(){
    const d = daysUntil(TRIP_DATE);
    const stage = currentStage();
    if(d > 7) return {
      key:'wait', badge:'待機中', icon:'✓',
      title:'今は準備不要',
      text:'8/28までは持ち物チェックも荷詰めも必要ありません。',
      nextDate:'8/29', nextText:'不足品があるか確認する',
      nextDetail:'買い足しが必要かを見るだけ。荷詰めはまだしません。', nextTarget:'2026-08-29'
    };
    if(stage === 'week') return {
      key:'week', badge:'8/29〜', icon:'🔎',
      title:'不足している物だけ確認',
      text:'この段階では買い足し判断だけでOKです。荷詰めはまだしません。',
      nextDate:'9/2', nextText:'必須品を確認する',
      nextDetail:'チケット・身分証・決済・予約情報を確認します。', nextTarget:'2026-09-02'
    };
    if(stage === 'three') return {
      key:'three', badge:'9/2〜', icon:'🎫',
      title:'入場・移動に必要な物を確認',
      text:'電子チケット、本人確認書類、決済手段、予約情報を先に固めます。',
      nextDate:'9/4', nextText:'荷詰めを完成させる',
      nextDetail:'メインバッグと手荷物をこの日に完成させます。', nextTarget:'2026-09-04'
    };
    if(stage === 'eve') return {
      key:'eve', badge:'9/4', icon:'🎒',
      title:'今日は荷詰めを完成',
      text:'前段階の未完了も含めて、メインバッグと手荷物を完成させます。',
      nextDate:'9/5', nextText:'家を出る前に5点確認',
      nextDetail:'スマホ・財布・本人確認書類・チケット・モバイルバッテリー。', nextTarget:'2026-09-05'
    };
    if(stage === 'today') return {
      key:'today', badge:'9/5', icon:'✅',
      title:'家を出る前に5点だけ確認',
      text:'忘れると困る物だけ、最後に手元で確認して出発します。',
      nextDate:'TODAY', nextText:'確認できたら出発',
      nextDetail:'必須品はスーツケースではなく手元のバッグ側に。', nextTarget:TRIP_DATE
    };
    return {
      key:'trip', badge:'遠征中', icon:'✈️',
      title:'遠征中', text:'必須品は手荷物から離さないようにします。',
      nextDate:'LIVE', nextText:'持ち物を手元で管理', nextDetail:'移動時の置き忘れだけ注意。', nextTarget:TRIP_DATE
    };
  }

  function stageState(stage){
    const current = currentStage();
    if(current === stage) return 'active';
    if(isUnlocked(stage) && current && STAGE_ORDER[stage] < STAGE_ORDER[current]) return 'done';
    const next = nextStage();
    if(next && next.key === stage) return 'next';
    return 'future';
  }
  function stageStatusLabel(stage){
    const stateName = stageState(stage);
    if(stateName === 'active') return '今ここ';
    if(stateName === 'done') return '確認済み時期';
    if(stateName === 'next') return '次';
    return 'まだ先';
  }
  function stageName(stage){
    return {week:'7日前',three:'3日前',eve:'前日',today:'当日'}[stage] || '';
  }

  const ITEM_UNLOCK_AT = { liveTicket: '2026-09-03T15:00:00+09:00' };

  function itemIsUnlocked(item){
    const unlockAt = ITEM_UNLOCK_AT[item?.id];
    if(unlockAt) return Date.now() >= Date.parse(unlockAt);
    return isUnlocked(item.stage);
  }

  function sanitizeLockedChecks(){
    let changed = false;
    for(const item of items){
      if(!itemIsUnlocked(item) && state.checked[item.id]){
        delete state.checked[item.id]; changed = true;
      }
    }
    if(changed) save();
  }
  function setChecked(id, checked){
    const item = items.find(i => i.id === id);
    if(!item || !itemIsUnlocked(item)) return;
    state.checked[id] = checked;
    state.checkedAt = state.checkedAt || {};
    if(checked) state.checkedAt[id] = new Date().toISOString(); else delete state.checkedAt[id];
    save(); render();
  }

  function createTaskRow(item, {locked=false, overdue=false}={}){
    const label = document.createElement('label');
    const itemLocked = locked || !itemIsUnlocked(item);
    label.className = `task-row${state.checked[item.id] ? ' done' : ''}${itemLocked ? ' locked' : ''}${overdue ? ' overdue' : ''}`;
    const input = document.createElement('input');
    input.type = 'checkbox'; input.checked = !!state.checked[item.id]; input.disabled = itemLocked;
    input.setAttribute('aria-label', item.label);
    input.addEventListener('change', () => setChecked(item.id, input.checked));

    const icon = document.createElement('span'); icon.className = 'task-icon'; icon.textContent = item.icon;
    const copy = document.createElement('span'); copy.className = 'task-copy';
    const b = document.createElement('b'); b.textContent = item.label;
    const small = document.createElement('small'); small.textContent = item.detail;
    copy.append(b, small);
    if(state.checked[item.id] && state.checkedAt?.[item.id]){
      const t=document.createElement('span'); t.className='ux-check-time';
      const d=new Date(state.checkedAt[item.id]);
      t.textContent=`確認済み ${new Intl.DateTimeFormat('ja-JP',{timeZone:'Asia/Tokyo',month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'}).format(d)}`; copy.append(t);
    }
    const place = document.createElement('em'); place.className = 'task-place';
    place.textContent = itemLocked ? (item.id === 'liveTicket' ? '9/3 15:00 に解禁' : `${stageName(item.stage)}に解禁`) : (overdue ? '未完了' : item.place);
    label.append(input, icon, copy, place);
    return label;
  }

  function renderStageRail(){
    const rail = $('stageRail');
    if(!rail)return;
    rail.replaceChildren(...STAGES.map(stage => {
      const card = document.createElement('article');
      card.className = 'stage-card'; card.dataset.state = stageState(stage.key);
      card.innerHTML = `
        <div class="stage-card-head"><span class="stage-card-icon">${stage.icon}</span><time>${stage.date}</time></div>
        <b>${stage.title}</b><small>${stage.detail}</small>
        <span class="stage-state">${stageStatusLabel(stage.key)}</span>`;
      return card;
    }));
  }

  function renderNowTasks(){
    const current = currentStage();
    let nowItems = [];
    if(current){
      const currentOrder = STAGE_ORDER[current];
      nowItems = items.filter(item => itemIsUnlocked(item) && !state.checked[item.id] && STAGE_ORDER[item.stage] <= currentOrder);
    }
    $('nowTaskBadge').textContent = `${nowItems.length}件`;
    $('nowTaskEmpty').style.display = nowItems.length ? 'none' : 'flex';
    if(!current){
      $('nowTaskEmpty').querySelector('b').textContent = '今はチェック不要です';
      $('nowTaskEmpty').querySelector('p').textContent = '8/29になったら、不足している物がないかだけ確認します。';
    }else if(!nowItems.length){
      $('nowTaskEmpty').querySelector('b').textContent = '今の準備は完了です';
      $('nowTaskEmpty').querySelector('p').textContent = '次の準備日までは追加でやることはありません。';
    }
    $('nowTaskList').replaceChildren(...nowItems.map(item => createTaskRow(item, {overdue:STAGE_ORDER[item.stage] < STAGE_ORDER[current]})));
  }

  function renderFinalFive(){
    const locked = daysUntil(TRIP_DATE) > 0;
    $('departurePanel').dataset.locked = String(locked);
    const finals = items.filter(i => finalIds.includes(i.id));
    const nodes = finals.map(item => {
      const label = document.createElement('label'); label.className = 'final-item';
      const input = document.createElement('input'); input.type = 'checkbox'; input.disabled = locked; input.checked = !!state.checked[item.id];
      input.setAttribute('aria-label', item.label);
      input.addEventListener('change', () => setChecked(item.id, input.checked));
      const icon = document.createElement('span'); icon.textContent = item.icon;
      const b = document.createElement('b'); b.textContent = item.label;
      label.append(input, icon, b); return label;
    });
    $('finalFiveGrid').replaceChildren(...nodes);
    const done = finals.filter(i => state.checked[i.id]).length;
    $('finalFiveState').textContent = locked ? '9/5に確認' : `${done}/5 確認`;
  }

  function renderAllSections(){
    const current = currentStage();
    const container = $('packingSections');
    const previousOpenStageKeys = new Set(
      container ? [...container.querySelectorAll('details[open]')].map(el => el.dataset.stageKey) : []
    );
    container.replaceChildren(...STAGES.map(stage => {
      const subset = items.filter(i => i.stage === stage.key);
      const checked = subset.filter(i => state.checked[i.id]).length;
      const locked = !isUnlocked(stage.key);
      const details = document.createElement('details');
      details.className = 'stage-details';
      details.dataset.state = stageState(stage.key);
      details.dataset.stageKey = stage.key;
      if(stage.key === current || previousOpenStageKeys.has(stage.key)) details.open = true;
      const summary = document.createElement('summary');
      summary.innerHTML = `
        <span class="stage-summary-icon">${stage.icon}</span>
        <span class="stage-summary-copy"><b>${stage.date}　${stage.title}</b><small>${stage.detail}</small></span>
        <span class="stage-summary-status">${locked ? 'まだ操作できません' : `${checked}/${subset.length}`}</span>
        <span class="stage-chevron">›</span>`;
      const itemsWrap = document.createElement('div'); itemsWrap.className = 'stage-items';
      itemsWrap.replaceChildren(...subset.map(item => createTaskRow(item, {locked})));
      details.append(summary, itemsWrap); return details;
    }));
  }

  function render(){
    const d = daysUntil(TRIP_DATE);
    const phase = phaseData();
    $('producerName').textContent = LABELS[user];
    const scope = $('packingScope');
    if(scope){
      scope.textContent = user === 'hinako'
        ? 'ひなこ専用の詳細リストです。薬・身だしなみ用品・ライブ用品まで個別に確認できます。先の項目は確認できますが、チェック操作はその日までロックされます。'
        : 'しえば向けの必要最低限リストです。旅行必須品と、本人が使うライブグッズだけを表示しています。先の項目は確認できますが、チェック操作はその日までロックされます。';
    }
    $('tripCountdown').textContent = d > 0 ? `出発まで ${d}日` : d === 0 ? '出発日' : '遠征中';
    $('actionBoard').dataset.phase = phase.key;
    $('phaseBadge').textContent = phase.badge;
    $('phaseIcon').textContent = phase.icon;
    $('phaseTitle').textContent = phase.title;
    $('phaseText').textContent = phase.text;
    $('phaseNextDate').textContent = phase.nextDate;
    $('phaseNextText').textContent = phase.nextText;
    $('phaseNextDetail').textContent = phase.nextDetail;
    const nextDays = daysUntil(phase.nextTarget);
    $('nextCountdown').textContent = phase.key === 'trip' ? '遠征中' : nextDays > 0 ? `あと${nextDays}日` : nextDays === 0 ? '今日' : '実施時期';
    renderStageRail();
    renderAllSections();
  }

  sanitizeLockedChecks();
  $('resetPackingBtn').addEventListener('click', () => {
    if(!confirm('解禁済みのチェックをリセットしますか？')) return;
    const next = {checked:{...state.checked},checkedAt:{...(state.checkedAt||{})}};
    for(const item of items){ if(itemIsUnlocked(item)){ delete next.checked[item.id]; delete next.checkedAt[item.id]; } }
    state = next; save(); render();
  });
  render();
  window.__uxReady?.();
})();
