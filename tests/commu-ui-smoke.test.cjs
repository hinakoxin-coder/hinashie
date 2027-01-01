// Lightweight route/render smoke test; not a browser/layout substitute.
const {test}=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const vm=require("node:vm");
const path=require("node:path");
const dir=path.resolve(__dirname,"../fukuoka-trip-deploy");
const M=require(path.join(dir,"commu-model.js"));
const source=fs.readFileSync(path.join(dir,"commu-ui.js"),"utf8");
class Element {
  constructor(tag){this.tagName=tag;this.children=[];this.className="";this._text="";this.listeners={};this.value="";this.checked=false;}
  set textContent(v){this._text=String(v);this.children=[];}
  get textContent(){return this._text+this.children.map(x=>x.textContent??String(x)).join("");}
  append(...nodes){this.children.push(...nodes);}
  replaceChildren(...nodes){this._text="";this.children=nodes;}
  setAttribute(name,value){this[name]=value;}
  addEventListener(type,fn){this.listeners[type]=fn;}
  walk(){return [this,...this.children.flatMap(c=>typeof c.walk==="function"?c.walk():[])];}
  scrollIntoView(){}
}
const {randomBytes,createCipheriv,webcrypto}=require("node:crypto");
const testKey=randomBytes(32);
function sealFixture(ep,rec,texts,key=testKey){
 const payload={schemaVersion:1,episodeId:ep.id,recordingId:rec.id,turns:rec.turns.map((t,i)=>({id:t.id,speakerId:t.speakerId,fingerprint:t.fingerprint,text:texts[i]}))};
 const iv=randomBytes(12),cipher=createCipheriv("aes-256-gcm",key,iv);
 cipher.setAAD(Buffer.from(ep.id+"/"+rec.id));
 const encrypted=Buffer.concat([cipher.update(JSON.stringify(payload)),cipher.final(),cipher.getAuthTag()]);
 rec.privateDialogue={iv:iv.toString("base64url"),data:encrypted.toString("base64url")};
}
async function render(query="",fixtures={},options={}){
  const app=new Element("main");app.id="commu-app";
  const document={title:"",createElement:t=>new Element(t),getElementById:id=>app.walk().find(el=>el.id===id)};
  const storage=options.storage||new Map();
  const localStorage={getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)};
  const context={document,window:{CommuModel:M},URLSearchParams,crypto:webcrypto,atob,TextDecoder,TextEncoder,localStorage,sessionStorage:localStorage,location:{search:query,hash:options.hash||""},fetch:async raw=>{const p=raw.split("?")[0];return {ok:true,json:async()=>Object.hasOwn(fixtures,p)?fixtures[p]:JSON.parse(fs.readFileSync(path.join(dir,p),"utf8"))}},requestAnimationFrame:fn=>fn()};
  vm.runInNewContext(fs.readFileSync(path.join(dir,"cast-directory.js"),"utf8"),context);
  vm.runInNewContext(fs.readFileSync(path.join(dir,"idol-icon-data.js"),"utf8"),context);
  vm.runInNewContext(fs.readFileSync(path.join(dir,"idol-extra-icon-data.js"),"utf8"),context);
  vm.runInNewContext(source,context);
  for(let i=0;i<5;i++)await new Promise(resolve=>setImmediate(resolve));
  if(options.hash||storage.size)for(let i=0;i<40&&!app.children.length;i++)await new Promise(resolve=>setTimeout(resolve,5));
  return {app,document};
}
// Keep testing the provisional reader using a pre-import data fixture, rather
// than a hidden alternate page for a story that already has original text.
function renderUnrecorded(query,fixtures={},options={}){
 const key="commu/episodes/music-misuzu-kaisou-lullaby.json";
 const ep=structuredClone(fixtures[key]||JSON.parse(fs.readFileSync(path.join(dir,key))));
 delete ep.recording;delete ep.additionalRecordings;
 return render(query,{...fixtures,[key]:ep},options);
}
const cls=(app,name)=>app.walk().filter(e=>e.className.split(" ").includes(name));
test("commu home presents four equal categories and global search",async()=>{
  const {app}=await render("?view=episodes",{"commu/knowledge-index.json":{rows:[],topics:[]}});
  assert.equal(cls(app,"browse-tile").length,4);
  assert.deepEqual(cls(app,"browse-tile").map(e=>new URLSearchParams(e.href.split("?")[1]).get("category")),["idol","hatsuboshi","support","event"]);
  assert.equal(cls(app,"commu-card").length,0);
  const search=cls(app,"browse-search")[0];
  search.value="海奏ララバイ";search.listeners.input();
  assert.ok(cls(app,"commu-card").some(e=>e.href.includes("-RXnJy-lTLQ")||e.href.includes("music-misuzu-kaisou-lullaby")));
  search.value="未登録の字";search.listeners.input();
  assert.equal(cls(app,"commu-card").length,0);
});
test("detail renders evidence, claim separation, source timestamp and unknown story context",async()=>{
  const {app}=await renderUnrecorded("?commu=music-misuzu-kaisou-lullaby&mode=analysis");
  assert.equal(cls(app,"commu-evidence").length,11);
  assert.equal(cls(app,"commu-claim").length,6);
  assert.equal(cls(app,"inference").length,1);
  const ev=app.walk().find(e=>e.id==="evidence-e02");
  assert.equal(cls(ev,"commu-timestamp")[0].href,"https://www.youtube.com/watch?v=-RXnJy-lTLQ&t=90s");
  assert.ok(!app.textContent.includes("作中の場所: 未確認"));
  const search=app.walk().find(e=>e.type==="search");search.value="寝具";search.listeners.input();
  assert.ok(cls(app,"commu-evidence").some(e=>e.id==="evidence-e02"));
  assert.ok(cls(app,"dialogue-point").length>0);
});
test("character route displays derived claims and rejects unknown ids",async()=>{
  const view=await render("?character=misuzu");
  assert.ok(view.app.textContent.includes("秦谷美鈴"));
  assert.ok(view.app.textContent.includes("人間関係"));
  assert.ok(cls(view.app,"profile-fact").length>=5);
  for(const [query,message] of [["?commu=missing","コミュが見つかりません"],["?character=missing","人物が見つかりません"]]){
    const {app}=await render(query);assert.ok(app.textContent.includes(message));
  }
});

