/* BUILD: site-sync-v2.2-shared-settings-20260902 */
(()=>{
'use strict';
const rootCfg=window.FUKUOKA_SITE_CONFIG||{};
const cfg=rootCfg.gasSync||{};
const USERS=new Set(['hinako','shieba']);
const q=(s,r=document)=>r.querySelector(s);
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem(k)||'')||d}catch{return d}};
const now=()=>new Date().toISOString();
let syncing=false, debounceTimer=null, applyingRemote=false, identityBusy=false, checkingChat=false, autoSyncStarted=false;
let lastChatCheck=null;

function endpoint(){return String(cfg.endpoint||'').trim()}
function enabled(){return cfg.enabled===true&&/^https:\/\//.test(endpoint())}
function currentUser(){
  const params=new URLSearchParams(location.search);
  const requested=params.get('user');
  const stored=localStorage.getItem('fukuokaActiveUser');
  return USERS.has(requested)?requested:(USERS.has(stored)?stored:'hinako');
}
function tokenKey(user=currentUser()){return `fukuokaSyncToken:${user}`}
function metaKey(user=currentUser()){return `fukuokaSyncMeta:${user}`}
function statusKey(user=currentUser()){return `fukuokaSyncStatus:${user}`}
function token(user=currentUser()){return localStorage.getItem(tokenKey(user))||''}
function status(user=currentUser()){
  return read(statusKey(user),{state:enabled()?'idle':'disabled',lastSync:null,message:enabled()?'未同期':'GAS未設定'});
}
function setStatus(next,user=currentUser()){
  localStorage.setItem(statusKey(user),JSON.stringify({...status(user),...next,updatedAt:now()}));
  document.dispatchEvent(new CustomEvent('fukuoka:sync-status',{detail:status(user)}));
}

async function fetchJson(url){
  const controller=new AbortController();
  const timeout=setTimeout(()=>controller.abort(),20000);
  try{
    const r=await fetch(url,{method:'GET',cache:'no-store',redirect:'follow',signal:controller.signal});
    if(!r.ok)throw new Error(`GET ${r.status}`);
    return await r.json();
  }finally{clearTimeout(timeout)}
}
function discardInvalidPendingInvite(error){
  if(/invalid invite|invite required|不正/.test(error?.message||''))sessionStorage.removeItem('fukuokaPendingInvite');
}
async function resolveInvite(invite){
  if(!enabled()) throw new Error('GASのURLが未設定です');
  const u=new URL(endpoint());
  u.searchParams.set('action','resolve');
  u.searchParams.set('invite',invite);
  u.searchParams.set('_',Date.now());
  const j=await fetchJson(u.href);
  if(!j.ok||!USERS.has(j.user))throw new Error(j.error||'招待リンクを確認できません');
  return j;
}
async function captureInviteFromUrl(){
  const params=new URLSearchParams(location.search);
  const invite=new URLSearchParams(location.hash.slice(1)).get('invite')||params.get('invite');
  if(!invite)return {handled:false};
  if(invite.length<16){sessionStorage.removeItem('fukuokaPendingInvite');cleanInviteParam();setStatus({state:'error',message:'招待リンクが不正です'});return {handled:true,ok:false}}
  // Retain only a pending invite until registration succeeds. Existing tokens stay intact.
  sessionStorage.setItem('fukuokaPendingInvite',invite);
  if(!enabled()){
    cleanInviteParam();
    setStatus({state:'disabled',message:'招待リンクを受け取りました。GAS設定後に自動登録します'});
    return {handled:true,pending:true};
  }
  try{
    const j=await resolveInvite(invite);
    localStorage.setItem('fukuokaActiveUser',j.user);
    localStorage.setItem(tokenKey(j.user),invite);
    localStorage.setItem('fukuokaInviteRegisteredAt',now());
    sessionStorage.removeItem('fukuokaPendingInvite');
    cleanInviteParam(j.user);
    setStatus({state:'ok',message:'この端末を同期に登録しました'},j.user);
    return {handled:true,ok:true,user:j.user};
  }catch(e){
    discardInvalidPendingInvite(e);
    cleanInviteParam();
    setStatus({state:'error',message:e?.message||String(e)});
    return {handled:true,ok:false,error:e};
  }
}
function cleanInviteParam(forceUser){
  const u=new URL(location.href);
  u.searchParams.delete('invite');
  const hash=new URLSearchParams(u.hash.slice(1));
  if(hash.has('invite')){hash.delete('invite');u.hash=hash.toString()}
  if(forceUser)u.searchParams.set('user',forceUser);
  history.replaceState(null,'',u.href);
}
async function consumePendingInvite(){
  const invite=sessionStorage.getItem('fukuokaPendingInvite');
  if(!invite||!enabled())return;
  try{
    const j=await resolveInvite(invite);
    localStorage.setItem('fukuokaActiveUser',j.user);
    localStorage.setItem(tokenKey(j.user),invite);
    localStorage.setItem('fukuokaInviteRegisteredAt',now());
    sessionStorage.removeItem('fukuokaPendingInvite');
    setStatus({state:'ok',message:'この端末を同期に登録しました'},j.user);
    const u=new URL(location.href);u.searchParams.set('user',j.user);history.replaceState(null,'',u.href);
  }catch(e){discardInvalidPendingInvite(e);setStatus({state:'error',message:e?.message||String(e)})}
}

function isSyncableKey(k,user=currentUser()){
  if(!k)return false;
  const exact=new Set([
    `fukuokaPackingState:${user}`,
    `fukuokaPackingRisk:${user}`,
    `fukuokaRiskState:${user}`,
    `fukuokaRiskConfirmed:${user}`,
    `fukuokaSettings:${user}`,
    `fukuokaTourPlanState:${user}`
  ]);
  return exact.has(k)||k.startsWith(`fukuokaScheduleDone:${user}:`);
}
function syncKeys(user=currentUser()){const out=[];for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(isSyncableKey(k,user))out.push(k)}return out.sort()}
function deviceId(){let id=localStorage.getItem('fukuokaDeviceId');if(!id){id=`dev-${Date.now().toString(36)}-${Math.random().toString(36).slice(2,9)}`;localStorage.setItem('fukuokaDeviceId',id)}return id}
function meta(user=currentUser()){const m=read(metaKey(user),{schema:5,keys:{}});m.keys=m.keys||{};return m}
function setMeta(m,user=currentUser()){localStorage.setItem(metaKey(user),JSON.stringify(m))}
function ensureMeta(k,user=currentUser()){const m=meta(user);if(!m.keys[k]){m.keys[k]={updatedAt:now(),device:deviceId()};setMeta(m,user)}return m.keys[k]}
function snapshot(user=currentUser()){
  const m=meta(user),data={};
  for(const k of syncKeys(user)){
    const mm=m.keys[k]||ensureMeta(k,user);
    data[k]={value:localStorage.getItem(k),updatedAt:mm.updatedAt||now(),device:mm.device||deviceId()};
  }
  return {format:'fukuoka-sync-v2',schema:5,user,device:deviceId(),generatedAt:now(),data};
}
function mergeRemote(remote,user=currentUser()){
  if(!remote||remote.user!==user||!remote.data||typeof remote.data!=='object')return {changed:0,conflicts:[]};
  const m=meta(user),conflicts=[];let changed=0;
  const all=new Set([...syncKeys(user),...Object.keys(remote.data).filter(k=>isSyncableKey(k,user))]);
  applyingRemote=true;
  try{
    for(const k of all){
      const r=remote.data[k];if(!r)continue;
      const lv=localStorage.getItem(k),lm=m.keys[k];
      if(lv==null){localStorage.setItem(k,String(r.value??''));m.keys[k]={updatedAt:r.updatedAt||now(),device:r.device||'remote'};changed++;continue}
      if(String(lv)===String(r.value)){if(Date.parse(r.updatedAt||0)>Date.parse(lm?.updatedAt||0))m.keys[k]={updatedAt:r.updatedAt,device:r.device||'remote'};continue}
      const lt=Date.parse(lm?.updatedAt||0)||0,rt=Date.parse(r.updatedAt||0)||0;
      if(rt>lt){localStorage.setItem(k,String(r.value??''));m.keys[k]={updatedAt:r.updatedAt||now(),device:r.device||'remote'};changed++}
      else if(rt===lt){conflicts.push(k)}
    }
  }finally{applyingRemote=false;setMeta(m,user)}
  return {changed,conflicts};
}
async function requestPull(user=currentUser()){
  const u=new URL(endpoint());u.searchParams.set('action','pull');u.searchParams.set('user',user);u.searchParams.set('token',token(user));u.searchParams.set('_',Date.now());
  const r=await fetch(u.href,{method:'GET',cache:'no-store',redirect:'follow'});if(!r.ok)throw new Error(`GET ${r.status}`);const j=await r.json();if(!j.ok)throw new Error(j.error||'同期データを取得できません');return j.snapshot||{user,data:{}};
}
async function requestPush(snap,user=currentUser()){
  const r=await fetch(endpoint(),{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({action:'push',user,token:token(user),snapshot:snap}),redirect:'follow'});if(!r.ok)throw new Error(`POST ${r.status}`);const j=await r.json();if(!j.ok)throw new Error(j.error||'同期データを保存できません');return j;
}
async function syncNow({reload=true,silent=false}={}){
  const user=currentUser();
  if(syncing)return {ok:false,busy:true};
  if(!enabled()){setStatus({state:'disabled',message:'GASのURLが未設定です'},user);return {ok:false,disabled:true}}
  if(!token(user)){setStatus({state:'needs-token',message:'この端末は同期登録されていません'},user);return {ok:false,needsToken:true}}
  syncing=true;if(!silent)setStatus({state:'syncing',message:'同期しています…'},user);
  try{
    const remote=await requestPull(user);const merged=mergeRemote(remote,user);const pushed=await requestPush(snapshot(user),user);
    setStatus({state:'ok',lastSync:now(),message:merged.conflicts.length?`同期済み・競合 ${merged.conflicts.length}件`:'同期済み',conflicts:merged.conflicts},user);
    if(merged.changed&&reload)setTimeout(()=>location.reload(),180);
    return {ok:true,...merged,pushed};
  }catch(e){setStatus({state:'error',message:e?.message||String(e)},user);window.FukuokaUX?.recordError?.('sync',e?.message||String(e));return {ok:false,error:e}}
  finally{syncing=false}
}
function queueSync(){const user=currentUser();if(applyingRemote||!enabled()||!token(user)||cfg.autoSync===false)return;clearTimeout(debounceTimer);debounceTimer=setTimeout(()=>syncNow({reload:false,silent:true}),1200)}
function fmt(t){if(!t)return 'まだありません';try{return new Date(t).toLocaleString('ja-JP',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'})}catch{return t}}
function chatCheckError(error){
  const message=String(error?.message||'');
  if(/setupSync|not initialized|missing chat sheet/.test(message))return {code:'needs-setup',message:'保存先が未準備です。同期用GASでsetupSyncを実行してください。'};
  if(/unauthorized|invalid invite/.test(message))return {code:'invalid-token',message:'この端末の登録を確認できません。本人用の有効な招待URLを開いてください。'};
  if(/unknown action/.test(message))return {code:'old-api',message:'接続先が伝言APIに対応していません。同期用GASのデプロイを確認してください。'};
  if(/rate limit/.test(message))return {code:'rate-limit',message:'通信が混み合っています。少し待って再確認してください。'};
  return {code:'connection-error',message:'保存先に接続できませんでした。通信環境とGASの公開設定を確認してください。'};
}
async function checkChatConnection(){
  const user=currentUser(),credential=token(user);
  if(checkingChat)return {ok:false,code:'busy',message:'確認中です。'};
  let result;
  if(!enabled())result={ok:false,code:'disabled',message:'同期用GASのURLが未設定、または同期が無効です。'};
  else if(!credential)result={ok:false,code:'needs-token',message:'この端末は未登録です。本人用の招待URLを開いてください。'};
  else{
    checkingChat=true;
    try{
      // Read-only checks: no test message, acknowledgement, or history write is sent.
      for(const action of ['relayPoll','historyList']){
        const u=new URL(endpoint());
        Object.entries({action,user,token:credential,after:0,_:Date.now()}).forEach(([k,v])=>u.searchParams.set(k,String(v)));
        const data=await fetchJson(u.href);
        if(!data.ok)throw new Error(data.error||'invalid response');
        if(!Array.isArray(data[action==='relayPoll'?'messages':'entries']))throw new Error('invalid response');
      }
      result={ok:true,code:'connected',message:'伝言・会話の保存先を確認できました。'};
    }catch(error){result={ok:false,...chatCheckError(error)}}
    finally{checkingChat=false}
  }
  if(currentUser()!==user || token(user)!==credential)return {ok:false,code:'identity-changed',message:'利用者が変わりました。もう一度確認してください。'};
  lastChatCheck={...result,user};
  return result;
}
function openSync(){
  const ux=window.FukuokaUX;if(!ux?.openModal)return;const user=currentUser(),st=status(user),configured=enabled(),hasToken=!!token(user),manager=user==='hinako';
  ux.openModal('端末間同期','SYNC',`<div class="ux-info-card ${st.state==='error'?'warning':''}"><b>${configured?(hasToken?'この端末は登録済みです':'この端末はまだ同期登録されていません'):'GASの設定がまだです'}</b><p>${configured?(hasToken?`${user==='hinako'?'ひなこ':'しえば'}として登録されています。招待URLの再操作は通常不要です。旅行データを同期します。チャットの保存を有効にすると、会話は本人用の保存先へ送信されます。`:'あなたから共有された専用サイトリンクを開くだけで自動登録されます。'):'site-config.js にGAS WebアプリURLを設定すると有効になります。'}</p></div><div class="ux-sync-status"><span>状態</span><b>${st.message||'未同期'}</b><small>最終同期：${fmt(st.lastSync)}</small></div><div class="ux-settings-actions"><button type="button" data-sync-now ${(!configured||!hasToken)?'disabled':''}>今すぐ同期</button>${manager?`<button type="button" data-sync-remove ${!hasToken?'disabled':''} class="danger">この端末の同期を解除</button>`:''}</div><div class="ux-settings-actions"><button type="button" data-chat-check>チャット保存先を確認</button></div><p data-chat-check-status role="status" aria-live="polite"></p><p class="ux-system-note">同期対象：持ち物 / リスク / 予定の完了 / 観光プラン / 表示設定。<br>チャット履歴・伝言：専用APIで別管理。<br>同期しない：操作履歴 / 診断ログ / スクロール位置。</p>`);
  const root=q('#uxSystemModal');
  const checkResult=q('[data-chat-check-status]',root);
  if(checkResult)checkResult.textContent=lastChatCheck?.user===user?lastChatCheck.message:'伝言の保存先は、このボタンから確認できます。';
  q('[data-chat-check]',root)?.addEventListener('click',async event=>{
    const button=event.currentTarget;button.disabled=true;
    if(checkResult)checkResult.textContent='保存先を確認しています…';
    try{const result=await checkChatConnection();if(checkResult)checkResult.textContent=result.message}
    finally{button.disabled=false}
  });
  q('[data-sync-now]',root)?.addEventListener('click',async()=>{await syncNow({reload:false});openSync()});q('[data-sync-remove]',root)?.addEventListener('click',()=>{if(currentUser()!=='hinako')return;if(confirm('この端末の同期登録を解除しますか？クラウド側のデータは消えません。')){localStorage.removeItem(tokenKey(user));setStatus({state:'needs-token',message:'同期登録を解除しました'},user);openSync()}});
}
function injectSettingsButton(){
  const root=q('#uxSystemModal');if(!root)return;
  const apply=()=>{const kicker=q('#uxSystemKicker',root)?.textContent;if(kicker!=='SETTINGS')return;const actions=q('.ux-settings-actions',root);if(!actions||q('[data-ux-sync]',actions))return;const b=document.createElement('button');b.type='button';b.dataset.uxSync='';b.textContent='端末間同期';b.onclick=openSync;actions.insertBefore(b,actions.firstChild)};
  new MutationObserver(apply).observe(root,{subtree:true,childList:true});apply();
}
function installStorageWatcher(){addEventListener('storage',e=>{if(isSyncableKey(e.key))queueSync()});document.addEventListener('change',()=>queueSync(),true);document.addEventListener('click',e=>{if(e.target.closest('button,input,label'))queueSync()},true)}
function autoSync(){const user=currentUser();if(autoSyncStarted||!enabled()||!token(user)||cfg.autoSync===false)return;autoSyncStarted=true;syncNow({reload:true,silent:true});const mins=Math.max(1,Number(cfg.intervalMinutes||5));setInterval(()=>{if(document.visibilityState==='visible')syncNow({reload:false,silent:true})},mins*60000);document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')syncNow({reload:false,silent:true})})}

window.FukuokaSync={syncNow,snapshot,mergeRemote,openSync,isSyncableKey,status,resolveInvite,checkChatConnection,ready:false};
async function initializeIdentity(){
  if(identityBusy)return;
  identityBusy=true;
  try{
    const inviteResult=await captureInviteFromUrl();
    // A newly supplied URL takes precedence over any old pending invite.
    if(!inviteResult.handled)await consumePendingInvite();
  }catch(error){
    try{setStatus({state:'error',message:error?.message||String(error)})}catch(_){}
  }finally{
    identityBusy=false;
    window.FukuokaSync.ready=true;
    document.dispatchEvent(new CustomEvent('fukuoka:identity-ready'));
  }
}
async function start(){
  await initializeIdentity();
  setTimeout(()=>{injectSettingsButton();installStorageWatcher();autoSync()},350);
}
if(document.readyState==='loading')addEventListener('DOMContentLoaded',start,{once:true});
else start();
addEventListener('online',()=>{
  try{if(sessionStorage.getItem('fukuokaPendingInvite'))initializeIdentity().then(autoSync)}catch(_){}
});
})();
