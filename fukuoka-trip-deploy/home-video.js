(()=>{"use strict";
const rail=document.querySelector("[data-video-rail]"),track=document.querySelector("[data-video-track]"),status=document.querySelector("[data-video-status]"),toggle=document.querySelector("[data-video-motion]");
if(!rail||!track||!status||!toggle)return;
const catalog=window.HATSUBOSHI_VIDEO_CATALOG,limit=8,speed=36,motion=matchMedia("(prefers-reduced-motion: reduce)");
const node=(tag,cls,text)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(text)el.textContent=text;return el;};
function card(v){const a=node("a","home-video-tile");a.href="video.html?v="+encodeURIComponent(v.id);
 const media=node("span","home-video-media"),img=node("img");img.src=catalog.thumbnail(v);img.alt="";img.loading="lazy";img.decoding="async";img.addEventListener("error",()=>img.hidden=true);media.append(img,node("span","home-video-play","▶"));if(v.duration)media.append(node("span","home-video-duration",v.duration));
 const title=node("span","home-video-title",v.title),meta=node("span","home-video-meta",[v.program,v.publishedDate?.replaceAll("-","/")].filter(Boolean).join(" ・ "));a.append(media,title,meta);return a;}
let original,duplicate,paused=false,hover=false,focused=false,interacting=false,visible=true,resumeAt=0,last=0,carry=0,frame=0;
const canLoop=()=>original&&duplicate&&original.offsetWidth>rail.clientWidth;
function syncMotion(){const loop=canLoop()&&!motion.matches;toggle.hidden=!loop;duplicate.hidden=!loop;if(!loop){rail.scrollLeft=Math.min(rail.scrollLeft,Math.max(0,original.offsetWidth-rail.clientWidth));}toggle.textContent=paused?"▶":"Ⅱ";toggle.setAttribute("aria-label",paused?"自動スクロールを再開":"自動スクロールを一時停止");toggle.setAttribute("aria-pressed",String(paused));}
function tick(now){frame=0;if(!visible||document.hidden)return;if(last&&canLoop()&&!motion.matches&&!paused&&!hover&&!focused&&!interacting&&now>=resumeAt){carry+=Math.min(now-last,100)*speed/1000;const step=Math.floor(carry);carry-=step;if(step){const span=duplicate.offsetLeft-original.offsetLeft;const next=rail.scrollLeft+step;rail.scrollLeft=span&&next>=span?next%span:next;}}else carry=0;last=now;frame=requestAnimationFrame(tick);}
function start(){if(!frame&&visible&&!document.hidden){last=0;frame=requestAnimationFrame(tick);}}
function stop(){if(frame)cancelAnimationFrame(frame);frame=0;last=0;}
async function init(){try{
 const data=await catalog.load(),latest=catalog.sortRecent(catalog.catalogVideos(data)).slice(0,limit);
 if(!latest.length){status.textContent="動画がまだありません。";return;}
 original=node("div","home-video-group");original.append(...latest.map(card));duplicate=original.cloneNode(true);duplicate.setAttribute("aria-hidden","true");duplicate.querySelectorAll("a").forEach(a=>a.tabIndex=-1);track.replaceChildren(original,duplicate);rail.hidden=false;status.hidden=true;
 syncMotion();if(typeof ResizeObserver==="function")new ResizeObserver(syncMotion).observe(rail);else addEventListener("resize",syncMotion);
 motion.addEventListener("change",syncMotion);toggle.addEventListener("click",()=>{paused=!paused;syncMotion();});
 rail.addEventListener("pointerenter",e=>{if(e.pointerType==="mouse")hover=true;});rail.addEventListener("pointerleave",e=>{if(e.pointerType==="mouse")hover=false;});rail.addEventListener("focusin",()=>focused=true);rail.addEventListener("focusout",e=>{if(!rail.contains(e.relatedTarget))focused=false;});
 rail.addEventListener("pointerdown",()=>interacting=true);const release=()=>{if(interacting){interacting=false;resumeAt=performance.now()+2500;}};addEventListener("pointerup",release);addEventListener("pointercancel",release);rail.addEventListener("wheel",()=>resumeAt=performance.now()+2500,{passive:true});
 document.addEventListener("visibilitychange",()=>document.hidden?stop():start());
 if(typeof IntersectionObserver==="function"){new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;visible?start():stop();}).observe(rail);}start();
 }catch(e){status.textContent="動画データを読み込めませんでした。動画一覧からご確認ください。";console.error(e);}}
init();
})();