test("pilot explicitly displays modality gaps and source recheck link",async()=>{
  const {app}=await renderUnrecorded("?commu=music-misuzu-kaisou-lullaby&mode=analysis");
  assert.ok(app.textContent.includes("曖昧度 中"));
  assert.ok(!app.textContent.includes("再照合未実施"));
  assert.ok(app.textContent.includes("再確認が必要な区間"));
  assert.ok(app.walk().some(e=>e.href==="story-lab.html?draft=-RXnJy-lTLQ"));
});
test("inventory and draft route remain clearly unverified",async()=>{
  const id="-RXnJy-lTLQ";
  const fixtures={
    "commu/inventory.json":{scan:{status:"complete"},videos:[{videoId:id,title:"テスト動画",availability:"public",category:"music"}]},
    "commu/run-latest.json":{drafts:[{videoId:id,status:"partial",processedSeconds:60,durationSeconds:645,gapCount:1}]},
    ["commu/drafts/"+id+".json"]:{title:"テスト動画",durationSeconds:645,processedSeconds:60,gaps:[{startSec:60,endSec:645,reasons:["not_processed"]}],windows:{"0":{startSec:0,evidence:[{startSec:0,endSec:10,speaker:"テスト",paraphrase:"テスト用の要旨",wordingBasis:"audio_only",speakerBasis:"audio_only",visualCue:"",tone:"",uncertainty:"話者未確認"}]}}}
  };
  const list=await render("?view=episodes",fixtures);
  assert.equal(cls(list.app,"commu-queue").length,0);
  const collection=await render("?view=collection",fixtures);
  assert.ok(collection.app.textContent.includes("コミュ候補 1本"));
  assert.ok(collection.app.walk().some(e=>e.href==="story-lab.html?commu=music-misuzu-kaisou-lullaby"));
  const view=await renderUnrecorded("?draft="+id,fixtures);
  assert.ok(view.app.textContent.includes("AI候補"));
  assert.ok(view.app.textContent.includes("要再確認 1区間"));
  assert.ok(view.app.textContent.includes("曖昧度 高"));
  assert.ok(!view.app.textContent.includes("話者未確認"));
  assert.ok(view.app.walk().some(e=>e.href==="https://www.youtube.com/watch?v=-RXnJy-lTLQ&t=0s"));
});

test("inventory category and state checkboxes filter actual candidate rows",async()=>{
  const fixtures={"commu/inventory.json":{scan:{status:"complete"},videos:[
    {videoId:"-RXnJy-lTLQ",title:"楽曲検証",category:"music",availability:"public",durationSeconds:645},
    {videoId:"abcdefghijk",title:"サポート検証",category:"support",availability:"public",durationSeconds:300}
  ]},"commu/run-latest.json":{drafts:[{videoId:"-RXnJy-lTLQ",processedSeconds:60,durationSeconds:645,gapCount:1}]},
   "commu/diagnostic.json":{textStatus:"passed",videoStatus:"failed"}};
  const {app}=await render("?view=collection",fixtures);
  const queue=cls(app,"commu-queue")[0];
  assert.equal(cls(queue,"commu-queue-item").length,2);
  const music=queue.walk().find(e=>e.type==="checkbox"&&e.value==="music");music.checked=true;music.listeners.change();
  assert.equal(cls(queue,"commu-queue-item").length,1);
  assert.ok(queue.textContent.includes("楽曲検証"));
  const skipped=queue.walk().find(e=>e.type==="checkbox"&&e.value==="not_started");skipped.checked=true;skipped.listeners.change();
  assert.equal(cls(queue,"commu-queue-item").length,0);
  const status=await render("?view=collection",fixtures);
  assert.ok(status.app.textContent.includes("文字入力 成功 ／ 動画入力 失敗"));
});

test("default commu list, people directory and unprocessed video detail have distinct routes",async()=>{
  const fixtures={"commu/inventory.json":{scan:{status:"complete"},videos:[{videoId:"abcdefghijk",title:"未処理の動画",category:"support",availability:"public",durationSeconds:300}]}};
  const home=await render("",fixtures);
  assert.deepEqual(cls(home.app,"commu-tab").map(e=>e.textContent),["コミュ","人物"]);
  assert.equal(cls(home.app,"commu-category-card").length,0);
  assert.equal(cls(home.app,"commu-card").length,0);
  assert.equal(cls(home.app,"browse-tile").length,4);
  assert.equal(cls(home.app,"commu-queue-item").length,0);
  const people=await render("?view=people",fixtures);
  assert.equal(cls(people.app,"commu-person-card").length,18);
  assert.ok(people.app.textContent.includes("情報収集待ち"));
  const p=await render("?character=temari",fixtures);
  assert.ok(p.app.textContent.includes("月村手毬"));
  assert.ok(p.app.textContent.includes("湯葉鍋"));
  const d=await render("?draft=abcdefghijk",fixtures);
  assert.ok(d.app.textContent.includes("未処理の動画"));
  assert.ok(d.app.textContent.includes("まだ解析されていません"));
});

test("profile links AI observations without promoting them to claims",async()=>{
  const {app}=await render("?character=misuzu",{"commu/knowledge-index.json":{rows:[],topics:[]},"commu/run-latest.json":{drafts:[{videoId:"-RXnJy-lTLQ",title:"観察テスト",processedSeconds:60,participantRefs:[{startSec:60,speaker:"美鈴",target:"プロデューサー"},{startSec:65,speaker:"別人",target:"別人"}]}]}});
  assert.ok(app.textContent.includes("1件の人物関連観察"));
  assert.ok(app.walk().some(e=>e.href==="https://www.youtube.com/watch?v=-RXnJy-lTLQ&t=60s"));
  assert.ok(app.textContent.includes("人物設定や関係性の事実には集計しません"));
});

test("knowledge search uses source and person filters without fabricating absence",async()=>{
  const {app}=await render("?view=knowledge&person=saki&q=昼寝");
  assert.ok(app.textContent.includes("発言・描写"));
  assert.ok(cls(app,"commu-evidence").length>0);
  const empty=await render("?view=knowledge&person=saki&q=全くない検索語");
  assert.ok(empty.app.textContent.includes("存在しないという意味ではありません"));
});

test("commu queue excludes clips and unclassified videos",async()=>{
 const {app}=await render("?view=collection",{"commu/inventory.json":{scan:{status:"complete"},videos:[
 {videoId:"abcdefghijk",title:"イベントコミュ 全話",category:"event",availability:"public",durationSeconds:1100},
 {videoId:"12345678901",title:"イベントコミュ 切り抜き",category:"event",availability:"public",durationSeconds:200},
 {videoId:"12345678902",title:"面白い場面",category:"unknown",availability:"public",durationSeconds:300}
 ]}});
 assert.equal(cls(app,"commu-queue-item").length,1);
 assert.ok(!app.textContent.includes("面白い場面"));
});

