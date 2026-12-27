(()=>{
'use strict';
const data=Array.isArray(window.HATSUBOSHI_INFO)?window.HATSUBOSHI_INFO:[];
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
const castMatches=(x,id)=>id==="all"||performers(x).some(p=>p.id===id||p.name===castById.get(id)?.name);
function mountCastFilter(host,onChange){
 if(!host||!castRegistry.length)return;
 host.innerHTML=`<label class="cast-filter-label" for="cast-filter-select">キャスト</label><div class="cast-filter-control"><span class="cast-filter-picture" aria-hidden="true">♙</span><select id="cast-filter-select" aria-label="キャストで絞り込む"><option value="all">すべてのキャスト</option>${castRegistry.map(p=>`<option value="${esc(p.id)}">${esc(p.name)}</option>`).join("")}</select><span class="cast-filter-chevron" aria-hidden="true">⌄</span></div><button type="button" class="cast-filter-reset" hidden>解除</button>`;
 const select=host.querySelector("select"),preview=host.querySelector(".cast-filter-picture"),reset=host.querySelector("button");
 const apply=()=>{const p=castById.get(select.value);preview.innerHTML=p?avatarMarkup(p,true):"♙";reset.hidden=!p;onChange(select.value)};
 select.addEventListener("change",apply);reset.addEventListener("click",()=>{select.value="all";apply();select.focus()});
}
const datePattern=/^\d{4}-\d{2}-\d{2}$/;
const events=data.filter(x=>datePattern.test(x.eventDate||'')).filter(x=>!x.eventEndDate||(datePattern.test(x.eventEndDate)&&x.eventEndDate>=x.eventDate));
const eventEnd=x=>x.eventEndDate||x.eventDate;
const weekday=x=>new Intl.DateTimeFormat("en",{weekday:"short",timeZone:"UTC"}).format(new Date(x+"T00:00:00Z"));
const today=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Tokyo',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
const formatDate=s=>String(s).replaceAll('-','.');
const info=document.querySelector('[data-info-list]');
const infoFilter=document.querySelector('[data-info-filter]');
if(info){
 const items=data.filter(x=>!x.scheduleOnly).sort((a,b)=>(b.date||'').localeCompare(a.date||''));
 const isHome=document.body.classList.contains('home-page');
 let activeCategory='all',activeInfoCast='all';
 const renderInfo=()=>{
  const filtered=items.filter(x=>(activeCategory==='all'||x.category===activeCategory)&&castMatches(x.newsCastIds?{...x,castIds:x.newsCastIds}:x,activeInfoCast));
  const visible=(isHome?filtered.slice(0,4):filtered).map(x=>x.newsCastIds?{...x,castIds:x.newsCastIds}:x);
  info.innerHTML=visible.length?visible.map(x=>`<a class="news-row" href="${safeUrl(x.url)}" ${/^https?:\/\//i.test(x.url)?'target="_blank" rel="noopener noreferrer"':''}><span class="news-date">${esc(x.date).replaceAll('-','.')}${x.dateKind==="確認日"?'<small class="news-date-kind">確認</small>':""}</span><span class="news-tag">${esc(x.category)}</span><span class="news-title">${esc(x.title)}${!isHome&&performers(x).length?`<span class="news-cast-summary" aria-label="${esc(performers(x).map(p=>p.name).join("・"))}">${performers(x).slice(0,6).map(p=>avatarMarkup(p,true)).join("")}${performers(x).length>6?`<span class="news-cast-more">+${performers(x).length-6}</span>`:""}</span>`:""}</span><span class="news-arrow" aria-hidden="true">↗</span></a>`).join(''):'<p class="feed-empty">該当するお知らせはありません。</p>';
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
function rangeLabel(x){const start=`${formatDate(x.eventDate)}${x.eventTime?' '+(x.eventTimeLabel||x.eventTime):''}`;return x.eventEndDate?`${start} 〜 ${formatDate(x.eventEndDate)}${x.eventEndTime?' '+x.eventEndTime:''}`:start}
function avatarMarkup(p,useCharacter=false){
 const image=useCharacter?(p.characterIcon||p.icon):p.icon;
 return `<span class="performer-avatar" title="${esc(p.name)}"><span aria-hidden="true">${esc((p.name||"？").slice(0,1))}</span>${image?`<img src="${safeUrl(image)}" alt="${esc(p.name)}" loading="lazy" data-fallback="${!useCharacter&&p.characterIcon?safeUrl(p.characterIcon):''}" onerror="if(this.dataset.fallback&&this.dataset.fallback!==this.src){this.src=this.dataset.fallback;this.dataset.fallback=''}else{this.hidden=true}">`:''}</span>`;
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
 const time=x.eventDate===key?(x.eventTimeLabel||x.eventTime):(x.eventEndDate===key?x.eventEndTime:"");
 const ongoing=x.eventEndDate&&x.eventEndDate!==x.eventDate&&key!==x.eventDate&&key!==x.eventEndDate;
 const timeText=ongoing?'開催中':time?(x.eventEndDate===key&&x.eventDate!==key?time+' 終了':time):'';
 return `<span class="calendar-entry" data-category="${esc(x.category||"予定")}" title="${esc(x.eventLabel||x.title)}${people.length?"｜"+esc(people.map(p=>p.name).join("・")):""}"><span class="calendar-entry-meta"><span class="calendar-entry-category">${esc(x.category||"予定")}</span>${timeText?`<span class="calendar-entry-time">${esc(timeText)}</span>`:''}</span><span class="calendar-entry-title">${x.status?`<span class="calendar-status">${esc(x.status)} · </span>`:""}${esc(x.eventLabel||x.title)}</span>${people.length?`<span class="calendar-avatars">${people.map(p=>avatarMarkup(p,true)).join("")}</span>`:''}</span>`;
}
const schedule=document.querySelector("[data-event-list]");
const calendar=document.querySelector("[data-calendar]");
const eventFilter=document.querySelector("[data-event-filter]");
const upcomingEvents=events.filter(x=>eventEnd(x)>=today).sort((a,b)=>a.eventDate.localeCompare(b.eventDate)||(a.eventTime||"").localeCompare(b.eventTime||""));
let activeEventCategory="all",activeEventCast="all";
const selectedEventsList=()=>upcomingEvents.filter(x=>(activeEventCategory==="all"||x.category===activeEventCategory)&&castMatches(x,activeEventCast));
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
 const categories=[...new Set(upcomingEvents.map(x=>x.category).filter(Boolean))];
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
const belongs=(x,key)=>x.eventDate<=key&&key<=eventEnd(x);
function render(){
 const first=(new Date(Date.UTC(year,month,1)).getUTCDay()+6)%7, days=new Date(Date.UTC(year,month+1,0)).getUTCDate();
 const monthStart=dateKey(year,month,1),monthEnd=dateKey(year,month,days);
 const visibleEvents=selectedEventsList();
 const scrollLeft=calendar.querySelector(".calendar-table-scroll")?.scrollLeft||0;
 // Long campaigns belong in a month strip; repeating the same campaign every day hides actual appearances.
 const longCampaign=x=>["ガシャ","ポップアップ","チケット","ゲームイベント","キャンペーン"].includes(x.category)&&x.eventEndDate&&((Date.parse(x.eventEndDate)-Date.parse(x.eventDate))/86400000)>6;
 const monthCampaigns=visibleEvents.filter(x=>longCampaign(x)&&x.eventDate<=monthEnd&&eventEnd(x)>=monthStart);
 const campaignStrip=monthCampaigns.length?`<div class="calendar-campaigns" aria-label="今月の開催期間"><span class="calendar-campaign-label">開催期間</span>${monthCampaigns.map(x=>`<a class="calendar-campaign" href="${safeUrl(x.url)}" target="_blank" rel="noopener noreferrer"><span class="news-tag">${esc(x.category)}</span><strong>${esc(x.eventLabel||x.title)}</strong><span>${esc(rangeLabel(x))}</span> ↗</a>`).join("")}</div>`:"";
 let cells=Array.from({length:first},()=>'<span class="calendar-blank" aria-hidden="true"></span>').join('');
 for(let day=1;day<=days;day++){
  const key=dateKey(year,month,day), matched=visibleEvents.filter(x=>belongs(x,key)&&(!longCampaign(x)||x.eventDate===key||eventEnd(x)===key)),isSelected=key===selected,isToday=key===today;
  cells+=`<button type="button" class="calendar-day${isSelected?' is-selected':''}${isToday?' is-today':''}${matched.length?' has-events':''}" data-date="${key}" aria-pressed="${isSelected}" aria-label="${year}年${month+1}月${day}日${matched.length?'、予定'+matched.length+'件':''}${isToday?'、今日':''}"><span class="calendar-date-number">${day}</span><span class="calendar-entries">${matched.map(x=>calendarEventMarkup(x,key)).join("")}</span></button>`;
 }
 const trailing=(7-(first+days)%7)%7;
 cells+=Array.from({length:trailing},()=>'<span class="calendar-blank" aria-hidden="true"></span>').join('');
 const selectedEvents=visibleEvents.filter(x=>belongs(x,selected)).sort((a,b)=>a.eventDate.localeCompare(b.eventDate));
 calendar.innerHTML=`<div class="calendar-card"><div class="calendar-bar"><div class="calendar-title"><h3>${year}<em>.</em>${String(month+1).padStart(2,'0')}</h3></div><div class="calendar-controls"><button type="button" data-calendar-prev aria-label="前の月">‹</button><button type="button" class="calendar-today" data-calendar-today>今日</button><button type="button" data-calendar-next aria-label="次の月">›</button></div></div>${campaignStrip}<div class="calendar-table-scroll" tabindex="0" aria-label="月間カレンダー"><div class="calendar-week" aria-hidden="true"><span>MON</span><span>TUE</span><span>WED</span><span>THU</span><span>FRI</span><span>SAT</span><span>SUN</span></div><div class="calendar-grid">${cells}</div></div><div class="calendar-selected" aria-live="polite"><div class="calendar-selected-head"><h4>${esc(formatDate(selected))}</h4><span>${selectedEvents.length} EVENTS</span></div><div>${selectedEvents.length?selectedEvents.map(x=>eventCard(x,true)).join(''):'<p class="calendar-empty">この日の予定はありません</p>'}</div></div></div>`;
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
