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
  const fetchJSON=async path=>{const r=await fetch(path+"?v=19",{cache:"no-cache"});if(!r.ok)throw Error("HTTP "+r.status+" – "+path);return r.json();};
  const para=(text,cls="")=>$("p",cls,text);
  const tags=items=>add($("div","commu-tags"),...items.map(t=>$("span","commu-tag",t)));
  const note=text=>para(text,"commu-note");
  const section=(title,...body)=>add($("section","commu-section"),$("h2","",title),...body);
  const hero=(title,desc)=>add($("header","commu-hero"),$("p","kicker","STORY LAB"),$("h1","",title),para(desc));
  const empty=text=>$("div","commu-empty",text);
  const warning=text=>$("div","commu-warning",text);
  const meta=(...children)=>add($("div","commu-meta"),...children);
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
  const evidenceLink=(epId,e)=>link(M.time(e.startSec),M.detailUrl(epId)+"#evidence-"+e.id);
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
  async function renderDetail(item,ep){
    document.title=item.title+"｜ストーリー研究室";
    app.replaceChildren();
    const draft=await optionalJSON("commu/drafts/"+ep.source.videoId+".json");
    const excerpts=observations(draft).map(({e})=>e).filter(hasPhrase).sort((a,b)=>a.startSec-b.startSec);
    const rows=ep.evidence.map(e=>({id:"episode:"+ep.id+":"+e.id,anchor:"evidence-"+e.id,
      startSec:e.startSec,endSec:e.endSec,speakerId:e.speakerId,speakerName:e.speakerId?name(e.speakerId):"",
      targetIds:e.targetIds,mentionedIds:e.mentionedIds,text:e.paraphrase,scene:e.scene,tags:e.tags,
      kind:e.kind,raw:e,curated:true,level:curatedAmbiguity(e)}));
    const notes=readerAnnotations(library.books.get(item.sourceVideoId),ep);
    const supplements=add($("details","reader-disclosure"),$("summary","","出典・再確認が必要な区間"),
      para(ep.source.title),meta($("span","",ep.source.channelName),$("span","","公開 "+ep.source.publishedDate),badge("原映像の再確認待ち","partial")),
      draft?coveragePanel(draft,ep.source.videoId,observations(draft)):null,
      add($("div","commu-panel"),badge("要再確認 "+ep.coverage.gaps.length+"区間","partial"),link("自動解析の記録を開く","story-lab.html?draft="+encodeURIComponent(ep.source.videoId))),
      ...ep.corrections.map(c=>add($("div","reader-correction"),note(c.date),para(c.note))));
    const phraseList=excerpts.length?add($("details","reader-disclosure"),$("summary","","自動解析で取得した短い抜粋 "+excerpts.length+"件"),
      note("別の解析記録から取得した候補です。整理済みの発言と同一であるとは限りません。"),
      ...excerpts.map(e=>add($("div","reader-extra"),meta(link(M.time(e.startSec),M.videoUrl(ep.source.videoId,e.startSec),"commu-timestamp",true),speakerChip(null,e.speaker)),wording(e)))):null;
    renderReader({title:item.title,summary:item.summary,videoId:ep.source.videoId,category:item.category,
      rows,notes,mode:"curated",cast:item.characterIds,sourceBadge:statusBadge(item.reviewStatus),duration:ep.source.durationSeconds,
      alternate:draft?link("自動解析の会話を読む →","story-lab.html?draft="+encodeURIComponent(ep.source.videoId),"reader-switch"):null,
      supplements,phraseList});
  }
  // Common scene-first reader for manually organized and automatic sources.
  function readerAnnotations(book,ep){
    const list=[],seen=new Set();
    const append=(n,kind)=>{
      const key=kind+":"+n.id;
      if(seen.has(key))return;seen.add(key);
      list.push({id:key,kind,title:n.title,summary:n.summary,refIds:n.refs.map(r=>r.id),source:n});
    };
    for(const n of book?.article||[])append(n,"plot");
    for(const n of book?.conversations||[])append(n,"conversation");
    for(const n of book?.notes||[])if(!book.article?.some(a=>a.id===n.id))append(n,n.topic==="relationship"?"relationship":"character");
    if(ep)for(const c of ep.claims)list.push({id:"claim:"+c.id,kind:"claim",title:c.topic,summary:c.statement,
      refIds:c.evidenceIds.map(id=>"episode:"+ep.id+":"+id),claim:c,episode:ep});
    return list;
  }
  function readerAnnotation(n,rows,videoId){
    if(n.claim){const el=claimCard(n.episode,n.claim);el.className+=" reader-analysis";return el;}
    const k={plot:"プロット",conversation:"会話の転機",relationship:"関係性",character:"人物・テーマ"}[n.kind]||"考察";
    const own=new Map(rows.map(r=>[r.id,r]));
    const refs=n.source.refs;
    const refLinks=refs.map(r=>{
      const local=own.get(r.id);
      return link(M.time(r.startSec),local?"#"+local.anchor:rowUrl(r),"reader-ref");
    });
    const directions=n.source.directions||[];
    return add($("article","reader-analysis "+(n.kind==="plot"?"reader-plot wiki-scene":"reader-"+n.kind)),
      add($("div","reader-analysis-label"),$("span","",k),badge("考察候補","partial")),
      $("h3","",n.title),para(n.summary),
      ...directions.map(d=>add($("div","reader-direction"),meta(personChip(d.subjectId),$("span","","→"),personChip(d.objectId)),para(d.summary))),
      n.source.relationshipChange?para(n.source.relationshipChange,"reader-conclusion"):null,
      refLinks.length?add($("details","reader-reference"),$("summary","","根拠 "+refs.length+"件"),add($("div","reader-ref-list"),...refLinks)):null,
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
    return add(Object.assign($("article","reader-turn commu-evidence"),{id:r.anchor}),
      add($("div","reader-time"),link(M.time(r.startSec),M.videoUrl(videoId,r.startSec),"commu-timestamp",true)),
      add($("div","reader-turn-body"),add($("div","reader-speaker"),who,r.targetIds?.length?add($("span","reader-recipient"),$("span","","→"),...r.targetIds.map(personChip)):e.target?note("→ "+e.target):null,r.level==="high"?badge("確認待ち","partial"):null),
        para(r.text,"reader-turn-text"),detail));
  }
  function renderReader({title,summary,videoId,category,rows,notes,mode,cast,sourceBadge,duration,alternate,supplements,phraseList}){
    const plan=M.readerSections(rows,notes),search=$("input","commu-search reader-search");
    search.type="search";search.placeholder="発言・人物・場面を検索";search.setAttribute("aria-label","コミュ内検索");
    const list=$("div","reader-flow"),toc=$("nav","reader-toc"),count=$("div","reader-counter");
    toc.setAttribute("aria-label","場面の目次");
    const paint=()=>{
      const q=M.normalize(search.value);
      const matches=r=>!q||[r.text,r.scene,r.speakerName,r.raw?.phrase,r.raw?.tone,...(r.targetIds||[]).map(name),...(r.mentionedIds||[]).map(name),...(r.tags||[])].some(x=>M.normalize(x).includes(q));
      let total=0;const sections=[],links=[];
      for(const group of plan.sections){
        const shown=group.rows.filter(matches);if(!shown.length)continue;
        total+=shown.length;
        const visibleIds=new Set(shown.map(r=>r.id));
        const content=[];
        for(const r of shown){
          content.push(readerTurn(r,videoId));
          for(const n of group.annotations.filter(n=>n.lastId===r.id||q&&n.refIds?.some(id=>visibleIds.has(id))&&shown[shown.length-1]===r&&!visibleIds.has(n.lastId))){
            content.push(readerAnnotation(n,rows,videoId));
          }
        }
        const section=add(Object.assign($("section","reader-scene"),{id:group.id}),
          add($("header","reader-scene-head"),$("span","reader-range",M.time(group.startSec)+" – "+M.time(group.endSec)),$("h2","",group.title),$("span","reader-scene-count",shown.length+"件")), ...content);
        sections.push(section);
        links.push(add(link("","#"+group.id,"reader-toc-link"),$("small","",M.time(group.startSec)),$("span","",group.title)));
      }
      count.textContent=total+" / "+rows.length+"件";
      list.replaceChildren(...(sections.length?sections:[empty("該当する発言・描写がありません。")]));
      toc.replaceChildren($("h2","","場面の目次"),...links);
    };
    search.addEventListener("input",paint);paint();
    const header=add($("header","reader-header"),link("← コミュ一覧",viewUrl("episodes")),add($("div","reader-title-line"),$("h1","reader-title",title)),
      meta(badge(categoryName(category)),sourceBadge,$("span","",M.time(duration)),link("元動画 ↗",M.videoUrl(videoId),"commu-source-link",true)),
      summary?para(summary,"reader-lead"):null,
      add($("div","reader-header-bottom"),add($("div","commu-tags"),...cast.filter(id=>personMap.has(id)).map(personChip)),alternate));
    const sourceNotice=mode==="curated"?"整理済みの場面のみ。全編の会話ではありません。":"AI候補の発言要旨・描写。未取得や誤認の可能性があり、元動画と照合できます。";
    const others=plan.unlinked.length?add($("details","reader-disclosure"),$("summary","","別の根拠に基づく考察 "+plan.unlinked.length+"件"),
      note("この表示中の発言とは直接ひも付いていません。出典リンクから確認できます。"),...plan.unlinked.map(n=>readerAnnotation(n,rows,videoId))):null;
    add(app,header,nav("episodes"),add($("div","reader-intro"),$("strong","","会話の流れ"),para(sourceNotice)),add($("div","reader-layout"),
      add($("aside","reader-sidebar"),toc,supplements,phraseList),add($("div","reader-main"),add($("div","reader-toolbar"),search,count),list,others)));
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
  const bookUrl=b=>b.manual?M.detailUrl(b.id):"story-lab.html?draft="+encodeURIComponent(b.sourceVideoId);
  const rowUrl=r=>r.episodeId?M.detailUrl(r.episodeId)+"#"+r.anchor:"story-lab.html?draft="+encodeURIComponent(r.videoId)+"#line-"+r.startSec;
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
    return add(link("",b.processedSeconds>0?"story-lab.html?draft="+encodeURIComponent(b.sourceVideoId):bookUrl(b),"commu-card story-card"),
      meta(categoryBadge(b.category),rateBadge(b)),timelineMeta(b),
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
  const personChip=id=>add(link("",M.characterUrl(id),"commu-person-chip"),charIcon(id),$("span","",name(id)));
  const speakerChip=(id,label)=>{
    if(!personMap.has(id)&&label){const matches=people.characters.filter(c=>[c.name,...c.aliases].some(n=>M.normalize(n)===M.normalize(label)));if(matches.length===1)id=matches[0].id;}
    return personMap.has(id)?personChip(id):add($("span","commu-person-chip"),charIcon(id),$("span","",label||"話者未確認"));
  };
  const categoryMeta={hatsuboshi:["初星","学校生活・メインストーリー"],affection:["親愛度","アイドルとPの物語"],event:["イベント","季節・公演・特別企画"],music:["楽曲","新曲制作や楽曲の背景"],support:["サポート","日常・仲間との交流"],unknown:["分類保留","出典やコミュ種別が未確定"]};
  function nav(current){
    const bar=$("nav","commu-tabs");bar.setAttribute("aria-label","ストーリー研究室");
    for(const [id,label] of [["home","概要"],["people","キャラ事典"],["episodes","コミュ事典"],["relationships","相互関係"],["addresses","呼称表"],["knowledge","根拠検索"],["collection","収集状況"]]){
      const a=link(label,viewUrl(id),"commu-tab");
      if(id===current){a.setAttribute("aria-current","page");a.className+=" active";}bar.append(a);
    }return bar;
  }
  const spoiler=()=>add($("div","commu-spoiler"),$("strong","","ネタバレあり"),$("span","","ゲーム内のストーリーを含みます。確認済みの根拠とAI候補を区別しています。"));
  const stat=(num,label,caption)=>add($("div","commu-stat"),$("span","commu-stat-label",label),$("strong","commu-stat-num",typeof num==="number"?fmt(num):num),$("small","",caption));
  function dashboard(current,title,description){
    app.replaceChildren();
    add(app,add($("header","commu-masthead"),add($("div","commu-masthead-inner"),$("p","commu-kicker","STORY LAB"),$("h1","",title),description?para(description):null),link("手帳トップ","../index.html","commu-home-link")),nav(current),spoiler());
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
    const n=booksFor(p.id).length,count=library.notes.filter(x=>x.characterIds.includes(p.id)).length;
    const a=link("",M.characterUrl(p.id),"commu-person-card");
    return add(a,charIcon(p.id),add($("div","commu-person-card-text"),$("strong","",p.name),$("small","",n?n+"本"+(count?"・考察"+count+"件":""):"情報収集待ち")),$("span","commu-person-arrow","›"));
  }
  function renderHome(){
    dashboard("home","ストーリー研究室","キャラとコミュから、学園の物語を読む。");
    const books=allBooks(),featured=catalog.categories.map(c=>books.find(b=>b.category===c.id)).filter(Boolean);
    const entry=(id,title,desc,count,icons)=>add(link("",viewUrl(id),"wiki-entry"),add($("div","wiki-entry-visual"),...icons.map(charIcon)),add($("div"),$("h2","",title),para(desc),$("span","wiki-entry-count",count)), $("span","wiki-entry-arrow","›"));
    add(app,add($("div","wiki-entry-grid"),
      entry("people","キャラ事典","性格・価値観、人物関係、呼称、登場コミュ",confirmedPeople().length+"人の記録",["saki","misuzu","temari"]),
      entry("episodes","コミュ事典","あらすじ、登場人物、発言と出典",books.length+"本の記録",["ume","kotone","lilja"])),

      section("人物から読む",add($("div","commu-people-grid compact"),...confirmedPeople().map(personCard)),link("人物事典を開く →",viewUrl("people"),"commu-more-link")),
      section("コミュを読む",add($("div","story-grid"),...featured.map(readingCard)),link("全"+books.length+"本を見る →",viewUrl("episodes"),"commu-more-link")),
      section("種類から探す",categoryCards()),
      section("発言・テーマから探す",add($("div","commu-panel"),para("呼称、家族、好み、価値観など、コミュを横断して出典を探せます。"),add($("div","commu-ref"),link("相互関係を調べる →",viewUrl("relationships"),"commu-primary-action"),link("呼称表 →",viewUrl("addresses")),link("根拠検索を開く →",viewUrl("knowledge"),"commu-primary-action"),link("画面のセリフを探す →",viewUrl("knowledge")+"&phrases=1","commu-source-link")))),
      section("自動収集",add($("div","commu-panel commu-status-compact"),add($("div"),$("strong","",inventory?.scan?.status==="complete"?"動画一覧を取得済み":"収集状況を確認中"),note("最新の実行 "+jst(runReport?.finishedAt)+" JST")),link("収集・解析状況を見る →",viewUrl("collection"),"commu-link"))));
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
  function renderEpisodes(initialCategory){
    dashboard("episodes","コミュ事典","コミュ名・登場人物・種類から探す。");
    const catSet=new Set(initialCategory?[initialCategory]:[]),personSet=new Set();
    const filters=$("section","commu-panel commu-filters");
    const search=$("input","commu-search");search.type="search";search.id="commu-search";search.placeholder="コミュ名・発言の要旨・人物・タグ";
    const label=$("label","commu-label","整理済みコミュを検索");label.htmlFor="commu-search";
    const list=$("div","story-grid"),bar=$("div","commu-result-bar");
    function paint(){
      const q=M.normalize(search.value);
      const manual=new Set(M.filterEpisodes(catalog,people,episodes,search.value).map(e=>e.id));
      const hits=allBooks().filter(b=>(!catSet.size||catSet.has(b.category))&&(!personSet.size||b.cast.some(id=>personSet.has(id)))&&
        (!q||manual.has(b.id)||[b.title,...b.cast.map(name),...b.notes.map(n=>n.title),...b.rows.flatMap(r=>[r.text,r.phrase,r.tone])].some(x=>M.normalize(x).includes(q))));
      bar.textContent=hits.length+"件 / 整理済み "+library.books.size+"件";
      list.replaceChildren(...(hits.length?hits.map(readingCard):[empty("この条件で整理済みのコミュはまだありません。")]));
    }
    const categoryGroup=add($("fieldset"),$("legend","","コミュの種類"),add($("div","commu-filter-row"),...catalog.categories.map(c=>choice(c.id,c.label,catSet,paint))));
    const personGroup=add($("fieldset"),$("legend","","登場・言及人物（根拠登録済み）"),add($("div","commu-filter-row"),...confirmedPeople().map(p=>choice(p.id,p.name,personSet,paint,true))));
    add(filters,label,search,categoryGroup,personGroup);
    search.addEventListener("input",paint);paint();
    add(app,initialCategory==="hatsuboshi"?timelineGuide():null,section("整理済みコミュ",filters,bar,list),renderQueue(initialCategory));
  }
  function renderPeople(){
    dashboard("people","キャラ事典","人物の背景・考え方・関係性を出典から読む。");
    const search=$("input","commu-search");search.type="search";search.placeholder="人物名・愛称を検索";search.setAttribute("aria-label","人物検索");
    const list=$("div","commu-people-grid"),bar=$("div","commu-result-bar");
    const paint=()=>{
      const q=M.normalize(search.value),all=[...people.characters].sort((a,b)=>booksFor(b.id).length-booksFor(a.id).length);
      const visible=all.filter(p=>!q||[p.name,...p.aliases].some(s=>M.normalize(s).includes(q)));
      bar.textContent=visible.length+"人 / 根拠付き情報あり "+confirmedPeople().length+"人";
      list.replaceChildren(...(visible.length?visible.map(personCard):[empty("該当する人物がいません。")]));
    };search.addEventListener("input",paint);paint();
    add(app,add($("div","commu-panel"),search,bar,list));
  }
  // Older indexes lack the speech/action distinction. Consult just this person's source files.
  async function restoreKinds(id){
    const books=booksFor(id).filter(b=>b.rows.some(r=>!r.episodeId&&!r.speechKind));
    await Promise.all(books.map(async b=>{
      const d=await optionalJSON("commu/drafts/"+encodeURIComponent(b.sourceVideoId)+".json");
      for(const r of b.rows){
        if(r.episodeId||r.speechKind)continue;
        const [,vid,k,i]=r.id.split(":");
        const e=d?.windows?.[k]?.evidence?.[i];
        if(vid===b.sourceVideoId&&e?.startSec===r.startSec&&e.endSec===r.endSec&&e.speaker===r.speakerName&&!e.reviewHold)
          r.speechKind=e.speechKind;
      }
    }));
  }
  async function renderPerson(id){
    await restoreKinds(id);
    const p=personMap.get(id),cs=M.characterClaims(episodes,id),view=M.perspective(library,id);
    const facts=cs.filter(x=>x.claim.kind!=="inference"),inferences=cs.filter(x=>x.claim.kind==="inference");
    const relationships=facts.filter(x=>x.claim.objectId&&x.claim.subjectId!==x.claim.objectId);
    const personalFacts=facts.filter(x=>!relationships.includes(x));
    dashboard("people",p.name,"");
    const profile=add($("div","commu-profile wiki-profile"),charIcon(id),add($("div"),
      meta($("span","",view.sources.length+"本の関連コミュ"),$("span","",view.notes.length+"件の整理"),$("span","",view.spoken.filter(hasPhrase).length+"件のセリフ候補")),
      p.legacyProfileVerified&&p.legacyId?link("キャラクタープロフィール →","idol.html?idol="+encodeURIComponent(p.legacyId)):null));
    const blocks=[];
    const put=(key,title,node)=>{if(!node)return;node.id="wiki-"+key;blocks.push({key,title,node});};
    const article=(title,items)=>section(title,add($("div","wiki-entries"),...items.map(insight)));
    const topics=[["values","性格・価値観"],["family","背景・過去"],["preferences","趣味・好み"],["relationship","人間関係"],["speech","話し方・口調"]];
    const notesByTopic=groupBy(view.notes,n=>n.topic);
    for(const [key,title] of topics){
      const items=notesByTopic.get(key)||[];
      if(items.length)put(key,title,article(title,items));
    }
    const other=view.notes.filter(n=>n.topic!=="address"&&!topics.some(([k])=>k===n.topic));
    if(other.length)put("other","その他の人物情報",article("その他の人物情報",other));
    const relations=add($("div","commu-relationship-grid"),...relationships.map(x=>{
      const c=x.claim,other=c.subjectId===id?c.objectId:c.subjectId;
      return add($("div","commu-relation-card"),add($("div","commu-relation-head"),personChip(other),$("span","commu-tag",c.topic)),claimCard(episodeMap.get(x.episodeId),c,true));
    }));
    if(relationships.length)put("claims","人物の関係性",section("人物の関係性",relations));
    if(personalFacts.length)put("facts","発言・描写から分かること",section("発言・描写から分かること",...personalFacts.map(x=>claimCard(episodeMap.get(x.episodeId),x.claim,true))));
    if(inferences.length)put("interpretation","個別コミュの考察",section("個別コミュの考察",...inferences.map(x=>claimCard(episodeMap.get(x.episodeId),x.claim,true))));
    if(view.sources.length){
      put("works","活動・変化の年表",section("活動・変化の年表",...view.sources.map(({book,rows})=>{
        const relevant=book.notes.filter(n=>n.characterIds.includes(id));
        return add($("article","wiki-timeline-event"),timelineMeta(book),add($("h3"),link(book.title,bookUrl(book))),...relevant.map(n=>para(n.summary)),add($("details","wiki-disclosure"),$("summary","",rows.length+"件の関連発言・描写"),dialogueTimeline(rows)));
      })));
      const records=characterStories(view,id);
      if(records){const disclosure=add($("details","wiki-disclosure"),$("summary","","発言・描写の記録を開く"),records);put("evidence","発言・描写",section("発言・描写",disclosure));}
    }
    const aliases=new Set([p.name,...p.aliases].map(M.normalize));
    const legacy=draftRows().filter(d=>d.processedSeconds>0&&!library.books.get(d.videoId)?.rows.some(r=>!r.episodeId)).flatMap(d=>{
      const refs=(d.participantRefs??[]).filter(r=>[r.speaker,r.target,r.mentioned].some(t=>aliases.has(M.normalize(t))));
      return refs.length?[add($("article","commu-panel"),badge("AI候補"),link(d.title,"story-lab.html?draft="+encodeURIComponent(d.videoId)),note(refs.length+"件の人物関連観察。人物設定や関係性の事実には集計しません。"),...refs.map(r=>link(M.time(r.startSec),M.videoUrl(d.videoId,r.startSec),"commu-link",true)))]:[];
    });
    if(legacy.length)put("legacy","その他の観察記録",section("その他の観察記録",...legacy));
    const personalConversations=[...(library.conversations||[]).filter(n=>n.characterIds.includes(id)),...(library.manualConversations||[]).filter(n=>n.characterIds.includes(id))];
    if(personalConversations.length)put("conversations","会話から分かる関係",section("会話から分かる関係",...personalConversations.map(n=>add($("div"),n.videoId?link(library.books.get(n.videoId).title,bookUrl(library.books.get(n.videoId))):null,conversationAnalysis(n)))));
    const pairLinks=[...new Set([...view.pairs.map(x=>x.id),...view.notes.flatMap(n=>n.characterIds.filter(x=>x!==id)),...personalConversations.flatMap(n=>n.characterIds.filter(x=>x!==id))])].filter(x=>personMap.has(x));
    const aside=add($("aside","wiki-sidebar"),add($("nav","wiki-toc"),$("h3","","目次"),...blocks.map(b=>link(b.title,"#wiki-"+b.key,"wiki-toc-link"))),
      pairLinks.length?add($("div","wiki-related"),$("h3","","関連人物"),...pairLinks.map(other=>add(link("",viewUrl("relationships")+"&from="+id+"&to="+other,"wiki-related-person"),charIcon(other),$("span","",name(other)),$("span","","›")))):null);
    const body=add($("div","wiki-article"),...blocks.map(b=>b.node),!view.sources.length?empty("まだ根拠付きの人物情報は登録されていません。"):null,
      link(p.name+"の根拠を検索 →",viewUrl("knowledge")+"&person="+encodeURIComponent(id),"commu-source-link"));
    add(app,link("← キャラ事典",viewUrl("people")),profile,add($("div","wiki-actions"),link("相互関係",viewUrl("relationships")+"&from="+id,"commu-primary-action"),link("呼称表",viewUrl("addresses"),"commu-source-link"),link("根拠検索",viewUrl("knowledge")+"&person="+id,"commu-source-link")),add($("div","wiki-layout"),aside,body));
    if(/^#wiki-[a-z]+$/.test(location.hash))requestAnimationFrame(()=>document.getElementById(location.hash.slice(1))?.scrollIntoView());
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
      return add($("article","commu-evidence"),add($("div","commu-timecol"),link(M.time(r.startSec),M.videoUrl(r.videoId,r.startSec),"commu-timestamp",true),$("small","","〜 "+M.time(r.endSec))),add($("div"),meta(statusBadge(r.verification),voiceBadge(r),ambiguity(r.ambiguity??curatedAmbiguity(r)),r.identityCorrection?badge("人物訂正・要再照合","partial"):null,categoryBadge(r.category),rateBadge(library.books.get(r.videoId))),link(r.title,detail(r),"commu-link"),r.speechKind==="action"&&!r.speakerId?badge("描写・選択肢"):speakerChip(r.speakerId,r.speakerName),wording(r),para(r.text),add($("div","story-people"),r.targetIds.length?$("small","","相手"):null,...r.targetIds.map(personChip),r.mentionedIds.length?$("small","","言及"):null,...r.mentionedIds.map(personChip)),note("作中時点: "+(r.storyTime||"未確認")+" ／ 場所: "+(r.location||"未確認")),tags(r.topics.map(t=>index.topics.find(x=>x.id===t)?.label).filter(Boolean))));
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
    dashboard("relationships","人物の相互関係","二人それぞれの発言や行動から、相手に対する認識を比較する。");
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
      const cards=result.directions.map(d=>add($("article","story-insight story-direction"),add($("div","story-direction-head"),personChip(d.from),$("span","","→"),personChip(d.to)),
        $("h3","","相手への見方・関わり方"),
        ...((d.summaries.length||result.sources.some(s=>s.scenes.some(n=>n.directions.some(x=>x.subjectId===d.from&&x.objectId===d.to)))||result.manual.some(n=>n.directions.some(x=>x.subjectId===d.from&&x.objectId===d.to)))?[...d.summaries.map(x=>add($("div","story-direction-note"),meta(badge("AI候補")),x.note.context?note(x.note.context):null,para(x.summary),referenceList(x.refs))),...result.sources.flatMap(s=>s.scenes.flatMap(n=>n.directions.filter(x=>x.subjectId===d.from&&x.objectId===d.to).map(x=>add($("div","story-direction-note"),para(x.summary),referenceList(x.refs))))),...result.manual.flatMap(n=>n.directions.filter(x=>x.subjectId===d.from&&x.objectId===d.to).map(x=>add($("div","story-direction-note"),para(x.summary),note(n.source.label))))]:[empty("この方向の整理はまだありません。")]),
        meta($("span","",d.about.length+"件の言及"),$("span","",d.direct.length+"件の対話"))));
      body.replaceChildren(
        section("コミュ別の会話と関係性",...(result.sources.length?result.sources.map(({book,scenes,rows})=>add($("article","wiki-timeline-event"),timelineMeta(book),add($("h3"),link(book.title,bookUrl(book))),...scenes.map(conversationAnalysis),rows.length?add($("div"),$("h4","","その他の会話記録"),dialogueTimeline(rows)):null)):result.manual.length?[]:[empty("この二人の確認できた発言はまだありません。")])),
        result.manual.length?section("提供されたゲーム画面の根拠",...result.manual.map(conversationAnalysis)):$("div"),
        add($("div","story-pair-grid"),...cards),
        link("呼称表を見る →",viewUrl("addresses"),"commu-more-link"),
        result.notes.length?section("二人に関連する考察",add($("div","story-grid"),...result.notes.map(insight))):null||$("div"));
    }
    [a,b].forEach(x=>x.el.addEventListener("change",paint));
    add(app,add($("div","commu-panel story-select-row"),a.node,b.node),body);paint();
  }
  function renderAddresses(params){
    dashboard("addresses","人物別の呼称表","縦が呼ぶ人、横が呼ばれる人。根拠のある呼称を比較する。");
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
    const rows=inventoryRows(),drafts=draftRows(),seconds=drafts.reduce((n,d)=>n+(d.processedSeconds??0),0);
    const diagnosticLabel=v=>({passed:"成功",failed:"失敗",started:"実行中",response_unverified:"応答のみ確認",response_accepted:"入力応答あり"}[v]??"未実行");
    add(app,add($("div","commu-stats"),stat(rows.length,"コミュ候補","本編のみ"),stat(drafts.length,"解析試行","失敗を含む"),stat(drafts.filter(d=>d.processedSeconds>0).length,"解析済み動画","部分解析を含む"),stat(M.time(seconds),"処理時間の合計","未確認箇所を含む")),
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
        ...(runReport?.errors??[]).map(e=>add($("div","commu-gap"),link("解析エラーの記録："+M.time(e.startSec),"story-lab.html?draft="+encodeURIComponent(e.videoId)),note(e.reason))))),
      section("種類別の収集状況",categoryCards()),
      section("収集元",add($("div","commu-panel"),link(catalog.sources[0].name,catalog.sources[0].url,"commu-source-link",true),note("表示・解析は分類済みコミュ本編のみ。切り抜き・未分類は対象外。"))),
      link("全動画候補を確認 →",viewUrl("episodes")+"#inventory","commu-primary-action"));
  }
  function renderQueue(initialCategory=null){
    const area=$("div","commu-panel commu-queue");
    if(!inventory){add(area,note("動画一覧の取得結果がありません。"));return section("動画候補",area);}
    const rows=inventoryRows(),draftMap=new Map(draftRows().map(d=>[d.videoId,d])),curated=new Map(catalog.episodes.map(e=>[e.sourceVideoId,e]));
    add(area,note("コミュ候補 "+fmt(rows.length)+"本（切り抜き・未分類は対象外）"));
    const search=$("input","commu-search");search.type="search";search.placeholder="動画名・タイトルで検索";search.setAttribute("aria-label","収集動画名で検索");
    const list=$("div","commu-list"),count=$("div","commu-result-bar");let limit=20;
    const cats=new Set(initialCategory?[initialCategory]:[]), states=new Set();
    const more=$("button","commu-source-link commu-more","さらに表示");more.type="button";
    const choices=(title,opts,set)=>add($("fieldset"),$("legend","",title),add($("div","commu-filter-row"),...opts.map(([id,label])=>choice(id,label,set,()=>{limit=20;paint();}))));
    const categoryFilter=choices("動画の分類",catalog.categories.map(c=>[c.id,c.label+" "+fmt(rows.filter(v=>v.category===c.id).length)]),cats);
    const statusFilter=choices("解析状態",[["not_started","未試行"],["attempted","解析試行あり"],["processed","一部以上解析済み"],["needs_recheck","要再確認"]],states);
    const paint=()=>{const q=M.normalize(search.value);const matches=rows.filter(v=>{
      if(q&&!M.normalize(v.title).includes(q))return false;
      if(cats.size&&!cats.has(v.category))return false;
      const d=draftMap.get(v.videoId),vs=[d?"attempted":"not_started"];
      if(d?.processedSeconds>0)vs.push("processed");
      if(d?.gapCount>0)vs.push("needs_recheck");
      return !states.size||vs.some(s=>states.has(s));
    });
    count.textContent=fmt(matches.length)+"本 / "+fmt(rows.length)+"本";
    list.replaceChildren(...(matches.length?matches.slice(0,limit).map(v=>{
      const d=draftMap.get(v.videoId),saved=curated.get(v.videoId),status=saved?"部分整理あり":!d?"未試行":d.processedSeconds>0?"AI解析候補":"解析未成功";
      const titleLink=link(v.title,saved?M.detailUrl(saved.id):"story-lab.html?draft="+encodeURIComponent(v.videoId),"commu-queue-title");
      return add($("article","commu-queue-item"),add($("div","commu-queue-body"),meta(badge(categoryName(v.category)),badge(status,d&&d.processedSeconds===0?"partial":""),$("span","",M.time(v.durationSeconds))),add($("h3",""),titleLink),
        note((v.publishedAt?.slice(0,10)??"公開日不明")+(d?" ／ 処理合計 "+M.time(d.processedSeconds??0)+" ／ 要確認 "+d.gapCount+"区間":""))),
        add($("div","commu-queue-actions"),link("原動画 ↗",M.videoUrl(v.videoId),"commu-source-link",true),link(saved?"コミュを読む":"記録を見る",saved?M.detailUrl(saved.id):"story-lab.html?draft="+encodeURIComponent(v.videoId),"commu-source-link")));}):[empty("該当する動画候補がありません。")]));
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
      add(app,link("← コミュ一覧",viewUrl("episodes")),add($("div","commu-panel"),meta(badge(categoryName(v?.category)),badge("未解析","partial")),para("この動画の発言・描写・関係性はまだ解析されていません。"),v?note("公開 "+(v.publishedAt?.slice(0,10)??"不明")+" ／ "+M.time(v.durationSeconds)):null,link("原動画を見る ↗",M.videoUrl(id),"commu-source-link",true)),section("発言・映像の観察候補",empty("解析が進むとここに出典付き情報が表示されます。")));return;
    }
    document.title=(d.title||v?.title||"コミュ")+"｜ストーリー研究室";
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
    renderReader({title:book?.title||d.title||v?.title||"コミュ",summary:book?.summary,videoId:id,category:d.category??v?.category,
      rows,notes:readerAnnotations(book,null),mode:"draft",cast:book?.cast||[],sourceBadge:badge("AI候補","partial"),duration:d.durationSeconds,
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
    const p=new URLSearchParams(location.search),id=p.get("commu"),character=p.get("character")==="shika"?"shuka":p.get("character");
    const [index,analysis,corrections,releases]=await Promise.all([optionalJSON("commu/knowledge-index.json"),optionalJSON("commu/knowledge-notes.json"),optionalJSON("commu/identity-corrections.json"),optionalJSON("commu/release-dates.json")]);
    identityRules=corrections?.rules||[];
    library=M.organize(catalog,people,index,analysis,draftRows(),new Set(inventoryRows().map(v=>v.videoId)),identityRules,releases?.videos||{});
    if(p.has("draft")){
      await renderDraft(p.get("draft"));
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
      if(v==="episodes")renderEpisodes(p.get("category"));
      else if(v==="people")renderPeople();
      else if(v==="relationships")renderRelationships(p);
      else if(v==="addresses")renderAddresses(p);
      else if(v==="knowledge")await renderKnowledge(p);
      else if(v==="collection")renderCollection();
      else renderHome();
      if(location.hash)requestAnimationFrame(()=>document.getElementById(location.hash.slice(1))?.scrollIntoView());
    }
  }
  main().catch(error=>{app.replaceChildren(hero("ストーリー研究室","データを読み込めませんでした。"),para(error.message,"commu-error"),link("一覧を再読み込み","story-lab.html"));});
})();
