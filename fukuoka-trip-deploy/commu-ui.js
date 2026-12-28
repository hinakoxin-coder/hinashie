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
    return add($("div","commu-wording"),$("span","",phraseKinds[e.phraseKind]+" · "+(e.wordingBasis==="screen_only"?"画面のみ":"画面＋音声")+" · AI候補"),$("strong","",e.phrase),audio,e.tone?note(e.tone):null);
  }
  const eligible=v=>v.commuEligible===true||(v.commuEligible==null&&catalog?.categories.some(c=>c.id===v.category)&&!v.possibleClip&&!/切り抜き|shorts|ショート|パロディ|名場面|反応集|ホーム会話/i.test(v.title??"")&&(v.durationSeconds==null||v.durationSeconds>=90)&&v.availability==="public");
  const link=(label,url,css="commu-link",external=false)=>{const a=$("a",css,label);a.href=url;if(external){a.target="_blank";a.rel="noopener noreferrer";}return a;};
  const fetchJSON=async path=>{const r=await fetch(path+"?v=13",{cache:"no-cache"});if(!r.ok)throw Error("HTTP "+r.status+" – "+path);return r.json();};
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
  const gapLabels={temporary_unavailable:"APIの一時的なエラー・再試行待ち",quota_or_rate_limit:"無料枠・レート制限・再試行待ち",not_processed:"未解析",coverage_missing_or_duplicate:"区間の記録欠落",frames_unconfirmed:"画面未確認",audio_unconfirmed:"音声未確認",dialogue_uncertain:"発言有無未確認",dialogue_without_evidence:"発言の根拠が不足",speaker_unconfirmed:"話者未確認",wording_unconfirmed:"セリフ照合未完了",model_uncertainty:"AI判定保留",model_note:"モデルからの注意",invalid_evidence_range_or_shape:"無効な証拠",dialogue_conflict:"発言判定の矛盾"};
  const gapCard=(videoId,g)=>add($("div","commu-gap"),link(M.time(g.startSec)+" – "+M.time(g.endSec),M.videoUrl(videoId,g.startSec),"commu-timestamp",true),para(g.reasons.map(r=>gapLabels[r]??r).join("／"),"commu-note"));
  const sourceLabels={caption_only:"字幕のみ",screen_audio_agree:"画面と音声の一致（AI判定）",screen_only:"画面のみ",audio_only:"音声のみ",conflict:"不一致",unclear:"未確認",not_applicable:"対象外"};
  const speakerLabels={screen_label:"画面の話者名",voice_only:"音声から推定",audio_only:"音声から推定",screen_audio_agree:"画面・音声の一致",unclear:"不明",not_applicable:"対象外"};
  const visualLabels={not_rechecked:"再照合未実施",observed:"観察記録あり",unclear:"不明",unavailable:"取得不可"};
  const name=id=>personMap.get(id)?.name??"不明";
  const categoryName=id=>catalog.categories.find(c=>c.id===id)?.label??"分類保留";
  const personLink=id=>personMap.has(id)?link(name(id),M.characterUrl(id),"commu-person"):$("span","commu-tag","不明");
  const evidenceLink=(epId,e)=>link(M.time(e.startSec),M.detailUrl(epId)+"#evidence-"+e.id);
  function evidenceCard(ep,e){
    const el=$("article","commu-evidence");el.id="evidence-"+e.id;
    const time=add($("div","commu-timecol"),link(M.time(e.startSec),M.videoUrl(ep.source.videoId,e.startSec),"commu-timestamp",true),$("small","", "〜 "+M.time(e.endSec)),$("small","","原動画 ↗"));
    const body=$("div");
    add(body,meta(statusBadge(e.verification),voiceBadge({wordingBasis:e.sourceSignals?.wording}),ambiguity(curatedAmbiguity(e)),$("span","",e.kind==="recollection"?"回想・会話":e.kind==="action"?"行動":"発言要旨")),$("h3","",e.scene),
      add($("div","commu-tags"),personLink(e.speakerId??"unknown"),...e.targetIds.map(id=>personLink(id))),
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
      add($("div","commu-ref"),$("span","","根拠: "),...c.evidenceIds.map(id=>ep.evidence.find(e=>e.id===id)).filter(Boolean).map(e=>evidenceLink(ep.id,e))));
    return box;
  }
  async function renderDetail(item,ep){
    document.title=item.title+"｜ストーリー研究室";
    app.replaceChildren();
    const header=add($("header","commu-detail-head"),link("← コミュ一覧","story-lab.html?view=episodes"),meta(badge(categoryName(item.category)),statusBadge(item.reviewStatus)), $("h1","",item.title),para(item.summary,"commu-subtitle"));
    const source=add($("div","commu-panel"),$("h2","","出典"),para(ep.source.title),meta($("span","",ep.source.channelName),$("span","","公開 "+ep.source.publishedDate),$("span","",M.time(ep.source.durationSeconds))),
      link("元動画を見る ↗",M.videoUrl(ep.source.videoId),"commu-source-link",true),
      badge("原映像の再確認待ち","partial"));
    const draft=await optionalJSON("commu/drafts/"+ep.source.videoId+".json");
    const excerpts=observations(draft).map(({e})=>e).filter(hasPhrase).sort((a,b)=>a.startSec-b.startSec);
    const phraseList=$("div","commu-list");
    const phraseSection=excerpts.length?section("セリフ・言い回し",phraseList):null;
    const persons=add($("div","commu-panel"),$("h2","","登場・言及人物"),add($("div","commu-tags"),...item.characterIds.map(personChip)),item.mentionedIds.length?add($("div","commu-tags"),$("span","commu-note","言及のみ"),...item.mentionedIds.map(personLink)):null,note("話者・場所・作中時点は根拠が不十分な場合、未確認として扱います。"));
    const facts=ep.claims.filter(c=>c.kind!=="inference"),interpretations=ep.claims.filter(c=>c.kind==="inference");
    const right=add($("aside"),source,draft?coveragePanel(draft,ep.source.videoId,observations(draft)):null,section("再確認が必要な区間",add($("div","commu-panel"),badge("要再確認 "+ep.coverage.gaps.length+"区間","partial"),link("自動解析の記録を開く","story-lab.html?draft="+encodeURIComponent(ep.source.videoId)))),section("登場人物・関係",persons),section("発言から整理した情報",...facts.map(c=>claimCard(ep,c))),section("AI考察",...interpretations.map(c=>claimCard(ep,c))),section("確認・訂正履歴",add($("div","commu-panel"),...ep.corrections.map(c=>add($("div"),note(c.date),para(c.note))))));
    const sorted=[...ep.evidence].sort((a,b)=>a.startSec-b.startSec);
    const search=$("input","commu-search");search.type="search";search.placeholder="このコミュの発言・人物・タグを検索";search.setAttribute("aria-label","コミュ内検索");
    const list=$("div","commu-list"),count=$("div","commu-result-bar");
    const paint=()=>{
      const q=M.normalize(search.value);const matches=sorted.filter(e=>!q||[e.paraphrase,e.scene,name(e.speakerId),...e.targetIds.map(name),...e.mentionedIds.map(name),...e.tags].some(s=>M.normalize(s).includes(q)));
      const lines=excerpts.filter(e=>!q||[e.speaker,e.target,e.phrase,e.tone,e.audioCue,e.audioSummary,phraseKinds[e.phraseKind]].some(t=>M.normalize(t).includes(q)));
      if(phraseSection){
        phraseSection.hidden=!lines.length;
        phraseList.replaceChildren(...lines.map(e=>add($("div","commu-panel"),meta(link(M.time(e.startSec),M.videoUrl(ep.source.videoId,e.startSec),"commu-timestamp",true),$("strong","",e.speaker)),wording(e))));
      }
      count.textContent=matches.length+"件の根拠（部分抽出）"+(lines.length?" ／ セリフ "+lines.length+"件":"");
      list.replaceChildren(...(matches.length?matches.map(e=>evidenceCard(ep,e)):[empty("該当する発言がありません。")]));
    };
    search.addEventListener("input",paint);paint();
    const left=section("出典付きタイムライン",search,count,phraseSection,list);
    add(app,header,nav("episodes"),spoiler(),add($("div","commu-detail-overview"),stat(ep.evidence.length,"登録した根拠","発言・描写の部分抽出"),stat(facts.length,"整理情報","作中の発言・認識等"),stat(ep.coverage.gaps.length,"要確認区間","音声・映像・話者の確認")),add($("div","commu-detail-grid"),left,right));
    if(location.hash){requestAnimationFrame(()=>document.getElementById(location.hash.slice(1))?.scrollIntoView());}
  }
  const viewUrl=(v)=>"story-lab.html?view="+v;
  const inventoryRows=()=>(inventory?.videos??[]).filter(eligible);
  const draftRows=()=>runReport?.drafts??[];
  const jst=value=>{const date=new Date(value);return value&&!Number.isNaN(date.getTime())?new Intl.DateTimeFormat("ja-JP",{timeZone:"Asia/Tokyo",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).format(date):"未取得";};
  const fmt=n=>Number(n).toLocaleString("ja-JP");
  const evidenceCount=()=>episodes.reduce((n,e)=>n+e.evidence.length,0);
  const confirmedPeople=()=>people.characters.filter(p=>M.characterClaims(episodes,p.id).length>0);
  const charIcon=id=>{
    const p=personMap.get(id), img=(window.HATSUBOSHI_CAST??[]).find(c=>M.normalize(c.role.replace(/ 役$/,""))===M.normalize(p?.name))?.characterIcon;
    const el=$("span","commu-avatar");
    if(img&&/^tier-assets\/idol-[a-z0-9_-]+\.(png|jpg|webp)$/.test(img)){
      const picture=$("img");picture.src=img;picture.alt="";picture.loading="lazy";picture.addEventListener("error",()=>el.replaceChildren($("span","",p.name.slice(0,1))));el.append(picture);
    }else el.append($("span","",p?.name.slice(0,1)??"？"));
    return el;
  };
  const personChip=id=>add(link("",M.characterUrl(id),"commu-person-chip"),charIcon(id),$("span","",name(id)));
  const categoryMeta={hatsuboshi:["初星","学校生活・メインストーリー"],affection:["親愛度","アイドルとPの物語"],event:["イベント","季節・公演・特別企画"],music:["楽曲","新曲制作や楽曲の背景"],support:["サポート","日常・仲間との交流"],unknown:["分類保留","出典やコミュ種別が未確定"]};
  function nav(current){
    const bar=$("nav","commu-tabs");bar.setAttribute("aria-label","ストーリー研究室");
    for(const [id,label] of [["home","概要"],["episodes","コミュ一覧"],["people","人物事典"],["knowledge","根拠検索"],["collection","収集状況"]]){
      const a=link(label,viewUrl(id),"commu-tab");
      if(id===current){a.setAttribute("aria-current","page");a.className+=" active";}bar.append(a);
    }return bar;
  }
  const spoiler=()=>add($("div","commu-spoiler"),$("strong","","ネタバレあり"),$("span","","ゲーム内のストーリーを含みます。確認済みの根拠とAI候補を区別しています。"));
  const stat=(num,label,caption)=>add($("div","commu-stat"),$("span","commu-stat-label",label),$("strong","commu-stat-num",fmt(num)),$("small","",caption));
  function dashboard(current,title,description){
    app.replaceChildren();
    add(app,add($("header","commu-masthead"),add($("div","commu-masthead-inner"),$("p","commu-kicker","STORY LAB"),$("h1","",title),para(description)),link("手帳トップ","../index.html","commu-home-link")),nav(current),spoiler());
  }
  function listCard(e){
    const d=episodeMap.get(e.id);
    return add(link("",M.detailUrl(e.id),"commu-card commu-feature-card"),
      add($("div","commu-feature-copy"),meta(badge(categoryName(e.category)),statusBadge(e.reviewStatus),$("span","",M.time(e.durationSeconds))),
        $("h2","commu-card-title",e.title),para(e.summary),
        add($("div","commu-avatars"),...e.characterIds.map(id=>{const avatar=charIcon(id);avatar.title=name(id);return avatar;})),
        meta($("span","",d.evidence.length+"件の根拠"),$("span","","公開 "+e.publishedDate))),
      add($("div","commu-feature-end"),$("span","commu-primary-action","コミュを読む →")));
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
    const cs=M.characterClaims(episodes,p.id),n=cs.length;
    const a=link("",M.characterUrl(p.id),"commu-person-card");
    return add(a,charIcon(p.id),add($("div","commu-person-card-text"),$("strong","",p.name),$("small","",n?fmt(n)+"件の根拠付き情報":"情報収集待ち")),$("span","commu-person-arrow","›"));
  }
  function renderHome(){
    dashboard("home","ストーリー研究室","コミュを読み、発言の根拠をたどり、アイドルのことを知る。");
    const analyzed=draftRows().filter(d=>d.processedSeconds>0).length;
    add(app,add($("div","commu-stats"),stat(catalog.episodes.length,"整理済みコミュ","部分整理を含む"),stat(evidenceCount(),"登録した根拠","出典時刻あり"),stat(inventoryRows().length,"収集動画候補","切り抜き・未分類を除外"),stat(analyzed,"自動解析した動画","AI候補を含む")),
      section("コミュを読む",...catalog.episodes.slice(0,3).map(listCard),catalog.episodes.length===0?empty("まだ整理済みのコミュがありません。"):null,link("すべてのコミュを見る →",viewUrl("episodes"),"commu-more-link")),
      ...(!analyzed?[]:[section("自動解析したコミュ",...draftRows().filter(d=>d.processedSeconds>0).sort((a,b)=>(b.updatedAt??"").localeCompare(a.updatedAt??"")).slice(0,4).map(d=>add($("div","commu-panel"),meta(badge(categoryName(d.category)),badge("AI候補","partial"),$("span","",M.time(d.processedSeconds)+" / "+M.time(d.durationSeconds))),link(d.title,"story-lab.html?draft="+encodeURIComponent(d.videoId),"commu-link"))))]),
      section("種類から探す",categoryCards()),
      section("発言・テーマから探す",add($("div","commu-panel"),para("呼称、家族、好み、価値観など、コミュを横断して出典を探せます。"),add($("div","commu-ref"),link("根拠検索を開く →",viewUrl("knowledge"),"commu-primary-action"),link("画面のセリフを探す →",viewUrl("knowledge")+"&phrases=1","commu-source-link")))),
      section("人物から探す",add($("div","commu-people-grid compact"),...confirmedPeople().map(personCard)),link("人物事典を開く →",viewUrl("people"),"commu-more-link")),
      section("自動収集",add($("div","commu-panel commu-status-compact"),add($("div"),$("strong","",inventory?.scan?.status==="complete"?"動画一覧を取得済み":"収集状況を確認中"),note("最新の実行 "+jst(runReport?.finishedAt)+" JST")),link("収集・解析状況を見る →",viewUrl("collection"),"commu-link"))));
  }
  function choice(value,label,set,onChange){
    const input=$("input");input.type="checkbox";input.value=value;input.checked=set.has(value);
    input.addEventListener("change",()=>{if(input.checked)set.add(value);else set.delete(value);onChange();});
    return add($("label","commu-choice"),input,$("span","",label));
  }
  function renderEpisodes(initialCategory){
    dashboard("episodes","コミュ一覧","整理済みコミュと、今後解析する動画候補を探す。");
    const catSet=new Set(initialCategory?[initialCategory]:[]),personSet=new Set();
    const filters=$("section","commu-panel commu-filters");
    const search=$("input","commu-search");search.type="search";search.id="commu-search";search.placeholder="コミュ名・発言の要旨・人物・タグ";
    const label=$("label","commu-label","整理済みコミュを検索");label.htmlFor="commu-search";
    const list=$("div","commu-list"),bar=$("div","commu-result-bar");
    function paint(){
      const hits=M.filterEpisodes(catalog,people,episodes,search.value,[...catSet],[...personSet]);
      bar.textContent=hits.length+"件 / 整理済み "+catalog.episodes.length+"件";
      list.replaceChildren(...(hits.length?hits.map(listCard):[empty("この条件で整理済みのコミュはまだありません。")]));
    }
    const categoryGroup=add($("fieldset"),$("legend","","コミュの種類"),add($("div","commu-filter-row"),...catalog.categories.map(c=>choice(c.id,c.label,catSet,paint))));
    const personGroup=add($("fieldset"),$("legend","","登場・言及人物（根拠登録済み）"),add($("div","commu-filter-row"),...confirmedPeople().map(p=>choice(p.id,p.name,personSet,paint))));
    add(filters,label,search,categoryGroup,personGroup);
    search.addEventListener("input",paint);paint();
    add(app,section("整理済みコミュ",filters,bar,list),renderQueue(initialCategory));
  }
  function renderPeople(){
    dashboard("people","人物事典","実際の発言・描写を起点に、性格や関係性を整理する。");
    const search=$("input","commu-search");search.type="search";search.placeholder="人物名・愛称を検索";search.setAttribute("aria-label","人物検索");
    const list=$("div","commu-people-grid"),bar=$("div","commu-result-bar");
    const paint=()=>{
      const q=M.normalize(search.value),all=[...people.characters].sort((a,b)=>Number(M.characterClaims(episodes,b.id).length>0)-Number(M.characterClaims(episodes,a.id).length>0));
      const visible=all.filter(p=>!q||[p.name,...p.aliases].some(s=>M.normalize(s).includes(q)));
      bar.textContent=visible.length+"人 / 根拠付き情報あり "+confirmedPeople().length+"人";
      list.replaceChildren(...(visible.length?visible.map(personCard):[empty("該当する人物がいません。")]));
    };search.addEventListener("input",paint);paint();
    add(app,add($("div","commu-panel"),search,bar,list));
  }
  async function renderPerson(id){
    const p=personMap.get(id),cs=M.characterClaims(episodes,id),related=catalog.episodes.filter(e=>e.characterIds.includes(id)||e.mentionedIds.includes(id));
    // Old reports without the compact participant index can still expose their observations.
    const aliases=new Set([p.name,...p.aliases].map(M.normalize));
    const candidates=await Promise.all(draftRows().filter(d=>d.processedSeconds>0).map(async d=>{
      let refs=d.participantRefs;
      if(!Array.isArray(refs)&&/^[A-Za-z0-9_-]{11}$/.test(d.videoId)){
        const full=await optionalJSON("commu/drafts/"+d.videoId+".json");
        refs=Object.values(full?.windows??{}).flatMap(w=>w.evidence??[]);
      }
      const matched=(refs??[]).filter(r=>[r.speaker,r.target,r.mentioned].some(n=>aliases.has(M.normalize(n))));
      return matched.length?{...d,matched}:null;
    }));
    const ai=candidates.filter(Boolean);
    const aiCards=ai.map(d=>add($("article","commu-claim"),meta(badge("AI候補","partial"),$("span","",d.matched.length+"件の人物関連観察")),link(d.title??"解析記録","story-lab.html?draft="+encodeURIComponent(d.videoId)),add($("div","commu-ref"),...d.matched.map(r=>link(M.time(r.startSec),M.videoUrl(d.videoId,r.startSec),"commu-link",true)))));
    const facts=cs.filter(x=>x.claim.kind!=="inference"),inferences=cs.filter(x=>x.claim.kind==="inference");
    const relationships=facts.filter(x=>x.claim.objectId&&x.claim.subjectId!==x.claim.objectId);
    const personalFacts=facts.filter(x=>!relationships.includes(x));
    dashboard("people",p.name,"コミュから確認した人物情報");
    const profile=add($("div","commu-profile"),charIcon(id),add($("div"),$("h2","",p.name),meta(badge(cs.length?"根拠付き情報あり":"情報収集待ち"),$("span","",related.length+"コミュ"),$("span","",cs.length+"件の整理情報")),note("現在の収集範囲に基づきます。人物の全設定を示すものではありません。"),p.legacyProfileVerified&&p.legacyId?link("既存キャラページ →","idol.html?idol="+encodeURIComponent(p.legacyId)):null));
    const relations=add($("div","commu-relationship-grid"),...relationships.map(x=>{
      const c=x.claim,other=c.subjectId===id?c.objectId:c.subjectId;
      return add($("div","commu-relation-card"),add($("div","commu-relation-head"),personChip(other),$("span","commu-tag",c.topic)),claimCard(episodeMap.get(x.episodeId),c,true));
    }));
    add(app,link("← 人物事典に戻る",viewUrl("people")),profile,
      section("人物の関係性",relationships.length?relations:empty("確認できた関係性はまだありません。")),
      section("発言・特徴を調べる",link(p.name+"の発言・呼称・価値観など →",viewUrl("knowledge")+"&person="+encodeURIComponent(id),"commu-primary-action")),
      section("発言・描写から分かること",...(personalFacts.length?personalFacts.map(x=>claimCard(episodeMap.get(x.episodeId),x.claim,true)):[empty("まだ根拠付きの人物情報は登録されていません。")])),
      section("AIによる観察候補",note("話者・相手・言及欄の登録名と一致した記録。人手確認前のため、人物設定や関係性の事実には集計しません。"),...(aiCards.length?aiCards:[empty("この人物の関連観察候補はまだありません。")])),
      section("考察",...(inferences.length?inferences.map(x=>claimCard(episodeMap.get(x.episodeId),x.claim,true)):[empty("考察はまだ登録されていません。")])),
      section("登場・言及コミュ",...(related.length?related.map(listCard):[empty("今後のコミュ収集で追加します。")])));
  }
  async function renderKnowledge(params){
    dashboard("knowledge","根拠検索","コミュを横断して発言・描写・呼称・人物の関わりを調べる。");
    const [index,analysis]=await Promise.all([optionalJSON("commu/knowledge-index.json"),optionalJSON("commu/knowledge-notes.json")]);
    if(!index){add(app,empty("根拠索引はまだ生成されていません。"));return;}
    const rows=index.rows??[],rowMap=M.byId(rows);
    const search=$("input","commu-search");search.type="search";search.setAttribute("aria-label","発言やテーマを検索");search.placeholder="例：練習、昼寝、信頼、家族";search.value=params.get("q")??"";
    const personSet=new Set(personMap.has(params.get("person"))?[params.get("person")]:[]), topicSet=new Set(index.topics.some(t=>t.id===params.get("topic"))?[params.get("topic")]:[]);
    const wordingSet=new Set(params.get("phrases")==="1"?["quotes"]:[]);
    const roleSet=new Set(),list=$("div","commu-list"),bar=$("div","commu-result-bar"),notes=$("div","commu-list"),limitStep=30;let limit=limitStep;
    const more=$("button","commu-source-link","さらに表示");more.type="button";
    const roles=[["speaker","発言者"],["target","会話相手"],["mention","言及された人物"]];
    const personIds=r=>[...(!roleSet.size||roleSet.has("speaker")?[r.speakerId]:[]),...(!roleSet.size||roleSet.has("target")?r.targetIds:[]),...(!roleSet.size||roleSet.has("mention")?r.mentionedIds:[])];
    const detail=r=>r.episodeId?M.detailUrl(r.episodeId)+"#"+r.anchor:"story-lab.html?draft="+encodeURIComponent(r.videoId)+"#line-"+r.startSec;
    function matches(r){
      const query=M.normalize(search.value);
      if(wordingSet.size&&!hasPhrase(r))return false;
      if(topicSet.size&&!r.topics.some(t=>topicSet.has(t)))return false;
      if(personSet.size&&!personIds(r).some(id=>personSet.has(id)))return false;
      const searchFields=[r.text,r.title,r.scene,r.phrase,r.tone,r.audioCue,r.audioSummary,phraseKinds[r.phraseKind],r.speakerName,r.targetName,r.mentionedName,r.storyTime,r.location,...r.tags,...r.topics.map(t=>index.topics.find(x=>x.id===t)?.label),...[r.speakerId,...r.targetIds,...r.mentionedIds].flatMap(id=>{const p=personMap.get(id);return p?[p.name,...p.aliases]:[];})];
      return !query||searchFields.some(f=>M.normalize(f).includes(query));
    }
    function card(r){
      return add($("article","commu-evidence"),add($("div","commu-timecol"),link(M.time(r.startSec),M.videoUrl(r.videoId,r.startSec),"commu-timestamp",true),$("small","","〜 "+M.time(r.endSec))),add($("div"),meta(statusBadge(r.verification),voiceBadge(r),ambiguity(r.ambiguity??curatedAmbiguity(r)),badge(categoryName(r.category)),$("span","",r.publishedDate?"公開 "+r.publishedDate:"公開日不明")),link(r.title,detail(r),"commu-link"),$("h3","",r.speakerId?name(r.speakerId):r.speakerName||"話者未確認"),wording(r),para(r.text),note("相手: "+(r.targetIds.map(name).join("、")||r.targetName||"未確認")+" ／ 言及: "+(r.mentionedIds.map(name).join("、")||r.mentionedName||"未確認")),note("作中時点: "+(r.storyTime||"未確認")+" ／ 場所: "+(r.location||"未確認")),tags(r.topics.map(t=>index.topics.find(x=>x.id===t)?.label).filter(Boolean))));
    }
    function paint(){
      const hits=rows.filter(matches).sort((a,b)=>(b.publishedDate??"").localeCompare(a.publishedDate??"")||a.startSec-b.startSec),ids=new Set(hits.map(r=>r.id));
      bar.textContent=fmt(hits.length)+"件 / "+fmt(rows.length)+"件の根拠候補（重なりを含む）";
      list.replaceChildren(...(hits.length?hits.slice(0,limit).map(card):[empty("この条件の根拠はまだ収録されていません。該当する描写が存在しないという意味ではありません。")]));
      more.hidden=hits.length<=limit;
      // Interpretations remain separate, and only current, exact evidence fingerprints are allowed.
      const valid=(analysis?.entries??[]).filter(n=>n.evidenceRefs?.length&&n.evidenceRefs.every(ref=>rowMap.get(ref.id)?.fingerprint===ref.fingerprint)&&n.evidenceRefs.some(ref=>ids.has(ref.id)));
      notes.replaceChildren(...(valid.length?valid.map(n=>add($("article","commu-claim inference"),meta(badge("AI整理・原映像要確認","partial")), $("h3","",n.title),para(n.summary),add($("div","commu-ref"),...n.evidenceRefs.map(ref=>{const r=rowMap.get(ref.id);return link(r.title+" "+M.time(r.startSec),detail(r));})))):[empty("この条件のAI整理はまだありません。下の根拠を確認できます。")]));
    }
    const change=()=>{limit=limitStep;paint();};search.addEventListener("input",change);more.addEventListener("click",()=>{limit+=limitStep;paint();});
    const filters=add($("div","commu-panel commu-filters"),search,choice("quotes","画面のセリフあり",wordingSet,change),add($("fieldset"),$("legend","","テーマ"),add($("div","commu-filter-row"),...index.topics.map(t=>choice(t.id,t.label,topicSet,change)))),add($("fieldset"),$("legend","","人物"),add($("div","commu-filter-row"),...people.characters.map(p=>choice(p.id,p.name,personSet,change)))),add($("fieldset"),$("legend","","人物の立場（人物を選択した場合）"),add($("div","commu-filter-row"),...roles.map(([id,label])=>choice(id,label,roleSet,change)))));
    paint();add(app,filters,section("根拠から整理した考察",notes),section("発言・描写",note("表示順は動画公開日と動画内時刻です。作中時系列とは区別します。テーマは検索語から機械的に候補付けしています。"),bar,list,more));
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
      (w.evidence??[]).filter(e=>!e.reviewHold).map(e=>({w,e:{...e,wordingBasis:M.voiceBasis(e,w)}})));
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
      meta($("strong","",!missing.length&&sum>=d.durationSeconds?"全区間を処理":"部分解析"),$("span","","処理合計 "+M.time(sum)+" / "+M.time(d.durationSeconds)),badge("要再確認 "+(d.gaps??[]).length+"区間","partial")),
      bar,
      ...missing.map(r=>meta(badge(labels[r.kind],"partial"),link(M.time(r.start)+" 〜 "+M.time(r.end)+" ↗",M.videoUrl(id,r.start),"commu-link",true))),
      meta(...["screen_audio_agree","screen_only","audio_only","conflict","unclear"].filter(k=>counts[k]).map(k=>add($("span","commu-signal"),voiceBadge({wordingBasis:k}),$("strong","",counts[k]+"件")))),
      note("自動解析の観察に対するAI判定です。処理済みの区間にも聞き取りや話者の未確認箇所があります。"));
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
    dashboard("episodes",d.title,"自動解析記録");
    const rows=observations(d);
    add(app,meta(link("← コミュ一覧",viewUrl("episodes")),badge(categoryName(d.category??v?.category)),link("原動画を見る ↗",M.videoUrl(id),"commu-source-link",true)),
      coveragePanel(d,id,rows),captionLinks(id,rows),
      section("発言・映像の観察候補",!rows.length?empty("映像解析による観察記録はまだありません。"):null,...rows.map(({e,w})=>
        add(Object.assign($("article","commu-evidence"),{id:"line-"+e.startSec}),add($("div","commu-timecol"),link(M.time(e.startSec),M.videoUrl(id,e.startSec),"commu-timestamp",true),$("small","","〜 "+M.time(e.endSec))),
          add($("div"),meta(badge("AI候補"),voiceBadge(e),ambiguity(draftAmbiguity(e,w))),$("h3","",e.speaker||"話者不明"),wording(e),para(e.paraphrase),
            e.target||e.mentioned?note([e.target?"相手: "+e.target:null,e.mentioned?"言及: "+e.mentioned:null].filter(Boolean).join(" ／ ")):null,
            e.scene||e.storyTime||e.location?note([e.scene,e.storyTime,e.location].filter(Boolean).join(" ／ ")):null)))));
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
    const p=new URLSearchParams(location.search),id=p.get("commu"),character=p.get("character");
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
      else if(v==="knowledge")await renderKnowledge(p);
      else if(v==="collection")renderCollection();
      else renderHome();
      if(location.hash)requestAnimationFrame(()=>document.getElementById(location.hash.slice(1))?.scrollIntoView());
    }
  }
  main().catch(error=>{app.replaceChildren(hero("ストーリー研究室","データを読み込めませんでした。"),para(error.message,"commu-error"),link("一覧を再読み込み","story-lab.html"));});
})();
