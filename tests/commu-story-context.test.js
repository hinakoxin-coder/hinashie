const assert=require("node:assert/strict");
const M=require("../fukuoka-trip-deploy/commu-model.js");
const cfg=require("../fukuoka-trip-deploy/commu/story-context.json");
const people=require("../fukuoka-trip-deploy/commu/characters.json");
const catalog=require("../fukuoka-trip-deploy/commu/catalog.json");
const eps=[require("../fukuoka-trip-deploy/commu/episodes/affection-misuzu-01-37.json"),require("../fukuoka-trip-deploy/commu/episodes/music-misuzu-kaisou-lullaby.json")];
const books=new Map(eps.map(e=>[e.source.videoId,catalog.episodes.find(x=>x.id===e.id)]));
const recordings=eps.flatMap(e=>M.recordingList(e).map(r=>({book:books.get(e.source.videoId),recording:r,rows:M.recordingRows(e,books.get(e.source.videoId),people,r.id)})));
const rows=recordings.flatMap(r=>r.rows),lib={books,rows,recordings,notes:[],rowMap:new Map(rows.map(r=>[r.id,r])),manualConversations:[]};
assert.equal(cfg.units.length,7);assert.deepEqual(M.unitMembers(cfg,"syngup"),["temari","misuzu","rinwa"]);
for(const u of cfg.units)assert.ok(u.members.every(id=>people.characters.some(p=>p.id===id)));
assert.equal(M.publicText("スコイドＰくん"),"プロデューサーくん");
assert.equal(M.publicText("プロデューサーさん"),"プロデューサーさん");
assert.ok(!rows.some(r=>r.text.includes("スコイド")));
assert.equal(M.storyPhase({sourceTimeline:"episode-31"},books.get(eps[0].source.videoId),cfg).id,"step4");
assert.equal(M.storyPhase({},books.get(eps[1].source.videoId),cfg).basis,"user_context");
assert.equal(M.storyPhase({category:"event",title:"新規コミュ"},{},cfg).id,"unknown");
for(const topic of [...cfg.unitTimelines.syngup,...cfg.characterTopics.misuzu])for(const s of topic.sources){
 const ep=eps.find(e=>e.id===s.episodeId);assert.ok(ep);
 assert.ok(M.recordingPoints(ep,books.get(ep.source.videoId),people,s.recordingId).some(p=>p.id===s.pointId));
}
const forms=M.addressEntries(lib,people,"all",cfg);
assert.ok(forms.length>0);assert.ok(forms.every(r=>!r.form.includes("スコイド")));
console.log("Story context, unit source citations, display aliases, timeline and addresses: OK");
