(()=>{"use strict";
const $=id=>document.getElementById(id);
const file=$("captureFile"), video=$("captureVideo"), time=$("captureTime"), controls=$("captureControls"), save=$("captureSave"), status=$("captureStatus");
let objectURL=null, filename="capture";
function disable(){save.disabled=true;controls.hidden=true;video.hidden=true;}
file.addEventListener("change",()=>{
 disable();video.pause();video.removeAttribute("src");video.load();if(objectURL){URL.revokeObjectURL(objectURL);objectURL=null;}
 const f=file.files[0];if(!f){status.textContent="動画を選択してください。";return;}
 filename=f.name.replace(/\.[^.]+$/,"");objectURL=URL.createObjectURL(f);video.src=objectURL;video.hidden=false;status.textContent="動画を読み込み中…";
});
video.addEventListener("loadeddata",()=>{controls.hidden=false;time.max=String(video.duration);time.value=String(video.currentTime.toFixed(3));save.disabled=false;status.textContent=video.videoWidth+" × "+video.videoHeight+" px・元の解像度で保存します。";});
video.addEventListener("error",()=>{if(!objectURL)return;disable();status.textContent="この端末では動画を読み込めません。対応する動画形式を選んでください。";});
video.addEventListener("timeupdate",()=>{if(document.activeElement!==time)time.value=video.currentTime.toFixed(3);});
video.addEventListener("seeking",()=>save.disabled=true);
video.addEventListener("seeked",()=>save.disabled=video.readyState<2);
time.addEventListener("change",()=>{const t=Number(time.value);if(Number.isFinite(t)&&Number.isFinite(video.duration)){video.pause();video.currentTime=Math.max(0,Math.min(t,video.duration));}});
save.addEventListener("click",()=>{
 if(video.readyState<2||video.seeking)return;video.pause();
 const canvas=document.createElement("canvas");canvas.width=video.videoWidth;canvas.height=video.videoHeight;
 canvas.getContext("2d").drawImage(video,0,0);
 const mime=$("captureFormat").value, ext=mime==="image/jpeg"?"jpg":"png", stamp=video.currentTime.toFixed(3).replace(".","-");
 canvas.toBlob(blob=>{if(!blob){status.textContent="画像の生成に失敗しました。";return;}const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download=filename+"_"+stamp+"."+ext;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);status.textContent="画像を生成しました。端末のダウンロードを確認してください。";},mime,.95);
});
const snsForm=$("snsForm"),snsOpen=$("snsOpen"),snsStatus=$("snsStatus");
$("snsUrl").addEventListener("input",()=>{snsOpen.hidden=true;snsOpen.removeAttribute("href");snsStatus.textContent="URLを確認してください。";});
snsForm.addEventListener("submit",e=>{e.preventDefault();snsOpen.hidden=true;snsOpen.removeAttribute("href");
 let u;try{u=new URL($("snsUrl").value.trim());}catch{snsStatus.textContent="正しいURLを入力してください。";return;}
 if(u.protocol!=="https:"||u.username||u.password){snsStatus.textContent="HTTPSの投稿URLを入力してください。";return;}
 const host=u.hostname.toLowerCase(), tiktok=["tiktok.com","www.tiktok.com","m.tiktok.com","vm.tiktok.com","vt.tiktok.com"].includes(host), instagram=["instagram.com","www.instagram.com","m.instagram.com"].includes(host);
 let kind="";
 if(tiktok&&(/\/@[^/]+\/video\/\d+/.test(u.pathname)||/\/@[^/]+\/photo\/\d+/.test(u.pathname)||/^\/(t\/)?[A-Za-z0-9_-]+\/?$/.test(u.pathname)&&["vm.tiktok.com","vt.tiktok.com"].includes(host)||/^\/t\/[A-Za-z0-9_-]+\/?$/.test(u.pathname))) kind="TikTok";
 if(instagram&&/^\/(p|reel|reels|stories|tv)\/[^/]+/.test(u.pathname))kind="Instagram";
 if(!kind){snsStatus.textContent="対応するTikTok・Instagramの投稿URLではありません。";return;}
 snsOpen.href=u.href;snsOpen.hidden=false;snsStatus.textContent=kind+" のURLです。投稿の公開状態や取得権限は検証していません。公式ページで許可されている保存機能をご利用ください。";
});
})();
