const {test}=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs"),vm=require("node:vm"),path=require("node:path");
const M=require("../fukuoka-trip-deploy/commu-model.js");
const ui=fs.readFileSync(path.join(__dirname,"../fukuoka-trip-deploy/commu-ui.js"),"utf8");
class El {
  constructor(tag){this.tagName=tag;this.className="";this.children=[];this._text="";this.listeners={};this.value="";}
  set textContent(v){this._text=String(v);this.children=[];}
  get textContent(){return this._text+this.children.map(x=>x.textContent).join("");}
  append(...c){this.children.push(...c.filter(Boolean));}
  replaceChildren(...c){this._text="";this.children=c.filter(Boolean);}
  setAttribute(k,v){this[k]=v;}
  removeAttribute(k){delete this[k];}
  addEventListener(k,v){this.listeners[k]=v;}
  walk(){return [this,...this.children.flatMap(c=>c.walk())];}
  scrollIntoView(){}
}
const cls=(app,c)=>app.walk().filter(e=>e.className.split(" ").includes(c));
function fixture(category,total){
  const videoId="abcdefghijk",id="test-"+category,duration=total*10;
  const title=category==="affection"?"テスト親愛度 第1～37話":"テストコミュ";
  const people={schemaVersion:1,characters:[{id:"test",name:"テスト",aliases:[]}]};
  const meta={id,category,title,sourceVideoId:videoId,durationSeconds:duration,publishedDate:"2026-12-01",reviewStatus:"partial",file:"episodes/"+id+".json",ownerId:"test",characterIds:["test"],mentionedIds:[],partCount:total,sourceParts:Array.from({length:total},(_,i)=>({number:i+1,startSec:10*i,endSec:10*(i+1),basis:"screen_title"}))};
  const recs=meta.sourceParts.map(p=>({schemaVersion:1,id:"episode-"+p.number,label:"第"+p.number+"話",durationSeconds:duration,status:"screen_semantic_candidate",coverageStatus:"ocr_first_pass",turns:[{id:"t1",speakerId:"test",startSec:p.startSec,endSec:p.startSec+1,summary:"DO NOT DISPLAY",text:"原文テスト "+p.number,scene:"テスト",targetIds:[],mentionedIds:[],fingerprint:"1234567890abcdef"}],commentaryPoints:[{id:"p1",title:"考察テスト",body:"人物についての考察",basis:"observed",facets:[{characterId:"test",section:"traits",label:"テスト"}],evidenceRefs:[{id:"t1",fingerprint:"1234567890abcdef"}]}]}));
  const ep={id,schemaVersion:1,reviewStatus:"partial",source:{durationSeconds:duration,videoId,publishedDate:meta.publishedDate,url:M.videoUrl(videoId)},coverage:{durationSeconds:duration,status:"partial",intervals:[{startSec:0,endSec:duration,status:"not_fully_verified"}],gaps:[]},evidence:[],claims:[],recording:recs[0],additionalRecordings:recs.slice(1)};
  return {id,files:{"commu/catalog.json":{schemaVersion:1,categories:["affection","event","music","support","hatsuboshi"].map(id=>({id,label:id})),episodes:[meta]},"commu/characters.json":people,["commu/"+meta.file]:ep}};
}
async function render(f,query="",hash=""){
  const app=new El("main"),document={title:"",createElement:t=>new El(t),getElementById:id=>app.walk().find(e=>e.id===id)||(id==="commu-app"?app:null)};
  vm.runInNewContext(ui,{document,window:{CommuModel:M},URLSearchParams,location:{search:query,hash},fetch:async url=>{const p=url.split("?")[0];return {ok:p in f.files,json:async()=>f.files[p]};},requestAnimationFrame:fn=>fn()});
  for(let i=0;i<5;i++)await new Promise(r=>setImmediate(r));
  assert.ok(!app.textContent.includes("データを読み込めませんでした"),app.textContent);
  return app;
}
test("STEP view opens and filters absolute chapter numbers, preserving dialogue",async()=>{
  const f=fixture("affection",37),app=await render(f,"?commu="+f.id+"&step=2");
  assert.match(cls(app,"reader-title")[0].textContent,/STEP 2/);
  assert.equal(cls(app,"reader-turn-text").length,10);
  assert.equal(cls(app,"reader-turn-text")[0].textContent,"原文テスト 11");
  assert.equal(cls(app,"reader-turn-text").at(-1).textContent,"原文テスト 20");
  assert.equal(cls(app,"reader-part-tab").filter(x=>x.textContent.startsWith("第")).length,10);
  cls(app,"reader-part-tab").find(x=>x.textContent==="第15話").listeners.click();
  assert.deepEqual(cls(app,"reader-turn-text").map(x=>x.textContent),["原文テスト 15"]);
  assert.ok(app.textContent.includes("STEP 2・第15話"));
  cls(app,"reader-part-tab").find(x=>x.textContent.startsWith("STEP 3（")).listeners.click();
  assert.equal(cls(app,"reader-turn-text").length,7);
  assert.ok(!app.textContent.includes("DO NOT DISPLAY"));
});
test("old POINT link selects its absolute chapter and STEP",async()=>{
  const f=fixture("affection",37),app=await render(f,"?commu="+f.id,"#point-episode-30-p1");
  assert.match(cls(app,"reader-title")[0].textContent,/STEP 4/);
  assert.deepEqual(cls(app,"reader-turn-text").map(x=>x.textContent),["原文テスト 30"]);
});
test("support is one group; music and event retain episode picker",async()=>{
  for(const category of ["support","music","event"]){
    const f=fixture(category,3),app=await render(f,"?commu="+f.id);
    assert.equal(cls(app,"reader-turn-text").length,3);
    assert.equal(cls(app,"reader-part-tab").length,category==="support"?0:4);
    assert.equal(cls(app,"reader-chapter-heading").length,category==="support"?0:3);
  }
});
test("chapter citation rules and partial compilation progress",()=>{
  assert.equal(M.chapterCitation("affection",["episode-10","episode-11"]),"STEP 1・第10話 / STEP 2・第11話");
  assert.equal(M.chapterCitation("support",["episode-1"]),"");
  assert.equal(M.chapterCitation("music",["episode-2"]),"第2話");
  const parts=Array.from({length:37},(_,i)=>({available:i<15,provisional:i<15}));
  const v={category:"affection",ownerId:"test",stepCoverage:[1,2,3,4],progress:{parts,available:15,total:37,provisional:15}};
  const slots=M.affectionSlots([v],"test");
  assert.equal(slots[1].progress.available,5);
  assert.equal(slots[1].state,"partial");
});
test("profile POINT uses a STEP and episode citation and direct source link",async()=>{
  const f=fixture("affection",37),ep=f.files["commu/episodes/"+f.id+".json"];
  // Distinct POINT bodies simulate independently sourced character observations.
  [ep.recording,...ep.additionalRecordings].forEach((r,i)=>{r.commentaryPoints[0].title="考察 "+(i+1);r.commentaryPoints[0].body="人物についての考察 "+(i+1);});
  const app=await render(f,"?character=test");
  const source=cls(app,"profile-point-source").find(x=>x.textContent.includes("STEP 2・第15話"));
  assert.ok(source);
  assert.match(source.href,/recording=episode-15#point-episode-15-p1/);
});
