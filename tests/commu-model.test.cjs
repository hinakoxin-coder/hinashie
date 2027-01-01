const {test}=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const dir=path.resolve(__dirname,"../fukuoka-trip-deploy");
const M=require(path.join(dir,"commu-model.js"));
const read=f=>JSON.parse(fs.readFileSync(path.join(dir,"commu",f),"utf8"));
const catalog=read("catalog.json"),people=read("characters.json");
const episodes=catalog.episodes.map(e=>read(e.file));
test("pilot model shape, references and provenance are valid",()=>{
  assert.deepEqual(M.validate(catalog,people,episodes),[]);
});
test("5 classification axes, exact or multi selection, character and evidence query",()=>{
  assert.equal(catalog.categories.length,5);
  assert.equal(M.filterEpisodes(catalog,people,episodes,"昼寝",["music"],["saki"]).length,1);
  assert.equal(M.filterEpisodes(catalog,people,episodes,"寝具",[],["misuzu"]).length,1);
  assert.equal(M.filterEpisodes(catalog,people,episodes,"",["support"],[]).length,1);
  assert.equal(M.filterEpisodes(catalog,people,episodes,"絶対にない文言",[],[]).length,0);
  assert.equal(M.characterClaims(episodes,"shuka").length,1);
});
test("permalink and source timestamps are stable and Trip-user independent",()=>{
  assert.equal(M.detailUrl("music-misuzu-kaisou-lullaby"),"story-lab.html?commu=music-misuzu-kaisou-lullaby");
  assert.equal(M.videoUrl("-RXnJy-lTLQ",90),"https://www.youtube.com/watch?v=-RXnJy-lTLQ&t=90s");
  assert.throws(()=>M.videoUrl("javascript:"));
  assert.equal(M.time(645),"10:45");
  assert.equal(M.time(3600),"1:00:00");
});
test("detects out-of-range moments and unsupported claims",()=>{
  const e=structuredClone(episodes);e[0].evidence[0].endSec=1000;e[0].claims[0].evidenceIds=["missing"];
  const errors=M.validate(catalog,people,e);
  assert.ok(errors.some(s=>s.includes("evidence range")));assert.ok(errors.some(s=>s.includes("unsupported claim")));
});
test("partial coverage cannot be treated as verified",()=>{
  const e=structuredClone(episodes);e[0].reviewStatus="verified";e[0].coverage.status="complete";
  assert.ok(M.validate(catalog,people,e).some(s=>s.includes("false complete")));
});
test("rejects coverage gaps and claims whose asserted verification exceeds evidence",()=>{
  const e=structuredClone(episodes);e[0].coverage.intervals[0].startSec=1;e[0].claims[0].reviewStatus="source_verified";
  const errors=M.validate(catalog,people,e);assert.ok(errors.some(s=>s.includes("coverage gap")));assert.ok(errors.some(s=>s.includes("verification exceeds evidence")));
});
test("unknown story time and place are retained; inference remains separate",()=>{
  assert.ok(episodes[0].evidence.every(x=>x.storyTime===null&&x.location===null));
  assert.ok(episodes[0].claims.some(c=>c.kind==="inference"&&c.reviewStatus==="candidate"));
  assert.ok(episodes[0].evidence.some(e=>e.speakerId==="misuzu"&&e.targetIds.includes("shuka")));
});

test("source-specific correction leaves other videos alone and does not claim verification",()=>{
 const e={speakerName:"莉波",targetName:"手毬",startSec:190,text:"相談",speakerBasis:"screen_label",phrase:"候補"},rule={videoId:"YN9CA0t0X4g",startSec:180,endSec:240,replacements:{"莉波":"雨夜燕"},reason:"要照合"};
 const a=M.correctObservation(e,"YN9CA0t0X4g",[rule]);
 assert.equal(a.speakerName,"雨夜燕");assert.equal(a.speakerBasis,"unclear");assert.equal(a.phrase,"");assert.equal(M.correctObservation(e,"other",[rule]).speakerName,"莉波");
});
test("release dates and explicit steps are distinct from upload dates",()=>{
 const a=M.chronology({sourceVideoId:"x",title:"親愛度 STEP3",category:"affection",publishedDate:"2026-12-10"});
 assert.equal(a.stage,"夏のHIF");assert.equal(a.releaseDate,null);assert.equal(a.dateBasis,"upload");
 const b=M.chronology({sourceVideoId:"x",category:"event",publishedDate:"2026-12-10"},{x:{releaseDate:"2026-12-01"}});
 assert.equal(b.date,"2026-12-01");assert.equal(b.dateBasis,"release");
});

