(()=>{
'use strict';
const rawData=Array.isArray(window.HATSUBOSHI_INFO)?window.HATSUBOSHI_INFO:[];
const concertRegistry=window.LIVE_EVENT_REGISTRY;
const registeredConcerts=concertRegistry?.events||[];
// For concert-date announcements, the shared concert registry is authoritative.
// Preserve editorial details (start times, application deadlines, cast, source).
const data=rawData.map(item=>{
 if(item.category!=='ライブ'||!item.eventDate)return item;
 const concert=registeredConcerts.find(e=>e.date===item.eventDate&&(
  (e.officialUrl&&item.url===e.officialUrl)||
  (e.series&&String(item.title||'').includes(e.series))||
  (e.series&&String(item.eventLabel||'').includes(e.series))
 ));
 if(!concert)return item;
 return {...item,concertId:concert.id,eventDate:concert.date,
  title:'学園アイドルマスター '+concert.series+' '+(concert.day||''),
  eventLabel:concert.series+' '+(concert.day||''),
  url:concert.officialUrl||item.url,
  eventDetail:item.eventDetail||concert.venue};
});
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safeUrl=s=>{try{const u=new URL(s,document.baseURI);return u.protocol==='https:'?esc(u.href):'#'}catch(_){return '#'}};
const castRegistry=Array.isArray(window.HATSUBOSHI_CAST)?window.HATSUBOSHI_CAST:[];
const castById=new Map(castRegistry.map(p=>[p.id,p]));
const performers=x=>{
 const legacy=Array.isArray(x.castMembers)?x.castMembers:[];
 const ids=Array.isArray(x.castIds)?x.castIds:[];
 const result=[...ids.map(id=>castById.get(id)).filter(Boolean),...legacy.map(p=>({...castRegistry.find(q=>q.name===p.name),...p}))];
 return result.filter((p,i)=>result.findIndex(q=>q.name===p.name)===i);
};
// A cast selection combines with the current category (AND), on both views.
// Multiple casts are OR-matched; categories are independently AND-matched.
const castMatches=(x,ids)=>!ids.length||performers(x).some(p=>ids.includes(p.id)||ids.some(id=>p.name===castById.get(id)?.name));
function mountCastFilter(host,onChange){
 if(!host||!castRegistry.length)return;
 host.innerHTML=`<div class="cast-filter-head"><span class="cast-filter-label">キャスト</span><span class="cast-filter-status" aria-live="polite">すべて表示</span><button type="button" class="cast-filter-reset" hidden>選択解除</button></div><div class="cast-filter-grid" role="group" aria-label="キャストで絞り込む">${castRegistry.map(p=>`<label class="cast-filter-chip"><input type="checkbox" value="${esc(p.id)}">${avatarMarkup(p)}<span class="cast-filter-name">${esc(p.name)}</span></label>`).join("")}</div>`;
 const checks=[...host.querySelectorAll("input[type=checkbox]")],status=host.querySelector(".cast-filter-status"),reset=host.querySelector("button");
 const apply=()=>{const ids=checks.filter(x=>x.checked).map(x=>x.value);checks.forEach(x=>x.closest("label").classList.toggle("is-checked",x.checked));status.textContent=ids.length?`${ids.length}人選択中`:"すべて表示";reset.hidden=!ids.length;onChange(ids)};
 checks.forEach(x=>x.addEventListener("change",apply));
 reset.addEventListener("click",()=>{checks.forEach(x=>x.checked=false);apply();checks[0]?.focus()});
}
const infoDescription=x=>{
 const names=performers(x).map(p=>p.name);
 const quoted=names.map(n=>'「'+n+'」').join('・');
 const category=x.category||'';
 const role=/ゲスト/.test(x.title+' '+(x.eventDetail||''))?'ゲスト出演':'出演';
 if(names.length&&/イベント|舞台|ライブ|ラジオ|配信|番組/.test(category))return quoted+'が'+role;
 if(names.length)return quoted+'に関する'+category+'情報';
 return x.eventDetail||'';
};
const datePattern=/^\d{4}-\d{2}-\d{2}$/;
const events=data.filter(x=>datePattern.test(x.eventDate||'')).filter(x=>!x.eventEndDate||(datePattern.test(x.eventEndDate)&&x.eventEndDate>=x.eventDate));
// Keep original range records intact; display only their actual start/end points.
const schedulePoints=events.flatMap(x=>{
 if(!x.eventEndDate||x.eventEndDate===x.eventDate)return [x];
 const deadline=x.category==="チケット"||/締切|締め切り|申込|申し込|受付|応募|募集|入金|予約|期限/.test(x.eventLabel||x.title);
 const base=(x.eventLabel||x.title).replace(/(?:\s*期限|\s*締切)$/,"").trim();
 const point=(end)=>({...x,eventDate:end?x.eventEndDate:x.eventDate,eventTime:end?x.eventEndTime:x.eventTime,eventTimeLabel:end?undefined:x.eventTimeLabel,eventEndDate:undefined,eventEndTime:undefined,eventLabel:`${base} · ${end?(deadline?"締切":"終了"):"開始"}`,_range:x});
 return [point(false),point(true)];
}).sort((a,b)=>a.eventDate.localeCompare(b.eventDate)||(a.eventTime||"").localeCompare(b.eventTime||""));
const weekday=x=>new Intl.DateTimeFormat("en",{weekday:"short",timeZone:"UTC"}).format(new Date(x+"T00:00:00Z"));
const today=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Tokyo',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
const formatDate=s=>String(s).replaceAll('-','.');
const info=document.querySelector('[data-info-list]');
const infoFilter=document.querySelector('[data-info-filter]');
if(info){
 const items=data.filter(x=>!x.scheduleOnly).sort((a,b)=>(b.date||'').localeCompare(a.date||''));
 const isHome=document.body.classList.contains('home-page');
 let activeCategory='all',activeInfoCast=[];
 const renderInfo=()=>{
  const filtered=items.filter(x=>(activeCategory==='all'||x.category===activeCategory)&&castMatches(x.newsCastIds?{...x,castIds:x.newsCastIds}:x,activeInfoCast));
  const visible=(isHome?filtered.slice(0,4):filtered).map(x=>x.newsCastIds?{...x,castIds:x.newsCastIds}:x);
  info.innerHTML=visible.length?visible.map(x=>`<a class="news-row" href="${safeUrl(x.url)}" ${/^https?:\/\//i.test(x.url)?'target="_blank" rel="noopener noreferrer"':''}><span class="news-date">${esc(x.date).replaceAll('-','.')}${/^([01]\\d|2[0-3]):[0-5]\\d$/.test(x.publishedTime||'')?`<small class="news-published-time">${esc(x.publishedTime)} JST</small>`:''}</span><span class="news-tag">${esc(x.category)}</span><span class="news-title">${esc(x.title)}${infoDescription(x)?`<span class="news-description">${esc(infoDescription(x))}</span>`:""}${!isHome&&performers(x).length?`<span class="news-cast-summary" aria-label="${esc(performers(x).map(p=>p.name).join("・"))}">${performers(x).slice(0,6).map(p=>avatarMarkup(p)).join("")}${performers(x).length>6?`<span class="news-cast-more">+${performers(x).length-6}</span>`:""}</span>`:""}</span><span class="news-arrow" aria-hidden="true">↗</span></a>`).join(''):'<p class="feed-empty">該当するお知らせはありません。</p>';
 };
 if(infoFilter&&!isHome){
  const categories=[...new Set(items.map(x=>x.category).filter(Boolean))];
  infoFilter.innerHTML=[['all','すべて'],...categories.map(x=>[x,x])].map(([key,label],i)=>`<button type="button" class="info-filter-button${i===0?' is-active':''}" data-info-category="${esc(key)}" aria-pressed="${i===0}">${esc(label)}</button>`).join('');
  infoFilter.addEventListener('click',e=>{
   const button=e.target.closest('[data-info-category]');if(!button)return;
   activeCategory=button.dataset.infoCategory;
   infoFilter.querySelectorAll('[data-info-category]').forEach(x=>{const active=x===button;x.classList.toggle('is-active',active);x.setAttribute('aria-pressed',String(active))});
   renderInfo();
  });
 }
 mountCastFilter(document.querySelector('[data-info-cast-filter]'),id=>{activeInfoCast=id;renderInfo()});
 renderInfo();
}
function rangeLabel(x){const start=`${formatDate(x.eventDate)}${x.eventTime?' '+(x.eventTimeLabel||x.eventTime):''}`;if(x._range){const r=x._range;return `${start} ｜ 期間：${formatDate(r.eventDate)}〜${formatDate(r.eventEndDate)}`}return x.eventEndDate?`${start} 〜 ${formatDate(x.eventEndDate)}${x.eventEndTime?' '+x.eventEndTime:''}`:start}
function avatarMarkup(p){
 const image=p.icon||'';
 return `<span class="performer-avatar" title="${esc(p.name)}"><span aria-hidden="true">${esc((p.name||"？").slice(0,1))}</span>${image?`<img src="${safeUrl(image)}" alt="${esc(p.name)}" loading="lazy" onerror="this.hidden=true">`:''}</span>`;
}
function performerMarkup(x){
 const people=performers(x);if(!people.length)return "";
 return `<div class="event-cast" aria-label="出演キャスト">${people.map(p=>{
  const destination=safeUrl(p.url||p.xUrl||"#"),external=/^https:\/\//i.test(p.url||p.xUrl||"");
  return `<a class="event-performer" href="${destination}" ${external?'target="_blank" rel="noopener noreferrer"':""} title="${esc(p.name)}（${esc(p.role||"出演")}）">${avatarMarkup(p)}<span class="performer-name">${esc(p.name)}</span></a>`;
 }).join("")}</div>`;
}
function eventCard(x,compact=false){
 const external=/^https?:\/\//i.test(x.url||""),target=external?'target="_blank" rel="noopener noreferrer"':'';
 const home=document.body.classList.contains('home-page');
 return `<article class="event-row${compact?" is-compact":""}"><span class="event-date"><small>${weekday(x.eventDate)}</small><b>${esc(home?x.eventDate.slice(5).replace("-","."):x.eventDate.slice(8,10))}</b></span><div class="event-copy"><span class="event-tags"><span class="news-tag">${esc(x.category||"予定")}</span>${x.status?`<span class="event-status">${esc(x.status)}</span>`:""}</span><a class="event-main-link" href="${safeUrl(x.url)}" ${target}><strong>${esc(x.eventLabel||x.title)}</strong></a><small>${esc(rangeLabel(x))}</small>${x.eventDetail?`<small>${esc(x.eventDetail)}</small>`:""}${performerMarkup(x)}</div><a class="news-arrow event-open" href="${safeUrl(x.url)}" ${target} aria-label="${esc(x.eventLabel||x.title)}の詳細">↗</a></article>`;
}
function calendarEventMarkup(x,key){
 const people=performers(x);
 const timeText=x.eventTimeLabel||x.eventTime||"";
 return `<span class="calendar-entry" data-category="${esc(x.category||"予定")}" title="${esc(x.eventLabel||x.title)}${people.length?"｜"+esc(people.map(p=>p.name).join("・")):""}"><span class="calendar-entry-meta"><span class="calendar-entry-category">${esc(x.category||"予定")}</span>${timeText?`<span class="calendar-entry-time">${esc(timeText)}</span>`:''}</span><span class="calendar-entry-title">${x.status?`<span class="calendar-status">${esc(x.status)} · </span>`:""}${esc(x.eventLabel||x.title)}</span>${people.length?`<span class="calendar-avatars">${people.map(p=>avatarMarkup(p)).join("")}</span>`:''}</span>`;
}
const schedule=document.querySelector("[data-event-list]");
const calendar=document.querySelector("[data-calendar]");
const eventFilter=document.querySelector("[data-event-filter]");
const upcomingEvents=schedulePoints.filter(x=>x.eventDate>=today);
let activeEventCategory="all",activeEventCast=[];
const eventMatches=x=>(activeEventCategory==="all"||x.category===activeEventCategory)&&castMatches(x,activeEventCast);
const selectedEventsList=()=>upcomingEvents.filter(eventMatches);
const renderScheduleList=()=>{
 if(!schedule)return;
 const list=selectedEventsList();
 if(document.body.classList.contains("home-page")){
  const homeList=[...list].sort((a,b)=>(a.eventDate<today)-(b.eventDate<today)||a.eventDate.localeCompare(b.eventDate)||(a.eventTime||'').localeCompare(b.eventTime||'')).slice(0,5);
  schedule.innerHTML=homeList.length?homeList.map(x=>eventCard(x,true)).join(""):'<p class="feed-empty">予定はありません。</p>';return;
 }
 schedule.innerHTML=list.length?[...new Set(list.map(x=>x.eventDate.slice(0,7)))].map(monthKey=>{
  const [year,month]=monthKey.split("-");
  const monthItems=list.filter(x=>x.eventDate.startsWith(monthKey));
  return `<section class="event-month-group"><header class="event-month-heading"><span class="event-month-number">${month}</span><span class="event-month-meta"><b>${year}</b><small>${month}月の予定</small></span><span class="event-month-count">${monthItems.length}件</span></header><div class="event-month-items">${monthItems.map(x=>eventCard(x)).join("")}</div></section>`;
 }).join(""):"<p class=\"feed-empty\">該当する予定はありません。</p>";
};
renderScheduleList();
if(eventFilter){
 const categories=[...new Set(schedulePoints.map(x=>x.category).filter(Boolean))];
 eventFilter.innerHTML=[["all","すべて"],...categories.map(x=>[x,x])].map(([key,label],i)=>`<button type="button" class="info-filter-button${i===0?" is-active":""}" data-event-category="${esc(key)}" aria-pressed="${i===0}">${esc(label)} <small>${key==="all"?upcomingEvents.length:upcomingEvents.filter(x=>x.category===key).length}</small></button>`).join("");
 eventFilter.addEventListener("click",e=>{
  const button=e.target.closest("[data-event-category]");if(!button)return;
  activeEventCategory=button.dataset.eventCategory;
  eventFilter.querySelectorAll("[data-event-category]").forEach(x=>{const active=x===button;x.classList.toggle("is-active",active);x.setAttribute("aria-pressed",String(active))});
  renderScheduleList();
  if(calendar)render();
 });
}
// Count labels follow the selected cast, even while another category is active.
mountCastFilter(document.querySelector("[data-event-cast-filter]"),id=>{
 activeEventCast=id;
 if(eventFilter)eventFilter.querySelectorAll("[data-event-category]").forEach(button=>{
   const category=button.dataset.eventCategory;
   button.querySelector("small").textContent=String(upcomingEvents.filter(x=>castMatches(x,activeEventCast)&&(category==="all"||category===x.category)).length);
 });
 renderScheduleList();if(calendar)render();
});
const scheduleSwitch=document.querySelector('[data-schedule-switch]');
if(scheduleSwitch){
 scheduleSwitch.addEventListener('click',e=>{
  const button=e.target.closest('[data-schedule-view]');if(!button)return;
  const view=button.dataset.scheduleView;
  scheduleSwitch.querySelectorAll('[data-schedule-view]').forEach(x=>{const active=x===button;x.classList.toggle('is-active',active);x.setAttribute('aria-pressed',String(active))});
  document.querySelectorAll('[data-schedule-panel]').forEach(panel=>{const active=panel.dataset.schedulePanel===view;panel.hidden=!active;panel.classList.toggle('is-active',active)});
 });
}
if(!calendar)return;
let year=Number(today.slice(0,4)),month=Number(today.slice(5,7))-1,selected=today;
const dateKey=(y,m,d)=>`${String(y).padStart(4,'0')}-${String(m+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
const belongs=(x,key)=>x.eventDate===key;
function render(){
 const first=(new Date(Date.UTC(year,month,1)).getUTCDay()+6)%7, days=new Date(Date.UTC(year,month+1,0)).getUTCDate();
 const visibleEvents=schedulePoints.filter(eventMatches);
 const scrollLeft=calendar.querySelector(".calendar-table-scroll")?.scrollLeft||0;
 let cells=Array.from({length:first},()=>'<span class="calendar-blank" aria-hidden="true"></span>').join('');
 for(let day=1;day<=days;day++){
  const key=dateKey(year,month,day), matched=visibleEvents.filter(x=>belongs(x,key)),isSelected=key===selected,isToday=key===today;
  cells+=`<button type="button" class="calendar-day${isSelected?' is-selected':''}${isToday?' is-today':''}${matched.length?' has-events':''}" data-date="${key}" aria-pressed="${isSelected}" aria-label="${year}年${month+1}月${day}日${matched.length?'、予定'+matched.length+'件':''}${isToday?'、今日':''}"><span class="calendar-date-number">${day}</span><span class="calendar-entries">${matched.map(x=>calendarEventMarkup(x,key)).join("")}</span></button>`;
 }
 const trailing=(7-(first+days)%7)%7;
 cells+=Array.from({length:trailing},()=>'<span class="calendar-blank" aria-hidden="true"></span>').join('');
 const selectedEvents=visibleEvents.filter(x=>belongs(x,selected)).sort((a,b)=>a.eventDate.localeCompare(b.eventDate));
 calendar.innerHTML=`<div class="calendar-card"><div class="calendar-bar"><div class="calendar-title"><h3>${year}<em>.</em>${String(month+1).padStart(2,'0')}</h3></div><div class="calendar-controls"><button type="button" data-calendar-prev aria-label="前の月">‹</button><button type="button" class="calendar-today" data-calendar-today>今日</button><button type="button" data-calendar-next aria-label="次の月">›</button></div></div><div class="calendar-table-scroll" tabindex="0" aria-label="月間カレンダー"><div class="calendar-week" aria-hidden="true"><span>MON</span><span>TUE</span><span>WED</span><span>THU</span><span>FRI</span><span>SAT</span><span>SUN</span></div><div class="calendar-grid">${cells}</div></div><div class="calendar-selected" aria-live="polite"><div class="calendar-selected-head"><h4>${esc(formatDate(selected))}</h4><span>${selectedEvents.length} EVENTS</span></div><div>${selectedEvents.length?selectedEvents.map(x=>eventCard(x,true)).join(''):'<p class="calendar-empty">この日の予定はありません</p>'}</div></div></div>`;
 const scroll=calendar.querySelector(".calendar-table-scroll");if(scroll)scroll.scrollLeft=scrollLeft;
}
calendar.addEventListener('click',e=>{
 const date=e.target.closest('[data-date]');if(date){selected=date.dataset.date;render();calendar.querySelector(`[data-date="${selected}"]`)?.focus();return}
 const previous=e.target.closest('[data-calendar-prev]'),next=e.target.closest('[data-calendar-next]'),goToday=e.target.closest('[data-calendar-today]');if(!previous&&!next&&!goToday)return;
 if(goToday){year=Number(today.slice(0,4));month=Number(today.slice(5,7))-1;selected=today}else{const d=new Date(Date.UTC(year,month+(previous?-1:1),1));year=d.getUTCFullYear();month=d.getUTCMonth();selected=dateKey(year,month,1)}
 render();calendar.querySelector(previous?'[data-calendar-prev]':next?'[data-calendar-next]':'[data-calendar-today]')?.focus();
});
render();
})();
