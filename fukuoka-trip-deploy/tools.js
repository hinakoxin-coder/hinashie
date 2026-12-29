(()=>{"use strict";
const $=id=>document.getElementById(id),input=$("snsUrl"),actions=$("snsActions"),command=$("snsCommand"),copy=$("snsCommandButton"),source=$("snsOpen"),direct=$("snsDirect"),saveImage=$("snsSaveImage");
const configs={
 TikTok:{title:"TikTokの保存",hint:"TikTokの公開投稿URLまたは短縮共有リンク。Windows補助ツールで保存を試行できます。",placeholder:"https://www.tiktok.com/@…/video/…"},
 InstagramImage:{title:"Instagram画像の保存",hint:"画像投稿URLまたは許可された直接画像URL。投稿URLからの画像自動取得は未対応です。直接画像URLはWindows補助ツールで保存できます。",placeholder:"https://www.instagram.com/p/… または画像URL"},
 InstagramStory:{title:"Instagramストーリーの保存",hint:"公開中かつ保存が許可されたストーリーURL、または直接画像URL。認証が必要な投稿は取得できません。",placeholder:"https://www.instagram.com/stories/…"},
 InstagramLive:{title:"Instagramライブの保存",hint:"取得に許可のある公開ライブURL。対応は配信状態とyt-dlpに依存します。非公開・終了済み・ログインが必要なライブは取得できない場合があります。",placeholder:"https://www.instagram.com/…/live/"}
};
let kind="TikTok",device="mobile";
const bridgeAddress=$("bridgeAddress"),bridgeOpen=$("bridgeOpen");
try{bridgeAddress.value=localStorage.getItem("hatsuboshi.sns.lan.v1")||"";}catch{}
function privateHost(value){const parts=value.trim().split(".");if(parts.length!==4||parts.some(p=>!/^\d{1,3}$/.test(p)||Number(p)>255||String(Number(p))!==p))return null;const [a,b]=parts.map(Number);return a===10||a===172&&b>=16&&b<=31||a===192&&b===168?parts.join("."):null;}
function updateBridge(){const host=privateHost(bridgeAddress.value);$("mobileBridge").hidden=kind!=="TikTok"||device!=="mobile";$("bridgeCommand").textContent='py "$env:USERPROFILE\\Downloads\\Handbook-Mobile-Save.py" --bind '+(host||"192.168.1.100");bridgeOpen.hidden=true;bridgeOpen.removeAttribute("href");if(!host||kind!=="TikTok"||device!=="mobile"||actions.hidden)return;try{const u=new URL(input.value.trim());if(classify(u)==="engine"&&!u.pathname.includes("/photo/")){const target=new URL("http://"+host+":8765/");target.searchParams.set("url",u.href);bridgeOpen.href=target.href;bridgeOpen.hidden=false;}}catch{}}
$("bridgeAddressSave").onclick=()=>{const host=privateHost(bridgeAddress.value);if(!host){$("bridgeStatus").textContent="192.168.x.xなど自宅LANのIPv4を入力してください。";return;}try{localStorage.setItem("hatsuboshi.sns.lan.v1",host);$("bridgeStatus").textContent="このブラウザに接続先を保存しました。PC側が起動しているか確認してください。";}catch{$("bridgeStatus").textContent="接続先をこの画面に設定しました。";}updateBridge();};
$("bridgeCopy").onclick=async()=>{try{await navigator.clipboard.writeText($("bridgeCommand").textContent);$("bridgeStatus").textContent="起動コマンドをコピーしました。";}catch{$("bridgeStatus").textContent="コマンドを長押ししてコピーしてください。";}};
bridgeAddress.addEventListener("input",updateBridge);

const mobileHints={TikTok:"TikTokでダウンロードが許可されている投稿は、公式アプリの共有メニューから動画を保存できます。PCを起動している場合は下のPC経由保存も利用できます。",InstagramImage:"直接画像URLなら端末に保存できます。Instagramの投稿URLから画像を自動取得する機能はまだ対応していません。",InstagramStory:"自分のストーリーはInstagramのアーカイブや保存メニューから保存できます。他の投稿の自動取得には未対応です。",InstagramLive:"自分の配信はライブアーカイブ等の公式機能で確認してください。スマホでのライブURLからの自動録画・保存には未対応です。"};
function hideActions(){actions.hidden=true;$("snsMobileGuide").hidden=true;direct.hidden=true;saveImage.hidden=true;copy.hidden=true;command.hidden=true;$("snsCommandInfo").hidden=true;source.removeAttribute("href");direct.removeAttribute("href");command.textContent="";bridgeOpen.hidden=true;bridgeOpen.removeAttribute("href");}
function setKind(next){kind=next;$("snsTitle").textContent=configs[kind].title;$("snsHint").textContent=device==="mobile"?mobileHints[kind]:configs[kind].hint;input.placeholder=configs[kind].placeholder;input.value="";$("snsStatus").textContent="URLを入力してください。";hideActions();document.querySelectorAll("[data-kind]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.kind===kind)));updateBridge();}
function classify(u){
 const host=u.hostname.toLowerCase(),path=u.pathname;
 if(u.protocol!=="https:"||u.username||u.password||u.port)return null;
 const tik=["tiktok.com","www.tiktok.com","m.tiktok.com","vm.tiktok.com","vt.tiktok.com"].includes(host);
 const insta=["instagram.com","www.instagram.com","m.instagram.com"].includes(host);
 const cdn=host==="cdninstagram.com"||host.endsWith(".cdninstagram.com")||host==="fbcdn.net"||host.endsWith(".fbcdn.net");
 if(kind==="TikTok"&&tik&&(/\/@[^/]+\/(video|photo)\/\d+/.test(path)||/^\/t\/[\w-]+\/?$/.test(path)||(["vm.tiktok.com","vt.tiktok.com"].includes(host)&&/^\/[\w-]+\/?$/.test(path))))return "engine";
 if((kind==="InstagramImage"||kind==="InstagramStory")&&cdn&&/\.(jpg|jpeg|png|webp|avif)$/i.test(path))return "direct";
 if(kind==="InstagramImage"&&insta&&/^\/p\/[\w-]+\/?$/.test(path))return "official";
 if(kind==="InstagramStory"&&insta&&/^\/stories\/[^/]+\/\d+\/?$/.test(path))return "engine";
 if(kind==="InstagramLive"&&insta&&(/^\/[^/]+\/live\/?$/.test(path)||/^\/live\/[^/]+\/?$/.test(path)))return "engine";
 return null;
}
document.querySelectorAll("[data-kind]").forEach(b=>b.onclick=()=>setKind(b.dataset.kind));
document.querySelectorAll("[data-device]").forEach(b=>b.onclick=()=>{device=b.dataset.device;document.querySelectorAll("[data-device]").forEach(x=>{const on=x.dataset.device===device;x.classList.toggle("is-active",on);x.setAttribute("aria-pressed",String(on));});$("windowsTools").hidden=device!=="windows";$("snsHint").textContent=device==="mobile"?mobileHints[kind]:configs[kind].hint;hideActions();updateBridge();if(input.value.trim())$("snsForm").requestSubmit();});
$("snsPaste").addEventListener("click",async()=>{try{input.value=(await navigator.clipboard.readText()).trim();input.dispatchEvent(new Event("input"));if(input.value)$("snsForm").requestSubmit();}catch{$("snsStatus").textContent="入力欄を長押ししてURLを貼り付けてください。";input.focus();}});

input.addEventListener("input",()=>{hideActions();$("snsStatus").textContent="URLを確認してください。";});
$("snsForm").addEventListener("submit",e=>{e.preventDefault();hideActions();let u;try{u=new URL(input.value.trim());}catch{$("snsStatus").textContent="正しいURLを入力してください。";return;}const type=classify(u);
 if(!type){$("snsStatus").textContent="選択した種類に対応するURLではありません。";return;}
 actions.hidden=false;source.href=u.href;
 if(type==="official"){$("snsStatus").textContent="Instagram画像投稿のURLです。公式の保存手段を使うか、許可された画像の直接URLを入力してください。";$("snsMobileGuide").textContent=mobileHints[kind];$("snsMobileGuide").hidden=false;return;}
 if(type==="direct"){direct.href=u.href;direct.hidden=false;saveImage.hidden=false;}
 $("snsStatus").textContent=type==="direct"?"画像の直接URLです。ブラウザまたは補助ツールで保存できます。":"URL形式を確認しました。公開状態・権限・実際の取得可否は補助ツールで確認します。";
 if(device==="mobile"){$("snsStatus").textContent=type==="direct"?"画像の直接URLです。保存できなければ画像を開き、長押しして保存してください。":(kind==="TikTok"?"URL形式を確認しました。公式アプリで保存可否を確認するか、PC経由で保存してください。":"URL形式を確認しました。公式アプリで保存可否を確認してください。");$("snsMobileGuide").textContent=mobileHints[kind];$("snsMobileGuide").hidden=false;updateBridge();return;}
 const safe=u.href.replace(/'/g,"''");command.textContent='& "$env:USERPROFILE\\Downloads\\Handbook-SNS-Save.ps1" -Kind '+kind+" -Url '"+safe+"'";copy.hidden=false;command.hidden=false;$("snsCommandInfo").hidden=false;
});
copy.addEventListener("click",async()=>{try{await navigator.clipboard.writeText(command.textContent);$("snsStatus").textContent="コマンドをコピーしました。";}catch{$("snsStatus").textContent="コピーできませんでした。表示されたコマンドを選択してコピーしてください。";}});
saveImage.addEventListener("click",async()=>{
 if(saveImage.hidden||!direct.href)return;const url=direct.href;saveImage.disabled=true;
 try{const r=await fetch(url,{credentials:"omit",redirect:"error"});if(!r.ok)throw Error("HTTP");
 const blob=await r.blob(),ext={"image/jpeg":"jpg","image/png":"png","image/webp":"webp","image/avif":"avif"}[blob.type.toLowerCase()];
 if(!ext||!blob.size)throw Error("画像形式");
 const o=URL.createObjectURL(blob),a=document.createElement("a");a.href=o;a.download="Instagram-"+Date.now()+"."+ext;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(o),60000);
 $("snsStatus").textContent="画像を生成しました。端末のダウンロードを確認してください。";
 }catch{$("snsStatus").textContent="この画像はブラウザ経由の取得が許可されていません。画像を開いて端末の保存メニューをご利用ください。";}
 finally{saveImage.disabled=false;}
});
setKind("TikTok");
})();