test("screen wording is separate from summaries and searchable by exact phrase and tone",async()=>{
 const id="-RXnJy-lTLQ";
 const ev={startSec:61,endSec:67,speaker:"テスト人物",phrase:"えっ、わたし……？",tone:"言い直している",speakerBasis:"screen_label",wordingBasis:"screen_only",phraseKind:"hesitation",paraphrase:"テスト要旨"};
 const draft={videoId:id,durationSeconds:645,processedSeconds:60,windows:{"60":{startSec:60,evidence:[ev]}}};
 const fixture={["commu/drafts/"+id+".json"]:draft};
 const ep=await renderUnrecorded("?commu=music-misuzu-kaisou-lullaby&mode=analysis",fixture);
 assert.ok(ep.app.textContent.includes(ev.phrase));
 assert.ok(ep.app.walk().some(e=>e.href==="https://www.youtube.com/watch?v=-RXnJy-lTLQ&t=61s"));
 const view=await renderUnrecorded("?draft="+id,fixture);
 assert.equal(cls(view.app,"commu-wording").filter(e=>e.textContent.includes(ev.phrase)).length,1);
 assert.ok(view.app.textContent.includes("画面のみ"));
 assert.ok(view.app.walk().some(e=>e.id==="line-61"));
 const row={...ev,id:"test",videoId:id,title:"テスト",category:"music",verification:"candidate",targetIds:[],mentionedIds:[],tags:[],topics:[]};
 for(const q of [ev.phrase,ev.tone]){
   const result=await renderUnrecorded("?view=knowledge&phrases=1&q="+encodeURIComponent(q),{"commu/knowledge-index.json":{topics:[],rows:[row,{...row,id:"test2",wordingBasis:"audio_only"}]}});
   assert.equal(cls(result.app,"commu-wording").length,1);
   assert.ok(result.app.walk().some(e=>e.href==="story-lab.html?draft="+id+"#line-61"));
   assert.equal(cls(result.app,"commu-evidence").length,1);
 }
});

test("coverage distinguishes holes, pending tail and cumulative seconds",()=>{
  const d={durationSeconds:311,processedSeconds:180,windows:{
    60:{startSec:60,endSec:120,coverage:[{}]},
    120:{startSec:120,endSec:180,status:"failed"},
    180:{startSec:180,endSec:240,coverage:[{}]},
    240:{startSec:240,endSec:300,coverage:[{}]}}};
  assert.deepEqual(M.coverageRanges(d),[
    {start:0,end:60,kind:"pending"},{start:60,end:120,kind:"processed"},
    {start:120,end:180,kind:"failed"},{start:180,end:300,kind:"processed"},
    {start:300,end:311,kind:"pending"}]);
});
test("audio detail, missing ranges and parallel caption evidence stay distinct",async()=>{
  const id="-RXnJy-lTLQ";
  const evidence={startSec:93,endSec:99,speaker:"テスト",paraphrase:"短い要旨",wordingBasis:"screen_audio_agree",speakerBasis:"screen_label",audioCue:"語尾が小さくなる",audioSummary:"迷いつつ参加を希望"};
  const win={startSec:60,endSec:120,coverage:[{startSec:90,endSec:100,audio:"clear",frames:"readable",dialogue:"present"}],evidence:[evidence]};
  const draft={title:"動画",durationSeconds:645,processedSeconds:60,windows:{0:{startSec:0,endSec:60,status:"failed"},60:win}};
  const fixture={["commu/drafts/"+id+".json"]:draft};
  const {app}=await renderUnrecorded("?draft="+id,fixture);
  assert.match(app.textContent,/画面＋音声1件/);
  assert.match(app.textContent,/語尾が小さくなる/);
  assert.match(app.textContent,/迷いつつ参加を希望/);
  assert.match(app.textContent,/02:00 〜 10:45/);
  const comparisons=cls(app,"commu-caption-links")[0].walk();
  assert.ok(comparisons.some(e=>e.href==="#line-93"));
  assert.ok(!comparisons.some(e=>e.href?.includes('evidence-e05')));
  win.coverage[0].audio="unavailable";
  const retry=await renderUnrecorded("?draft="+id,fixture);
  assert.doesNotMatch(cls(retry.app,"commu-evidence").map(e=>e.textContent).join(""),/語尾が小さくなる|迷いつつ参加を希望|画面＋音声/);
  assert.match(retry.app.textContent,/照合保留/);
});

test("automatic books join across videos and keep only current source links",()=>{
  const people={characters:[{id:"a"},{id:"b"}]};
  const drafts=["one","two","clip"].map(videoId=>({videoId,title:videoId,category:"event",processedSeconds:60,durationSeconds:180}));
  function row(videoId,startSec,speakerId,target){
    return {videoId,id:videoId+startSec,fingerprint:"current",category:"event",startSec,endSec:startSec+4,
      speakerId,targetIds:[target],mentionedIds:[],text:"記録",ambiguity:"low"};
  }
  const rows=[row("one",5,"a","b"),row("two",2,"b","a"),row("clip",0,"a","b"),
    {...row("two",9,"a","b"),reviewHold:"unresolved_speaker"}, {...row("one",20,"b","a"),wordingBasis:"conflict"},row("two",25,"a","b")];
  const note={id:"valid",topic:"relationship",characterIds:["a","b"],evidenceRefs:rows.slice(0,2).map(({id,fingerprint})=>({id,fingerprint}))};
  const entries=[note,{...note,id:"stale",evidenceRefs:[note.evidenceRefs[0],{id:"two2",fingerprint:"old"}]}];
  const lib=M.organize({episodes:[]},people,{rows,otherKinds:{two25:"recollection"}},{entries},drafts,new Set(["one","two"]));
  const view=M.perspective(lib,"a");
  assert.equal(lib.books.size,2);
  assert.deepEqual(view.notes.map(n=>n.id),["valid"]);
  assert.deepEqual(view.sources.map(s=>s.book.notes.length),[1,1]);
  assert.deepEqual(view.pairs.map(p=>[p.id,p.out.length,p.in.length,p.videos.size]),[["b",1,1,2]]);
  assert.deepEqual(M.moments(lib.books.get("one")).map(x=>x.part),[0]);
});

test("detailed source search retains later excerpts and profile links to it",async()=>{
  const id="-RXnJy-lTLQ";
  const rows=[1,290,558].map((startSec,i)=>({videoId:id,title:"確認",id:"r"+i,category:"music",startSec,endSec:startSec+4,
    speakerId:"misuzu",targetIds:[],mentionedIds:[],speakerBasis:"screen_label",wordingBasis:"screen_audio_agree",
    phrase:"テスト"+i,phraseKind:"ending",phraseScope:i===1?"sentence":"excerpt",text:"要旨"+i,tags:[],topics:[]}));
  const fixture={"commu/knowledge-index.json":{rows,topics:[]}};
  const {app}=await render("?view=knowledge&phrases=1",fixture);
  assert.equal(cls(app,"story-group").length,1);
  assert.ok(app.textContent.includes("一文候補"));
  assert.ok(app.textContent.includes("テスト1"));
  const rest=cls(app,"story-group")[0].children.find(x=>x.tagName==="details");
  rest.open=true;rest.listeners.toggle();rest.listeners.toggle();
  assert.equal(cls(app,"commu-wording").length,3);
  const person=(await render("?character=misuzu",fixture)).app;
  assert.ok(person.walk().some(e=>e.href==="story-lab.html?view=knowledge&person=misuzu"));
  assert.equal(cls(person,"story-pick").length,0);
});

