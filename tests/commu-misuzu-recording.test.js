/* Regression: full-episode OCR data stays distinct from legacy summaries. */
const assert=require("node:assert/strict");
const M=require("../fukuoka-trip-deploy/commu-model.js");
const ep=require("../fukuoka-trip-deploy/commu/episodes/affection-misuzu-01-37.json");
const people=require("../fukuoka-trip-deploy/commu/characters.json");
const catalog=require("../fukuoka-trip-deploy/commu/catalog.json");
const meta=catalog.episodes.find(e=>e.id===ep.id);
const progress=M.partProgress(meta,ep);
assert.equal(progress.available,37);assert.equal(progress.pointedParts,37);
assert.ok(progress.reviewResolved>=36);assert.ok(progress.heldCount<=1);
const rows=M.recordingList(ep).flatMap(r=>M.recordingRows(ep,meta,people,r.id));
assert.ok(rows.length>=2495);
for(const rec of M.recordingList(ep)){
  const points=M.recordingPoints(ep,meta,people,rec.id);
  assert.ok(points.length>0);assert.equal(points.length,rec.commentaryPoints.length);
  assert.ok(points.every(p=>p.refs.every(r=>!r.ocrReview)));
  for(const p of points)assert.equal(M.notableTerms(p.notableTerms,p.refs).length,p.notableTerms?.length||0);
}
const book={...meta,rows,sourceVideoId:ep.source.videoId};
const lib={books:new Map([[ep.source.videoId,book]]),rowMap:new Map(rows.map(r=>[r.id,r])),notes:[],manualConversations:[]};
assert.equal(M.candidatePoints(book,ep,people,{entries:[]}).length,0);
const profile=M.profileArticles(lib,people,[ep],"misuzu",{entries:[]});
assert.ok(profile.articles.length>=64);assert.ok(profile.articles.every(a=>a.kind==="point"));
console.log("Misuzu recording, progress, citations, notable terms and profile: OK");
