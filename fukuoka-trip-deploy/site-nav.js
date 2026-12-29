/* BUILD: v17-unified-site-header-20261227 */
(() => {
  'use strict';

  if (document.getElementById('phSiteNav')) return;

  const PAGE_META = {
    'index.html': ['トップ','top'],
    'main.html': ['福岡遠征','home'],
    'events.html': ['スケジュール','events'],
    'information.html': ['お知らせ','info'],
    'editorial.html': ['FEATURES','editorial'],
    'video.html': ['動画','video'],
    'tools.html': ['ツール','tools'],
    'editorial-article.html': ['FEATURES','editorial'],
    'schedule.html': ['スケジュール','schedule'],
    'checklist.html': ['持ち物チェック','checklist'],
    'risk.html': ['リスク対策','risk'],
    'map.html': ['マップ・飲食','map'],
    'cast.html': ['キャスト','cast'],
    'cast-relations.html': ['関係年表','relations'],
    'idol.html': ['アイドル','idol'],
    'producer-select.html': ['出演者選択','produce'],
    'setlist-predict.html': ['セトリ予想','setlist'],
    'live-archive.html': ['ライブ映像','archive'],
    'hatsuboshi-charts.html': ['人気楽曲ランキング','charts'],
    'music-directory.html': ['楽曲一覧','charts'],
    'tier-maker.html': ['ティア表スタジオ','play'],
    'music-lab.html': ['楽曲研究室','play'],
    'story-lab.html': ['ストーリー研究室','story'],
    'feature-ainoshima.html': ['聖地巡礼','feature']
  };

  const pathname = location.pathname.split('/').pop() || 'index.html';
  const [pageLabel,pageKey] = PAGE_META[pathname] || ['プロデューサー手帳','other'];

  const tripPage = ['home','schedule','checklist','risk','map','feature'].includes(pageKey);
  const params = new URLSearchParams(location.search);
  const requested = params.get('user');
  const stored = localStorage.getItem('fukuokaActiveUser');
  const user = ['hinako','shieba'].includes(requested) ? requested :
               (['hinako','shieba'].includes(stored) ? stored : 'hinako');
  if (tripPage) localStorage.setItem('fukuokaActiveUser', user);

  const internal = (path, extra='') => {
    const u = new URL(path === 'index.html' ? '../index.html' : path, document.baseURI);
    const destination = u.pathname.split('/').pop();
    if (['main.html','schedule.html','checklist.html','risk.html','map.html','feature-ainoshima.html'].includes(destination)) u.searchParams.set('user', user);
    if(extra){
      const extras = new URLSearchParams(extra);
      extras.forEach((v,k)=>u.searchParams.set(k,v));
    }
    return `${u.pathname}${u.search}`;
  };

  const active = key => pageKey===key ? 'true' : 'false';
  const liveActive = ['setlist','archive','video','charts'].includes(pageKey) ? 'true' : 'false';

  const root = document.createElement('div');
  root.id = 'phSiteNav';
  root.innerHTML = `
    <div class="ph-nav-backdrop" data-ph-close aria-hidden="true"></div>

    <aside class="ph-nav-drawer" id="phNavDrawer" aria-hidden="true" aria-label="福岡遠征 共通メニュー">
      <div class="ph-nav-head">
        <div class="ph-nav-head-main">
          <span class="ph-nav-mark">P</span>
          <div>
            <small>PRODUCER HANDBOOK</small>
            <b>福岡遠征メニュー</b>
            <span class="ph-nav-page-label">現在：${pageLabel}</span>
          </div>
        </div>
        <button class="ph-nav-close" type="button" data-ph-close aria-label="メニューを閉じる">×</button>
      </div>

      <div class="ph-nav-body">
        <section class="ph-nav-group">
          <div class="ph-nav-group-label">MAIN</div>
          <a class="ph-nav-item" data-active="${active('home')}" href="${internal('main.html')}">
            <span class="ph-nav-icon">⌂</span>
            <span class="ph-nav-copy"><b>ホーム</b><em>遠征ポータルへ戻る</em></span>
            <span class="ph-nav-arrow">›</span>
          </a>
          <a class="ph-nav-item ph-nav-item-primary" data-active="${active('schedule')}" id="scheduleNavLink" href="${internal('schedule.html')}">
            <span class="ph-nav-icon">📅</span>
            <span class="ph-nav-copy"><small>SCHEDULE</small><b>遠征スケジュール</b><em>最優先・旅程を確認</em></span>
            <span class="ph-nav-arrow">›</span>
          </a>
          <a class="ph-nav-item ph-nav-item-primary" data-active="${active('checklist')}" id="checklistNavLink" href="${internal('checklist.html')}">
            <span class="ph-nav-icon">🧳</span>
            <span class="ph-nav-copy"><small>PACKING</small><b>持ち物チェック</b><em>時期に応じて準備</em></span>
            <span class="ph-nav-arrow">›</span>
          </a>
        </section>

        <section class="ph-nav-group ph-nav-performer-group">
          <div class="ph-nav-group-label">PRODUCE</div>
          <a class="ph-nav-item ph-nav-item-performer" data-active="${active('produce')}" id="producerSelectNavLink" href="${internal('producer-select.html')}">
            <span class="ph-nav-icon ph-nav-icon-performer">✦</span>
            <span class="ph-nav-copy"><small>IDOL / CAST SELECT</small><b>出演者を選ぶ</b><em>アイドルとキャストをシームレスに切り替え</em></span>
            <span class="ph-nav-arrow">›</span>
          </a>
        </section>

        <section class="ph-nav-group">
          <div class="ph-nav-group-label">MOVIE</div>
          <a class="ph-nav-item" data-active="${active('archive')}" href="${internal('live-archive.html')}">
            <span class="ph-nav-icon">◫</span>
            <span class="ph-nav-copy"><b>ライブ映像</b><em>セトリ・楽曲ごとの披露履歴</em></span>
            <span class="ph-nav-arrow">›</span>
          </a>
          <a class="ph-nav-item" data-active="${active('charts')}" href="${internal('music-directory.html')}">
            <span class="ph-nav-icon">↗</span>
            <span class="ph-nav-copy"><b>楽曲一覧</b><em>楽曲・作曲者・人気ランキング</em></span>
            <span class="ph-nav-arrow">›</span>
          </a>
          <a class="ph-nav-item" href="https://asobiticket2.asobistore.jp/mypage/tickets" target="_blank" rel="noopener">
            <span class="ph-nav-icon">🎫</span>
            <span class="ph-nav-copy"><b>チケットマイページ</b><em>ASOBI TICKET</em></span>
            <span class="ph-nav-arrow">↗</span>
          </a>
          <a class="ph-nav-item" href="https://idolmaster-official.jp/live_event/gkmas_livetour_shirube/information/fukuoka.php" target="_blank" rel="noopener">
            <span class="ph-nav-icon">🎤</span>
            <span class="ph-nav-copy"><b>福岡公演 公式サイト</b><em>公演・会場の公式情報</em></span>
            <span class="ph-nav-arrow">↗</span>
          </a>
        </section>

        <section class="ph-nav-group ph-nav-play-group">
          <div class="ph-nav-group-label">PLAY</div>
          <a class="ph-nav-item" data-active="${active('setlist')}" href="${internal('setlist-predict.html')}">
            <span class="ph-nav-icon">♫</span>
            <span class="ph-nav-copy"><b>セットリスト予想</b><em>曲順・歌唱・MCを組み上げる</em></span>
            <span class="ph-nav-arrow">›</span>
          </a>
          <a class="ph-nav-item ph-nav-item-play" data-active="${['play','setlist'].includes(pageKey)}" href="${internal('tier-maker.html')}">
            <span class="ph-nav-icon ph-nav-icon-play">▦</span>
            <span class="ph-nav-copy"><small>TIER TABLE STUDIO</small><b>ティア表を作る</b><em>楽曲・アイドル・声優を並べて画像にする</em></span>
            <span class="ph-nav-arrow">›</span>
          </a>
        </section>

        <section class="ph-nav-group">
          <div class="ph-nav-group-label">福岡で使う</div>
          <a class="ph-nav-item" data-active="${active('map')}" id="mapNavLink" href="${internal('map.html')}">
            <span class="ph-nav-icon">🗺️</span>
            <span class="ph-nav-copy"><b>マップ・飲食スポット</b><em>現地で必要な時に開く</em></span>
            <span class="ph-nav-arrow">›</span>
          </a>
        </section>

        <section class="ph-nav-group">
          <div class="ph-nav-group-label">遠征管理</div>
          <a class="ph-nav-item" data-active="${active('risk')}" id="riskNavLink" href="${internal('risk.html')}">
            <span class="ph-nav-icon">🛡️</span>
            <span class="ph-nav-copy"><b>遠征リスク対策</b><em>天候・交通・宿泊に問題がある時</em></span>
            <span class="ph-nav-arrow">›</span>
          </a>
          <a class="ph-nav-item" id="rakuten-travel-btn" href="https://package.travel.rakuten.co.jp/anarsv/app/p/gfp110/init?cdDpYoyakuKanri=RA12461177767333177" target="_blank" rel="noopener">
            <span class="ph-nav-icon">🏨</span>
            <span class="ph-nav-copy"><b>楽天トラベル</b><em>予約内容の確認</em></span>
            <span class="ph-nav-arrow">↗</span>
          </a>
        </section>

        <section class="ph-nav-group">
          <div class="ph-nav-group-label">HELP</div>
          <details class="ph-nav-help">
            <summary><span>❓</span>このサイトの使い方</summary>
            <div class="ph-nav-help-body">
              <p>迷った時は、この順番だけ覚えておけばOKです。</p>
              <div class="ph-nav-help-route"><i>1</i><div><b>予定を確認</b><small>→ スケジュール</small></div></div>
              <div class="ph-nav-help-route"><i>2</i><div><b>準備する</b><small>→ 持ち物チェック</small></div></div>
              <div class="ph-nav-help-route"><i>3</i><div><b>天候・欠航・宿が不安</b><small>→ リスク対策</small></div></div>
              <div class="ph-nav-help-route"><i>4</i><div><b>アイドル・キャストを見る</b><small>→ 出演者を選ぶ</small></div></div><div class="ph-nav-help-route"><i>5</i><div><b>どこを見ればいいか分からない</b><small>→ アイドルに聞く</small></div></div>
            </div>
          </details>

          <button class="ph-nav-ask-card" type="button" data-ph-ask>
            <span>💬</span>
            <div><small>ASK IDOL</small><b>分からないことがあったら<br>アイドルに聞いてみよう</b></div>
            <i>›</i>
          </button>
        </section>
      </div>

      <div class="ph-nav-foot">
        <span>LIVE TOUR -標- FUKUOKA</span>
        <small>2026.09.05 – 09.07</small>
      </div>
    </aside>

    <header class="ph-global-header" aria-label="福岡遠征 共通ヘッダー">
      <div class="ph-global-header-inner">
        <a class="ph-global-brand" href="${internal('main.html')}">
          <span class="ph-global-brand-mark">P</span>
          <span class="ph-global-brand-copy">
            <small>PRODUCER HANDBOOK</small>
            <b>福岡遠征プラン</b>
          </span>
        </a>

        <nav class="ph-global-links" aria-label="主要ページ">
          <a data-active="${active('schedule')}" href="${internal('schedule.html')}">📅 <b>スケジュール</b></a>
          <a data-active="${active('checklist')}" href="${internal('checklist.html')}">🧳 <b>持ち物</b></a>
          <a data-active="${active('map')}" href="${internal('map.html')}">🗺️ <b>マップ</b></a>
          <a data-active="${active('risk')}" href="${internal('risk.html')}">🛡️ <b>リスク</b></a>
          <a class="ph-global-performer" data-active="${active('produce')}" href="${internal('producer-select.html')}">✦ <b>IDOL / CAST</b></a>
          <details class="ph-global-live" data-active="${liveActive}">
            <summary>🎤 <b>MOVIE</b><span>⌄</span></summary>
            <div class="ph-global-live-menu">
              <a data-active="${active('archive')}" href="${internal('live-archive.html')}">
                <span>◫</span><div><b>ライブ映像</b><small>セトリ・披露履歴を見る</small></div><i>›</i>
              </a>
              <a data-active="${active('charts')}" href="${internal('music-directory.html')}">
                <span>↗</span><div><b>楽曲一覧</b><small>楽曲・作曲者・人気ランキング</small></div><i>›</i>
              </a>
              <a href="https://asobiticket2.asobistore.jp/mypage/tickets" target="_blank" rel="noopener">
                <span>🎫</span><div><b>チケット</b><small>ASOBI TICKET</small></div><i>↗</i>
              </a>
              <a href="https://idolmaster-official.jp/live_event/gkmas_livetour_shirube/information/fukuoka.php" target="_blank" rel="noopener">
                <span>🎤</span><div><b>福岡公演公式</b><small>公演・会場情報</small></div><i>↗</i>
              </a>
            </div>
          </details>
          <details class="ph-global-play" data-active="${['play','setlist'].includes(pageKey)}">
            <summary>▦ <b>遊ぶ</b><span>⌄</span></summary>
            <div class="ph-global-live-menu ph-global-play-menu">
              <a data-active="${active('setlist')}" href="${internal('setlist-predict.html')}">
                <span>♫</span><div><b>セットリスト予想</b><small>曲順・歌唱・MCを予想</small></div><i>›</i>
              </a>
              <a data-active="${['play','setlist'].includes(pageKey)}" href="${internal('tier-maker.html')}">
                <span>▦</span><div><b>ティア表</b><small>楽曲・アイドル・声優を並べる</small></div><i>›</i>
              </a>
            </div>
          </details>
        </nav>

        <div class="ph-global-actions">
          <button class="ph-global-ask" type="button" data-ph-ask>
            <span>💬</span><b>アイドルに聞く</b>
          </button>
        </div>

        <div class="ph-mobile-header">
          <button class="ph-mobile-menu-button" type="button" data-ph-open aria-label="メニューを開く">
            <span class="ph-mobile-menu-lines"><i></i><i></i><i></i></span>
          </button>
          <div class="ph-mobile-current">
            <small>PRODUCER HANDBOOK</small>
            <b>${pageLabel}</b>
          </div>
          <button class="ph-mobile-ask-button" type="button" data-ph-ask aria-label="アイドルに聞く">
            <span class="ph-mobile-ask-icon">💬</span>
            <small>ASK</small>
          </button>
        </div>
      </div>
    </header>

    <div class="ph-produce-transition" aria-hidden="true">
      <div class="ph-produce-transition-beam"></div>
      <div class="ph-produce-transition-core">
        <span>✦</span>
        <small>IDOL / CAST</small>
      </div>
    </div>

    <div class="ph-global-header-spacer" aria-hidden="true"></div>
  `;

  // Keep the travel workspace separate from the general fan-site navigation.
  const brand = root.querySelector('.ph-global-brand');
  brand.href = internal('index.html');
  const logoURL = new URL('hatsuboshi_producer_techo_logo.webp', document.baseURI).href;
  brand.innerHTML = `<img class="ph-site-logo" src="${logoURL}" alt="初星学園プロデューサー手帳">${tripPage?'<span class="ph-trip-caption">福岡遠征</span>':''}`;
  const mobileCurrent = root.querySelector('.ph-mobile-current');
  mobileCurrent.innerHTML = `<a class="ph-mobile-brand" href="${internal('index.html')}"><img src="${logoURL}" alt="初星学園プロデューサー手帳"></a>${tripPage?'<span class="ph-trip-caption">福岡遠征</span>':''}`;
  root.querySelector('.ph-nav-mark').outerHTML = `<img class="ph-drawer-logo" src="${logoURL}" alt="">`;
  const drawerTitle = root.querySelector('.ph-nav-head-main b');
  drawerTitle.textContent = tripPage ? '福岡遠征メニュー' : '初星学園プロデューサー手帳';
  root.querySelector('.ph-global-header').setAttribute('aria-label',tripPage?'福岡遠征 共通ヘッダー':'サイト共通ヘッダー');
  root.querySelector('.ph-nav-drawer').setAttribute('aria-label',tripPage?'福岡遠征 共通メニュー':'サイト共通メニュー');
  const drawerMain = root.querySelector('.ph-nav-group');
  const homeItem = drawerMain.querySelector('a');
  homeItem.href = internal('index.html');
  homeItem.dataset.active = active('top');
  homeItem.querySelector('b').textContent = 'サイトトップ';
  homeItem.querySelector('em').textContent = '初星学園プロデューサー手帳';
  const tripItem = homeItem.cloneNode(true);
  tripItem.href = internal(tripPage?'main.html':'fukuoka.html');
  tripItem.dataset.active = active('home');
  tripItem.querySelector('.ph-nav-icon').textContent = '✈';
  tripItem.querySelector('b').textContent = tripPage?'遠征メニュー':'福岡遠征';
  tripItem.querySelector('em').textContent = tripPage?'福岡遠征の手帳へ戻る':'遠征手帳を開く';
  homeItem.after(tripItem);
  const links = root.querySelector('.ph-global-links');
  const tripLink = document.createElement('a');
  tripLink.href = internal(tripPage?'main.html':'fukuoka.html');
  tripLink.dataset.active = active('home');
  tripLink.innerHTML = '✈ <b>遠征</b>';
  links.prepend(tripLink);
  if (!tripPage) {
    const chartsActive = active('charts');
    const idolActive = ['idol','cast','relations','produce'].includes(pageKey) ? 'true':'false';
    links.innerHTML = `
      <a data-active="${active('top')}" href="${internal('index.html')}"><b>HOME</b><small>トップ</small></a>
      <a data-active="${active('info')}" href="${internal('information.html')}"><b>INFO</b><small>お知らせ</small></a>
      <a data-active="${active('events')}" href="${internal('events.html')}"><b>SCHEDULE</b><small>予定</small></a>
      <details class="ph-global-live" data-active="${idolActive}"><summary><b>IDOL / CAST</b><span>⌄</span><small>アイドル・声優</small></summary><div class="ph-global-live-menu">
        <a href="${internal('producer-select.html','mode=idol')}"><span>✦</span><div><b>アイドル</b></div><i>›</i></a>
        <a href="${internal('producer-select.html','mode=cast')}"><span>✦</span><div><b>キャスト</b></div><i>›</i></a>
        
      </div></details>
      <a data-active="${chartsActive}" href="${internal('music-directory.html')}"><b>MUSIC</b><small>楽曲一覧</small></a>
      <details class="ph-global-live" data-active="${['archive','video'].includes(pageKey)}" data-movie-group><summary><b>MOVIE</b><span>⌄</span><small>映像・動画</small></summary><div class="ph-global-live-menu">
        <a data-active="${active('archive')}" href="${internal('live-archive.html')}"><span>◫</span><div><b>ライブ映像</b></div><i>›</i></a>
        <a data-active="${active('video')}" href="${internal('video.html')}"><span>▶</span><div><b>VIDEO</b><small>動画</small></div><i>›</i></a>
      </div></details>
      <a data-active="${active('editorial')}" href="${internal('editorial.html')}"><b>FEATURE</b><small>特集</small></a>
      <a data-active="${active('story')}" href="${internal('story-lab.html')}"><b>STORY</b><small>コミュ研究</small></a>
      <details class="ph-global-play" data-active="${['play','setlist'].includes(pageKey)}"><summary><b>PLAY</b><span>⌄</span><small>遊ぶ</small></summary><div class="ph-global-live-menu">
        <a href="${internal('setlist-predict.html')}"><span>♫</span><div><b>セットリスト予想</b></div><i>›</i></a>
        <a href="${internal('tier-maker.html')}"><span>▦</span><div><b>ティア表スタジオ</b></div><i>›</i></a>


      </div></details>
      <a data-active="${active('tools')}" href="${internal('tools.html')}"><b>TOOLS</b><small>ツール</small></a>
      <a href="${internal('fukuoka.html')}"><b>TRIP</b><small>遠征</small></a>
      <a class="ph-ticket" href="https://asobiticket2.asobistore.jp/mypage/tickets" target="_blank" rel="noopener noreferrer"><b>TICKET ↗</b><small>ASOBI TICKET</small></a>`;
    root.classList.add('ph-site-general');
    if(pageKey==='top'||['music-lab.html','story-lab.html'].includes(pathname)) {
      root.classList.add('ph-site-top');
      root.querySelectorAll('[data-ph-ask]').forEach(el=>el.remove());
    }
    ['scheduleNavLink','checklistNavLink'].forEach(id=>root.querySelector('#'+id)?.remove());
    ['mapNavLink','riskNavLink'].forEach(id=>root.querySelector('#'+id)?.closest('.ph-nav-group')?.remove());
    root.querySelectorAll('.ph-nav-drawer a[href*="asobiticket"],.ph-nav-drawer a[href*="fukuoka.php"]').forEach(a=>a.remove());
    root.querySelector('.ph-nav-help')?.remove();
    root.querySelector('.ph-nav-foot').innerHTML = '<span>HATSUBOSHI PRODUCER HANDBOOK</span><small>初星学園プロデューサー手帳</small>';
  }
  if (tripPage) {
    links.querySelectorAll('.ph-global-performer,.ph-global-live,.ph-global-play').forEach(el=>el.remove());
    const relation=document.createElement('a'); relation.href=internal('cast-relations.html'); relation.innerHTML='♡ <b>関係性</b>'; links.append(relation);
    root.querySelector('.ph-nav-performer-group')?.remove();
    root.querySelector('.ph-nav-play-group')?.remove();
    const liveGroup=[...root.querySelectorAll('.ph-nav-group')].find(el=>el.querySelector('.ph-nav-group-label')?.textContent.trim()==='LIVE'); if(liveGroup)liveGroup.remove();
    const link=document.createElement('a'); link.className='ph-nav-item';link.href=internal('cast-relations.html');link.innerHTML='<span class="ph-nav-icon">♡</span><span class="ph-nav-copy"><b>関係性</b></span><span class="ph-nav-arrow">›</span>';drawerMain.append(link);
  } else {
    const relation=root.querySelector('.ph-nav-performer-group a[href*="cast-relations"]'); if(relation)relation.remove();
    const top=root.querySelector('.ph-nav-group');
    for(const [path,label,icon] of [['information.html','お知らせ','✦'],['editorial.html','特集','◇'],['events.html','スケジュール','📅'],['story-lab.html','ストーリー研究室','✦']]){const a=document.createElement('a');a.className='ph-nav-item';a.href=internal(path);a.innerHTML=`<span class="ph-nav-icon">${icon}</span><span class="ph-nav-copy"><b>${label}</b></span><span class="ph-nav-arrow">›</span>`;top.append(a)}
    const ticket=document.createElement('a');ticket.className='ph-nav-item';ticket.href='https://asobiticket2.asobistore.jp/mypage/tickets';ticket.target='_blank';ticket.rel='noopener noreferrer';ticket.innerHTML='<span class="ph-nav-icon">🎫</span><span class="ph-nav-copy"><b>ASOBI TICKET</b></span><span class="ph-nav-arrow">↗</span>';top.append(ticket);
  }
  // General-site mobile menu shares the desktop destinations.
  // Travel-specific controls remain in their existing drawer.
  if (!tripPage) {
    const panel = root.querySelector('.ph-nav-drawer');
    const menu = document.createElement('nav');
    menu.className = 'ph-editorial-menu';
    menu.setAttribute('aria-label','サイトメニュー');
    const labels = {
      'アイドル':'IDOL','キャスト':'CAST','ライブ映像':'LIVE',
      'セットリスト予想':'SETLIST','ティア表スタジオ':'TIER'
    };
    const add = (source, title, subtitle, parent=menu) => {
      const a = document.createElement('a');
      a.href = source.href;
      if (source.target) { a.target=source.target; a.rel=source.rel; }
      const b = document.createElement('b'); b.textContent=title;
      const small = document.createElement('small'); small.textContent=subtitle;
      a.append(b,small);
      const dest=new URL(a.href,location.href);
      if (dest.pathname===location.pathname && (!dest.search || dest.search===location.search)) a.setAttribute('aria-current','page');
      parent.append(a);
    };
    const addLink = (a,parent=menu) => {
      const label=a.querySelector('b')?.textContent.trim() || a.textContent.trim();
      add(a,labels[label] || label,a.querySelector('small')?.textContent.trim() || label,parent);
    };
    links.querySelectorAll(':scope > a,:scope > details').forEach(el=>{
      if(el.matches('[data-movie-group]')){
        const group=document.createElement('div');group.className='ph-editorial-movie-group';
        const title=document.createElement('b');title.textContent='MOVIE';group.append(title);
        el.querySelectorAll('a').forEach(a=>addLink(a,group));menu.append(group);
      }else if(el.matches('details'))el.querySelectorAll('a').forEach(a=>addLink(a));
      else addLink(el);
    });
    const head=panel.querySelector('.ph-nav-head');
    head.innerHTML='<button class="ph-nav-close" type="button" data-ph-close aria-label="メニューを閉じる">×</button>';
    const logo=document.createElement('a'); logo.href=internal('index.html'); logo.className='ph-editorial-logo';
    const image=document.createElement('img');image.src=logoURL;image.alt='初星学園プロデューサー手帳';logo.append(image);
    const body=panel.querySelector('.ph-nav-body');
    const ask=body.querySelector('[data-ph-ask]');
    body.replaceChildren(logo,menu);
    if (ask) {const button=document.createElement('button');button.type='button';button.className='ph-editorial-ask';button.setAttribute('data-ph-ask','');button.textContent='アイドルに聞く';body.append(button);}
    panel.classList.add('ph-editorial-drawer');
  }
  document.body.insertBefore(root, document.body.firstChild);
  if (pageKey === 'top') {
    const updateHeader=()=>root.classList.toggle('ph-scrolled',window.scrollY>36);
    window.addEventListener('scroll',updateHeader,{passive:true}); updateHeader();
  }


  // The selection screen deliberately has its own visual language. A short,
  // gacha-like cut makes that change feel intentional without slowing navigation.
  let produceTransitionLocked = false;
  const resetProduceTransition = () => {
    produceTransitionLocked = false;
    document.body.classList.remove('ph-produce-transitioning');
  };
  window.addEventListener('pageshow', resetProduceTransition);
  document.addEventListener('click', event => {
    const link = event.target.closest?.('a[href]');
    if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (produceTransitionLocked) {
      event.preventDefault();
      event.stopImmediatePropagation();
      return;
    }
    if (link.target === '_blank' || link.hasAttribute('download')) return;
    let destination;
    try { destination = new URL(link.href, location.href); } catch (_) { return; }
    if (destination.origin !== location.origin || !destination.pathname.endsWith('/producer-select.html')) return;
    if (location.pathname.endsWith('/producer-select.html')) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    produceTransitionLocked = true;
    setOpen(false);
    document.body.classList.add('ph-produce-transitioning');
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.setTimeout(() => location.assign(destination.href), reducedMotion ? 80 : 500);
  }, true);

  const drawer = root.querySelector('#phNavDrawer');
  const setOpen = open => {
    document.body.classList.toggle('ph-nav-open', open);
    drawer.setAttribute('aria-hidden', String(!open));
    drawer.inert = !open;
    root.querySelectorAll('[data-ph-open]').forEach(el => {
      el.setAttribute('aria-expanded',String(open));
      el.setAttribute('aria-controls','phNavDrawer');
    });
    if (open) drawer.querySelector('[data-ph-close]')?.focus({preventScroll:true});
    else if (drawer.contains(document.activeElement)) root.querySelector('[data-ph-open]')?.focus({preventScroll:true});
  };
  setOpen(false);
  root.querySelectorAll('[data-ph-open]').forEach(el => el.addEventListener('click',()=>setOpen(true)));
  root.querySelectorAll('[data-ph-close]').forEach(el => el.addEventListener('click',()=>setOpen(false)));

  // Desktop: keep dropdowns open while the pointer is on the trigger OR menu.
  // Mobile/touch keeps native <details> tap behavior.
  const desktopHover = window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 901px)');
  root.querySelectorAll('.ph-global-live,.ph-global-play').forEach(details => {
    let closeTimer = 0;
    const cancelClose = () => { clearTimeout(closeTimer); closeTimer = 0; };
    const openOnHover = () => { if (!desktopHover.matches) return; cancelClose(); details.open = true; };
    const scheduleClose = () => {
      if (!desktopHover.matches) return;
      cancelClose();
      closeTimer = window.setTimeout(() => {
        if (details.matches(':hover') || details.contains(document.activeElement)) return;
        details.open = false;
      }, 180);
    };
    details.addEventListener('pointerenter', openOnHover);
    details.addEventListener('pointerleave', scheduleClose);
    details.querySelector('.ph-global-live-menu')?.addEventListener('pointerenter', openOnHover);
    details.querySelector('.ph-global-live-menu')?.addEventListener('pointerleave', scheduleClose);
  });
  document.addEventListener('keydown', e => {
    if(e.key==='Escape' && document.body.classList.contains('ph-nav-open')) setOpen(false);
  });
  drawer.querySelectorAll('a').forEach(a => a.addEventListener('click',()=>setOpen(false)));

  root.querySelectorAll('[data-ph-proxy]').forEach(btn => {
    btn.addEventListener('click', e => {
      const target = document.getElementById(btn.dataset.phProxy);
      if(target){
        target.click();
      }
    });
  });

  const openAsk = () => {
    setOpen(false);
    if(typeof window.openPhoneUI === 'function'){
      window.openPhoneUI();
      return;
    }
    const launcher = document.querySelector('.phone-launch-btn');
    if(launcher){
      launcher.click();
      return;
    }
    // chatbot.js is deferred; retry briefly if the user taps during initial load
    let tries=0;
    const timer=setInterval(()=>{
      tries++;
      if(typeof window.openPhoneUI === 'function'){
        clearInterval(timer);
        window.openPhoneUI();
      }else if(tries>=12){
        clearInterval(timer);
      }
    },100);
  };
  root.querySelectorAll('[data-ph-ask]').forEach(el=>el.addEventListener('click',openAsk));


  /* ---------------------------------------------------------
     Mobile horizontal-scroll affordance
     Detect intentional horizontal scrollers only.
     --------------------------------------------------------- */
  const hScrollHintState = new WeakMap();
  let hScrollHintTimer = 0;

  const isIntentionalHorizontalScroller = (el) => {
    if (!(el instanceof HTMLElement) || el.closest('#phSiteNav')) return false;
    const style = getComputedStyle(el);
    const overflowX = style.overflowX;
    const snap = style.scrollSnapType || '';
    const intentional = overflowX === 'auto' || overflowX === 'scroll' || /^x\b/.test(snap);
    return intentional && (el.scrollWidth - el.clientWidth) > 24;
  };

  const removeHorizontalHint = (el) => {
    const state = hScrollHintState.get(el);
    if (!state) return;
    state.hint.remove();
    el.classList.remove('ph-hscroll-cued','ph-hscroll-at-start','ph-hscroll-at-end');
    hScrollHintState.delete(el);
  };

  const attachHorizontalHint = (el) => {
    if (hScrollHintState.has(el)) return;
    const hint = document.createElement('div');
    hint.className = 'ph-mobile-scroll-hint';
    hint.setAttribute('aria-hidden','true');
    hint.innerHTML = '<span>横にスワイプ</span><i>→</i>';
    el.insertAdjacentElement('beforebegin', hint);
    el.classList.add('ph-hscroll-cued');

    const update = () => {
      const max = Math.max(0, el.scrollWidth - el.clientWidth);
      const atStart = el.scrollLeft <= 8;
      const atEnd = el.scrollLeft >= max - 8;
      el.classList.toggle('ph-hscroll-at-start', atStart);
      el.classList.toggle('ph-hscroll-at-end', atEnd);
      hint.classList.toggle('is-used', !atStart);
      hint.classList.toggle('is-hidden', max <= 24);
    };

    el.addEventListener('scroll', update, {passive:true});
    hScrollHintState.set(el, {hint, update});
    update();
  };

  const syncHorizontalScrollHints = () => {
    const mobile = matchMedia('(max-width: 900px)').matches;
    document.querySelectorAll('.ph-hscroll-cued').forEach(el => {
      if (!mobile || !isIntentionalHorizontalScroller(el)) removeHorizontalHint(el);
    });
    if (!mobile) return;
    document.querySelectorAll('body *').forEach(el => {
      if (isIntentionalHorizontalScroller(el)) attachHorizontalHint(el);
    });
  };

  const scheduleHorizontalHintSync = () => {
    clearTimeout(hScrollHintTimer);
    hScrollHintTimer = setTimeout(syncHorizontalScrollHints, 90);
  };

  window.addEventListener('resize', scheduleHorizontalHintSync, {passive:true});
  window.addEventListener('orientationchange', scheduleHorizontalHintSync, {passive:true});
  new MutationObserver(scheduleHorizontalHintSync).observe(document.body, {childList:true, subtree:true});
  requestAnimationFrame(scheduleHorizontalHintSync);
})();
