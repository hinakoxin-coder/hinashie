/* STEP 2 registry smoke tests. Load after live-history-data.js and live-events-data.js.
 * Run LIVE_EVENT_REGISTRY_TEST.run() in the browser console.
 */
window.LIVE_EVENT_REGISTRY_TEST=Object.freeze({
 run(){
  const r=window.LIVE_EVENT_REGISTRY;
  const failures=[];
  const assert=(ok,message)=>{if(!ok)failures.push(message);};
  assert(!!r,'Registry missing');
  if(!r)return {ok:false,failures};
  const result=r.validate();
  assert(result.ok,'Validation failed: '+result.errors.join('; '));
  assert(result.historical===(window.LIVE_HISTORY?.events||[]).length,'Historical event count differs');
  assert(result.upcoming===2,'Expected two upcoming concerts');
  const a=r.get('gakumas_3rdperiod_becoming_day1');
  const b=r.get('gakumas_3rdperiod_becoming_day2');
  assert(a?.date==='2027-06-12'&&b?.date==='2027-06-13','June concert dates mismatch');
  assert(r.resolveId('upcoming:2027-06-12:the-3rd-period-becoming-:day1')===a?.id,'Old DAY1 save ID alias missing');
  assert(r.resolveId('upcoming:2027-06-13:the-3rd-period-becoming-:day2')===b?.id,'Old DAY2 save ID alias missing');
  assert(r.dateStatus(a,new Date('2027-06-11T12:00:00+09:00'))==='upcoming','Upcoming date boundary');
  assert(r.dateStatus(a,new Date('2027-06-12T12:00:00+09:00'))==='today','Today date boundary');
  assert(r.dateStatus(a,new Date('2027-06-13T12:00:00+09:00'))==='held','Held date boundary');
  assert(a.actualSetlistId===null&&!a.actualSetlistVerified,'Upcoming concert must not have an actual setlist');
  return {ok:failures.length===0,failures,counts:result};
 }
});
