(()=>{"use strict";
const $=id=>document.getElementById(id),input=$("snsUrl"),actions=$("snsActions"),command=$("snsCommand"),copy=$("snsCommandButton"),source=$("snsOpen"),direct=$("snsDirect"),save=$("snsSaveMedia"),permission=$("snsPermission"),status=$("snsStatus"),guide=$("snsMobileGuide");
const configs={
 TikTok:{title:"TikTokの保存",hint:"公開投稿の共有URL。ダウンロードが許可された動画は公式アプリからも保存できます。",placeholder:"https://www.tiktok.com/@…/video/…"},
 InstagramImage:{title:"Instagram画像の保存",hint:"保存許可のある画像の直接URL、または自分の画像投稿URL。投稿ページからの自動画像抽出は未対応です。",placeholder:"https://www.instagram.com/p/… または画像URL"},
 InstagramStory:{title:"Instagramストーリーの保存",hint:"保存許可のある公開ストーリーURL、または直接メディアURL。自分のストーリーは公式アーカイブからも保存できます。",placeholder:"https://www.instagram.com/stories/…"},
 InstagramLive:{title:"Instagramライブの保存",hint:"保存許可のある公開ライブURL、または直接動画URL。公開配信中のみ取得を試します。終了済み・認証が必要な配信は対象外です。",placeholder:"https://www.instagram.com/…/live/"}
};
let kind="TikTok",media=null;
function say(s){status.textContent=s;}
function hide(){actions.hidden=true;guide.hidden=true;direct.hidden=true;save.hidden=true;copy.hidden=true;$("snsCommandInfo").hidden=true;source.removeAttribute("href");direct.removeAttribute("href");command.textContent="";media=null;}
function setKind(next){kind=next;$("snsTitle").textContent=configs[kind].title;$("snsHint").textContent=configs[kind].hint;input.placeholder=configs[kind].placeholder;input.value="";permission.checked=false;say("URLを入力してください。");hide();document.querySelectorAll("[data-kind]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.kind===kind)));}
function classify(u){
 const host=u.hostname.toLowerCase(),path=u.pathname;
 if(u.protocol!=="https:"||u.username||u.password||u.port)return null;
 const tik=["tiktok.com","www.tiktok.com","m.tiktok.com","vm.tiktok.com","vt.tiktok.com"].includes(host);
 const insta=["instagram.com","www.instagram.com","m.instagram.com"].includes(host);
 const cdn=host==="cdninstagram.com"||host.endsWith(".cdninstagram.com")||host==="fbcdn.net"||host.endsWith(".fbcdn.net");
 if(kind==="TikTok"&&tik&&(/\/@[^/]+\/video\/\d+/.test(path)||/^\/t\/[\w-]+\/?$/.test(path)||(["vm.tiktok.com","vt.tiktok.com"].includes(host)&&/^\/[\w-]+\/?$/.test(path))))return "engine";
 if(kind==="TikTok"&&tik&&/\/@[^/]+\/photo\/\d+/.test(path))return "official";
 if(kind!=="TikTok"&&cdn&&/\.(jpg|jpeg|png|webp|avif|mp4|mov)$/i.test(path)){if(kind==="InstagramImage"&&!/\.(jpg|jpeg|png|webp|avif)$/i.test(path))return null;return "direct";}
 if(kind==="InstagramImage"&&insta&&/^\/p\/[\w-]+\/?$/.test(path))return "official";
 if(kind==="InstagramStory"&&insta&&/^\/stories\/[^/]+\/\d+\/?$/.test(path))return "engine";
 if(kind==="InstagramLive"&&insta&&(/^\/[^/]+\/live\/?$/.test(path)||/^\/live\/[^/]+\/?$/.test(path)))return "engine";
 return null;
}
const quote=s=>"'"+s.replace(/'/g,"'\\''")+"'";
function shellCommand(u,type){const dest='"$HOME/Documents/Hatsuboshi-Saves"';
 if(type==="direct"){const ext=u.pathname.split(".").pop().toLowerCase();return "mkdir -p "+dest+" && curl --fail --proto '=https' --output "+dest+"/"+quote("media-"+Date.now()+"."+ext)+" "+quote(u.href);}
 return "mkdir -p "+dest+" && python3 -m yt_dlp --ignore-config --no-playlist -f "+quote("b[ext=mp4]/b")+" -P "+dest+" -o "+quote("%(extractor)s-%(id)s.%(ext)s")+" -- "+quote(u.href);
}
async function copyText(text,message){try{await navigator.clipboard.writeText(text);say(message);}catch{say("コピーできませんでした。表示されたコマンドを長押しでコピーしてください。");}}
document.querySelectorAll("[data-kind]").forEach(b=>b.onclick=()=>setKind(b.dataset.kind));
$("snsPaste").onclick=async()=>{try{input.value=(await navigator.clipboard.readText()).trim();input.dispatchEvent(new Event("input"));}catch{say("入力欄を長押ししてURLを貼り付けてください。");input.focus();}};
input.oninput=()=>{hide();permission.checked=false;say("URLを確認してください。");};permission.onchange=()=>{if(!permission.checked)hide();};
$("snsForm").onsubmit=e=>{e.preventDefault();hide();if(!permission.checked){say("保存許可を確認してください。");return;}let u;try{u=new URL(input.value.trim());}catch{say("正しいURLを入力してください。");return;}
 const type=classify(u);if(!type){say("選択した種類に対応するURLではありません。");return;}
 actions.hidden=false;guide.hidden=false;source.href=u.href;
 if(type==="official"){say("公式ページから保存してください。");guide.textContent=kind==="TikTok"?"公式アプリの共有メニューから写真を保存してください。":"画像投稿ページからの自動抽出は未対応です。自分のデータの書き出し、または許可された直接画像URLを使用してください。";return;}
 command.textContent=shellCommand(u,type);copy.hidden=false;$("snsCommandInfo").hidden=false;
 if(type==="direct"){media=u.href;direct.href=u.href;direct.hidden=false;save.hidden=false;say("直接メディアURLです。");guide.textContent="端末に保存を試すか、メディアを開いてSafariの保存機能を使ってください。取得できない場合はa-Shellで試せます。";return;}
 say("URL形式を確認しました。");guide.textContent=kind==="TikTok"?"まず公式アプリのダウンロード機能をご利用ください。保存許可がある動画は、iPhone用コマンドをa-Shellで実行する方法もあります。":"iPhone用コマンドをa-Shellで実行して取得を試せます。配信状態や対応形式によっては保存できません。";
};
copy.onclick=()=>{if(permission.checked&&!copy.hidden)copyText(command.textContent,"コピーしました。a-Shellを開いて貼り付け、実行してください。");};
$("snsSetupCopy").onclick=()=>copyText($("snsSetupCommand").textContent,"初回コマンドをコピーしました。a-Shellで実行してください。");
save.onclick=async()=>{if(!media||!permission.checked)return;const url=media;save.disabled=true;try{const r=await fetch(url,{credentials:"omit",redirect:"error"});if(!r.ok)throw Error("HTTP");const blob=await r.blob(),ext={"image/jpeg":"jpg","image/png":"png","image/webp":"webp","image/avif":"avif","video/mp4":"mp4","video/quicktime":"mov"}[blob.type.toLowerCase()];if(!ext||!blob.size)throw Error("media type");if(media!==url||!permission.checked)return;const f=new File([blob],"Hatsuboshi-"+Date.now()+"."+ext,{type:blob.type});if(navigator.canShare?.({files:[f]})){try{await navigator.share({files:[f]});say("共有メニューでファイルの保存先を確認してください。");return;}catch(e){if(e.name==="AbortError")return;}}
 const o=URL.createObjectURL(blob),a=document.createElement("a");a.href=o;a.download=f.name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(o),60000);say("端末のダウンロードを確認してください。");}catch{say("ブラウザで取得できません。メディアを開いて保存するか、a-Shellで試してください。");}finally{save.disabled=false;}};
setKind("TikTok");
})();
