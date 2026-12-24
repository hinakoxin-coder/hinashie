/* BUILD: v19.7-live-day-proactive-20260903 */
window.FUKUOKA_CHATBOT_BUILD = 'v19.7';
// -------------------------------------------------------------
// GAS中継型・完全オリジナルGeminiチャットボット (chatbot.js)
// -------------------------------------------------------------

const GAS_WEB_APP_URL = "https://script.google.com/macros/s/AKfycbxrY_-pKiIhxlAXeo-GyGRRPgAKxPk0A-JWmjmFqo9bKcJF1Ks_5KknRODVL5WMQZEm/exec";
const ASARI_ICON_URL = "https://gakuen.idolmaster-official.jp/assets/img/idol/asari/thumb.png";

const CHARACTER_INFO = {
    saki: {
        name: '花海咲季',
        icon: 'https://shop.asobistore.jp/simages/feature/gkmas_livetourshirube_fukuoka/img/idol/btn_saki.jpg',
        placeholder: '咲季に話しかけてみる',
        greeting: 'わたしに聞きたいこと？ なんでも聞きなさい！ 最高のステージにするためにも、準備は万全にしておくわよ！',
        status: 'トレーニング中！最高のステージにするわ！',
        profile: { unit: '初星学園', birthday: '4月2日', hobby: '勝負事全般' }
    },
    temari: {
        name: '月村手毬',
        icon: 'https://shop.asobistore.jp/simages/feature/gkmas_livetourshirube_fukuoka/img/idol/btn_temari.jpg',
        placeholder: '手毬に話しかけてみる',
        greeting: 'は？ 私に何の用？ 遠征の準備で足を引っ張るような真似は絶対に許さないからね。……で、何が知りたいわけ？',
        status: '……別に話すことなんてないけど。',
        profile: { unit: '初星学園', birthday: '6月3日', hobby: '美味しいものを食べる・音楽鑑賞' }
    },
    kotone: {
        name: '藤田ことね',
        icon: 'https://shop.asobistore.jp/simages/feature/gkmas_livetourshirube_fukuoka/img/idol/btn_kotone.jpg',
        placeholder: 'ことねに話しかけてみる',
        greeting: 'プロデューサー♪遠征のスケジュールとか気になることがあったら、なんでも聞いてくださいね！',
        status: 'お金稼ぎ……じゃなくて、アイドルの練習中♪',
        profile: { unit: '初星学園', birthday: '4月29日', hobby: 'アイドルのリサーチ・ポイ活' }
    },
    hiro: {
        name: '篠澤広',
        icon: 'https://shop.asobistore.jp/simages/feature/gkmas_livetourshirube_fukuoka/img/idol/btn_hiro.jpg',
        placeholder: '広に話しかけてみる',
        greeting: '……プロデューサー？何か知りたいことある？\nわたしに分かることなら、答える、よ。',
        status: '難しいこと、もっと挑戦したい……',
        profile: { unit: '初星学園', birthday: '12月21日', hobby: '苦手なことの克服・パズル' }
    },
    tsubame: {
        name: '雨夜燕',
        icon: 'https://shop.asobistore.jp/simages/feature/gkmas_livetourshirube_fukuoka/img/idol/btn_tsubame.jpg',
        placeholder: '燕に話しかけてみる',
        greeting: 'ふん……何の用だ？ 遠征のことで困っているなら、話くらいは聞いてやってもいいぞ。',
        status: '別に貴様のことなんて待っていない。', // ★「お前」→「貴様」に修正
        profile: { unit: '初星学園', birthday: '11月10日', hobby: '自分磨き' }
    },
    asari: {
        name: 'あさり先生',
        icon: ASARI_ICON_URL,
        placeholder: 'あさり先生に聞いてみる（例：今何時？ 日程は？）',
        greeting: 'さて、福岡遠征の準備は進んでいますか？\n日程や座席、キャストのことなど、分からないことがあったら何でも聞いてください。先生に遠慮はいりませんからね。',
        status: 'プロデューサーさん、遠征準備のご案内です。',
        profile: { unit: '初星学園 講師', birthday: '非公開', hobby: '生徒たちの見守り' }
    }
};

const CONTACT_ORDER = ['saki', 'temari', 'kotone', 'hiro', 'tsubame', 'asari'];
const CHARACTER_ACCENTS = {
    saki: '#ff4f6d',
    temari: '#4f78ff',
    kotone: '#e5b900',
    hiro: '#39bfe8',
    tsubame: '#9b62e8',
    asari: '#d99a32'
};

function getCharacterAccent(character) {
    return CHARACTER_ACCENTS[character] || '#d99a32';
}

function applyConnectAccent(character = 'asari') {
    const device = document.querySelector('.phone-device');
    if (!device) return;
    device.style.setProperty('--connect-accent', getCharacterAccent(character));
    device.dataset.character = character;
}
function proactiveClock(now = new Date()) {
    const jst=new Date(now.getTime()+9*3600000),hour=jst.getUTCHours();
    const date=jst.toISOString().slice(0,10);
    const liveDate=window.FUKUOKA_SITE_CONFIG?.trip?.live || '2026-09-06';
    return {date,hour,liveDate,live:date===liveDate,slot:hour<6?'lateNight':hour<12?'morning':hour<18?'afternoon':'night'};
}

// 時間帯別のひとことボイス（朝・昼・夜）
const TIME_BASED_QUOTES = {
    morning: [
        { key: 'saki', text: 'おはよう！ 今日も朝から最高のパフォーマンスを目指していくわよ！' },
        { key: 'kotone', text: 'プロデューサー、おはようございます♪ 朝ごはんしっかり食べましたか？' },
        { key: 'asari', text: 'おはようございます。今日も一日、遠征準備をしっかり確認していきましょう。' }
    ],
    afternoon: [
        { key: 'temari', text: '……昼休憩？ 別にお昼一緒になんて食べないから。' },
        { key: 'saki', text: '午後も気合十分よ！ 準備に抜けがないかチェックしなさい！' },
        { key: 'hiro', text: '……お昼、食べた。午後のレッスンも、頑張る。' }
    ],
    night: [
        { key: 'kotone', text: '今日もお疲れさまです！ 夜はゆっくり休んでくださいね♪' },
        { key: 'tsubame', text: '夜更かしは美容の敵だ。……貴様も早く寝ろよ？' }, // ★「お前」→「貴様」に修正
        { key: 'hiro', text: '……夜は静かで、心が落ち着くね。おやすみ、プロデューサー。' }
    ]
};

// -------------------------------------------------------------
// 👤 ユーザー識別・localStorage永続化設定
// -------------------------------------------------------------
function getCurrentUser() {
    const urlParams = new URLSearchParams(window.location.search);
    const requested = urlParams.get('user');
    const stored = localStorage.getItem('fukuokaActiveUser');
    return ['hinako', 'shieba'].includes(requested) ? requested : (['hinako', 'shieba'].includes(stored) ? stored : 'guest');
}

function getStorageKey() {
    return `chat_history_${getCurrentUser()}`;
}

function getLastActiveStorageKey() {
    return `chat_last_active_${getCurrentUser()}`;
}

function loadAllHistories() {
    try {
        const data = localStorage.getItem(getStorageKey());
        return data ? JSON.parse(data) : {};
    } catch (e) {
        console.error("履歴の読み込みエラー:", e);
        return {};
    }
}

function saveAllHistories(histories) {
    try {
        localStorage.setItem(getStorageKey(), JSON.stringify(histories));
        return true;
    } catch (e) {
        console.error("履歴の保存エラー:", e);
        return false;
    }
}

let conversationHistories = loadAllHistories();