test("encyclopedia navigation, icon-based speakers and grouped first reference",async()=>{
  const {app}=await render("?character=temari");
  assert.equal(cls(app,"profile-hero").length,1);
  assert.ok(!app.walk().some(x=>x.href?.includes("&world=")));
  const cards=cls(app,"profile-fact");
  assert.ok(cards.some(c=>cls(c,"profile-source").length>0));
  for(const c of cards){
    const urls=cls(c,"profile-source").map(x=>x.href.split("#")[0]);
    assert.equal(new Set(urls).size,urls.length);
  }
  const {app:search}=await render("?view=knowledge&person=temari");
  assert.ok(cls(search,"commu-person-chip").some(x=>x.walk().some(i=>i.tagName==="img"&&i.src.includes("tier-assets/"))));
  const lib=M.organize({episodes:[]},{characters:[{id:"a"}]},{
    rows:["hatsuboshi","affection"].map((category,i)=>({id:"r"+i,videoId:"v"+i,title:category,startSec:0,endSec:4,speakerId:"a",targetIds:[],mentionedIds:[],category,text:"確認",fingerprint:"1"}))
  },{entries:[]},["hatsuboshi","affection"].map((category,i)=>({videoId:"v"+i,title:category,category,processedSeconds:60,durationSeconds:100})),new Set(["v0","v1"]));
  assert.equal(M.perspective(lib,"a","main").sources.length,1);
  assert.equal(M.perspective(lib,"a","affection").sources.length,1);
});

test("corrected Shuka profile and old URL use the tier icon; erroneous character removed",async()=>{
  for(const query of ["?character=shuka","?character=shika"]){
    const {app}=await render(query);
    assert.ok(app.textContent.includes("村雨愁佳"));
    assert.ok(cls(app,"profile-hero")[0].walk().some(e=>e.tagName==="img"&&e.src==="idol-icons/shuka.webp"));
  }
  const {app}=await render("?view=people");
  assert.ok(!app.walk().some(e=>e.href==="story-lab.html?character=shika"));
  assert.ok(app.walk().some(e=>e.href==="story-lab.html?character=shuka"));
  assert.ok(!app.textContent.includes("詩花"));
});

test("mutual perspectives show both directional summaries and source context",async()=>{
  const {app}=await render("?view=relationships&from=saki&to=misuzu");
  const cards=cls(app,"story-direction");
  assert.equal(cards.length,2);
  assert.match(app.textContent,/眠|睡眠/);
  assert.match(cards[1].textContent,/昼寝/);
  assert.match(app.textContent,/海奏ララバイ/);
  assert.equal(cls(app,"story-select").length,2);
  assert.doesNotMatch(app.textContent,/世界線/);
});
test("address matrix uses provenance, all people and no filters",async()=>{
  const {app}=await render("?view=addresses&from=kanae&to=china");
  assert.equal(cls(app,"story-address-table").length,1);
  assert.match(app.textContent,/お嬢様/);
  assert.match(app.textContent,/要旨由来・原文未確認/);
  assert.equal(cls(app,"story-select").length,0);
  assert.match(app.textContent,/未確認/);
});

test("community outline is sourced, rejects stale fingerprints and shows separate character analysis",async()=>{
  const data=JSON.parse(fs.readFileSync(path.join(dir,"commu","knowledge-notes.json")));
  const {app}=await renderUnrecorded("?commu=music-misuzu-kaisou-lullaby&mode=analysis");
  assert.ok(cls(app,"wiki-scene").length>=2);
  assert.ok(app.textContent.includes(data.episodeEntries.find(n=>n.id==="lullaby-purpose").title));
  assert.match(app.textContent,/整理済みの場面のみ/);
  const entry=data.episodeEntries.find(n=>n.id==="lullaby-purpose");
  entry.evidenceRefs[0].fingerprint="stale";
  const invalid=(await renderUnrecorded("?commu=music-misuzu-kaisou-lullaby&mode=analysis",{"commu/knowledge-notes.json":data})).app;
  assert.ok(!invalid.walk().some(x=>x.id==="point-summary-plot-"+entry.id));
});

test("chronological records and unfiltered pair directory retain multiple sources",async()=>{
  const {app}=await render("?view=relationships");
  assert.ok(cls(app,"wiki-pair-card").length>5);
  const person=(await render("?character=misuzu")).app;
  assert.ok(cls(person,"profile-work").length>2);
  assert.doesNotMatch(person.textContent,/本人が呼ぶ名前/);
});

test("pair conversation retains both speakers, context, excerpts and changing perceptions",async()=>{
 const {app}=await render("?view=relationships&from=misuzu&to=kotone");
 assert.match(app.textContent,/敵同士でも友達でいられるか/);
 assert.match(app.textContent,/誤解していた/);
 const card=cls(app,"wiki-conversation-analysis").find(e=>e.textContent.includes("敵同士でも友達でいられるか"));
 assert.ok(card);assert.match(card.textContent,/双方の認識・関係性/);
 assert.ok(cls(card,"wiki-dialogue-line").length>15);
 assert.doesNotMatch(card.textContent,/中庭の通路/);
 assert.ok(cls(card,"commu-wording").length>0);
});
test("user supplied scene supports both directions without inventing video metadata",async()=>{
 const {app}=await render("?view=relationships&from=saki&to=sena");
 const card=cls(app,"wiki-conversation-analysis").find(e=>e.textContent.includes("成長限界を見据える"));
 assert.ok(card);assert.match(card.textContent,/あなただったらどうするの？/);
 assert.match(card.textContent,/近い将来の壁を予測/);
 assert.match(card.textContent,/コミュ名・動画時刻未確認/);
 assert.equal(cls(card,"wiki-manual-turn").length,5);
 assert.ok(!card.walk().some(e=>e.href?.includes("youtube.com")));
});

test("new reader renders automatic turns once, source navigation and inline analysis",async()=>{
 const id="-RXnJy-lTLQ",draft=JSON.parse(fs.readFileSync(path.join(dir,"commu","drafts",id+".json")));
 const {app}=await renderUnrecorded("?draft="+id);
 const turns=cls(app,"reader-turn");
 assert.equal(turns.length,Object.values(draft.windows).reduce((sum,w)=>sum+(w.evidence||[]).length,0));
 assert.equal(new Set(turns.map(e=>e.id)).size,turns.length);
 assert.ok(cls(app,"reader-toc-link").length>1);
 assert.ok(cls(app,"reader-scene").some(s=>cls(s,"reader-analysis").length>0));
 assert.ok(app.walk().some(e=>e.href==="story-lab.html?commu=music-misuzu-kaisou-lullaby"));
 const times=turns.map(e=>Number(e.id.split("-")[1]));
 assert.deepEqual(times,[...times].sort((a,b)=>a-b));
 const search=cls(app,"reader-search")[0];search.value="絶対にない検索文字";search.listeners.input();
 assert.equal(cls(app,"reader-turn").length,0);
 search.value="";search.listeners.input();assert.equal(cls(app,"reader-turn").length,turns.length);
});

