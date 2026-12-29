(()=>{
'use strict';
const rawData=Array.isArray(window.HATSUBOSHI_INFO)?window.HATSUBOSHI_INFO:[];
const concertRegistry=window.LIVE_EVENT_REGISTRY;
const registeredConcerts=concertRegistry?.events||[];
// For concert-date announcements, the shared concert registry is authoritative.
// Preserve editorial details (start times, application deadlines, cast, source).
const canonicalData=rawData.map(item=>{
 if(item.category!=='ライブ'||!item.eventDate)return item;
 const concert=(item.concertId&&concertRegistry?.get(item.concertId))||registeredConcerts.find(e=>e.date===item.eventDate&&(
  (e.officialUrl&&item.url===e.officialUrl)||
  (e.series&&String(item.title||'').includes(e.series))||
  (e.series&&String(item.eventLabel||'').includes(e.series))
 ));
 if(!concert)return item;
 return {...item,concertId:concert.id,eventDate:concert.date,
  title:'学園アイドルマスター '+concert.series+' '+(concert.day||''),
  eventLabel:concert.series+' '+(concert.day||''),
  url:concert.officialUrl||item.url,castIds:concert.castIds?.length?concert.castIds:item.castIds,
  eventDetail:item.eventDetail||concert.venue};
});
// Registry entries with no editorial news still appear in the schedule.
const data=[...canonicalData,...registeredConcerts.filter(e=>!e.actualSetlistVerified&&!canonicalData.some(x=>x.concertId===e.id)).map(e=>({concertId:e.id,eventId:e.id,category:'ライブ',title:'学園アイドルマスター '+e.series+' '+e.day,eventLabel:e.series+' '+e.day,eventDate:e.date,url:e.officialUrl,eventDetail:e.venue,castIds:e.castIds||[],scheduleOnly:true,registrationIds:[],registrationCoverage:'pending'}))];
const model=window.HATSUBOSHI_SCHEDULE;
const applications=model.applications(data);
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
 const cast=names.filter(n=>!String(x.title||'').includes(n));
 const detail=x.eventDetail||'';
 const actual=cast.length?cast.join('・'):'';
 return [actual?('関連キャスト '+actual):'',detail].filter(Boolean).join('　');
};
const schedulePoints=model.points(data);
const weekday=x=>new Intl.DateTimeFormat("en",{weekday:"short",timeZone:"UTC"}).format(new Date(x+"T00:00:00Z"));
const today=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Tokyo',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
const formatDate=s=>String(s).replaceAll('-','.');
const info=document.querySelector('[data-info-list]');
const infoFilter=document.querySelector('[data-info-filter]');
if(info){
 let items=data.filter(x=>!x.scheduleOnly).sort((a,b)=>(b.date||'').localeCompare(a.date||''));
 const isHome=document.body.classList.contains('home-page');
 let activeCategory='all',activeInfoCast=[];
 const renderInfo=()=>{
  const filtered=items.filter(x=>(activeCategory==='all'||x.category===activeCategory)&&castMatches(x.newsCastIds?{...x,castIds:x.newsCastIds}:x,activeInfoCast));
  const visible=(isHome?filtered.slice(0,4):filtered).map(x=>x.newsCastIds?{...x,castIds:x.newsCastIds}:x);
  info.innerHTML=visible.length?visible.map(x=>`<a class="news-row" href="${safeUrl(x.url)}" ${/^https?:\/\//i.test(x.url)?'target="_blank" rel="noopener noreferrer"':''}><span class="news-date">${esc(x.date).replaceAll('-','.')}${/^([01]\d|2[0-3]):[0-5]\d$/.test(x.publishedTime||'')?`<small class="news-published-time">${esc(x.publishedTime)} JST</small>`:''}</span><span class="news-tag">${esc(x.category)}</span><span class="news-title">${esc(x.title)}${infoDescription(x)?`<span class="news-description">${esc(infoDescription(x))}</span>`:""}${!isHome&&performers(x).length?`<span class="news-cast-summary" aria-label="${esc(performers(x).map(p=>p.name).join("・"))}">${performers(x).slice(0,6).map(p=>avatarMarkup(p)).join("")}${performers(x).length>6?`<span class="news-cast-more">+${performers(x).length-6}</span>`:""}</span>`:""}</span><span class="news-arrow" aria-hidden="true">↗</span></a>`).join(''):'<p class="feed-empty">該当するお知らせはありません。</p>';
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
 // Editorial publication notices are derived from the article catalog, never duplicated by hand.
 fetch('editorial/articles.json',{cache:'no-cache'}).then(response=>{if(!response.ok)throw Error('Article catalog unavailable');return response.json();}).then(catalog=>{
  if(!Array.isArray(catalog.articles))return;
  const notices=catalog.articles.filter(a=>a.id&&a.title&&/^\\d{4}-\\d{2}-\\d{2}$/.test(a.publishedAt||'')).map(a=>({
   date:a.publishedAt,category:'記事',title:'【記事公開】'+a.title,
   url:'editorial-article.html?id='+encodeURIComponent(a.id),
   eventDetail:a.summary||'',articleId:a.id
  }));
  items=[...data.filter(x=>!x.scheduleOnly),...notices].sort((a,b)=>(b.date||'').localeCompare(a.date||''));
  if(infoFilter&&!isHome){
   const current=[...infoFilter.querySelectorAll('[data-info-category]')].map(x=>x.dataset.infoCategory);
   for(const category of [...new Set(notices.map(x=>x.category))])if(!current.includes(category)){
    const b=document.createElement('button');b.type='button';b.className='info-filter-button';b.dataset.infoCategory=category;b.setAttribute('aria-pressed','false');b.textContent=category;infoFilter.append(b);
   }
  }
  renderInfo();
 }).catch(error=>console.warn('Editorial news unavailable:',error));
}
function rangeLabel(x){if(x._registrationPhase){const r=x._range;return registrationDate(r,x._registrationPhase==="締切"?"end":"start")}const start=`${formatDate(x.eventDate)}${x.eventTime?' '+(x.eventTimeLabel||x.eventTime):''}`;if(x._range){const r=x._range;return `${start} ｜ 期間：${formatDate(r.eventDate)}〜${formatDate(r.eventEndDate)}`}return x.eventEndDate?`${start} 〜 ${formatDate(x.eventEndDate)}${x.eventEndTime?' '+x.eventEndTime:''}`:start}
function avatarMarkup(p,character=false){
 const image=(character?p.characterIcon||p.icon:p.icon||p.characterIcon)||'';
 return `<span class="performer-avatar" title="${esc(p.name)}"><span aria-hidden="true">${esc((p.name||"？").slice(0,1))}</span>${image?`<img src="${safeUrl(image)}" alt="${esc(p.name)}" loading="lazy" onerror="this.hidden=true">`:''}</span>`;
}
function performerMarkup(x){
 const people=performers(x);if(!people.length)return "";
 return `<div class="event-cast" aria-label="出演キャスト">${people.map(p=>{
  const destination=safeUrl(p.url||p.xUrl||"#"),external=/^https:\/\//i.test(p.url||p.xUrl||"");
  return `<a class="event-performer" href="${destination}" ${external?'target="_blank" rel="noopener noreferrer"':""} title="${esc(p.name)}（${esc(p.role||"出演")}）">${avatarMarkup(p)}<span class="performer-name">${esc(p.name)}</span></a>`;
 }).join("")}</div>`;
}
function registrationDate(x,which){
 const end=which==='end';
 const date=x.deadlineOnly?(end?x.eventDate:null):(end?x.eventEndDate:x.eventDate);
 const time=x.deadlineOnly?(end?x.eventTime:null):(end?x.eventEndTime:x.eventTime);
 return date?formatDate(date)+(time?' '+time:''):'未確認';
}
function registrationState(x){
 const now=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Tokyo',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date());
 const start=x.deadlineOnly?null:x.eventDate&&(x.eventDate+' '+(x.eventTime||'00:00'));
 const end=(x.deadlineOnly?x.eventDate:x.eventEndDate);
 const endTime=(x.deadlineOnly?x.eventTime:x.eventEndTime);
 if(end&&(end<today||end===today&&endTime&&now>(end+' '+endTime)))return '受付期間終了';
 if(start&&now<start)return '受付開始前';
 if(!start||!end)return '受付状況を公式確認';
 return '受付期間中';
}
function relatedMarkup(x){return (x.relatedUrls||[]).map(link=>`<a class="registration-related" href="${safeUrl(link.url)}" target="_blank" rel="noopener noreferrer">${esc(link.label)} ↗</a>`).join("")}
function registrationRound(x){
 const state=registrationState(x);return `<div class="registration-round"><div class="registration-round-head"><a href="${safeUrl(x.url)}" target="_blank" rel="noopener noreferrer">${esc(x.eventLabel||x.title)} ↗</a><span class="registration-state" data-state="${esc(state)}">${esc(state)}</span></div><div class="registration-dates"><span><small>${esc(x.registrationKind||'申込')}開始</small><b>${esc(registrationDate(x,'start'))}</b></span><span><small>${esc(x.registrationKind||'申込')}締切</small><b>${esc(registrationDate(x,'end'))}</b></span></div>${relatedMarkup(x)}</div>`;
}
function registrationMarkup(x){
 if(x.registrationId||!Array.isArray(x.registrationIds)&&!model.isEvent(x))return '';
 const rounds=applications.forEvent(x);
 return `<details class="registration-details"><summary>申込日程 ${rounds.length?rounds.length+'枠':'確認中'}<span>${x.registrationCoverage==='complete'?'':'追加受付・未確認日程は引き続き確認'}</span></summary><div class="registration-rounds">${rounds.length?rounds.map(registrationRound).join(''):'<p class="feed-note">申込開始・締切は公式情報を確認中です。</p>'}</div></details>`;
}
function eventCard(x,compact=false){
 const external=/^https?:\/\//i.test(x.url||""),target=external?'target="_blank" rel="noopener noreferrer"':'';
 const home=document.body.classList.contains('home-page');
 return `<article class="event-row${compact?" is-compact":""}"><span class="event-date"><small>${weekday(x.eventDate)}</small><b>${esc(home?x.eventDate.slice(5).replace("-","."):x.eventDate.slice(8,10))}</b></span><div class="event-copy"><span class="event-tags"><span class="news-tag">${esc(x.category||"予定")}</span>${x.status?`<span class="event-status">${esc(x.status)}</span>`:""}</span><a class="event-main-link" href="${safeUrl(x.url)}" ${target}><strong>${esc(x.eventLabel||x.title)}</strong></a><small>${esc(rangeLabel(x))}</small>${x.eventDetail?`<small>${esc(x.eventDetail)}</small>`:""}${performerMarkup(x)}${!home?relatedMarkup(x)+registrationMarkup(x):""}</div><a class="news-arrow event-open" href="${safeUrl(x.url)}" ${target} aria-label="${esc(x.eventLabel||x.title)}の詳細">↗</a></article>`;
}
function calendarEventMarkup(x,key){
 const people=performers(x);
 const timeText=x.eventTimeLabel||x.eventTime||"";
 return `<span class="calendar-entry" data-category="${esc(x.category||"予定")}" title="${esc(x.eventLabel||x.title)}${people.length?"｜"+esc(people.map(p=>p.name).join("・")):""}"><span class="calendar-entry-meta"><span class="calendar-entry-category">${esc(x.category||"予定")}</span>${timeText?`<span class="calendar-entry-time">${esc(timeText)}</span>`:''}</span><span class="calendar-entry-title">${x.status?`<span class="calendar-status">${esc(x.status)} · </span>`:""}${esc(x.eventLabel||x.title)}</span>${people.length?`<span class="calendar-avatars">${people.map(p=>avatarMarkup(p,true)).join("")}</span>`:''}</span>`;
}
const schedule=document.querySelector("[data-event-list]");
const calendar=document.querySelector("[data-calendar]");
const eventFilter=document.querySelector("[data-event-filter]");
const upcomingEvents=schedulePoints.filter(x=>x.eventDate>=today);
let activeEventCategory="all",activeEventCast=[];
const eventMatches=x=>(activeEventCategory==="all"||x.category===activeEventCategory)&&castMatches(x,activeEventCast);
const selectedEventsList=()=>upcomingEvents.filter(eventMatches);
const applicationPanel=document.querySelector('[data-application-list]');
const programPanel=document.querySelector('[data-program-list]');
function renderExtras(){
 if(applicationPanel){
  const eligible=applications.events.filter(x=>x.eventDate>=today&&castMatches(x,activeEventCast)&&(activeEventCategory==='all'||activeEventCategory==='チケット'||x.category===activeEventCategory));
  const sales=data.filter(x=>model.isRegistration(x)&&!applications.linked.has(x.registrationId)&&(x.eventEndDate||x.eventDate)>=today&&castMatches(x,activeEventCast)&&(activeEventCategory==='all'||activeEventCategory==='チケット'||x.category===activeEventCategory));
  const rank=x=>{const r=applications.forEvent(x),end=r.map(y=>y.eventEndDate||(y.deadlineOnly?y.eventDate:null)).filter(s=>s&&s>=today).sort()[0];return end||x.eventDate};
  applicationPanel.innerHTML=[...eligible].sort((a,b)=>rank(a).localeCompare(rank(b))).map(x=>`<section class="registration-overview"><div class="registration-round-head"><a href="${safeUrl(x.url)}" target="_blank" rel="noopener noreferrer">${esc(x.eventLabel||x.title)} ↗</a><span class="registration-event-date">${esc(formatDate(x.eventDate))} 開催</span></div>${performerMarkup(x)}<div class="registration-rounds">${applications.forEvent(x).map(registrationRound).join('')||'<p class="feed-note">申込開始・締切は確認中です。</p>'}</div>${x.registrationCoverage==='complete'?'':'<small class="registration-review">追加受付・未確認の日付は継続調査中</small>'}</section>`).join('')+sales.map(x=>`<section class="registration-overview">${performerMarkup(x)}${registrationRound(x)}</section>`).join('')||'<p class="feed-empty">該当する申込予定はありません。</p>';
 }
 if(programPanel){
  const people=castRegistry.filter(p=>!activeEventCast.length||activeEventCast.includes(p.id));
  programPanel.innerHTML=people.map(p=>`<section class="program-card"><div class="program-person">${avatarMarkup(p)}<b>${esc(p.name)}</b><a href="${safeUrl(p.xUrl)}" target="_blank" rel="noopener noreferrer">公式X ↗</a></div><ul>${(p.programs||[]).map(b=>`<li><a href="${safeUrl(b.url)}" target="_blank" rel="noopener noreferrer">${esc(b.name)} ↗</a><small>${b.confidence==='official'?'公式リンク':'確認候補'}</small></li>`).join('')||'<li>個人番組の公式情報を調査中</li>'}</ul></section>`).join('');
 }
}
const renderScheduleList=()=>{
 renderExtras();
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