// Model control output is never a user-facing reply or an executable relay.
function hasInternalChatOutput(value) {
    if (typeof value !== 'string') return false;
    return /["'](?:code|name)["']\s*:\s*["'](?:save_relay|clarify_relay|reply_only)["']/.test(value)
        || /["']functionCall["']\s*:/.test(value)
        || /\b(?:save_relay|clarify_relay|reply_only)\s*\(/.test(value)
        || (/["']thought["']\s*:/.test(value) && /["'](?:code|data|args)["']\s*:/.test(value))
        || /<\s*(?:think|thought|analysis)(?:\s|>)/i.test(value);
}
function cleanChatReply(value) {
    return hasInternalChatOutput(value)
        ? '返答をうまく作れませんでした。もう一度話しかけてください。'
        : value;
}

function getHistory(character) {
    if (!conversationHistories[character]) conversationHistories[character] = [];
    // Also protect existing local/cloud history without changing user text or relay content.
    conversationHistories[character].forEach(entry=>{
        if(entry.role==='model' && entry.kind!=='relay' && Array.isArray(entry.parts)) {
            const text=entry.parts.map(p=>String(p.text||'')).join('');
            if(hasInternalChatOutput(text)) entry.parts=[{text:cleanChatReply(text)}];
        }
    });
    return conversationHistories[character];
}

function saveHistoryEntry(character, role, text, read = false, extra = {}) {
    const history = getHistory(character);
    if(role==='model' && extra.kind!=='relay') text=cleanChatReply(text);
    history.push({ ...extra, id: crypto.randomUUID(), createdAt: new Date().toISOString(), role, parts: [{ text }], read: read });
    saveAllHistories(conversationHistories);
    updateLastActiveTime();
    window.FukuokaChatCloud?.queueBackup();
}

function updateLastActiveTime() {
    localStorage.setItem(getLastActiveStorageKey(), Date.now().toString());
}

// -------------------------------------------------------------
// 📜 チャット履歴のスクロール追加読み込み (10件ずつ)
// -------------------------------------------------------------
const PAGE_SIZE = 10;
let loadedCounts = {};

let activeCharacter = 'asari';
let unreadCounts = {};

function getUnreadCount(character) {
    return (unreadCounts[character] || 0) + getHistory(character).filter(e => e.kind === 'relay' && e.relay?.to === getCurrentUser() && !e.relay?.readAt).length;
}

function getCurrentCharacter() {
    return activeCharacter;
}

function getCharacterIcon(character) {
    if (typeof idolImgMap !== 'undefined' && idolImgMap[character]) {
        return idolImgMap[character];
    }
    const info = CHARACTER_INFO[character] || CHARACTER_INFO.asari;
    return info.icon;
}

function getCharacterName(character) {
    const info = CHARACTER_INFO[character] || CHARACTER_INFO.asari;
    return info.name;
}

function escapeChatHTML(text) {
    return String(text).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}

function getContactPreview(character) {
    const history = getHistory(character);
    let text;
    if (history.length === 0) {
        const info = CHARACTER_INFO[character] || CHARACTER_INFO.asari;
        text = info.greeting.split('\n')[0];
    } else {
        const last = history[history.length - 1];
        text = (last.parts && last.parts[0] && last.parts[0].text) || '';
        text = text.split('\n')[0];
    }
    return text.length > 22 ? text.slice(0, 22) + '…' : text;
}

// -------------------------------------------------------------
// UI挿入・生成
// -------------------------------------------------------------
function injectChatbotUI() {
    if (document.getElementById('phoneOverlay')) return;

    const mount = document.body;
    const widget = document.createElement('div');
    widget.className = 'ai-chatbot-widget';
    widget.innerHTML = `
        <button class="phone-launch-btn ripple-effect" onclick="openPhoneUI()" aria-label="HATSUBOSHI CONNECTを開く" title="アイドルに遠征について聞く">
            <span class="phone-launch-icon">✦</span>
            <span>CONNECT</span>
        </button>

        <div class="phone-overlay" id="phoneOverlay" aria-hidden="true">
            <div class="phone-backdrop" onclick="closePhoneUI()"></div>
            <div class="phone-device" data-character="asari">
                <button class="phone-power-btn ripple-effect" onclick="closePhoneUI()" aria-label="閉じる">×</button>
                <div class="phone-statusbar">
                    <span class="connect-status-brand"><i></i> HATSUBOSHI CONNECT</span>
                    <span class="phone-statusbar-time" id="phoneClock">9:41</span>
                </div>

                <div class="phone-screen">
                    <div class="phone-page phone-home active" id="phoneHome">
                        <div class="phone-sparkles" aria-hidden="true">
                            <span class="sparkle s1"></span><span class="sparkle s2"></span><span class="sparkle s3"></span>
                        </div>
                        <div class="connect-home-head">
                            <div>
                                <span class="connect-kicker">LIVE TOUR / FUKUOKA</span>
                                <h2>HATSUBOSHI<br><b>CONNECT</b></h2>
                            </div>
                            <span class="connect-live-dot"><i></i> ONLINE</span>
                        </div>

                        <div class="countdown-widget">
                            <div class="countdown-copy">
                                <span class="countdown-label" id="countdownLabel">本番まで、あと</span>
                                <span class="countdown-date">2026.09.06 / 16:30</span>
                            </div>
                            <div class="countdown-days-row">
                                <span class="countdown-days" id="countdownDays">--</span>
                                <span class="countdown-days-unit" id="countdownDaysUnit">DAYS</span>
                            </div>
                        </div>

                        <div class="connect-section-label"><span>TODAY'S MESSAGE</span><i></i></div>
                        <div class="daily-quote-card" id="dailyQuoteCard"></div>

                        <div class="connect-section-label"><span>QUICK CONNECT</span><i></i></div>
                        <div class="connect-cast-strip" id="connectCastStrip"></div>

                        <div class="phone-apps-grid">
                            <button class="phone-app-icon connect-action-card ripple-effect" onclick="openChatApp()">
                                <span class="phone-app-icon-img talk-app-icon">✉<span class="app-badge" id="talkAppBadge" style="display:none;"></span></span>
                                <span class="connect-action-copy"><b>MESSAGE ROOMS</b><small>メッセージを見る</small></span>
                                <span class="connect-action-arrow">↗</span>
                            </button>
                        </div>
                    </div>

                    <div class="phone-page phone-chatlist" id="phoneChatList">
                        <div class="phone-app-topbar">
                            <button class="phone-back-btn ripple-effect" onclick="closeChatApp()">‹</button>
                            <div class="connect-topbar-copy"><small>HATSUBOSHI CONNECT</small><span>MESSAGE ROOMS</span></div>
                            <span class="phone-app-topbar-spacer"></span>
                        </div>
                        <div class="connect-list-intro"><b>誰にメッセージする？</b><span>遠征について、気になることを聞けます。</span></div>
                        <div class="chat-contact-list" id="chatContactList"></div>
                    </div>

                    <div class="phone-page phone-profile-page" id="phoneProfilePage">
                        <div class="phone-app-topbar profile-topbar">
                            <button class="phone-back-btn ripple-effect" onclick="closeProfilePage()">‹</button>
                            <div class="connect-topbar-copy"><small>PERSONAL FILE</small><span>PROFILE</span></div>
                            <span class="phone-app-topbar-spacer"></span>
                        </div>
                        <div class="profile-card-container">
                            <div class="profile-portrait-wrap"><img class="profile-card-avatar" id="profileCardAvatar" alt=""><span>CONNECTED</span></div>
                            <div class="profile-card-name" id="profileCardName"></div>
                            <div class="profile-card-status-box"><span class="profile-status-label">NOW</span><div class="profile-card-status" id="profileCardStatus"></div></div>
                            <div class="profile-card-details">
                                <div class="profile-detail-item"><span>所属</span><strong id="profileCardUnit"></strong></div>
                                <div class="profile-detail-item"><span>誕生日</span><strong id="profileCardBirthday"></strong></div>
                                <div class="profile-detail-item"><span>趣味</span><strong id="profileCardHobby"></strong></div>
                            </div>
                        </div>
                    </div>

                    <div class="phone-page phone-chat-detail" id="phoneChatDetail">
                        <div class="ai-chat-header">
                            <button class="phone-back-btn ripple-effect" onclick="closeChatDetail()">‹</button>
                            <div class="ai-chat-header-title" onclick="openProfilePage()" title="プロフィールを見る">
                                <img class="ai-chat-header-avatar ai-chat-avatar-slot" alt="" onerror="this.style.display='none'">
                                <div class="ai-chat-header-name-box"><small>DIRECT LINK</small><span class="ai-chat-name-slot"></span><span class="ai-chat-status-slot" id="aiChatHeaderStatus"></span></div>
                            </div>
                            <span class="phone-app-topbar-spacer"></span>
                        </div>
                        <div class="ai-chat-messages" id="aiChatMessages" onscroll="handleChatScroll()"></div>
                        <div class="ai-chat-input-area">
                            <button class="ai-chat-mic ripple-effect" id="aiChatMicBtn" onclick="toggleVoiceInput()" title="音声入力">◉</button>
                            <textarea class="ai-chat-input" id="aiChatInput" rows="1" placeholder="メッセージを入力" oninput="autoResizeChatInput(this)" onkeydown="handleChatKeyDown(event)"></textarea>
                            <button class="ai-chat-send ripple-effect" onclick="sendAiMessage()">↑</button>
                        </div>
                    </div>
                </div>

                <div class="phone-home-indicator" onclick="goPhoneHome()"><span>H</span></div>
            </div>
        </div>

        <div class="phone-notif-banner" id="phoneNotifBanner" onclick="onNotifBannerTap()">
            <div class="phone-notif-mark">✦</div>
            <img class="phone-notif-avatar" id="phoneNotifAvatar" alt="" onerror="this.style.display='none'">
            <div class="phone-notif-text"><div class="phone-notif-name" id="phoneNotifName"></div><div class="phone-notif-msg" id="phoneNotifMsg"></div></div>
        </div>
    `;
    mount.appendChild(widget);

    applyConnectAccent('asari');
    updatePhoneClock();
    setInterval(updatePhoneClock, 30000);
    updateCountdownWidget();
    setInterval(updateCountdownWidget, 60000);
    renderDailyQuote();
    renderHomeCastStrip();

    const chatInput = document.getElementById('aiChatInput');
    if (chatInput) {
        chatInput.addEventListener('focus', () => {
            document.body.classList.add('phone-keyboard-open');
            syncPhoneVisualViewport();
            setTimeout(syncPhoneVisualViewport, 120);
            setTimeout(syncPhoneVisualViewport, 320);
        });
        chatInput.addEventListener('blur', () => {
            document.body.classList.remove('phone-keyboard-open');
            setTimeout(syncPhoneVisualViewport, 80);
        });
    }
}

function updateCountdownWidget() {
    const daysEl = document.getElementById('countdownDays');
    const labelEl = document.getElementById('countdownLabel');
    if (!daysEl) return;
    const clock=proactiveClock();
    const diffDays=Math.round((Date.parse(clock.liveDate+'T00:00:00Z')-Date.parse(clock.date+'T00:00:00Z'))/86400000);
    daysEl.textContent=diffDays===0?'当日':String(Math.abs(diffDays));
    const unit=document.getElementById('countdownDaysUnit');
    if(unit) unit.style.display=diffDays===0?'none':'';
    if(labelEl) labelEl.textContent=diffDays===0?'今日は福岡ライブ！':diffDays>0?'本番まで、あと':'ライブから';
}

// 時間帯（朝・昼・夜）に応じたテーマ切り替えとひとこと出力
function renderDailyQuote() {
    const card = document.getElementById('dailyQuoteCard');
    const home = document.getElementById('phoneHome');
    if (!card) return;

    const clock=proactiveClock(),hour=clock.hour;
    let timeCategory = hour>=5 && hour<11?'morning':hour>=11 && hour<18?'afternoon':'night';

    if (home) {
        home.classList.remove('theme-morning', 'theme-afternoon', 'theme-night');
        if (hour >= 5 && hour < 11) {
            timeCategory = 'morning';
            home.classList.add('theme-morning');
        } else if (hour >= 11 && hour < 18) {
            timeCategory = 'afternoon';
            home.classList.add('theme-afternoon');
        } else {
            timeCategory = 'night';
            home.classList.add('theme-night');
        }
    }

    const pool = clock.live ? CONTACT_ORDER.map(key=>({key,text:LIVE_DAY_PROACTIVE[clock.slot][key]})) : TIME_BASED_QUOTES[timeCategory];
    const quote = pool[Math.floor(Math.random() * pool.length)];
    const info = CHARACTER_INFO[quote.key] || CHARACTER_INFO.asari;

    card.innerHTML = `
        <img class="daily-quote-avatar" src="${getCharacterIcon(quote.key)}" alt="${info.name}" onerror="this.style.display='none'">
        <div class="daily-quote-bubble">
            <div class="daily-quote-name">${info.name}</div>
            <div class="daily-quote-text">${quote.text}</div>
        </div>
    `;
}

function renderHomeCastStrip() {
    const wrap = document.getElementById('connectCastStrip');
    if (!wrap) return;
    wrap.innerHTML = CONTACT_ORDER.map((key) => {
        const info = CHARACTER_INFO[key] || CHARACTER_INFO.asari;
        const unread = getUnreadCount(key);
        const shortName = key === 'asari' ? 'あさり先生' : info.name.replace(/花海|月村|藤田|篠澤|雨夜/g, '');
        return `<button class="connect-face" style="--row-accent:${getCharacterAccent(key)}" onclick="openChatDetail('${key}')">
            <span class="connect-face-img"><img src="${getCharacterIcon(key)}" alt="${info.name}" onerror="this.style.display='none'">${unread ? `<i>${unread > 9 ? '9+' : unread}</i>` : ''}</span>
            <b>${shortName}</b>
        </button>`;
    }).join('');
}

function updatePhoneClock() {
    const el = document.getElementById('phoneClock');
    if (!el) return;
    const now = new Date();
    el.textContent = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
}

function switchPhonePage(pageId) {
    document.querySelectorAll('.phone-page').forEach((page) => {
        page.classList.toggle('active', page.id === pageId);
    });
    window.FukuokaChatCloud?.observeRead();
}

let phoneUiScrollY = 0;
let phoneVisualViewportBound = false;

function syncPhoneVisualViewport() {
    const overlay = document.getElementById('phoneOverlay');
    const device = overlay ? overlay.querySelector('.phone-device') : null;
    const vv = window.visualViewport;
    if (!overlay || !device || window.innerWidth > 480) return;

    const height = vv ? vv.height : window.innerHeight;
    const top = vv ? vv.offsetTop : 0;
    const left = vv ? vv.offsetLeft : 0;
    const width = vv ? vv.width : window.innerWidth;

    overlay.style.setProperty('--hc-vv-height', `${height}px`);
    overlay.style.setProperty('--hc-vv-top', `${top}px`);
    overlay.style.setProperty('--hc-vv-left', `${left}px`);
    overlay.style.setProperty('--hc-vv-width', `${width}px`);

    const input = document.getElementById('aiChatInput');
    if (input && document.activeElement === input) {
        requestAnimationFrame(() => {
            const messages = document.getElementById('aiChatMessages');
            if (messages) messages.scrollTop = messages.scrollHeight;
        });
    }
}

function bindPhoneVisualViewport() {
    if (phoneVisualViewportBound || !window.visualViewport) return;
    phoneVisualViewportBound = true;
    window.visualViewport.addEventListener('resize', syncPhoneVisualViewport, { passive: true });
    window.visualViewport.addEventListener('scroll', syncPhoneVisualViewport, { passive: true });
}

function resetPhoneVisualViewport() {
    const overlay = document.getElementById('phoneOverlay');
    if (!overlay) return;
    overlay.style.removeProperty('--hc-vv-height');
    overlay.style.removeProperty('--hc-vv-top');
    overlay.style.removeProperty('--hc-vv-left');
    overlay.style.removeProperty('--hc-vv-width');
}

function openPhoneUI() {
    const overlay = document.getElementById('phoneOverlay');
    if (!overlay) return;

    // Keep the fixed phone overlay directly under body so page-specific
    // stacking/overflow/layout styles can never clip or hide it.
    if (overlay.parentElement !== document.body) {
        document.body.appendChild(overlay);
    }

    overlay.classList.add('open');
    window.FukuokaChatCloud?.poll();
    window.FukuokaChatCloud?.observeRead();
    renderHomeCastStrip();
    overlay.setAttribute('aria-hidden', 'false');
    overlay.style.display = 'flex';

    // Hide site navigation only after the phone is guaranteed visible.
    requestAnimationFrame(() => {
        if (overlay.classList.contains('open')) {
            document.body.classList.add('phone-ui-open');
            bindPhoneVisualViewport();
            syncPhoneVisualViewport();
        }
    });
}

function closePhoneUI() {
    stopVoiceIfRecording();
    const overlay = document.getElementById('phoneOverlay');
    if (overlay) {
        overlay.classList.remove('open');
        overlay.setAttribute('aria-hidden', 'true');
        overlay.style.removeProperty('display');
    }
    document.body.classList.remove('phone-ui-open');
    resetPhoneVisualViewport();
}

function goPhoneHome() {
    stopVoiceIfRecording();
    cancelPendingCall();
    renderDailyQuote();
    renderHomeCastStrip();
    applyConnectAccent('asari');
    switchPhonePage('phoneHome');
}

function openChatApp() {
    applyConnectAccent('asari');
    renderContactList();
    switchPhonePage('phoneChatList');
}

function closeChatApp() {
    renderDailyQuote();
    renderHomeCastStrip();
    applyConnectAccent('asari');
    switchPhonePage('phoneHome');
}

function openCallApp() {
    applyConnectAccent('asari');
    renderCallContactList();
    switchPhonePage('phoneCallList');
}

function closeCallApp() {
    renderDailyQuote();
    renderHomeCastStrip();
    applyConnectAccent('asari');
    switchPhonePage('phoneHome');
}

// プロフィール表示処理
function openProfilePage() {
    const character = getCurrentCharacter();
    applyConnectAccent(character);
    const info = CHARACTER_INFO[character] || CHARACTER_INFO.asari;

    document.getElementById('profileCardAvatar').src = getCharacterIcon(character);
    document.getElementById('profileCardName').textContent = info.name;
    document.getElementById('profileCardStatus').textContent = info.status || '';
    document.getElementById('profileCardUnit').textContent = info.profile ? info.profile.unit : '-';
    document.getElementById('profileCardBirthday').textContent = info.profile ? info.profile.birthday : '-';
    document.getElementById('profileCardHobby').textContent = info.profile ? info.profile.hobby : '-';

    switchPhonePage('phoneProfilePage');
}

function closeProfilePage() {
    switchPhonePage('phoneChatDetail');
    window.FukuokaChatCloud?.onChatOpen();
}

function renderContactList() {
    const list = document.getElementById('chatContactList');
    if (!list) return;
    list.innerHTML = '';
    CONTACT_ORDER.forEach((key) => {
        const info = CHARACTER_INFO[key];
        const unread = getUnreadCount(key);
        const row = document.createElement('button');
        row.className = 'chat-contact-row ripple-effect';
        row.style.setProperty('--row-accent', getCharacterAccent(key));
        row.dataset.character = key;
        row.onclick = () => openChatDetail(key);
        row.innerHTML = `
            <img class="chat-contact-avatar" src="${getCharacterIcon(key)}" alt="${info.name}" onerror="this.style.display='none'">
            <span class="chat-contact-info">
                <span class="chat-contact-name"><i></i>${info.name}</span>
                <span class="chat-contact-preview">${escapeChatHTML(getContactPreview(key))}</span>
            </span>
            ${unread > 0 ? `<span class="chat-contact-badge">${unread > 99 ? '99+' : unread}</span>` : ''}
            <span class="chat-contact-chevron">›</span>
        `;
        list.appendChild(row);
    });
    updateTalkAppBadge();
}

function updateTalkAppBadge() {
    const total = CONTACT_ORDER.reduce((sum, key) => sum + getUnreadCount(key), 0);
    const badge = document.getElementById('talkAppBadge');
    if (!badge) return;
    if (total > 0) {
        badge.textContent = total > 99 ? '99+' : String(total);
        badge.style.display = 'flex';
    } else {
        badge.style.display = 'none';
    }
}

function markCharacterRead(character) {
    if (unreadCounts[character]) {
        unreadCounts[character] = 0;
        updateTalkAppBadge();
    }
    // 該当キャラの送信メッセージの「既読」状態をすべて更新
    const history = getHistory(character);
    let updated = false;
    history.forEach((entry) => {
        if (entry.role === 'user' && entry.kind !== 'relay' && !entry.read) {
            entry.read = true;
            updated = true;
        }
    });
    if (updated) saveAllHistories(conversationHistories);
    renderHomeCastStrip();
}

function incrementUnread(character) {
    unreadCounts[character] = (unreadCounts[character] || 0) + 1;
    updateTalkAppBadge();
    renderHomeCastStrip();
}

let pendingCallTimers = [];

function renderCallContactList() {
    const list = document.getElementById('callContactList');
    if (!list) return;
    list.innerHTML = '';
    CONTACT_ORDER.forEach((key) => {
        const info = CHARACTER_INFO[key];
        const row = document.createElement('button');
        row.className = 'chat-contact-row ripple-effect';
        row.onclick = () => startCall(key);
        row.innerHTML = `
            <img class="chat-contact-avatar" src="${getCharacterIcon(key)}" alt="${info.name}" onerror="this.style.display='none'">
            <span class="chat-contact-info">
                <span class="chat-contact-name"><i></i>${info.name}</span>
                <span class="chat-contact-preview">VOICE CHANNEL / TAP TO CONNECT</span>
            </span>
            <span class="chat-contact-chevron">📞</span>
        `;
        list.appendChild(row);
    });
}

function cancelPendingCall() {
    pendingCallTimers.forEach((id) => clearTimeout(id));
    pendingCallTimers = [];
}

function startCall(character) {
    cancelPendingCall();
    applyConnectAccent(character);
    const info = CHARACTER_INFO[character] || CHARACTER_INFO.asari;
    const avatar = document.getElementById('callScreenAvatar');
    const nameEl = document.getElementById('callScreenName');
    const statusEl = document.getElementById('callScreenStatus');
    const screen = document.getElementById('phoneCallScreen');

    if (avatar) { avatar.src = getCharacterIcon(character); avatar.alt = info.name; avatar.style.display = ''; }
    if (nameEl) nameEl.textContent = info.name;
    if (statusEl) { statusEl.textContent = '接続しています...'; statusEl.classList.remove('answered'); }
    if (screen) screen.classList.remove('answered');

    // ★ アバターを中心に包み込む波紋用ラップ構造を追加
    const callBody = document.querySelector('.call-screen-body');
    if (callBody) {
        let avatarWrapper = document.querySelector('.call-avatar-wrapper');
        if (!avatarWrapper) {
            avatarWrapper = document.createElement('div');
            avatarWrapper.className = 'call-avatar-wrapper';
            callBody.insertBefore(avatarWrapper, avatar);
            avatarWrapper.appendChild(avatar);

            const rings = document.createElement('div');
            rings.className = 'call-screen-rings';
            rings.innerHTML = `
                <div class="call-ring"></div>
                <div class="call-ring"></div>
                <div class="call-ring"></div>
            `;
            avatarWrapper.appendChild(rings);
        }
    }

    switchPhonePage('phoneCallScreen');

    pendingCallTimers.push(setTimeout(() => {
        if (statusEl) { statusEl.textContent = `${info.name}が応答しました`; statusEl.classList.add('answered'); }
        if (screen) screen.classList.add('answered');
    }, 2200));

    pendingCallTimers.push(setTimeout(() => {
        openChatDetail(character);
        addCallSystemNote(`${info.name}との通話が始まりました`);
    }, 3300));
}

function hangUpCall() {
    cancelPendingCall();
    switchPhonePage('phoneHome');
}

function addCallSystemNote(text) {
    const messagesContainer = document.getElementById('aiChatMessages');
    if (!messagesContainer) return;
    const note = document.createElement('div');
    note.className = 'ai-chat-system-note';
    note.textContent = text;
    messagesContainer.appendChild(note);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

function openChatDetail(character) {
    stopVoiceIfRecording();
    applyConnectAccent(character);
    activeCharacter = character;
    markCharacterRead(character);
    renderCharacterChat(character);
    switchPhonePage('phoneChatDetail');
    window.FukuokaChatCloud?.onChatOpen(character);
}

function closeChatDetail() {
    stopVoiceIfRecording();
    applyConnectAccent('asari');
    renderContactList();
    switchPhonePage('phoneChatList');
}

// メッセージ生成（既読マーク対応）
function createMessageRow(text, sender, isRead = false, entry = null) {
    const character = getCurrentCharacter();
    const row = document.createElement('div');
    row.className = `ai-chat-row ${sender}`;

    if (sender === 'bot') {
        const avatar = document.createElement('img');
        avatar.className = 'ai-chat-avatar';
        avatar.src = getCharacterIcon(character);
        avatar.alt = getCharacterName(character);
        avatar.onerror = function () { this.style.display = 'none'; };
        row.appendChild(avatar);
    }

    // ユーザー発言の場合、左側に「既読」を表示
    if (sender === 'user' && isRead && entry?.kind !== 'relay') {
        const readMark = document.createElement('span');
        readMark.className = 'ai-chat-read-mark';
        readMark.textContent = 'AI既読';
        row.appendChild(readMark);
    }

    const msgDiv = document.createElement('div');
    msgDiv.className = `ai-chat-msg ${sender}`;
    msgDiv.style.whiteSpace = "pre-wrap";
    msgDiv.textContent = sender==='bot' && entry?.kind!=='relay' ? cleanChatReply(text) : text;
    row.appendChild(msgDiv);

    if (entry?.kind === 'relay') window.FukuokaChatCloud?.decorateRow(row, entry);
    return row;
}

function addMessage(text, sender, isRead = false) {
    const messagesContainer = document.getElementById('aiChatMessages');
    if (!messagesContainer) return;
    const row = createMessageRow(text, sender, isRead);
    messagesContainer.appendChild(row);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

// 返信中の「…」アニメーション表示
function showTypingIndicator(label = '入力中') {
    const messagesContainer = document.getElementById('aiChatMessages');
    if (!messagesContainer) return null;

    const existing = document.getElementById('typingIndicator');
    if (existing) {
        const labelEl = existing.querySelector('.typing-indicator-label');
        if (labelEl) labelEl.textContent = label;
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
        return existing;
    }

    const character = getCurrentCharacter();
    const row = document.createElement('div');
    row.className = 'ai-chat-row bot typing-indicator-row';
    row.id = 'typingIndicator';
    row.setAttribute('aria-live', 'polite');

    const avatar = document.createElement('img');
    avatar.className = 'ai-chat-avatar typing-indicator-avatar';
    avatar.src = getCharacterIcon(character);
    avatar.alt = getCharacterName(character);

    const msgDiv = document.createElement('div');
    msgDiv.className = 'ai-chat-msg bot typing-indicator-bubble';
    msgDiv.innerHTML = `
        <span class="typing-indicator-label">${label}</span>
        <span class="typing-indicator-dots" aria-hidden="true">
            <span class="dot"></span><span class="dot"></span><span class="dot"></span>
        </span>`;

    row.appendChild(avatar);
    row.appendChild(msgDiv);
    messagesContainer.appendChild(row);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
    return row;
}

function removeTypingIndicator() {
    const indicator = document.getElementById('typingIndicator');
    if (indicator && indicator.parentNode) {
        indicator.parentNode.removeChild(indicator);
    }
}

function markVisibleUserMessagesRead() {
    const rows = document.querySelectorAll('#aiChatMessages .ai-chat-row.user');
    rows.forEach((row) => {
        if (row.dataset.relayId) return;
        let mark = row.querySelector('.ai-chat-read-mark');
        if (!mark) {
            mark = document.createElement('span');
            mark.className = 'ai-chat-read-mark';
            const bubble = row.querySelector('.ai-chat-msg.user');
            row.insertBefore(mark, bubble || row.firstChild);
        }
        mark.textContent = 'AI既読';
    });
}

function updateChatChrome(character) {
    applyConnectAccent(character);
    const info = CHARACTER_INFO[character] || CHARACTER_INFO.asari;
    const icon = getCharacterIcon(character);
    const name = getCharacterName(character);

    document.querySelectorAll('.ai-chat-avatar-slot').forEach((img) => {
        img.src = icon;
        img.alt = name;
    });
    document.querySelectorAll('.ai-chat-name-slot').forEach((el) => {
        el.textContent = name;
    });

    const statusEl = document.getElementById('aiChatHeaderStatus');
    if (statusEl) statusEl.textContent = info.status || '';

    const input = document.getElementById('aiChatInput');
    if (input) input.placeholder = info.placeholder;
}

// -------------------------------------------------------------
// 初期描画 & 無限スクロール処理
// -------------------------------------------------------------
function renderCharacterChat(character) {
    const messagesContainer = document.getElementById('aiChatMessages');
    if (!messagesContainer) return;

    updateChatChrome(character);
    messagesContainer.innerHTML = '';

    const history = getHistory(character);
    if (history.length === 0) {
        const info = CHARACTER_INFO[character] || CHARACTER_INFO.asari;
        const clock=proactiveClock();
        addMessage(clock.live?LIVE_DAY_PROACTIVE[clock.slot][character]:info.greeting, 'bot');
        loadedCounts[character] = 0;
    } else {
        const initialCount = Math.min(PAGE_SIZE, history.length);
        loadedCounts[character] = initialCount;
        const slice = history.slice(history.length - initialCount);

        slice.forEach((entry) => {
            const text = (entry.parts && entry.parts[0] && entry.parts[0].text) || '';
            const row = createMessageRow(text, entry.role === 'user' ? 'user' : 'bot', entry.read || false, entry);
            messagesContainer.appendChild(row);
        });
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }
}

function handleChatScroll() {
    const messagesContainer = document.getElementById('aiChatMessages');
    if (!messagesContainer) return;

    if (messagesContainer.scrollTop === 0) {
        const character = getCurrentCharacter();
        const history = getHistory(character);
        const loaded = loadedCounts[character] || 0;

        if (loaded < history.length) {
            const nextCount = Math.min(PAGE_SIZE, history.length - loaded);
            const startIndex = history.length - loaded - nextCount;
            const endIndex = history.length - loaded;
            const previousSlice = history.slice(startIndex, endIndex);

            const oldScrollHeight = messagesContainer.scrollHeight;

            previousSlice.reverse().forEach((entry) => {
                const text = (entry.parts && entry.parts[0] && entry.parts[0].text) || '';
                const row = createMessageRow(text, entry.role === 'user' ? 'user' : 'bot', entry.read || false, entry);
                messagesContainer.insertBefore(row, messagesContainer.firstChild);
            });

            loadedCounts[character] = loaded + nextCount;

            messagesContainer.scrollTop = messagesContainer.scrollHeight - oldScrollHeight;
        }
    }
}

// -------------------------------------------------------------
// 離脱・再訪問時の自発メッセージ制御
// -------------------------------------------------------------
const PROACTIVE_MESSAGES = {
    saki: ['そういえば、当日の集合時間ちゃんと覚えてる？', 'よし、気合入ってきた！準備進んでる？'],
    temari: ['……別に、暇だったから話しかけてるだけだから。誤解しないでよね。', '準備、抜かりないでしょうね？'],
    kotone: ['プロデューサー、今何してますか？わたしは持ち物チェック中です！'],
    hiro: ['……ふと、思い出して連絡した、だけ。'], tsubame: [
        'ふん……別に用はないが、少しくらい構ってやってもいいぞ。',
        '遠征の準備、貴様のことだからどうせ滞っているのだろう？' // ★「お前」→「貴様」に修正
    ],
    asari: ['福岡遠征の準備、進んでいますか？何か不明点があれば聞いてくださいね。']
};

const PROACTIVE_INTERVAL_MS = 30 * 60 * 1000;
const LIVE_DAY_PROACTIVE = {
    lateNight:{
        saki:'日付が変わったわね。いよいよ今日はライブ！ 最高の一日にするためにも、今はちゃんと休むのよ！',
        temari:'……もう今日がライブの日なんだ。楽しみなのは分かったから、ちゃんと寝てよね。',
        kotone:'プロデューサー、日付が変わって今日はライブですよ♪ わくわくしますけど、寝不足には気をつけてくださいね！',
        hiro:'……今日が、ライブの日。楽しみで、少し眠れない、かも。プロデューサーは、休んでね。',
        tsubame:'いよいよ今日はライブだな。……楽しみにするのもいいが、夜更かしはほどほどにしておけ。',
        asari:'日付が変わって、今日はライブの日ですね。楽しみな気持ちはそのままに、今はゆっくり休んでくださいね。'
    },
    morning:{
        saki:'おはよう！ 今日は福岡ライブよ！ 朝ごはんもしっかり食べて、最高の一日にするわよ！',
        temari:'……おはよう。今日のライブ、楽しみにしてて。朝ごはんくらい、ちゃんと食べた？',
        kotone:'おはようございます、プロデューサー♪ 今日はライブですね！ あたしのこと、いっぱい応援してくださいねっ！',
        hiro:'……おはよう。今日はライブ。どんな一日になるか、楽しみ、だね。',
        tsubame:'おはよう。今日はライブの日だ。期待していていい。……朝のうちから無理はするなよ。',
        asari:'おはようございます。いよいよ今日はライブですね。朝ごはんと水分をとって、元気に楽しんでくださいね。'
    },
    afternoon:{
        saki:'今日はライブ！ わたしのこと、しっかり見ていなさい！ プロデューサーも水分補給を忘れないのよ。',
        temari:'……今日のライブ、私から目を離さないでよね。楽しみにしてていいから。',
        kotone:'今日はライブですよ、プロデューサー♪ あたしも頑張るんで、応援よろしくお願いしますねっ！',
        hiro:'……ライブの日って、少しそわそわする。プロデューサーも、楽しんで、ね。',
        tsubame:'今日はライブだ。貴様の期待には応えてみせる。……楽しむためにも、無理はするなよ。',
        asari:'ライブ当日ですね。移動や待ち時間には、水分と休憩も忘れずに。皆さんにとって素敵な一日になりますように。'
    },
    night:{
        saki:'今日のライブの話、落ち着いたら聞かせなさい！ どんなところが好きだったか、ちゃんと聞いてあげるわ。',
        temari:'……今日のライブの感想、落ち着いたら聞かせて。ちゃんと聞くから。',
        kotone:'今日のライブ、どんなところが心に残りました？ 落ち着いたら聞かせてくださいね♪',
        hiro:'……ライブの日の夜。少し、特別だね。落ち着いたら、話を聞かせて。',
        tsubame:'今日のライブについて、貴様の言葉で聞きたい。……落ち着いてからで構わん。無理はするな。',
        asari:'ライブの日の夜ですね。落ち着いたら、今日のお話を聞かせてください。休めるときには、ゆっくり休んでくださいね。'
    }
};
let proactiveBusy=false,proactiveInitialized=false,proactiveIdentityEpoch=0,lastQuotePeriod='';

async function checkAndTriggerProactiveMessage({onReturn=true}={}) {
    if(proactiveBusy || document.visibilityState!=='visible' || aiRequestBusy || document.getElementById('aiChatInput')?.value.trim()) return;
    if(window.FukuokaSync && !window.FukuokaSync.ready) return;
    const owner=getCurrentUser();
    if(!['hinako','shieba'].includes(owner)) return;
    const clock=proactiveClock(),period=clock.date+':'+clock.slot;
    const marker='chat_live_proactive:'+owner;
    const lastActive = localStorage.getItem(getLastActiveStorageKey());
    const now = Date.now();
    if(!clock.live) {
        if(onReturn && (!lastActive || !Number.isFinite(Number(lastActive)) || now-Number(lastActive)>PROACTIVE_INTERVAL_MS)) {
            sendProactiveMessageOnReturn();
        }
        if(onReturn) updateLastActiveTime();
        return;
    }
    if(localStorage.getItem(marker)===period) return;
    proactiveBusy=true;
    const epoch=proactiveIdentityEpoch,character=CONTACT_ORDER[Math.floor(Math.random()*CONTACT_ORDER.length)];
    let text=LIVE_DAY_PROACTIVE[clock.slot][character];
    const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),20000);
    try {
        if(navigator.onLine) {
            try {
                const response=await fetch(GAS_WEB_APP_URL,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},signal:controller.signal,
                    body:JSON.stringify({action:'proactive',character,producer:owner})});
                const result=response.ok?(await response.json()).proactive:null;
                if(result?.character===character && result.producer===owner && result.date===clock.date && result.slot===clock.slot &&
                    typeof result.text==='string' && result.text.trim() && result.text.length<=500 && !hasInternalChatOutput(result.text)) text=result.text.trim();
            } catch(_) { /* Offline or AI unavailable: keep a date-appropriate local greeting. */ }
        }
        const current=proactiveClock();
        if(owner!==getCurrentUser() || epoch!==proactiveIdentityEpoch || document.visibilityState!=='visible' || !current.live ||
            current.date+':'+current.slot!==period || localStorage.getItem(marker)===period || aiRequestBusy || document.getElementById('aiChatInput')?.value.trim()) return;
        saveProactiveMessage(character,text,{proactiveSlot:period});
        localStorage.setItem(marker,period);
    } finally {clearTimeout(timeout);proactiveBusy=false;}
}

function refreshProactivePeriod() {
    const clock=proactiveClock(),period=clock.date+':'+clock.slot;
    if(period!==lastQuotePeriod) {lastQuotePeriod=period;renderDailyQuote();updateCountdownWidget();}
}
function initializeProactiveMessaging() {
    if(proactiveInitialized) return;
    proactiveInitialized=true;
    const check=onReturn=>{refreshProactivePeriod();void checkAndTriggerProactiveMessage({onReturn}).catch(()=>{});};
    document.addEventListener('fukuoka:identity-ready',()=>{proactiveIdentityEpoch++;check(true);});
    document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')check(true);});
    window.addEventListener('storage',e=>{if(e.key==='fukuokaActiveUser'){proactiveIdentityEpoch++;check(true);}});
    setInterval(()=>{if(document.visibilityState==='visible')check(false);},60000);
    check(true);
}

function saveProactiveMessage(character,text,extra={}) {
    saveHistoryEntry(character,'model',text,false,{proactive:true,...extra});
    incrementUnread(character);
    showNotificationBanner(character,text);
    if(document.getElementById('phoneChatDetail')?.classList.contains('active') && getCurrentCharacter()===character) {
        addMessage(text,'bot');loadedCounts[character]=(loadedCounts[character]||0)+1;
    }
}

function sendProactiveMessageOnReturn() {
    const keys = Object.keys(PROACTIVE_MESSAGES);
    const character = keys[Math.floor(Math.random() * keys.length)];
    const pool = PROACTIVE_MESSAGES[character];
    const text = pool[Math.floor(Math.random() * pool.length)];
    saveProactiveMessage(character,text);
}

let notifBannerHideTimerId = null;
let notifBannerCharacter = null;

function showNotificationBanner(character, text) {
    const banner = document.getElementById('phoneNotifBanner');
    if (!banner) return;

    const info = CHARACTER_INFO[character] || CHARACTER_INFO.asari;
    const avatar = document.getElementById('phoneNotifAvatar');
    const nameEl = document.getElementById('phoneNotifName');
    const msgEl = document.getElementById('phoneNotifMsg');

    if (avatar) { avatar.src = getCharacterIcon(character); avatar.alt = info.name; avatar.style.display = ''; }
    if (nameEl) nameEl.textContent = info.name;
    if (msgEl) msgEl.textContent = text;

    notifBannerCharacter = character;

    if (notifBannerHideTimerId) clearTimeout(notifBannerHideTimerId);
    banner.classList.add('show');

    notifBannerHideTimerId = setTimeout(() => {
        banner.classList.remove('show');
    }, 4500);
}

function onNotifBannerTap() {
    const banner = document.getElementById('phoneNotifBanner');
    if (banner) banner.classList.remove('show');
    if (notifBannerHideTimerId) clearTimeout(notifBannerHideTimerId);
    if (!notifBannerCharacter) return;

    openPhoneUI();
    openChatDetail(notifBannerCharacter);
}

function getCurrentProducerInfo() {
    const user = getCurrentUser();
    if (user === 'hinako') return { id: 'hinako', name: 'ひなこ' };
    if (user === 'shieba') return { id: 'shieba', name: 'しえば' };
    return { id: user || 'guest', name: 'プロデューサー' };
}

function getPageContext() {
    const currentPageText = document.body ? document.body.innerText : "";
    const sharedKnowledge = typeof SITE_KNOWLEDGE !== 'undefined' ? SITE_KNOWLEDGE : "";
    const producer = getCurrentProducerInfo();
    return "【現在のプロデューサー】\n" + producer.name +
        "（" + producer.id + "）\n" +
        "※この識別は現在話しているプロデューサー名の把握・呼称のためだけに使ってください。ひなこ／しえばで人格、態度、回答の詳しさ、利用できる情報を変えないでください。\n\n" +
        "【現在開いているページの内容】\n" + currentPageText +
        "\n\n【サイト全体の情報（他ページ含む）】\n" + sharedKnowledge;
}

// -------------------------------------------------------------
// GASからのデータ受信 ＆ 10秒ごとの順次表示
// -------------------------------------------------------------
let aiRequestBusy = false;
async function handleQuery() {
    if (aiRequestBusy) return;
    const character = getCurrentCharacter();
    const owner = getCurrentUser();
    const pageContext = getPageContext().slice(0,120000);
    const entries=getHistory(character);
    const requestEntry=entries[entries.length-1];
    const history=window.FukuokaChatCloud.historyForModel(character);
    const relayPending=window.FukuokaChatCloud.pendingRelay(character);
    aiRequestBusy = true;
    showTypingIndicator('入力中');
    try {
        const response = await fetch(GAS_WEB_APP_URL, {
            method:'POST', body:JSON.stringify({context:pageContext,history,character,producer:owner,relayAvailable:window.FukuokaChatCloud.canRelay(),relayPending})
        });
        if (!response.ok) throw new Error('HTTP '+response.status);
        const data = await response.json();
        if (owner !== getCurrentUser()) return;
        if (data.relay) {
            removeTypingIndicator();
            await window.FukuokaChatCloud.acceptRelay(data.relay,{owner,character,requestId:requestEntry.id});
            return;
        }
        if (typeof data.reply!=='string' || !data.reply.trim()) throw new Error('empty reply');
        const reply=cleanChatReply(data.reply);
        const chunks = reply.split(/\n\n+/).filter(x=>x.trim());
        removeTypingIndicator();
        for (let i=0; i<chunks.length; i++) {
            if (owner !== getCurrentUser()) return;
            const text = chunks[i].trim();
            saveHistoryEntry(character,'model',text,false,{relayPending:data.relayPending===true});
            if (character === getCurrentCharacter()) {
                addMessage(text,'bot');
                loadedCounts[character]=(loadedCounts[character]||0)+1;
            } else { incrementUnread(character); }
            if (i < chunks.length-1) await new Promise(resolve=>setTimeout(resolve,2200));
        }
    } catch (error) {
        if (owner === getCurrentUser()) {
            const text='通信エラーが発生しました。時間を置いてもう一度お試しください。';
            if (character === getCurrentCharacter()) addMessage(text,'bot');
            window.FukuokaUX?.recordError?.('chat','AI応答の取得に失敗しました');
        }
    } finally { aiRequestBusy=false; removeTypingIndicator(); window.FukuokaChatCloud?.refresh(); }
}

function autoResizeChatInput(input) {
    if (!input) return;
    input.style.height = 'auto';
    const maxHeight = 96;
    input.style.height = `${Math.min(input.scrollHeight, maxHeight)}px`;
    input.style.overflowY = input.scrollHeight > maxHeight ? 'auto' : 'hidden';
}

function handleChatKeyDown(event) {
    if (event.key !== 'Enter') return;
    const isTouch = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
    if (!isTouch && !event.shiftKey) {
        event.preventDefault();
        sendAiMessage();
    }
}

function sendAiMessage() {
    const input = document.getElementById('aiChatInput');
    if (!input) return;
    const text = input.value.trim();
    if (!text) return;

    stopVoiceIfRecording();
    voiceFinalTranscript = '';

    if (window.FukuokaChatCloud?.chatBusy()) return;
    if (text.length > 20000) { addCallSystemNote('メッセージは20,000文字以内にしてください'); return; }
    const character = getCurrentCharacter();

    // 送信と同時に1.2秒後に「既読」がつく演出
    addMessage(text, 'user', false);
    saveHistoryEntry(character, 'user', text, false);
    loadedCounts[character] = (loadedCounts[character] || 0) + 1;

    setTimeout(() => {
        markCharacterRead(character);
        markVisibleUserMessagesRead();
    }, 1200);

    input.value = '';
    autoResizeChatInput(input);
    handleQuery();
}

function handleChatKeyPress(event) {
    handleChatKeyDown(event);
}

// -------------------------------------------------------------
// 音声入力機能 (Web Speech API)
// -------------------------------------------------------------
let voiceRecognition = null;
let isVoiceRecording = false;
let userStoppedVoice = false;
let voiceFinalTranscript = '';

const VOICE_NAME_CORRECTIONS = [
    [/はなみさき/g, '花海咲季'],
    [/つきむらてまり/g, '月村手毬'],
    [/ふじたことね/g, '藤田ことね'],
    [/しのざわひろ/g, '篠澤広'],
    [/あまよつばめ/g, '雨夜燕'],
    [/さき/g, '咲季'],
    [/てまり/g, '手毬'],
    [/ひろ/g, '広'],
    [/つばめ/g, '燕'],
    [/コトネ/g, 'ことね'],
    [/あさり先生/g, 'あさり先生']
];

function correctVoiceCharacterNames(text) {
    let result = text;
    VOICE_NAME_CORRECTIONS.forEach(([pattern, replacement]) => {
        result = result.replace(pattern, replacement);
    });
    return result;
}

function getSpeechRecognitionCtor() {
    return window.SpeechRecognition || window.webkitSpeechRecognition || null;
}

function initVoiceRecognition() {
    const Ctor = getSpeechRecognitionCtor();
    const micBtn = document.getElementById('aiChatMicBtn');

    if (!Ctor) {
        if (micBtn) micBtn.style.display = 'none';
        return;
    }

    voiceRecognition = new Ctor();
    voiceRecognition.lang = 'ja-JP';
    voiceRecognition.interimResults = true;
    voiceRecognition.continuous = true;
    voiceRecognition.maxAlternatives = 1;

    voiceRecognition.onstart = () => {
        isVoiceRecording = true;
        if (micBtn) micBtn.classList.add('recording');
    };

    voiceRecognition.onresult = (event) => {
        const input = document.getElementById('aiChatInput');
        if (!input) return;

        let interim = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
            const result = event.results[i];
            if (result.isFinal) {
                voiceFinalTranscript += correctVoiceCharacterNames(result[0].transcript);
            } else {
                interim += result[0].transcript;
            }
        }
        input.value = voiceFinalTranscript + correctVoiceCharacterNames(interim);
    };

    voiceRecognition.onerror = (event) => {
        console.error('音声認識エラー:', event.error);
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
            userStoppedVoice = true;
            addMessage('マイクの使用が許可されていません。', 'bot');
        }
    };

    voiceRecognition.onend = () => {
        stopVoiceRecordingUI();
    };
}

function stopVoiceRecordingUI() {
    isVoiceRecording = false;
    const micBtn = document.getElementById('aiChatMicBtn');
    if (micBtn) micBtn.classList.remove('recording');
}

function stopVoiceIfRecording() {
    if (isVoiceRecording && voiceRecognition) {
        userStoppedVoice = true;
        try { voiceRecognition.stop(); } catch (e) { }
    }
    voiceFinalTranscript = '';
    stopVoiceRecordingUI();
}

function toggleVoiceInput() {
    if (!voiceRecognition) {
        initVoiceRecognition();
        if (!voiceRecognition) return;
    }

    if (isVoiceRecording) {
        userStoppedVoice = true;
        voiceRecognition.stop();
    } else {
        const input = document.getElementById('aiChatInput');
        if (input) input.value = '';
        voiceFinalTranscript = '';
        userStoppedVoice = false;
        try {
            voiceRecognition.start();
        } catch (e) {
            console.warn('音声認識の開始に失敗しました:', e);
        }
    }
}

// -------------------------------------------------------------
// DOMContentLoaded イベント
// -------------------------------------------------------------
document.addEventListener('DOMContentLoaded', () => {
    injectChatbotUI();
    initVoiceRecognition();
    initializeProactiveMessaging();
});
/* Cloud history + authenticated execution of conversational relay proposals. */
window.FukuokaChatCloud = (() => {
    'use strict';
    const names = {hinako:'ひなこプロデューサー',shieba:'しえばプロデューサー'};
    let owner = getCurrentUser(), pollBusy = false, backupBusy = false;
    let backupTimer, ackTimer, observer, historyCursor = 0, relayCursor = 0;
    let statusText = '', dirty = false;
    let deliveryBusy = false, identityEpoch = 0;
    const reading = new Set(), delivering = new Set(), sending = new Set();
    const q = id => document.getElementById(id);
    const config = () => window.FUKUOKA_SITE_CONFIG || {};
    const other = () => owner === 'hinako' ? 'shieba' : 'hinako';
    const timestamp = () => new Date().toISOString();
    function credentials() {
        const cfg=config();
        if (window.FukuokaSync && !window.FukuokaSync.ready) return null;
        if (cfg.chatCloud?.enabled === false || !cfg.gasSync?.enabled || !cfg.gasSync.endpoint || !names[owner]) return null;
        const token=localStorage.getItem('fukuokaSyncToken:'+owner);
        if (!token) return null;
        return {user:owner,token,endpoint:cfg.gasSync.endpoint};
    }
    const cursorKey = kind => 'chat_cloud_cursor:'+kind+':'+owner+':'+String(config().gasSync?.endpoint || '');
    function allEntries() {
        return CONTACT_ORDER.flatMap(character => getHistory(character).map(entry=>({character,entry})));
    }
    function persist() {
        if (!saveAllHistories(conversationHistories)) throw new Error('端末の保存容量が不足しています。保存できるまで送信・既読を保留します');
    }
    function setStatus(text) {
        statusText=text;
        if (q('chatCloudStatus')) q('chatCloudStatus').textContent=text;
    }
    function note(text) { setStatus(text); }
    function connectionLabel() {
        if (config().chatCloud?.enabled===false) return '共有機能は無効になっています';
        if (!config().gasSync?.enabled || !config().gasSync?.endpoint) return '共有の設定がまだです';
        if (!credentials()) return '専用の招待リンクを開いてください';
        return '会話は本人用に保存されます';
    }
    async function request(action, payload={}, method='POST', auth=credentials()) {
        if (!auth) throw new Error(connectionLabel());
        if (!navigator.onLine) throw new Error('オフラインです。接続後に再試行してください');
        const controller = new AbortController();
        const timeout=setTimeout(()=>controller.abort(),25000);
        try {
            let url=auth.endpoint;
            const options={method,redirect:'follow',signal:controller.signal};
            if (method==='GET') {
                const u=new URL(url);
                Object.entries({action,user:auth.user,token:auth.token,...payload,_:Date.now()}).forEach(([k,v])=>u.searchParams.set(k,String(v)));
                url=u.href; options.cache='no-store';
            } else {
                options.headers={'Content-Type':'text/plain;charset=utf-8'};
                options.body=JSON.stringify({...payload,action,user:auth.user,token:auth.token});
            }
            const response=await fetch(url,options);
            if (!response.ok) throw new Error('通信に失敗しました（HTTP '+response.status+'）');
            const data=await response.json();
            if (!data.ok) {
                const e=String(data.error||'');
                if (/unauthorized|invalid invite|not initialized/.test(e)) throw new Error('登録または保存先の設定を確認してください');
                if (/rate limit/.test(e)) throw new Error('通信が混み合っています。少し待って再試行してください');
                throw new Error('保存先で処理できませんでした。設定と文字数を確認してください');
            }
            return data;
        } catch (e) {
            if (e.name==='AbortError') throw new Error('応答を確認できませんでした。同じ伝言の「再試行」で確認できます');
            throw e;
        } finally { clearTimeout(timeout); }
    }
    function sameOwner(auth) { return owner === auth.user && getCurrentUser() === auth.user; }
    function refreshVisible(added=[]) {
        if (q('phoneChatDetail')?.classList.contains('active') && !aiRequestBusy) {
            const box=q('aiChatMessages');
            const atBottom=!box || box.scrollHeight-box.clientHeight-box.scrollTop<70;
            // Do not reset pagination or position while reading older messages.
            if (atBottom) renderCharacterChat(getCurrentCharacter());
            else {
                added.filter(x=>x.character===getCurrentCharacter()).forEach(({entry})=>{
                    box.appendChild(createMessageRow(entry.parts[0].text,entry.role==='user'?'user':'bot',false,entry));
                    loadedCounts[getCurrentCharacter()]=(loadedCounts[getCurrentCharacter()]||0)+1;
                });
                box.querySelectorAll('[data-relay-id]').forEach(row=>{
                    const found=allEntries().find(x=>x.entry.id===row.dataset.relayId);
                    if (found) updateRowStatus(row,found.entry);
                });
            }
        }
        renderContactList(); renderHomeCastStrip(); updateTalkAppBadge(); observeRead();
    }
    function initializeIds() {
        let changed=false;
        CONTACT_ORDER.forEach(character=>getHistory(character).forEach((entry,i)=>{
            if (!entry.id) {
                entry.id=crypto.randomUUID();
                if(!entry.createdAt) entry.timestampEstimated=true;
                entry.createdAt=entry.createdAt || new Date(Date.now()-getHistory(character).length+i).toISOString();
                changed=true;
            }
        }));
        if (changed) persist();
    }
    function queueBackup() {
        dirty=true; clearTimeout(backupTimer);
        backupTimer=setTimeout(backup,1200);
    }
    async function backup() {
        const auth=credentials();
        if (!auth || backupBusy || config().chatCloud?.autoBackup===false) return;
        backupBusy=true;
        let retryDelay=2500;
        try {
            initializeIds();
            const batch=allEntries().filter(x=>x.entry.kind!=='relay' && x.entry.cloudSaved!==config().gasSync?.endpoint).slice(0,8);
            if (!batch.length) { dirty=false; return; }
            setStatus('会話を保存中…');
            const result=await request('historyAppend',{entries:batch.map(({character,entry})=>({
                id:entry.id,character,role:entry.role,text:entry.parts.map(p=>p.text).join('\n'),createdAt:entry.timestampEstimated?'1970-01-01T00:00:00.000Z':entry.createdAt
            }))},'POST',auth);
            if (!sameOwner(auth)) return;
            const saved=new Set(result.ids);
            allEntries().forEach(({entry})=>{ if (saved.has(entry.id)) entry.cloudSaved=auth.endpoint; });
            persist(); setStatus('会話を保存しました');
            dirty=allEntries().some(x=>x.entry.kind!=='relay' && x.entry.cloudSaved!==config().gasSync?.endpoint);
        } catch(e) { dirty=true;retryDelay=60000;setStatus('会話は端末に残っています：'+e.message); }
        finally {
            backupBusy=false;
            if (dirty && sameOwner(auth)) { clearTimeout(backupTimer); backupTimer=setTimeout(backup,retryDelay); }
        }
    }
    async function pullHistory(auth) {
        const result=await request('historyList',{after:historyCursor},'GET',auth);
        if (!sameOwner(auth)) return;
        const known=new Set(allEntries().map(x=>x.entry.id));
        let changed=false;
        result.entries.forEach(entry=>{
            if (entry.user!==owner || !CONTACT_ORDER.includes(entry.character) || known.has(entry.id)) return;
            getHistory(entry.character).push({id:entry.id,createdAt:entry.createdAt,role:entry.role,parts:[{text:entry.text}],cloudSaved:auth.endpoint,read:entry.role==='user'});
            known.add(entry.id); changed=true;
        });
        if (changed) {
            CONTACT_ORDER.forEach(c=>getHistory(c).sort((a,b)=>String(a.createdAt||'').localeCompare(String(b.createdAt||''))));
            persist(); refreshVisible();
        }
        historyCursor=result.next;
        localStorage.setItem(cursorKey('history'),String(historyCursor));
        return result.hasMore;
    }
    const introductions={
        saki:n=>n+'から伝言よ！', temari:n=>'……'+n+'から伝言。ちゃんと確認して。',
        kotone:n=>n+'から伝言を預かりました♪', hiro:n=>'……'+n+'から、伝言。',
        tsubame:n=>'ふん……'+n+'から伝言を預かっている。', asari:n=>n+'から伝言が届いています。'
    };
    // Only the framing is generated. Sender and message are inserted verbatim.
    function deliverySource(entry) {
        const r=entry.relay;
        return JSON.stringify([entry.id,r.from,r.to,r.character,r.text,r.createdAt]);
    }
    function validDeliveryTemplate(value, mode='delivery') {
        if(typeof value!=='string' || value.length>500 || hasInternalChatOutput(value)) return false;
        const person=mode==='receipt'?'recipient':'sender';
        if(value.split('{{'+person+'}}').length!==2 || (value.match(/\{\{message\}\}/g)||[]).length!==1) return false;
        const surrounding=value.replace('{{'+person+'}}','').replace('{{message}}','');
        return !/[{}<>\u0000-\u0008\u000B\u000C\u000E-\u001F0-9０-９]/.test(surrounding)
            && !/ひなこ|しえば|hinako|shieba|送信済み|受信待ち|受信済み|既読|\{\{(?:sender|recipient)\}\}(?:プロデューサー|さん|様|さま)/i.test(value);
    }
    function generatedRelayText(entry, mode) {
        const r=entry.relay, voice=entry[mode==='receipt'?'receiptVoice':'deliveryVoice'];
        if(voice?.version===2 && voice.source===deliverySource(entry) && validDeliveryTemplate(voice.template,mode)) {
            // One pass: placeholders or dollar signs inside the original body are literal text.
            return voice.template.replace(/\{\{(sender|recipient|message)\}\}/g,(_,key)=>key==='sender'?names[r.from]:key==='recipient'?names[r.to]:r.text);
        }
        return null;
    }
    function incomingText(entry) {
        const r=entry.relay;
        return generatedRelayText(entry,'delivery') || introductions[r.character](names[r.from])+' 「'+r.text+'」';
    }
    function sentText(entry) {
        const r=entry.relay;
        const state=['failed','pending'].includes(r.localState)?'failed':r.localState==='sending'?'sending':'sent';
        return (state==='sent' && generatedRelayText(entry,'receipt')) || outgoingText(r.character,r,state);
    }
    function refreshDeliveryRow(entry) {
        // Update the existing text node in place, keeping scroll, timestamps and read state.
        const rows=q('aiChatMessages')?.querySelectorAll('[data-relay-id]') || [];
        rows.forEach(row=>{
            if(row.dataset.relayId!==entry.id) return;
            const bubble=row.querySelector('.ai-chat-msg');
            if(!bubble) return;
            Array.from(bubble.childNodes).filter(n=>n.nodeType===3).forEach(n=>n.remove());
            const text=document.createTextNode(entry.parts[0].text);
            const time=bubble.querySelector('.relay-time');
            bubble.insertBefore(text,time || null);
        });
        renderContactList();renderHomeCastStrip();updateTalkAppBadge();
    }
    async function narrateRelays() {
        if(deliveryBusy || !credentials() || !navigator.onLine || document.visibilityState!=='visible') return;
        deliveryBusy=true;
        const recipient=owner, epoch=identityEpoch;
        try {
            while(recipient===owner && epoch===identityEpoch && navigator.onLine && document.visibilityState==='visible') {
                // Respond to a just-saved request before processing an unread backlog.
                const candidates=allEntries().map(x=>x.entry).sort((a,b)=>Number(!!b.receiptVoiceWanted)-Number(!!a.receiptVoiceWanted));
                const entry=candidates.find(e=>{
                    if(e.kind!=='relay') return false;
                    const incoming=e.relay.to===recipient;
                    if(incoming ? !!e.relay.readAt : !(e.relay.from===recipient && e.receiptVoiceWanted && e.relay.localState==='sent' && e.relay.revision)) return false;
                    const voice=e[incoming?'deliveryVoice':'receiptVoice'];
                    return !(voice?.version===2 && voice.source===deliverySource(e));
                });
                if(!entry) break;
                const source=deliverySource(entry), r=entry.relay, mode=r.to===recipient?'delivery':'receipt';
                const voiceKey=mode==='receipt'?'receiptVoice':'deliveryVoice';
                // Persist the attempt first; polling/reloading must not repeatedly spend API calls.
                entry[voiceKey]={version:2,source,template:null};
                persist();
                const controller=new AbortController(), timeout=setTimeout(()=>controller.abort(),25000);
                try {
                    const response=await fetch(GAS_WEB_APP_URL,{
                        method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},signal:controller.signal,
                        body:JSON.stringify({action:'renderRelay',mode,producer:recipient,message:{id:entry.id,from:r.from,to:r.to,character:r.character,text:r.text,createdAt:r.createdAt}})
                    });
                    if(!response.ok) continue;
                    const result=(await response.json()).relayDelivery;
                    if(recipient!==owner || getCurrentUser()!==recipient || epoch!==identityEpoch) return;
                    if(result?.version!==2 || result.mode!==mode || result.id!==entry.id || result.character!==r.character || !validDeliveryTemplate(result.template,mode)) continue;
                    const current=allEntries().find(x=>x.entry.id===entry.id)?.entry;
                    if(!current || deliverySource(current)!==source) continue;
                    current[voiceKey]={version:2,source,template:result.template.replace(/\s*\n+\s*/g,' ')};
                    current.parts=[{text:mode==='receipt'?sentText(current):incomingText(current)}];
                    persist();refreshDeliveryRow(current);
                } catch (_) {
                    // The received original is already saved and visible. AI failure never blocks delivery.
                } finally {clearTimeout(timeout)}
            }
        } catch(e) {setStatus(e.message)}
        finally {deliveryBusy=false;}
    }
    function normalizeReceivedRelays() {
        const next=Object.fromEntries(CONTACT_ORDER.map(c=>[c,[]]));
        const selected=new Map();
        let changed=false;
        CONTACT_ORDER.forEach(character=>getHistory(character).forEach(entry=>{
            const relay=entry.relay;
            if(entry.kind==='relay' && relay?.from===owner && entry.naturalRelay) {
                const text=sentText(entry);
                if(entry.parts?.length!==1 || entry.parts[0]?.text!==text) {entry.parts=[{text}];changed=true;}
            }
            if(entry.kind==='relay' && relay?.to===owner && entry.deliveryVoice?.version===1) {
                // Keep old AI wording while upgrading names, including asari's former "さん".
                const voice=entry.deliveryVoice;
                voice.template=typeof voice.template==='string'?voice.template.replace(/\{\{sender\}\}(?:プロデューサー(?:さん)?|さん|様|さま)/g,'{{sender}}'):null;
                voice.version=2;changed=true;
            }
            if(entry.kind!=='relay' || !relay || relay.to!==owner || !CONTACT_ORDER.includes(relay.character)) {
                next[character].push(entry);return;
            }
            const previous=selected.get(entry.id);
            if(previous) {
                changed=true;
                const newer=Number(relay.revision||0)>Number(previous.relay.revision||0);
                const sameRevision=Number(relay.revision||0)===Number(previous.relay.revision||0);
                if(newer || (sameRevision && relay.readAt && !previous.relay.readAt)) selected.set(entry.id,entry);
            } else selected.set(entry.id,entry);
            if(character!==relay.character)changed=true;
        }));
        selected.forEach(entry=>{
            const relay=entry.relay;
            const text=incomingText(entry);
            if(entry.role!=='model' || entry.parts?.length!==1 || entry.parts[0]?.text!==text || entry.naturalRelay)changed=true;
            // Only presentation moves. Message IDs, dates, deliveredAt and readAt remain intact.
            entry.role='model';entry.naturalRelay=false;entry.parts=[{text}];
            next[relay.character].push(entry);
        });
        if(changed) CONTACT_ORDER.forEach(c=>{
            conversationHistories[c]=next[c].sort((a,b)=>String(a.createdAt||'').localeCompare(String(b.createdAt||'')));
        });
        return changed;
    }
    function ingest(messages) {
        if (!messages.length) return;
        const fresh=[],added=[];
        messages.forEach(message=>{
            if ((message.from!==owner && message.to!==owner) || !CONTACT_ORDER.includes(message.character)) return;
            const found=allEntries().find(x=>x.entry.id===message.id);
            if (found) {
                if (Number(found.entry.relay?.revision||0)>Number(message.revision)) return;
                if(message.from===owner && found.entry.naturalRelay && ['pending','sending','failed'].includes(found.entry.relay?.localState)) found.entry.receiptVoiceWanted=true;
                found.entry.relay={...message,localState:'sent'};
                found.entry.createdAt=message.createdAt;
                if (found.entry.naturalRelay) found.entry.parts=[{text:sentText(found.entry)}];
            } else {
                const incoming=message.to===owner;
                const character=message.character;
                if (!CONTACT_ORDER.includes(character)) return;
                const naturalRelay=!incoming && message.id.startsWith('relay_');
                const text=incoming ? introductions[character](names[message.from])+' 「'+message.text+'」' : naturalRelay ? outgoingText(character,message,'sent') : message.text;
                const entry={id:message.id,createdAt:message.createdAt,kind:'relay',naturalRelay,role:incoming||naturalRelay?'model':'user',parts:[{text}],relay:{...message,localState:'sent'}};
                getHistory(character).push(entry);added.push({character,entry});
                if (incoming && !message.readAt) fresh.push({character,text});
            }
            if (message.to===owner && !message.deliveredAt) delivering.add(message.id);
        });
        const migrated=normalizeReceivedRelays();
        CONTACT_ORDER.forEach(c=>getHistory(c).sort((a,b)=>String(a.createdAt||'').localeCompare(String(b.createdAt||''))));
        persist();
        if(migrated && q('phoneChatDetail')?.classList.contains('active') && !aiRequestBusy) renderCharacterChat(getCurrentCharacter());
        if (fresh.length) showNotificationBanner(fresh[0].character,fresh.length>1 ? '新しい伝言が'+fresh.length+'件あります' : fresh[0].text);
        refreshVisible(added);
        void narrateRelays();
    }
    async function poll() {
        const auth=credentials();
        if (!auth || pollBusy || document.visibilityState!=='visible') return;
        pollBusy=true;
        try {
            // Bounded pages per pass; remaining pages continue on the next tick.
            for (let page=0; page<3; page++) {
                const result=await request('relayPoll',{after:relayCursor},'GET',auth);
                if (!sameOwner(auth)) return;
                ingest(result.messages);
                relayCursor=result.next;
                localStorage.setItem(cursorKey('relay'),String(relayCursor));
                if (!result.hasMore) break;
            }
            await flushAcks(auth);
            if (!sameOwner(auth)) return;
            await pullHistory(auth);
            if (dirty) queueBackup();
        } catch(e) { setStatus(e.message); }
        finally { pollBusy=false;void narrateRelays(); }
    }
    function readVisible() {
        return document.visibilityState==='visible' && q('phoneOverlay')?.classList.contains('open') && q('phoneChatDetail')?.classList.contains('active');
    }
    function observeRead() {
        if (!q('aiChatMessages')) return;
        if (observer) observer.disconnect();
        if (!readVisible()) return;
        const nodes=q('aiChatMessages').querySelectorAll('[data-relay-incoming="true"]');
        const seen=node=>{
            if (!readVisible()) return;
            const entry=allEntries().find(x=>x.entry.id===node.dataset.relayId)?.entry;
            if (entry?.relay && !entry.relay.readAt) { reading.add(entry.id); clearTimeout(ackTimer); ackTimer=setTimeout(()=>flushAcks(),300); }
        };
        if ('IntersectionObserver' in window) {
            observer=new IntersectionObserver(items=>items.forEach(item=>{if(item.isIntersecting) seen(item.target)}),{root:q('aiChatMessages'),threshold:0.1});
            nodes.forEach(node=>observer.observe(node));
        } else {
            const box=q('aiChatMessages').getBoundingClientRect();
            nodes.forEach(node=>{const r=node.getBoundingClientRect();if(r.bottom>box.top && r.top<box.bottom) seen(node)});
        }
    }
    let ackBusy=false;
    async function flushAcks(auth=credentials()) {
        if (!auth || ackBusy) return;
        ackBusy=true;
        try {
            for (const [kind,set] of [['read',reading],['delivered',delivering]]) {
                const ids=Array.from(set).slice(0,100);
                if (!ids.length) continue;
                // Durable local copy precedes acknowledgement, including after a failed quota write.
                persist();
                const result=await request('relayAck',{kind,ids},'POST',auth);
                if (!sameOwner(auth)) return;
                ingest(result.messages);
                ids.forEach(id=>{set.delete(id);if(kind==='read') delivering.delete(id)});
            }
        } catch(e) { setStatus('受信状態の更新待ち：'+e.message); }
        finally { ackBusy=false; }
    }
    function statusFor(entry) {
        const r=entry.relay;
        if (r.to===owner) return names[r.from]+'からの伝言';
        if (r.readAt) return names[r.to]+'が既読';
        if (r.deliveredAt) return names[r.to]+'の端末に受信済み';
        if (r.localState==='sending') return '送信中…';
        if (r.localState==='failed' || r.localState==='pending') return '送信を確認できません・再試行できます';
        return '送信済み・相手の受信待ち';
    }
    function updateRowStatus(row,entry) {
        row.querySelector('.relay-meta')?.remove();
        const retry=row.querySelector('.relay-retry');
        if (retry) retry.hidden=!['failed','pending'].includes(entry.relay.localState);
    }
    function decorateRow(row,entry) {
        const incoming=entry.relay.to===owner;
        row.dataset.relayId=entry.id; row.dataset.relayIncoming=String(incoming); row.classList.add('relay-row');
        row.querySelector('.ai-chat-read-mark')?.remove();
        const bubble=row.querySelector('.ai-chat-msg');
        row.querySelector('.relay-meta')?.remove();
        const time=document.createElement('time');time.className='relay-time';time.dateTime=entry.createdAt;
        time.textContent=new Date(entry.createdAt).toLocaleString('ja-JP',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'});bubble.append(time);
        if (!incoming) {
            const retry=document.createElement('button');retry.type='button';retry.className='relay-retry';retry.textContent='再試行';
            retry.hidden=!['failed','pending'].includes(entry.relay.localState);retry.onclick=()=>sendEntry(entry);bubble.append(retry);
        }
    }
    function outgoingText(character, relay, state) {
        const recipient=names[relay.to] || '相手';
        const replies={
            saki:{sent:recipient+'への伝言、預かったわ！',sending:'ちょっと待って。今、伝言を預けているわ。',failed:'伝言を保存できたか確認できなかったわ。もう一度試してみて。'},
            temari:{sent:'……'+recipient+'への伝言、預かった。',sending:'……ちょっと待って。今、伝言を預けてる。',failed:'……保存できたか確認できなかった。もう一度試して。'},
            kotone:{sent:recipient+'への伝言、預かりました♪',sending:'ちょっと待ってくださいね。今、伝言を預けてます！',failed:'あれ、伝言を保存できたか確認できませんでした。もう一度試してもらえます？'},
            hiro:{sent:'……'+recipient+'への伝言、預かった、よ。',sending:'……今、伝言を預けてる。少し待って、ね。',failed:'……保存できたか確認できなかった。もう一度、試してみて。'},
            tsubame:{sent:'ふん……'+recipient+'への伝言、預かったぞ。',sending:'少し待て。今、伝言を預けているところだ。',failed:'む……伝言を保存できたか確認できなかった。もう一度試してくれ。'},
            asari:{sent:recipient+'への伝言を預かりました。',sending:'今、伝言を預けています。少し待ってくださいね。',failed:'伝言を保存できたか確認できませんでした。もう一度試してみてください。'}
        };
        return (replies[character] || replies.asari)[state]+' 「'+relay.text+'」';
    }
    function historyForModel(character) {
        let budget=140000;
        return getHistory(character).slice(-60).map(entry=> {
            const createdAt=entry.timestampEstimated?'':entry.kind==='relay'?(entry.relay.createdAt || entry.createdAt):entry.createdAt;
            if (entry.kind==='relay') return {role:'model',createdAt,parts:[{text:'【アプリの伝言記録・参照用】'+JSON.stringify({from:entry.relay.from,to:entry.relay.to,text:entry.relay.text,status:statusFor(entry)})}]};
            return {role:entry.role,createdAt,parts:entry.parts.map(p=>({text:p.text}))};
        }).reverse().filter(e=>{budget-=e.parts.reduce((n,p)=>n+String(p.text).length,0);return budget>=0}).reverse();
    }
    function pendingRelay(character) {
        const entries=getHistory(character);
        for (let i=entries.length-2;i>=0;i--) {
            if (entries[i].kind==='relay') return false;
            if (entries[i].role==='model') return entries[i].relayPending===true;
        }
        return false;
    }
    async function acceptRelay(proposal, context) {
        if (context.owner!==owner || context.owner!==getCurrentUser()) return {ok:false};
        if (!credentials()) throw new Error(connectionLabel());
        if (proposal.to!==other() || typeof proposal.text!=='string' || !proposal.text.trim() || proposal.text.length>4000 || !CONTACT_ORDER.includes(context.character) || !/^[A-Za-z0-9_-]{16,80}$/.test(context.requestId || '')) throw new Error('invalid relay proposal');
        const id='relay_'+context.requestId;
        const existing=allEntries().find(x=>x.entry.id===id)?.entry;
        if(existing) return existing.relay.revision ? {ok:true} : sendEntry(existing);
        const relay={from:owner,to:proposal.to,character:context.character,text:proposal.text,localState:'pending'};
        const entry={id,createdAt:timestamp(),kind:'relay',naturalRelay:true,role:'model',parts:[{text:outgoingText(context.character,relay,'sending')}],relay};
        const history=getHistory(context.character);history.push(entry);
        try {persist()} catch(e) {history.pop();throw e;}
        // The action always remains attached to the originating idol, even after a UI switch.
        if(context.character===getCurrentCharacter()) renderCharacterChat(context.character);
        else incrementUnread(context.character);
        return sendEntry(entry);
    }
    async function sendEntry(entry) {
        const auth=credentials();
        if (!auth) {note(connectionLabel());return {ok:false};}
        if (sending.has(entry.id) || entry.relay.from!==owner) return;
        sending.add(entry.id);entry.relay.localState='sending';
        if(entry.naturalRelay) entry.parts=[{text:outgoingText(entry.relay.character,entry.relay,'sending')}];
        refreshVisible();
        try {
            const result=await request('relaySend',{id:entry.id,to:entry.relay.to,character:entry.relay.character,text:entry.relay.text},'POST',auth);
            if (!sameOwner(auth)) return;
            ingest([result.message]);return {ok:true};
        } catch(e) {
            if (!sameOwner(auth)) return;
            entry.relay.localState='failed';
            if(entry.naturalRelay) entry.parts=[{text:outgoingText(entry.relay.character,entry.relay,'failed')}];
            try {persist()} catch(_) {}
            refreshVisible();note(e.message);return {ok:false};
        } finally {sending.delete(entry.id)}
    }
    function onChatOpen() { observeRead(); }
    function initUI() {
        // Remove any legacy toolbar embedded in HTML; new runtime has no relay mode.
        q('chatRelayToolbar')?.remove();
        q('aiChatMessages')?.addEventListener('scroll',observeRead,{passive:true});
        const send=document.querySelector('.ai-chat-send');
        send?.setAttribute('aria-label','アイドルに送る');
    }
    function resetIdentity() {
        identityEpoch++;
        const next=getCurrentUser();
        if (owner!==next) {
            owner=next;conversationHistories=loadAllHistories();unreadCounts={};loadedCounts={};
            reading.clear();delivering.clear();if(q('aiChatInput'))q('aiChatInput').value='';
            renderCharacterChat(getCurrentCharacter());
        }
        try {
            if(normalizeReceivedRelays()) {persist();renderCharacterChat(getCurrentCharacter());}
        } catch(e) {setStatus(e.message);}
        historyCursor=Number(localStorage.getItem(cursorKey('history'))||0);
        relayCursor=Number(localStorage.getItem(cursorKey('relay'))||0);
        // If local history was cleared, request the archive from the beginning.
        if (!allEntries().length) historyCursor=relayCursor=0;
        allEntries().forEach(({entry})=>{
            if(entry.kind==='relay' && entry.relay.localState==='sending') entry.relay.localState='pending';
            if(entry.kind==='relay' && entry.relay.to===owner && !entry.relay.deliveredAt) delivering.add(entry.id);
        });
        setStatus(connectionLabel());queueBackup();poll();
    }
    document.addEventListener('DOMContentLoaded',()=>{
        initUI();resetIdentity();
        setInterval(()=>{poll();if(dirty) queueBackup()},Math.max(15,Number(config().chatCloud?.pollSeconds)||15)*1000);
    });
    document.addEventListener('fukuoka:identity-ready',resetIdentity);
    document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'){observeRead();poll();queueBackup()}});
    window.addEventListener('online',()=>{poll();queueBackup()});
    window.addEventListener('storage',e=>{
        if (e.key==='fukuokaActiveUser') resetIdentity();
        if (e.key===getStorageKey()) {
            conversationHistories=loadAllHistories();
            try {if(normalizeReceivedRelays())persist();} catch(err) {setStatus(err.message);}
            refreshVisible();
        }
        if (e.key?.startsWith('fukuokaSyncToken:')) {setStatus(connectionLabel());poll();queueBackup();}
    });
    return {queueBackup,poll,acceptRelay,historyForModel,pendingRelay,canRelay:()=>!!credentials(),decorateRow,onChatOpen,observeRead,refresh:refreshVisible,chatBusy:()=>aiRequestBusy};
})();