test("primary navigation has two destinations; person uses sourced profile groups",async()=>{
 for(const q of ["","?view=episodes","?view=people","?view=relationships","?view=addresses","?view=knowledge","?view=collection","?draft=-RXnJy-lTLQ","?commu=music-misuzu-kaisou-lullaby","?character=misuzu"]){
   const {app}=await render(q);
   assert.deepEqual(cls(app,"commu-tab").map(e=>e.textContent),["コミュ","人物"],q);
   assert.ok(cls(app,"commu-utility")[0].walk().some(e=>e.href==="story-lab.html?view=collection"),q);
 }
 const {app}=await render("?character=misuzu");
 assert.ok(cls(app,"profile-group").length>0);
 assert.ok(cls(app,"profile-group").every(e=>M.profileSections.some(g=>"wiki-"+g.id===e.id)));
 assert.ok(cls(app,"profile-fact").some(e=>e.walk().some(x=>x.href?.includes("view=relationships&from=misuzu"))));
});

test("person profile uses complete canonical POINTs once, with facets and exact source anchors",async()=>{
 const k="commu/episodes/music-misuzu-kaisou-lullaby.json",ep=JSON.parse(fs.readFileSync(path.join(dir,k)));
 for(const person of ["saki","misuzu","shuka"]){
   const {app}=await render("?character="+person);
   const filter=cls(app,"profile-filter")[0];filter.value="-RXnJy-lTLQ";filter.listeners.change();
   const cards=cls(app,"profile-fact"),points=M.recordingList(ep).flatMap(rec=>rec.commentaryPoints.filter(p=>p.facets.some(f=>f.characterId===person)).map(p=>({rec,p})));
   if(!points.length)continue;
   assert.equal(cards.length,points.length);
   for(const {rec,p} of points){
     const matches=cards.filter(c=>cls(c,"point-title").some(t=>t.textContent===p.title));
     assert.equal(matches.length,1,p.title);
     const card=matches[0];
     assert.equal(cls(card,"point-body")[0].textContent,p.body);
     assert.equal(cls(card,"point-facet").length,p.facets.filter(f=>f.characterId===person).length);
     assert.ok(cls(card,"profile-point-source").some(e=>e.href==="story-lab.html?commu="+ep.id+"#point-"+rec.id+"-"+p.id));
   }
   assert.equal(cls(app,"profile-reference").length,0);
 }
 const bad=structuredClone(ep);
 bad.recording.commentaryPoints[0].evidenceRefs[0].fingerprint="stale";
 const {app}=await render("?character=misuzu",{[k]:bad});
 assert.ok(!cls(app,"profile-point").some(c=>cls(c,"point-title").some(t=>t.textContent===bad.recording.commentaryPoints[0].title)));
});
test("idol navigation distinguishes owners from participants and other categories",async()=>{
  const {app}=await render("?view=episodes&category=idol");
  assert.ok(cls(app,"browse-idol-card").some(e=>e.href.includes("owner=misuzu")));
  assert.ok(!cls(app,"browse-idol-card").some(e=>e.href.includes("owner=producer")));
  const music=(await render("?view=episodes&category=idol&owner=misuzu&kind=music")).app;
  assert.ok(cls(music,"browse-record").some(e=>e.textContent.includes("海奏ララバイ")));
  assert.ok(cls(music,"browse-record").some(e=>e.textContent.includes("未解析")));
  assert.ok(!cls(music,"browse-record").some(e=>e.textContent.includes("どたばた")));
  const saki=(await render("?view=episodes&category=idol&owner=saki&kind=music")).app;
  assert.ok(!cls(saki,"browse-record").some(e=>e.textContent.includes("海奏ララバイ")));
  const affection=(await render("?view=episodes&category=idol&owner=kanae&kind=affection")).app;
  assert.ok(cls(affection,"browse-step").some(e=>e.textContent.includes("エピソード0")));
  assert.ok(cls(affection,"browse-record").some(e=>e.textContent.includes("1～10話")));
  const support=(await render("?view=episodes&category=support")).app;
  const button=cls(support,"browse-filter-person").find(e=>e["aria-label"]==="秦谷美鈴");
  button.listeners.click();
  assert.ok(cls(support,"browse-record").length>0);
  assert.ok(cls(support,"browse-record").every(e=>e.walk().some(x=>x.title==="秦谷美鈴")||e.textContent.includes("サポート")));
  assert.ok(!cls(support,"browse-record").some(e=>e.textContent.includes("未解析")));
  assert.equal(button["aria-pressed"],"true");
});