test("conversation context does not split merely because location labels differ",()=>{
 const groups=M.conversationRows([{startSec:1,endSec:4,location:"校内"},{startSec:5,endSec:8,location:"中庭"},{startSec:9,endSec:12,location:"学園敷地内"},{startSec:70,endSec:75,location:"校内"}]);
 assert.equal(groups.length,2);assert.equal(groups[0].rows.length,3);
});

test("reader preserves each turn once and anchors analyses to exact evidence",()=>{
 const rows=[{id:"c",startSec:40,endSec:45},{id:"a",startSec:0,endSec:10},{id:"b",startSec:10,endSec:20},{id:"d",startSec:110,endSec:115}];
 const annotations=[{id:"plot",kind:"plot",title:"場面の転機",refIds:["a","c"]},{id:"relation",kind:"relationship",title:"関係",refIds:["b","c"]},{id:"other",kind:"character",title:"別資料",refIds:["unseen"]}];
 const plan=M.readerSections(rows,annotations);
 assert.deepEqual(plan.sections.flatMap(g=>g.rows.map(r=>r.id)),["a","b","c","d"]);
 assert.deepEqual(plan.sections[0].annotations.map(n=>n.lastId),["c","c"]);
 assert.equal(plan.sections[0].title,"場面の転機");
 assert.equal(plan.sections[1].rows[0].id,"d");
 assert.deepEqual(plan.unlinked.map(n=>n.id),["other"]);
});

test("personal commu ownership is not inferred from its participants",()=>{
 const people={characters:[{id:"a",name:"花海咲季"},{id:"b",name:"秦谷美鈴"},{id:"producer",name:"プロデューサー"}]};
 const v={category:"music",title:"【海奏ララバイ】秦谷美鈴 楽曲コミュ",cast:["a","b"],commuPlaylists:[{title:"『秦谷美鈴』楽曲コミュまとめ",category:"music"}]};
 assert.equal(M.commuOwner(v,people),"b");
 assert.equal(M.commuOwner({...v,title:"花海咲季 楽曲コミュ"},people),null);
 assert.equal(M.commuOwner({...v,category:"support"},people),null);
 assert.equal(M.commuOwner({...v,title:"海奏ララバイ",commuPlaylists:[]},people),null);
});
test("Lullaby registers three parts without claiming all turns are verified",()=>{
 const meta=catalog.episodes.find(e=>e.id==="music-misuzu-kaisou-lullaby");
 const ep=structuredClone(episodes.find(e=>e.id===meta.id));delete ep.additionalRecordings;
 const p=M.partProgress(meta,ep);
 assert.equal(p.total,3);assert.equal(p.available,1);assert.equal(p.percent,33);
 assert.deepEqual(p.parts.map(p=>p.available),[true,false,false]);
 const other=structuredClone(ep.recording);other.id="episode-2";other.label="第2話";
 const both={...ep,additionalRecordings:[other]};
 assert.equal(M.partProgress(meta,both).available,2);
 assert.ok(M.recordingRows(both,meta,people,"episode-2")[0].id.includes(":episode-2:"));
});
test("commentary points require current source fingerprints and valid character facets",()=>{
 const meta=catalog.episodes.find(e=>e.id==="music-misuzu-kaisou-lullaby");
 const ep=structuredClone(episodes.find(e=>e.id===meta.id));
 assert.equal(M.recordingPoints(ep,meta,people,"episode-1").length,5);
 ep.recording.commentaryPoints[0].evidenceRefs[0].fingerprint="stale";
 ep.recording.commentaryPoints[1].facets[0].characterId="unknown";
 assert.equal(M.recordingPoints(ep,meta,people,"episode-1").length,3);
});

test("profile POINT merges identical articles with multiple facets and sources, not distinct themes",()=>{
 const ep=structuredClone(episodes.find(e=>e.id==="music-misuzu-kaisou-lullaby"));
 const meta=catalog.episodes.find(e=>e.id===ep.id);
 const original=ep.recording.commentaryPoints[0];
 const duplicate=structuredClone(original);duplicate.id="duplicate-point";
 ep.recording.commentaryPoints.push(duplicate);
 const books=new Map([[ep.source.videoId,meta]]);
 const lib={books,rowMap:new Map(),notes:[],manualConversations:[]};
 const p=M.profileArticles(lib,people,[ep],"misuzu",{entries:[]});
 const matches=p.articles.filter(a=>a.kind==="point"&&a.title===original.title);
 assert.equal(matches.length,1);
 assert.equal(matches[0].paragraphs[0],original.body);
 assert.equal(matches[0].pointSources.length,2);
 assert.deepEqual(matches[0].sections,["idol","traits"]);
 assert.ok(p.articles.some(a=>a.title!==original.title));
 assert.ok(p.reference.length>0);
});

