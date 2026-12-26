/* Validate and merge an explicitly approved weekly chart snapshot.
   No scraping, credential storage, live APIs, or fake data. */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
const here=path.dirname(fileURLToPath(import.meta.url));
const root=path.resolve(here,'../..'), site=path.join(root,'fukuoka-trip-deploy');
const require=createRequire(import.meta.url);
const C=require(path.join(site,'hatsuboshi-charts-core.js'));
const dataPath=path.join(site,'hatsuboshi-charts-data.js');
const sandbox={window:{}};
for(const file of ['setlist-data.js','archive-song-meta.js','hatsuboshi-charts-data.js'])
  vm.runInNewContext(fs.readFileSync(path.join(site,file),'utf8'),sandbox,{filename:file,timeout:1000});
const catalogue=C.catalog(sandbox.window.ARCHIVE_SONG_META.songs,sandbox.window.SETLIST_SOURCE.songs);
const known=new Set(catalogue.map(x=>x.id));
const data=sandbox.window.HATSUBOSHI_CHART_DATA;
if(data.schema!==1||!Array.isArray(data.weeks))throw Error('Unsupported data schema');
const args=process.argv.slice(2), check=args.includes('--check'), replace=args.includes('--replace');
const files=args.filter(x=>!x.startsWith('--'));
if(!files.length&&!check)throw Error('Usage: node scripts/charts/import-week.mjs snapshot.json [--check] [--replace]');
function validateWeek(w){
 if(!C.isMonday(w.week)||!w.sources||typeof w.sources!=='object'||Array.isArray(w.sources))throw Error('Invalid week: '+w.week);
 for(const [id,r] of Object.entries(w.sources)){
  C.validateRecord(r,id,known);
  if(r.kind==='weekly'&&C.monday(r.observedDate)!==w.week)throw Error('Observation outside week: '+id);
 }
}
for(const w of data.weeks)validateWeek(w);
if(new Set(data.weeks.map(w=>w.week)).size!==data.weeks.length)throw Error('Duplicate week in stored data');
for(const f of files){
 const incoming=JSON.parse(fs.readFileSync(f,'utf8'));
 for(const [id,r] of Object.entries(incoming.sources||{}))if(r?.kind==='reference'&&['joysound','dam','apple'].includes(id)){
  incoming.sources[id]=C.prepareReferenceRecord(r,catalogue);
 }
 validateWeek(incoming);
 if(incoming.week>C.weekFor())throw Error('Future week: '+incoming.week);
 let w=data.weeks.find(x=>x.week===incoming.week);
 if(!w){w={week:incoming.week,sources:{}};data.weeks.push(w);}
 for(const [id,r] of Object.entries(incoming.sources)){
  const old=w.sources[id];
  if(old&&JSON.stringify(old)!==JSON.stringify(r)&&!replace)throw Error('Source already recorded: '+incoming.week+' '+id+' (use --replace for a verified correction)');
  if(old?.kind==='weekly'&&r.kind!=='weekly')throw Error('Refusing to downgrade weekly record');
  w.sources[id]=r;
 }
}
data.weeks.sort((a,b)=>a.week.localeCompare(b.week));
const output='window.HATSUBOSHI_CHART_DATA = '+JSON.stringify(data,null,2)+';\n';
if(!check&&files.length){
 const tmp=dataPath+'.tmp';fs.writeFileSync(tmp,output);fs.renameSync(tmp,dataPath);
}
console.log((check?'Validated':'Merged')+' '+data.weeks.length+' week(s), '+known.size+' catalogue songs.');