test("unlocked reader shows only exact dialogue, separate analysis and persistent access",async()=>{
 const keyPath="commu/episodes/music-misuzu-kaisou-lullaby.json";
 const ep=JSON.parse(fs.readFileSync(path.join(dir,keyPath)));
 delete ep.additionalRecordings;
 const texts=ep.recording.turns.map((t,i)=>"画面原文テスト "+i);
 sealFixture(ep,ep.recording,texts);
 const storage=new Map(),fixtures={[keyPath]:ep};
 const opened=await render("?commu="+ep.id,fixtures,{hash:"#read="+testKey.toString("base64url"),storage});
 const app=opened.app;
 assert.deepEqual(cls(app,"reader-turn-text").map(x=>x.textContent),texts);
 assert.equal(cls(app,"reader-turn").length,48);
 assert.equal(cls(app,"dialogue-nav").length,0);
 // Shared speaker gradients use distinct palette tokens without altering dialogue text.
 const lines=cls(app,"reader-turn");
 assert.ok(lines.every(e=>typeof e.style==="string"&&e.style.includes("--member-end:")));
 assert.ok(new Set(lines.map(e=>e.style)).size>=3);
 assert.ok(cls(app,"dialogue-header")[0].style.includes("--member:#8e76cd"));

 const list=cls(app,"dialogue-list")[0],points=cls(list,"dialogue-point");
 assert.equal(points.length,5);
 for(const p of ep.recording.commentaryPoints){
   const card=points.find(x=>x.id==="point-episode-1-"+p.id);
   const end=p.evidenceRefs.at(-1).id;
   assert.ok(list.children.indexOf(card)>list.children.findIndex(x=>x.id==="recording-"+end));
   assert.equal(cls(card,"point-body")[0].textContent,p.body);
   assert.equal(cls(card,"reader-turn-text").length,0);
   assert.ok(cls(card,"point-facet").every(x=>x.href.includes("character=")));
   assert.equal(cls(card,"reader-ref").length,p.evidenceRefs.length);
 }
 assert.ok(cls(app,"reader-turn").every(x=>!cls(x,"dialogue-point").length));
 const search=cls(app,"reader-search")[0];
 search.value="理想の休み方";search.listeners.input();
 assert.ok(cls(list,"dialogue-point").some(p=>p.id==="point-episode-1-nap-friends"));
 assert.ok(list.children.some(x=>x.id==="recording-turn-000021"));
 assert.ok(!app.walk().some(e=>e.type==="file"));
 assert.ok(cls(app,"reader-turn").every(x=>x.walk().every(e=>!e.href?.includes("&t="))));
 const again=await render("?commu="+ep.id,fixtures,{storage});
 assert.deepEqual(cls(again.app,"reader-turn-text").map(x=>x.textContent),texts);
 const pair=(await render("?view=relationships&from=misuzu&to=saki")).app;
 assert.ok(pair.textContent.includes("普段の咲季とは相性がよくない"));
 assert.ok(pair.walk().some(e=>e.href?.includes("recording=episode-1#recording-turn-000022")));
});
test("several recordings form one ordered dialogue list with unique anchors",async()=>{
 const k="commu/episodes/music-misuzu-kaisou-lullaby.json",ep=JSON.parse(fs.readFileSync(path.join(dir,k)));
 const a=ep.recording,b=structuredClone(a);b.id="episode-2";b.label="第2話";b.turns=b.turns.slice(0,2);delete b.excerpts;
 const textsA=a.turns.map((r,i)=>"第1の原文 "+i),textsB=["次の原文A","次の原文B"];
 sealFixture(ep,a,textsA);sealFixture(ep,b,textsB);ep.additionalRecordings=[b];
 b.subtitle="テストのサブタイトル";
 const {app}=await render("?commu="+ep.id,{[k]:ep},{hash:"#read="+testKey.toString("base64url"),storage:new Map()});
 assert.deepEqual(cls(app,"reader-turn-text").map(x=>x.textContent),[...textsA,...textsB]);
 assert.equal(cls(app,"dialogue-list").length,1);
 assert.equal(new Set(cls(app,"reader-turn").map(e=>e.id)).size,50);
 assert.equal(cls(app,"episode-part").length,0);
 const picker=cls(app,"reader-part-tab");
 assert.ok(picker.some(x=>x.textContent.includes("テストのサブタイトル")));
 picker.find(x=>x.textContent.startsWith("第2話")).listeners.click();
 assert.deepEqual(cls(app,"reader-turn-text").map(x=>x.textContent),textsB);
 picker.find(x=>x.textContent==="全話").listeners.click();
 assert.deepEqual(cls(app,"reader-turn-text").map(x=>x.textContent),[...textsA,...textsB]);
 const linked=(await render("?commu="+ep.id+"&recording=episode-2",{[k]:ep},{hash:"#read="+testKey.toString("base64url"),storage:new Map()})).app;
 assert.deepEqual(cls(linked,"reader-turn-text").map(x=>x.textContent),textsB);
});
test("second independent recording is routed under its actual title and profile facts cite it",async()=>{
 const keyPath="commu/episodes/support-tanoshiku-nayamou.json",ep=JSON.parse(fs.readFileSync(path.join(dir,keyPath)));
 const texts=ep.recording.turns.map((t,i)=>"画面原文テスト "+i);sealFixture(ep,ep.recording,texts);
 const {app}=await render("?commu=support-tanoshiku-nayamou&recording=episode-1",{[keyPath]:ep},{hash:"#read="+testKey.toString("base64url")});
 assert.deepEqual(cls(app,"reader-turn-text").map(e=>e.textContent),texts);
 assert.ok(app.textContent.includes("楽しく悩もう"));
 assert.ok(app.textContent.includes("湯葉鍋"));
 assert.ok(app.textContent.includes("花海ファーム"));
 const p=await render("?character=kotone");
 assert.ok(p.app.textContent.includes("価格"));
 assert.ok(p.app.walk().some(e=>e.href?.includes("support-tanoshiku-nayamou#point-episode-1-")));
});

test("conflicting identities retain their place without attributing dialogue",async()=>{
 const {app}=await renderUnrecorded("?draft=-RXnJy-lTLQ");
 for(const sec of [180,278,372,420,474,589]){
   const line=cls(app,"reader-turn").find(e=>e.id==="line-"+sec);
   assert.ok(line.textContent.includes("話者保留"));
   assert.ok(!/紫雲|稔仁|影佳|莉季/.test(line.textContent));
 }
});

test("public browse and locked reader never expose an upload control or summary as dialogue",async()=>{
 const {app:browse}=await render("?view=episodes");
 assert.ok(!browse.walk().some(e=>e.type==="file"));
 const {app}=await render("?commu=music-misuzu-kaisou-lullaby");
 const ep=JSON.parse(fs.readFileSync(path.join(dir,"commu/episodes/music-misuzu-kaisou-lullaby.json")));
 assert.equal(cls(app,"reader-turn-text").length,0);
 assert.equal(cls(app,"dialogue-point").length,0);
 assert.ok(!cls(app,"reader-turn-text").some(e=>e.textContent.includes("ぼんやりしている咲季との雑談")));
 assert.ok(app.textContent.includes("収録済み "+M.recordingList(ep).reduce((n,r)=>n+r.turns.length,0)+"件・現在表示 0件"));
 assert.ok(app.textContent.includes("セリフをすべて表示"));
 assert.ok(!app.walk().some(e=>e.type==="file"));
});
test("recording-only source opens without a fictitious YouTube URL",async()=>{
 const catalog=JSON.parse(fs.readFileSync(path.join(dir,"commu/catalog.json"),"utf8"));
 const template=JSON.parse(fs.readFileSync(path.join(dir,"commu",catalog.episodes[0].file),"utf8"));
 const rec=structuredClone(template.recording);
 delete rec.privateDialogue;delete rec.excerpts;delete rec.readingNotes;delete rec.highlights;
 const id="local-test-source",vid="recording-test-story",dur=rec.durationSeconds;
 const meta={...catalog.episodes[0],id,sourceKind:"recording",sourceVideoId:vid,file:"episodes/"+id+".json",durationSeconds:dur,title:"録画のみのコミュ"};
 catalog.episodes.push(meta);
 const ep={...template,id,source:{...template.source,videoId:vid,kind:"recording",url:null,durationSeconds:dur},coverage:{status:"partial",durationSeconds:dur,intervals:[{startSec:0,endSec:dur,status:"not_fully_verified"}],gaps:[]},evidence:[],claims:[],recording:rec};
 const {app}=await render("?commu="+id,{"commu/catalog.json":catalog,["commu/"+meta.file]:ep});
 assert.ok(app.textContent.includes("録画のみのコミュ"));
 assert.ok(app.textContent.includes("出典：提供録画"));
 assert.equal(cls(app,"reader-turn").length,0);
 assert.ok(!app.walk().some(x=>x.href?.includes("youtube.com/watch?v="+vid)));
});
test("Lullaby reader shows 1 of 3 and distinguishes unrecorded episodes",async()=>{
 const k="commu/episodes/music-misuzu-kaisou-lullaby.json",ep=JSON.parse(fs.readFileSync(path.join(dir,k)));delete ep.additionalRecordings;
 const {app}=await render("?commu=music-misuzu-kaisou-lullaby&recording=episode-1",{[k]:ep});
 const bar=cls(app,"episode-progress-track")[0];
 assert.equal(bar["aria-valuenow"],"1");
 assert.equal(bar["aria-valuemax"],"3");
 assert.equal(cls(bar,"has-recording").length,1);
 assert.equal(cls(app,"episode-part").length,0);
 assert.ok(app.textContent.includes("収録 1 / 3話"));
 assert.ok(app.textContent.includes("33%"));
});

