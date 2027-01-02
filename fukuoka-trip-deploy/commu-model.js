/* Shared community knowledge model — no DOM or network dependency. */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.CommuModel = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";
  const categories = new Set(["hatsuboshi","affection","event","music","support"]);
  const review = new Set(["candidate","caption_supported","source_verified","disputed"]);
  const episodeReview = new Set(["partial","needs_review","verified"]);
  const validId = s => typeof s === "string" && /^[a-z0-9][a-z0-9_-]*$/.test(s);
  const nonempty = s => typeof s === "string" && !!s.trim();
  const integer = n => Number.isInteger(n);
  // Replace player-specific producer names in the view only; source fingerprints remain intact.
  function publicText(s){return typeof s==="string"?s.replace(/スコイド\s*[PＰ]/gu,"プロデューサー"):s;}
  function normalize(s){ return String(s ?? "").normalize("NFKC").replace(/\s+/g,"").toLowerCase(); }
  function time(seconds){
    if (!integer(seconds) || seconds < 0) return "不明";
    const h=Math.floor(seconds/3600), m=Math.floor(seconds%3600/60), s=seconds%60;
    return (h ? h+":"+String(m).padStart(2,"0") : String(m).padStart(2,"0"))+":"+String(s).padStart(2,"0");
  }
  function videoUrl(videoId, start){
    if (typeof videoId !== "string" || !/^[A-Za-z0-9_-]{11}$/.test(videoId)) throw Error("Invalid video ID");
    const url=new URL("https://www.youtube.com/watch");
    url.searchParams.set("v",videoId);
    if (integer(start) && start>=0) url.searchParams.set("t",start+"s");
    return url.href;
  }
  function detailUrl(id){ if(!validId(id)) throw Error("Invalid community ID"); return "story-lab.html?commu="+encodeURIComponent(id); }
  function characterUrl(id){ if(!validId(id)) throw Error("Invalid character ID"); return "story-lab.html?character="+encodeURIComponent(id); }
  function byId(array){ return new Map((array??[]).map(x=>[x.id,x])); }
  function validate(catalog, characterData, episodes){
    const errors=[];
    const err=(s)=>errors.push(s);
    if(catalog.schemaVersion!==1||characterData.schemaVersion!==1)err("schemaVersion");
    const people=byId(characterData.characters), entries=byId(catalog.episodes), ids=new Set();
    function unique(rows, label){ids.clear(); for(const row of rows){ if(!validId(row.id)||ids.has(row.id))err(label+": invalid/duplicate "+row.id);ids.add(row.id);}}
    unique(characterData.characters,"character"); unique(catalog.episodes,"episode");
    if(catalog.categories.length!==5 || new Set(catalog.categories.map(c=>c.id)).size!==5 || catalog.categories.some(c=>!categories.has(c.id)))err("five category registry");
    for(const p of characterData.characters){if(!nonempty(p.name))err("character name "+p.id);}
    const refs=(items, label)=>{if(!Array.isArray(items)||items.some(x=>!people.has(x))||new Set(items).size!==items.length)err("character reference "+label);};
    if(!Array.isArray(episodes) || episodes.length!==entries.size)err("episode count mismatch");
    unique(episodes,"episode detail");
    for(const ep of episodes){
      const e=entries.get(ep.id);
      if(!e){err("unknown episode "+ep.id);continue;}
      if(ep.schemaVersion!==1||!episodeReview.has(ep.reviewStatus)||ep.reviewStatus!==e.reviewStatus||!categories.has(e.category)||e.file!=="episodes/"+e.id+".json")err("episode metadata "+e.id);
      refs(e.characterIds,e.id);refs(e.mentionedIds,e.id);
      if(e.characterIds.some(x=>e.mentionedIds.includes(x)))err("appearance/mention overlap "+e.id);
      if(e.partCount!==undefined&&(!integer(e.partCount)||e.partCount<1||e.partCount>100))err("invalid part count "+ep.id);
      const recs=recordingList(ep),recIds=new Set();
      for(const r of recs){
        if(recIds.has(r.id)||e.partCount&& !Array.from({length:e.partCount},(_,i)=>"episode-"+(i+1)).includes(r.id))err("invalid recording part "+ep.id);
        recIds.add(r.id);
        try{recordingRows(ep,e,characterData,r.id);}catch{err("invalid recording "+ep.id);}
      }
      const dur=ep.source.durationSeconds;
      if(!integer(dur)||dur<=0||dur!==e.durationSeconds||ep.source.videoId!==e.sourceVideoId||ep.source.publishedDate!==e.publishedDate)err("source metadata "+ep.id);
      if(ep.source.kind==="recording"){
        if(e.sourceKind!=="recording"||!/^recording-[a-z0-9][a-z0-9_-]{3,59}$/.test(ep.source.videoId)||ep.source.url!==null||!ep.recording||ep.recording.durationSeconds!==dur||ep.evidence.length||ep.claims.length)err("invalid independent source "+ep.id);
      }else{
        if(e.sourceKind==="recording")err("source kind mismatch "+ep.id);
        try{if(videoUrl(ep.source.videoId)!==ep.source.url)err("noncanonical source URL "+ep.id);}catch{err("bad source URL "+ep.id);}
      }
      if(ep.coverage.durationSeconds!==dur||!["partial","complete"].includes(ep.coverage.status))err("coverage "+ep.id);
      let cursor=0;
      for(const range of ep.coverage.intervals){
        if(!integer(range.startSec)||!integer(range.endSec)||range.startSec!==cursor||range.endSec<=range.startSec||range.endSec>dur||!["verified","not_fully_verified","no_dialogue","failed"].includes(range.status))err("coverage gap/invalid "+ep.id);
        cursor=range.endSec;
      }
      if(cursor!==dur)err("coverage not to duration "+ep.id);
      if(ep.coverage.status==="complete"&&ep.coverage.intervals.some(r=>!["verified","no_dialogue"].includes(r.status)))err("false complete "+ep.id);
      if(!Array.isArray(ep.coverage.gaps)||ep.coverage.gaps.some(g=>!integer(g.startSec)||!integer(g.endSec)||g.startSec<0||g.endSec<=g.startSec||g.endSec>dur||!g.reasons?.length))err("invalid recheck gaps "+ep.id);
      if(ep.coverage.status==="complete"&&ep.coverage.gaps?.length)err("false complete with unresolved gaps "+ep.id);
      if(ep.reviewStatus==="verified"&&ep.coverage.status!=="complete")err("episode marked verified with incomplete coverage "+ep.id);
      unique(ep.evidence,"evidence "+ep.id);
      const evidence=byId(ep.evidence);
      for(const ev of ep.evidence){
        if(!integer(ev.startSec)||!integer(ev.endSec)||ev.startSec<0||ev.endSec<=ev.startSec||ev.endSec>dur)err("evidence range "+ev.id);
        if(ev.speakerId!==null&&!people.has(ev.speakerId))err("unknown speaker "+ev.id);
        if(ev.speakerId!==null&&!e.characterIds.includes(ev.speakerId))err("speaker not an appearing character "+ev.id);
        refs(ev.targetIds,ev.id);refs(ev.mentionedIds,ev.id);
        if(!nonempty(ev.paraphrase)||!nonempty(ev.scene)||!review.has(ev.verification)||!["speech","action","recollection"].includes(ev.kind))err("evidence fields "+ev.id);
        const signals=ev.sourceSignals;
        if(!signals||!["caption_only","screen_audio_agree","screen_only","audio_only","conflict","unclear","not_applicable"].includes(signals.wording)||!["not_rechecked","observed","unclear","unavailable"].includes(signals.visualStatus)||!nonempty(signals.speakerBasis))err("source signals "+ev.id);
        if(ev.verification==="source_verified"&&(signals?.wording!=="screen_audio_agree"||signals?.visualStatus!=="observed"||signals?.gapReason))err("verification exceeds modalities "+ev.id);
        if(ev.location!==null&&!nonempty(ev.location))err("location must be null or meaningful "+ev.id);
        if(ev.storyTime!==null&&!nonempty(ev.storyTime))err("storyTime must be null or meaningful "+ev.id);
      }
      unique(ep.claims,"claim "+ep.id);
      for(const cl of ep.claims){
        if(!people.has(cl.subjectId)||(cl.objectId!==null&&!people.has(cl.objectId)))err("claim character "+cl.id);
        if(!nonempty(cl.statement)||!nonempty(cl.topic)||!["reported_fact","observed_fact","inference"].includes(cl.kind)||!review.has(cl.reviewStatus)||!cl.evidenceIds?.length||cl.evidenceIds.some(k=>!evidence.has(k)))err("unsupported claim "+cl.id);
        if(cl.kind==="inference"&&cl.reviewStatus==="source_verified")err("inference marked fact "+cl.id);
        if(cl.reviewStatus==="source_verified"&&cl.evidenceIds.some(k=>evidence.get(k)?.verification!=="source_verified"))err("claim verification exceeds evidence "+cl.id);
      }
    }
    return errors;
  }
  // Provided recordings have an independent timeline. Their references are
  // intentionally not inserted into the YouTube observation index.
  function recordingList(ep){
    return [ep.recording,...(ep.additionalRecordings||[])].filter(Boolean);
  }
  function partProgress(meta,ep){
    const recordings=ep?recordingList(ep):[];
    const sealed=recordings.filter(r=>r.turns?.length&&r.turns.every(t=>nonempty(t.text))).length;
    const provisional=recordings.filter(r=>r.coverageStatus==="ocr_first_pass").length;
    const pointCount=recordings.reduce((n,r)=>n+(r.commentaryPoints?.length||0),0);
    const hasOcrReview=recordings.some(r=>r.ocrAudit?.bodyReviewScope==="previously_flagged_rows");
    const reviewResolved=recordings.filter(r=>r.coverageStatus==="screen_rows_reviewed"||r.ocrAudit?.bodyReviewComplete===true).length;
    const heldCount=recordings.reduce((n,r)=>n+(r.turns||[]).filter(t=>t.ocrReview).length+(r.ocrAudit?.reextract?.length||0),0);
    const pointedParts=recordings.filter(r=>r.commentaryPoints?.length).length;
    const turnCount=recordings.reduce((n,r)=>n+(r.turns||[]).filter(t=>nonempty(t.text)).length,0);
    if(!integer(meta?.partCount)||meta.partCount<1)return {parts:[],available:recordings.filter(r=>r.turns?.some(t=>nonempty(t.text))).length,total:null,percent:null,sealed,pointCount,turnCount,provisional,hasOcrReview,reviewResolved,heldCount,pointedParts,complete:false};
    const parts=Array.from({length:meta.partCount},(_,i)=>{
      const id="episode-"+(i+1),r=recordings.find(r=>r.id===id&&r.turns?.some(t=>nonempty(t.text)));
      return {id,label:"第"+(i+1)+"話",available:!!r,provisional:r?.coverageStatus==="ocr_first_pass",reviewResolved:!!r&&(r.coverageStatus==="screen_rows_reviewed"||r.ocrAudit?.bodyReviewComplete===true),heldCount:r?(r.turns||[]).filter(t=>t.ocrReview).length+(r.ocrAudit?.reextract?.length||0):0,pointed:!!r?.commentaryPoints?.length,turnCount:r?.turns.filter(t=>nonempty(t.text)).length||0};
    });
    const available=parts.filter(p=>p.available).length;
    return {parts,available,total:parts.length,percent:Math.floor(available*100/parts.length),sealed,pointCount,turnCount,provisional,hasOcrReview,reviewResolved,heldCount,pointedParts,complete:!provisional&&ep?.reviewStatus==="verified"&&sealed===parts.length&&available===parts.length&&recordings.every(r=>r.commentaryPoints?.length)};
  }
  function sourceParts(meta,duration){
    const supplied=Array.isArray(meta?.sourceParts)?meta.sourceParts:[];
    const parts=supplied.filter(p=>p&&Number.isInteger(p.number)&&p.number>=0&&Number.isInteger(p.startSec)&&Number.isInteger(p.endSec)&&
      p.startSec>=0&&p.endSec>p.startSec&&p.endSec<=duration&&["screen_title","source_chapter","user_confirmed"].includes(p.basis))
      .sort((a,b)=>a.startSec-b.startSec);
    if(new Set(parts.map(p=>p.number)).size!==parts.length||parts.some((p,i)=>i&&p.startSec<parts[i-1].endSec))return [];
    return parts.map(p=>({...p,id:"episode-"+p.number,label:"第"+p.number+"話"+(nonempty(p.subtitle)?" · "+p.subtitle:"")}));
  }
  function sourcePartLabel(title){
    const m=String(title||"").normalize("NFKC").match(/(?:第\s*)?(\d+)\s*[〜～~–-]\s*(?:第\s*)?(\d+)\s*話/);
    if(m)return "第"+m[1]+"〜"+m[2]+"話（話ごとの境界未確認）";
    const one=String(title||"").normalize("NFKC").match(/第\s*(\d+)\s*話/);
    return one?"第"+one[1]+"話":null;
  }
  function recordingPartOptions(meta,ep){
    const recordings=recordingList(ep);
    const parts=partProgress(meta,ep).parts;
    const items=parts.length?parts:recordings.map(r=>({id:r.id,label:r.label,available:!!r.turns?.length,turnCount:r.turns?.length||0}));
    return items.map(p=>{const r=recordings.find(x=>x.id===p.id);return {...p,label:p.label+(nonempty(r?.subtitle)?" · "+r.subtitle:"")};});
  }
  function recordingRows(ep,meta,people,recordingId){
    const r=recordingId?recordingList(ep).find(r=>r.id===recordingId):recordingList(ep)[0];if(!r)return [];
    const ids=new Set(), known=byId(people.characters);let last=-1;
    if(r.schemaVersion!==1||!validId(r.id)||!nonempty(r.label)||!integer(r.durationSeconds)||r.durationSeconds<=0||r.status!=="screen_semantic_candidate"||!Array.isArray(r.turns))throw Error("Invalid recording metadata");
    return r.turns.map(t=>{
      if(!validId(t.id)||ids.has(t.id)||!integer(t.startSec)||!integer(t.endSec)||t.startSec<last||t.endSec<=t.startSec||t.endSec>r.durationSeconds||
         (t.speakerId!==null&&!known.has(t.speakerId))||!nonempty(t.summary)||!nonempty(t.scene)||!Array.isArray(t.targetIds)||!Array.isArray(t.mentionedIds)||
         [...t.targetIds,...t.mentionedIds].some(x=>!known.has(x))||!/^[a-f0-9]{16}$/.test(t.fingerprint))throw Error("Invalid recording turn "+t.id);
      ids.add(t.id);last=t.startSec;
      const collective=t.speakerId===null&&t.speakerLabel==="一同"&&!!t.speakerReview;
      const identified=!!t.speakerId||collective;
      return {id:"recording:"+ep.id+":"+r.id+":"+t.id,anchor:"recording-"+(r.id==="episode-1"?"":r.id+"-")+t.id,episodeId:ep.id,videoId:ep.source.videoId,
        sourceTimeline:r.id,sourceLabel:r.label,title:meta.title,category:meta.category,startSec:t.startSec,endSec:t.endSec,speakerId:t.speakerId,
        speakerName:t.speakerId?known.get(t.speakerId).name:publicText(t.speakerLabel)||"話者不明",targetIds:t.targetIds,mentionedIds:t.mentionedIds,
        text:nonempty(t.text)?publicText(t.text):"",originalText:nonempty(t.text)?publicText(t.text):null,phrase:!t.ocrReview&&nonempty(t.text)?publicText(t.text):null,scene:t.scene,verification:"candidate",ambiguity:identified?"medium":"high",fingerprint:t.fingerprint,
        ocrFirstPass:r.coverageStatus==="ocr_first_pass",screenRowsReviewed:!t.ocrReview&&(r.coverageStatus==="screen_rows_reviewed"||t.bodyReview?.method==="manual_screen_review"),ocrReview:!!t.ocrReview,screenKind:t.screenKind,
        wordingBasis:"screen_only",speakerBasis:identified?"screen_label":"unclear",tags:[],topics:[],kind:"speech",level:identified?"medium":"high",
        raw:{verification:"candidate",sourceSignals:{wording:"screen_only"}},curated:true};
    });
  }
  // Interpretive paragraphs are distinct from atomic profile facts and screen text.
  // Stale or unknown citations suppress the point instead of guessing its location.
  function recordingPoints(ep,meta,people,recordingId){
    const rec=recordingList(ep).find(r=>r.id===recordingId);
    if(!rec||!Array.isArray(rec.commentaryPoints))return [];
    const known=byId(people.characters),rows=recordingRows(ep,meta,people,recordingId);
    const byTurn=new Map(rec.turns.map((t,i)=>[t.id,rows[i]])),seen=new Set();
    return rec.commentaryPoints.flatMap(p=>{
      if(!validId(p.id)||seen.has(p.id)||!nonempty(p.title)||!nonempty(p.body)||
        !["reported","observed","interpretation"].includes(p.basis)||!Array.isArray(p.facets)||!p.facets.length||
        p.facets.some(f=>!known.has(f.characterId)||!profileSections.some(s=>s.id===f.section)||!nonempty(f.label))||
        !Array.isArray(p.evidenceRefs)||!p.evidenceRefs.length)return [];
      const refs=p.evidenceRefs.map(ref=>byTurn.get(ref.id)?.fingerprint===ref.fingerprint?byTurn.get(ref.id):null);
      if(!refs.every(Boolean)||new Set(refs.map(r=>r.id)).size!==refs.length)return [];
      seen.add(p.id);
      refs.sort((a,b)=>rows.indexOf(a)-rows.indexOf(b));
      return [{...p,anchor:"point-"+recordingId+"-"+p.id,aliases:(p.replacesClaimIds||[]).filter(id=>validId(id)&&ep.claims?.some(c=>c.id===id)).map(id=>"point-summary-claim-"+id),refs}];
    });
  }
  function filterEpisodes(catalog, people, episodes, query="",categoryIds=[],characterIds=[]){
    const q=normalize(query), names=byId(people.characters), details=byId(episodes);
    return catalog.episodes.filter(e=>{
      if(categoryIds.length&&!categoryIds.includes(e.category))return false;
      const cast=[...e.characterIds,...e.mentionedIds];
      if(characterIds.length&&!characterIds.some(id=>cast.includes(id)))return false;
      if(!q)return true;
      const d=details.get(e.id);
      const fields=[e.title,e.summary,catalog.categories.find(c=>c.id===e.category)?.label,...cast.flatMap(id=>[names.get(id)?.name,...(names.get(id)?.aliases??[])]),...(d?.evidence??[]).flatMap(ev=>[ev.paraphrase,ev.scene,...ev.tags]),...(d?.claims??[]).flatMap(cl=>[cl.statement,cl.topic])];
      return fields.some(f=>normalize(f).includes(q));
    });
  }
  function characterClaims(details, id){
    return details.flatMap(ep=>ep.claims.filter(c=>c.subjectId===id||c.objectId===id).map(c=>({episodeId:ep.id,claim:c})));
  }
  // A sum of completed seconds is not the position of the playback head.
  function coverageRanges(draft){
    const duration=draft.durationSeconds, ranges=[];
    let cursor=0;
    function push(start,end,kind){
      if(end<=start)return;
      const last=ranges.at(-1);
      if(last?.kind===kind && last.end===start)last.end=end;
      else ranges.push({start,end,kind});
    }
    for(const w of Object.values(draft.windows??{}).sort((a,b)=>a.startSec-b.startSec)){
      if(!integer(w.startSec)||!integer(w.endSec)||w.endSec<=w.startSec||w.startSec>=duration)continue;
      const start=Math.max(cursor,w.startSec),end=Math.min(duration,w.endSec);
      push(cursor,start,"pending");
      push(start,end,w.coverage?.length?"processed":w.status==="failed"?"failed":"pending");
      cursor=Math.max(cursor,end);
    }
    push(cursor,duration,"pending");
    return ranges;
  }
  function voiceBasis(e,w){
    const basis=e.wordingBasis;
    if(!w?.coverage?.length||!["audio_only","screen_audio_agree"].includes(basis))return basis;
    const bins=w.coverage.filter(c=>c.startSec<e.endSec&&c.endSec>e.startSec);
    return bins.length&&bins.every(c=>c.audio==="clear"&&c.dialogue==="present"&&
      (basis==="audio_only"||c.frames==="readable"))?basis:"unclear";
  }
  // Build one reading entry per video. Never promote a generated observation to a reviewed episode.
  const rowPeople=r=>[...new Set([r.speakerId,...(r.targetIds||[]),...(r.mentionedIds||[])].filter(Boolean))];
  const isSpeech=r=>!r.episodeId&&(r.speechKind==="speech"||(!r.speechKind&&!!r.phrase));
  const usable=r=>!r.reviewHold&&r.verification!=="disputed"&&!["conflict","unclear"].includes(r.wordingBasis);
  const byTime=(a,b)=>a.startSec-b.startSec||a.endSec-b.endSec;
  const shortTitle=title=>title.replace(/【学マス】|【初星コミュ】/g,"").replace(/(?:楽曲)?コミュまとめ\s*$|全話まとめ\s*$/,"").trim()||title;
  const world=category=>category==="hatsuboshi"?"main":category==="affection"?"affection":"other";
  const worldLabel=key=>({main:"初星の世界線",affection:"親愛度の世界線",other:"関連コミュ・世界線未確定",mixed:"複数の世界線・関連コミュ"})[key];
  function chapterOrder(b){
    if(b.sourceVideoId==="Jf60QjzKNMM")return 1000;
    const m=(b.title||"").normalize("NFKC").match(/(\d+)\s*章\s*(\d+)?/);
    return m?Number(m[1])*1000+Number(m[2]||1):99999;
  }
  // Release date is authoritative when explicitly registered; uploads are a labelled approximation.
  function chronology(b, metadata={}){
    const m=metadata[b.sourceVideoId]||{}, title=(b.title||"").normalize("NFKC");
    const step=b.category==="affection"?Number(title.match(/STEP\s*([1-4])\b/i)?.[1]||m.step||0):0;
    const stage=step?["","初公演","NIA","夏のHIF","冬のHIF"][step]:m.stage||null;
    return {releaseDate:m.releaseDate||b.releaseDate||null,publishedDate:b.publishedDate||null,step:step||null,stage,
      date:m.releaseDate||b.releaseDate||b.publishedDate||null,dateBasis:m.releaseDate||b.releaseDate?"release":b.publishedDate?"upload":"unknown"};
  }
  function chronological(a,b){
    const x=a.chronology||chronology(a),y=b.chronology||chronology(b);
    if(x.date===y.date&&a.category==="hatsuboshi"&&b.category==="hatsuboshi"&&chapterOrder(a)!==chapterOrder(b))return chapterOrder(a)-chapterOrder(b);
    if(x.date===y.date&&a.category==="affection"&&b.category==="affection"&&x.step&&y.step&&x.step!==y.step)return x.step-y.step;
    return (x.date||"9999").localeCompare(y.date||"9999")||String(a.sourceVideoId).localeCompare(String(b.sourceVideoId));
  }
  function correctObservation(e,videoId,rules=[]){
    const hold=rules.find(r=>r.hold&&r.videoId===videoId&&e.startSec>=r.startSec&&e.startSec<r.endSec&&Object.hasOwn(r.labels,e.startSec)&&r.labels[e.startSec]===(e.speakerName??e.speaker));
    if(hold)return {...e,reviewHold:hold.reason};
    if(e.identityCorrection)return e;
    const out={...e}, raw={};
    for(const rule of rules){
      if(rule.hold||rule.videoId!==videoId||e.startSec<rule.startSec||e.startSec>=rule.endSec)continue;
      for(const key of ["speaker","target","mentioned"]){
        const field=Object.hasOwn(out,key+"Name")?key+"Name":key, old=out[field];
        if(old&&Object.hasOwn(rule.replacements,old)){raw[key]=old;out[field]=rule.replacements[old];}
      }
      if(!Object.keys(raw).length)continue;
      out.identityCorrection={original:raw,reason:rule.reason,status:"user_context_needs_recheck"};
      if(raw.speaker)out.speakerBasis="unclear";
      out.ambiguity="high";out.phrase="";out.phraseKind="none";delete out.phraseScope;
      for(const old of Object.values(raw))if(rule.replacements[old]&&rule.replacements[old]!==old)
        for(const field of ["text","paraphrase"])if(typeof out[field]==="string")out[field]=out[field].split(old).join(rule.replacements[old]);
      break;
    }
    return out;
  }
  function conversationRows(rows){
    // Retain every observation. Adjacent records form navigation groups, not synthetic summaries.
    const groups=[];
    for(const r of [...rows].sort(byTime)){
      const last=groups[groups.length-1];
      if(!last||r.startSec-last.endSec>45){
        groups.push({startSec:r.startSec,endSec:r.endSec,rows:[r]});
      }else{last.rows.push(r);last.endSec=Math.max(last.endSec,r.endSec);}
    }
    return groups;
  }
  // Reader navigation only: every observation appears exactly once, in source order.
  // Analysis is attached to the last exactly referenced row, never guessed by a timestamp.
  function readerSections(rows,annotations=[]){
    const ordered=[...rows].sort(byTime), ids=new Set(ordered.map(r=>r.id));
    const starts=new Set(), linked=[],unlinked=[];
    for(const n of annotations){
      const refs=new Set((n.refIds||[]).filter(id=>ids.has(id)));
      const matched=ordered.filter(r=>refs.has(r.id));
      if(!matched.length){unlinked.push(n);continue;}
      if(n.kind==="plot"||n.kind==="conversation")starts.add(matched[0].id);
      linked.push({...n,firstId:matched[0].id,lastId:matched[matched.length-1].id});
    }
    const sections=[];
    for(const r of ordered){
      const last=sections[sections.length-1];
      if(!last||r.startSec-last.endSec>45||starts.has(r.id)||last.rows.length>=12){
        sections.push({id:"reader-section-"+sections.length,startSec:r.startSec,endSec:r.endSec,rows:[r],annotations:[]});
      }else{last.rows.push(r);last.endSec=Math.max(last.endSec,r.endSec);}
    }
    for(const n of linked){
      const section=sections.find(g=>g.rows.some(r=>r.id===n.lastId));
      section.annotations.push(n);
    }
    for(const g of sections){
      const lead=linked.find(n=>["plot","conversation"].includes(n.kind)&&g.rows.some(r=>r.id===n.firstId));
      g.title=lead?.title||"会話・描写";
      g.annotations.sort((a,b)=>g.rows.findIndex(r=>r.id===a.lastId)-g.rows.findIndex(r=>r.id===b.lastId));
    }
    return {sections,unlinked};
  }
  function organize(catalog,people,index,analysis,drafts,eligibleIds,rules=[],releaseMetadata={},episodes=[]){
    const all=byId(people.characters), books=new Map(), rowMap=new Map(), rows=[];
    const register=(meta,manual)=>books.set(meta.sourceVideoId,{...meta,manual,rows:[],notes:[],article:[],conversations:[],cast:new Set([...(meta.characterIds||[]),...(meta.mentionedIds||[])])});
    for(const ep of catalog.episodes)register(ep,true);
    const sources=new Map(drafts.map(d=>[d.videoId,d]));
    for(const source of index?.rows??[]){
      let r=index.otherKinds&&!source.episodeId?{...source,speechKind:index.otherKinds[source.id]||"speech"}:{...source};
      if(!r.episodeId){
        r=correctObservation(r,r.videoId,rules);
        if(r.identityCorrection&&!source.identityCorrection){
          const idFor=n=>[...all.values()].find(p=>[p.name,...(p.aliases||[])].some(a=>normalize(a)===normalize(n)&&!!n))?.id||null;
          if(r.identityCorrection.original.speaker)r.speakerId=idFor(r.speakerName);
          if(r.identityCorrection.original.target)r.targetIds=[idFor(r.targetName)].filter(Boolean);
          if(r.identityCorrection.original.mentioned)r.mentionedIds=[idFor(r.mentionedName)].filter(Boolean);
          r.fingerprint+=":identity-recheck";
        }
      }
      if(r.reviewHold||!categories.has(r.category)||!r.id||!r.videoId||rowMap.has(r.id))continue;
      const v=r.videoId,d=sources.get(v);
      if(!books.has(v)){
        if(!d?.processedSeconds||!eligibleIds.has(v)||!categories.has(d.category)||d.category!==r.category)continue;
        register({sourceVideoId:v,title:shortTitle(d.title||r.title),category:d.category,durationSeconds:d.durationSeconds,publishedDate:r.publishedDate,sourceParts:d.sourceParts},false);
      }
      const b=books.get(v);
      if(b.category!==r.category||r.startSec<0||r.endSec>b.durationSeconds||r.endSec<=r.startSec)continue;
      rows.push(r);rowMap.set(r.id,r);
      if(!usable(r))continue;
      b.rows.push(r);
      for(const id of rowPeople(r))if(all.has(id))b.cast.add(id);
    }
    const recordings=[];
    for(const ep of episodes){
      const b=books.get(ep.source.videoId);if(!b)continue;
      b.partProgress=partProgress(b,ep);
      for(const rec of recordingList(ep)){
        const entries=recordingRows(ep,b,people,rec.id);
        for(const r of entries)rowMap.set(r.id,r);
        b.recordingId??=rec.id;recordings.push({book:b,recording:rec,rows:entries});
      }
    }
    const notes=[];
    for(const n of analysis?.entries??[]){
      if(!n.evidenceRefs?.length||!n.evidenceRefs.every(ref=>ref.fingerprint&&rowMap.get(ref.id)?.fingerprint===ref.fingerprint&&usable(rowMap.get(ref.id))))continue;
      const refs=n.evidenceRefs.map(ref=>rowMap.get(ref.id));
      const worlds=[...new Set(refs.map(r=>world(r.category)))];
      const item={...n,refs,world:worlds.length===1?worlds[0]:"mixed"};
      notes.push(item);
      for(const v of new Set(refs.map(r=>r.videoId)))books.get(v).notes.push(item);
    }
    // A community article is grounded exclusively in its own video. Never infer
    // complete coverage from a short synopsis or a related character note.
    for(const n of analysis?.episodeEntries??[]){
      if(!nonempty(n.title)||!nonempty(n.summary)||!books.has(n.videoId)||!n.evidenceRefs?.length)continue;
      const refs=n.evidenceRefs.map(ref=>rowMap.get(ref.id));
      if(!refs.every((r,i)=>r&&r.videoId===n.videoId&&r.fingerprint===n.evidenceRefs[i].fingerprint&&usable(r)&&r.ambiguity!=="high"&&!r.identityCorrection))continue;
      books.get(n.videoId).article.push({...n,refs,startSec:Math.min(...refs.map(r=>r.startSec))});
    }
    // An analyzed conversation is a single continuous argument or exchange, not a place.
    const conversations=[];
    for(const n of analysis?.conversationEntries??[]){
      if(!nonempty(n.title)||!nonempty(n.summary)||!books.has(n.videoId)||!n.evidenceRefs?.length||
        !Array.isArray(n.characterIds)||n.characterIds.length<2||!n.characterIds.every(id=>all.has(id)))continue;
      const refs=n.evidenceRefs.map(ref=>rowMap.get(ref.id));
      if(!refs.every((r,i)=>r&&r.videoId===n.videoId&&r.fingerprint===n.evidenceRefs[i].fingerprint&&reliable(r)))continue;
      const directions=(n.directions||[]).flatMap(d=>{
        if(!n.characterIds.includes(d.subjectId)||!n.characterIds.includes(d.objectId)||d.subjectId===d.objectId||!nonempty(d.summary))return [];
        const evidence=scopedRefs({refs},d.evidenceRefs,d.subjectId);
        return evidence.length?[{...d,refs:evidence}]:[];
      });
      const item={...n,refs:refs.sort(byTime),directions,startSec:Math.min(...refs.map(r=>r.startSec))};
      books.get(n.videoId).conversations.push(item);conversations.push(item);
    }
    // User-supplied screen evidence remains separate from video analysis; no fake time or video link.
    const manualConversations=(analysis?.manualConversations||[]).filter(n=>
      n.source?.type==="user_screenshot"&&nonempty(n.source.label)&&nonempty(n.title)&&nonempty(n.summary)&&
      n.characterIds?.length>=2&&n.characterIds.every(id=>all.has(id))&&n.turns?.length&&
      n.turns.every(t=>n.characterIds.includes(t.speakerId)&&nonempty(t.summary))&&
      (n.directions||[]).every(d=>n.characterIds.includes(d.subjectId)&&n.characterIds.includes(d.objectId)&&d.subjectId!==d.objectId&&nonempty(d.summary)&&d.turnIds?.length&&d.turnIds.every(id=>n.turns.some(t=>t.id===id&&t.speakerId===d.subjectId))));
    for(const [id,b] of books){
      if(!b.manual&&!b.rows.length){books.delete(id);continue;}
      b.chronology=chronology(b,releaseMetadata);b.rows.sort(byTime);b.article.sort((a,b)=>a.startSec-b.startSec);b.conversations.sort((a,b)=>a.startSec-b.startSec);
      b.cast=[...b.cast].sort((x,y)=>b.rows.filter(r=>r.speakerId===y).length-b.rows.filter(r=>r.speakerId===x).length);
      b.processedSeconds=sources.get(id)?.processedSeconds||0;
      b.keyIds=new Set(b.notes.flatMap(n=>n.refs.map(r=>r.id)));
    }
    return {books,rows,notes,rowMap,recordings,conversations,manualConversations,topics:index?.topics||[]};
  }
  // Use the original running time, not the number of observed rows. Never fill an unseen third.
  function moments(book,rows=book.rows){
    const slots=[[],[],[]];
    for(const r of rows){
      if(!usable(r)||!r.speakerId||r.ambiguity==="high"||!r.text)continue;
      const part=Math.min(2,Math.floor(r.startSec*3/book.durationSeconds));
      if(slots[part])slots[part].push(r);
    }
    function score(r){
      return (book.keyIds.has(r.id)?8:0)+(r.ambiguity==="low"?3:0)+(r.targetIds?.length?1:0)
        +(r.phraseScope==="sentence"?2:0)+Math.min(60,r.text.length)/20;
    }
    return slots.flatMap((slot,i)=>slot.length?[{part:i,row:slot.sort((a,b)=>score(b)-score(a))[0]}]:[]);
  }
  function perspective(lib,id,selected="all"){
    const notes=lib.notes.filter(n=>n.characterIds.includes(id)&&(selected==="all"||n.world===selected)), sources=[], pairs=new Map();
    for(const b of lib.books.values()){
      if(!b.cast.includes(id)||(selected!=="all"&&world(b.category)!==selected))continue;
      const rows=b.rows.filter(r=>rowPeople(r).includes(id));
      const spoken=rows.filter(r=>isSpeech(r)&&r.speakerId===id);
      sources.push({book:b,rows,spoken});
      for(const r of rows){
        if(!r.speakerId||r.ambiguity==="high"||!isSpeech(r))continue;
        for(const target of new Set(r.targetIds||[])){
          if(!target||target===r.speakerId||!(target===id||r.speakerId===id))continue;
          const other=target===id?r.speakerId:target;
          if(!pairs.has(other))pairs.set(other,{id:other,out:[],in:[],videos:new Set()});
          const pair=pairs.get(other);
          pair[target===id?"in":"out"].push(r);
          pair.videos.add(r.videoId);
        }
      }
    }
    sources.sort((a,b)=>chronological(a.book,b.book));
    return {notes,sources,spoken:sources.flatMap(x=>x.spoken),pairs:[...pairs.values()].sort((a,b)=>b.videos.size-a.videos.size||b.out.length+b.in.length-a.out.length-a.in.length)};
  }
  // Direction is explicit; speaking to someone is not itself an impression of them.
  const reliable=r=>usable(r)&&r.ambiguity!=="high"&&!r.identityCorrection;
  function scopedRefs(note,refs,subject){
    if(!Array.isArray(refs)||!refs.length)return [];
    const found=refs.map(ref=>note.refs.find(r=>r.id===ref.id&&r.fingerprint===ref.fingerprint&&r.speakerId===subject&&reliable(r)));
    return found.every(Boolean)?found:[];
  }
  // Navigation taxonomy is separate from observed participants. The owner of a
  // personal commu must be explicit in metadata rather than guessed from dialogue.
  function commuOwner(v,people){
    if(!["affection","music"].includes(v.category))return null;
    const roster=people.characters.filter(p=>p.id!=="producer");
    if(roster.some(p=>p.id===v.ownerId))return v.ownerId;
    const names=raw=>roster.filter(p=>normalize(raw).includes(normalize(p.name))).map(p=>p.id);
    const playlists=[...new Set((v.commuPlaylists||[]).filter(p=>p.category===v.category).flatMap(p=>names(p.title)))];
    const title=names(v.title);
    if(playlists.length===1&&(!title.length||title.includes(playlists[0])))return playlists[0];
    return !playlists.length&&title.length===1?title[0]:null;
  }
  function browseTitle(v,ownerName){
    const title=String(v.title||"");
    if(v.category==="music"){
      const match=[...title.matchAll(/【([^】]+)】/g)].find(m=>!["学マス","アイドルマスター","初星コミュ"].includes(m[1]));
      if(match)return match[1];
    }
    if(v.category==="support"||v.category==="event"){
      const m=title.match(/『([^』]+)』/);if(m)return m[1].trim()+(v.category==="event"&&/side\s+/i.test(title)?" · "+title.match(/side\s+(.+?)\s*(?:全話|まとめ|$)/i)?.[1]?.trim():"");
    }
    return title.replace(/【学マス】|【アイドルマスター】|【初星コミュ】/g,"").replace(ownerName||"\u0000","").trim()||title;
  }
  const affectionSteps=[{step:1,first:1,last:10},{step:2,first:11,last:20},{step:3,first:21,last:27},{step:4,first:28,last:37}];
  function affectionStepForPart(id){
    const n=Number(String(id||"").match(/^episode-(\d+)$/)?.[1]);
    return affectionSteps.find(s=>n>=s.first&&n<=s.last)||null;
  }
  function chapterCitation(category,ids){
    if(category==="support")return "";
    return [...new Set(ids.filter(Boolean))].map(id=>{
      const n=String(id).match(/^episode-(\d+)$/)?.[1];
      if(n===undefined)return "";
      const step=category==="affection"?affectionStepForPart(id):null;
      return (step?"STEP "+step.step+"・":"")+"第"+n+"話";
    }).filter(Boolean).join(" / ");
  }
  function affectionStep(v){
    if(v.category!=="affection"||/エピソード\s*0/.test(String(v.title||"").normalize("NFKC")))return null;
    const raw=String(v.title||"").normalize("NFKC");
    const explicit=Number(raw.match(/STEP\s*([1-4])\b/i)?.[1]||v.book?.chronology?.step||0);
    if(affectionSteps.some(s=>s.step===explicit))return explicit;
    const m=raw.match(/(?:第\s*)?(\d+)\s*[〜～~–-]\s*(?:第\s*)?(\d+)\s*話/);
    const one=raw.match(/第\s*(\d+)\s*話/);
    const lo=Number(m?.[1]||one?.[1]),hi=Number(m?.[2]||one?.[1]);
    return affectionSteps.find(s=>lo<=hi&&lo>=s.first&&hi<=s.last)?.step||null;
  }
  const phaseLabels={childhood:"幼少期",middle:"中等部",step1:"STEP 1・初公演",step2:"STEP 2・N.I.A",step3:"STEP 3・夏のH.I.F",step4:"STEP 4・冬のH.I.Fへ","after-step4":"STEP 4以降",unknown:"作中時期未確定"};
  const phaseOrder=["childhood","middle","step1","step2","step3","step4","after-step4","unknown"];
  function storyPhase(ref,book={},config={}){
    const category=book.category||ref?.category,title=book.title||ref?.title||"";
    let phase="unknown",basis="unknown";
    if(category==="affection"){
      const step=book.partCount===37&&ref?.sourceTimeline?affectionStepForPart(ref.sourceTimeline)?.step:affectionStep({...book,title,category});
      if(step){phase="step"+step;basis="affection";}
    }
    if(phase==="unknown")for(const rule of config.storyRules||[]){
      if(rule.category!==category)continue;
      if(rule.titleContains?normalize(title).includes(normalize(rule.titleContains)):rule.titlePattern&&new RegExp(rule.titlePattern,"u").test(title)){
        if(phaseOrder.includes(rule.phase)){phase=rule.phase;basis=rule.basis||"user_context";break;}
      }
    }
    return {id:phase,label:phaseLabels[phase],basis,order:phaseOrder.indexOf(phase)};
  }
  function articleStoryContexts(article,lib,config={}){
    const map=new Map();
    for(const r of article.refs||[]){
      const book=lib.books.get(r.videoId)||{},p=storyPhase(r,book,config),key=[p.id,p.basis,r.videoId,r.sourceTimeline||""].join("|");
      if(!map.has(key))map.set(key,{...p,videoId:r.videoId,sourceTimeline:r.sourceTimeline,title:book.title||r.title,refs:[]});
      map.get(key).refs.push(r);
    }
    return [...map.values()].sort((a,b)=>a.order-b.order||a.refs[0].startSec-b.refs[0].startSec);
  }
  function unitMembers(config,id){return (config.units||[]).find(u=>u.id===id)?.members||[];}
  function inputState(v){
    const p=v.progress;
    if(p.complete)return "complete";
    if(p.provisional&&p.available===p.total)return "ocr";
    if(p.total!==null&&p.available===p.total&&p.sealed===p.total)return "recorded";
    if(p.available||p.sealed)return "partial";
    return v.processed||v.readable?"summary":"missing";
  }
  function affectionSlots(records,owner){
    return affectionSteps.map(({step,first,last})=>{
      const items=records.filter(v=>v.category==="affection"&&v.ownerId===owner&&!v.prologue&&(v.step===step||v.stepCoverage?.includes(step)));
      const compiled=items.find(v=>v.stepCoverage?.includes(step));
      const stepParts=compiled?.progress.parts.slice(first-1,last);
      const states=items.map(inputState);
      const state=stepParts&&stepParts.every(p=>p.available)&&stepParts.some(p=>p.provisional)?"ocr":stepParts?.some(p=>p.available)&&!stepParts.every(p=>p.available)?"partial":!items.length?"unregistered":states.every(x=>["complete","recorded"].includes(x))?"recorded":states.some(x=>["complete","recorded","partial"].includes(x))?"partial":states.some(x=>x==="summary")?"summary":"missing";
      return {step,first,last,items,state,progress:stepParts?{available:stepParts.filter(p=>p.available).length,total:last-first+1,provisional:stepParts.filter(p=>p.provisional).length}:null};
    });
  }
  function commuBrowseEntries(lib,people,inventory,drafts=[]){
    const map=new Map(),draftMap=new Map(drafts.map(d=>[d.videoId,d])),all=byId(people.characters);
    for(const v of inventory||[])if(categories.has(v.category)&&v.videoId)map.set(v.videoId,{...v});
    for(const b of lib.books.values())if(!map.has(b.sourceVideoId))map.set(b.sourceVideoId,{videoId:b.sourceVideoId,title:draftMap.get(b.sourceVideoId)?.title||b.title,category:b.category,durationSeconds:b.durationSeconds,ownerId:b.ownerId});
    return [...map.values()].map(v=>{
      const book=lib.books.get(v.videoId),draft=draftMap.get(v.videoId),source={...v,ownerId:v.ownerId||book?.ownerId,title:v.title||draft?.title||book?.title};
      const ownerId=commuOwner(source,people),raw=String(source.title||"").normalize("NFKC"),step=affectionStep({...source,book});
      const duration=source.durationSeconds||draft?.durationSeconds||book?.durationSeconds||0,processedSeconds=Math.min(duration,Math.max(0,draft?.processedSeconds||0));
      const stepCoverage=source.category==="affection"&&!step&&book?.partCount===37&&sourcePartLabel(source.title)?.startsWith("第1〜37話")?[1,2,3,4]:null;
      return {...source,sourceTitle:source.title,ownerId,book,step:step||null,stepCoverage,analysis:{duration,processedSeconds,percent:duration?Math.floor(processedSeconds*100/duration):null,gapCount:draft?.gapCount||0},prologue:source.category==="affection"&&/エピソード\s*0/.test(raw),
        progress:book?.partProgress||partProgress(source,null),title:browseTitle(source,all.get(ownerId)?.name),cast:book?.cast||[],readable:!!(book?.rows.length||book?.manual),processed:!!(book?.rows.length||draft?.processedSeconds)};
    });
  }
  const profileSections=[
    {id:"basic",label:"基本プロフィール"},{id:"traits",label:"性格・価値観"},
    {id:"daily",label:"趣味・日常"},{id:"idol",label:"アイドル活動"},{id:"relationships",label:"人間関係"}
  ];
  const profileSectionFor=topic=>({family:"basic",values:"traits",speech:"traits",preferences:"daily",ability:"idol",relationship:"relationships",address:"relationships"}[topic]||"traits");
  const profileTopicLabel=topic=>({family:"背景・家族",values:"考え方",speech:"話し方",preferences:"好み・日常",ability:"得意分野",relationship:"関わり方",address:"呼称"}[topic]||"発言・描写");
  // The profile entry is the unit of display, not a conversation article. Only
  // explicit subjects are used, and every extracted statement retains exact evidence.
  function profileFacts(lib,people,episodes,id,profileData){
    const known=byId(people.characters), out=[], seen=new Set(), replaced=new Set();
    const push=f=>{
      if(!nonempty(f.statement)||!f.refs.length&&!f.manualSource)return;
      const key=normalize(f.statement)+"|"+f.section;
      if(seen.has(key))return;seen.add(key);out.push(f);
    };
    const exactRefs=(refs,allowUserReport=false)=>{
      if(!Array.isArray(refs)||!refs.length)return [];
      const found=refs.map(r=>lib.rowMap.get(r.id));
      return found.every((r,i)=>r&&r.fingerprint===refs[i].fingerprint&&refs[i].fingerprint&&(reliable(r)||allowUserReport&&r.episodeId&&r.verification==="disputed"&&!r.reviewHold))?found:[];
    };
    for(const e of profileData?.entries||[]){
      if(e.subjectId!==id||!profileSections.some(s=>s.id===e.section)||!nonempty(e.label)||!nonempty(e.statement)||
        !["reported","observed","interpretation","user_reported"].includes(e.basis)||!Array.isArray(e.relatedIds)||e.relatedIds.some(x=>!known.has(x)||x===id))continue;
      const refs=exactRefs(e.evidenceRefs,e.basis==="user_reported"&&nonempty(e.sourceNote));
      if(!refs.length||!refs.some(r=>rowPeople(r).includes(id)))continue;
      push({...e,refs});
      for(const k of e.replaces||[])replaced.add(k);
    }
    for(const ep of episodes)for(const c of ep.claims){
      const key="claim:"+ep.id+":"+c.id;
      if(replaced.has(key)||c.reviewStatus==="disputed"||c.subjectId!==id)continue;
      const refs=c.evidenceIds.map(eid=>ep.evidence.find(e=>e.id===eid)).filter(Boolean);
      if(!refs.length||refs.some(r=>r.verification==="disputed"))continue;
      const rows=refs.map(r=>({id:"episode:"+ep.id+":"+r.id,episodeId:ep.id,anchor:"evidence-"+r.id,videoId:ep.source.videoId,startSec:r.startSec,verification:r.verification}));
      const section=/制作|歌|表現|主体性/.test(c.topic)?"idol":c.objectId?"relationships":"traits";
      push({id:key,section,label:c.topic,statement:c.statement,basis:c.kind==="inference"?"interpretation":c.kind==="observed_fact"?"observed":"reported",relatedIds:c.objectId&&c.objectId!==id?[c.objectId]:[],refs:rows});
    }
    for(const n of lib.notes||[]){
      const topic=n.topic,section=profileSectionFor(topic);
      for(const d of n.directions||[]){
        const key="note:"+n.id+":"+d.subjectId+":"+d.objectId;
        if(replaced.has(key)||d.subjectId!==id||!known.has(d.objectId)||!nonempty(d.summary))continue;
        const refs=scopedRefs(n,d.evidenceRefs,id);if(!refs.length)continue;
        push({id:key,section,label:profileTopicLabel(topic),statement:d.summary,basis:"interpretation",relatedIds:[d.objectId],refs});
      }
      // A multi-person summary without an explicit owner is not a profile fact.
      if((n.subjectId===id||n.characterIds?.length===1&&n.characterIds[0]===id)&&!n.directions?.length&&n.refs.every(reliable))
        push({id:"note:"+n.id,section,label:profileTopicLabel(topic),statement:n.summary,basis:"interpretation",relatedIds:[],refs:n.refs});
    }
    for(const n of lib.manualConversations||[])for(const d of n.directions||[]){
      if(d.subjectId!==id)continue;
      push({id:"manual:"+n.id+":"+id,section:"relationships",label:"関わり方",statement:d.summary,basis:"interpretation",relatedIds:[d.objectId],refs:[],manualSource:n.source.label});
    }
    // POINT facets are the source of the profile, not a separate manually maintained article.
    // Reuse existing atomic facts when the cited rows are a subset of the same POINT.
    for(const ep of episodes){
      const meta=lib.books.get(ep.source.videoId);if(!meta)continue;
      for(const rec of recordingList(ep))for(const point of recordingPoints(ep,meta,people,rec.id)){
        const refs=point.refs.filter(reliable);
        if(refs.length!==point.refs.length||!refs.some(r=>rowPeople(r).includes(id)))continue;
        const ids=new Set(refs.map(r=>r.id));
        const pointSource={episodeId:ep.id,anchor:point.anchor,title:point.title,videoId:ep.source.videoId};
        const facets=point.facets.filter(f=>f.characterId===id);
        for(const section of new Set(facets.map(f=>f.section))){
          const group=facets.filter(f=>f.section===section);
          const matching=out.filter(f=>f.section===section&&f.refs.length&&f.refs.every(r=>ids.has(r.id)));
          if(matching.length){
            for(const f of matching){
              f.pointSources??=[];
              if(!f.pointSources.some(p=>p.anchor===point.anchor&&p.episodeId===ep.id))f.pointSources.push(pointSource);
            }
          }else{
            const statement=group.map(f=>f.statement).filter(nonempty).join(" ")||point.body;
            push({id:"point:"+ep.id+":"+rec.id+":"+point.id+":"+id+":"+section,section,
              label:group.map(f=>f.label).join(" / "),statement,basis:point.basis,relatedIds:[],
              refs,pointSources:[pointSource]});
          }
        }
      }
    }
    return out;
  }
  // A memorable expression is a source-bound search term, not a new quote.
  // In particular, a user-supplied word in a summary is not verified dialogue.
  function notableTerms(items,refs,subjectId){
    const seen=new Set();
    return (Array.isArray(items)?items:[]).flatMap(t=>{
      if(!nonempty(t?.text)||Array.from(t.text).length>64||!nonempty(t.kind)||!["screen_candidate","summary_term","user_reported"].includes(t.basis))return [];
      const r=refs.find(r=>r.id===t.evidenceRef?.id&&r.fingerprint===t.evidenceRef?.fingerprint&&reliable(r)&&(!subjectId||r.speakerId===subjectId));
      if(!r||!r.speakerId)return [];
      if(t.basis==="screen_candidate"){
        if(r.speakerBasis!=="screen_label"||!["screen_only","screen_audio_agree"].includes(r.wordingBasis)||!r.phrase||!normalize(r.phrase).includes(normalize(t.text)))return [];
      }else if(!normalize(r.text).includes(normalize(t.text)))return [];
      const key=normalize(t.text)+"|"+r.id;if(seen.has(key))return [];seen.add(key);
      return [{...t,ref:r,subjectId:r.speakerId}];
    });
  }
  // Canonical provisional POINTs: use existing source-bound analysis; never
  // promote a speech summary to original dialogue or a participant to a subject.
  function candidatePoints(book,ep,people,profileData){
    if(!book)return [];
    // A fully authored recording keeps legacy summaries as archival data only.
    if(ep?.analysis?.pointPolicy==="direct_recording_only")return [];
    const known=byId(people.characters),vid=book.sourceVideoId,items=[],seen=new Set();
    const append=(n,kind,facets=[],claim=null)=>{
      if(!nonempty(n.title)||!nonempty(n.summary)||!n.refs?.length)return;
      const refs=n.refs.filter(r=>r.videoId===vid&&usable(r));
      if(refs.length!==n.refs.length)return;
      const key=normalize(n.title)+"|"+normalize(n.summary);
      if(seen.has(key)&&!claim)return;seen.add(key);
      items.push({id:kind+":"+n.id,anchor:"point-summary-"+kind+"-"+encodeURIComponent(n.id),kind,
        title:n.title,summary:n.summary,body:kind==="insight"||!facets.length?n.summary:facets.map(f=>known.get(f.characterId)?.name+"： "+f.statement).join("\n"),refs,refIds:refs.map(r=>r.id),facets,
        basis:"candidate",context:n.context,source:n,claim,episode:ep,notableTerms:n.notableTerms||[]});
    };
    // Editorial profile insights are rooted in the same exact source rows.
    // They are not scene summaries, and are valid even if the source is still provisional.
    for(const n of profileData?.insights||[]){
      if(!known.has(n.subjectId)||!profileSections.some(s=>s.id===n.section)||
        !nonempty(n.title)||!nonempty(n.body)||!n.evidenceRefs?.length||
        !Array.isArray(n.relatedIds)||n.relatedIds.some(x=>!known.has(x)||x===n.subjectId))continue;
      const refs=n.evidenceRefs.map(ref=>book.rows.find(r=>r.id===ref.id&&r.fingerprint===ref.fingerprint&&reliable(r)));
      if(!refs.every(Boolean)||!refs.some(r=>rowPeople(r).includes(n.subjectId)))continue;
      append({id:n.id,title:n.title,summary:n.body,refs,sourceNoteId:n.sourceNoteId,notableTerms:notableTerms(n.notableTerms,refs,n.subjectId)},"insight",[{characterId:n.subjectId,section:n.section,
        label:n.title,statement:n.body,relatedIds:n.relatedIds,title:n.title,refs}],null);
    }
    for(const [list,kind] of [[book.conversations||[],"conversation"],[book.notes||[],"character"],[book.article||[],"plot"]]){
      for(const n of list){
        if(n.reviewStatus==="disputed")continue;
        const facets=[];
        const section=kind==="conversation"?"relationships":profileSectionFor(n.topic);
        for(const d of n.directions||[]){
          const refs=scopedRefs(n,d.evidenceRefs,d.subjectId);
          if(!known.has(d.subjectId)||!known.has(d.objectId)||!nonempty(d.summary)||!refs.length)continue;
          facets.push({characterId:d.subjectId,section,label:kind==="conversation"?"関係性":profileTopicLabel(n.topic),relatedId:d.objectId,statement:d.summary,title:d.title,refs});
        }
        const subject=n.subjectId||(n.characterIds?.length===1?n.characterIds[0]:null);
        if(kind!=="plot"&&!facets.length&&known.has(subject)&&n.refs.some(r=>reliable(r)&&rowPeople(r).includes(subject)))
          facets.push({characterId:subject,section,label:profileTopicLabel(n.topic),statement:n.summary});
        // Keep the source note for context, but do not duplicate the same subject
        // after an authored insight has been added.
        append(n,kind==="character"&&n.topic==="relationship"?"relationship":kind,facets);
      }
    }
    const superseded=new Set(ep?recordingList(ep).filter(r=>r.coverageStatus==="screen_rows_reviewed").flatMap(r=>recordingPoints(ep,book,people,r.id)).flatMap(p=>p.replacesClaimIds||[]):[]);
    if(ep)for(const c of ep.claims||[]){
      if(c.reviewStatus==="disputed"||superseded.has(c.id))continue;
      const refs=c.evidenceIds.map(id=>book.rows.find(r=>r.id==="episode:"+ep.id+":"+id)).filter(Boolean);
      if(refs.length!==c.evidenceIds.length)continue;
      const section=/制作|歌|表現|主体性/.test(c.topic)?"idol":c.objectId?"relationships":"traits";
      append({id:c.id,title:c.topic,summary:c.statement,refs},"claim",[{characterId:c.subjectId,section,label:c.topic,relatedId:c.objectId,statement:c.statement}],c);
    }
    const accepted=[];
    const scope=(p,f)=>f.refs||p.refs;
    for(const p of items){
      p.refs=[...p.refs].sort(byTime);p.refIds=p.refs.map(r=>r.id);
      if(p.kind==="insight"||!p.facets.length){accepted.push(p);continue;}
      const merged=new Set();
      const facets=p.facets.filter(f=>{
        const prior=accepted.find(other=>other.facets.some(g=>{
          if(g.characterId!==f.characterId)return false;
          const a=scope(p,f),b=scope(other,g),covers=a.every(r=>b.some(x=>x.id===r.id));
          const related=f.relatedIds||[f.relatedId].filter(Boolean),otherRelated=g.relatedIds||[g.relatedId].filter(Boolean);
          const sameRelated=related.every(x=>otherRelated.includes(x));
          const sameNote=other.source?.sourceNoteId===p.source?.id;
          const x=normalize(f.statement),y=normalize(g.statement);
          // Different themes can share the same evidence. For different source
          // notes require actual wording overlap, not simply a shared scene.
          const grams=t=>new Set(Array.from({length:Math.max(0,t.length-2)},(_,i)=>t.slice(i,i+3)));
          const gx=grams(x),gy=grams(y), overlap=[...gx].filter(k=>gy.has(k)).length/Math.max(1,Math.min(gx.size,gy.size));
          return covers&&(x===y||other.kind==="insight"&&sameRelated&&(sameNote||g.section===f.section&&overlap>=.45));
        }));
        if(!prior)return true;
        merged.add(prior);return false;
      });
      if(!facets.length){
        // Preserve old deep links when the entire POINT was superseded.
        const target=[...merged][0];if(target)(target.aliases??=[]).push(p.anchor);
        continue;
      }
      if(facets.length!==p.facets.length){
        p.facets=facets;
        p.refs=[...new Map(facets.flatMap(f=>scope(p,f)).map(r=>[r.id,r])).values()].sort(byTime);
        p.refIds=p.refs.map(r=>r.id);
        p.body=facets.map(f=>known.get(f.characterId)?.name+"： "+f.statement).join("\n");
        p.title=profileHeading([...facets.map(f=>f.title)],facets.map(f=>f.statement));
      }
      accepted.push(p);
    }
    return accepted;
  }
  // Profile presentation: one complete POINT per person, irrespective of the
  // number of facets. Keep atomic facts for source search and relationship views.
  // Once a source has a POINT for this person, its older fragments are reference
  // material only; do not restate the same analysis in separate profile cards.
  // A heading names the actual topic, never just the relationship partner.
  // Prefer an explicit person-specific heading, then the source POINT theme.
  // Old records without either use their own material, rather than a generated
  // "name + relationship" template.
  function profileHeading(titles,paragraphs){
    const generic=t=>!nonempty(t)||/^(?:関係性|関わり方|人間関係|発言・描写|考え方|呼称|好み・日常|得意分野|背景・家族|関連記録)$/.test(t.trim())||
      /との\s*(?:関わり(?:方)?|関係(?:性)?|交流|やりとり)$/.test(t.trim());
    const title=titles.find(t=>nonempty(t)&&!generic(t));
    if(title)return title;
    return (paragraphs.find(nonempty)||"").split(/[。！？\n]/).find(t=>nonempty(t)&&!generic(t))||"人物考察";
  }
  function profileArticles(lib,people,episodes,id,profileData){
    const facts=profileFacts(lib,people,episodes,id,profileData);
    const articles=[],covered=new Set(),seenPoints=new Map();
    for(const ep of episodes){
      const meta=lib.books.get(ep.source.videoId);if(!meta)continue;
      for(const rec of recordingList(ep))for(const point of recordingPoints(ep,meta,people,rec.id)){
        const facets=point.facets.filter(f=>f.characterId===id);
        if(!facets.length||!point.refs.every(reliable)||!point.refs.some(r=>rowPeople(r).includes(id)))continue;
        const key=normalize(point.title)+"|"+normalize(point.body);
        const source={episodeId:ep.id,anchor:point.anchor,title:meta.title,videoId:ep.source.videoId};
        covered.add(ep.source.videoId);
        const found=seenPoints.get(key);
        if(found){
          if(!found.pointSources.some(p=>p.episodeId===source.episodeId&&p.anchor===source.anchor))found.pointSources.push(source);
          for(const facet of facets)if(!found.facets.some(f=>f.section===facet.section&&f.label===facet.label))found.facets.push(facet);
          for(const ref of point.refs)if(!found.refs.some(r=>r.id===ref.id))found.refs.push(ref);
          found.sections=[...new Set(found.facets.map(f=>f.section))];
          continue;
        }
        const sections=[...new Set(facets.map(f=>f.section))];
        const article={id:"article:"+ep.id+":"+rec.id+":"+point.id,kind:"point",section:sections[0],sections,
          title:point.title,paragraphs:[point.body],basis:point.basis,facets:[...facets],refs:[...point.refs],pointSources:[source],
          relatedIds:[...new Set([...point.facets.map(f=>f.characterId),...facets.flatMap(f=>f.relatedIds||[])].filter(x=>x!==id&&people.characters.some(p=>p.id===x)))],notableTerms:notableTerms(point.notableTerms,point.refs,id)};
        seenPoints.set(key,article);articles.push(article);
      }
    }
    const recordedVideos=new Set(episodes.filter(ep=>recordingList(ep).length&&recordingList(ep).every(r=>r.coverageStatus!=="ocr_first_pass")).map(ep=>ep.source.videoId));
    for(const [vid,book] of lib.books){
      if(recordedVideos.has(vid))continue;
      const ep=episodes.find(e=>e.source.videoId===vid);
      for(const point of candidatePoints(book,ep,people,profileData)){
        const facets=point.facets.filter(f=>f.characterId===id);
        if(!facets.length||!point.refs.every(reliable))continue;
        // The profile is about this person, never the full multi-person plot.
        // Use the directly attributed facet(s), then the original POINT as citation.
        const unique=[...new Map(facets.filter(f=>nonempty(f.statement)).map(f=>[normalize(f.statement),f])).values()];
        if(!unique.length)continue;
        const relatedIds=[...new Set(unique.flatMap(f=>f.relatedIds||[f.relatedId]).filter(x=>x&&x!==id))];
        const refs=[...new Map(unique.flatMap(f=>f.refs||point.refs).map(r=>[r.id,r])).values()];
        const paragraphs=unique.map(f=>f.statement);
        const key=paragraphs.map(normalize).join("|");
        const source={episodeId:ep?.id,anchor:point.anchor,title:book.title,videoId:vid,category:book.category,candidate:true};
        const existing=seenPoints.get(key);
        if(existing){
          if(!existing.pointSources.some(x=>x.videoId===vid))existing.pointSources.push(source);
          for(const ref of refs)if(!existing.refs.some(r=>r.id===ref.id))existing.refs.push(ref);
          for(const t of point.notableTerms||[])if(t.subjectId===id&&!(existing.notableTerms||[]).some(x=>x.text===t.text&&x.ref.id===t.ref.id))(existing.notableTerms??=[]).push(t);
          continue;
        }
        const sections=[...new Set(unique.map(f=>f.section))];
        const title=profileHeading([...unique.map(f=>f.title),point.title],paragraphs);
        const article={id:"candidate:"+vid+":"+point.id,kind:"candidate",authored:point.kind==="insight",section:sections[0],sections,title,
          paragraphs,basis:"candidate",facets:unique,refs,pointSources:[source],relatedIds,notableTerms:(point.notableTerms||[]).filter(t=>t.subjectId===id)};
        // A sourced editorial article replaces the redundant short observations,
        // only when the same person and source evidence are covered.
        const authored=articles.find(a=>a.authored&&refs.every(r=>a.refs.some(x=>x.id===r.id)));
        if(authored&&!article.authored)continue;
        seenPoints.set(key,article);articles.push(article);
      }
    }
    const candidateRefs=new Set(articles.filter(a=>a.kind==="candidate").flatMap(a=>a.refs.map(r=>r.id)));
    // For sources not yet converted to POINTs, keep the old evidence-led
    // observations under one source/topic card, retaining their candidate status.
    // Exact/contained paraphrases collapse without throwing away citations.
    const groups=new Map(),reference=[];
    for(const fact of facts){
      if(fact.id.startsWith("point:"))continue;
      if(fact.refs.length&&fact.refs.every(r=>candidateRefs.has(r.id))){reference.push(fact);continue;}
      const videoIds=[...new Set(fact.refs.map(r=>r.videoId).filter(Boolean))];
      if(videoIds.length&&videoIds.every(v=>covered.has(v))){reference.push(fact);continue;}
      const remaining=fact.refs.filter(r=>!covered.has(r.videoId));
      const sources=[...new Set(remaining.map(r=>r.videoId).filter(Boolean))].sort();
      const key=fact.section+"|"+sources.join(",")+"|"+(fact.manualSource||"")+"|"+fact.label+"|"+[...fact.relatedIds].sort().join(",");
      let group=groups.get(key);
      if(!group){
        const title=sources.map(v=>lib.books.get(v)?.title||remaining.find(r=>r.videoId===v)?.title||"コミュ").join(" / ")||fact.manualSource||"関連記録";
        group={id:"reference:"+key,kind:"reference",section:fact.section,sections:[fact.section],title,paragraphs:[],
          basis:"candidate",facets:[],refs:[],pointSources:[],relatedIds:[],manualSource:fact.manualSource};groups.set(key,group);
      }
      const norm=normalize(fact.statement);
      const duplicate=group.paragraphs.findIndex(t=>{const n=normalize(t);return n===norm||(Math.min(n.length,norm.length)>=18&&(n.includes(norm)||norm.includes(n)));});
      if(duplicate<0)group.paragraphs.push(fact.statement);
      else if(norm.length>normalize(group.paragraphs[duplicate]).length)group.paragraphs[duplicate]=fact.statement;
      if(!group.facets.some(f=>f.label===fact.label))group.facets.push({section:fact.section,label:fact.label});
      for(const ref of remaining)if(!group.refs.some(r=>r.id===ref.id))group.refs.push(ref);
      group.relatedIds=[...new Set([...group.relatedIds,...fact.relatedIds])];
    }
    for(const group of groups.values()){
      group.title=profileHeading(group.facets.map(f=>f.label),group.paragraphs);
    }
    return {articles:[...articles,...groups.values()],reference};
  }
  function pairDirectory(lib){
    const map=new Map();
    for(const r of lib.rows){
      if(!reliable(r)||!r.speakerId||!(r.episodeId||isSpeech(r)))continue;
      for(const target of new Set([...(r.targetIds||[]),...(r.mentionedIds||[])])){
        if(target===r.speakerId)continue;
        const ids=[r.speakerId,target].sort(),key=ids.join("|");
        if(!map.has(key))map.set(key,{ids,videos:new Set(),count:0});
        const entry=map.get(key);entry.videos.add(r.videoId);entry.count++;
      }
    }
    for(const n of lib.manualConversations||[]){
      const ids=[...n.characterIds].sort(),key=ids.join("|");
      if(ids.length!==2)continue;
      if(!map.has(key))map.set(key,{ids,videos:new Set(),count:0});
      map.get(key).count+=n.turns.length;
    }
    return [...map.values()].sort((a,b)=>b.videos.size-a.videos.size||b.count-a.count);
  }
  function pairPerspective(lib,a,b,selected="all"){
    const inWorld=r=>selected==="all"||world(r.category)===selected;
    const notes=lib.notes.filter(n=>n.characterIds.includes(a)&&n.characterIds.includes(b)&&n.refs.some(inWorld));
    const directions=[[a,b],[b,a]].map(([from,to])=>{
      const summaries=notes.flatMap(n=>(n.directions||[]).flatMap(d=>{
        if(d.subjectId!==from||d.objectId!==to||!nonempty(d.summary))return [];
        const refs=scopedRefs(n,d.evidenceRefs,from);
        return refs.length&&refs.every(inWorld)?[{...d,refs,note:n}]:[];
      }));
      const rows=lib.rows.filter(r=>reliable(r)&&inWorld(r)&&r.speakerId===from&&(r.episodeId||isSpeech(r)));
      return {from,to,summaries,about:rows.filter(r=>r.mentionedIds?.includes(to)),direct:rows.filter(r=>r.targetIds?.includes(to)&&!r.mentionedIds?.includes(to))};
    });
    const semantic=(lib.conversations||[]).filter(n=>n.characterIds.includes(a)&&n.characterIds.includes(b)&&n.refs.every(inWorld));
    const manual=(lib.manualConversations||[]).filter(n=>selected==="all"&&n.characterIds.includes(a)&&n.characterIds.includes(b));
    const sources=Array.from(new Set([...directions.flatMap(d=>[...d.about,...d.direct].map(r=>r.videoId)),...semantic.map(n=>n.videoId)])).map(id=>{
      const book=lib.books.get(id), out=directions.map(d=>({from:d.from,to:d.to,about:d.about.filter(r=>r.videoId===id),direct:d.direct.filter(r=>r.videoId===id)}));
      const scenes=semantic.filter(n=>n.videoId===id).sort((x,y)=>x.startSec-y.startSec);
      const seed=[...new Map(out.flatMap(d=>[...d.about,...d.direct]).map(r=>[r.id,r])).values()];
      // Reunite both directions, including short intervening context; don't attach unrelated scenes.
      const ranges=conversationRows(seed);
      const rows=(book?.rows||[]).filter(r=>reliable(r)&&ranges.some(g=>r.startSec<=g.endSec&&r.endSec>=g.startSec)
        &&(rowPeople(r).includes(a)||rowPeople(r).includes(b)||ranges.some(g=>g.rows.some(x=>x.id===r.id))));
      const covered=scenes.map(n=>[n.startSec,Math.max(...n.refs.map(r=>r.endSec))]);
      return {book,directions:out,scenes,rows:rows.filter(r=>!covered.some(([s,e])=>r.startSec>=s&&r.endSec<=e))};
    }).filter(x=>x.book).sort((a,b)=>chronological(a.book,b.book));
    return {directions,sources,manual,notes:notes.filter(n=>selected==="all"||n.world===selected)};
  }
  function addressEntries(lib,people,selected="all",config={}){
    const all=byId(people.characters), forms=new Map();
    const add=(from,to,form,basis,refs)=>{
      form=publicText(form);
      if(!all.has(from)||!all.has(to)||from===to||!nonempty(form)||form.length>20||!refs.length)return;
      for(const r of refs){
        if(selected!=="all"&&world(r.category)!==selected)continue;
        const key=[from,to,form].join("|");
        if(!forms.has(key))forms.set(key,{from,to,form,basis,refs:[],evidence:[]});
        const item=forms.get(key);if(basis==="screen")item.basis=basis;
        if(!item.refs.some(x=>x.id===r.id))item.refs.push(r);
        const old=item.evidence.find(x=>x.row.id===r.id);
        if(!old)item.evidence.push({row:r,basis});else if(basis==="screen")old.basis="screen";
      }
    };
    for(const n of lib.notes)for(const a of n.addressForms||[]){
      if(!n.characterIds.includes(a.speakerId)||!n.characterIds.includes(a.targetId)||!["screen","summary"].includes(a.basis))continue;
      const refs=scopedRefs(n,a.evidenceRefs,a.speakerId);
      if(a.basis==="screen"&&!refs.every(r=>r.speakerBasis==="screen_label"&&["screen_only","screen_audio_agree"].includes(r.wordingBasis)&&r.phrase?.includes(a.form)))continue;
      add(a.speakerId,a.targetId,a.form,a.basis,refs);
    }
    for(const r of lib.rows){
      if(!reliable(r)||r.phraseKind!=="address"||r.speakerBasis!=="screen_label"||!["screen_only","screen_audio_agree"].includes(r.wordingBasis)||r.targetIds?.length!==1||!r.phrase)continue;
      const to=r.targetIds[0],p=all.get(to);if(!p)continue;
      // Only isolated, registered name + honorific, never infer nicknames from sentences.
      const form=r.phrase.trim().replace(/^[、。！？!?…・\s]+|[、。！？!?…・\s]+$/g,"");
      const names=[p.name,...(p.aliases||[])].filter(x=>x.length>=2);
      if(names.some(x=>["","ちゃん","さん","くん","先輩","様","さま"].some(s=>form===x+s)))add(r.speakerId,to,form,"screen",[r]);
    }
    // Recorded rows are not in the old summary index. Only direct vocative
    // prefixes with a delimiter are address candidates; ordinary mentions are excluded.
    const aliases=[...all.values()].flatMap(p=>{
      const names=[p.name,...(p.aliases||[])].filter(n=>n.length>=2);
      return [...new Set([...names.flatMap(n=>[n,n+"さん",n+"ちゃん",n+"くん",n+"先輩",n+"様"]),...(config.addressAliases?.[p.id]||[])])].map(form=>({id:p.id,form}));
    }).sort((a,b)=>b.form.length-a.form.length);
    for(const {rows} of lib.recordings||[])for(const r of rows){
      if(!r.speakerId||r.ocrReview||r.screenKind==="screen_description"||!r.originalText||r.speakerBasis!=="screen_label")continue;
      const s=publicText(r.originalText).trim().replace(/^[「『（]+/u,"");
      const hit=aliases.find(a=>a.id!==r.speakerId&&s.startsWith(a.form)&&/^[、。！？!?…・\s」』）]/u.test(s.slice(a.form.length)));
      if(hit)add(r.speakerId,hit.id,hit.form,"screen",[r]);
    }
    return [...forms.values()].sort((a,b)=>a.from.localeCompare(b.from)||a.to.localeCompare(b.to)||a.form.localeCompare(b.form));
  }
  return Object.freeze({publicText,storyPhase,articleStoryContexts,unitMembers,sourceParts,sourcePartLabel,recordingPartOptions,recordingList,partProgress,recordingRows,recordingPoints,commuOwner,commuBrowseEntries,affectionStep,affectionStepForPart,affectionSteps,chapterCitation,affectionSlots,inputState,profileSections,profileFacts,profileArticles,candidatePoints,notableTerms,chronology,chronological,conversationRows,readerSections,correctObservation,pairDirectory,pairPerspective,addressEntries,world,worldLabel,chapterOrder,isSpeech,organize,moments,perspective,rowPeople,coverageRanges,voiceBasis,normalize,time,videoUrl,detailUrl,characterUrl,validate,filterEpisodes,characterClaims,byId});
});

