/* BUILD: v17.4-next-action-state-aware-20260814 */
(() => {
  'use strict';

  const USERS = new Set(['hinako','shieba']);
  const LABELS = {hinako:'ひなこ',shieba:'しえば'};
  const TRIP = '2026-09-05';
  const LIVE = '2026-09-06';
  const RETURN = '2026-09-07';
  const FUKUOKA = {latitude:'33.5904',longitude:'130.4017'};
  const NOKO = {latitude:'33.6235',longitude:'130.3000'};

  const params = new URLSearchParams(location.search);
  const requested = params.get('user');
  const stored = localStorage.getItem('fukuokaActiveUser');
  const user = USERS.has(requested) ? requested : (USERS.has(stored) ? stored : 'hinako');
  localStorage.setItem('fukuokaActiveUser',user);

  if(requested !== user){
    const u = new URL(location.href);
    u.searchParams.set('user',user);
    history.replaceState(null,'',u);
  }

  const STATE_KEY = `fukuokaRiskState:${user}`;
  const PACK_KEY = `fukuokaPackingRisk:${user}`;
  const RAW_PACK_KEY = `fukuokaPackingState:${user}`;
  const CONFIRM_KEY = `fukuokaRiskConfirmed:${user}`;
  const $ = id => document.getElementById(id);

  const DEFAULT = {
    phase:'before',outbound:'normal',hotel:'planned',
    event:'normal',live:'normal',return:'normal'
  };
  const VALID = {
    phase:new Set(['before','outbound','fukuoka','live','return']),
    outbound:new Set(['normal','watch','eligible','disrupted','arrived']),
    hotel:new Set(['planned','opened','issue']),
    event:new Set(['normal','unchecked','suspended']),
    live:new Set(['normal','rain','transit','severe','completed']),
    return:new Set(['normal','watch','eligible','cancelled'])
  };
  const LEVEL_RANK = {low:0,pending:0.5,watch:1,high:2,critical:3};
  const LEVEL_LABEL = {low:'低',pending:'未判定',watch:'注意',high:'高',critical:'緊急'};

  let state = loadState();
  let confirmed = loadConfirmed();
  let weatherRisk = null;
  let jmaRisk = 0;
  let marineRisk = null;
  let weatherAutoOk = false;
  let jmaAutoOk = false;
  let marineAutoOk = false;
  let deviceHealth = {checked:false, ok:null, issues:[]};
  let packing = null;

  function tokyoYmd(){
    return new Intl.DateTimeFormat('en-CA',{
      timeZone:'Asia/Tokyo',year:'numeric',month:'2-digit',day:'2-digit'
    }).format(new Date());
  }
  function daysUntil(date){
    const a = new Date(`${tokyoYmd()}T00:00:00+09:00`);
    const b = new Date(`${date}T00:00:00+09:00`);
    return Math.round((b-a)/86400000);
  }
  function loadState(){
    try{
      const saved = JSON.parse(localStorage.getItem(STATE_KEY)||'{}');
      const clean = {...DEFAULT};
      for(const key of Object.keys(DEFAULT)) if(VALID[key].has(saved[key])) clean[key]=saved[key];
      return clean;
    }catch{return {...DEFAULT}}
  }
  function saveState(){ localStorage.setItem(STATE_KEY,JSON.stringify(state)); }
  function loadConfirmed(){
    try{ const v=JSON.parse(localStorage.getItem(CONFIRM_KEY)||'{}'); return v && typeof v==='object' ? v : {}; }catch{return {}}
  }
  function saveConfirmed(){ localStorage.setItem(CONFIRM_KEY,JSON.stringify(confirmed)); }
  function markConfirmed(key){ confirmed[key]=tokyoYmd(); saveConfirmed(); }
  function confirmedOnOrAfter(key,date){ return !!confirmed[key] && confirmed[key] >= date; }
  function withUser(path){
    const u = new URL(path,location.href);
    u.searchParams.set('user',user);
    return `${u.pathname}${u.search}${u.hash}`;
  }

  const PACKING_STAGE_IDS = {
    hinako:{
      week:['buySunscreen','buyDeodorant','buyDayBag','buyZipBags','battery','medsStock','clothesCount'],
      three:['liveTicket','idWalletIc','reservationShots','liveGoodsCheck','electronicsCheck','rainCheck'],
      eve:['clothesPack','sleepwearPack','medsPack','skinCarePack','oralCarePack','groomingPack','sunDeoPack','sleepPack','earphonesPack','chargersPack','hdmiPack','liveGoodsPack','plushPack','sweatTowelPack','tissuesPack','bagsPack','umbrella','onlineCheckin','batteryCharge'],
      today:['phoneToday','walletToday','idToday','ticketToday','batteryToday']
    },
    shieba:{
      week:['battery','cable','clothesCount','toiletriesStock','liveGoodsCheck'],
      three:['liveTicket','id','wallet'],
      eve:['clothesPack','toiletriesPack','liveGoodsPack','boardingPassReceived','chargerPack','batteryCharge','umbrella'],
      today:['phoneToday','walletToday','idToday','ticketToday','batteryToday']
    }
  };
  const ITEM_UNLOCK_AT = { liveTicket: '2026-09-03T15:00:00+09:00' };

  function itemUnlocked(id){
    const unlockAt = ITEM_UNLOCK_AT[id];
    if(unlockAt) return Date.now() >= Date.parse(unlockAt);
    return true;
  }

  function getPackingStageIds(){
    return PACKING_STAGE_IDS[user] || PACKING_STAGE_IDS.hinako;
  }

  function readRawChecklistChecked(){
    try{
      const raw = JSON.parse(localStorage.getItem(RAW_PACK_KEY)||'{"checked":{}}');
      if(raw && typeof raw === 'object' && raw.checked && typeof raw.checked === 'object') return raw.checked;
    }catch{}
    try{
      const published = JSON.parse(localStorage.getItem(PACK_KEY)||'null');
      if(published && typeof published === 'object' && published.checked && typeof published.checked === 'object') return published.checked;
    }catch{}
    return {};
  }

  function readPackingSummary(){
    try{
      const published = JSON.parse(localStorage.getItem(PACK_KEY)||'null');
      if(published && published.version>=15) return published;
    }catch{}

    const d = daysUntil(TRIP);
    const stageIds = getPackingStageIds();
    const checked = readRawChecklistChecked();
    const unlock = {week:7,three:3,eve:1,today:0};
    const unlockedIds = Object.entries(stageIds).flatMap(([stage, ids]) => d <= unlock[stage] ? ids.filter(id => itemUnlocked(id)) : []);
    const missingIds = unlockedIds.filter(id => !checked[id]);
    const critical = d <= 0 ? stageIds.today.filter(id => itemUnlocked(id) && !checked[id]) : [];
    let level='low',label=d>7?'今は準備不要':missingIds.length?'準備中':'準備完了';
    if(critical.length){level='critical';label='出発前の必須確認あり'}
    else if(d===0 && !checked.batteryToday){level='high';label='最終確認が未完了'}
    else if(d===1 && missingIds.length){level='high';label='前日準備が未完了'}
    else if(d<=3 && missingIds.length){level='watch';label='必須品の確認待ち'}
    else if(d<=7 && missingIds.length){level='watch';label='不足品確認中'}
    return {
      version:15,daysToTrip:d,unlockedTotal:unlockedIds.length,
      unlockedDone:unlockedIds.length-missingIds.length,
      missingIds,missingLabels:missingIds,
      criticalMissingIds:critical,criticalMissingLabels:critical,
      level,label
    };
  }

  function activateChoices(){
    document.querySelectorAll('[data-question]').forEach(group=>{
      const key = group.dataset.question;
      group.querySelectorAll('[data-value]').forEach(button=>{
        const active = button.dataset.value === state[key];
        button.classList.toggle('active',active);
        button.setAttribute('aria-checked',String(active));
        button.setAttribute('role','radio');
      });
    });
  }
  function bindChoices(){
    document.querySelectorAll('[data-question]').forEach(group=>{
      const key = group.dataset.question;
      group.querySelectorAll('[data-value]').forEach(button=>{
        button.addEventListener('click',()=>{
          state[key] = button.dataset.value;
          markConfirmed(key);

          if(key==='phase' && ['fukuoka','live','return'].includes(state.phase)) state.outbound='arrived';
          if(key==='phase' && state.phase==='return') state.live='completed';
          if(key==='outbound' && state.outbound==='arrived' && state.phase==='before') state.phase='fukuoka';

          saveState(); activateChoices(); render();
        });
      });
    });
  }

  function info(){
    const outbound = {
      normal:{level:'low',status:'影響情報なし',action:'なし',fallback:'振替対象になった時だけ前倒しを検討',check:'9/3にANAの運航影響を確認'},
      watch:{level:'watch',status:'悪天候など要警戒',action:'予約は触らずANA対象指定を確認',fallback:'対象指定＋空席があれば9/4前倒し',check:'ANAの更新が出たら確認'},
      eligible:{level:'high',status:'無料振替の対象',action:'9/4前倒しを第一候補に確認',fallback:'同日後続便 / 翌朝最速便',check:'今すぐ'},
      disrupted:{level:'critical',status:'欠航・大幅遅延',action:'観光を全部捨てて福岡到達を救済',fallback:'後続便 / 翌朝最速便＋必要なら前泊',check:'今すぐ'},
      arrived:{level:'low',status:'福岡到着済み',action:'なし',fallback:'不要',check:'解消済み'}
    }[state.outbound];

    const hotelPending = daysUntil('2026-09-01')>0;
    const hotel = {
      planned:hotelPending
        ? {level:'pending',status:'開業確認待ち',action:'9/1に営業開始を確認',fallback:'利用不可なら博多〜天神で代替宿',check:'9/1にホテル営業開始を確認'}
        : {level:'watch',status:'営業確認がまだ取れていない',action:'ホテル公式・予約元を確認',fallback:'博多〜天神で代替宿',check:'今すぐ'},
      opened:{level:'low',status:'利用OK',action:'なし',fallback:'不要',check:'チェックイン当日に予約を確認'},
      issue:{level:'high',status:'利用に問題あり',action:'代替ホテルを確保',fallback:'博多〜天神〜会場へ動きやすい宿',check:'今すぐ'}
    }[state.hotel];

    const event = {
      normal:{level:'low',status:'開催予定',action:'なし',fallback:'公式案内に従う',check:'9/6朝に公演公式を確認'},
      unchecked:{level:'watch',status:'公式確認待ち',action:'公演公式を確認',fallback:'確認できるまで遠方観光を増やさない',check:'今すぐ'},
      suspended:{level:'critical',status:'見合わせ・中止等',action:'公演公式を最優先',fallback:'遠征行程を公演なし前提へ切替',check:'今すぐ'}
    }[state.event];

    const transit = {
      normal:{level:'low',status:'交通に大きな問題なし',action:'15:30会場到着を維持',fallback:'遅れ始めたら観光を削る',check:'9/6朝・移動前に交通状況を確認'},
      rain:{level:'watch',status:'雨 / 交通は通常',action:'移動時間に余裕を追加',fallback:'屋外観光を短縮',check:'移動を始める前に交通状況を確認'},
      transit:{level:'high',status:'遅延あり',action:'観光中止 → 会場直行',fallback:'タクシー等を含め早い手段へ切替',check:'今すぐ'},
      severe:{level:'critical',status:'大規模交通障害',action:'朝〜昼から会場圏へ移動',fallback:'動ける交通手段だけで会場最優先',check:'今すぐ'},
      completed:{level:'low',status:'ライブ参加済み',action:'なし',fallback:'不要',check:'解消済み'}
    }[state.live];

    const ret = {
      normal:{level:'low',status:'影響情報なし',action:'なし',fallback:'振替＋必要なら追加宿泊',check:'9/7朝にANA復路便を確認'},
      watch:{level:'watch',status:'復路に影響の可能性',action:'ANAを早めに確認',fallback:'安全な便へ振替＋追加宿泊',check:'今すぐ'},
      eligible:{level:'high',status:'無料振替の対象',action:'安全な便へ振替を検討',fallback:'追加宿泊して翌日便',check:'今すぐ'},
      cancelled:{level:'critical',status:'欠航',action:'復路振替と追加宿泊を確保',fallback:'翌日以降の安全な便',check:'今すぐ'}
    }[state.return];

    let weather;
    const combinedWeather = Math.max(weatherRisk ?? 0,jmaRisk);
    if(weatherRisk===null && !jmaRisk){
      weather = {level:'pending',status:'今は天候判定の時期前',action:'今は対応不要',fallback:'荒天なら屋外観光を削る',check:'9/4夜から予報を確認（以降、各朝）'};
    }else if(combinedWeather>=75){
      weather = {level:'critical',status:'荒天リスクが高い',action:'ANA・交通・公演を優先確認',fallback:'観光削除＋安全な移動へ切替',check:'予報・運航・交通を継続確認'};
    }else if(combinedWeather>=50){
      weather = {level:'high',status:'風雨に警戒',action:'屋外観光を削り移動余裕を増やす',fallback:'ホテル・会場周辺へ寄せる',check:'数時間ごとに予報を確認'};
    }else if(combinedWeather>=25){
      weather = {level:'watch',status:'少し注意',action:'予定は維持しつつ予報更新を確認',fallback:'雨なら屋内・近距離へ切替',check:'前夜・当日朝に予報を確認'};
    }else{
      weather = {level:'low',status:'大きな懸念なし',action:'なし',fallback:'不要',check:'前夜・当日朝に予報を確認'};
    }

    const p = packing || readPackingSummary();
    let packingInfo = p.daysToTrip>7 ? {
      level:'low',
      status:'今は準備不要',
      action:'何もしなくてOK',
      fallback:'不足があれば8/29以降に買い足す',
      check:'8/29から不足品だけ確認'
    } : {
      level:p.level || 'low',
      status:p.label || '準備状況を確認',
      action:'チェックリストを確認',
      fallback:'不足品は早めに買い足す',
      check:p.daysToTrip>3?'今、不足品を確認':p.daysToTrip>1?'今、必須品を確認':p.daysToTrip===1?'今日中に荷詰め':p.daysToTrip===0?'出発前に最終5点を確認':'遠征中は手荷物を管理'
    };

    if((p.missingIds||[]).length===0 && p.daysToTrip<=7){
      packingInfo = {...packingInfo,level:'low',status:'解禁済みの準備は完了',action:'なし',fallback:'不要'};
    }
    if(p.level==='critical'){
      packingInfo.action = `未確認：${(p.criticalMissingLabels||p.missingLabels||[]).slice(0,3).join(' / ')}`;
      packingInfo.fallback = '出発前に必ず解消。代替できない物を優先';
    }else if(p.level==='high'){
      packingInfo.action = `未完了 ${(p.missingIds||[]).length}件を解消`;
      packingInfo.fallback = '前日中にバッグを完成';
    }else if(p.level==='watch'){
      packingInfo.action = `未完了 ${(p.missingIds||[]).length}件を確認`;
    }

    return {weather,outbound,hotel,event,transit,return:ret,packing:packingInfo};
  }

  function setCard(id,data,prefix){
    const card = $(id);
    card.dataset.level = data.level;
    $(`${prefix}Level`).textContent = LEVEL_LABEL[data.level];
    $(`${prefix}Status`).textContent = data.status;
    $(`${prefix}Action`).textContent = data.action;
    $(`${prefix}Fallback`).textContent = data.fallback;
    $(`${prefix}Check`).textContent = data.check;
  }

  function sortCards(){
    const list = $('riskList');
    const cards = [...list.children];
    cards.sort((a,b)=>{
      const level = LEVEL_RANK[b.dataset.level]-LEVEL_RANK[a.dataset.level];
      if(level) return level;
      return Number(b.dataset.priority||0)-Number(a.dataset.priority||0);
    });
    list.replaceChildren(...cards);
  }

  function readTourPlanState(){
    try{return JSON.parse(localStorage.getItem(`fukuokaTourPlanState:${user}`)||'{}')||{};}catch{return {}}
  }
  function activeIslandPlan(){
    const plans=readTourPlanState();
    const islandIds=new Set(['aitoshima','shika-island','nogi-island']);
    for(const [dayId,v] of Object.entries(plans)){
      if(v?.applied && islandIds.has(v.planId)) return {dayId,planId:v.planId};
    }
    return null;
  }
  function readinessGates(){
    const island=activeIslandPlan();
    const gates=[
      {id:'hotel',icon:'🏨',date:'2026-09-01',title:'ホテル',detail:'営業・予約状態を公式で確認',mode:'manual',done:state.hotel!=='planned' && confirmedOnOrAfter('hotel','2026-09-01'),url:'https://www.rihga.co.jp/bouncee-fukuoka-hakata/',confirmKey:'hotel'},
      {id:'outbound',icon:'✈️',date:'2026-09-03',title:'往路便 ANA 255',detail:'運航影響・振替対象を確認',mode:'manual',done:confirmedOnOrAfter('outbound','2026-09-03')||['eligible','disrupted','arrived'].includes(state.outbound),url:'https://www.ana.co.jp/fs/dom/jp/',confirmKey:'outbound'},
      {id:'weather-auto',icon:'☁️',date:'2026-09-04',title:'天気・警報',detail:'Open-Meteo＋気象庁を自動判定',mode:'auto',done:weatherAutoOk && jmaAutoOk,failed:daysUntil('2026-09-04')<=0 && (!weatherAutoOk || !jmaAutoOk)},
      {id:'device-auto',icon:'📱',date:'2026-09-04',title:'サイト動作',detail:'Schedule / Risk / Map / 持ち物・保存機能を自動チェック',mode:'auto',done:deviceHealth.checked && deviceHealth.ok===true,failed:deviceHealth.checked && deviceHealth.ok===false},
      {id:'event',icon:'🎤',date:'2026-09-06',title:'公演・当日交通',detail:'公演公式と会場までの交通状況を確認',mode:'manual',done:confirmedOnOrAfter('event','2026-09-06')&&confirmedOnOrAfter('live','2026-09-06'),url:'https://idolmaster-official.jp/live_event/gkmas_livetour_shirube/information/fukuoka.php',confirmKey:'event-live'},
      {id:'return',icon:'🛫',date:'2026-09-07',title:'復路便 ANA 256',detail:'空港へ向かう前に運航影響を確認',mode:'manual',done:confirmedOnOrAfter('return','2026-09-07')||state.phase==='return',url:'https://www.ana.co.jp/fs/dom/jp/',confirmKey:'return'}
    ];
    if(island){
      const date=island.dayId==='day3'?'2026-09-06':island.dayId==='day2'?'2026-09-05':'2026-09-04';
      gates.splice(4,0,{id:'ferry-auto',icon:'⛴️',date,title:'船・海況',detail:'島プラン適用中。海況を自動判定し、最終的な運航は公式確認',mode:'auto-manual',done:marineAutoOk && confirmedOnOrAfter('ferry',date),failed:daysUntil(date)<=0 && !marineAutoOk,url:'https://www.city.fukuoka.lg.jp/kowan/kyakusen/hakata-port/terminal.html',confirmKey:'ferry'});
    }
    return gates.map(g=>({...g,due:daysUntil(g.date)<=0}));
  }
  function dueUnresolvedGates(){return readinessGates().filter(g=>g.due&&!g.done)}
  function saveReadinessSnapshot(){
    try{
      const gates=readinessGates();
      localStorage.setItem(`fukuokaReadinessGate:${user}`,JSON.stringify({date:tokyoYmd(),updatedAt:Date.now(),due:gates.filter(g=>g.due).length,unresolved:gates.filter(g=>g.due&&!g.done).length,failed:gates.filter(g=>g.due&&g.failed).length}));
    }catch{}
  }
  function confirmGate(id){
    if(id==='hotel'){
      confirmed.hotel=tokyoYmd();
      if(state.hotel==='planned') state.hotel='opened';
    }else if(id==='event-live'){
      confirmed.event=tokyoYmd(); confirmed.live=tokyoYmd();
      if(state.event==='unchecked') state.event='normal';
    }else if(id==='ferry'){
      confirmed.ferry=tokyoYmd();
    }else{
      confirmed[id]=tokyoYmd();
    }
    saveConfirmed();saveState();render();
  }
  function renderReadinessGate(){
    const host=$('preflightGate'), list=$('preflightGateList');
    if(!host||!list)return;
    const gates=readinessGates();
    const due=gates.filter(g=>g.due), unresolved=due.filter(g=>!g.done), failed=unresolved.filter(g=>g.failed);
    host.dataset.state=failed.length?'blocked':unresolved.length?'due':due.length?'clear':'idle';
    $('preflightGateBadge').textContent=!due.length?'時期前':failed.length?`要対応 ${failed.length}件`:unresolved.length?`未確認 ${unresolved.length}件`:'確認済み';
    list.replaceChildren(...gates.filter(g=>g.due||daysUntil(g.date)<=2).map(g=>{
      const el=document.createElement('article');
      const stateName=g.done?'done':g.failed?'blocked':g.due?'due':'future';
      el.className='preflight-item';el.dataset.state=stateName;
      el.innerHTML=`<span class="preflight-icon"></span><div class="preflight-copy"><b></b><small></small></div><span class="preflight-state"></span><div class="preflight-action"></div>`;
      el.querySelector('.preflight-icon').textContent=g.icon;
      el.querySelector('.preflight-copy b').textContent=g.title;
      el.querySelector('.preflight-copy small').textContent=g.detail;
      el.querySelector('.preflight-state').textContent=g.done?'確認済み':g.failed?'自動確認失敗':g.due?(g.mode==='auto'?'自動確認中 / 未完了':'要確認'):`${g.date.slice(5).replace('-','/')}から`;
      const actions=el.querySelector('.preflight-action');
      if(!g.done && g.url){
        const a=document.createElement('a');a.href=g.url;a.target='_blank';a.rel='noopener';a.textContent='公式を開く ↗';actions.append(a);
      }
      if(!g.done && g.confirmKey && g.due){
        const b=document.createElement('button');b.type='button';b.className='primary';b.textContent='確認済みにする';b.addEventListener('click',()=>confirmGate(g.confirmKey));actions.append(b);
      }
      if(g.id==='device-auto' && g.due && !g.done){
        const b=document.createElement('button');b.type='button';b.textContent='再チェック';b.addEventListener('click',runDeviceHealth);actions.append(b);
      }
      return el;
    }));
    $('preflightGateFoot').textContent=!due.length?'直前になると必要な項目だけ自動で有効になります。':unresolved.length?'未確認項目が残っている間は、この画面を「問題なし」扱いにしません。':'直前チェックは現在すべて完了しています。';
    saveReadinessSnapshot();
  }
  async function runDeviceHealth(){
    if(daysUntil('2026-09-04')>0){deviceHealth={checked:false,ok:null,issues:[]};renderReadinessGate();return}
    const issues=[];
    try{const k='__fukuoka_health__';localStorage.setItem(k,'1');if(localStorage.getItem(k)!=='1')issues.push('保存機能');localStorage.removeItem(k)}catch{issues.push('保存機能')}
    const pages=['schedule.html','risk.html','map.html','checklist.html'];
    if(location.protocol==='http:'||location.protocol==='https:'){
      const results=await Promise.all(pages.map(async page=>{try{const r=await fetch(withUser(page),{cache:'no-store',signal:timeoutSignal(8000)});return r.ok}catch{return false}}));
      results.forEach((ok,i)=>{if(!ok)issues.push(pages[i])});
    }
    if(!navigator.onLine) issues.push('通信オフライン');
    deviceHealth={checked:true,ok:issues.length===0,issues};
    render();
  }

  function immediateDecision(data){
    const entries = Object.entries(data).sort((a,b)=>LEVEL_RANK[b[1].level]-LEVEL_RANK[a[1].level]);
    const top = entries[0];

    if(!top || LEVEL_RANK[top[1].level] < 1){
      const unresolved=dueUnresolvedGates();
      if(unresolved.length){
        return {level:unresolved.some(g=>g.failed)?'high':'watch',title:`直前確認が ${unresolved.length}件 残っています`,text:'自動判定または公式確認が終わるまで「問題なし」にはしません。'};
      }
      return {level:'low',title:'今は対応不要',text:'現時点で予定変更や追加対応はありません。'};
    }

    const labels = {
      weather:'天候',outbound:'往路',hotel:'ホテル',event:'公演',
      transit:'当日交通',return:'復路',packing:'持ち物'
    };
    return {
      level:top[1].level,
      title:`${labels[top[0]]}の対応が必要`,
      text:`${top[1].status}。${top[1].action}。`
    };
  }

  function packingStageDone(stage){
    const stageIds = (getPackingStageIds()[stage] || []).filter(id => itemUnlocked(id));
    const checked = readRawChecklistChecked();
    return stageIds.length > 0 && stageIds.every(id => !!checked[id]);
  }

  function nextAction(data){
    // A real risk that needs intervention still outranks routine checkpoints.
    const urgent = Object.entries(data)
      .filter(([,v])=>LEVEL_RANK[v.level]>=1)
      .sort((a,b)=>LEVEL_RANK[b[1].level]-LEVEL_RANK[a[1].level])[0];

    if(urgent){
      const labels={weather:'天候',outbound:'往路',hotel:'ホテル',event:'公演',transit:'当日交通',return:'復路',packing:'持ち物'};
      return {title:`今：${labels[urgent[0]]}を対応`,text:urgent[1].action,type:urgent[0]};
    }

    const gate=dueUnresolvedGates()[0];
    if(gate){
      const type=gate.id==='device-auto'?'transit':gate.id==='weather-auto'?'weather':gate.id==='ferry-auto'?'weather':gate.id==='event'?'event':gate.id;
      return {title:`直前確認：${gate.title}`,text:gate.detail,type};
    }

    const milestones = [
      {id:'pack-week',date:'2026-08-29',short:'持ち物の不足確認',title:'8/29 持ち物の不足を確認',text:'買い足しが必要な物だけ確認。荷詰めはまだしません。',type:'packing',done:()=>packingStageDone('week')},
      {id:'hotel',date:'2026-09-01',short:'ホテル営業確認',title:'9/1 ホテル営業開始を確認',text:'営業開始と予約状態を確認します。',type:'hotel',done:()=>state.hotel!=='planned'||confirmedOnOrAfter('hotel','2026-09-01')},
      {id:'pack-three',date:'2026-09-02',short:'必須品確認',title:'9/2 チケット・身分証などを確認',text:'入場・移動に必要な物を先に固めます。',type:'packing',done:()=>packingStageDone('three')},
      {id:'outbound',date:'2026-09-03',short:'ANA運航確認',title:'9/3 ANA 255の運航影響を確認',text:'振替対象なら前倒しを検討します。',type:'outbound',done:()=>confirmedOnOrAfter('outbound','2026-09-03')||['eligible','disrupted','arrived'].includes(state.outbound)},
      {id:'pack-eve',date:'2026-09-04',short:'荷詰め',title:'9/4 荷詰めを完成',text:'バッグとスーツケースを完成させます。',type:'packing',done:()=>packingStageDone('eve')},
      {id:'weather',date:'2026-09-04',short:'天気確認',title:'9/4夜 福岡の天気を確認',text:'前夜から当日判断に切り替えます。',type:'weather',done:()=>weatherRisk!==null||jmaRisk>0},
      {id:'pack-today',date:'2026-09-05',short:'出発前5点',title:'9/5 出発前の5点を確認',text:'スマホ・財布・本人確認書類・チケット・モバイルバッテリー。',type:'packing',done:()=>packingStageDone('today')},
      {id:'event',date:'2026-09-06',short:'公演・交通確認',title:'9/6朝 公演・現地交通を確認',text:'遠方観光へ出る前に確認します。',type:'event',done:()=>((confirmedOnOrAfter('event','2026-09-06')&&confirmedOnOrAfter('live','2026-09-06'))||state.phase==='return')},
      {id:'return',date:'2026-09-07',short:'復路便確認',title:'9/7朝 復路便を確認',text:'空港へ向かう前に確認します。',type:'return',done:()=>confirmedOnOrAfter('return','2026-09-07')||state.phase==='return'}
    ];

    const overdue = milestones.filter(m=>daysUntil(m.date)<=0 && !m.done());
    if(overdue.length){
      if(overdue.length===1) return overdue[0];
      const preview=overdue.slice(0,3).map(m=>m.short).join(' / ');
      return {
        title:`未完了 ${overdue.length}件：${preview}${overdue.length>3?' ほか':''}`,
        text:'期限を過ぎた項目を先にまとめて消化してください。完了した項目は次回表示から外れます。',
        type:overdue[0].type
      };
    }

    const next = milestones.find(m=>daysUntil(m.date)>0 && !m.done());
    return next || {title:'遠征終了',text:'追加対応はありません。',type:'none'};
  }

  function render(){
    packing = readPackingSummary();
    const data = info();

    setCard('riskWeather',data.weather,'riskWeather');
    setCard('riskOutbound',data.outbound,'riskOutbound');
    setCard('riskHotel',data.hotel,'riskHotel');
    setCard('riskEvent',data.event,'riskEvent');
    setCard('riskTransit',data.transit,'riskTransit');
    setCard('riskReturn',data.return,'riskReturn');
    setCard('riskPacking',data.packing,'riskPacking');
    sortCards();

    const decision = immediateDecision(data);
    $('summary').dataset.level = decision.level;
    $('overallBadge').textContent = LEVEL_LABEL[decision.level];
    $('riskMeter').dataset.level = decision.level;
    $('controlTitle').textContent = decision.title;
    $('controlText').textContent = decision.text;

    const next = nextAction(data);
    $('nextActionTitle').textContent = next.title;
    $('nextActionText').textContent = next.text;

    const link = $('primaryActionLink');
    link.removeAttribute('target'); link.removeAttribute('rel');
    if(next.type==='packing'){
      link.href = withUser('checklist.html'); link.textContent='持ち物を確認';
    }else if(['outbound','return'].includes(next.type)){
      link.href='https://www.ana.co.jp/fs/dom/jp/'; link.textContent='ANAを開く ↗'; link.target='_blank'; link.rel='noopener';
    }else if(next.type==='hotel'){
      link.href='https://www.rihga.co.jp/bouncee-fukuoka-hakata/'; link.textContent='ホテル公式 ↗'; link.target='_blank'; link.rel='noopener';
    }else if(next.type==='event'){
      link.href='https://idolmaster-official.jp/live_event/gkmas_livetour_shirube/information/fukuoka.php'; link.textContent='公演公式 ↗'; link.target='_blank'; link.rel='noopener';
    }else if(next.type==='transit'){
      link.href=withUser('schedule.html'); link.textContent='予定を開く';
    }else if(next.type==='weather'){
      link.href='#auto-monitor'; link.textContent='天気を見る';
    }else{
      link.href='#status-input'; link.textContent='状況を更新';
    }

    $('monitorSummary').textContent = weatherRisk===null && !jmaRisk
      ? '直前まで自動データは補助扱い'
      : '取得済みデータを判定へ反映中';
    renderReadinessGate();
  }

  function timeoutSignal(ms=20000){
    if(AbortSignal.timeout) return AbortSignal.timeout(ms);
    const c = new AbortController(); setTimeout(()=>c.abort(),ms); return c.signal;
  }
  async function getJson(url){
    let r;
    try{ r = await fetch(url,{cache:'no-store',signal:timeoutSignal()}); }
    catch(e){ throw new Error(e?.name==='AbortError'||e?.name==='TimeoutError'?'TIMEOUT':'NETWORK'); }
    if(!r.ok) throw new Error(`HTTP ${r.status}`);
    return r.json();
  }
  function setIntel(prefix,stateValue,stateText,result,note,updated){
    const card = $(`${prefix}Intel`);
    card.dataset.state = stateValue;
    $(`${prefix}State`).textContent = stateText;
    $(`${prefix}Result`).textContent = result;
    $(`${prefix}Note`).textContent = note;
    $(`${prefix}Updated`).textContent = updated;
    const retry = card.querySelector('footer button');
    if(retry) retry.hidden = stateValue==='deferred';
  }
  function scoreWeather(row){
    const gust=row.gust;
    const wind=gust>=25?90:gust>=20?70:gust>=15?45:gust>=10?20:5;
    const wet=row.rain>=80?70:row.rain>=50?52:row.rain>=30?35:row.rain>=15?18:5;
    return Math.min(100,Math.max(wind,wet)+(row.prob>=80?5:row.prob>=60?3:0));
  }

  async function refreshWeather(force=false){
    if(!force && daysUntil('2026-09-04')>0){
      weatherRisk=null;
      weatherAutoOk=false;
      $('weatherDays').replaceChildren();
      setIntel('weather','deferred','まだ見なくてOK','判断時期前','9/4夜〜当日朝の判断を重視します。','9/4夜から');
      render(); return;
    }
    setIntel('weather','loading','取得中','天気を取得中','最大20秒で取得します。','取得中…');
    try{
      const qs=new URLSearchParams({
        latitude:FUKUOKA.latitude,longitude:FUKUOKA.longitude,
        daily:'precipitation_probability_max,precipitation_sum,wind_gusts_10m_max',
        timezone:'Asia/Tokyo',forecast_days:'16',wind_speed_unit:'ms'
      });
      const data=await getJson(`https://api.open-meteo.com/v1/forecast?${qs}`);
      const rows=(data.daily?.time||[]).map((date,i)=>({
        date,rain:Number(data.daily.precipitation_sum?.[i]||0),
        gust:Number(data.daily.wind_gusts_10m_max?.[i]||0),
        prob:Number(data.daily.precipitation_probability_max?.[i]||0)
      })).filter(r=>[TRIP,LIVE,RETURN].includes(r.date));
      if(!rows.length) throw new Error('対象日なし');
      rows.forEach(r=>r.risk=scoreWeather(r));
      weatherRisk=Math.max(...rows.map(r=>r.risk));
      weatherAutoOk=true;
      const label=weatherRisk>=75?'荒天リスク高':weatherRisk>=50?'風雨に警戒':weatherRisk>=25?'少し注意':'大きな懸念なし';
      setIntel('weather','good','取得済み',label,'9/5〜9/7を判定へ反映しています。','更新済み');
      $('weatherDays').replaceChildren(...rows.map(r=>{
        const el=document.createElement('div');el.className='weather-day';
        el.innerHTML='<time></time><b></b><small></small>';
        el.querySelector('time').textContent=r.date.slice(5).replace('-','/');
        el.querySelector('b').textContent=r.risk>=50?'警戒':r.risk>=25?'注意':'安定';
        el.querySelector('small').textContent=`雨${Math.round(r.rain)}mm / 風${Math.round(r.gust)}m/s`;
        return el;
      }));
      render();
    }catch(e){
      weatherRisk=null;
      weatherAutoOk=false;
      setIntel('weather','error','取得失敗','取得できませんでした','手動判断は継続できます。','再取得可');
      render();
    }
  }

  async function refreshJma(force=false){
    if(!force && daysUntil('2026-09-04')>0){
      jmaRisk=0;jmaAutoOk=false;setIntel('jma','deferred','まだ見なくてOK','今は確認不要','旅行前日から確認します。','9/4から');render();return;
    }
    setIntel('jma','loading','取得中','警報を取得中','福岡県を確認しています。','取得中…');
    try{
      const data=await getJson('https://www.jma.go.jp/bosai/warning/data/warning/400000.json');
      const text=data.headlineText||'';
      const critical=/特別警報|暴風/.test(text);
      const watch=/大雨|洪水|高潮|強風|波浪/.test(text);
      jmaRisk=critical?85:watch?45:0;
      jmaAutoOk=true;
      setIntel('jma','good','取得済み',critical?'重大な警報情報あり':watch?'注意情報あり':'大きな警報なし',text||'大きな情報はありません。','更新済み');
      render();
    }catch{
      jmaRisk=0;jmaAutoOk=false;setIntel('jma','error','取得失敗','取得できませんでした','必要時は気象庁公式を確認してください。','再取得可');render();
    }
  }

  async function refreshMarine(force=false){
    if(!force && daysUntil('2026-09-04')>0){
      marineRisk=null;
      marineAutoOk=false;
      setIntel('marine','deferred','まだ見なくてOK','今は確認不要','島プランを使う時だけ直前確認します。','直前確認');return;
    }
    setIntel('marine','loading','取得中','海況を取得中','能古島周辺を確認しています。','取得中…');
    try{
      const qs=new URLSearchParams({
        latitude:NOKO.latitude,longitude:NOKO.longitude,
        hourly:'wave_height,wave_period',timezone:'Asia/Tokyo',forecast_days:'7'
      });
      const data=await getJson(`https://marine-api.open-meteo.com/v1/marine?${qs}`);
      const values=(data.hourly?.wave_height||[]).map(Number).filter(Number.isFinite);
      if(!values.length) throw new Error('データなし');
      const wave=Math.max(...values);
      marineRisk=wave;
      marineAutoOk=true;
      setIntel('marine','good','取得済み',wave>=1.2?'海況は注意':'大きな荒れなし',`モデル最大波高 ${wave.toFixed(1)}m。最終判断は渡船公式を優先。`,'更新済み');
    }catch{
      marineRisk=null;
      marineAutoOk=false;
      setIntel('marine','error','取得失敗','取得できませんでした','渡船公式の運航情報を優先してください。','再取得可');
    }
  }

  async function refreshAll(){
    const btn=$('refreshIntelBtn');btn.disabled=true;
    await Promise.allSettled([refreshWeather(false),refreshJma(false),refreshMarine(false),runDeviceHealth()]);
    btn.disabled=false;
  }

  $('producerName').textContent=LABELS[user];
  const d=daysUntil(TRIP);
  $('countdownText').textContent=d>0?`出発まで ${d}日`:d===0?'出発日':'遠征中';
  $('packingLink').href=withUser('checklist.html');

  bindChoices();
  activateChoices();

  $('resetBtn').addEventListener('click',()=>{
    state={...DEFAULT};saveState();activateChoices();render();
  });
  $('refreshIntelBtn').addEventListener('click',refreshAll);
  $('weatherRetryBtn').addEventListener('click',()=>refreshWeather(true));
  $('jmaRetryBtn').addEventListener('click',()=>refreshJma(true));
  $('marineRetryBtn').addEventListener('click',()=>refreshMarine(true));

  window.addEventListener('storage',e=>{
    if(e.key===PACK_KEY || e.key===RAW_PACK_KEY){ packing=readPackingSummary();render(); }
  });
  window.addEventListener('focus',()=>{ packing=readPackingSummary();render(); });
  document.addEventListener('visibilitychange',()=>{ if(!document.hidden){ packing=readPackingSummary();render(); }});

  render();
  window.__appBootReady?.();
  refreshAll();
})();