test("recorded stories have one reader even through legacy analysis routes",async()=>{
 const k="commu/episodes/music-misuzu-kaisou-lullaby.json",ep=JSON.parse(fs.readFileSync(path.join(dir,k)));
 delete ep.additionalRecordings;
 const texts=ep.recording.turns.map((t,i)=>"収録済み原文 "+i);
 sealFixture(ep,ep.recording,texts);
 const fixtures={[k]:ep},storage=new Map();
 const regular=await render("?commu="+ep.id,fixtures,{hash:"#read="+testKey.toString("base64url"),storage});
 for(const [query,hash] of [["?draft=-RXnJy-lTLQ","#line-93"],["?commu="+ep.id+"&mode=analysis",""],["?commu="+ep.id,"#evidence-e05"]]){
   const {app}=await render(query,fixtures,{hash,storage});
   assert.deepEqual(cls(app,"reader-turn-text").map(e=>e.textContent),texts);
   assert.equal(cls(app,"dialogue-point").length,5);
   assert.equal(cls(app,"episode-progress-track")[0]["aria-valuenow"],"1");
   assert.equal(cls(app,"reader-switch").length,0);
 }
 assert.equal(cls(regular.app,"reader-turn").length,48);
 const list=await render("?view=episodes&category=idol&owner=misuzu&kind=music",fixtures);
 const cards=cls(list.app,"browse-record").filter(e=>e.textContent.includes("海奏ララバイ"));
 assert.equal(cards.length,1);assert.equal(cards[0].href,"story-lab.html?commu="+ep.id);
 assert.ok(cards[0].textContent.includes("セリフ収録"));
 const publicReader=await render("?draft=-RXnJy-lTLQ",fixtures);
 assert.equal(cls(publicReader.app,"reader-turn-text").length,0);
 assert.ok(publicReader.app.textContent.includes("収録済み 48件・現在表示 0件"));
});

test("private reader recovery envelope retains old envelope and opens all rows in a new browser",async()=>{
 const k="commu/episodes/music-misuzu-kaisou-lullaby.json",ep=JSON.parse(fs.readFileSync(path.join(dir,k)));
 delete ep.additionalRecordings;
 const rec=ep.recording,original=structuredClone(rec.privateDialogue);
 const texts=rec.turns.map((r,i)=>"復旧テスト "+i);
 sealFixture(ep,rec,texts);rec.privateDialogueAlternates=[rec.privateDialogue];rec.privateDialogue=original;
 const {app}=await render("?commu="+ep.id,{[k]:ep},{hash:"#read="+testKey.toString("base64url"),storage:new Map()});
 assert.deepEqual(cls(app,"reader-turn-text").map(x=>x.textContent),texts);
 assert.deepEqual(rec.privateDialogue,original);
});

test("unrecorded communities have explicit progress and collection separates completion",async()=>{
 const {app}=await render("?view=episodes&category=idol&owner=misuzu&kind=music");
 const cards=cls(app,"browse-record");
 const ep=JSON.parse(fs.readFileSync(path.join(dir,"commu/episodes/music-misuzu-kaisou-lullaby.json")));
 const count=M.recordingList(ep).reduce((n,r)=>n+r.turns.length,0);
 assert.ok(cards.some(c=>c.textContent.includes("海奏ララバイ")&&c.textContent.includes("原文 "+count+"件")));
 assert.ok(cards.some(c=>c.textContent.includes("未収録")&&c.textContent.includes("全話数未確定")));
 const collection=(await render("?view=collection")).app;
 assert.ok(collection.textContent.includes("コミュ完成進捗"));
 assert.ok(collection.textContent.includes("原文収録あり 2コミュ"));
});

test("summary-only profile uses person-specific authored insights and links back to the same POINT",async()=>{
 const vid="wS0nQ3LRFLM";
 const {app:story}=await render("?draft="+vid);
 const point=cls(story,"dialogue-point").find(p=>p.id==="point-summary-insight-misuzu-kotone-friends%3Amisuzu");
 assert.ok(point,"summary reader has an authored insight");
 assert.ok(point.textContent.includes("考察候補"));
 assert.ok(point.textContent.includes("根拠の発言・描写（要約）"));
 assert.ok(cls(point,"point-evidence-excerpt").length>0);
 const local=cls(point,"reader-ref").filter(x=>x.href.startsWith("#"));
 assert.ok(local.length>0);
 for(const a of local){
   const target=story.walk().find(x=>x.id===a.href.slice(1));
   assert.ok(target&&target.className.includes("point-evidence"),a.href);
 }
 const searchBox=cls(story,"reader-search")[0];searchBox.value="ことねへの誤解を認めても勝負は譲らない";searchBox.listeners.input();
 const result=cls(story,"dialogue-point").find(p=>p.id===point.id);
 assert.ok(result);
 for(const a of cls(result,"reader-ref").filter(x=>x.href.startsWith("#")))assert.ok(story.walk().some(x=>x.id===a.href.slice(1)));
 searchBox.value="";searchBox.listeners.input();
 assert.ok(cls(story,"reader-observation-text").length>0);
 assert.equal(cls(story,"reader-turn-text").length,0);
 const {app}=await render("?character=misuzu");
 const source=cls(app,"profile-filter")[0];source.value=vid;source.listeners.change();
 const card=cls(app,"profile-point").find(p=>cls(p,"profile-point-source").some(a=>a.href==="story-lab.html?draft="+vid+"#"+point.id));
 assert.ok(card,"profile has the same authored POINT");
 assert.equal(cls(card,"point-body")[0].textContent,cls(point,"point-body")[0].textContent);
 assert.match(cls(card,"point-title")[0].textContent,/ことねへの誤解/);
 assert.ok(card.textContent.includes("要約に基づく考察候補"));
 assert.ok(cls(card,"profile-source-context").length);
 const tab=cls(app,"profile-section-tab").find(x=>x.textContent==="人間関係");tab.listeners.click();
 const search=cls(app,"profile-search")[0];search.value="絶対に存在しないテーマ";search.listeners.input();assert.equal(cls(app,"profile-fact").length,0);
 search.value="ことねへの誤解";search.listeners.input();assert.ok(cls(app,"profile-fact").length>0);
 const other=(await render("?character=kotone")).app;
 assert.ok(cls(other,"point-title").some(x=>x.textContent==="同じユニットでも仲が良くなるとは限らないと考える"));
 assert.ok(!cls(other,"point-title").some(x=>x.textContent==="ことねへの誤解を認めても勝負は譲らない"));
 const data=JSON.parse(fs.readFileSync(path.join(dir,"commu/profile-facts.json")));
 data.insights.find(x=>x.id==="misuzu-kotone-friends:misuzu").evidenceRefs[0].fingerprint="stale";
 const broken=(await render("?character=misuzu",{"commu/profile-facts.json":data})).app;
 assert.ok(!cls(broken,"point-title").some(x=>x.textContent==="ことねへの誤解を認めても勝負は譲らない"));
});