test("source chapter filters require explicitly verified non-overlapping ranges",()=>{
 assert.equal(M.sourceParts({sourceParts:[{number:1,startSec:0,endSec:20,basis:"guess"}]},100).length,0);
 assert.equal(M.sourceParts({sourceParts:[{number:1,startSec:0,endSec:40,basis:"screen_title"},{number:2,startSec:30,endSec:80,basis:"screen_title"}]},100).length,0);
 assert.equal(M.sourceParts({sourceParts:[{number:16,startSec:0,endSec:20,basis:"source_chapter",subtitle:"確認済み題名"}]},100)[0].label,"第16話 · 確認済み題名");
 assert.equal(M.sourcePartLabel("第４章16～20話まとめ"),"第16〜20話（話ごとの境界未確認）");
});

test("candidate POINT consolidation preserves a new claim sharing the same source",()=>{
 const characters={characters:[{id:"a",name:"A"},{id:"b",name:"B"}]};
 const row={id:"r",videoId:"v",startSec:0,endSec:4,speakerId:"a",targetIds:["b"],mentionedIds:[],fingerprint:"x",text:"要約"};
 const evidenceRefs=[{id:"r",fingerprint:"x"}];
 const n=(id,summary)=>({id,title:id,summary,refs:[row],directions:[{subjectId:"a",objectId:"b",summary,evidenceRefs}]});
 const book={sourceVideoId:"v",rows:[row],conversations:[n("original","相手の料理の技量を認める"),n("duplicate","相手の料理の技量を認める"),n("distinct","苦手な食材を伝えている")],notes:[],article:[]};
 const results=M.candidatePoints(book,null,characters,{insights:[]});
 assert.equal(results.length,2);
 assert.ok(results[0].aliases.includes("point-summary-conversation-duplicate"));
 assert.ok(results.some(p=>p.title==="distinct"));
});

test("standard affection steps recognise exact and contained chapter ranges without guessing prologue",()=>{
 const step=title=>M.affectionStep({category:"affection",title});
 assert.equal(step("氷渡香名江 親愛度コミュ 1～10話まとめ"),1);
 assert.equal(step("秦谷美鈴 親愛度コミュ11～20話まとめ"),2);
 assert.equal(step("紫雲清夏 親愛度コミュ21～27話まとめ"),3);
 assert.equal(step("親愛度コミュ28～37話まとめ【STEP4】"),4);
 assert.equal(step("親愛度コミュ16～20話まとめ"),2);
 assert.equal(step("エピソード０ １～５話まとめ"),null);
 assert.equal(step("親愛度コミュ 1～37話まとめ"),null);
 assert.equal(M.affectionSlots([],"rinwa").length,4);
 assert.ok(M.affectionSlots([],"rinwa").every(s=>s.state==="unregistered"));
});
test("input queue distinguishes whole recorded source from accuracy confirmation",()=>{
 const entry=progress=>({progress,processed:true,readable:true});
 assert.equal(M.inputState(entry({complete:false,total:3,available:3,sealed:3})),"recorded");
 assert.equal(M.inputState(entry({complete:false,total:3,available:1,sealed:1})),"partial");
 assert.equal(M.inputState(entry({complete:false,total:null,available:1,sealed:1})),"partial");
 assert.equal(M.inputState(entry({complete:false,total:null,available:0,sealed:0})),"summary");
});

test("notable terms must match the actual source reference and speaker, never invent a quote",()=>{
 const ref={id:"draft:VtWUgrCPi68:60:9",fingerprint:"7b32822319e4bd55",speakerId:"hiro",speakerBasis:"screen_label",wordingBasis:"screen_audio_agree",ambiguity:"low",verification:"candidate",text:"ハイパー広スラッシュという必殺技名を告げる",phrase:""};
 const term={text:"ハイパー広スラッシュ",kind:"必殺技名",basis:"user_reported",evidenceRef:{id:ref.id,fingerprint:ref.fingerprint}};
 assert.equal(M.notableTerms([term],[ref],"hiro").length,1);
 assert.equal(M.notableTerms([term],[ref],"china").length,0);
 assert.equal(M.notableTerms([{...term,basis:"screen_candidate"}],[ref],"hiro").length,0);
 assert.equal(M.notableTerms([{...term,text:"存在しない技"}],[ref],"hiro").length,0);
 assert.equal(M.notableTerms([{...term,evidenceRef:{id:ref.id,fingerprint:"old"}}],[ref],"hiro").length,0);
});
