/* Gakumas concert registry v1.
 * Stable IDs are never derived from dates/titles. Historical concert details
 * are adapted from LIVE_HISTORY until the archive migrates in STEP 5.
 * Upcoming concert records live here; news is not the concert authority.
 */
(function(root){
 'use strict';
 const upcoming=[
  {id:'gakumas_3rdperiod_becoming_day1',seriesId:'gakumas_3rdperiod_becoming',series:'The 3rd Period BeComing;',day:'DAY1',date:'2027-06-12',venue:'Kアリーナ横浜',officialUrl:'https://idolmaster-official.jp/live_event/gkmas_3rdperiod/',castIds:['aoi','nao','hikaru','reina','yuri','kana','miya','mao','ayane','tsumugi','mashiro','non','yukari','sayaka','kazuki'],castIdNamespace:'cast-directory',actualSetlistId:null,actualSetlistVerified:false},
  {id:'gakumas_3rdperiod_becoming_day2',seriesId:'gakumas_3rdperiod_becoming',series:'The 3rd Period BeComing;',day:'DAY2',date:'2027-06-13',venue:'Kアリーナ横浜',officialUrl:'https://idolmaster-official.jp/live_event/gkmas_3rdperiod/',castIds:['aoi','nao','hikaru','reina','yuri','kana','miya','mao','ayane','tsumugi','mashiro','non','yukari','sayaka','kazuki'],castIdNamespace:'cast-directory',actualSetlistId:null,actualSetlistVerified:false}
 ];
 const history=root.LIVE_HISTORY?.events||[];
 const past=history.map(e=>({
  id:e.id,seriesId:e.seriesId||null,series:e.series,day:e.day||'',date:e.date,
  venue:e.venue||'',officialUrl:e.sourceUrl||'',castIds:[],
  castIdNamespace:'cast-directory',participants:e.participants||[],
  actualSetlistId:e.id,actualSetlistVerified:true
 }));
 const events=[...past,...upcoming].map(e=>Object.freeze({...e,castIds:Object.freeze([...e.castIds]),participants:Object.freeze([...(e.participants||[])])}));
 const aliases=Object.freeze({
  'upcoming:2027-06-12:the-3rd-period-becoming-:day1':'gakumas_3rdperiod_becoming_day1',
  'upcoming:2027-06-13:the-3rd-period-becoming-:day2':'gakumas_3rdperiod_becoming_day2',
  'legacy:fukuoka-2026':'shirube_fukuoka_day2_2026_09_06'
 });
 const byId=new Map(events.map(e=>[e.id,e]));
 const resolveId=id=>aliases[id]||id;
 const get=id=>byId.get(resolveId(id))||null;
 const dateStatus=(event,now=new Date())=>{
  const jst=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Tokyo',year:'numeric',month:'2-digit',day:'2-digit'}).format(now);
  const d=event.date;
  return d>jst?'upcoming':d===jst?'today':'held';
 };
 const validate=()=>{
  const errors=[],ids=new Set();
  for(const e of events){
   if(!e.id||ids.has(e.id))errors.push('Duplicate/missing ID: '+e.id);
   ids.add(e.id);
   if(!/^\\d{4}-\\d{2}-\\d{2}$/.test(e.date||'')||Number.isNaN(Date.parse(e.date)))errors.push('Invalid date: '+e.id);
   if(!e.series||!e.venue)errors.push('Missing series/venue: '+e.id);
   if(e.actualSetlistVerified&&!e.actualSetlistId)errors.push('Missing verified setlist reference: '+e.id);
  }
  for(const [oldId,newId] of Object.entries(aliases))if(!byId.has(newId))errors.push('Broken alias: '+oldId);
  return {ok:errors.length===0,errors,count:events.length,historical:past.length,upcoming:upcoming.length};
 };
 root.LIVE_EVENT_REGISTRY=Object.freeze({
  version:'1.0.0',events:Object.freeze(events),upcoming:Object.freeze(events.filter(e=>!e.actualSetlistVerified)),
  aliases,get,resolveId,dateStatus,validate
 });
})(window);
