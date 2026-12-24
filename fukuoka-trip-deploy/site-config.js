/* BUILD: site-config-v6-cloud-relay-20260902 */
window.FUKUOKA_SITE_CONFIG = Object.freeze({
  build: '2026.09.02-v6-cloud-relay',
  trip: { start:'2026-09-05', live:'2026-09-06', end:'2026-09-07' },
  users: { hinako:'ひなこ', shieba:'しえば' },
  storageSchema: 5,
  freezeFrom: '2026-09-04',
  postTripFrom: '2026-09-08',
  // 同期用GASの /exec URLを設定し enabled:true にしてください（AI用URLとは別）。
  chatCloud: { enabled:true, pollSeconds:15, autoBackup:true },
  gasSync: { enabled:true, endpoint:'https://script.google.com/macros/s/AKfycbyaRsglhbzUyDZfjkxPm9nNbYJ9qBViA1NQqGm7n4ByMtv2WSWSSugPjKXZhYc1xIYw/exec', autoSync:true, intervalMinutes:5 },
  settingsDefaults: {
    navBadges: true,
    restoreScroll: true,
    tripAssist: true,
    offline: true,
    history: true,
    loadFallbacks: true,
    reduceMotion: false,
    freezeProtection: true,
    postTripMode: true,
    errorLogging: true
  },
  changelog: [
    {date:'2026-08-14', version:'v5.1', text:'招待リンクを開くだけで利用者判定と同期登録が完了する方式へ変更。しえば側のログイン・入力・設定は不要'},
    {date:'2026-08-14', version:'v5', text:'GAS端末間同期を追加。旅行状態のみ同期し、Chatbot会話・履歴・診断ログは端末内に保持'},
    {date:'2026-08-14', version:'v4', text:'自動E2E・スクリーンショット回帰・データ移行・エラーログ・同期競合基盤・凍結モード・旅行終了後モードを追加'},
    {date:'2026-08-14', version:'v3', text:'設定・バックアップ/復元・安全リセット・自己診断・デバッグ・PWAを追加'},
    {date:'2026-08-14', version:'v2', text:'当日モード・余裕時間・現在地導線・Undo・履歴・オフライン基盤を追加'},
    {date:'2026-08-14', version:'v1', text:'状態復元・通知点・ページ内検索・地図連動・チャット直リンクを追加'}
  ]
});
