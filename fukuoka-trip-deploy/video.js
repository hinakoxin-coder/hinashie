(()=>{"use strict";
const $=id=>document.getElementById(id), search=$("videoSearch"), results=$("videoResults"), browse=$("browseView"), watch=$("watchView"), player=$("videoPlayer");
let data, videos=[], mode="all", current=null, category="";
const drawer=$("videoSearchDrawer"), toggle=$("searchToggle");
function setSearch(open,focus=false){drawer.classList.toggle("is-open",open);drawer.inert=!open;drawer.setAttribute("aria-hidden",String(!open));toggle.setAttribute("aria-expanded",String(open));toggle.setAttribute("aria-label",open?"検索を閉じる":"検索を開く");if(open&&focus)search.focus({preventScroll:true});if(!open&&drawer.contains(document.activeElement))toggle.focus({preventScroll:true});}
toggle.addEventListener("click",()=>setSearch(toggle.getAttribute("aria-expanded")!=="true",true));document.addEventListener("keydown",e=>{if(e.key==="Escape"&&toggle.getAttribute("aria-expanded")==="true")setSearch(false);});
const selected={cast:new Set(),program:new Set(),genre:new Set()};
const types={cast:"声優",program:"番組",genre:"ジャンル"};
const norm=s=>String(s||"").normalize("NFKC").toLocaleLowerCase("ja");
const categoryNames=["番組・配信","ライブ映像","ライブ特典","イベント・舞台裏","その他"];
const categoryFor=v=>v.category||data.playlists.find(p=>v.playlistIds?.includes(p.id))?.category||(v.genre==="イベント"?"イベント・舞台裏":"番組・配信");
const vals=(v,type)=>type==="cast"?v.cast||[]:type==="category"?[categoryFor(v)]:[v[type]].filter(Boolean);
const dateValue=v=>{const official=Date.parse(v.publishedAt||"");if(Number.isFinite(official))return official;const age=v.observedUploadAge,observed=Date.parse(age?.observedAt||"");if(Number.isFinite(observed)&&Number.isFinite(age.days))return observed-age.days*86400000;for(const key of ["playlistAddedAt","firstSeenAt"]){const t=Date.parse(v[key]||"");if(Number.isFinite(t))return t;}return -Infinity;};
function sortRecent(list){return list.map((v,i)=>({v,i})).sort((a,b)=>dateValue(b.v)-dateValue(a.v)||a.i-b.i).map(x=>x.v);}
function renderCategories(){
 const bar=$("categoryStrip");bar.replaceChildren();
 const present=new Set(videos.map(categoryFor));
 for(const name of ["",...categoryNames.filter(x=>present.has(x)),...[...present].filter(x=>!categoryNames.includes(x))]){
 const button=el("button","catalog-category-chip",name||"すべて");button.type="button";button.setAttribute("aria-pressed",String(category===name));button.onclick=()=>{category=name;closeWatch(false);render();};bar.append(button);
 }
}
const el=(tag,cls,txt)=>{const node=document.createElement(tag);if(cls)node.className=cls;if(txt!==undefined)node.textContent=txt;return node;};
const getProgram=v=>data.playlists.find(p=>v.playlistIds.includes(p.id));
function addTag(type,value){
 selected[type].add(value);search.value="";closeWatch(false);render();window.scrollTo({top:0,behavior:"auto"});
}
function chip(type,value,active=false){
 const b=el("button","catalog-tag ed-chip",value);b.type="button";b.setAttribute("aria-pressed",String(active));b.onclick=()=>{if(selected[type].has(value))selected[type].delete(value);else selected[type].add(value);closeWatch(false);render();};return b;
}
function clearFilters(){search.value="";category="";Object.values(selected).forEach(s=>s.clear());closeWatch(false);render();}
function renderFilters(){
 const panel=$("videoFilterPanel");panel.replaceChildren();
 for(const type of Object.keys(types)){
   const details=el("details","catalog-tag-group");if(type==="cast"||selected[type].size)details.open=true;
   const summary=el("summary","",types[type]+(selected[type].size?" · "+selected[type].size:""));details.append(summary);
   const row=el("div","ed-categories");const names=[...new Set(videos.flatMap(v=>vals(v,type)))];
   names.forEach(name=>row.append(chip(type,name,selected[type].has(name))));details.append(row);panel.append(details);
 }
 const active=$("selectedTags");active.replaceChildren();for(const type of Object.keys(types))for(const value of selected[type]){const b=chip(type,value,true);b.textContent=value+" ×";active.append(b);}
 active.hidden=!active.childElementCount;
}
function filtered(){
 const terms=norm(search.value).trim().split(/\s+/).filter(Boolean);
 return sortRecent(videos.filter(v=>(!category||categoryFor(v)===category)&&Object.keys(types).every(type=>!selected[type].size||vals(v,type).some(val=>selected[type].has(val)))&&terms.every(t=>norm([v.title,v.description,...v.cast,v.program,v.genre,categoryFor(v),...(v.chapters||[]).map(c=>c.title)].join(" ")).includes(t))));
}
function setMode(next){mode=next;document.querySelectorAll("#videoModes button").forEach(b=>{const on=b.dataset.mode===mode;b.classList.toggle("is-active",on);b.setAttribute("aria-pressed",String(on));});closeWatch(false);render();}
function makeThumb(v){const media=el("button","catalog-thumb");media.type="button";media.setAttribute("aria-label",v.title+" を見る");media.addEventListener("click",()=>openVideo(v));const img=el("img","");img.src="https://i.ytimg.com/vi/"+v.id+"/hqdefault.jpg";img.alt="";img.loading="lazy";img.addEventListener("error",()=>{img.hidden=true;media.classList.add("catalog-thumb-fallback");});media.append(img,el("span","catalog-play-mark","▶"));if(v.duration)media.append(el("span","catalog-duration",v.duration));return media;}
function card(v,compact=false){
 const article=el("article",compact?"catalog-related-card":"catalog-feed-card");article.style.setProperty("--program-color",getProgram(v)?.color||"#7ba9c1");
 const body=el("div","catalog-card-body");
 const title=el("button","catalog-video-title",v.title);title.type="button";title.onclick=()=>openVideo(v);
 body.append(title);
 const program=el("button","catalog-program-label",getProgram(v)?.short||v.program);program.type="button";program.onclick=()=>addTag("program",v.program);body.append(program);const stamp=v.publishedAt?new Date(v.publishedAt):null;if(stamp&&!Number.isNaN(stamp.valueOf())){const date=el("time","catalog-video-date",stamp.toLocaleDateString("ja-JP",{year:"numeric",month:"numeric",day:"numeric",timeZone:"Asia/Tokyo"}));date.dateTime=v.publishedAt;body.append(date);}else if(v.observedUploadAge?.label){const age=v.observedUploadAge;const note=el("span","catalog-video-date",age.label+"（確認時）");note.title="YouTube掲載の相対投稿日・"+age.observedAt;body.append(note);}
 const tags=el("div","catalog-card-tags");for(const name of v.cast){const b=el("button","catalog-mini-tag",name);b.type="button";b.onclick=()=>addTag("cast",name);tags.append(b);}if(v.genre){const b=el("button","catalog-mini-tag catalog-genre",v.genre);b.type="button";b.onclick=()=>addTag("genre",v.genre);tags.append(b);}
 if(v.availability==="unavailable")tags.append(el("span","news-tag","再生可否未確認"));body.append(tags);article.append(makeThumb(v),body);return article;
}
function group(title,items,type=null){
 const section=el("section","catalog-group");const head=el("div","catalog-group-head");const h=el("h3","",title);head.append(h,el("span","catalog-group-count",items.length+" 本"));if(type){const b=el("button","catalog-group-more","このグループを表示 ↗");b.type="button";b.onclick=()=>{if(type==="category"){category=title;setMode("all");}else addTag(type,title);};head.append(b);}
 const grid=el("div","catalog-feed-grid");grid.append(...items.map(v=>card(v)));section.append(head,grid);return section;
}
function render(){
 renderFilters();renderCategories();const found=filtered();$("videoCount").textContent=found.length+" / "+videos.length+" 本";$("videoEmpty").hidden=found.length>0;results.replaceChildren();
 if(!found.length)return;
 if(mode==="all"){const grid=el("div","catalog-feed-grid");grid.append(...found.map(v=>card(v)));results.append(grid);return;}
 const groups=new Map();found.forEach(v=>vals(v,mode).forEach(name=>{if(!groups.has(name))groups.set(name,[]);groups.get(name).push(v);}));
 for(const [title,items] of groups)results.append(group(title,items,mode));
}
function closeWatch(scroll=true){
 if(!current)return;current=null;player.removeAttribute("src");watch.hidden=true;browse.hidden=false;const url=new URL(location.href);url.searchParams.delete("v");history.replaceState(null,"",url);if(scroll)browse.scrollIntoView({block:"start"});
}
function related(v){
 const rank=x=>Number(x.program===v.program)*8+x.cast.filter(c=>v.cast.includes(c)).length*4+Number(x.genre===v.genre)*2+Number(categoryFor(x)===categoryFor(v));
 return videos.filter(x=>x.id!==v.id).sort((a,b)=>rank(b)-rank(a)).slice(0,12);
}
function openVideo(v,auto=true,start=0){
 current=v;watch.hidden=false;browse.hidden=true;$("videoTitle").textContent=v.title;player.title=v.title;
 const url=new URL("https://www.youtube-nocookie.com/embed/"+v.id);if(auto)url.searchParams.set("autoplay","1");if(start)url.searchParams.set("start",String(start));player.src=url;
 $("videoSource").href="https://www.youtube.com/watch?v="+v.id;
 const tags=$("videoMeta");tags.replaceChildren(...v.cast.map(c=>chip("cast",c)),chip("program",v.program),chip("genre",v.genre));
 $("relatedVideos").replaceChildren(...related(v).map(x=>card(x,true)));
 const chapterList=$("chapterList");chapterList.replaceChildren();if(v.chapters?.length){const h=el("h4","","チャプター");chapterList.append(h);for(const c of v.chapters){const b=el("button","ed-chip",Math.floor(c.start/60)+":"+String(c.start%60).padStart(2,"0")+" "+c.title);b.type="button";b.onclick=()=>openVideo(v,true,c.start);chapterList.append(b);}}
 const pageUrl=new URL(location.href);pageUrl.searchParams.set("v",v.id);history.replaceState(null,"",pageUrl);watch.scrollIntoView({block:"start"});
}
async function init(){
 try{
  const response=await fetch("video-data.json",{cache:"no-cache"});if(!response.ok)throw Error("HTTP "+response.status);data=await response.json();
  videos=[...new Map(data.videos.filter(v=>/^[\w-]{11}$/.test(v.id)&&v.availability!=="removed").map(v=>[v.id,v])).values()];
  $("videoSources").replaceChildren(...data.playlists.map(p=>{const a=el("a","portal-link",p.title+" ↗");a.href="https://www.youtube.com/playlist?list="+p.id;a.target="_blank";a.rel="noopener noreferrer";return a;}));
  $("videoSyncStatus").textContent="最終照合："+data.checkedAt+" ／ "+data.playlists.length+" 再生リスト・"+videos.length+" 本"+(videos.some(v=>!v.publishedAt)?" ／ 投稿日未取得の動画は確認時の相対日付・登録順で表示":"");
  search.addEventListener("input",()=>{closeWatch(false);render();});$("videoReset").onclick=clearFilters;$("watchBack").onclick=()=>closeWatch();
  document.querySelectorAll("#videoModes button").forEach(b=>b.onclick=()=>setMode(b.dataset.mode));
  render();const initial=videos.find(v=>v.id===new URLSearchParams(location.search).get("v"));if(initial)openVideo(initial,false);
 }catch(e){$("videoError").hidden=false;$("videoError").textContent="動画データを読み込めませんでした。再読み込みしてください。";$("videoCount").textContent="読み込み失敗";console.error(e);}
}
init();
})();
