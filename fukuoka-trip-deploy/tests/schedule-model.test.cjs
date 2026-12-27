const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),ctx=vm.createContext({window:{}});
for(const name of ['news-data.js','cast-directory.js','schedule-model.js'])vm.runInContext(fs.readFileSync(path.join(root,name),'utf8'),ctx);
const {HATSUBOSHI_INFO:rows,HATSUBOSHI_CAST:cast,HATSUBOSHI_SCHEDULE:m}=ctx.window;
assert.equal(cast.length,16);assert.equal(m.validate(rows,cast.map(x=>x.id)).length,0);
const points=m.points(rows),apps=m.applications(rows);
const geki=points.filter(x=>x.registrationId==='geki-longsleeve-tsumugi');
assert.equal(geki.length,2);const urgent=points.filter(x=>x.registrationId==='yattekuru-early');assert.equal(urgent.length,2);assert.equal(urgent[1].eventDate,'2026-12-27');assert.equal(urgent[1].eventTime,'23:59');assert.equal(geki[0].eventDate,'2026-12-24');assert.equal(geki[0].eventTime,'18:00');assert.equal(geki[1].eventDate,'2027-01-11');assert.equal(geki[1].eventTime,'17:59');
assert.equal(apps.linked.get('third-premium').length,2);
assert.equal(points.filter(x=>x.registrationId==='third-premium').length,2);
assert.equal(m.points([{title:'single',registrationId:'x',registrationKind:'申込',eventDate:'2027-01-01',eventEndDate:'2027-01-01',eventTime:'09:00',eventEndTime:'18:00'}]).length,2);
const x=m.points([{title:'deadline',registrationId:'x',eventDate:'2027-01-01',deadlineOnly:true}]);
assert.equal(x.length,1);assert.equal(x[0]._registrationPhase,'締切');
assert.equal(m.points([{title:'pending',registrationId:'x'}]).length,0);
for(const p of ['../index.html','events.html','information.html']){const html=fs.readFileSync(path.join(root,p),'utf8');assert.ok(html.indexOf('schedule-model.js')>=0&&html.indexOf('schedule-model.js')<html.indexOf('news-ui.js'))}
console.log('PASS: schedule endpoints, links, roster, script order');
