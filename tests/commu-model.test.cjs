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
  assert.equal(M.filterEpisodes(catalog,people,episodes,"",["support"],[]).length,0);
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
