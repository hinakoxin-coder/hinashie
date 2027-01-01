(() => {
  "use strict";
  const app=document.getElementById("commu-app"), M=window.CommuModel;
  const $=(tag,className,text)=>{const el=document.createElement(tag);if(className)el.className=className;if(text!==undefined)el.textContent=text;return el;};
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
  const fetchJSON=async path=>{const r=await fetch(path+"?v=40",{cache:"no-cache"});if(!r.ok)throw Error("HTTP "+r.status+" – "+path);return r.json();};
  const para=(text,cls="")=>$("p",cls,text);
  const tags=items=>add($("div","commu-tags"),...items.map(t=>$("span","commu-tag",t)));
  const note=text=>para(text,"commu-note");
  const section=(title,...body)=>add($("section","commu-section"),$("h2","",title),...body);
  const hero=(title,desc)=>add($("header","commu-hero"),$("p","kicker","STORY LAB"),$("h1","",title),para(desc));
  const empty=text=>$("div","commu-empty",text);
  const warning=text=>$("div","commu-warning",text);
  const meta=(...children)=>add($("div","commu-meta"),...children);
  let profileData={entries:[]};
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
      para(e.paraphrase),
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
  const dialogueKeys=new Map();
  const STORY_KEY_SLOT="commu-private-reader-key-v1",STORY_KEY_RING="commu-private-reader-keys-v2";let storyKey=null;
  const validReaderKey=k=>typeof k==="string"&&/^[A-Za-z0-9_-]{43}$/.test(k);
  function savedReaderKeys(){
    let prior=[],legacy=null;
    try{legacy=localStorage.getItem(STORY_KEY_SLOT);}catch{}
    try{const stored=JSON.parse(localStorage.getItem(STORY_KEY_RING)||"[]");if(Array.isArray(stored))prior=stored;}catch{}
    return [...new Set([legacy,...prior].filter(validReaderKey))].slice(0,32);
  }
  async function unlockDialogue(ep,rec){
    if(!rec.privateDialogue)return null;
    const id=ep.id+"/"+rec.id,slot="dialogue/"+id;
    const incoming=/^#read=([A-Za-z0-9_-]{43})$/.exec(location.hash||"")?.[1];
    const tokens=[incoming,dialogueKeys.get(id),storyKey,...savedReaderKeys()];
    try{tokens.push(sessionStorage.getItem(slot));}catch{}
    const bytes=s=>Uint8Array.from(atob(s.replace(/-/g,"+").replace(/_/g,"/")),c=>c.charCodeAt(0));
    for(const token of new Set(tokens.filter(Boolean))){
      try{
        const key=await crypto.subtle.importKey("raw",bytes(token),"AES-GCM",false,["decrypt"]);
        let plain=null;
        for(const envelope of [rec.privateDialogue,...(rec.privateDialogueAlternates||[])]){
          try{plain=await crypto.subtle.decrypt({name:"AES-GCM",iv:bytes(envelope.iv),additionalData:new TextEncoder().encode(id)},key,bytes(envelope.data));break;}catch{}
        }
        if(!plain)throw Error();
        const data=JSON.parse(new TextDecoder().decode(plain));
        if(data.episodeId!==ep.id||data.recordingId!==rec.id||data.turns.length!==rec.turns.length||
          !data.turns.every((t,i)=>t.id===rec.turns[i].id&&t.fingerprint===rec.turns[i].fingerprint&&t.speakerId===rec.turns[i].speakerId&&typeof t.text==="string"&&t.text.trim()))throw Error();
        dialogueKeys.set(id,token);storyKey=token;
        // Save the old verified access path before updating the legacy slot. A
        // later episode may use a different key; reopening an old private link
        // must not evict the key for the newer episodes.
        try{localStorage.setItem(STORY_KEY_RING,JSON.stringify([...new Set([token,...savedReaderKeys()])].slice(0,32)));}catch{}
        try{localStorage.setItem(STORY_KEY_SLOT,token);}catch{}
        try{sessionStorage.setItem(slot,token);}catch{}
        // Do not discard the only copy of the access token when browser storage is blocked.
        // Keep the incoming private link bookmarkable. App-internal browsers may
        // isolate or clear their storage; the fragment lets its owner reopen it.
        // It is not propagated to unrelated external links.

        return data;
      }catch{}
    }
    return tokens.some(Boolean)?{error:true}:null;
  }
  function storyHighlights(rec){
    if(!rec?.highlights)return null;
    return add($("section","story-highlights"),...rec.highlights.map(([title,body,first,last])=>
      add($("article"),$("h3","",title),para(body),link("会話へ →","#recording-"+first,"commu-link"))));
  }
  function episodeProgress(progress,episodeId,selected,compact=false){
    if(!progress)return null;
    const {available,total,percent,parts,sealed,turnCount,pointCount,complete,provisional}=progress;
    if(total===null)return add($("div","episode-progress"+(compact?" episode-progress-compact":"")),
      meta($("strong","",available?"収録 "+available+"話":"未収録"),badge("全話数未確定","partial")),note("原文 "+(turnCount||0)+"件 ・ POINT "+(pointCount||0)+"件"));
    const bar=add($("div","episode-progress-track"),...parts.map(p=>{
      const node=$("span",p.available?"has-recording":"");node.title=p.label+"："+(p.available?"収録あり":"未収録");return node;
    }));
    bar.setAttribute("role","progressbar");bar.setAttribute("aria-label","収録話数");bar.setAttribute("aria-valuemin","0");bar.setAttribute("aria-valuemax",String(total));bar.setAttribute("aria-valuenow",String(available));
    const panel=add($("div","episode-progress"+(compact?" episode-progress-compact":"")),meta($("strong","",(provisional?"OCR一次取得 ":"収録 ")+available+" / "+total+"話"),$("span","",percent+"%"),provisional?badge("画面・原音照合待ち","partial"):complete?badge("完成"):available<total?badge("未完了","partial"):badge("全話収録・精度別途確認","partial")),bar);
    panel.append(note((provisional?"原文候補 ":"原文 ")+(turnCount||0)+"件 ・ "+(provisional?"候補画面確認済み "+(available-provisional)+"/"+total+"話 ・ 原文根拠POINT "+(pointCount||0)+"件":"POINT "+(pointCount||0)+"件")));
    if(!compact)panel.append(note("収録話数の進捗。セリフの完全一致率ではありません。"));
    return panel;
  }
  function readerPartPicker(parts,initial,onChange){
    if(!parts.length)return null;
    const box=$("div","reader-part-picker"),buttons=[];
    const choices=[{id:"",label:"全話",available:true},...parts];
    for(const p of choices){
      const b=$("button","reader-part-tab",p.label+(p.available===false?"（未収録）":""));b.type="button";
      b.setAttribute("aria-pressed",String(p.id===initial));b.disabled=p.available===false;
      b.addEventListener("click",()=>{for(const [id,el] of buttons)el.setAttribute("aria-pressed",String(id===p.id));onChange(p.id);});
      buttons.push([p.id,b]);box.append(b);
    }
    return box;
  }
  // A single citation component for recorded dialogue and provisional summaries.
  // Only an exact row ID may point into the current reader, never a guessed time.
  function pointEvidence(p,rows,original=false){
    const own=new Map(rows.map(r=>[r.id,r])),refs=p.refs,linked=refs.filter(r=>own.has(r.id));
    const first=refs[0],last=refs.at(-1);if(!first)return [];
    const part=first.sourceTimeline?.match(/^episode-(\d+)$/)?.[1];
    const range=(part?"第"+part+"話 ":"")+M.time(first.startSec)+" – "+M.time(Math.max(...refs.map(r=>r.endSec)));
    const who=[...new Set(refs.map(r=>r.speakerName||name(r.speakerId)||"話者不明"))].join("・");
    const label=original?"根拠セリフ":"根拠の発言・描写（要約）";
    const sourceLink=r=>own.has(r.id)?"#"+own.get(r.id).anchor:
      original?null:r.episodeId?rowUrl(r):M.videoUrl(r.videoId,r.startSec);
    const start=linked[0],rangeLink=start?link(range,sourceLink(start),"point-range"):note(range+"（この表示には未収録）");
    const citationRows=refs.flatMap(r=>{
      const found=own.get(r.id),url=sourceLink(r);if(!url)return [];
      return [add($("div","point-evidence-entry"),
        add($("div","point-evidence-meta"),link(M.time(r.startSec),url,"reader-ref"+(!found?" point-external-ref":""),
          !found&&!r.episodeId),$("strong","",r.speakerName||name(r.speakerId)||"話者不明"),!found?badge("別記録・元動画","partial"):null),
        !original&&nonemptyText(found?.text||r.text)?para(found?.text||r.text,"point-evidence-excerpt"):null)];
    });
    return [add($("div","point-sources"),$("span","point-source-label",label),rangeLink,
      $("span","point-source-count",refs.length+"件"+(linked.length!==refs.length?"・この表示 "+linked.length+"件":""))),
      $("div","point-source-speakers",who),
      citationRows.length?add($("details","point-detail"),$("summary","",original?"根拠の発言へ移動":"根拠の発言・描写を確認"),add($("div","point-evidence-list"),...citationRows)):null];
  }
  const nonemptyText=t=>typeof t==="string"&&t.trim().length>0;
  async function renderRecordingStory(item,ep){
    const recordings=M.recordingList(ep).sort((a,b)=>a.id.localeCompare(b.id,undefined,{numeric:true}));
    // Source rows remain available for citations, but their summaries never enter
    // the dialogue list. Only complete decrypted screen text from each recording.
    const allRows=[],dialogue=[],points=[],unlockedIds=new Set();let unlockFailed=false;
    for(const rec of recordings){
      const rows=M.recordingRows(ep,item,people,rec.id);
      points.push(...M.recordingPoints(ep,item,people,rec.id));
      const opened=await unlockDialogue(ep,rec);
      if(opened?.turns)unlockedIds.add(rec.id);
      if(opened?.error)unlockFailed=true;
      rows.forEach((r,i)=>{
        allRows.push(r);
        const raw=opened?.turns?.[i]?.text;
        if(raw)dialogue.push({...r,text:raw});
      });
    }
    const full=unlockedIds.size===recordings.length;
    const progress=M.partProgress(item,ep);
    const partChoices=M.recordingPartOptions(item,ep),requested=new URLSearchParams(location.search).get("recording")||"";
    const provisional=!!progress.provisional;
    const stepChoices=item.category==="affection"&&progress.total===37?[{id:"step-1",label:"STEP 1",first:1,last:10},{id:"step-2",label:"STEP 2",first:11,last:20},{id:"step-3",label:"STEP 3",first:21,last:27},{id:"step-4",label:"STEP 4",first:28,last:37}]:[];
    const chapters=M.sourceParts(item,ep.source.durationSeconds);
    const summaryPoints=provisional?readerAnnotations(library.books.get(item.sourceVideoId),ep):[];
    const chapterAt=t=>chapters.find(p=>p.startSec<=t&&t<p.endSec)?.id;
    const summaryPart=p=>chapterAt(p.refs.at(-1).startSec);
    const incomingStep="step-"+new URLSearchParams(location.search).get("step");
    const hash=location.hash.slice(1);
    const incomingPoint=summaryPoints.find(p=>p.anchor===hash||p.aliases?.includes(hash));
    const incomingOriginalPoint=points.find(p=>p.anchor===hash||p.aliases?.includes(hash));
    let selectedPart=partChoices.some(p=>p.id===requested&&p.available)?requested:
      incomingOriginalPoint?incomingOriginalPoint.refs[0].sourceTimeline:incomingPoint?summaryPart(incomingPoint)||"":stepChoices.some(p=>p.id===incomingStep)?incomingStep:stepChoices[0]?.id||"";
    const inScope=id=>{const step=stepChoices.find(s=>s.id===selectedPart),n=Number(id?.replace("episode-",""));return !selectedPart||id===selectedPart||!!step&&n>=step.first&&n<=step.last;};
    const rowOrder=new Map(allRows.map((r,i)=>[r.id,i]));
    points.sort((a,b)=>rowOrder.get(a.refs.at(-1).id)-rowOrder.get(b.refs.at(-1).id));
    const header=add(tint($("header","reader-header dialogue-header"),item.characterIds[0]),commuBack(item.sourceVideoId,item.category),
      $("h1","reader-title",item.title),meta(badge(categoryName(item.category)),badge(full?(provisional?"OCR原文候補":"画面セリフ"):dialogue.length?"一部原文未表示":"原文未表示",full?"":"partial"),
        ep.source.kind==="recording"?note("出典：提供録画"):link("元動画 ↗",M.videoUrl(item.sourceVideoId),"commu-source-link",true)),
      episodeProgress(progress,ep.id,null,true),
      add($("div","commu-tags"),...item.characterIds.filter(id=>personMap.has(id)).map(personChip)));
    const search=$("input","commu-search reader-search");search.type="search";search.placeholder="セリフ・人物を検索";search.setAttribute("aria-label","セリフ検索");
    search.value=window.history?.state?.shelf?.query||"";remember=()=>({query:search.value});
    const count=$("span","reader-counter"),list=$("div","reader-scene dialogue-list");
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
      const q=M.normalize(search.value);
      const scoped=dialogue.filter(r=>inScope(r.sourceTimeline));
      const scopeIds=new Set(scoped.map(r=>r.id));
      const matched=new Set(scoped.filter(r=>!q||M.normalize(r.text+" "+r.speakerName).includes(q)).map(r=>r.id));
      const pointMatch=p=>!q||M.normalize([p.title,p.body,...p.facets.flatMap(f=>[name(f.characterId),f.label,M.profileSections.find(s=>s.id===f.section)?.label])].join(" ")).includes(q);
      // When searching for a point, reveal its actual source interval instead of a disconnected card.
      const selected=points.filter(p=>p.refs.every(r=>scopeIds.has(r.id))&&(pointMatch(p)||p.refs.some(r=>matched.has(r.id))));
      for(const p of selected)if(q){
        const a=rowOrder.get(p.refs[0].id),b=rowOrder.get(p.refs.at(-1).id);
        for(const r of scoped)if(rowOrder.get(r.id)>=a&&rowOrder.get(r.id)<=b)matched.add(r.id);
      }
      // Existing POINTs retain the original evidence IDs. Place at the
      // chapter/time of that evidence, not a guessed transcript match.
      const summaryAt=new Map(), unattached=[];
      for(const p of summaryPoints.filter(p=>inScope(summaryPart(p))&&pointMatch(p))){
        const t=p.refs.at(-1).startSec,chapter=summaryPart(p);
        const local=scoped.filter(r=>r.sourceTimeline===chapter);
        const nearest=local.find(r=>r.startSec>=t)||local.at(-1);
        if(!nearest){unattached.push(p);continue;}
        if(q)matched.add(nearest.id);
        if(!summaryAt.has(nearest.id))summaryAt.set(nearest.id,[]);
        summaryAt.get(nearest.id).push(p);
      }
      const summaryCard=p=>add(Object.assign($( "aside","dialogue-point"),{id:p.anchor}),
        ...((p.aliases||[]).map(id=>Object.assign($("span","point-anchor-alias"),{id}))),
        add($("div","point-heading"),$("span","point-label","POINT"),$("span","point-basis","既存の要約に基づく考察候補")),
        $("h3","point-title",p.title),add($("div","point-facets"),...p.facets.map(f=>add($("span","point-facet"),$("strong","",name(f.characterId)),$("span","",f.label)))),
        ...p.body.split("\n").map(t=>para(t,"point-body")),
        note("元の場面・時刻に基づく考察です。上のOCR行との逐語照合は未実施。"),
        add($("div","point-sources"),$("span","point-source-label","根拠の発言・描写（要約）"),
          ...p.refs.map(r=>add($("div","point-evidence-entry"),meta(link(M.time(r.startSec),M.videoUrl(r.videoId,r.startSec),"reader-ref",true),$("strong","",r.speakerName||name(r.speakerId)||"画面描写")),para(r.text,"point-evidence-excerpt")))));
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
      const locked=recordings.find(r=>r.id===selectedPart&&r.privateDialogue&&!unlockedIds.has(r.id));
      content.push(...unattached.map(summaryCard));
      list.replaceChildren(...(content.length?content:[empty(locked?"この話の原文は収録済みです。全話対応の専用閲覧リンクを開くと表示できます。":dialogue.length?"該当するセリフがありません。":"表示できるセリフはまだありません。")]));
      count.textContent=shown.length+" / "+allRows.filter(r=>inScope(r.sourceTimeline)).length+"件";
    };
    search.placeholder="セリフ・人物・考察テーマを検索";search.setAttribute("aria-label","セリフ・考察検索");
    search.addEventListener("input",paint);paint();
    const protectedRows=recordings.filter(r=>r.privateDialogue&&!unlockedIds.has(r.id)).reduce((n,r)=>n+r.turns.length,0);
    const notice=full?note(provisional?"提供動画のOCR一次原文候補。要照合の行を明示し、既存POINTの要約と分離しています。画面・原音との一致、抜け漏れは未確定。":"画面セリフと考察を区別して表示。※は判読保留。音声との一致・抜け漏れは未確定。"):protectedRows?add($("div","dialogue-access-notice"),
      $("strong","","収録済み "+allRows.length+"件・現在表示 "+dialogue.length+"件"),
      para(unlockFailed?"一部または全部の閲覧キーが一致しません。全話対応の最新の専用閲覧リンクを開いてください。":"原文データは保存されています。Xなどのアプリ内ブラウザーでは閲覧状態が引き継がれない場合があります。保存済みの専用閲覧リンクを開くと収録済みのセリフをすべて表示できます。"),dialogue.length?note("表示可能："+recordings.filter(r=>unlockedIds.has(r.id)).map(r=>r.label).join("・")+" ／ 未表示："+recordings.filter(r=>r.privateDialogue&&!unlockedIds.has(r.id)).map(r=>r.label).join("・")):null):note("セリフ原文はまだ登録されていません。");
    const partPicker=readerPartPicker([...stepChoices,...partChoices],selectedPart,id=>{selectedPart=id;paint();});
    const body=add(Object.assign($("section","dialogue-section"),{id:"dialogue-list"}),$("h2","","セリフ・考察ポイント"),notice,partPicker,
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
    const draft=await optionalJSON("commu/drafts/"+ep.source.videoId+".json");
    const excerpts=observations(draft).map(({e})=>e).filter(hasPhrase).sort((a,b)=>a.startSec-b.startSec);
    const rows=ep.evidence.map(e=>({id:"episode:"+ep.id+":"+e.id,anchor:"evidence-"+e.id,
      startSec:e.startSec,endSec:e.endSec,speakerId:e.speakerId,speakerName:e.speakerId?name(e.speakerId):"",
      targetIds:e.targetIds,mentionedIds:e.mentionedIds,text:e.paraphrase,scene:e.scene,tags:e.tags,
      kind:e.kind,raw:e,curated:true,level:curatedAmbiguity(e)}));
    const notes=readerAnnotations(library.books.get(item.sourceVideoId),ep);
    const heldClaims=ep.claims.filter(c=>!notes.some(n=>n.claim?.id===c.id));
    const supplements=add($("details","reader-disclosure"),$("summary","","出典・再確認が必要な区間"),
      para(ep.source.title),meta($("span","",ep.source.channelName),$("span","","公開 "+ep.source.publishedDate),badge("原映像の再確認待ち","partial")),
      draft?coveragePanel(draft,ep.source.videoId,observations(draft)):null,
      add($("div","commu-panel"),badge("要再確認 "+ep.coverage.gaps.length+"区間","partial"),link("自動解析の記録を開く",draftUrl(ep.source.videoId))),
      ...ep.corrections.map(c=>add($("div","reader-correction"),note(c.date),para(c.note))),
      heldClaims.length?add($("details","reader-disclosure"),$("summary","","根拠照合待ちの旧考察 "+heldClaims.length+"件"),note("現行のPOINTには採用していない旧候補です。"),...heldClaims.map(c=>claimCard(ep,c))):null);
    const phraseList=excerpts.length?add($("details","reader-disclosure"),$("summary","","自動解析で取得した短い抜粋 "+excerpts.length+"件"),
      note("別の解析記録から取得した候補です。整理済みの発言と同一であるとは限りません。"),
      ...excerpts.map(e=>add($("div","reader-extra"),meta(link(M.time(e.startSec),M.videoUrl(ep.source.videoId,e.startSec),"commu-timestamp",true),speakerChip(null,e.speaker)),wording(e)))):null;
    renderReader({title:item.title,summary:item.summary,videoId:ep.source.videoId,category:item.category,
      rows,notes,mode:"curated",partMetadata:ep.source,partPanel:episodeProgress(progress,ep.id,null),cast:item.characterIds,sourceBadge:statusBadge(item.reviewStatus),duration:ep.source.durationSeconds,
      alternate:draft?link("自動解析の会話を読む →",draftUrl(ep.source.videoId),"reader-switch"):null,
      supplements,phraseList});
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
  function readerTurn(r,videoId){
    const e=r.raw,curated=r.curated;
    const who=r.kind==="action"&&!r.speakerId&&!r.speakerName?badge("描写・選択肢"):speakerChip(r.speakerId,r.speakerName);
    const detail=add($("details","reader-turn-details"),$("summary","","根拠・話し方"),
      meta(curated?statusBadge(e.verification):badge("AI候補"),voiceBadge({wordingBasis:curated?e.sourceSignals?.wording:e.wordingBasis}),ambiguity(r.level),e.identityCorrection?badge("人物訂正・要再照合","partial"):null),
      r.scene?note(r.scene):null,e.storyTime||e.location?note([e.storyTime,e.location].filter(Boolean).join(" ／ ")):null,
      r.mentionedIds?.length?note("言及: "+r.mentionedIds.map(name).join("、")):e.mentioned?note("言及: "+e.mentioned):null,
      !curated?wording(e):null);
    return add(tint(Object.assign($("article","reader-turn commu-evidence"),{id:r.anchor}),r.speakerId),
      add($("div","reader-time"),r.sourceTimeline?$("span","commu-timestamp",M.time(r.startSec)):link(M.time(r.startSec),M.videoUrl(videoId,r.startSec),"commu-timestamp",true)),
      add($("div","reader-turn-body"),add($("div","reader-speaker"),who,badge("要約"),!r.sourceTimeline&&r.targetIds?.length?add($("span","reader-recipient"),$("span","","→"),...r.targetIds.map(personChip)):e.target?note("→ "+e.target):null,r.level==="high"?badge("確認待ち","partial"):null),
        para(r.text,"reader-observation-text"),r.sourceTimeline?null:detail));
  }
  function renderReader({title,summary,videoId,category,rows,notes,mode,cast,sourceBadge,duration,alternate,supplements,phraseList,full=false,rec=null,unlockError=false,partPanel=null,partMetadata=null}){
    const plan=M.readerSections(rows,notes),search=$("input","commu-search reader-search");
    const chapters=M.sourceParts(partMetadata,duration);
    let selectedPart="";
    search.type="search";search.placeholder="発言・人物・考察テーマを検索";search.setAttribute("aria-label","コミュ内検索");
    search.value=window.history?.state?.shelf?.query||"";remember=()=>({query:search.value});
    const list=$("div","reader-flow summary-reader dialogue-list"),toc=$("nav","reader-toc"),count=$("div","reader-counter");
    toc.setAttribute("aria-label","場面の目次");
    const rowOrder=new Map(rows.map((r,i)=>[r.id,i])),cited=new Set(notes.filter(n=>n.facets.length).flatMap(n=>n.refIds));
    const paint=()=>{
      const q=M.normalize(search.value),chapter=chapters.find(p=>p.id===selectedPart);
      const scoped=rows.filter(r=>!chapter||r.startSec>=chapter.startSec&&r.startSec<chapter.endSec);
      const scopeIds=new Set(scoped.map(r=>r.id));
      const matched=new Set(scoped.filter(r=>!q||[r.text,r.scene,r.speakerName,r.raw?.phrase,r.raw?.tone,...(r.targetIds||[]).map(name),...(r.mentionedIds||[]).map(name),...(r.tags||[])].some(x=>M.normalize(x).includes(q))).map(r=>r.id));
      const chosen=notes.filter(n=>n.refIds.some(id=>scopeIds.has(id))&&(!q||[n.title,n.body,...n.facets.map(f=>f.label)].some(x=>M.normalize(x).includes(q))||n.refIds.some(id=>matched.has(id))));
      const at=new Map();
      for(const n of chosen){
        const exact=n.refIds.filter(id=>scopeIds.has(id)).sort((a,b)=>rowOrder.get(a)-rowOrder.get(b));
        if(!exact.length)continue;
        if(q){const a=rowOrder.get(exact[0]),b=rowOrder.get(exact.at(-1));for(const r of scoped)if(rowOrder.get(r.id)>=a&&rowOrder.get(r.id)<=b)matched.add(r.id);}
        const last=exact.at(-1);if(!at.has(last))at.set(last,[]);at.get(last).push(n);
      }
      let total=0;const sections=[],links=[];let priorPart=null;
      for(const group of plan.sections){
        const shown=group.rows.filter(r=>matched.has(r.id));if(!shown.length)continue;
        total+=shown.length;
        const content=[];
        for(const r of shown){
          const part=chapters.find(p=>r.startSec>=p.startSec&&r.startSec<p.endSec);
          if(part&&priorPart!==part.id)content.push($("h3","reader-chapter-heading",part.label));
          priorPart=part?.id||null;
          const turn=readerTurn(r,videoId);if(cited.has(r.id))turn.className+=" point-evidence";content.push(turn);
          for(const n of at.get(r.id)||[]){
            const annotation=readerAnnotation(n,scoped,videoId);
            content.push(n.facets.length?annotation:add($("details","reader-scene-memo"),$("summary","","場面メモ · "+n.title),annotation));
          }
        }
        sections.push(add(Object.assign($("section","reader-scene summary-scene"),{id:group.id}),...content));
        links.push(add(link("","#"+group.id,"reader-toc-link"),$("small","",M.time(group.startSec)),$("span","",group.title)));
      }
      count.textContent=total+" / "+scoped.length+"件";
      list.replaceChildren(...(sections.length?sections:[empty("該当する発言・描写がありません。")]));
      toc.replaceChildren(...links);
    };
    search.addEventListener("input",paint);paint();
    const browsing=commuBack(videoId,category);
    const header=add($("header","reader-header dialogue-header"),browsing,add($("div","reader-title-line"),$("h1","reader-title",title)),
      meta(badge(categoryName(category)),sourceBadge,$("span","",M.time(duration)),/^recording-[a-z0-9][a-z0-9_-]{3,59}$/.test(videoId)?note("出典：提供録画"):link("元動画 ↗",M.videoUrl(videoId),"commu-source-link",true)),
      summary?para(summary,"reader-lead"):null,partPanel,
      add($("div","reader-header-bottom"),add($("div","commu-tags"),...cast.filter(id=>personMap.has(id)).map(personChip)),alternate));
    const sourceNotice=full?"録画の画面から読み取ったセリフです。音声未照合。※は判読保留。時刻は録画内のものです。":unlockError?"専用リンクを確認できませんでした。要旨と抜粋を表示しています。":rec?.excerpts?"発言全体を「 」で囲んだ箇所は画面セリフの抜粋です。ほかは要旨です。音声との一致・抜け漏れは未確定。":mode==="recording"?"提供録画の画面を基に整理した発言要旨です。音声との一致・抜け漏れは未確定。時刻は提供録画のものです。":mode==="curated"?"整理済みの場面のみ。全編の会話ではありません。":"AI候補の発言要旨・描写。未取得や誤認の可能性があり、元動画と照合できます。";
    const others=plan.unlinked.length?add($("details","reader-disclosure"),$("summary","","別の根拠に基づく考察 "+plan.unlinked.length+"件"),
      note("この表示中の発言とは直接ひも付いていません。出典リンクから確認できます。"),...plan.unlinked.map(n=>readerAnnotation(n,rows,videoId))):null;
    const parts=readerPartPicker(chapters,"",id=>{selectedPart=id;paint();});
    const chapterLabel=!chapters.length?M.sourcePartLabel(partMetadata?.title||title):null;
    add(app,nav("episodes"),header,storyHighlights(rec),add($("section","dialogue-section"),$("h2","","発言要約・考察ポイント（原文未収録）"),note(sourceNotice),
      parts,chapterLabel?note(chapterLabel):null,add($("div","reader-toolbar"),search,count),list,others,
      add($("details","reader-disclosure"),$("summary","","場面の目次"),toc),supplements,phraseList));
    if(location.hash)requestAnimationFrame(()=>{const target=document.getElementById(location.hash.slice(1));const details=target?.closest?.("details");if(details)details.open=true;target?.scrollIntoView();});
  }
  const viewUrl=(v)=>"story-lab.html?view="+v;
  const inventoryRows=()=>(inventory?.videos??[]).filter(eligible);
  const draftRows=()=>runReport?.drafts??[];
  const jst=value=>{const date=new Date(value);return value&&!Number.isNaN(date.getTime())?new Intl.DateTimeFormat("ja-JP",{timeZone:"Asia/Tokyo",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).format(date):"未取得";};
  const fmt=n=>Number(n).toLocaleString("ja-JP");
  let library,identityRules=[];
  const allBooks=()=>[...library.books.values()].sort(M.chronological);
  function timelineMeta(b){const c=b.chronology||M.chronology(b);return meta(c.stage?badge(c.stage):null,$("span","",c.releaseDate?"実装 "+c.releaseDate:c.publishedDate?"動画公開 "+c.publishedDate+"（順序の目安）":"日付未確認"));}
  function dialogueLine(r){
    return add($("div","wiki-dialogue-line"),link(M.time(r.startSec),M.videoUrl(r.videoId,r.startSec),"commu-timestamp",true),speakerChip(r.speakerId,r.speakerName),add($("div"),r.targetIds?.length?meta($("span","","→"),...r.targetIds.map(personChip)):null,r.identityCorrection?badge("人物要照合","partial"):null,
      hasPhrase(r)?wording(r):null,add($("div","wiki-turn-summary"),$("small","",M.isSpeech(r)?"発言の要旨":r.episodeId?"記録の要旨":"描写の要旨"),para(r.text)),!hasPhrase(r)&&r.tone?note(r.tone):null));
  }
  function dialogueTimeline(rows){
    return add($("div","wiki-conversations"),...M.conversationRows(rows).map((g,i)=>{
      const people=[...new Set(g.rows.flatMap(r=>[r.speakerId,...(r.targetIds||[])]).filter(Boolean))];
      const details=add($("details","wiki-dialogue-group"),add($("summary"),$("strong","",M.time(g.startSec)+" からの会話・描写"),add($("span","commu-avatars"),...people.slice(0,6).map(charIcon))),...g.rows.map(dialogueLine));
      details.open=i===0||rows.length<=24;
      return details;
    }));
  }
  function conversationAnalysis(n){
    const manual=n.source?.type==="user_screenshot";
    const evidence=manual?add($("div","wiki-conversations"),...n.turns.map(t=>
      add($("div","wiki-manual-turn"),personChip(t.speakerId),add($("div"),t.phrase?add($("div","commu-wording"),$("span","","添付画面の抜粋"),$("strong","",t.phrase)):null,add($("div","wiki-turn-summary"),$("small","","発言の要旨"),para(t.summary)))))):
      add($("div","wiki-conversations"),...n.refs.map(dialogueLine));
    return add($("article","wiki-scene wiki-conversation-analysis"),
      meta(badge(manual?"提供画面":"AI考察候補"),manual?note(n.source.label):link(M.time(n.startSec)+" から",M.videoUrl(n.videoId,n.startSec),"commu-timestamp",true)),
      $("h3","",n.title),para(n.summary),
      add($("div","wiki-conversation-evidence"),$("h4","","会話の流れ"),evidence),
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
    if(item)return M.detailUrl(item.id);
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
        const r=items.find(x=>x.ambiguity!=="high")||items[0];return add($("div","story-dialogue"),meta(speakerChip(r.speakerId,r.speakerName),link(M.time(r.startSec),M.videoUrl(id,r.startSec),"commu-timestamp",true)),r.scene?note(r.scene):null,para(r.text));
      })));
  }
  function momentLine({part,row:r}){
    return add($("div","story-beat"),add($("div","story-when"),$("small","",["序盤","中盤","終盤"][part]),
      link(M.time(r.startSec),rowUrl(r),"commu-timestamp")),
      add($("div"),meta(speakerChip(r.speakerId,r.speakerName),...(M.isSpeech(r)?r.targetIds.map(personChip):[])),r.scene?note(r.scene):null,para(r.text)));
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
          return add($("div","story-dialogue"),meta(categoryBadge(b.category),link(b.title,rowUrl(rows.reduce((a,b)=>a.startSec<=b.startSec?a:b)))),para(r.text));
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
            meta(link(M.time(x.startSec),rowUrl(x)),speakerChip(x.speakerId,x.speakerName)),hasPhrase(x)?wording(x):null,para(x.text))));
        });
        const r=sample.find(s=>s.row.speakerId===id&&s.row.phraseScope==="sentence")?.row??sample.find(s=>s.row.speakerId===id&&hasPhrase(s.row))?.row??sample.find(s=>s.row.speakerId===id)?.row??sample[0]?.row??filtered[0];
        cards.push(add($("article","story-insight"),meta(categoryBadge(book.category),rateBadge(book)),add($("h3"),link(book.title,bookUrl(book))),
          meta(link(M.time(r.startSec),rowUrl(r)),speakerChip(r.speakerId,r.speakerName),...(M.isSpeech(r)?r.targetIds.map(id=>personChip(id)):[])),
          hasPhrase(r)?wording(r):null,para(r.text),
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
      $("h3","",v.title),episodeProgress(slot?.step&&v.stepCoverage?.includes(slot.step)?{...v.progress,parts:v.progress.parts.slice(slot.first-1,slot.last),total:slot.last-slot.first+1,available:slot.progress.available,provisional:slot.progress.provisional,percent:Math.floor(slot.progress.available*100/slot.progress.total),turnCount:v.progress.parts.slice(slot.first-1,slot.last).reduce((n,p)=>n+p.turnCount,0)}:v.progress,b?.id,null,true),analysisProgress(v),add($("div","browse-record-bottom"),add($("div","browse-cast"),...cast.map(id=>{const icon=charIcon(id);icon.title=name(id);return icon;})),$("span","browse-arrow","›")));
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
        const group=(label,items,slot)=>{const el=add($("section","browse-step"),$("h2","",label),slot?note("第"+slot.first+"〜"+slot.last+"話"):null,items.length?add($("div","browse-record-grid"),...items.map(v=>browseCard(v,slot))):empty(slot?.items.length?"表示条件に一致する動画なし":"動画未登録（公開状況は未判定）"));if(slot)el.id="affection-step-"+slot.step;return el;};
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
      return [link(title+(legacy?"":" · "+M.time(first.startSec)),rowUrl(first),"profile-source"),
        legacy&&/^[A-Za-z0-9_-]{11}$/.test(video)?link("元動画 "+M.time(first.startSec)+" ↗",M.videoUrl(video,first.startSec),"commu-link profile-video-source",true):null];
    }).flat(),f.manualSource?$("span","profile-source-label",f.manualSource):null);
  }
  function profileArticleCard(f,id){
    const point=f.kind!=="reference",candidate=f.kind!=="point",related=f.relatedIds.filter(x=>personMap.has(x));
    const tags=f.facets.map(x=>add($("span","point-facet"),$("strong","",M.profileSections.find(s=>s.id===x.section)?.label||""),$("span","",x.label===f.title?"":x.label)));
    const sourceLinks=point?f.pointSources.map(p=>{
      const refs=f.refs.filter(r=>r.videoId===p.videoId&&(!p.anchor.startsWith("point-episode-")||p.anchor.startsWith("point-"+r.sourceTimeline+"-"))).sort((a,b)=>a.startSec-b.startSec);
      const part=refs[0]?.sourceTimeline?.match(/^episode-(\d+)$/)?.[1];
      const range=refs.length?" · "+(part?"第"+part+"話 ":"")+M.time(refs[0].startSec)+"–"+M.time(Math.max(...refs.map(r=>r.endSec))):"";
      return link(p.title+range+" · 根拠POINTへ ›",(p.episodeId?M.detailUrl(p.episodeId):draftUrl(p.videoId))+"#"+p.anchor,"profile-point-source profile-source");
    }):[profileSourceLinks(f)];
    const sourceTitles=[...new Set(f.refs.map(r=>library.books.get(r.videoId)?.title||r.title).filter(Boolean))];
    const sourceCategories=[...new Set(f.refs.map(r=>library.books.get(r.videoId)?.category).filter(Boolean))];
    const sourceContext=sourceTitles.length?add($("div","profile-source-context"),...sourceCategories.map(c=>$("span","profile-source-kind",categoryName(c))),$("span","profile-source-title",sourceTitles.join(" / "))):null;
    return add(tint($("article","profile-fact profile-article"+(point?" profile-point":" profile-reference")),id),
      add($("div","point-heading"),$("span","point-label","POINT"),$("span","point-basis",candidate?"要約に基づく考察候補":(f.basis==="interpretation"?"考察":f.basis==="observed"?"描写から分かること":"発言から分かること"))),
      $("h3","point-title",f.title),add($("div","point-facets"),...tags),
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
    let sectionFilter=window.history?.state?.shelf?.section||"";
    const sectionTabs=$("div","profile-section-tabs");
    const sectionButtons=[{id:"",label:"すべて"},...M.profileSections].filter(g=>!g.id||facts.some(f=>f.sections.includes(g.id))).map(g=>{
      const b=$("button","profile-section-tab",g.label);b.type="button";b.setAttribute("aria-pressed",String(sectionFilter===g.id));
      b.addEventListener("click",()=>{sectionFilter=g.id;for(const [key,button] of sectionButtons)button.setAttribute("aria-pressed",String(key===sectionFilter));paint();});
      sectionTabs.append(b);return [g.id,b];
    });
    remember=()=>({source:sourceFilter.value,section:sectionFilter,query:search.value});
    const count=$("span","profile-count");
    const paint=()=>{
      const q=M.normalize(search.value);
      const filtered=facts.filter(f=>(!sourceFilter.value||f.refs.some(r=>r.videoId===sourceFilter.value))&&(!sectionFilter||f.sections.includes(sectionFilter))&&
        (!q||[f.title,...f.paragraphs,...(f.notableTerms||[]).map(t=>t.text),...f.facets.map(t=>t.label),...f.relatedIds.map(name),...f.refs.flatMap(r=>[library.books.get(r.videoId)?.title||r.title,r.speakerId===id&&hasPhrase(r)?r.phrase:""])].some(t=>M.normalize(t).includes(q))));
      count.textContent=filtered.length+"テーマ";
      result.replaceChildren(...M.profileSections.flatMap(g=>{
        const list=filtered.filter(f=>(sectionFilter||f.section)===g.id);if(!list.length)return [];
        return [add(Object.assign($("section","profile-group"),{id:"wiki-"+g.id}),$("h2","",g.label),add($("div","profile-group-rows"),...list.map(f=>profileArticleCard(f,id))))];
      }),...(!filtered.length?[empty("まだ根拠付きのプロフィール情報はありません。")]:[]));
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
      note("コミュのPOINTから分かる人物像・特徴的な言葉。要約に基づく考察は候補として表示します。"),add($("div","profile-controls"),sectionTabs,add($("div","profile-toolbar"),search,sourceFilter,count)),result,sources,advanced);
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
      if(wordingSet.size&&!hasPhrase(r))return false;
      if(topicSet.size&&!r.topics.some(t=>topicSet.has(t)))return false;
      if(personSet.size&&!personIds(r).some(id=>personSet.has(id)))return false;
      const searchFields=[r.text,r.title,r.scene,r.phrase,r.tone,r.audioCue,r.audioSummary,phraseKinds[r.phraseKind],r.speakerName,r.targetName,r.mentionedName,r.storyTime,r.location,...r.tags,...r.topics.map(t=>index.topics.find(x=>x.id===t)?.label),...[r.speakerId,...r.targetIds,...r.mentionedIds].flatMap(id=>{const p=personMap.get(id);return p?[p.name,...p.aliases]:[];})];
      return !query||searchFields.some(f=>M.normalize(f).includes(query));
    }
    function card(r){
      return add($("article","commu-evidence"),add($("div","commu-timecol"),link(M.time(r.startSec),M.videoUrl(r.videoId,r.startSec),"commu-timestamp",true),$("small","","〜 "+M.time(r.endSec))),add($("div"),meta(statusBadge(r.verification),voiceBadge(r),ambiguity(r.ambiguity??curatedAmbiguity(r)),r.identityCorrection?badge("人物訂正・要再照合","partial"):null,categoryBadge(r.category),rateBadge(library.books.get(r.videoId))),link(r.title,recordedItem(r.videoId)?draftUrl(r.videoId):detail(r),"commu-link"),r.speechKind==="action"&&!r.speakerId?badge("描写・選択肢"):speakerChip(r.speakerId,r.speakerName),wording(r),para(r.text),add($("div","story-people"),r.targetIds.length?$("small","","相手"):null,...r.targetIds.map(personChip),r.mentionedIds.length?$("small","","言及"):null,...r.mentionedIds.map(personChip)),note("作中時点: "+(r.storyTime||"未確認")+" ／ 場所: "+(r.location||"未確認")),tags(r.topics.map(t=>index.topics.find(x=>x.id===t)?.label).filter(Boolean))));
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
      return add($("div","story-dialogue"),meta(categoryBadge(r.category),link(library.books.get(id)?.title||r.title,rowUrl(r))),r.scene?note(r.scene):null,para(r.text),link(M.time(r.startSec),M.videoUrl(id,r.startSec),"commu-timestamp",true));
    });
    return add($("details","story-refs"),$("summary","",title+" · "+groups.length+"本"),...groups);
  }
  function renderRelationships(params){
    dashboard("relationships","人物の関係性","");
    add(app,peopleTools());
    const options=pairOptions().map(p=>[p.id,p.name]),valid=id=>options.some(x=>x[0]===id);
    const a=selectField("人物 A",options,valid(params.get("from"))?params.get("from"):"saki"),b=selectField("人物 B",options,valid(params.get("to"))?params.get("to"):"misuzu");
    const body=$("div","story-pair-body");
    if(!params.has("from")&&!params.has("to")){
      const pairs=M.pairDirectory(library);
      add(app,section("根拠がある人物ペア",add($("div","wiki-pair-directory"),...pairs.map(x=>add(link("",viewUrl("relationships")+"&from="+x.ids[0]+"&to="+x.ids[1],"wiki-pair-card"),meta(...x.ids.map(id=>add($("span","commu-person-chip"),charIcon(id),$("span","",name(id))))),note((x.videos.size?x.videos.size+"本・":"提供画面・")+x.count+"件の発言／言及"))))));
    }
    function paint(){
      if(a.el.value===b.el.value){body.replaceChildren(empty("異なる二人を選択してください。"));return;}
      const result=M.pairPerspective(library,a.el.value,b.el.value);
      const recordingFacts=[...M.profileFacts(library,people,episodes,a.el.value,profileData),...M.profileFacts(library,people,episodes,b.el.value,profileData)]
        .filter(f=>f.section==="relationships"&&f.relatedIds.includes(a.el.value===f.subjectId?b.el.value:a.el.value)&&f.refs.some(r=>r.sourceTimeline));
      const cards=result.directions.map(d=>add($("article","story-insight story-direction"),add($("div","story-direction-head"),personChip(d.from),$("span","","→"),personChip(d.to)),
        $("h3","","相手への見方・関わり方"),
        ...((d.summaries.length||result.sources.some(s=>s.scenes.some(n=>n.directions.some(x=>x.subjectId===d.from&&x.objectId===d.to)))||result.manual.some(n=>n.directions.some(x=>x.subjectId===d.from&&x.objectId===d.to)))?[...d.summaries.map(x=>add($("div","story-direction-note"),meta(badge("AI候補")),x.note.context?note(x.note.context):null,para(x.summary),referenceList(x.refs))),...result.sources.flatMap(s=>s.scenes.flatMap(n=>n.directions.filter(x=>x.subjectId===d.from&&x.objectId===d.to).map(x=>add($("div","story-direction-note"),para(x.summary),referenceList(x.refs))))),...result.manual.flatMap(n=>n.directions.filter(x=>x.subjectId===d.from&&x.objectId===d.to).map(x=>add($("div","story-direction-note"),para(x.summary),note(n.source.label))))]:[empty("この方向の整理はまだありません。")]),
        meta($("span","",d.about.length+"件の言及"),$("span","",d.direct.length+"件の対話"))));
      body.replaceChildren(
        section("コミュ別の会話と関係性",...(result.sources.length?result.sources.map(({book,scenes,rows})=>add($("article","wiki-timeline-event"),timelineMeta(book),add($("h3"),link(book.title,bookUrl(book))),...scenes.map(conversationAnalysis),rows.length?add($("div"),$("h4","","その他の会話記録"),dialogueTimeline(rows)):null)):result.manual.length?[]:[empty("この二人の確認できた発言はまだありません。")])),
        result.manual.length?section("提供されたゲーム画面の根拠",...result.manual.map(conversationAnalysis)):$("div"),
        recordingFacts.length?section("提供録画で確認した関係性",...recordingFacts.map(f=>add($("article","story-insight"),meta(personChip(f.subjectId),$("span","","→"),...f.relatedIds.map(personChip)),para(f.statement),profileSourceLinks(f)))):$("div"),
        add($("div","story-pair-grid"),...cards),
        link("呼称表を見る →",viewUrl("addresses"),"commu-more-link"),
        result.notes.length?section("二人に関連する考察",add($("div","story-grid"),...result.notes.map(insight))):null||$("div"));
    }
    [a,b].forEach(x=>x.el.addEventListener("change",paint));
    add(app,add($("div","commu-panel story-select-row"),a.node,b.node),body);paint();
  }
  function renderAddresses(params){
    dashboard("addresses","呼称表","縦が呼ぶ人、横が呼ばれる人。");
    add(app,peopleTools());
    const body=$("div","story-address-body");
    function paint(){
      const rows=M.addressEntries(library,people);
      const list=$("div","story-address-list");
      const source=r=>add($("details","story-refs"),$("summary","",r.basis==="screen"?"画面の呼称候補":"要旨由来・原文未確認"),...Array.from(groupBy(r.evidence||r.refs.map(row=>({row,basis:r.basis})),x=>x.basis),([basis,items])=>add($("div"),note(basis==="screen"?"画面の呼称候補":"要旨由来・原文未確認"),referenceList(items.map(x=>x.row)))));
      const form=r=>add($("div","story-address-form"),$("strong","",r.form),source(r));
      if(rows.length){
        const froms=pairOptions().map(p=>p.id),tos=froms;
        const table=$("table","story-address-table"),head=$("thead"),tr=$("tr");add(tr,$("th","","呼ぶ人 ↓ ／ 呼ばれる人 →"),...tos.map(id=>add($("th"),personChip(id))));head.append(tr);
        const tbody=$("tbody");for(const id of froms){const tr=add($("tr"),add($("th"),personChip(id)));for(const to of tos){const cell=$("td"),found=rows.filter(r=>r.from===id&&r.to===to);add(cell,...(found.length?found.map(form):[$("span","story-address-blank",id===to?"—":"未確認")]));tr.append(cell);}tbody.append(tr);}
        add(table,head,tbody);list.append(add($("div","story-table-scroll"),table));
      }else list.append(empty("この条件で確認できた呼称はまだありません。"));
      body.replaceChildren(note(rows.length+"件の呼称候補・空欄は未確認（呼ばないという意味ではありません）"),list);
    }
    add(app,body);paint();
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
        return add($("div","commu-gap"),meta(evidenceLink(ep.id,c),match?link("同じ時間の観察へ","#line-"+match.e.startSec):badge("観察なし","partial")),para(c.paraphrase));
      }));
  }
  async function renderDraft(id){
    app.replaceChildren();
    if(!/^[A-Za-z0-9_-]{11}$/.test(id)){add(app,hero("解析記録が見つかりません","URLを確認してください。"),link("一覧","story-lab.html"));return;}
    const d=await optionalJSON("commu/drafts/"+id+".json");
    const v=inventoryRows().find(v=>v.videoId===id);
    if(!d){
      dashboard("episodes",v?.title??"自動解析記録","動画メタデータ");
      add(app,commuBack(id,v?.category),add($("div","commu-panel"),meta(badge(categoryName(v?.category)),badge("未解析","partial")),episodeProgress(M.partProgress(v,null),null,null,true),para("この動画の発言・描写・関係性はまだ解析されていません。"),v?note("公開 "+(v.publishedAt?.slice(0,10)??"不明")+" ／ "+M.time(v.durationSeconds)):null,link("原動画を見る ↗",M.videoUrl(id),"commu-source-link",true)),section("発言・映像の観察候補",empty("解析が進むとここに出典付き情報が表示されます。")));return;
    }
    document.title=(d.title||v?.title||"コミュ")+"｜ストーリー研究室";
    const held=Object.values(d.windows||{}).flatMap(w=>(w.evidence||[]).map(e=>M.correctObservation(e,d.videoId,identityRules)).filter(e=>e.reviewHold));
    const observationsList=observations(d),book=library.books.get(id),ep=episodes.find(e=>e.source.videoId===id);
    const seenTimes=new Set();
    const rows=observationsList.map(({e,w,i})=>{
      const key="draft:"+id+":"+w.startSec+":"+i, indexed=library.rowMap.get(key);
      const base="line-"+e.startSec,anchor=seenTimes.has(base)?base+"-"+i:base;seenTimes.add(base);
      // Never borrow stale index wording or identities when the current draft differs.
      const current=indexed&&indexed.text===e.paraphrase&&indexed.speakerName===e.speaker&&indexed.startSec===e.startSec&&indexed.endSec===e.endSec&&indexed.wordingBasis===e.wordingBasis;
      return {id:current?key:"current:"+key,anchor,startSec:e.startSec,endSec:e.endSec,speakerId:current?indexed.speakerId:null,
        speakerName:e.speaker,targetIds:current?indexed.targetIds:[],mentionedIds:current?indexed.mentionedIds:[],
        scene:e.scene,text:e.paraphrase,kind:e.speechKind,raw:e,level:draftAmbiguity(e,w)};
    });
    for(const [i,e] of held.entries()){
      const base="line-"+e.startSec,anchor=seenTimes.has(base)?base+"-hold-"+i:base;seenTimes.add(base);
      const reason=typeof e.reviewHold==="string"&&/[ぁ-龠]/.test(e.reviewHold)?e.reviewHold:"画面での照合が必要です";
      rows.push({id:"held:"+i,anchor,startSec:e.startSec,endSec:e.endSec,kind:"speech",speakerName:"話者保留",text:"要確認 · "+reason,level:"high",raw:{reviewHold:true,wordingBasis:"unclear"}});
    }
    rows.sort((a,b)=>a.startSec-b.startSec);
    renderReader({title:book?.title||d.title||v?.title||"コミュ",summary:book?.summary,videoId:id,category:d.category??v?.category,
      rows,notes:readerAnnotations(book,null),partMetadata:{...v,...d,sourceParts:d.sourceParts||v?.sourceParts},partPanel:episodeProgress(book?.partProgress||M.partProgress(v,null),null,null,true),mode:"draft",cast:book?.cast||[],sourceBadge:badge("AI候補","partial"),duration:d.durationSeconds,
      alternate:ep?link("整理済みの根拠を見る →",M.detailUrl(ep.id),"reader-switch"):null,
      supplements:add($("details","reader-disclosure"),$("summary","","解析状況・再確認箇所"),coveragePanel(d,id,observationsList),captionLinks(id,observationsList))});

  }
  async function main(){
    [catalog,people,inventory,runReport,diagnostic,mediaDiagnostic]=await Promise.all([fetchJSON("commu/catalog.json"),fetchJSON("commu/characters.json"),optionalJSON("commu/inventory.json"),optionalJSON("commu/run-latest.json"),optionalJSON("commu/diagnostic.json"),optionalJSON("commu/media-diagnostic.json")]);
    // MVP: one episode; after inventory expansion replace bulk fetch with a generated search index.
    episodes=await Promise.all(catalog.episodes.map(e=>{
      if(!/^[a-z0-9][a-z0-9_-]*$/.test(e.id)||e.file!=="episodes/"+e.id+".json")throw Error("Invalid episode path");
      return fetchJSON("commu/"+e.file);
    }));
    const errors=M.validate(catalog,people,episodes);if(errors.length)throw Error("データ検証失敗: "+errors.join(" / "));
    personMap=M.byId(people.characters);episodeMap=M.byId(episodes);catalogMap=M.byId(catalog.episodes);

    const [index,analysis,corrections,releases,profiles]=await Promise.all([optionalJSON("commu/knowledge-index.json"),optionalJSON("commu/knowledge-notes.json"),optionalJSON("commu/identity-corrections.json"),optionalJSON("commu/release-dates.json"),optionalJSON("commu/profile-facts.json")]);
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

