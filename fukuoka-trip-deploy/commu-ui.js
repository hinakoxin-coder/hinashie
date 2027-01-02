(() => {
  "use strict";
  const app=document.getElementById("commu-app"), M=window.CommuModel;
  const $=(tag,className,text)=>{const el=document.createElement(tag);if(className)el.className=className;if(text!==undefined)el.textContent=M.publicText(text);return el;};
  const add=(parent,...children)=>{children.filter(Boolean).forEach(c=>parent.append(c));return parent;};
  const labels={partial:"部分解析",needs_review:"確認待ち",verified:"確認済み",candidate:"AI候補",caption_supported:"字幕照合・要再確認",source_verified:"原資料確認済み",disputed:"照合保留"};
  const badge=(label,status="")=>$("span","commu-badge "+status,label);
  const statusBadge=s=>badge(labels[s]??"状態不明",s==="partial"?"partial":"verification-"+s);
  // Ordinal ambiguity, not a numerical accuracy estimate. AI candidates never imply human verification.
  const ambiguity=(level)=>badge("曖昧度 "+({low:"低",medium:"中",high:"高"}[level]??"中"),"ambiguity-"+level);
  const curatedAmbiguity=e=>e.verification==="source_verified"?"low":e.verification==="disputed"?"high":"medium";
  function draftAmbiguity(e,w){
    if(e.uncertainty||["unclear","conflict"].includes(e.wordingBasis)||e.speakerBasis==="unclear")return "high";
    if((w.gaps??[]).some(g=>g.startSec<e.endSec&&g.endSec>e.startSec))return "high";
    return e.wordingBasis==="screen_audio_agree"&&e.speakerBasis==="screen_label"?"low":"medium";
  }
  const phraseKinds={self:"自称",address:"呼びかけ",ending:"語尾",habit:"特徴語",hesitation:"言い淀み",other:"セリフ"};
  const hasPhrase=e=>Boolean(!e.reviewHold&&e.phrase&&phraseKinds[e.phraseKind]&&e.speakerBasis==="screen_label"&&["screen_audio_agree","screen_only"].includes(e.wordingBasis)&&!e.uncertainty);
  function voiceBadge(e){
    const label={screen_audio_agree:"画面＋音声",screen_only:"画面のみ",audio_only:"音声のみ",conflict:"不一致",unclear:"照合保留",caption_only:"字幕のみ"}[e.wordingBasis];
    return label?badge(label,["conflict","unclear"].includes(e.wordingBasis)?"partial":""):null;
  }
  function wording(e){
    const audio=(e.audioCue||e.audioSummary)&&["screen_audio_agree","audio_only","conflict"].includes(e.wordingBasis)?
      add($("div","commu-voice"),e.audioSummary?note("音声の要旨　"+e.audioSummary):null,e.audioCue?note("声の様子　"+e.audioCue):null):null;
    if(!hasPhrase(e))return e.tone||audio?add($("details","commu-speech-detail"),$("summary","","話し方 · AI候補"),audio,e.tone?note(e.tone):null):null;
    return add($("div","commu-wording"),$("span","",(e.phraseScope==="sentence"?"一文候補":"抜粋")+" · "+phraseKinds[e.phraseKind]+" · "+(e.wordingBasis==="screen_only"?"画面のみ":"画面＋音声")+" · AI候補"),$("strong","",e.phrase),audio,e.tone?note(e.tone):null);
  }
  const eligible=v=>v.commuEligible===true||(v.commuEligible==null&&catalog?.categories.some(c=>c.id===v.category)&&!v.possibleClip&&!/切り抜き|shorts|ショート|パロディ|名場面|反応集|ホーム会話/i.test(v.title??"")&&(v.durationSeconds==null||v.durationSeconds>=90)&&v.availability==="public");
  const link=(label,url,css="commu-link",external=false)=>{const a=$("a",css,label);a.href=url;if(external){a.target="_blank";a.rel="noopener noreferrer";}return a;};
  // Catalog, character registry and recordings form one validated snapshot.
  // Never combine a fresh recording with a cached character registry (e.g. a new speaker).
  let episodeLoadRevision=Date.now().toString(36);
  const fetchJSON=async path=>{
    const coreFile=path==="commu/catalog.json"||path==="commu/characters.json"||path.startsWith("commu/episodes/");
    const r=await fetch(path+(coreFile?"?v=core-v3-"+episodeLoadRevision:"?v=41"),{cache:coreFile?"no-store":"no-cache"});
    if(!r.ok)throw Error("HTTP "+r.status+" – "+path);
    return r.json();
  };
  const para=(text,cls="")=>$("p",cls,text);
  const tags=items=>add($("div","commu-tags"),...items.map(t=>$("span","commu-tag",t)));
  const note=text=>para(text,"commu-note");
  const section=(title,...body)=>add($("section","commu-section"),$("h2","",title),...body);
  const hero=(title,desc)=>add($("header","commu-hero"),$("p","kicker","STORY LAB"),$("h1","",title),para(desc));
  const empty=text=>$("div","commu-empty",text);
  const warning=text=>$("div","commu-warning",text);
  const meta=(...children)=>add($("div","commu-meta"),...children);
  let profileData={entries:[]},storyConfig={units:[],storyRules:[],unitTimelines:{}};
  let catalog, people, episodes, personMap, episodeMap, catalogMap, inventory=null, runReport=null, diagnostic=null, mediaDiagnostic=null;
  const optionalJSON=async path=>{try{return await fetchJSON(path);}catch{return null;}};
  const gapLabels={identity_recheck:"人物訂正・原映像再照合待ち",wording_sample_missing:"セリフの抜粋は未取得",temporary_unavailable:"APIの一時的なエラー・再試行待ち",quota_or_rate_limit:"無料枠・レート制限・再試行待ち",not_processed:"未解析",coverage_missing_or_duplicate:"区間の記録欠落",frames_unconfirmed:"画面未確認",audio_unconfirmed:"音声未確認",dialogue_uncertain:"発言有無未確認",dialogue_without_evidence:"発言の根拠が不足",speaker_unconfirmed:"話者未確認",wording_unconfirmed:"セリフ照合未完了",model_uncertainty:"AI判定保留",model_note:"モデルからの注意",invalid_evidence_range_or_shape:"無効な証拠",dialogue_conflict:"発言判定の矛盾"};
  const gapCard=(videoId,g)=>add($("div","commu-gap"),link(M.time(g.startSec)+" – "+M.time(g.endSec),M.videoUrl(videoId,g.startSec),"commu-timestamp",true),para(g.reasons.map(r=>gapLabels[r]??r).join("／"),"commu-note"));
  const sourceLabels={caption_only:"字幕のみ",screen_audio_agree:"画面と音声の一致（AI判定）",screen_only:"画面のみ",audio_only:"音声のみ",conflict:"不一致",unclear:"未確認",not_applicable:"対象外"};
  const speakerLabels={screen_label:"画面の話者名",voice_only:"音声から推定",audio_only:"音声から推定",screen_audio_agree:"画面・音声の一致",unclear:"不明",not_applicable:"対象外"};
  const visualLabels={not_rechecked:"再照合未実施",observed:"観察記録あり",unclear:"不明",unavailable:"取得不可"};
  const name=id=>personMap.get(id)?.name??"不明";
  const categoryName=id=>catalog.categories.find(c=>c.id===id)?.label??"分類保留";
  const personLink=id=>personMap.has(id)?personChip(id):$("span","commu-tag","不明");
  const evidenceLink=(epId,e)=>link(recordedItem(null,epId)?"コミュを読む":M.time(e.startSec),recordedItem(null,epId)?M.detailUrl(epId):M.detailUrl(epId)+"#evidence-"+e.id);
  function evidenceCard(ep,e){
    const el=$("article","commu-evidence");el.id="evidence-"+e.id;
    const time=add($("div","commu-timecol"),link(M.time(e.startSec),M.videoUrl(ep.source.videoId,e.startSec),"commu-timestamp",true),$("small","", "〜 "+M.time(e.endSec)),$("small","","原動画 ↗"));
    const body=$("div");
    add(body,meta(statusBadge(e.verification),voiceBadge({wordingBasis:e.sourceSignals?.wording}),ambiguity(curatedAmbiguity(e)),$("span","",e.kind==="recollection"?"回想・会話":e.kind==="action"?"行動":"発言要旨")),$("h3","",e.scene),
      add($("div","commu-tags"),personLink(e.speakerId??"unknown"),...e.targetIds.map(id=>personChip(id))),
      note("原文はコミュページで確認"),
      e.location||e.storyTime?note([e.location,e.storyTime].filter(Boolean).join(" ／ ")):null,
      e.mentionedIds.length?note("言及: "+e.mentionedIds.map(name).join("、")):null,tags(e.tags));
    add(el,time,body);return el;
  }
  function claimCard(ep,c,showEpisode=false){
    const isInference=c.kind==="inference";
    const box=$("article","commu-claim "+(isInference?"inference":""));
    add(box,meta(badge(isInference?"AI考察":c.kind==="reported_fact"?"作中の発言・認識":"作中の描写"),statusBadge(c.reviewStatus)),
      $("h3","",c.topic),
      para(c.statement),
      showEpisode?link(catalogMap.get(ep.id)?.title??ep.id,M.detailUrl(ep.id),"commu-link"):null,
      add($("div","commu-ref"),$("span","","根拠: "),...c.evidenceIds.map(id=>ep.evidence.find(e=>e.id===id)).filter(Boolean).sort((a,b)=>a.startSec-b.startSec).slice(0,1).map(e=>evidenceLink(ep.id,e))));
    return box;
  }
  function storyHighlights(rec){
    if(!rec?.highlights)return null;
    return add($("section","story-highlights"),...rec.highlights.map(([title,body,first,last])=>
      add($("article"),$("h3","",title),para(body),link("会話へ →","#recording-"+first,"commu-link"))));
  }
  function episodeProgress(progress,episodeId,selected,compact=false){
    if(!progress)return null;
    const {available,total,percent,parts,turnCount,pointCount,complete,provisional,hasOcrReview,reviewResolved,heldCount,pointedParts}=progress;
    if(total===null)return add($("div","episode-progress"+(compact?" episode-progress-compact":"")),
      meta($("strong","",available?"収録 "+available+"話":"未収録"),badge("全話数未確定","partial")),note("原文 "+(turnCount||0)+"件 ・ POINT "+(pointCount||0)+"件"));
    const bar=add($("div","episode-progress-track"),...parts.map(p=>{
      const node=$("span",p.available?"has-recording":"");node.title=p.label+"："+(p.available?(p.reviewResolved?"収録・要照合解消":p.heldCount?"収録・要照合 "+p.heldCount+"件":"収録あり"):"未収録");return node;
    }));
    bar.setAttribute("role","progressbar");bar.setAttribute("aria-label","収録話数");bar.setAttribute("aria-valuemin","0");bar.setAttribute("aria-valuemax",String(total));bar.setAttribute("aria-valuenow",String(available));
    const panel=add($("div","episode-progress"+(compact?" episode-progress-compact":"")),meta($("strong","",(provisional?"OCR一次取得 ":"収録 ")+available+" / "+total+"話"),$("span","",percent+"%"),provisional?badge(hasOcrReview?(heldCount?"要照合 "+heldCount+"件":"指摘候補照合済"):"画面・原音照合待ち","partial"):complete?badge("完成"):available<total?badge("未完了","partial"):badge("全話収録・精度別途確認","partial")),bar);
    panel.append(note((provisional?"原文候補 ":"原文 ")+(turnCount||0)+"件 ・ "+(provisional?(hasOcrReview?"指摘候補照合 "+reviewResolved+"/"+total+"話 ・ POINT収録 "+pointedParts+"/"+total+"話":"候補画面確認済み "+(available-provisional)+"/"+total+"話")+" ・ 原文根拠POINT "+(pointCount||0)+"件":"POINT "+(pointCount||0)+"件")));
    if(!compact)panel.append(note("収録話数の進捗。セリフの完全一致率ではありません。"));
    return panel;
  }
  function readerPartPicker(parts,initial,onChange,allLabel="全話"){
    if(!parts.length)return null;
    const box=$("div","reader-part-picker"),buttons=[];
    const choices=[...(allLabel?[{id:"",label:allLabel,available:true}]:[]),...parts];
    for(const p of choices){
      const b=$("button","reader-part-tab",p.label+(p.available===false?"（未収録）":""));b.type="button";
      b.setAttribute("aria-pressed",String(p.id===initial));b.disabled=p.available===false;
      b.addEventListener("click",()=>{for(const [id,el] of buttons)el.setAttribute("aria-pressed",String(id===p.id));onChange(p.id);});
      buttons.push([p.id,b]);box.append(b);
    }
    return box;
  }
  // Affection has two levels: STEP and its absolute episode numbers.
  function affectionPicker(steps,parts,initial,onChange){
    const box=$("div","affection-reader-picker"),stepTabs=$("div","affection-reader-steps"),episodeTabs=$("div","affection-reader-episodes");
    let stepId=initial.startsWith("step-")?initial:"step-"+M.affectionStepForPart(initial)?.step;
    if(!steps.some(s=>s.id===stepId))stepId=steps[0].id;
    const showEpisodes=selected=>{
      const step=steps.find(s=>s.id===stepId);
      const children=parts.filter(p=>M.affectionStepForPart(p.id)?.step===step.step);
      episodeTabs.replaceChildren(readerPartPicker(children,selected,id=>onChange(id||stepId),"STEP "+step.step+" 全話"));
    };
    const select=id=>{stepId=id;showEpisodes("");onChange(id);};
    stepTabs.append(readerPartPicker(steps,stepId,select,null));
    showEpisodes(initial.startsWith("episode-")?initial:"");
    return add(box,stepTabs,episodeTabs);
  }
  function citationChapter(refs,videoId){
    const book=library.books.get(videoId),item=catalog?.episodes.find(e=>e.sourceVideoId===videoId);
    const category=book?.category||item?.category||refs[0]?.category;
    const inv=inventoryRows().find(v=>v.videoId===videoId);
    const meta={...inv,...book,...item,sourceParts:item?.sourceParts||book?.sourceParts||inv?.sourceParts};
    const chapters=M.sourceParts(meta,meta?.durationSeconds||book?.durationSeconds||0);
    const ids=refs.flatMap(r=>r.sourceTimeline?[r.sourceTimeline]:chapters.filter(p=>r.startSec<p.endSec&&r.endSec>p.startSec).map(p=>p.id));
    return M.chapterCitation(category,ids);
  }
  // A single citation component for recorded dialogue and provisional summaries.
  // Only an exact row ID may point into the current reader, never a guessed time.
  function pointEvidence(p,rows,original=false){
    const own=new Map(rows.map(r=>[r.id,r])),refs=p.refs,linked=refs.filter(r=>own.has(r.id));
    const first=refs[0],last=refs.at(-1);if(!first)return [];
    const part=citationChapter(refs,first.videoId);
    const range=(part?part+" ":"")+M.time(first.startSec)+" – "+M.time(Math.max(...refs.map(r=>r.endSec)));
    const who=[...new Set(refs.map(r=>r.speakerName||name(r.speakerId)||"話者不明"))].join("・");
    const label=original?"根拠セリフ":"根拠の時刻（原文未収録）";
    const sourceLink=r=>own.has(r.id)?"#"+own.get(r.id).anchor:
      original?null:r.episodeId?rowUrl(r):M.videoUrl(r.videoId,r.startSec);
    const start=linked[0],rangeLink=start?link(range,sourceLink(start),"point-range"):note(range+"（この表示には未収録）");
    const citationRows=refs.flatMap(r=>{
      const found=own.get(r.id),url=sourceLink(r);if(!url)return [];
      return [add($("div","point-evidence-entry"),
        add($("div","point-evidence-meta"),link(M.time(r.startSec),url,"reader-ref"+(!found?" point-external-ref":""),
          !found&&!r.episodeId),$("strong","",r.speakerName||name(r.speakerId)||"話者不明"),!found?badge("別記録・元動画","partial"):null),
        null)];
    });
    return [add($("div","point-sources"),$("span","point-source-label",label),rangeLink,
      $("span","point-source-count",refs.length+"件"+(linked.length!==refs.length?"・この表示 "+linked.length+"件":""))),
      $("div","point-source-speakers",who),
      citationRows.length?add($("details","point-detail"),$("summary","",original?"根拠の発言へ移動":"根拠の発言・描写を確認"),add($("div","point-evidence-list"),...citationRows)):null];
  }
  const nonemptyText=t=>typeof t==="string"&&t.trim().length>0;
  async function renderRecordingStory(item,ep){
    const recordings=M.recordingList(ep).sort((a,b)=>a.id.localeCompare(b.id,undefined,{numeric:true}));
    // Direct screen text is distinct from summaries, independent of browser state.
    const allRows=[],dialogue=[],points=[];
    for(const rec of recordings){
      const rows=M.recordingRows(ep,item,people,rec.id);
      points.push(...M.recordingPoints(ep,item,people,rec.id));
      rows.forEach((r,i)=>{
        allRows.push(r);
        const raw=rec.turns[i]?.text;
        if(typeof raw==="string"&&raw.trim())dialogue.push({...r,text:M.publicText(raw)});
      });
    }
    const full=dialogue.length===allRows.length&&dialogue.length>0;
    const progress=M.partProgress(item,ep);
    const partChoices=item.category==="support"?[]:M.recordingPartOptions(item,ep),requested=new URLSearchParams(location.search).get("recording")||"";
    const provisional=!!progress.provisional;
    const stepChoices=item.category==="affection"&&progress.total===37?M.affectionSteps.map(step=>({...step,id:"step-"+step.step,label:"STEP "+step.step+"（第"+step.first+"〜"+step.last+"話）"})):[];
    const chapters=M.sourceParts(item,ep.source.durationSeconds);
    const directOnly=ep.analysis?.pointPolicy==="direct_recording_only";
    const summaryPoints=provisional&&!directOnly?readerAnnotations(library.books.get(item.sourceVideoId),ep).filter(p=>p.facets.length):[];
    const chapterAt=t=>chapters.find(p=>p.startSec<=t&&t<p.endSec)?.id;
    const summaryPart=p=>chapterAt(p.refs.at(-1).startSec);
    const incomingStep="step-"+new URLSearchParams(location.search).get("step");
    const hash=location.hash.slice(1);
    const incomingPoint=summaryPoints.find(p=>p.anchor===hash||p.aliases?.includes(hash));
    const incomingOriginalPoint=points.find(p=>p.anchor===hash||p.aliases?.includes(hash));
    const incomingRow=dialogue.find(r=>r.anchor===hash);
    let selectedPart=partChoices.some(p=>p.id===requested&&p.available)?requested:
      incomingRow?incomingRow.sourceTimeline:incomingOriginalPoint?incomingOriginalPoint.refs[0].sourceTimeline:incomingPoint?summaryPart(incomingPoint)||"":stepChoices.some(p=>p.id===incomingStep)?incomingStep:stepChoices[0]?.id||"";
    const inScope=id=>{if(item.category==="support")return true;const step=stepChoices.find(s=>s.id===selectedPart),n=Number(id?.replace("episode-",""));return !selectedPart||id===selectedPart||!!step&&n>=step.first&&n<=step.last;};
    // The compiled OCR recording uses the same absolute video clock as its
    // chapter boundaries. Other recordings can use an independent clock.
    const sharedClock=provisional&&chapters.length>0&&recordings.every(rec=>{
      const chapter=chapters.find(c=>c.id===rec.id),rows=allRows.filter(r=>r.sourceTimeline===rec.id);
      return chapter&&rows.length&&rows.every(r=>r.startSec>=chapter.startSec&&r.startSec<chapter.endSec);
    });
    const candidateRows=ref=>sharedClock&&ref.videoId===item.sourceVideoId?
      dialogue.filter(r=>r.startSec<ref.endSec&&r.endSec>ref.startSec):[];
    const candidateRefs=new Map(summaryPoints.map(p=>[p.anchor,p.refs.map(r=>({ref:r,rows:candidateRows(r)}))]));
    const rowOrder=new Map(allRows.map((r,i)=>[r.id,i]));
    points.sort((a,b)=>rowOrder.get(a.refs.at(-1).id)-rowOrder.get(b.refs.at(-1).id));
    const readerTitle=$("h1","reader-title",item.title),progressBox=$("div","reader-progress-scope");
    const header=add(tint($("header","reader-header dialogue-header"),item.characterIds[0]),commuBack(item.sourceVideoId,item.category),
      readerTitle,meta(badge(categoryName(item.category)),badge(full?(provisional?"OCR原文候補":"画面セリフ"):dialogue.length?"一部原文未表示":"原文未表示",full?"":"partial"),
        ep.source.kind==="recording"?note("出典：提供録画"):link("元動画 ↗",M.videoUrl(item.sourceVideoId),"commu-source-link",true)),
      progressBox,
      add($("div","commu-tags"),...item.characterIds.filter(id=>personMap.has(id)).map(personChip)));
    const search=$("input","commu-search reader-search");search.type="search";search.placeholder="セリフ・人物を検索";search.setAttribute("aria-label","セリフ検索");
    search.value=window.history?.state?.shelf?.query||"";remember=()=>({query:search.value});
    const count=$("span","reader-counter"),list=$("div","reader-scene dialogue-list"),reextractNotice=$("div");
    const renderLine=r=>add(tint(Object.assign($("article","reader-turn commu-evidence"),{id:r.anchor}),r.speakerId),
      add($("div","reader-time"),$("span","commu-timestamp",M.time(r.startSec))),
      add($("div","reader-turn-body"),add($("div","reader-speaker"),speakerChip(r.speakerId,r.speakerName),
        r.ocrReview?badge("OCR要照合","partial"):r.screenRowsReviewed?badge("画面照合済"):r.level==="high"?badge("話者・判読保留","partial"):null,r.screenKind==="screen_description"?badge("画面内の描写"):null),
        para(r.text,"reader-turn-text")));
    const visibleIds=new Set(dialogue.map(r=>r.id));
    const citedIds=new Set(points.flatMap(p=>p.refs.map(r=>r.id)));
    function pointCard(p){
      const chips=p.facets.map(f=>add(tint(link("",M.characterUrl(f.characterId),"point-facet"),f.characterId),$("strong","",name(f.characterId)),
        $("span","",M.profileSections.find(s=>s.id===f.section)?.label+" / "+f.label)));
      return add(Object.assign($("aside","dialogue-point"),{id:p.anchor}),
        ...((p.aliases||[]).map(id=>Object.assign($("span","point-anchor-alias"),{id}))),
        add($("div","point-heading"),$("span","point-label","POINT"),$("span","point-basis",p.basis==="interpretation"?"考察":p.basis==="observed"?"描写から分かること":"発言から分かること")),
        $("h3","point-title",p.title),
        add($("div","point-facets"),...chips),
        para(p.body,"point-body"),notableTermLinks(M.notableTerms(p.notableTerms,p.refs)),
        ...pointEvidence(p,dialogue,true));
    }
    const showLine=r=>{
      const el=renderLine(r);
      if(citedIds.has(r.id))el.className+=" point-evidence";
      return el;
    };
    const paint=()=>{
      const active=stepChoices.find(s=>s.id===selectedPart)||M.affectionStepForPart(selectedPart);
      const step=stepChoices.find(s=>s.step===active?.step);
      if(step){
        readerTitle.textContent=(name(item.ownerId||item.characterIds[0])||"")+" 親愛度 STEP "+step.step;
        const parts=progress.parts.filter(p=>M.affectionStepForPart(p.id)?.step===step.step),available=parts.filter(p=>p.available).length;
        progressBox.replaceChildren(episodeProgress({...progress,parts,available,total:parts.length,percent:Math.floor(100*available/parts.length),provisional:parts.filter(p=>p.provisional).length,reviewResolved:parts.filter(p=>p.reviewResolved).length,heldCount:parts.reduce((n,p)=>n+p.heldCount,0),pointedParts:parts.filter(p=>p.pointed).length,turnCount:parts.reduce((n,p)=>n+p.turnCount,0),pointCount:points.filter(p=>M.affectionStepForPart(p.refs[0].sourceTimeline)?.step===step.step).length,complete:progress.complete&&available===parts.length},ep.id,null,true));
      }else progressBox.replaceChildren(episodeProgress(progress,ep.id,null,true));
      const q=M.normalize(search.value);
      const scoped=dialogue.filter(r=>inScope(r.sourceTimeline));
      const unresolved=recordings.filter(r=>inScope(r.id)).flatMap(r=>r.ocrAudit?.reextract||[]);
      const intervals=[...new Set(unresolved.map(r=>M.time(r.startSec)))];
      reextractNotice.replaceChildren(...(unresolved.length?[note("再取得対象 "+unresolved.length+"件（"+intervals.join("・")+"） 主OCRが文字を取得できず、補助OCRとも不一致。セリフ未確定。")]:[]));
      const scopeIds=new Set(scoped.map(r=>r.id));
      const matched=new Set(scoped.filter(r=>!q||M.normalize(r.text+" "+r.speakerName).includes(q)).map(r=>r.id));
      const pointMatch=p=>!q||M.normalize([p.title,p.body,...p.facets.flatMap(f=>[name(f.characterId),f.label,M.profileSections.find(s=>s.id===f.section)?.label])].join(" ")).includes(q);
      // When searching for a point, reveal its actual source interval instead of a disconnected card.
      const selected=points.filter(p=>p.refs.every(r=>scopeIds.has(r.id))&&(pointMatch(p)||p.refs.some(r=>matched.has(r.id))));
      for(const p of selected)if(q){
        const a=rowOrder.get(p.refs[0].id),b=rowOrder.get(p.refs.at(-1).id);
        for(const r of scoped)if(rowOrder.get(r.id)>=a&&rowOrder.get(r.id)<=b)matched.add(r.id);
      }
      // Time matches are navigation aids, not proof of a word-for-word match.
      const summaryAt=new Map(), unattached=[];
      for(const p of summaryPoints.filter(p=>inScope(summaryPart(p)))){
        const refs=candidateRefs.get(p.anchor)||[];
        const candidates=refs.flatMap(e=>e.rows).filter(r=>scopeIds.has(r.id));
        if(!pointMatch(p)&&!candidates.some(r=>matched.has(r.id)))continue;
        const t=p.refs.at(-1).startSec,chapter=summaryPart(p);
        const local=scoped.filter(r=>r.sourceTimeline===chapter);
        const nearest=candidates.at(-1)||local.find(r=>r.startSec>=t)||local.at(-1);
        if(!nearest){unattached.push(p);continue;}
        if(q){matched.add(nearest.id);for(const r of candidates)matched.add(r.id);}
        if(!summaryAt.has(nearest.id))summaryAt.set(nearest.id,[]);
        summaryAt.get(nearest.id).push(p);
      }
      const summaryCard=p=>add(Object.assign($("aside","dialogue-point"),{id:p.anchor}),
        ...((p.aliases||[]).map(id=>Object.assign($("span","point-anchor-alias"),{id}))),
        add($("div","point-heading"),$("span","point-label","POINT"),$("span","point-basis","既存の要約に基づく考察候補")),
        $("h3","point-title",p.title),add($("div","point-facets"),...p.facets.map(f=>add($("span","point-facet"),$("strong","",name(f.characterId)),$("span","",f.label)))),
        ...p.body.split("\n").map(t=>para(t,"point-body")),
        note("考察の根拠時間を表示。OCR候補との逐語照合は未実施。"),
        add($("div","point-sources"),$("span","point-source-label","根拠の時間範囲（要約由来）"),
          ...(candidateRefs.get(p.anchor)||[]).map(({ref:r,rows})=>add($("div","point-evidence-entry"),
            meta(citationChapter([r],r.videoId)?badge(citationChapter([r],r.videoId)):null,rows.length?link(M.time(r.startSec)+" – "+M.time(r.endSec),scopeIds.has(rows[0].id)?"#"+rows[0].anchor:rowUrl(rows[0]),"reader-ref"):note(M.time(r.startSec)+" – "+M.time(r.endSec)),
              rows.length?badge("同時刻のOCR候補 "+rows.length+"件"):null,
              link("元動画 ↗",M.videoUrl(r.videoId,r.startSec),"reader-ref",true)),
            rows.length?null:note("該当区間の原文未照合")))));
      const shown=scoped.filter(r=>matched.has(r.id));
      const at=new Map();
      for(const p of selected){
        const refs=p.refs.filter(r=>matched.has(r.id));
        if(!refs.length)continue;
        const last=refs.at(-1).id;
        if(!at.has(last))at.set(last,[]);
        at.get(last).push(p);
      }
      let priorPart=null;
      const content=shown.flatMap(r=>{
        const chapter=partChoices.find(p=>p.id===r.sourceTimeline);
        const heading=chapter&&priorPart!==r.sourceTimeline?$("h3","reader-chapter-heading",chapter.label):null;
        priorPart=r.sourceTimeline;
        return [...(heading?[heading]:[]),showLine(r),...(at.get(r.id)||[]).map(pointCard),...(summaryAt.get(r.id)||[]).map(summaryCard)];
      });
      content.push(...unattached.map(summaryCard));
      list.replaceChildren(...(content.length?content:[empty(dialogue.length?"該当するセリフがありません。":"表示できるセリフはまだありません。")]));
      count.textContent=shown.length+" / "+allRows.filter(r=>inScope(r.sourceTimeline)).length+"件";
    };
    search.placeholder="セリフ・人物・考察テーマを検索";search.setAttribute("aria-label","セリフ・考察検索");
    search.addEventListener("input",paint);paint();
    const notice=full?note(provisional?(progress.hasOcrReview?"提供動画から取得した画面文字。指摘候補の照合状況を表示し、原文と考察は分離しています。全発言の完全一致・欠落の独立確認は未実施。":"提供動画のOCR一次原文候補。要照合の行を明示し、考察POINTと分離しています。画面・原音との一致、抜け漏れは未確定。"):"画面セリフと考察を区別して表示。※は判読保留。音声との一致・抜け漏れは未確定。"):dialogue.length?note("原文 "+dialogue.length+" / "+allRows.length+"件・未登録の行があります。"):note("セリフ原文はまだ登録されていません。");
    const partPicker=stepChoices.length?affectionPicker(stepChoices,partChoices,selectedPart,id=>{selectedPart=id;paint();}):readerPartPicker(partChoices,selectedPart,id=>{selectedPart=id;paint();});
    const body=add(Object.assign($("section","dialogue-section"),{id:"dialogue-list"}),$("h2","","セリフ・考察ポイント"),notice,note("個別のプレイヤー名は表示時に「プロデューサー」へ統一しています。"),partPicker,reextractNotice,
      dialogue.length?add($("div","reader-toolbar"),search,count):null,dialogue.length||summaryPoints.length?list:null,dialogue.length&&!points.length&&!summaryPoints.length?note("考察ポイントは整理中です。"):null);
    add(app,nav("episodes"),header,body);
    if(location.hash&&!location.hash.startsWith("#read="))requestAnimationFrame(()=>document.getElementById(location.hash.slice(1))?.scrollIntoView());
  }
  async function renderDetail(item,ep){
    document.title=item.title+"｜ストーリー研究室";
    app.replaceChildren();
    const recordings=M.recordingList(ep),rec=recordings[0],progress=M.partProgress(item,ep);
    if(rec){
      await renderRecordingStory(item,ep);
      return;
    }
    renderReader({title:item.title,videoId:ep.source.videoId,category:item.category,
      rows:[],notes:readerAnnotations(library.books.get(item.sourceVideoId),ep),partMetadata:ep.source,
      partPanel:episodeProgress(progress,ep.id,null),cast:item.characterIds,duration:ep.source.durationSeconds});
  }
  // Common scene-first reader for manually organized and automatic sources.
  function readerAnnotations(book,ep){
    return M.candidatePoints(book,ep,people,profileData);
  }
  function readerPeople(ids,relationship){
    const known=[...new Set(ids.filter(id=>personMap.has(id)))];
    if(!known.length)return null;
    return add($("div","reader-people-links"),...known.map(personChip),
      relationship&&known.length===2?link("二人の関係性 →",viewUrl("relationships")+"&from="+encodeURIComponent(known[0])+"&to="+encodeURIComponent(known[1]),"commu-link"):null);
  }
  function notableTermLinks(terms){
    if(!terms?.length)return null;
    const basis={user_reported:"利用者提供・要旨にも記録",summary_term:"要約に残る名称",screen_candidate:"画面セリフ候補"};
    return add($("div","profile-sources notable-terms"),...terms.map(t=>
      add($("div","notable-term"),$("small","","特徴的な言葉 · "+t.kind),
        link(t.text+" · "+M.time(t.ref.startSec),rowUrl(t.ref),"profile-source"),note(basis[t.basis]))));
  }
  function readerAnnotation(n,rows,videoId){
    const chips=n.facets.map(f=>add(tint(link("",M.characterUrl(f.characterId),"point-facet"),f.characterId),$("strong","",name(f.characterId)),
      $("span","",M.profileSections.find(s=>s.id===f.section)?.label+" / "+f.label)));
    const labels={insight:"人物考察候補",plot:"場面整理・要約",conversation:"考察候補",relationship:"関係性・考察候補",character:"人物考察候補",claim:"考察候補"};
    const box=Object.assign($("article","dialogue-point reader-analysis reader-"+n.kind+(n.kind==="plot"?" wiki-scene":"")+(n.claim?" commu-claim"+(n.claim.kind==="inference"?" inference":""):"")),{id:n.anchor});
    for(const id of n.aliases||[])box.append(Object.assign($("span","point-anchor-alias"),{id}));
    return add(box,add($("div","point-heading"),$("span","point-label",n.facets.length?"POINT":"場面メモ"),$("span","point-basis",n.facets.length?(labels[n.kind]||"考察候補"):"場面整理・要約")),
      $("h3","point-title",n.title),chips.length?add($("div","point-facets"),...chips):null,...n.body.split("\n").map(t=>para(t,"point-body")),notableTermLinks(n.notableTerms),
      ...pointEvidence(n,rows),
      n.source.reviewNote?note(n.source.reviewNote):null);
  }
  function renderReader({title,videoId,category,rows,notes,cast,duration,partPanel=null,partMetadata=null}){
    const chapters=category==="support"?[]:M.sourceParts(partMetadata,duration);
    const steps=category==="affection"?M.affectionSteps.filter(step=>chapters.some(p=>M.affectionStepForPart(p.id)?.step===step.step)).map(step=>({...step,id:"step-"+step.step,label:"STEP "+step.step+"（第"+step.first+"〜"+step.last+"話）"})):[];
    const requested=new URLSearchParams(location.search).get("recording");
    const incoming=notes.find(p=>p.anchor===location.hash.slice(1)||p.aliases?.includes(location.hash.slice(1)));
    const incomingChapter=incoming&&chapters.find(p=>incoming.refs.some(r=>r.startSec>=p.startSec&&r.startSec<p.endSec));
    let selectedPart=chapters.some(p=>p.id===requested)?requested:incomingChapter?.id||steps.find(s=>s.step===Number(new URLSearchParams(location.search).get("step")))?.id||(steps.length>1?steps[0].id:"");
    const search=$("input","commu-search reader-search");
    search.type="search";search.placeholder="人物・考察テーマを検索";search.setAttribute("aria-label","コミュ内検索");
    search.value=window.history?.state?.shelf?.query||"";remember=()=>({query:search.value});
    const list=$("div","reader-flow dialogue-list"),count=$("div","reader-counter");
    const points=notes.filter(n=>n.facets.length&&n.kind!=="plot");
    const paint=()=>{
      const q=M.normalize(search.value),chapter=chapters.find(p=>p.id===selectedPart),step=steps.find(s=>s.id===selectedPart);
      const inScope=r=>step?chapters.some(p=>M.affectionStepForPart(p.id)?.step===step.step&&r.startSec>=p.startSec&&r.startSec<p.endSec):!chapter||r.startSec>=chapter.startSec&&r.startSec<chapter.endSec;
      const selected=points.filter(n=>n.refs.some(inScope)&&(!q||[n.title,n.body,...n.facets.flatMap(f=>[name(f.characterId),f.label]),...n.refs.map(r=>r.speakerName)].some(x=>M.normalize(x).includes(q))));
      selected.sort((a,b)=>a.refs[0].startSec-b.refs[0].startSec);
      const used=new Set(),content=[];
      let prior=null;
      for(const n of selected){
        const part=chapters.find(p=>n.refs[0].startSec>=p.startSec&&n.refs[0].startSec<p.endSec);
        if(part&&part.id!==prior){content.push($("h3","reader-chapter-heading",part.label));prior=part.id;}
        // Old evidence bookmarks remain navigable, but never render paraphrases.
        for(const r of n.refs)if(r.anchor&&!used.has(r.anchor)){used.add(r.anchor);content.push(Object.assign($("span","point-anchor-alias"),{id:r.anchor}));}
        content.push(readerAnnotation(n,[],videoId));
      }
      count.textContent=selected.length+" / "+points.length+"件の考察";
      list.replaceChildren(...(content.length?content:[empty("該当する考察はありません。")]));
    };
    search.addEventListener("input",paint);paint();
    const header=add($("header","reader-header dialogue-header"),commuBack(videoId,category),$("h1","reader-title",title),
      meta(badge(categoryName(category)),badge("セリフ未収録","partial"),$("span","",M.time(duration)),/^recording-[a-z0-9][a-z0-9_-]{3,59}$/.test(videoId)?note("出典：提供録画"):link("元動画 ↗",M.videoUrl(videoId),"commu-source-link",true)),
      partPanel,add($("div","commu-tags"),...cast.filter(id=>personMap.has(id)).map(personChip)));
    const parts=steps.length>1?affectionPicker(steps,chapters,selectedPart,id=>{selectedPart=id;paint();}):readerPartPicker(chapters,selectedPart,id=>{selectedPart=id;paint();});
    const chapterLabel=category!=="support"&&!chapters.length?M.sourcePartLabel(partMetadata?.title||title):null;
    add(app,nav("episodes"),header,add($("section","dialogue-section"),$("h2","","セリフ"),
      empty("画面のセリフ原文は未収録です。要約・抜粋で代用しません。"),
      $("h2","","考察ポイント"),note("以下は既存の人物考察候補です。原文を取得してから根拠を照合します。"),
      parts,chapterLabel?note(chapterLabel):null,add($("div","reader-toolbar"),search,count),list));
    if(location.hash)requestAnimationFrame(()=>document.getElementById(location.hash.slice(1))?.scrollIntoView());
  }
  const viewUrl=(v)=>"story-lab.html?view="+v;
  const inventoryRows=()=>(inventory?.videos??[]).filter(eligible);
  const draftRows=()=>runReport?.drafts??[];
  const jst=value=>{const date=new Date(value);return value&&!Number.isNaN(date.getTime())?new Intl.DateTimeFormat("ja-JP",{timeZone:"Asia/Tokyo",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).format(date):"未取得";};
  const fmt=n=>Number(n).toLocaleString("ja-JP");
  let library,identityRules=[];
  const allBooks=()=>[...library.books.values()].sort(M.chronological);
  function timelineMeta(b){const c=b.chronology||M.chronology(b);return meta(c.stage?badge(c.stage):null,$("span","",c.releaseDate?"実装 "+c.releaseDate:c.publishedDate?"動画公開 "+c.publishedDate+"（順序の目安）":"日付未確認"));}
  const originalLine=r=>r.sourceTimeline&&nonemptyText(r.originalText)?para(r.originalText,"reader-turn-text"):note("セリフ原文未収録");
  function dialogueLine(r){
    return add($("div","wiki-dialogue-line"),link(M.time(r.startSec),M.videoUrl(r.videoId,r.startSec),"commu-timestamp",true),speakerChip(r.speakerId,r.speakerName),add($("div"),r.targetIds?.length?meta($("span","","→"),...r.targetIds.map(personChip)):null,r.identityCorrection?badge("人物要照合","partial"):null,
      originalLine(r)));
  }
  function dialogueTimeline(rows){
    return add($("div","wiki-conversations"),...M.conversationRows(rows).map((g,i)=>{
      const people=[...new Set(g.rows.flatMap(r=>[r.speakerId,...(r.targetIds||[])]).filter(Boolean))];
      const details=add($("details","wiki-dialogue-group"),add($("summary"),$("strong","",M.time(g.startSec)+" からの会話・描写"),add($("span","commu-avatars"),...people.slice(0,6).map(charIcon))),...g.rows.filter(r=>r.sourceTimeline&&nonemptyText(r.originalText)).map(dialogueLine));
      details.open=i===0||rows.length<=24;
      return details;
    }));
  }
  function conversationAnalysis(n){
    const manual=n.source?.type==="user_screenshot";
    const evidence=manual?add($("div","wiki-conversations"),...n.turns.map(t=>
      add($("div","wiki-manual-turn"),personChip(t.speakerId),add($("div"),note("セリフ原文はコミュページで確認"))))):
      add($("div","wiki-conversations"),...n.refs.filter(r=>r.sourceTimeline&&nonemptyText(r.originalText)).map(dialogueLine));
    return add($("article","wiki-scene wiki-conversation-analysis"),
      meta(badge(manual?"提供画面":"AI考察候補"),manual?note(n.source.label):link(M.time(n.startSec)+" から",M.videoUrl(n.videoId,n.startSec),"commu-timestamp",true)),
      $("h3","",n.title),para(n.summary),
      add($("div","wiki-conversation-evidence"),$("h4","","出典"),referenceList(n.refs||[]),n.refs?.some(r=>r.originalText)?evidence:null),
      n.directions?.length?add($("div","wiki-conversation-directions"),$("h4","","双方の認識・関係性"),...n.directions.map(d=>add($("div","wiki-direction-analysis"),meta(personChip(d.subjectId),$("span","","→"),personChip(d.objectId)),para(d.summary)))):null,
      n.relationshipChange?add($("div","wiki-conversation-conclusion"),$("h4","","この場面での関係"),para(n.relationshipChange)):null,
      n.reviewNote?add($("details","story-refs"),$("summary","","確認事項"),note(n.reviewNote)):null);
  }
  // One reader per recorded story. The rule is data-driven for every future import.
  function recordedItem(videoId,episodeId){
    const item=episodeId?catalogMap?.get(episodeId):catalog?.episodes.find(e=>e.sourceVideoId===videoId);
    const ep=item&&episodeMap?.get(item.id);
    return ep&&M.recordingList(ep).length?item:null;
  }
  function draftUrl(videoId){
    const item=recordedItem(videoId);
    return item?M.detailUrl(item.id):"story-lab.html?draft="+encodeURIComponent(videoId);
  }
  const bookUrl=b=>{const item=recordedItem(b.sourceVideoId,b.id)||recordedItem(b.sourceVideoId);return item?M.detailUrl(item.id):b.manual?M.detailUrl(b.id):draftUrl(b.sourceVideoId);};
  const rowUrl=r=>{
    if(r.sourceTimeline)return M.detailUrl(r.episodeId)+"&recording="+encodeURIComponent(r.sourceTimeline)+"#"+r.anchor;
    // A recording and a YouTube compilation use independent clocks. Open
    // the canonical story; its legacy source time is a separate video link.
    const item=recordedItem(r.videoId,r.episodeId)||recordedItem(r.videoId);
    if(item){
      const part=M.sourceParts(item,item.durationSeconds).find(p=>r.startSec>=p.startSec&&r.endSec<=p.endSec);
      return M.detailUrl(item.id)+(part?"&recording="+encodeURIComponent(part.id):"");
    }
    return r.episodeId?M.detailUrl(r.episodeId)+"#"+r.anchor:draftUrl(r.videoId)+"#line-"+r.startSec;
  };
  const topicName=id=>library.topics.find(t=>t.id===id)?.label??"その他";
  const booksFor=id=>allBooks().filter(b=>b.cast.includes(id));
  const confirmedPeople=()=>people.characters.filter(p=>booksFor(p.id).length);
  function groupBy(items,key){
    const groups=new Map();
    for(const item of items){const k=key(item);if(!groups.has(k))groups.set(k,[]);groups.get(k).push(item);}
    return groups;
  }
  const categoryBadge=category=>badge(categoryName(category),"story-category");
  const rate=b=>b?.durationSeconds?Math.min(100,Math.floor((b.processedSeconds||0)*100/b.durationSeconds)):null;
  const rateBadge=b=>rate(b)!==null?badge("解析率 "+rate(b)+"%","story-rate"):null;
  function referenceList(rows){
    const groups=groupBy(rows,r=>r.videoId);
    return add($("div","story-sources"),...Array.from(groups,([id,items])=>{
      const first=items.reduce((a,b)=>a.startSec<=b.startSec?a:b),book=library.books.get(id);
      return add($("div","story-source"),link(book?.title??first.title,rowUrl(first),"story-source-link"),
        meta(categoryBadge(first.category),link(M.time(first.startSec)+" ↗",M.videoUrl(id,first.startSec),"commu-timestamp",true)));
    }));
  }
  function insight(n){
    const refs=n.refs,level=n.reviewNote||refs.some(r=>r.ambiguity==="high"||r.verification==="disputed")?"high":
      refs.every(r=>r.ambiguity==="low"||r.verification==="source_verified")?"low":"medium";
    const u=ambiguity(level);if(n.reviewNote)u.title=n.reviewNote;
    return add($("article","story-insight"),meta(badge(topicName(n.topic)),u),
      $("h3","",n.title),add($("div","story-people"),...n.characterIds.filter(id=>personMap.has(id)).map(personChip)),
      n.context?add($("div","story-context"),$("small","","場面"),para(n.context)):null,
      para(n.summary),referenceList(refs),add($("details","story-refs"),$("summary","","発言・描写の根拠"),...Array.from(groupBy(refs,r=>r.videoId),([id,items])=>{
        const r=items.find(x=>x.ambiguity!=="high")||items[0];return add($("div","story-dialogue"),meta(speakerChip(r.speakerId,r.speakerName),link(M.time(r.startSec),M.videoUrl(id,r.startSec),"commu-timestamp",true)),r.scene?note(r.scene):null,originalLine(r));
      })));
  }
  function momentLine({part,row:r}){
    return add($("div","story-beat"),add($("div","story-when"),$("small","",["序盤","中盤","終盤"][part]),
      link(M.time(r.startSec),rowUrl(r),"commu-timestamp")),
      add($("div"),meta(speakerChip(r.speakerId,r.speakerName),...(M.isSpeech(r)?r.targetIds.map(personChip):[])),r.scene?note(r.scene):null,originalLine(r)));
  }
  function bookOverview(b){

    if(!b)return null;
    const beats=M.moments(b);
    const covered=new Set((b.conversations||[]).flatMap(n=>n.refs.map(r=>r.id)));
    const remaining=b.rows.filter(r=>!covered.has(r.id));
    const related=b.notes.filter(n=>b.article?.length||!n.refs.every(r=>r.videoId===b.sourceVideoId));
    const local=b.notes.filter(n=>n.refs.every(r=>r.videoId===b.sourceVideoId));
    const articles=b.article?.length?b.article:local.map(n=>({...n,startSec:Math.min(...n.refs.map(r=>r.startSec))})).sort((a,b)=>a.startSec-b.startSec);
    const outline=section("コミュの内容",...(articles.length?articles.map(n=>add($("article","wiki-scene"),meta(link(M.time(n.startSec),rowUrl(n.refs.reduce((a,b)=>a.startSec<=b.startSec?a:b)),"commu-timestamp"),badge("候補")), $("h3","",n.title),n.context?note(n.context):null,para(n.summary),referenceList(n.refs))):[empty("あらすじの整理待ち。下の場面記録から読むことができます。")]));
    return add($("div","story-overview"),
      meta(rateBadge(b),badge("整理済みの場面のみ"),...b.cast.map(personChip)),
      timelineMeta(b),outline,
      b.conversations?.length?section("会話と関係性の考察",...b.conversations.map(conversationAnalysis)):null,
      remaining.length?section(b.conversations?.length?"その他の会話記録":"会話の記録",dialogueTimeline(remaining)):null,
      beats.length?section("場面の抜粋",add($("div","commu-panel story-beats"),...beats.map(momentLine))):null,
      related.length?section("人物・テーマの考察",add($("div","wiki-entries"),...related.map(insight))):null);
  }
  function readingCard(b){
    const title=b.notes.find(n=>n.refs.every(r=>r.videoId===b.sourceVideoId))?.title;
    const lead=b.summary||b.article?.[0]?.summary||title||M.moments(b)[0]?.row.text;
    return add(link("",b.processedSeconds>0?draftUrl(b.sourceVideoId):bookUrl(b),"commu-card story-card"),
      meta(categoryBadge(b.category),recordedItem(b.sourceVideoId)?badge("セリフ収録"):b.processedSeconds>0?badge("解析候補","partial"):badge("部分整理","partial")),
      $("h3","",b.title),lead?para(lead):null,add($("div","story-end"),add($("div","commu-avatars"),...b.cast.slice(0,5).map(id=>{const el=charIcon(id);el.title=name(id);return el;})),
      $("small","",b.rows.length+"件の根拠　›")));
  }
  function topicShelf(notes){
    if(!notes.length)return null;
    const tabs=$("div","story-tools"),body=$("div","story-grid"),groups=groupBy(notes,n=>n.topic);
    const buttons=[];
    const select=(button,items)=>{
      for(const b of buttons)b.setAttribute("aria-pressed",String(button===b));
      body.replaceChildren(...items.map(insight));
    };
    for(const [id,items] of [["all",notes],...groups]){
      const b=$("button","story-pick",(id==="all"?"すべて":topicName(id))+" "+items.length);
      b.type="button";b.addEventListener("click",()=>select(b,items));buttons.push(b);tabs.append(b);
    }
    select(buttons[0],notes);
    return section("テーマ別の考察",tabs,body);
  }
  function conversations(view,id){
    if(!view.pairs.length)return null;
    const tabs=$("div","story-tools"),body=$("div","story-grid"),buttons=[];
    function select(pair,button){
      for(const b of buttons)b.setAttribute("aria-pressed",String(button===b));
      const cards=[];
      for(const [key,from,to] of [["out",id,pair.id],["in",pair.id,id]]){
        const items=pair[key];
        if(!items.length)continue;
        const byVideo=groupBy(items,r=>r.videoId);
        const lines=[...byVideo].map(([video,rows])=>{
          const b=library.books.get(video);
          const r=rows.find(r=>b.keyIds.has(r.id))??rows.find(hasPhrase)??rows[0];
          return add($("div","story-dialogue"),meta(categoryBadge(b.category),link(b.title,rowUrl(rows.reduce((a,b)=>a.startSec<=b.startSec?a:b)))),originalLine(r));
        });
        cards.push(add($("article","story-insight"),$("h3","",name(from)+" → "+name(to)),...lines.slice(0,2),
          lines.length>2?add($("details","story-refs"),$("summary","","ほかの"+(lines.length-2)+"本を見る"),...lines.slice(2)):null));
      }
      body.replaceChildren(link("この二人の相互関係を見る →",viewUrl("relationships")+"&from="+id+"&to="+pair.id,"commu-more-link"),...cards);
    }
    for(const pair of view.pairs){
      const b=add($("button","story-pick"),charIcon(pair.id),$("span","",name(pair.id)+" · "+pair.videos.size+"本"));
      b.type="button";buttons.push(b);tabs.append(b);b.addEventListener("click",()=>select(pair,b));
    }
    select(view.pairs[0],buttons[0]);
    return section("相手別のやりとり",tabs,body);
  }
  function characterStories(view,id){
    if(!view.sources.length)return null;
    const list=$("div","story-grid"),filter=$("div","story-tools"),buttons=[];
    const roles=[["all","すべて",()=>true],["speaker","本人の発言",r=>M.isSpeech(r)&&r.speakerId===id],["to","本人への発言",r=>M.isSpeech(r)&&r.targetIds.includes(id)],["mention","言及",r=>r.mentionedIds.includes(id)],["phrase","本人のセリフ",r=>r.speakerId===id&&hasPhrase(r)]];
    function choose(button,test){
      buttons.forEach(b=>b.setAttribute("aria-pressed",String(b===button)));
      const cards=[];
      for(const {book,rows} of view.sources){
        const filtered=rows.filter(test);
        if(!filtered.length)continue;
        const sample=M.moments(book,filtered);
        const detail=add($("details","story-refs"),$("summary","","このコミュの該当箇所 · "+filtered.length+"件"));
        detail.addEventListener("toggle",()=>{
          if(detail.open&&detail.children.length===1)add(detail,...filtered.map(x=>add($("div","story-dialogue"),
            meta(link(M.time(x.startSec),rowUrl(x)),speakerChip(x.speakerId,x.speakerName)),originalLine(x))));
        });
        const r=sample.find(s=>s.row.speakerId===id&&s.row.phraseScope==="sentence")?.row??sample.find(s=>s.row.speakerId===id&&hasPhrase(s.row))?.row??sample.find(s=>s.row.speakerId===id)?.row??sample[0]?.row??filtered[0];
        cards.push(add($("article","story-insight"),meta(categoryBadge(book.category),rateBadge(book)),add($("h3"),link(book.title,bookUrl(book))),
          meta(link(M.time(r.startSec),rowUrl(r)),speakerChip(r.speakerId,r.speakerName),...(M.isSpeech(r)?r.targetIds.map(id=>personChip(id)):[])),
          originalLine(r),
          detail));
      }
      list.replaceChildren(...(cards.length?cards:[empty("この条件の記録はまだありません。")]));
    }
    for(const [,label,test] of roles){
      const b=$("button","story-pick",label);b.type="button";b.addEventListener("click",()=>choose(b,test));buttons.push(b);filter.append(b);
    }
    choose(buttons[0],roles[0][2]);
    return section("コミュ別に読む",filter,list);
  }
  const charIcon=id=>{
    const p=personMap.get(id), key=M.normalize(p?.name);
    const shared=Object.entries(window.IDOL_ICON_DATA??{}).find(([name])=>M.normalize(name)===key)?.[1]?.url;
    const extra=Object.entries(window.IDOL_EXTRA_ICON_DATA??{}).find(([name])=>M.normalize(name)===key)?.[1];
    const img=extra||shared||(window.HATSUBOSHI_CAST??[]).find(c=>M.normalize(c.role.replace(/ 役$/,""))===key)?.characterIcon;
    const el=$("span","commu-avatar");
    if(img&&/^(?:tier-assets\/idol-|idol-icons\/)[a-z0-9_-]+\.(png|jpg|webp)$/.test(img)){
      const picture=$("img");picture.src=img;picture.alt="";picture.loading="lazy";picture.addEventListener("error",()=>el.replaceChildren($("span","",p.name.slice(0,1))));el.append(picture);
    }else el.append($("span","",p?.name.slice(0,1)??"？"));
    return el;
  };
  const personChip=id=>add(tint(link("",M.characterUrl(id),"commu-person-chip"),id),charIcon(id),$("span","",name(id)));
  const speakerChip=(id,label)=>{
    if(!personMap.has(id)&&label){const matches=people.characters.filter(c=>[c.name,...c.aliases].some(n=>M.normalize(n)===M.normalize(label)));if(matches.length===1)id=matches[0].id;}
    return personMap.has(id)?personChip(id):add(tint($("span","commu-person-chip"),id),charIcon(id),$("span","",label||"話者未確認"));
  };
  const categoryMeta={hatsuboshi:["初星","学校生活・メインストーリー"],affection:["親愛度","アイドルとPの物語"],event:["イベント","季節・公演・特別企画"],music:["楽曲","新曲制作や楽曲の背景"],support:["サポート","日常・仲間との交流"],unknown:["分類保留","出典やコミュ種別が未確定"]};
  const jacketKey=t=>M.normalize(t).replace(/[「」『』]/g,"");
  const jackets=new Map([...(window.SETLIST_SOURCE?.songs||[]),...(window.ARCHIVE_SONG_META?.songs||[])]
    .filter(x=>x.image&&/^(song-jackets|tier-assets)\//.test(x.image)).map(x=>[jacketKey(x.title),x.image]));
  function cover(title,cls){
    const src=jackets.get(jacketKey(title));if(!src)return null;
    const img=$("img",cls);img.alt="";img.loading=cls==="tile-art"?"eager":"lazy";
    img.addEventListener("error",()=>{img.parentElement?.classList.remove("with-cover");img.remove();});img.src=src;return img;
  }
  // Presentation-only palette. Existing member colors are reused where present;
  // complementary tones and missing colors are UI choices, not character facts.
  const memberPalette={
    saki:["#ef526a","#ff92b2"],temari:["#159dc9","#6adddb"],kotone:["#dab33b","#fce48d"],
    misuzu:["#8e76cd","#b8b9f6"],hiro:["#43badd","#a0d9f4"],rinami:["#e28ca9","#f4b9d1"],
    lilja:["#a5badb","#d5c8f4"],sumika:["#55bda0","#bcdf9d"],china:["#d2a563","#f4d6a4"],
    ume:["#dd747f","#f4b5a2"],mao:["#a77bc8","#d9b7e9"],sena:["#97b3d4","#d2e2f2"],
    tsubame:["#9569dd","#cec2f1"],kanae:["#91aaba","#c8e2dd"],rinwa:["#dc8ca9","#f2b3c7"],
    yu:["#7296ba","#b6d5eb"],producer:["#8a98ae","#ccd5e1"],shuka:["#88a4c6","#bfcae9"]
  };
  function tint(el,id){
    const own=window.IDOL_ICON_DATA?.[name(id)]?.color;
    const fallback=memberPalette[id]||["#929bad","#ced6e2"];
    const color=id==="temari"?fallback[0]:/^#[a-f0-9]{6}$/i.test(own)?own:fallback[0];
    el.setAttribute("style","--member:"+color+";--member-end:"+fallback[1]);
    return el;
  }
  function nav(current){
    const bar=$("nav","commu-tabs");bar.setAttribute("aria-label","ストーリー研究室");
    const active=["people","relationships","addresses"].includes(current)?"people":"episodes";
    for(const [id,label] of [["episodes","コミュ"],["people","人物"]]){
      const a=link(label,viewUrl(id),"commu-tab");
      if(id===active){a.setAttribute("aria-current","page");a.className+=" active";}bar.append(a);
    }return add($("div","archive-bar"),link("ストーリー研究室",viewUrl("episodes"),"archive-brand"),bar);
  }
  function utilityNav(){
    return add($("div","commu-utility"),link("根拠検索",viewUrl("knowledge")),link("収集・解析状況",viewUrl("collection")));
  }
  function peopleTools(){
    return add($("div","commu-subnav"),link("人物一覧",viewUrl("people")),link("関係性を調べる",viewUrl("relationships")),link("呼称表",viewUrl("addresses")));
  }
  const spoiler=()=>note("ネタバレ・未確認の解析候補を含みます。");
  const stat=(num,label,caption)=>add($("div","commu-stat"),$("span","commu-stat-label",label),$("strong","commu-stat-num",typeof num==="number"?fmt(num):num),$("small","",caption));
  function dashboard(current,title,description){
    app.replaceChildren();
    add(app,nav(current),add($("header","commu-masthead"),add($("div","commu-masthead-inner"),$("h1","",title),description?para(description):null),spoiler()));
  }
  function categoryCards(){
    return add($("div","commu-category-grid"),...catalog.categories.map(c=>{
      const n=inventoryRows().filter(v=>v.category===c.id).length;
      const a=link("",viewUrl("episodes")+"&category="+c.id,"commu-category-card cat-"+c.id);
      return add(a,$("span","commu-category-marker"),$("strong","",c.label),$("span","commu-category-desc",categoryMeta[c.id][1]),
        add($("div","commu-category-count"),$("b","",fmt(n)),$("small","","動画候補"),$("span","","→")));
    }));
  }
  function personCard(p){
    const n=M.profileArticles(library,people,episodes,p.id,profileData).articles.length;
    const a=link("",M.characterUrl(p.id),"commu-person-card");
    return add(tint(a,p.id),charIcon(p.id),add($("div","commu-person-card-text"),$("strong","",p.name),$("small","",n?n+"件のプロフィール情報":"情報収集待ち")),$("span","commu-person-arrow","›"));
  }
  function choice(value,label,set,onChange,withIcon=false){
    const input=$("input");input.type="checkbox";input.value=value;input.checked=set.has(value);
    input.addEventListener("change",()=>{if(input.checked)set.add(value);else set.delete(value);onChange();});
    return add($("label","commu-choice"),input,withIcon?charIcon(value):null,$("span","",label));
  }
  function timelineGuide(){
    const pending=[["Jf60QjzKNMM","第1〜3章"],["CTPvlF7ZhZU","第4章 1〜5話"]];
    return add($("div","commu-panel story-timeline"),
      meta(badge("初星コミュ"),$("strong","","入学 → 夏のHIF → 冬のHIF")),
      add($("div","story-sources"),...pending.filter(([id])=>!library.books.has(id)).map(([id,label])=>
        add($("div","story-source"),link(label,M.videoUrl(id,0),"story-source-link",true),badge("解析待ち","partial")))),
      note("作中の前後関係は明示された場面のみ記録します。"));
  }
  const browseModes=[
    ["idol","アイドルコミュ","親愛度・楽曲","in","VEIL"],["hatsuboshi","初星コミュ","メインストーリー","main","初星体操第一"],
    ["support","サポートコミュ","サポートカード","support","ときめきエモーション"],["event","イベントコミュ","イベント別・サイドストーリー","event","Star-mine"]
  ];
  function browseUrl(mode,owner,kind,person){
    const p=new URLSearchParams({view:"episodes"});
    if(mode)p.set("category",mode);
    if(owner)p.set("owner",owner);
    if(kind)p.set("kind",kind);
    if(person)p.set("person",person);
    return "story-lab.html?"+p.toString();
  }
  function commuBack(videoId,category){
    const v=M.commuBrowseEntries(library,people,inventoryRows(),draftRows()).find(v=>v.videoId===videoId);
    const personal=["affection","music"].includes(category);
    return link("‹ "+(personal&&v?.ownerId?name(v.ownerId)+"の"+categoryName(category):personal?"アイドルコミュ":categoryName(category)),
      personal?browseUrl("idol",v?.ownerId,category):browseUrl(category),"profile-back");
  }
  const inputLabels={ocr:"OCR一次取得済・照合待ち",complete:"完成",recorded:"全話セリフ収録・精度確認待ち",partial:"セリフ収録途中",summary:"要約あり・原文なし",missing:"未解析",unregistered:"動画未登録"};
  function inputBadge(state){return badge(inputLabels[state]||"未登録",["complete","recorded"].includes(state)?"":"partial");}
  function analysisProgress(v){
    const a=v.analysis;if(v.progress?.provisional)return note("OCR一次走査済み・画面照合待ち");
    if(!a||a.percent===null)return note("動画処理率：不明");
    return add($("div","source-analysis-progress"),meta($("span","","AI要約用の動画処理"),$("strong","",a.percent+"%")),
      Object.assign($("progress"),{max:100,value:a.percent}),note(M.time(a.processedSeconds)+" / "+M.time(a.duration)+(a.gapCount?" · 要確認 "+a.gapCount+"区間":"")));
  }
  function slotRow(slot,owner){
    const label=slot.state==="ocr"?"OCR "+slot.progress.available+"/"+slot.progress.total+"話・照合待ち":slot.state==="recorded"?"登録動画の原文収録済":inputLabels[slot.state];
    const a=link("",browseUrl("idol",owner,"affection")+"#affection-step-"+slot.step,"step-status "+slot.state);
    return add(a,$("strong","","STEP "+slot.step),$("small","","第"+slot.first+"〜"+slot.last+"話"),$("span","step-status-label",label),$("small","",slot.items.length?slot.items.length+"本登録":"公開状況は未判定"));
  }
  function stepStrip(records,owner){
    return add($("div","affection-step-strip"),...M.affectionSlots(records,owner).map(s=>slotRow(s,owner)));
  }
  function inputDashboard(records){
    const states=records.map(v=>M.inputState(v));
    const count=(...wanted)=>states.filter(x=>wanted.includes(x)).length;
    const missing=records.filter(v=>["partial","summary","missing"].includes(M.inputState(v)));
    const rank=v=>M.inputState(v)==="partial"?(v.progress.total!==null?0:3):M.inputState(v)==="summary"?1:2;
    missing.sort((a,b)=>rank(a)-rank(b)||(a.ownerId||"").localeCompare(b.ownerId||"")||(a.step||99)-(b.step||99)||String(a.title).localeCompare(String(b.title),"ja"));
    const panel=$("div","commu-panel input-dashboard"),list=$("div","input-task-list"),counter=$("div","commu-result-bar");
    const search=$("input","commu-search");search.type="search";search.placeholder="コミュ名・アイドル名で検索";search.setAttribute("aria-label","次の動画を検索");
    const select=$("select","input-dashboard-select");select.setAttribute("aria-label","コミュの種類");
    add(select,Object.assign($("option","","すべての種類"),{value:""}),...catalog.categories.map(c=>Object.assign($("option","",c.label),{value:c.id})));
    const more=$("button","commu-source-link commu-more","さらに表示");more.type="button";let limit=15;
    const paint=()=>{
      const q=M.normalize(search.value),hits=missing.filter(v=>(!select.value||v.category===select.value)&&(!q||[v.sourceTitle,v.title,v.ownerId?name(v.ownerId):""].some(x=>M.normalize(x).includes(q))));
      counter.textContent=hits.length+"本の候補";
      list.replaceChildren(...hits.slice(0,limit).map(v=>{
        const state=M.inputState(v),p=v.progress;
        const remaining=p.total!==null?p.parts.filter(x=>!x.available).map(x=>x.label).join("・"):"";
        const action=state==="partial"?remaining?"次に必要："+remaining:"収録済み以外の話数を確認（再投入不要）":"次に必要：原文用の動画";
        const item=recordedItem(v.videoId),href=item?M.detailUrl(item.id):draftUrl(v.videoId);
        return add($("article","input-task"),add($("div","input-task-content"),meta(badge(categoryName(v.category)),inputBadge(state),v.step?badge("STEP "+v.step):null),
          $("h3","",v.sourceTitle||v.title),$("strong","input-next",action),episodeProgress(p,v.book?.id,null,true),analysisProgress(v)),
          add($("div","input-task-actions"),/^[A-Za-z0-9_-]{11}$/.test(v.videoId)?link("元動画を開く ↗",M.videoUrl(v.videoId),"commu-source-link",true):null,link("コミュを見る",href,"commu-source-link")));
      }),...(!hits.length?[empty("該当する未収録動画はありません。")]:[]));more.hidden=hits.length<=limit;
    };
    for(const [el,event] of [[search,"input"],[select,"change"]])el.addEventListener(event,()=>{limit=15;paint();});
    more.addEventListener("click",()=>{limit+=15;paint();});
    const stats=add($("div","input-status-grid"),...[
      ["complete","完成",count("complete")],["recorded","全話原文収録",count("recorded")],["ocr","OCR一次取得済",count("ocr")],["partial","原文収録途中",count("partial")],["summary","要約のみ",count("summary")],["missing","未解析",count("missing")]
    ].map(([id,label,n])=>add($("div","input-stat "+id),$("strong","",String(n)),$("span","",label))));
    add(panel,stats,note("登録済み元動画単位。全話原文収録済みは再投入候補から除外します。収録率と動画処理率は別指標です。"),
      $("h3","","次にDriveへ入れる動画候補"),note("サイトの収録状況から算出。Driveに既にあるかどうかはこの一覧では判定しません。"),
      add($("div","input-dashboard-controls"),search,select),counter,list,more);paint();
    const idols=people.characters.filter(p=>!["producer","shuka","yu"].includes(p.id)||records.some(v=>v.ownerId===p.id&&v.category==="affection"));
    const matrix=add($("div","commu-panel affection-matrix"),note("STEP1〜4の共通枠。動画未登録は未実装・未公開と同義ではありません。"),
      ...idols.map(p=>add(tint($("article","affection-matrix-row"),p.id),add(link("",browseUrl("idol",p.id,"affection"),"affection-matrix-person"),charIcon(p.id),$("strong","",p.name)),stepStrip(records,p.id))));
    return [add($("nav","input-dashboard-nav"),link("次の動画候補","#input-progress","profile-external"),link("アイドル別STEP進捗","#affection-progress","profile-external"),link("全動画の状態","#inventory","profile-external")),Object.assign(section("原文収録・解析の進捗",panel),{id:"input-progress"}),Object.assign(section("親愛度コミュのSTEP別進捗",matrix),{id:"affection-progress"})];
  }
  function browseCard(v,slot=null){
    const b=v.book,recorded=recordedItem(v.videoId),href=recorded?M.detailUrl(recorded.id)+(slot?.step&&v.stepCoverage?.includes(slot.step)?"&step="+slot.step:""):b?.manual&&!b.processedSeconds?bookUrl(b):draftUrl(v.videoId);
    const cast=v.cast.filter(id=>personMap.has(id)&&id!=="producer").slice(0,4);
    const art=v.category==="music"?cover(v.title,"record-art"):null;
    return add(link("",href,"commu-card browse-record"+(art?" with-cover":"")),art,add($("div","browse-record-top"),$("span","browse-record-type",categoryName(v.category)),inputBadge(M.inputState(v))),
      $("h3","",slot?.step&&v.stepCoverage?.includes(slot.step)?"親愛度 STEP "+slot.step+"（第"+slot.first+"〜"+slot.last+"話）":v.title),episodeProgress(slot?.step&&v.stepCoverage?.includes(slot.step)?{...v.progress,parts:v.progress.parts.slice(slot.first-1,slot.last),total:slot.last-slot.first+1,available:slot.progress.available,provisional:slot.progress.provisional,percent:Math.floor(slot.progress.available*100/slot.progress.total),turnCount:v.progress.parts.slice(slot.first-1,slot.last).reduce((n,p)=>n+p.turnCount,0)}:v.progress,b?.id,null,true),analysisProgress(v),add($("div","browse-record-bottom"),add($("div","browse-cast"),...cast.map(id=>{const icon=charIcon(id);icon.title=name(id);return icon;})),$("span","browse-arrow","›")));
  }
  function browseMenu(mode){
    return add($("nav",mode?"browse-mode-tabs":"browse-mode-grid"),...browseModes.map(([id,label,desc,style,art])=>{
      const a=link("",browseUrl(id),mode?"browse-mode":"browse-mode browse-tile "+style);
      if(mode===id){a.setAttribute("aria-current","page");a.className+=" active";}
      return mode?add(a,$("span","",label)):add(a,cover(art,"tile-art"),add($("div","tile-copy"),$("strong","",label),$("small","",desc)),$("span","browse-tile-arrow","→"));
    }));
  }
  function renderEpisodes(initialCategory,params=new URLSearchParams()){
    const mode=["affection","music"].includes(initialCategory)?"idol":browseModes.some(x=>x[0]===initialCategory)?initialCategory:null;
    const owner=personMap.has(params.get("owner"))&&params.get("owner")!=="producer"?params.get("owner"):null;
    const kind=["affection","music"].includes(params.get("kind"))?params.get("kind"):initialCategory==="music"?"music":"affection";
    const records=M.commuBrowseEntries(library,people,inventoryRows(),draftRows());
    dashboard("episodes",mode==="idol"?owner?"アイドルコミュ":"アイドルを選ぶ":mode?browseModes.find(x=>x[0]===mode)[1]:"コミュを探す","");
    app.className="commu-shell "+(!mode?"archive-home":mode==="idol"&&!owner?"archive-portraits":"archive-list");
    if(owner)tint(app,owner);
    add(app,browseMenu(mode),link("収録進捗・次の動画候補",viewUrl("collection"),"profile-external"));
    const search=$("input","commu-search browse-search");search.type="search";search.setAttribute("aria-label","コミュ検索");search.placeholder="コミュ名・人物・内容を検索";
    const result=$("div","browse-results"),bar=$("div","commu-result-bar");
    const hasQuery=(v,q)=>!q||[v.title,v.book?.title,...v.cast.map(name),v.ownerId?name(v.ownerId):"",...(v.book?.rows||[]).flatMap(r=>[r.text,r.phrase,r.tone]),...(v.book?.notes||[]).map(n=>n.title)].some(x=>M.normalize(x).includes(q));
    const readyFirst=(a,b)=>Number(b.readable)-Number(a.readable)||String(b.publishedAt||b.book?.publishedDate||"").localeCompare(String(a.publishedAt||a.book?.publishedDate||""));
    let limit=24,person=personMap.has(params.get("person"))?params.get("person"):null;
    const ready=$("input");ready.type="checkbox";ready.checked=false;
    const saved=window.history?.state?.shelf;
    remember=()=>({query:search.value,ready:ready.checked,person,limit});
    if(saved){search.value=saved.query;limit=saved.limit;person=saved.person;ready.checked=saved.ready;}
    const more=$("button","browse-more","さらに表示");more.type="button";
    const controls=add($("div","browse-controls"),search,add($("label","browse-ready"),ready,$("span","","読めるコミュのみ")));
    const searchResults=(base,groupSteps=false)=>{
      const q=M.normalize(search.value);
      const hits=base.filter(v=>(!ready.checked||v.readable)&&(!person||v.cast.includes(person))&&hasQuery(v,q));
      if(groupSteps)hits.sort((a,b)=>(a.prologue?0:a.step||5)-(b.prologue?0:b.step||5)||String(a.title).localeCompare(String(b.title),"ja",{numeric:true}));
      else if(mode==="hatsuboshi")hits.sort((a,b)=>M.chapterOrder({title:a.title,sourceVideoId:a.videoId})-M.chapterOrder({title:b.title,sourceVideoId:b.videoId}));
      else hits.sort(readyFirst);
      bar.textContent=hits.length+"件";
      const subset=hits.slice(0,limit);
      if(groupSteps){
        const groups=groupBy(subset,v=>v.prologue?"エピソード0":v.step?"STEP "+v.step:"話数・STEP未分類");
        const filtered=!!q||ready.checked||!!person;
        const group=(label,items,slot)=>{const canonical=slot&&items.find(v=>v.stepCoverage?.includes(slot.step)&&v.progress.parts.slice(slot.first-1,slot.last).every(p=>p.available));if(canonical)items=[canonical];const el=add($("section","browse-step"),$("h2","",label),slot?note("第"+slot.first+"〜"+slot.last+"話"):null,items.length?add($("div","browse-record-grid"),...items.map(v=>browseCard(v,slot))):empty(slot?.items.length?"表示条件に一致する動画なし":"動画未登録（公開状況は未判定）"));if(slot)el.id="affection-step-"+slot.step;return el;};
        const slots=M.affectionSlots(base,owner);
        result.replaceChildren(...(groups.has("エピソード0")?[group("エピソード0",groups.get("エピソード0"))]:[]),
          ...slots.filter(slot=>!filtered||groups.has("STEP "+slot.step)||subset.some(v=>v.stepCoverage?.includes(slot.step))).map(slot=>group("STEP "+slot.step,[...subset.filter(v=>v.stepCoverage?.includes(slot.step)),...(groups.get("STEP "+slot.step)||[])],slot)),
          ...(groups.get("話数・STEP未分類")?.some(v=>!v.stepCoverage)?[group("話数・STEP未分類",groups.get("話数・STEP未分類").filter(v=>!v.stepCoverage))]:[]),
          ...(!hits.length&&filtered?[empty("該当するコミュはまだ登録されていません。")]:[]));
      }else result.replaceChildren(add($("div","browse-record-grid"),...subset.map(browseCard)),...(!hits.length?[empty("該当するコミュはまだ登録されていません。")]:[]));
      more.hidden=hits.length<=limit;
    };
    let paint;
    if(!mode){
      ready.checked=saved?.ready??true;
      paint=()=>{if(!M.normalize(search.value)){result.replaceChildren();bar.textContent="";more.hidden=true;return;}searchResults(records);};
      add(app,controls,bar,result,more);
    }else if(mode==="idol"&&!owner){
      const idols=people.characters.filter(p=>!["producer","shuka"].includes(p.id)||records.some(v=>v.ownerId===p.id));
      const grid=$("div","browse-idol-grid"),unknown=records.filter(v=>["affection","music"].includes(v.category)&&!v.ownerId);
      // Search in this directory only.
      const paintIdols=()=>{
        const q=M.normalize(search.value);
        const visible=idols.filter(p=>!q||[p.name,...p.aliases].some(x=>M.normalize(x).includes(q))||records.some(v=>v.ownerId===p.id&&hasQuery(v,q)));
        grid.replaceChildren(...visible.map(p=>{
          const mine=records.filter(v=>v.ownerId===p.id),count=mine.filter(v=>v.readable).length;
          const first=mine.some(v=>v.category===kind)?kind:mine[0]?.category||kind;
          const a=tint(link("",browseUrl("idol",p.id,first),"browse-idol-card"),p.id);
          return add(a,charIcon(p.id),$("strong","",p.name),$("small","",count?count+"件の記録":mine.length?"解析待ち":"未登録"),$("span","browse-arrow","›"));
        }),...(!visible.length?[empty("該当する人物はいません。")]:[]));
      };
      search.placeholder="アイドル・コミュ名を検索";search.addEventListener("input",paintIdols);paintIdols();
      add(app,search,grid,
        unknown.length?add($("details","profile-library"),$("summary","","人物未分類のアイドルコミュ"),add($("div","browse-record-grid"),...unknown.map(browseCard))):null);
      return;
    }else if(mode==="idol"){
      const base=records.filter(v=>v.ownerId===owner&&v.category===kind);
      add(app,link("‹ アイドル一覧",browseUrl("idol",null,kind),"profile-back"),
        add($("div","browse-owner"),charIcon(owner),add($("div"),$("h2","",name(owner)),link("人物プロフィール",M.characterUrl(owner),"profile-external"))),
        add($("nav","browse-kind-tabs"),...["affection","music"].map(k=>{
          const a=link(k==="affection"?"親愛度コミュ":"楽曲コミュ",browseUrl("idol",owner,k),"browse-kind");
          if(k===kind){a.className+=" active";a.setAttribute("aria-current","page");}return a;
        })),kind==="affection"?stepStrip(records,owner):null,controls,bar,result,more);
      paint=()=>searchResults(base,kind==="affection");
    }else{
      const base=records.filter(v=>v.category===mode),strip=$("div","browse-people-strip");
      strip.setAttribute("aria-label","関連人物で絞り込む");
      const options=people.characters.filter(p=>p.id!=="producer"&&base.some(v=>v.cast.includes(p.id)));
      const buttons=[];
      for(const p of [null,...options]){
        const b=$("button","browse-filter-person");b.type="button";b.setAttribute("aria-label",p?p.name:"すべての人物");b.setAttribute("aria-pressed",String((p?.id||null)===person));
        add(b,p?charIcon(p.id):$("span","browse-all-icon","ALL"),$("span","",p?p.name:"すべて"));
        b.addEventListener("click",()=>{person=p?.id||null;limit=24;for(const [button,id] of buttons)button.setAttribute("aria-pressed",String(id===person));paint();});
        buttons.push([b,p?.id||null]);strip.append(b);
      }
      add(app,controls,
        options.length?add($("div","browse-filter-block"),strip,note("関連人物は取得済みの登場・言及情報で絞り込みます。")):null,bar,result,more);
      paint=()=>searchResults(base);
    }
    search.addEventListener("input",()=>{limit=24;paint();});ready.addEventListener("change",()=>{limit=24;paint();});more.addEventListener("click",()=>{limit+=24;paint();});paint();
  }
  function renderPeople(){
    dashboard("people","人物一覧","");
    const search=$("input","commu-search");search.type="search";search.placeholder="人物名・愛称を検索";search.setAttribute("aria-label","人物検索");
    search.value=window.history?.state?.shelf?.query||"";remember=()=>({query:search.value});
    const list=$("div","commu-people-grid"),bar=$("div","commu-result-bar");
    const paint=()=>{
      const q=M.normalize(search.value),all=[...people.characters].sort((a,b)=>booksFor(b.id).length-booksFor(a.id).length);
      const visible=all.filter(p=>!q||[p.name,...p.aliases].some(s=>M.normalize(s).includes(q)));
      bar.textContent=visible.length+"人 / 根拠付き情報あり "+confirmedPeople().length+"人";
      list.replaceChildren(...(visible.length?visible.map(personCard):[empty("該当する人物がいません。")]));
    };search.addEventListener("input",paint);paint();
    add(app,add($("div","people-search"),search),list,add($("div","profile-directory-tools"),link("人物同士の関係性を調べる",viewUrl("relationships"),"profile-external"),link("呼称表",viewUrl("addresses"),"profile-external")));
  }
  function profileSourceLinks(f){
    const groups=groupBy(f.refs,r=>r.videoId);
    return add($("div","profile-sources"),...(f.pointSources||[]).map(p=>link("POINT · "+p.title,M.detailUrl(p.episodeId)+"#"+p.anchor,"profile-point-source profile-source")),...Array.from(groups,([video,refs])=>{
      const first=[...refs].sort((a,b)=>a.startSec-b.startSec)[0],book=library.books.get(video),title=book?.title||first.title||"コミュ";
      const recorded=recordedItem(video,first.episodeId)||recordedItem(video);
      const legacy=recorded&&!first.sourceTimeline;
      return [link(title+(citationChapter(refs,video)?" · "+citationChapter(refs,video):"")+(legacy?"":" · "+M.time(first.startSec)),rowUrl(first),"profile-source"),
        legacy&&/^[A-Za-z0-9_-]{11}$/.test(video)?link("元動画 "+M.time(first.startSec)+" ↗",M.videoUrl(video,first.startSec),"commu-link profile-video-source",true):null];
    }).flat(),f.manualSource?$("span","profile-source-label",f.manualSource):null);
  }
  const unitUrl=id=>viewUrl("relationships")+"&unit="+encodeURIComponent(id);
  const unitForPerson=id=>(storyConfig.units||[]).filter(u=>u.members.includes(id));
  function unitLinks(id){const units=id?unitForPerson(id):storyConfig.units||[];return units.length?add($("div","story-unit-links"),...units.map(u=>{const a=link(u.name,unitUrl(u.id),"story-unit-link");a.style.setProperty("--unit-color",u.color);return a;})):null;}
  function storyContextLine(f){
    const contexts=M.articleStoryContexts(f,library,storyConfig);
    if(!contexts.length)return null;
    const periods=[...new Map(contexts.map(c=>[c.id+"|"+c.basis,c])).values()];
    const cast=[...new Set(f.refs.map(r=>r.speakerId).filter(Boolean))].map(name);
    const chapters=[...new Set(contexts.map(c=>citationChapter(c.refs,c.videoId)).filter(Boolean))];
    return add($("div","profile-context-line"),...periods.map(c=>badge(c.label+(c.basis==="user_context"?"（時期の目安）":""),c.basis==="unknown"||c.basis==="user_context"?"partial":"")),
      chapters.length?$("span","",chapters.join(" / ")):null,cast.length?$("span","","根拠の発言者："+cast.join("・")):null);
  }
  function profileArticleCard(f,id){
    const point=f.kind!=="reference",candidate=f.kind!=="point",related=f.relatedIds.filter(x=>personMap.has(x));
    const tags=f.facets.map(x=>add($("span","point-facet"),$("strong","",M.profileSections.find(s=>s.id===x.section)?.label||""),$("span","",x.label===f.title?"":x.label)));
    const sourceLinks=point?f.pointSources.map(p=>{
      const refs=f.refs.filter(r=>r.videoId===p.videoId&&(!p.anchor.startsWith("point-episode-")||p.anchor.startsWith("point-"+r.sourceTimeline+"-"))).sort((a,b)=>a.startSec-b.startSec);
      const part=citationChapter(refs,p.videoId);
      const range=refs.length?" · "+(part?part+" ":"")+M.time(refs[0].startSec)+"–"+M.time(Math.max(...refs.map(r=>r.endSec))):"";
      return link(p.title+range+" · 根拠POINTへ ›",(p.episodeId?M.detailUrl(p.episodeId):draftUrl(p.videoId))+(refs[0]?.sourceTimeline?"&recording="+encodeURIComponent(refs[0].sourceTimeline):"")+"#"+p.anchor,"profile-point-source profile-source");
    }):[profileSourceLinks(f)];
    const sourceTitles=[...new Set(f.refs.map(r=>library.books.get(r.videoId)?.title||r.title).filter(Boolean))];
    const sourceCategories=[...new Set(f.refs.map(r=>library.books.get(r.videoId)?.category).filter(Boolean))];
    const sourceContext=sourceTitles.length?add($("div","profile-source-context"),...sourceCategories.map(c=>$("span","profile-source-kind",categoryName(c))),$("span","profile-source-title",sourceTitles.join(" / "))):null;
    return add(tint($("article","profile-fact profile-article"+(point?" profile-point":" profile-reference")),id),
      add($("div","point-heading"),$("span","point-label","POINT"),$("span","point-basis",candidate?"要約に基づく考察候補":(f.basis==="interpretation"?"考察":f.basis==="observed"?"描写から分かること":"発言から分かること"))),
      $("h3","point-title",f.title),storyContextLine(f),add($("div","point-facets"),...tags),
      add($("div","profile-fact-main"),...f.paragraphs.map(t=>para(t,"point-body"))),notableTermLinks(f.notableTerms),
      sourceContext,add($("div","point-sources profile-article-sources"),$("span","point-source-label","出典"),...sourceLinks),
      related.length?add($("div","profile-related"),...related.map(other=>personChip(other)),f.sections.includes("relationships")&&related.length===1?
          link("関係性を見る",viewUrl("relationships")+"&from="+id+"&to="+related[0],"profile-pair-link"):null):null);
  }
  async function renderPerson(id){
    const p=personMap.get(id),view=M.perspective(library,id),profile=M.profileArticles(library,people,episodes,id,profileData),facts=profile.articles;
    document.title=p.name+"｜ストーリー研究室";
    app.replaceChildren();
    tint(app,id);
    const header=add($("header","profile-hero"),charIcon(id),add($("div","profile-hero-content"),
      $("h1","",p.name),
      p.legacyProfileVerified&&p.legacyId?link("基本のキャラクター情報","idol.html?idol="+encodeURIComponent(p.legacyId),"profile-external"):null,
      M.commuBrowseEntries(library,people,inventoryRows(),draftRows()).some(v=>v.ownerId===id)?link("アイドルコミュ",browseUrl("idol",id,"music"),"profile-external"):null));
    const videos=new Map();
    for(const f of facts)for(const r of f.refs)videos.set(r.videoId,library.books.get(r.videoId)?.title||r.title||"コミュ");
    const sourceFilter=$("select","profile-filter");sourceFilter.setAttribute("aria-label","コミュで絞り込む");
    for(const [value,label] of [["","すべてのコミュ"],...videos]){
      const option=$("option","",label);option.value=value;sourceFilter.append(option);
    }
    sourceFilter.value=window.history?.state?.shelf?.source||"";
    remember=()=>({source:sourceFilter.value});
    const result=$("div","profile-facts"),search=$("input","commu-search profile-search");
    search.type="search";search.placeholder="テーマ・発言・固有の言葉・コミュを検索";search.setAttribute("aria-label","プロフィールを検索");
    search.value=window.history?.state?.shelf?.query||"";
    const state=window.history?.state?.shelf||{};
    let profileMode=state.mode||((location.hash==="#wiki-relations"||location.hash==="#wiki-relationships")?"relationships":"identity");
    let sectionFilter=state.section??(facts.some(f=>f.section==="traits")?"traits":"");
    const modeTabs=$("div","profile-mode-tabs"),sectionTabs=$("div","profile-section-tabs"),count=$("span","profile-count");
    const modes=[["identity","人物像"],["relationships","関係性"],["timeline","時系列"]];
    const buttons=modes.map(([key,label])=>{
      const b=$("button","profile-mode-tab",label);b.type="button";b.addEventListener("click",()=>{profileMode=key;paint();});modeTabs.append(b);return [key,b];
    });
    remember=()=>({source:sourceFilter.value,section:sectionFilter,query:search.value,mode:profileMode});
    const paint=()=>{
      for(const [key,b] of buttons)b.setAttribute("aria-pressed",String(key===profileMode));
      const q=M.normalize(search.value);
      const filtered=facts.filter(f=>(!sourceFilter.value||f.refs.some(r=>r.videoId===sourceFilter.value))&&
        (profileMode==="timeline"||profileMode==="relationships"?profileMode==="timeline"||f.sections.includes("relationships"):f.sections.some(s=>s!=="relationships")&&(!sectionFilter||!!q||f.sections.includes(sectionFilter)))&&
        (!q||[f.title,...f.paragraphs,...(f.notableTerms||[]).map(t=>t.text),...f.facets.map(t=>t.label),...f.relatedIds.map(name),...f.refs.flatMap(r=>[library.books.get(r.videoId)?.title||r.title,r.speakerId===id&&hasPhrase(r)?r.phrase:""])].some(t=>M.normalize(M.publicText(t)).includes(q))));
      count.textContent=filtered.length+"テーマ";
      sectionTabs.replaceChildren();
      if(profileMode==="identity"){
        for(const g of [{id:"",label:"すべて"},...M.profileSections.filter(g=>g.id!=="relationships")].filter(g=>!g.id||facts.some(f=>f.sections.includes(g.id)))){
          const b=$("button","profile-section-tab",g.label);b.type="button";b.setAttribute("aria-pressed",String(sectionFilter===g.id));b.addEventListener("click",()=>{sectionFilter=g.id;paint();});sectionTabs.append(b);
        }
      }
      const buckets=new Map();
      for(const f of filtered){
        let key,label,order=0;
        if(profileMode==="timeline"){
          const ctx=M.articleStoryContexts(f,library,storyConfig)[0];key=ctx?.id||"unknown";label=ctx?.label||"作中時期未確定";order=ctx?.order??99;
        }else if(profileMode==="relationships"){
          key=f.relatedIds[0]||"other";label=key==="other"?"その他の人間関係":name(key);
        }else{key=f.section;label=M.profileSections.find(s=>s.id===key)?.label||"人物像";order=M.profileSections.findIndex(s=>s.id===key);}
        if(!buckets.has(key))buckets.set(key,{key,label,order,items:[]});buckets.get(key).items.push(f);
      }
      const groups=[...buckets.values()].sort((a,b)=>a.order-b.order);
      if(profileMode==="timeline")for(const g of groups)g.items.sort((a,b)=>{
        const x=M.articleStoryContexts(a,library,storyConfig)[0],y=M.articleStoryContexts(b,library,storyConfig)[0];
        return x?.videoId===y?.videoId?(x?.refs[0]?.startSec||0)-(y?.refs[0]?.startSec||0):0;
      });
      result.replaceChildren(...(!q&&!sourceFilter.value&&profileMode!=="timeline"?[characterOverview(id,profileMode==="relationships"?"relationships":sectionFilter)].filter(Boolean):[]),...(profileMode==="relationships"?[unitLinks(id)].filter(Boolean):[]),
        ...(profileMode==="timeline"?[note("親愛度STEPを軸に整理。作中時期の目安と未確定のコミュを明示し、動画投稿日で時系列を決めません。")]:[]),
        ...groups.map(g=>add(Object.assign($("section","profile-group"),{id:"wiki-"+g.key}),$("h2","",g.label),add($("div","profile-group-rows"),...g.items.map(f=>profileArticleCard(f,id))))),
        ...(!filtered.length?[empty("この絞り込みで根拠付きのプロフィール情報はありません。")]:[]));
    };
    sourceFilter.addEventListener("change",paint);search.addEventListener("input",paint);paint();
    const sources=add($("details","profile-library"),$("summary","","関連コミュ・記録"),
      ...view.sources.map(({book,rows})=>add(link("",bookUrl(book),"profile-work"),$("span","",book.title),$("small","",rows.length+"件"),$("span","","›"))));
    // Raw dialogue and older analysis remain available as reference, not profile contents.
    const advanced=add($("details","profile-library"),$("summary","","詳細な発言・考察の記録"),
      link("根拠検索を開く",viewUrl("knowledge")+"&person="+encodeURIComponent(id),"profile-external"),
      link("呼称表を開く",viewUrl("addresses"),"profile-external"));
    if(profile.reference.length)advanced.append(note("POINTに整理済みのコミュの旧プロフィール断片は主表示に重複掲載しません。元の記録は根拠検索から参照できます。"));
    const aliases=new Set([p.name,...p.aliases].map(M.normalize));
    for(const d of draftRows().filter(d=>d.processedSeconds>0&&!library.books.get(d.videoId)?.rows.some(r=>!r.episodeId))){
      const refs=(d.participantRefs||[]).filter(r=>[r.speaker,r.target,r.mentioned].some(t=>aliases.has(M.normalize(t))));
      if(!refs.length)continue;
      add(advanced,add($("div","profile-legacy"),recordedItem(d.videoId)?$("strong","","旧解析メモ（出典の確認用）"):link(d.title,draftUrl(d.videoId)),
        note(refs.length+"件の人物関連観察。人物設定や関係性の事実には集計しません。"),...refs.map(r=>link(M.time(r.startSec),M.videoUrl(d.videoId,r.startSec),"commu-link",true))));
    }
    add(app,nav("people"),link("‹ 人物一覧",viewUrl("people"),"profile-back"),header,
      unitLinks(id),add($("div","profile-controls"),modeTabs,sectionTabs,add($("div","profile-toolbar"),search,sourceFilter,count)),result,sources,advanced);
    // Keep existing deep links useful after collapsing old secondary views.
    const hashMap={traits:"traits",relations:"relationships",stories:"related",values:"traits",family:"basic",preferences:"daily",speech:"traits",claims:"relationships",facts:"traits",interpretation:"traits",works:"related",evidence:"advanced",legacy:"advanced",conversations:"relationships"};
    sources.id="wiki-related";advanced.id="wiki-advanced";
    const hash=location.hash?.slice(6);if(location.hash?.startsWith("#wiki-"))requestAnimationFrame(()=>{
      const target=document.getElementById("wiki-"+(hashMap[hash]||hash));if(target?.tagName==="DETAILS")target.open=true;target?.scrollIntoView();
    });
  }
  async function renderKnowledge(params){
    dashboard("knowledge","根拠検索","コミュを横断して発言・描写・呼称・人物の関わりを調べる。");
    const index=library,rows=library.rows;
    if(!rows.length){add(app,empty("根拠索引はまだ生成されていません。"));return;}
    const search=$("input","commu-search");search.type="search";search.setAttribute("aria-label","発言やテーマを検索");search.placeholder="例：練習、昼寝、信頼、家族";search.value=params.get("q")??"";
    const personSet=new Set(personMap.has(params.get("person"))?[params.get("person")]:[]), topicSet=new Set(index.topics.some(t=>t.id===params.get("topic"))?[params.get("topic")]:[]);
    const wordingSet=new Set(params.get("phrases")==="1"?["quotes"]:[]);
    const categorySet=new Set(params.get("category")?[params.get("category")]:[]);
    const roleSet=new Set(),list=$("div","commu-list"),bar=$("div","commu-result-bar"),notes=$("div","commu-list"),limitStep=30;let limit=limitStep;
    const more=$("button","commu-source-link","さらに表示");more.type="button";
    const roles=[["speaker","発言者"],["target","会話相手"],["mention","言及された人物"]];
    const personIds=r=>[...(!roleSet.size||roleSet.has("speaker")?[r.speakerId]:[]),...(!roleSet.size||roleSet.has("target")?r.targetIds:[]),...(!roleSet.size||roleSet.has("mention")?r.mentionedIds:[])];
    const detail=rowUrl;
    function matches(r){
      const query=M.normalize(search.value);
      if(categorySet.size&&!categorySet.has(r.category))return false;
      if(wordingSet.size&&!nonemptyText(r.originalText))return false;
      if(topicSet.size&&!r.topics.some(t=>topicSet.has(t)))return false;
      if(personSet.size&&!personIds(r).some(id=>personSet.has(id)))return false;
      const searchFields=[r.text,r.title,r.scene,r.phrase,r.tone,r.audioCue,r.audioSummary,phraseKinds[r.phraseKind],r.speakerName,r.targetName,r.mentionedName,r.storyTime,r.location,...r.tags,...r.topics.map(t=>index.topics.find(x=>x.id===t)?.label),...[r.speakerId,...r.targetIds,...r.mentionedIds].flatMap(id=>{const p=personMap.get(id);return p?[p.name,...p.aliases]:[];})];
      return !query||searchFields.some(f=>M.normalize(f).includes(query));
    }
    function card(r){
      return add($("article","commu-evidence"),add($("div","commu-timecol"),link(M.time(r.startSec),M.videoUrl(r.videoId,r.startSec),"commu-timestamp",true),$("small","","〜 "+M.time(r.endSec))),add($("div"),meta(statusBadge(r.verification),voiceBadge(r),ambiguity(r.ambiguity??curatedAmbiguity(r)),r.identityCorrection?badge("人物訂正・要再照合","partial"):null,categoryBadge(r.category),rateBadge(library.books.get(r.videoId))),link(r.title,recordedItem(r.videoId)?draftUrl(r.videoId):detail(r),"commu-link"),r.speechKind==="action"&&!r.speakerId?badge("描写・選択肢"):speakerChip(r.speakerId,r.speakerName),originalLine(r),add($("div","story-people"),r.targetIds.length?$("small","","相手"):null,...r.targetIds.map(personChip),r.mentionedIds.length?$("small","","言及"):null,...r.mentionedIds.map(personChip)),note("作中時点: "+(r.storyTime||"未確認")+" ／ 場所: "+(r.location||"未確認")),tags(r.topics.map(t=>index.topics.find(x=>x.id===t)?.label).filter(Boolean))));
    }
    function paint(){
      const hits=rows.filter(matches),ids=new Set(hits.map(r=>r.id));
      const groups=[...groupBy(hits,r=>r.videoId)].sort((a,b)=>(b[1][0].publishedDate??"").localeCompare(a[1][0].publishedDate??""));
      bar.textContent=fmt(hits.length)+"件 / "+fmt(rows.length)+"件の根拠候補（重なりを含む）";
      list.replaceChildren(...(hits.length?groups.slice(0,limit).map(([id,items])=>{
        const book=library.books.get(id);
        items.sort((a,b)=>a.startSec-b.startSec);
        const focus=M.moments(book,items);
        const example=focus.find(x=>x.row.phraseScope==="sentence")?.row??focus.find(x=>x.part===1)?.row??focus[0]?.row??items[Math.floor(items.length/2)];
        const others=items.filter(r=>r!==example);
        const details=add($("details","story-refs"),$("summary","","このコミュの残り "+others.length+"件を時刻順に見る"));
        details.addEventListener("toggle",()=>{if(details.open&&details.children.length===1)add(details,...others.map(card));});
        return add($("div","story-group"),card(example),others.length?details:null);
      }):[empty("この条件の根拠はまだ収録されていません。該当する描写が存在しないという意味ではありません。")]));
      more.hidden=groups.length<=limit;
      const valid=library.notes.filter(n=>(!personSet.size||n.characterIds.some(id=>personSet.has(id)))&&(!topicSet.size||topicSet.has(n.topic))&&n.refs.some(ref=>ids.has(ref.id)));
      notes.replaceChildren(...(valid.length?valid.map(insight):[empty("この条件のAI整理はまだありません。下の根拠を確認できます。")]));
    }
    const change=()=>{limit=limitStep;paint();};search.addEventListener("input",change);more.addEventListener("click",()=>{limit+=limitStep;paint();});
    const filters=add($("div","commu-panel commu-filters"),search,add($("fieldset"),$("legend","","コミュの種類"),add($("div","commu-filter-row"),...catalog.categories.map(c=>choice(c.id,c.label,categorySet,change)))),choice("quotes","画面のセリフあり",wordingSet,change),add($("fieldset"),$("legend","","テーマ"),add($("div","commu-filter-row"),...index.topics.map(t=>choice(t.id,t.label,topicSet,change)))),add($("fieldset"),$("legend","","人物"),add($("div","commu-filter-row"),...people.characters.map(p=>choice(p.id,p.name,personSet,change,true)))),add($("fieldset"),$("legend","","人物の立場（人物を選択した場合）"),add($("div","commu-filter-row"),...roles.map(([id,label])=>choice(id,label,roleSet,change)))));
    paint();add(app,filters,add($("details","story-refs commu-panel"),$("summary","","関連する考察を見る"),notes),section("発言・描写",bar,list,more));
  }
  const pairOptions=()=>people.characters;
  function selectField(label,options,value){
    const el=$("select","story-select");el.setAttribute("aria-label",label);
    for(const [id,text] of options){const o=$("option","",text);o.value=id;el.append(o);}
    el.value=value;return {el,node:add($("label","story-select-label"),$("span","",label),el)};
  }
  function pairRows(rows,title){
    if(!rows.length)return null;
    const groups=[...groupBy(rows,r=>r.videoId)].map(([id,items])=>{
      const r=items.find(x=>library.books.get(id)?.keyIds.has(x.id))||items[0];
      return add($("div","story-dialogue"),meta(categoryBadge(r.category),link(library.books.get(id)?.title||r.title,rowUrl(r))),r.scene?note(r.scene):null,originalLine(r),link(M.time(r.startSec),M.videoUrl(id,r.startSec),"commu-timestamp",true));
    });
    return add($("details","story-refs"),$("summary","",title+" · "+groups.length+"本"),...groups);
  }
  function unitDirectory(selected,view="relationships"){
    return add($("div","story-unit-grid"),...(storyConfig.units||[]).map(unit=>{
      const href=viewUrl(view)+"&unit="+encodeURIComponent(unit.id);
      const card=link("",href,"story-unit-card"+(selected===unit.id?" selected":""));card.style.setProperty("--unit-color",unit.color);
      if(selected===unit.id)card.setAttribute("aria-current","page");
      return add(card,$("strong","",unit.name),add($("div","story-unit-members"),...unit.members.map(id=>add($("span"),charIcon(id),$("small","",name(id))))));
    }));
  }
  function resolveStorySources(sources){
    return (sources||[]).flatMap(s=>{
      const ep=episodeMap.get(s.episodeId),item=catalogMap.get(s.episodeId);
      if(!ep||!item)return [];
      const point=M.recordingPoints(ep,item,people,s.recordingId).find(p=>p.id===s.pointId);
      return point?[{s,ep,item,p:point}]:[];
    });
  }
  function storySourceLinks(sources){return add($("div","story-event-sources"),...sources.map(({s,ep,item,p})=>link(item.title+" · "+(M.chapterCitation(item.category,[s.recordingId])||"")+" · "+p.title,M.detailUrl(ep.id)+"&recording="+encodeURIComponent(s.recordingId)+"#"+p.anchor,"profile-source")));}
  function characterOverview(id,sectionFilter){
    const topics=(storyConfig.characterTopics?.[id]||[]).filter(t=>!sectionFilter||t.section===sectionFilter);
    const cards=topics.flatMap(t=>{const refs=resolveStorySources(t.sources);return refs.length===t.sources.length?[add($("article","story-unit-event story-character-topic"),badge("コミュ横断考察"),$("h3","",t.title),para(t.body),storySourceLinks(refs))]:[];});
    return cards.length?add($("section","profile-topic-overview"),$("h2","","コミュを通して分かる人物像"),...cards):null;
  }
  function unitMilestones(unit){
    const events=storyConfig.unitTimelines?.[unit.id]||[];
    if(!events.length)return null;
    const nodes=events.flatMap(event=>{
      const sources=event.sources.flatMap(s=>{
        const ep=episodeMap.get(s.episodeId),item=catalogMap.get(s.episodeId);
        if(!ep||!item)return [];
        const p=M.recordingPoints(ep,item,people,s.recordingId).find(p=>p.id===s.pointId);
        return p?[{s,ep,item,p}]:[];
      });
      // An authored cross-episode synthesis is only displayed while all cited
      // POINTs are still valid and directly attached to source dialogue.
      if(sources.length!==event.sources.length)return [];
      return [add($("article","story-unit-event"),$("span","story-period",event.period),$("h3","",event.title),para(event.body),
        add($("div","story-event-sources"),...sources.map(({s,ep,item,p})=>link((M.chapterCitation(item.category,[s.recordingId])||item.title)+" · "+p.title,M.detailUrl(ep.id)+"&recording="+encodeURIComponent(s.recordingId)+"#"+p.anchor,"profile-source"))))];
    });
    return nodes.length?section("関係性の変遷",note("既存の親愛度コミュを根拠にした整理。回想は語られた話数と実際の時期を区別しています。"),add($("div","story-unit-timeline"),...nodes)):null;
  }
  function relationshipArticles(from,to){
    return M.profileArticles(library,people,episodes,from,profileData).articles.filter(f=>f.sections.includes("relationships")&&f.relatedIds.includes(to));
  }
  function relationshipCards(from,to){
    const articles=relationshipArticles(from,to);
    const sorted=[...articles].sort((a,b)=>(M.articleStoryContexts(a,library,storyConfig)[0]?.order??99)-(M.articleStoryContexts(b,library,storyConfig)[0]?.order??99));
    const first=sorted.slice(0,5),rest=sorted.slice(5);
    if(!sorted.length)return empty("この方向の根拠付きPOINTはまだありません。");
    return add($("div","story-relation-cards"),...first.map(f=>profileArticleCard(f,from)),rest.length?add($("details","profile-library"),$("summary","","残りのPOINT "+rest.length+"件"),...rest.map(f=>profileArticleCard(f,from))):null);
  }
  function renderRelationships(params){
    dashboard("relationships","人物の関係性","");
    add(app,peopleTools());
    const units=storyConfig.units||[],unit=units.find(u=>u.id===params.get("unit"))||units[0];
    const options=pairOptions().map(p=>[p.id,p.name]),valid=id=>options.some(x=>x[0]===id);
    const hasPair=valid(params.get("from"))&&valid(params.get("to"));
    add(app,section("ユニットから見る",unitDirectory(unit?.id)));
    if(unit&&!hasPair){
      const header=add($("div","story-unit-hero"),$("h2","",unit.name),add($("div","story-unit-people"),...unit.members.map(personChip)));
      header.style.setProperty("--unit-color",unit.color);
      add(app,header,unitMilestones(unit));
      const pairs=[];
      for(let i=0;i<unit.members.length;i++)for(let j=i+1;j<unit.members.length;j++){
        const [x,y]=[unit.members[i],unit.members[j]];
        pairs.push(add(link("",unitUrl(unit.id)+"&from="+x+"&to="+y,"story-unit-pair"),add($("span","commu-person-chip"),charIcon(x),name(x)?$("span","",name(x)):null),$("span","","↔"),add($("span","commu-person-chip"),charIcon(y),$("span","",name(y))),$("span","","関係性を見る ›")));
      }
      add(app,section("メンバー同士の関係",add($("div","story-unit-pairs"),...pairs)),link(unit.name+"の呼称を見る",viewUrl("addresses")+"&unit="+unit.id,"commu-source-link"));
    }
    const a=selectField("人物 A",options,hasPair?params.get("from"):unit?.members[0]||"saki"),b=selectField("人物 B",options,hasPair?params.get("to"):unit?.members[1]||"misuzu");
    const body=$("div","story-pair-body");
    function paint(){
      const x=a.el.value,y=b.el.value;if(x===y){body.replaceChildren(empty("異なる二人を選択してください。"));return;}
      const directions=[[x,y],[y,x]].map(([from,to])=>add($("section","story-direction-section"),add($("div","story-direction-head"),personChip(from),$("span","","→"),personChip(to)),relationshipCards(from,to)));
      const result=M.pairPerspective(library,x,y);
      const details=add($("details","profile-library"),$("summary","","会話の根拠・既存の整理を参照"),
        ...result.sources.map(({book,scenes,rows})=>add($("article","wiki-timeline-event"),add($("h3"),link(book.title,bookUrl(book))),...scenes.map(conversationAnalysis),rows.length?dialogueTimeline(rows):null)),
        ...result.manual.map(conversationAnalysis),!result.sources.length&&!result.manual.length?note("原文の会話記録は未整理です。"):null);
      body.replaceChildren(...directions,details);
    }
    [a,b].forEach(x=>x.el.addEventListener("change",paint));
    if(hasPair){add(app,section("二人の関係性",add($("div","commu-panel story-select-row"),a.node,b.node),body));paint();}
    else{const selector=add($("details","profile-library"),$("summary","","任意の二人を比較する"),add($("div","commu-panel story-select-row"),a.node,b.node),body);selector.addEventListener("toggle",()=>{if(selector.open&&!body.children.length)paint();});add(app,selector);}
  }
  function renderAddresses(params){
    dashboard("addresses","呼称表","");
    add(app,peopleTools());
    const units=storyConfig.units||[],selected=params.get("unit")==="all"?null:units.find(u=>u.id===params.get("unit"))||units[0],members=selected?.members||people.characters.map(p=>p.id);
    add(app,section("ユニットから見る",unitDirectory(selected?.id,"addresses"),link("全人物の呼称",viewUrl("addresses")+"&unit=all","commu-source-link")));
    const rows=M.addressEntries(library,people,"all",storyConfig);
    const options=[["","全員"],...members.map(id=>[id,name(id)])],f=selectField("呼ぶ人",options,""),body=$("div","story-address-body");
    const paint=()=>{
      const froms=f.el.value?[f.el.value]:members;
      body.replaceChildren(...froms.map(from=>{
        const found=rows.filter(r=>r.from===from&&(!selected||members.includes(r.to)||r.to==="producer"));
        const tos=[...groupBy(found,r=>r.to)];
        return add($("section","story-address-person"),$("h3","",name(from)),tos.length?add($("div","story-address-cards"),...tos.map(([to,forms])=>add($("article","story-address-card"),personChip(to),...forms.map(r=>{
          const samples=r.evidence||r.refs.map(row=>({row,basis:r.basis}));
          const sources=add($("details","story-refs"),$("summary","",samples.length+"件の根拠"),...samples.slice(0,8).map(({row,basis})=>add($("div","story-address-source"),badge(basis==="screen"?"画面呼称候補":"要約由来","partial"),link((citationChapter([row],row.videoId)||library.books.get(row.videoId)?.title||row.title)+" · "+M.time(row.startSec),rowUrl(row),"profile-source"))),samples.length>8?note("代表8件を表示"):null);
          return add($("div","story-address-form"),$("strong","",r.form),sources);
        })))):note("呼称未確認"));
      }));
    };
    f.el.addEventListener("change",paint);add(app,note("画面で呼びかけと判別できる語と、要約に残る呼称を区別します。未確認は「呼ばない」という意味ではありません。"),f.node,body);paint();
  }
  function renderCollection(){
    dashboard("collection","収集・解析状況","動画の収集、映像解析、再確認の進捗を管理する。");
    const progressRecords=M.commuBrowseEntries(library,people,inventoryRows(),draftRows()),finished=progressRecords.filter(v=>v.progress.complete).length,started=progressRecords.filter(v=>v.progress.sealed>0).length;
    const rows=inventoryRows(),drafts=draftRows(),seconds=drafts.reduce((n,d)=>n+(d.processedSeconds??0),0);
    const diagnosticLabel=v=>({passed:"成功",failed:"失敗",started:"実行中",response_unverified:"応答のみ確認",response_accepted:"入力応答あり"}[v]??"未実行");
    add(app,...inputDashboard(progressRecords),section("コミュ完成進捗",add($("div","commu-panel"),
      add($("div","episode-progress"),meta($("strong","","完成 "+finished+" / "+progressRecords.length+"コミュ"),$("span","",(progressRecords.length?Math.floor(finished*100/progressRecords.length):0)+"%")),
        Object.assign($("progress"),{max:Math.max(1,progressRecords.length),value:finished}),
        note("原文 "+progressRecords.reduce((n,v)=>n+v.progress.turnCount,0)+"件 ・ POINT "+progressRecords.reduce((n,v)=>n+v.progress.pointCount,0)+"件")),
      note("完成 "+finished+" / "+progressRecords.length+"コミュ ・ 原文収録あり "+started+"コミュ。全話数・原文照合が未確定のものは完成に含めません。"))),add($("div","commu-stats"),stat(rows.length,"コミュ候補","本編のみ"),stat(drafts.length,"解析試行","失敗を含む"),stat(drafts.filter(d=>d.processedSeconds>0).length,"解析済み動画","部分解析を含む"),stat(M.time(seconds),"処理時間の合計","未確認箇所を含む")),
      section("実行状況",add($("div","commu-panel commu-run-status"),
        meta(badge(inventory?.scan?.status==="complete"?"動画一覧を取得":"取得状態未確認"),badge(runReport?.analysisStatus==="stopped_on_error"?"映像解析：再試行待ち":"映像解析：実行状況",runReport?.analysisStatus==="stopped_on_error"?"partial":"")),
        para("最終収集・解析実行 "+jst(runReport?.finishedAt)+" JST"),
        note("毎時20分に実行予定 ／ 無料枠内で順次解析"),
        runReport?.attempted>0?note("今回の更新 "+(runReport.updatedVideos??0)+"本 ／ "+runReport.saved+"区間 ／ セリフ "+(runReport.wordingSamples??0)+"件"):null,
        runReport?.analysisStatus==="resume_next_run"?note("実行時間の区切りで保存しました。次の実行で続きを処理します。"):null,
        runReport?.analysisStatus==="local_budget_reached"?note("本日の処理枠に到達しました。次の枠で再開します。"):null,
        runReport?.analysisStatus==="provider_daily_limit"?note("本日のAPI上限に到達。翌枠で再開します。"):null,
        diagnostic?note("接続診断: 文字入力 "+diagnosticLabel(diagnostic.textStatus)+" ／ 動画入力 "+diagnosticLabel(diagnostic.videoStatus)+"（"+jst(diagnostic.finishedAt)+" JST）"):null,
        diagnostic?.videoError?note("動画エラー: "+diagnostic.videoError):null,
        mediaDiagnostic?note("軽量モデル診断: テスト映像 "+diagnosticLabel(mediaDiagnostic.inlineStatus)+" ／ YouTube URL "+diagnosticLabel(mediaDiagnostic.urlStatus)+"（"+jst(mediaDiagnostic.finishedAt)+" JST）"):null,
        mediaDiagnostic?.inlineError?note("テスト映像エラー: "+mediaDiagnostic.inlineError):null,
        mediaDiagnostic?.urlError?note("YouTube URLエラー: "+mediaDiagnostic.urlError):null,
        runReport?.analysisStatus==="stopped_on_error"?warning("動画入力が失敗しました。取得済みのメタデータと根拠は保存されており、未確認区間は次回再試行します。"):null,
        ...(runReport?.errors??[]).map(e=>add($("div","commu-gap"),link("解析エラーの記録："+M.time(e.startSec),draftUrl(e.videoId)),note(e.reason))))),
      section("種類別の収集状況",categoryCards()),
      section("収集元",add($("div","commu-panel"),link(catalog.sources[0].name,catalog.sources[0].url,"commu-source-link",true),note("表示・解析は分類済みコミュ本編のみ。切り抜き・未分類は対象外。"))),
      renderQueue());
  }
  function renderQueue(initialCategory=null){
    const area=$("div","commu-panel commu-queue");
    if(!inventory){add(area,note("動画一覧の取得結果がありません。"));return section("動画候補",area);}
    const rows=inventoryRows(),draftMap=new Map(draftRows().map(d=>[d.videoId,d])),curated=new Map(catalog.episodes.map(e=>[e.sourceVideoId,e])),progressMap=new Map(M.commuBrowseEntries(library,people,rows,draftRows()).map(v=>[v.videoId,v]));
    add(area,note("コミュ候補 "+fmt(rows.length)+"本（切り抜き・未分類は対象外）"));
    const search=$("input","commu-search");search.type="search";search.placeholder="動画名・タイトルで検索";search.setAttribute("aria-label","収集動画名で検索");
    const list=$("div","commu-list"),count=$("div","commu-result-bar");let limit=20;
    const cats=new Set(initialCategory?[initialCategory]:[]), states=new Set();
    const more=$("button","commu-source-link commu-more","さらに表示");more.type="button";
    const choices=(title,opts,set)=>add($("fieldset"),$("legend","",title),add($("div","commu-filter-row"),...opts.map(([id,label])=>choice(id,label,set,()=>{limit=20;paint();}))));
    const categoryFilter=choices("動画の分類",catalog.categories.map(c=>[c.id,c.label+" "+fmt(rows.filter(v=>v.category===c.id).length)]),cats);
    const statusFilter=choices("解析状態",[["not_started","未試行"],["attempted","解析試行あり"],["processed","一部以上解析済み"],["needs_recheck","要再確認"],["recorded","全話セリフ収録"],["partial","原文収録途中"],["summary","要約のみ"],["missing","未解析"]],states);
    const paint=()=>{const q=M.normalize(search.value);const matches=rows.filter(v=>{
      if(q&&!M.normalize(v.title).includes(q))return false;
      if(cats.size&&!cats.has(v.category))return false;
      const d=draftMap.get(v.videoId),vs=[d?"attempted":"not_started"];
      if(d?.processedSeconds>0)vs.push("processed");
      if(d?.gapCount>0)vs.push("needs_recheck");
      if(progressMap.has(v.videoId))vs.push(M.inputState(progressMap.get(v.videoId)));
      return !states.size||vs.some(s=>states.has(s));
    });
    count.textContent=fmt(matches.length)+"本 / "+fmt(rows.length)+"本";
    list.replaceChildren(...(matches.length?matches.slice(0,limit).map(v=>{
      const d=draftMap.get(v.videoId),saved=curated.get(v.videoId),status=saved?"部分整理あり":!d?"未試行":d.processedSeconds>0?"AI解析候補":"解析未成功";
      const titleLink=link(v.title,saved?M.detailUrl(saved.id):draftUrl(v.videoId),"commu-queue-title");
      return add($("article","commu-queue-item"),add($("div","commu-queue-body"),meta(badge(categoryName(v.category)),inputBadge(M.inputState(progressMap.get(v.videoId))),$("span","",M.time(v.durationSeconds))),add($("h3",""),titleLink),episodeProgress(library.books.get(v.videoId)?.partProgress||M.partProgress(v,null),null,null,true),analysisProgress(progressMap.get(v.videoId)),
        note((v.publishedAt?.slice(0,10)??"公開日不明")+(d?" ／ 処理合計 "+M.time(d.processedSeconds??0)+" ／ 要確認 "+d.gapCount+"区間":""))),
        add($("div","commu-queue-actions"),link("原動画 ↗",M.videoUrl(v.videoId),"commu-source-link",true),link(saved?"コミュを読む":"記録を見る",saved?M.detailUrl(saved.id):draftUrl(v.videoId),"commu-source-link")));}):[empty("該当する動画候補がありません。")]));
    more.hidden=matches.length<=limit;};search.addEventListener("input",()=>{limit=20;paint();});more.addEventListener("click",()=>{limit+=20;paint();});paint();
    add(area,search,add($("div","commu-filters"),categoryFilter,statusFilter),count,list,more);const s=section("動画候補",area);s.id="inventory";return s;
  }
  function observations(draft){
    return Object.values(draft?.windows??{}).sort((a,b)=>a.startSec-b.startSec).flatMap(w=>
      (w.evidence??[]).map((e,i)=>({w,i,e:{...M.correctObservation(e,draft.videoId,identityRules),wordingBasis:M.voiceBasis(e,w)}})).filter(({e})=>!e.reviewHold));
  }
  function coveragePanel(d,id,rows){
    const ranges=M.coverageRanges(d),missing=ranges.filter(r=>r.kind!=="processed");
    const labels={pending:"未処理",failed:"取得失敗",processed:"処理済み"};
    const bar=$("div","commu-track");
    bar.setAttribute("aria-hidden","true");
    for(const r of ranges){
      const segment=$("span","commu-segment "+r.kind);
      segment.setAttribute("style","flex-grow:"+Number(r.end-r.start));
      segment.title=labels[r.kind]+" "+M.time(r.start)+"〜"+M.time(r.end);
      bar.append(segment);
    }
    const counts=rows.reduce((m,{e})=>{const key=e.wordingBasis;m[key]=(m[key]??0)+1;return m;},{});
    const sum=d.processedSeconds??0;
    return add($("div","commu-panel commu-coverage-summary"),
      meta(rateBadge(d),$("strong","",!missing.length&&sum>=d.durationSeconds?"全区間を処理":"部分解析"),$("span","","処理合計 "+M.time(sum)+" / "+M.time(d.durationSeconds)),badge("要再確認 "+(d.gaps??[]).length+"区間","partial")),
      bar,
      add($("details","commu-speech-detail"),$("summary","","解析の内訳"),
      ...missing.map(r=>meta(badge(labels[r.kind],"partial"),link(M.time(r.start)+" 〜 "+M.time(r.end)+" ↗",M.videoUrl(id,r.start),"commu-link",true))),
      meta(...["screen_audio_agree","screen_only","audio_only","conflict","unclear"].filter(k=>counts[k]).map(k=>add($("span","commu-signal"),voiceBadge({wordingBasis:k}),$("strong","",counts[k]+"件")))),
      note("処理済み区間にも要再確認箇所があります。")));
  }
  function captionLinks(id,rows){
    const ep=episodes.find(e=>e.source.videoId===id);
    if(!ep)return null;
    const captions=ep.evidence.filter(e=>e.sourceSignals?.wording==="caption_only"&&e.verification!=="disputed");
    if(!captions.length)return null;
    return add($("details","commu-panel commu-caption-links"),$("summary","","字幕の要旨と見比べる · "+captions.length+"件"),
      note("同じ時間帯の記録です。発言や話者の一致は未確認です。"),
      ...captions.map(c=>{
        const match=rows.find(({e})=>e.startSec<c.endSec&&e.endSec>c.startSec);
        return add($("div","commu-gap"),meta(evidenceLink(ep.id,c),match?link("同じ時間の観察へ","#line-"+match.e.startSec):badge("観察なし","partial")),note("原文未収録"));
      }));
  }
  async function renderDraft(id){
    app.replaceChildren();
    if(!/^[A-Za-z0-9_-]{11}$/.test(id)){add(app,hero("解析記録が見つかりません","URLを確認してください。"),link("一覧","story-lab.html"));return;}
    const d=await optionalJSON("commu/drafts/"+id+".json");
    const v=inventoryRows().find(v=>v.videoId===id);
    if(!d){
      dashboard("episodes",v?.title??"自動解析記録","動画メタデータ");
      add(app,commuBack(id,v?.category),add($("div","commu-panel"),meta(badge(categoryName(v?.category)),badge("未解析","partial")),episodeProgress(M.partProgress(v,null),null,null,true),para("この動画の発言・描写・関係性はまだ解析されていません。"),v?note("公開 "+(v.publishedAt?.slice(0,10)??"不明")+" ／ "+M.time(v.durationSeconds)):null,link("原動画を見る ↗",M.videoUrl(id),"commu-source-link",true)),section("セリフ",empty("画面のセリフ原文は未収録です。")));return;
    }
    document.title=(d.title||v?.title||"コミュ")+"｜ストーリー研究室";
    const book=library.books.get(id);
    renderReader({title:book?.title||d.title||v?.title||"コミュ",videoId:id,category:d.category??v?.category,
      rows:[],notes:readerAnnotations(book,null),partMetadata:{...v,...d,sourceParts:d.sourceParts||v?.sourceParts},
      partPanel:episodeProgress(book?.partProgress||M.partProgress(v,null),null,null,true),cast:book?.cast||[],duration:d.durationSeconds});
  }
  async function loadCore(){
    // Deployment can briefly expose different generations. Retry the whole
    // validated snapshot once, never remove or silently skip any dialogue.
    for(let attempt=0;attempt<2;attempt++){
      if(attempt)episodeLoadRevision=Date.now().toString(36)+"-retry";
      [catalog,people]=await Promise.all([fetchJSON("commu/catalog.json"),fetchJSON("commu/characters.json")]);
      episodes=await Promise.all(catalog.episodes.map(e=>{
        if(!/^[a-z0-9][a-z0-9_-]*$/.test(e.id)||e.file!=="episodes/"+e.id+".json")throw Error("Invalid episode path");
        return fetchJSON("commu/"+e.file);
      }));
      const errors=M.validate(catalog,people,episodes);
      if(!errors.length)return;
      if(attempt)throw Error("データ検証失敗: "+errors.join(" / "));
    }
  }
  async function main(){
    await Promise.all([loadCore(),Promise.all([optionalJSON("commu/inventory.json"),optionalJSON("commu/run-latest.json"),optionalJSON("commu/diagnostic.json"),optionalJSON("commu/media-diagnostic.json")]).then(values=>{[inventory,runReport,diagnostic,mediaDiagnostic]=values;})]);
    personMap=M.byId(people.characters);episodeMap=M.byId(episodes);catalogMap=M.byId(catalog.episodes);

    const [index,analysis,corrections,releases,profiles,context]=await Promise.all([optionalJSON("commu/knowledge-index.json"),optionalJSON("commu/knowledge-notes.json"),optionalJSON("commu/identity-corrections.json"),optionalJSON("commu/release-dates.json"),optionalJSON("commu/profile-facts.json"),optionalJSON("commu/story-context.json")]);
    if(context?.schemaVersion===1)storyConfig=context;
    profileData={entries:[...(profiles?.entries||[]),...(analysis?.profileEntries||[]).filter(e=>e.basis!=="user_reported")],insights:[...(profiles?.insights||[]),...(analysis?.profileInsights||[])]};
    identityRules=[...(corrections?.rules||[]),...(corrections?.holds||[]).map(r=>({...r,hold:true}))];
    library=M.organize(catalog,people,index,analysis,draftRows(),new Set(inventoryRows().map(v=>v.videoId)),identityRules,releases?.videos||{},episodes);
    await route();
    installNavigation();
  }
  let remember=null;
  async function route(){
    const p=new URLSearchParams(location.search),id=p.get("commu"),character=p.get("character")==="shika"?"shuka":p.get("character");
    app.className="commu-shell";app.removeAttribute?.("style");remember=null;
    document.title="ストーリー研究室｜初星学園プロデューサー手帳";
    const recorded=id!==null?recordedItem(null,id):p.has("draft")?recordedItem(p.get("draft")):null;
    if(recorded){
      // Normalize legacy bookmarks without adding another history entry.
      // Never carry an obsolete YouTube evidence anchor onto the recording timeline.
      const oldHash=location.hash||"",obsolete=/^#(?:line-|evidence-)/.test(oldHash);
      if(p.has("draft")||p.has("mode")||obsolete){
        p.delete("draft");p.delete("mode");p.set("commu",recorded.id);
        if(window.history)try{history.replaceState(history.state,"",location.pathname+"?"+p.toString()+(obsolete?"":oldHash));}catch{}
      }
      await renderDetail(recorded,episodeMap.get(recorded.id));add(app,utilityNav());return;
    }
    if(p.has("draft")){
      await renderDraft(p.get("draft"));
      add(app,utilityNav());
      if(/^#line-\d+$/.test(location.hash))requestAnimationFrame(()=>document.getElementById(location.hash.slice(1))?.scrollIntoView());
      return;
    }
    if(id!==null){
      if(!catalogMap.has(id)){app.replaceChildren(hero("コミュが見つかりません","URLを確認してください。"),link("コミュ一覧へ","story-lab.html"));return;}
      await renderDetail(catalogMap.get(id),episodeMap.get(id));
    }else if(character!==null&&!personMap.has(character)){
      app.replaceChildren(hero("人物が見つかりません","未登録またはURLが異なる可能性があります。"),link("コミュ一覧へ","story-lab.html"));
    }else if(character!==null){await renderPerson(character);}
    else{
      const v=p.get("view");
      if(v==="episodes"&&location.hash==="#inventory")renderCollection();
      else if(v==="episodes")renderEpisodes(p.get("category"),p);
      else if(v==="people")renderPeople();
      else if(v==="relationships")renderRelationships(p);
      else if(v==="addresses")renderAddresses(p);
      else if(v==="knowledge")await renderKnowledge(p);
      else if(v==="collection")renderCollection();
      else renderEpisodes(p.get("category"),p);
      if(location.hash)requestAnimationFrame(()=>{const target=document.getElementById(location.hash.slice(1));const details=target?.closest?.("details");if(details)details.open=true;target?.scrollIntoView();});
    }
    add(app,utilityNav());
  }
  function installNavigation(){
    if(!window.history)return;
    const save=()=>history.replaceState({...history.state,shelf:remember?.(),y:scrollY,x:app.querySelector(".browse-people-strip")?.scrollLeft||0},"");
    let pending=false;
    async function show(restoring){
      if(pending){location.reload();return;}
      pending=true;
      const update=async()=>{
        await route();current=location.search;
        const strip=app.querySelector(".browse-people-strip");if(strip)strip.scrollLeft=history.state?.x||0;
        if(!location.hash)scrollTo({top:restoring?history.state?.y||0:0,behavior:"instant"});
        if(!restoring){const h=app.querySelector("h1");if(h){h.tabIndex=-1;h.focus({preventScroll:true});}}
      };
      try{
        if(document.startViewTransition&&!matchMedia("(prefers-reduced-motion: reduce)").matches)
          await document.startViewTransition(update).updateCallbackDone;
        else await update();
      }catch{location.reload();}finally{pending=false;}
    }
    history.scrollRestoration="manual";
    let current=location.search;
    app.addEventListener("click",e=>{
      const a=e.target.closest("a[href]");if(!a||a.target||e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
      const url=new URL(a.href);if(url.origin!==location.origin||url.pathname!==location.pathname||url.search===location.search)return;
      e.preventDefault();if(pending)return;
      save();
      if(a.classList.contains("profile-back")&&history.state?.previous===url.search){history.back();return;}
      history.pushState({previous:location.search},"",url);current=url.search;show(false);
    });
    window.addEventListener("popstate",()=>{if(current!==location.search){current=location.search;show(true);}});
  }
  main().catch(error=>{app.replaceChildren(hero("ストーリー研究室","データを読み込めませんでした。"),para(error.message,"commu-error"),link("一覧を再読み込み","story-lab.html"));});
})();


