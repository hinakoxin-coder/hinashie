(()=>{"use strict";
const $=id=>document.getElementById(id), search=$("videoSearch"), results=$("videoResults"), browse=$("browseView"), watch=$("watchView");
let player=$("videoPlayer"), yt=null, ytReady=false;
const playerTemplate=player.cloneNode(false);
let data, videos=[], current=null, category="", library="home", activeList=null, queue=[], dialogVideo=null, appliedQuery="", unwatchedOnly=false;
const storageKey="hatsuboshi.video.library.v1";
let personal={favorites:[],lists:[]};
let storageOk=true;
const watchedKey="hatsuboshi.video.watched.v1";let watched=new Set();
try{const a=JSON.parse(localStorage.getItem(watchedKey)||"[]");if(Array.isArray(a))watched=new Set(a.filter(x=>typeof x==="string"));}catch{}
function markWatched(id){if(watched.has(id))return;watched.add(id);try{localStorage.setItem(watchedKey,JSON.stringify([...watched]));}catch{}render();}
try{const saved=JSON.parse(localStorage.getItem(storageKey)||"null");if(saved&&Array.isArray(saved.favorites)&&Array.isArray(saved.lists)){personal={favorites:saved.favorites.filter(x=>typeof x==="string"),lists:saved.lists.filter(x=>x&&typeof x.id==="string"&&typeof x.name==="string"&&Array.isArray(x.ids)).map(x=>({id:x.id,name:x.name,ids:x.ids.filter(id=>typeof id==="string")}))};}}catch(e){storageOk=false;}
let toastTimer;
function toast(message){const node=$("videoToast");node.textContent=message;node.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>node.hidden=true,2200);}
function savePersonal(){try{localStorage.setItem(storageKey,JSON.stringify(personal));return true;}catch(e){storageOk=false;$("storageNotice").hidden=false;$("storageNotice").textContent="ブラウザに保存できないため、現在の画面内だけで保持します。";return false;}}
function notifySaved(message){toast(savePersonal()?message:"この画面内に反映しました（端末への保存不可）");}
function toggleFavorite(id){const i=personal.favorites.indexOf(id);if(i<0)personal.favorites.unshift(id);else personal.favorites.splice(i,1);notifySaved(i<0?"お気に入りに追加":"お気に入りから削除");refreshPersonal();}
function refreshPersonal(){render();if(searchDialog.open)renderSearch();if(current){$("watchActions").replaceChildren(actions(current));$("relatedVideos").replaceChildren(...related(current).map(x=>card(x,true)));}}
function resetFilters(){appliedQuery="";category="";Object.values(selected).forEach(s=>s.clear());unwatchedOnly=false;}
function switchLibrary(next){library=next;activeList=null;resetFilters();closeWatch(false);render();}
function renderLibrary(){document.querySelectorAll("#libraryTabs [data-library]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.library===library)));const panel=$("personalLists");panel.hidden=library!=="lists";panel.replaceChildren();$("storageNotice").hidden=storageOk&&library==="home";$("storageNotice").textContent=storageOk?"お気に入り・マイリストはこのブラウザに保存されます。":"ブラウザへの保存が利用できません。";
 if(library!=="lists")return;
 const header=el("div","video-list-heading");header.append(el("h3","","マイリスト"));const create=el("button","ed-chip","+ 新規作成");create.type="button";create.onclick=()=>openListDialog(null);header.append(create);panel.append(header);
 const row=el("div","video-list-row");for(const l of personal.lists){const b=el("button","video-list-pill",l.name+" · "+l.ids.filter(id=>videos.some(v=>v.id===id)).length);b.type="button";b.setAttribute("aria-pressed",String(activeList===l.id));b.onclick=()=>{activeList=l.id;render();};row.append(b);}panel.append(row);
 if(activeList){const l=personal.lists.find(x=>x.id===activeList);if(l){const del=el("button","video-list-delete","リストを削除");del.type="button";del.onclick=()=>{if(!confirm("「"+l.name+"」を削除しますか？"))return;personal.lists=personal.lists.filter(x=>x.id!==l.id);activeList=null;notifySaved("リストを削除");render();};panel.append(del);}}
}
function openListDialog(v){dialogVideo=v;$("listName").value="";$("listDialogTitle").textContent=v?"マイリストに追加":"新しいマイリスト";renderListChoices();$("listDialog").showModal();}
function renderListChoices(){const box=$("listChoices");box.replaceChildren();if(!dialogVideo)return;for(const l of personal.lists){const b=el("button","video-list-choice");b.type="button";const on=l.ids.includes(dialogVideo.id);b.textContent=(on?"✓ ":"＋ ")+l.name;b.setAttribute("aria-pressed",String(on));b.onclick=()=>{const id=dialogVideo.id;l.ids=on?l.ids.filter(x=>x!==id):[id,...l.ids];notifySaved(on?"リストから削除":"リストに追加");renderListChoices();refreshPersonal();};box.append(b);}}
function createList(name){name=name.trim();if(!name)return;if(personal.lists.some(l=>l.name===name)){toast("同じ名前のリストがあります");return;}const l={id:Date.now().toString(36)+"-"+Math.random().toString(36).slice(2,8),name,ids:dialogVideo?[dialogVideo.id]:[]};personal.lists.push(l);if(library==="lists"&&!dialogVideo)activeList=l.id;notifySaved("マイリストを作成");$("listDialog").close();refreshPersonal();}
function actions(v){const row=el("div","video-action-row");const fav=el("button","video-action video-favorite");fav.type="button";const on=personal.favorites.includes(v.id);fav.textContent=(on?"♥":"♡")+" お気に入り";fav.setAttribute("aria-pressed",String(on));fav.setAttribute("aria-label",(on?"お気に入りから削除：":"お気に入りに追加：")+v.title);fav.onclick=()=>toggleFavorite(v.id);const list=el("button","video-action","＋ リスト");list.type="button";list.setAttribute("aria-label","リストに追加："+v.title);list.onclick=()=>openListDialog(v);row.append(fav,list);return row;}

const searchDialog=$("videoSearchDialog"),toggle=$("searchToggle");
let searchHistory=[];const castDialog=$("castDialog"),programDialog=$("programDialog");
try{const h=JSON.parse(localStorage.getItem("hatsuboshi.video.search.v1")||"[]");if(Array.isArray(h))searchHistory=h.filter(x=>typeof x==="string").slice(0,12);}catch{}
function persistHistory(){try{localStorage.setItem("hatsuboshi.video.search.v1",JSON.stringify(searchHistory));}catch{}}
function rememberSearch(){const q=search.value.trim();if(!q)return;searchHistory=[q,...searchHistory.filter(x=>x!==q)].slice(0,12);persistHistory();}
function setSearch(open,focus=false){if(open){if(!searchDialog.open){search.value=appliedQuery;searchDialog.showModal();}toggle.setAttribute("aria-expanded","true");renderSearch();if(focus)search.focus({preventScroll:true});}else if(searchDialog.open)searchDialog.close();}
searchDialog.addEventListener("close",()=>toggle.setAttribute("aria-expanded","false"));
toggle.addEventListener("click",()=>setSearch(true,true));$("searchClose").onclick=()=>setSearch(false);
const selected={cast:new Set(),program:new Set(),genre:new Set()};
const types={cast:"声優",program:"番組",genre:"ジャンル"};
const norm=s=>String(s||"").normalize("NFKC").toLocaleLowerCase("ja");
const categoryNames=["番組・配信","ライブ映像","ライブ特典","映像特典","イベント・舞台裏","その他"];
const categoryFor=v=>v.category||data.playlists.find(p=>v.playlistIds?.includes(p.id))?.category||(v.genre==="イベント"?"イベント・舞台裏":"番組・配信");
const vals=(v,type)=>type==="cast"?v.cast||[]:type==="category"?[categoryFor(v)]:[v[type]].filter(Boolean);
const {sortRecent}=window.HATSUBOSHI_VIDEO_CATALOG;
const el=(tag,cls,txt)=>{const node=document.createElement(tag);if(cls)node.className=cls;if(txt!==undefined)node.textContent=txt;return node;};
const getProgram=v=>data.playlists.find(p=>v.playlistIds.includes(p.id));
function addTag(type,value){if(type==="program"){selectProgram(value);return;}applySearch("#"+value);}
function chip(type,value){const b=el("button","catalog-tag ed-chip","#"+value);b.type="button";b.onclick=()=>addTag(type,value);return b;}
function castEntries(){const names=[...new Set(videos.flatMap(v=>v.cast||[]))],registry=window.HATSUBOSHI_CAST||[];return [...registry.filter(c=>names.includes(c.name)),...names.filter(n=>!registry.some(c=>c.name===n)).map(name=>({name}))];}
function castAvatar(c){const ring=el("span","video-cast-ring"),placeholder=el("span","video-cast-initial",c.name.slice(0,2));ring.append(placeholder);if(c.icon){const img=el("img","");img.src=c.icon;img.alt="";img.loading="lazy";img.onerror=()=>img.remove();ring.append(img);}return ring;}
function selectCast(name){library="home";activeList=null;resetFilters();if(name)selected.cast.add(name);castDialog.close();closeWatch(false);render();window.scrollTo({top:0,behavior:"auto"});}
function renderCast(){const strip=$("castStrip");strip.replaceChildren();const term=norm($("castSearch").value).trim();for(const c of castEntries().filter(c=>norm(c.name).includes(term))){const b=el("button","video-cast-person");b.type="button";b.setAttribute("aria-label",c.name+" の動画を見る");const on=selected.cast.has(c.name);b.setAttribute("aria-pressed",String(on));const copy=el("span","video-cast-person-copy");copy.append(el("strong","",c.name),el("small","",videos.filter(v=>v.cast.includes(c.name)).length+" 本の動画"));b.append(castAvatar(c),copy,el("span","video-cast-person-arrow",on?"✓":"›"));b.onclick=()=>selectCast(c.name);strip.append(b);}if(!strip.childElementCount)strip.append(el("p","feed-empty","該当する声優がいません。"));}
function selectProgram(name){library="home";activeList=null;resetFilters();if(name)selected.program.add(name);if(programDialog.open)programDialog.close();closeWatch(false);render();window.scrollTo({top:0,behavior:"auto"});}
function renderPrograms(){const strip=$("programStrip");strip.replaceChildren();const term=norm($("programSearch").value).trim();const names=[...new Set(videos.filter(v=>v.program&&v.program!=="歌ってみた"&&!/^学園アイドルマスター The (?:1st|2nd) Period(?:\b|\s)/.test(v.program)).map(v=>v.program))];for(const name of names.filter(n=>norm(n).includes(term))){const items=videos.filter(v=>v.program===name),b=el("button","video-cast-person");b.type="button";b.setAttribute("aria-label",name+" の動画を見る");b.setAttribute("aria-pressed",String(selected.program.has(name)));const icon=el("span","video-program-icon","▶");icon.style.background=getProgram(items[0])?.color||"#dbeaf3";const copy=el("span","video-cast-person-copy");copy.append(el("strong","",name),el("small","",items.length+" 本の動画"));b.append(icon,copy,el("span","video-cast-person-arrow",selected.program.has(name)?"✓":"›"));b.onclick=()=>selectProgram(name);strip.append(b);}if(!strip.childElementCount)strip.append(el("p","feed-empty","該当する番組がありません。"));}
function renderFilters(){
 const label=$("activeFilterLabel"),active=$("activeFilter"),cast=[...selected.cast][0],program=[...selected.program][0];active.hidden=!appliedQuery&&!cast&&!program;label.replaceChildren();
 if(cast){const entry=castEntries().find(c=>c.name===cast)||{name:cast};label.append(castAvatar(entry),el("strong","",cast));}
 else if(program)label.append(el("span","video-filter-search-mark","▶"),el("strong","",program));
 else if(appliedQuery)label.append(el("span","video-filter-search-mark","⌕"),el("strong","",appliedQuery));
 const strip=$("genreStrip"),old=strip.scrollLeft;strip.replaceChildren();
 const special=["ライブ映像","ライブ特典","映像特典","イベント・舞台裏"],present=new Set(videos.map(categoryFor)),genres=[...new Set(videos.filter(v=>!special.includes(categoryFor(v))).map(v=>v.genre).filter(Boolean))];
 const options=[{label:"すべて",kind:"all",value:""},...special.filter(c=>present.has(c)).map(c=>({label:c,kind:"category",value:c})),...genres.map(g=>({label:g==="特典・おまけ"?"特典・おまけ":g,kind:"genre",value:g}))];
 for(const o of options){const b=el("button","catalog-category-chip",o.label);b.type="button";const on=o.kind==="all"?!category&&!selected.genre.size:o.kind==="category"?category===o.value:selected.genre.has(o.value);b.setAttribute("aria-pressed",String(on));b.onclick=()=>{category="";selected.genre.clear();if(o.kind==="category")category=o.value;if(o.kind==="genre")selected.genre.add(o.value);render();};strip.append(b);}strip.scrollLeft=old;
}
function matchQuery(v,q){const terms=norm(q).trim().split(/\s+/).map(t=>t.replace(/^#/,"")).filter(Boolean);const fields=[v.title,v.description,...v.cast,v.program,v.genre,categoryFor(v),v.publishedDate,v.publishedDate?.replaceAll("-","/"),v.eventDate,v.eventDate?.replaceAll("-","/"),v.firstSeenAt,v.firstSeenAt?.replaceAll("-","/"),...(v.chapters||[]).map(c=>c.title)];return terms.every(t=>norm(fields.join(" ")).includes(t));}
function applySearch(q){q=q.trim();library="home";activeList=null;resetFilters();appliedQuery=q;search.value=q;if(q)rememberSearch();search.blur();setSearch(false);closeWatch(false);render();window.scrollTo({top:0,behavior:"auto"});}
function runSearch(q){applySearch(q);}
function renderSearch(){
 if(!data)return;const q=search.value.trim(),h=$("searchHistory"),suggest=$("searchSuggestions");h.replaceChildren();suggest.replaceChildren();
 if(!q&&searchHistory.length){const head=el("div","video-filter-heading");head.append(el("h3","","最近の検索"));const clear=el("button","video-filter-clear","履歴を消去");clear.type="button";clear.onclick=()=>{searchHistory=[];persistHistory();renderSearch();};head.append(clear);h.append(head);for(const term of searchHistory){const row=el("div","video-history-row");const b=el("button","video-history-term","◷  "+term);b.type="button";b.onclick=()=>runSearch(term);const x=el("button","video-history-remove","×");x.type="button";x.setAttribute("aria-label",term+" を履歴から削除");x.onclick=()=>{searchHistory=searchHistory.filter(t=>t!==term);persistHistory();renderSearch();};row.append(b,x);h.append(row);}}
 for(const type of Object.keys(types)){const names=[...new Set(videos.flatMap(v=>vals(v,type)))].filter(name=>!q||norm(name).includes(norm(q).replace(/^#/,"")));if(!names.length)continue;const sec=el("section","video-search-suggest");sec.append(el("h3","",types[type]));const row=el("div","ed-categories");for(const name of names){const b=el("button","video-search-tag","#"+name);b.type="button";b.onclick=()=>runSearch("#"+name);row.append(b);}sec.append(row);suggest.append(sec);}$("searchCount").textContent=q?videos.filter(v=>matchQuery(v,q)).length+" 件の動画が見つかりました":"";
}
function displayDate(v){const raw=v.publishedDate||v.publishedAt;if(raw){const day=v.publishedDate||new Date(raw).toLocaleDateString("sv-SE",{timeZone:"Asia/Tokyo"});const date=el("time","catalog-video-date","投稿日 "+day.replaceAll("-","/"));date.dateTime=day;return date;}const age=v.observedUploadAge;return el("span","catalog-video-date",age?.label?"投稿日 "+age.label+"（確認時）":"投稿日未確認");}
function registeredDate(v){if(!v.firstSeenAt)return null;const day=String(v.firstSeenAt).slice(0,10);if(!/^\d{4}-\d{2}-\d{2}$/.test(day))return null;const date=el("time","catalog-video-date","登録日 "+day.replaceAll("-","/"));date.dateTime=day;return date;}
function eventDate(v){return v.eventDate?el("span","catalog-video-date","配信日 "+v.eventDate.replaceAll("-","/")):null;}
function filtered(){return sortRecent(videos.filter(v=>(library==="home"||library==="favorites"&&personal.favorites.includes(v.id)||library==="lists"&&personal.lists.some(l=>l.id===activeList&&l.ids.includes(v.id)))&&(!unwatchedOnly||!watched.has(v.id))&&matchQuery(v,appliedQuery)&&(!category||categoryFor(v)===category)&&Object.keys(types).every(type=>!selected[type].size||vals(v,type).some(val=>selected[type].has(val)))));}
function makeThumb(v,compact=false){
 const media=el("button","catalog-thumb");media.type="button";media.setAttribute("aria-label",v.title+" を見る");media.addEventListener("click",()=>openVideo(v,true,0,compact));
 const img=el("img","");img.alt="";img.loading="lazy";
 const candidates=[
  ...(v.id==="f328AH5lpHs"?["https://i.ytimg.com/vi/"+v.id+"/hqdefault.jpg?updated=20261231"]:[]),
  "https://i.ytimg.com/vi/"+v.id+"/maxresdefault.jpg",
  "https://i.ytimg.com/vi/"+v.id+"/sddefault.jpg",
  "https://i.ytimg.com/vi/"+v.id+"/hqdefault.jpg",
  "https://i.ytimg.com/vi/"+v.id+"/mqdefault.jpg"
 ];
 let index=0;
 const next=()=>{if(index<candidates.length){img.src=candidates[index++];}else{img.hidden=true;media.classList.add("catalog-thumb-fallback");}};
 img.addEventListener("error",next);
 img.addEventListener("load",()=>{if(img.naturalWidth<=120&&index<candidates.length)next();});
 next();
 media.append(img,el("span","catalog-play-mark","▶"));if(v.duration)media.append(el("span","catalog-duration",v.duration));return media;
}
function card(v,compact=false){
 const article=el("article",compact?"catalog-related-card":"catalog-feed-card");article.style.setProperty("--program-color",getProgram(v)?.color||"#7ba9c1");
 const body=el("div","catalog-card-body");
 const title=el("button","catalog-video-title",v.title);title.type="button";title.onclick=()=>openVideo(v,true,0,compact);
 body.append(title);
 const program=el("button","catalog-program-label",getProgram(v)?.short||v.program);program.type="button";program.onclick=()=>addTag("program",v.program);body.append(program);body.append(displayDate(v));const registered=registeredDate(v);if(registered)body.append(registered);const event=eventDate(v);if(event)body.append(event);
 const tags=el("div","catalog-card-tags");for(const name of v.cast){const b=el("button","catalog-mini-tag",name);b.type="button";b.onclick=()=>addTag("cast",name);tags.append(b);}if(v.genre){const b=el("button","catalog-mini-tag catalog-genre",v.genre);b.type="button";b.onclick=()=>addTag("genre",v.genre);tags.append(b);}
 if(v.availability==="unavailable")tags.append(el("span","news-tag","再生可否未確認"));body.append(tags,actions(v));article.append(makeThumb(v,compact),body);return article;
}
function render(){
 renderLibrary();renderFilters();const found=filtered();$("unwatchedOnly").setAttribute("aria-pressed",String(unwatchedOnly));$("videoEmpty").textContent=library==="favorites"?"該当するお気に入り動画がありません。":library==="lists"?(activeList?"該当するリスト動画がありません。":"マイリストを選択するか、新しく作成してください。"):unwatchedOnly?"未視聴の動画がありません。":"該当する動画がありません。検索条件を変えてみてください。";$("videoCount").textContent=found.length+" / "+videos.length+" 本";$("videoEmpty").hidden=found.length>0;results.replaceChildren();
 if(found.length){const grid=el("div","catalog-feed-grid");grid.append(...found.map(v=>card(v)));results.append(grid);}
}
function notice(message){$("playbackNotice").textContent=message;$("playbackNotice").hidden=!message;}
function resetPlayer(){if(yt){const frame=playerTemplate.cloneNode(false),parent=player.parentNode;try{yt.destroy();}catch{}if(parent&&!parent.contains(frame)){if(player.parentNode)player.replaceWith(frame);else parent.append(frame);}player=frame;yt=null;ytReady=false;}player.removeAttribute("src");}
function step(delta){if(!current)return;const index=queue.findIndex(x=>x.id===current.id);if(queue[index+delta])openVideo(queue[index+delta],true,0,true);}
function bindPlayer(){if(!current||yt||!window.YT?.Player||!player.hasAttribute("src"))return;
 try{yt=new YT.Player(player,{events:{onReady:e=>{if(e.target!==yt)return;ytReady=true;},onStateChange:e=>{if(e.target!==yt||!current||e.data!==0)return;const id=e.target.getVideoData?.().video_id;if(id!==current.id)return;markWatched(id);step(1);},onAutoplayBlocked:e=>{if(e.target===yt)notice("自動再生が制限されています。動画の再生ボタンを押してください。");},onError:e=>{if(e.target===yt)notice("埋め込みで再生できません。YouTubeで開くか、次の動画を選んでください。");}}});}catch{notice("自動送りを利用できません。次の動画ボタンで移動できます。");}}
window.onYouTubeIframeAPIReady=bindPlayer;
const api=document.createElement("script");api.src="https://www.youtube.com/iframe_api";api.async=true;api.onerror=()=>{if(current)notice("自動送りを利用できません。次の動画ボタンで移動できます。");};document.head.append(api);
function closeWatch(scroll=true){
 if(!current)return;current=null;resetPlayer();watch.hidden=true;browse.hidden=false;const url=new URL(location.href);url.searchParams.delete("v");history.replaceState(null,"",url);if(scroll)browse.scrollIntoView({block:"start"});
}
function related(v){const index=queue.findIndex(x=>x.id===v.id);return index<0?[]:queue.slice(index+1,index+13);}
function openVideo(v,auto=true,start=0,preserveQueue=false){
 if(!preserveQueue){queue=filtered();if(!queue.some(x=>x.id===v.id))queue=sortRecent(videos);}
 current=v;watch.hidden=false;browse.hidden=true;$("videoTitle").textContent=v.title;player.title=v.title;
 const date=$("watchDate");date.replaceChildren(displayDate(v));const registered=registeredDate(v);if(registered)date.append(registered);const event=eventDate(v);if(event)date.append(event);
 $("watchActions").replaceChildren(actions(v));
 const index=queue.findIndex(x=>x.id===v.id);$("watchPosition").textContent=(index+1)+" / "+queue.length;$("watchPrev").disabled=index<=0;$("watchNext").disabled=index<0||index>=queue.length-1;
 notice("");if(yt&&ytReady){if(auto)yt.loadVideoById({videoId:v.id,startSeconds:start});else yt.cueVideoById({videoId:v.id,startSeconds:start});}else{resetPlayer();player.title=v.title;const url=new URL("https://www.youtube-nocookie.com/embed/"+v.id);url.searchParams.set("enablejsapi","1");url.searchParams.set("origin",location.origin);url.searchParams.set("playsinline","1");if(auto)url.searchParams.set("autoplay","1");if(start)url.searchParams.set("start",String(start));player.src=url;bindPlayer();}
 $("videoSource").href="https://www.youtube.com/watch?v="+v.id;
 const tags=$("videoMeta");const metaTags=[...new Set([v.program==="歌ってみた"?"":v.program,v.genre].filter(Boolean))];tags.replaceChildren(...v.cast.map(c=>chip("cast",c)),...metaTags.map(value=>chip(value===v.program?"program":"genre",value)));
 $("relatedVideos").replaceChildren(...related(v).map(x=>card(x,true)));
 const chapterList=$("chapterList");chapterList.replaceChildren();if(v.chapters?.length){const h=el("h4","","チャプター");chapterList.append(h);for(const c of v.chapters){const b=el("button","ed-chip",Math.floor(c.start/60)+":"+String(c.start%60).padStart(2,"0")+" "+c.title);b.type="button";b.onclick=()=>openVideo(v,true,c.start,true);chapterList.append(b);}}
 const pageUrl=new URL(location.href);pageUrl.searchParams.set("v",v.id);history.replaceState(null,"",pageUrl);watch.scrollIntoView({block:"start"});
}
async function init(){
 try{
  data=await window.HATSUBOSHI_VIDEO_CATALOG.load();
  videos=window.HATSUBOSHI_VIDEO_CATALOG.catalogVideos(data);
  $("videoSources").replaceChildren(...data.playlists.map(p=>{const a=el("a","portal-link",p.title+" ↗");a.href="https://www.youtube.com/playlist?list="+p.id;a.target="_blank";a.rel="noopener noreferrer";return a;}));
  $("videoSyncStatus").textContent="最終照合："+data.checkedAt+" ／ "+data.playlists.length+" 再生リスト・"+videos.length+" 本"+(videos.some(v=>!v.publishedAt&&!v.publishedDate)?" ／ 投稿日未取得の動画は確認時の相対日付・登録順で表示":"");
  search.addEventListener("input",renderSearch);$("videoReset").onclick=()=>{search.value="";renderSearch();search.focus();};$("videoSearchForm").onsubmit=e=>{e.preventDefault();applySearch(search.value);};
  $("castOpen").onclick=()=>{$("castSearch").value="";renderCast();castDialog.showModal();$("castOpen").setAttribute("aria-expanded","true");};$("castClose").onclick=()=>castDialog.close();castDialog.addEventListener("close",()=>$("castOpen").setAttribute("aria-expanded","false"));$("castSearch").addEventListener("input",renderCast);
  $("programOpen").onclick=()=>{$("programSearch").value="";renderPrograms();programDialog.showModal();$("programOpen").setAttribute("aria-expanded","true");};$("programClose").onclick=()=>programDialog.close();programDialog.addEventListener("close",()=>$("programOpen").setAttribute("aria-expanded","false"));$("programSearch").addEventListener("input",renderPrograms);
  $("clearFilter").onclick=()=>{appliedQuery="";selected.cast.clear();selected.program.clear();search.value="";render();};$("watchBack").onclick=()=>closeWatch();
  $("unwatchedOnly").onclick=()=>{unwatchedOnly=!unwatchedOnly;render();};
  document.querySelectorAll("#libraryTabs [data-library]").forEach(b=>b.onclick=()=>switchLibrary(b.dataset.library));
  $("listClose").onclick=()=>$("listDialog").close();$("listCreateForm").onsubmit=e=>{e.preventDefault();createList($("listName").value);};
  $("watchPrev").onclick=()=>step(-1);$("watchNext").onclick=()=>step(1);
  let touch=null;const swipe=$("watchSwipe");swipe.addEventListener("touchstart",e=>{touch=e.touches.length===1?{y:e.touches[0].clientY,x:e.touches[0].clientX}:null;},{passive:true});swipe.addEventListener("touchend",e=>{if(!touch)return;const t=e.changedTouches[0],dy=t.clientY-touch.y,dx=t.clientX-touch.x;touch=null;if(Math.abs(dy)>55&&Math.abs(dy)>Math.abs(dx)*1.5)step(dy<0?1:-1);},{passive:true});swipe.addEventListener("touchcancel",()=>touch=null);
  render();const initial=videos.find(v=>v.id===new URLSearchParams(location.search).get("v"));if(initial)openVideo(initial,false);
 }catch(e){$("videoError").hidden=false;$("videoError").textContent="動画データを読み込めませんでした。再読み込みしてください。";$("videoCount").textContent="読み込み失敗";console.error(e);}
}
init();
})();


