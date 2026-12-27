/* Shared, pure schedule projection. Data stays in news-data.js; views never duplicate dates. */
(function(root){
 'use strict';
 const validDate=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&!Number.isNaN(Date.parse(s))&&new Date(s+'T00:00:00Z').toISOString().slice(0,10)===s;
 const isEvent=x=>['イベント','ライブ'].includes(x.category)&&validDate(x.eventDate)&&!x.registrationId;
 const isRegistration=x=>!!x.registrationId;
 function points(rows){
  return rows.filter(x=>validDate(x.eventDate)).flatMap(x=>{
   const base=x.eventLabel||x.title;
   if(isRegistration(x)){
    const kind=x.registrationKind||'申込';
    const make=(date,time,phase)=>({...x,eventDate:date,eventTime:time,eventTimeLabel:undefined,eventEndDate:undefined,eventEndTime:undefined,eventLabel:base+' · '+kind+phase,_registrationPhase:phase,_range:x});
    if(x.deadlineOnly)return [make(x.eventDate,x.eventTime,'締切')];
    const result=[make(x.eventDate,x.eventTime,'開始')];
    if(validDate(x.eventEndDate)&&x.eventEndDate>=x.eventDate)result.push(make(x.eventEndDate,x.eventEndTime,'締切'));
    return result;
   }
   if(!x.eventEndDate||x.eventEndDate===x.eventDate||!validDate(x.eventEndDate)||x.eventEndDate<x.eventDate)return [x];
   const deadline=x.category==='チケット'||/締切|締め切り|申込|申し込|受付|応募|募集|入金|予約|期限|受注/.test(base);
   const label=base.replace(/(?:\s*期限|\s*締切)$/,'').trim();
   return [false,true].map(end=>({...x,eventDate:end?x.eventEndDate:x.eventDate,eventTime:end?x.eventEndTime:x.eventTime,eventTimeLabel:end?undefined:x.eventTimeLabel,eventEndDate:undefined,eventEndTime:undefined,eventLabel:label+' · '+(end?(deadline?'締切':'終了'):'開始'),_range:x}));
  }).sort((a,b)=>a.eventDate.localeCompare(b.eventDate)||(a.eventTime||'').localeCompare(b.eventTime||''));
 }
 function applications(rows){
  const byId=new Map(rows.filter(isRegistration).map(x=>[x.registrationId,x]));
  const events=rows.filter(x=>isEvent(x)||Array.isArray(x.registrationIds)&&validDate(x.eventDate));
  const linked=new Map();
  for(const e of events)for(const id of e.registrationIds||[]){if(!linked.has(id))linked.set(id,[]);linked.get(id).push(e)}
  return {events,byId,linked,forEvent:e=>(e.registrationIds||[]).map(id=>byId.get(id)).filter(Boolean)};
 }
 function validate(rows,castIds=[]){
  const errors=[],ids=new Set(),eventIds=new Set();
  for(const x of rows){
   if(x.eventDate&&!validDate(x.eventDate))errors.push('invalid date: '+x.title);
   if(x.eventEndDate&&(!validDate(x.eventEndDate)||!x.eventDate||x.eventEndDate<x.eventDate))errors.push('invalid range: '+x.title);
   if(x.registrationId){if(ids.has(x.registrationId))errors.push('duplicate registration: '+x.registrationId);ids.add(x.registrationId);if(!x.url||!x.registrationKind)errors.push('missing registration source/kind: '+x.registrationId)}
   if(x.eventId){if(eventIds.has(x.eventId))errors.push('duplicate event: '+x.eventId);eventIds.add(x.eventId)}
   if(isEvent(x)&&(!x.eventId||!Array.isArray(x.registrationIds)||!x.registrationCoverage))errors.push('event registration review missing: '+x.title);
   for(const id of x.castIds||[])if(castIds.length&&!castIds.includes(id))errors.push('unknown cast: '+id);
  }
  for(const x of rows)for(const id of x.registrationIds||[])if(!ids.has(id))errors.push('broken registration link: '+id);
  return errors;
 }
 root.HATSUBOSHI_SCHEDULE=Object.freeze({validDate,points,applications,validate,isEvent,isRegistration});
})(window);