test("profile headings identify specific topics rather than a relationship-name template",async()=>{
 const {app}=await render("?character=lilja");
 const titles=cls(app,"point-title").map(x=>x.textContent);
 assert.ok(titles.includes("清夏のバルーンアートの腕前に感心する"));
 assert.ok(titles.includes("リーダーを任された企画に清夏を誘う"));
 assert.ok(titles.every(t=>!/との\s*(?:関わり(?:方)?|関係(?:性)?)$/.test(t)));
 const data=JSON.parse(fs.readFileSync(path.join(dir,"commu/profile-facts.json")));
 data.insights=[];
 const fallback=(await render("?character=lilja",{"commu/profile-facts.json":data})).app;
 const old=cls(fallback,"point-title").map(x=>x.textContent);
 assert.ok(old.includes("清夏が恐竜だと思ったバルーンアート"));
 assert.ok(old.every(t=>!/との\s*(?:関わり(?:方)?|関係(?:性)?)$/.test(t)));
});

test("summary chapters filter only confirmed ranges and keep the unknown compilation range honest",async()=>{
 const id="wS0nQ3LRFLM",key="commu/drafts/"+id+".json";
 const d=JSON.parse(fs.readFileSync(path.join(dir,key)));
 const normal=(await render("?draft="+id)).app;
 assert.match(normal.textContent,/第16〜20話（話ごとの境界未確認）/);
 assert.equal(cls(normal,"reader-part-tab").length,0);
 d.sourceParts=[{number:16,startSec:0,endSec:300,basis:"screen_title",subtitle:"確認済みサブタイトル"},{number:17,startSec:300,endSec:600,basis:"screen_title"}];
 const {app}=await render("?draft="+id,{[key]:d});
 const total=cls(app,"reader-turn").length;
 const selected=cls(app,"reader-part-tab").find(x=>x.textContent.includes("確認済みサブタイトル"));
 assert.ok(selected);selected.listeners.click();
 const shown=cls(app,"reader-turn");assert.ok(shown.length>0&&shown.length<total);
 assert.ok(shown.every(x=>Number(x.id.split("-")[1])<300));
 cls(app,"reader-part-tab").find(x=>x.textContent==="全話").listeners.click();
 assert.equal(cls(app,"reader-turn").length,total);
});

test("affection shows all four shared step slots and separates absent videos from release status",async()=>{
 const {app}=await render("?view=episodes&category=idol&owner=kanae&kind=affection");
 assert.equal(cls(app,"browse-step").filter(x=>x.id?.startsWith("affection-step-")).length,4);
 assert.ok(app.textContent.includes("動画未登録（公開状況は未判定）"));
 const step1=cls(app,"browse-step").find(x=>x.id==="affection-step-1");
 assert.ok(step1.textContent.includes("1～10話まとめ"));
});
test("next Drive candidates omit all recorded Lullaby and retain separate video-processing rates",async()=>{
 const {app}=await render("?view=collection");
 assert.ok(app.textContent.includes("親愛度コミュのSTEP別進捗"));
 assert.ok(cls(app,"affection-matrix-row").length>=15);
 assert.ok(cls(app,"input-task").length>0);
 assert.ok(!cls(app,"input-task").some(x=>x.walk().some(a=>a.href?.includes("-RXnJy-lTLQ"))));
 assert.ok(cls(app,"source-analysis-progress").length>0);
});

test("opening an older private link does not overwrite newer access to all recordings",async()=>{
 const k="commu/episodes/music-misuzu-kaisou-lullaby.json",ep=JSON.parse(fs.readFileSync(path.join(dir,k)));
 const old=randomBytes(32),fresh=randomBytes(32),storage=new Map(),records=[ep.recording,...ep.additionalRecordings];
 for(const r of records){delete r.privateDialogueAlternates;sealFixture(ep,r,r.turns.map((t,i)=>"test "+r.id+" "+i),fresh);}
 const freshEnvelope=ep.recording.privateDialogue;
 sealFixture(ep,ep.recording,ep.recording.turns.map((t,i)=>"test "+ep.recording.id+" "+i),old);
 ep.recording.privateDialogueAlternates=[freshEnvelope];
 const q="?commu="+ep.id,fixture={[k]:ep};
 const locked=(await render(q,fixture,{storage,hash:"#read="+old.toString("base64url")})).app;
 assert.equal(cls(locked,"reader-turn-text").length,48);
 cls(locked,"reader-part-tab").find(x=>x.textContent==="第2話").listeners.click();
 assert.match(locked.textContent,/この話の原文は収録済み/);
 const all=(await render(q,fixture,{storage,hash:"#read="+fresh.toString("base64url")})).app;
 assert.equal(cls(all,"reader-turn-text").length,113);
 const reopened=(await render(q,fixture,{storage,hash:"#read="+old.toString("base64url")})).app;
 assert.equal(cls(reopened,"reader-turn-text").length,113);
 const plain=(await render(q,fixture,{storage})).app;
 assert.equal(cls(plain,"reader-turn-text").length,113);
});

test("memorable user-supplied technique name is searchable in Hiro profile and linked to its original scene",async()=>{
 const {app}=await render("?character=hiro");
 const search=cls(app,"profile-search")[0];search.value="ハイパー広スラッシュ";search.listeners.input();
 const matching=cls(app,"profile-point").filter(p=>p.textContent.includes("ハイパー広スラッシュ"));
 assert.equal(matching.length,1);
 assert.match(matching[0].textContent,/少年漫画/);
 assert.match(matching[0].textContent,/利用者提供・要旨にも記録/);
 assert.ok(cls(matching[0],"profile-source").some(a=>a.href==="story-lab.html?draft=VtWUgrCPi68#line-110"));
 assert.ok(cls(matching[0],"profile-point-source").some(a=>a.href.includes("point-summary-insight-hiro-hyper-slash")));
 const evidence=(await render("?view=knowledge&q="+encodeURIComponent("ハイパー広スラッシュ"))).app;
 assert.ok(evidence.textContent.includes("みんなも読んでみてっ"));
});
