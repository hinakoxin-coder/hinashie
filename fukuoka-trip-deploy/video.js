(()=>{"use strict";
const data=window.HANDBOOK_VIDEO_DATA, videos=data.videos;
const $=id=>document.getElementById(id);
const search=$("videoSearch"),cast=$("videoCast"),program=$("videoProgram"),genre=$("videoGenre"),results=$("videoResults"),dialog=$("videoDialog"),player=$("videoPlayer");
const normalize=s=>s.normalize("NFKC").toLocaleLowerCase("ja");
const tag=text=>{const el=document.createElement("span");el.className="news-tag";el.textContent=text;return el;};
for(const [select,values] of [[cast,videos.flatMap(v=>v.cast)],[program,videos.map(v=>v.program)],[genre,videos.map(v=>v.genre)]]){
 for(const value of new Set(values))select.add(new Option(value,value));
}
function openVideo(v){
 $("videoTitle").textContent=v.title;
 player.src="https://www.youtube-nocookie.com/embed/"+v.id;
 $("videoSource").href="https://www.youtube.com/watch?v="+v.id;
 $("videoMeta").replaceChildren(...[...v.cast,v.program,v.genre].map(tag));
 dialog.showModal();
}
function render(){
 const terms=normalize(search.value).trim().split(/\s+/).filter(Boolean);
 const filtered=videos.filter(v=>(!cast.value||v.cast.includes(cast.value))&&(!program.value||v.program===program.value)&&(!genre.value||v.genre===genre.value)&&terms.every(t=>normalize([v.title,...v.cast,v.program,v.genre].join(" ")).includes(t)));
 $("videoCount").textContent=filtered.length+" / "+videos.length+" 件";
 $("videoEmpty").hidden=filtered.length!==0;
 results.replaceChildren(...filtered.map(v=>{
   const card=document.createElement("article");card.className="ed-card catalog-video-card";
   const media=document.createElement("button");media.type="button";media.className="ed-card-media";media.setAttribute("aria-label",v.title+" を再生");media.addEventListener("click",()=>openVideo(v));
   const img=document.createElement("img");img.className="ed-card-image";img.src="https://i.ytimg.com/vi/"+v.id+"/hqdefault.jpg";img.alt="";img.loading="lazy";media.append(img);
   const length=document.createElement("span");length.className="catalog-duration";length.textContent=v.duration;media.append(length);
   const title=document.createElement("h2");title.textContent=v.title;
   const tags=document.createElement("div");tags.className="ed-card-tags ed-categories";tags.append(...[...v.cast,v.genre].map(tag));
   const button=document.createElement("button");button.type="button";button.className="ed-card-link catalog-text-button";button.textContent="▶ 動画を再生";button.addEventListener("click",()=>openVideo(v));
   card.append(media,title,tags,button);return card;
 }));
}
search.addEventListener("input",render);[cast,program,genre].forEach(e=>e.addEventListener("change",render));
$("videoClose").addEventListener("click",()=>dialog.close());dialog.addEventListener("close",()=>player.removeAttribute("src"));render();
})();
