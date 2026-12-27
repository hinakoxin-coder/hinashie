(() => {
  "use strict";
  const app=document.getElementById("commu-app"), M=window.CommuModel;
  const $=(tag,className,text)=>{const el=document.createElement(tag);if(className)el.className=className;if(text!==undefined)el.textContent=text;return el;};
  const add=(parent,...children)=>{children.filter(Boolean).forEach(c=>parent.append(c));return parent;};
  const labels={partial:"部分解析",needs_review:"確認待ち",verified:"確認済み",candidate:"AI候補",caption_supported:"字幕照合・要再確認",source_verified:"原資料確認済み",disputed:"照合保留"};
  const badge=(label,status="")=>$("span","commu-badge "+status,label);
  const statusBadge=s=>badge(labels[s]??"状態不明",s==="partial"?"partial":"verification-"+s);
  const link=(label,url,css="commu-link",external=false)=>{const a=$("a",css,label);a.href=url;if(external){a.target="_blank";a.rel="noopener noreferrer";}return a;};
  const fetchJSON=async path=>{const r=await fetch(path,{cache:"no-cache"});if(!r.ok)throw Error("HTTP "+r.status+" – "+path);return r.json();};
  const para=(text,cls="")=>$("p",cls,text);
  const tags=items=>add($("div","commu-tags"),...items.map(t=>$("span","commu-tag",t)));
  const note=text=>para(text,"commu-note");
  const section=(title,...body)=>add($("section","commu-section"),$("h2","",title),...body);
  const hero=(title,desc)=>add($("header","commu-hero"),$("p","kicker","STORY LAB"),$("h1","",title),para(desc));
  const empty=text=>$("div","commu-empty",text);
  const warning=text=>$("div","commu-warning",text);
  const meta=(...children)=>add($("div","commu-meta"),...children);
  let catalog, people, episodes, personMap, episodeMap, catalogMap, inventory=null, runReport=null, diagnostic=null;
  const optionalJSON=async path=>{try{return await fetchJSON(path);}catch{return null;}};
  const gapLabels={not_processed:"未解析",coverage_missing_or_duplicate:"区間の記録欠落",frames_unconfirmed:"画面未確認",audio_unconfirmed:"音声未確認",dialogue_uncertain:"発言有無未確認",dialogue_without_evidence:"発言の根拠が不足",speaker_unconfirmed:"話者未確認",wording_unconfirmed:"セリフ照合未完了",model_uncertainty:"AI判定保留",model_note:"モデルからの注意",invalid_evidence_range_or_shape:"無効な証拠",dialogue_conflict:"発言判定の矛盾"};
  const gapCard=(videoId,g)=>add($("div","commu-gap"),link(M.time(g.startSec)+" – "+M.time(g.endSec),M.videoUrl(videoId,g.startSec),"commu-timestamp",true),para(g.reasons.map(r=>gapLabels[r]??r).join("／"),"commu-note"));
  const sourceLabels={caption_only:"字幕のみ",screen_audio_agree:"画面と音声の一致（AI判定）",screen_only:"画面のみ",audio_only:"音声のみ",conflict:"不一致",unclear:"未確認",not_applicable:"対象外"};
  const visualLabels={not_rechecked:"再照合未実施",observed:"観察記録あり",unclear:"不明",unavailable:"取得不可"};
  const name=id=>personMap.get(id)?.name??"不明";
  const categoryName=id=>catalog.categories.find(c=>c.id===id)?.label??"未分類";
  const personLink=id=>personMap.has(id)?link(name(id),M.characterUrl(id),"commu-person"):$("span","commu-tag","不明");
  const evidenceLink=(epId,e)=>link(M.time(e.startSec),M.detailUrl(epId)+"#evidence-"+e.id);
  function evidenceCard(ep,e){
    const el=$("article","commu-evidence");el.id="evidence-"+e.id;
    const time=add($("div","commu-timecol"),link(M.time(e.startSec),M.videoUrl(ep.source.videoId,e.startSec),"commu-timestamp",true),$("small","", "〜 "+M.time(e.endSec)),$("small","","原動画 ↗"));
    const body=$("div");
    add(body,meta(statusBadge(e.verification),$("span","",e.kind==="recollection"?"回想・会話":e.kind==="action"?"行動":"発言要旨")),$("h3","",e.scene),
      add($("div","commu-tags"),personLink(e.speakerId??"unknown"),...e.targetIds.map(id=>personLink(id))),
      para("発言者（判定）: "+name(e.speakerId)+" ／ 相手: "+(e.targetIds.map(name).join("、")||"不明"),"commu-note"),
      para(e.paraphrase),
      add($("div","commu-source-signals"),note("文言の根拠: "+(sourceLabels[e.sourceSignals.wording]??"不明")+" ／ 映像: "+(visualLabels[e.sourceSignals.visualStatus]??"不明")),note("話者の根拠: "+e.sourceSignals.speakerBasis),note("表情・動き: "+(e.sourceSignals.visualNote??"未確認")+" ／ 口調: "+(e.sourceSignals.tone??"未確認")),e.sourceSignals.gapReason?warning(e.sourceSignals.gapReason):null),
      note("作中の場所: "+(e.location??"未確認")+" ／ 作中の時点: "+(e.storyTime??"未確認")),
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
  function renderDetail(item,ep){
    document.title=item.title+"｜ストーリー研究室";
    app.replaceChildren();
    const header=add($("header","commu-detail-head"),link("← コミュ一覧","story-lab.html"),meta(badge(categoryName(item.category)),statusBadge(item.reviewStatus)), $("h1","",item.title),para(item.summary,"commu-subtitle"));
    const source=add($("div","commu-panel"),$("h2","","出典"),para(ep.source.title),meta($("span","",ep.source.channelName),$("span","","公開 "+ep.source.publishedDate),$("span","",M.time(ep.source.durationSeconds))),
      link("元動画を見る ↗",M.videoUrl(ep.source.videoId),"commu-source-link",true),
      note(ep.analysis.note),note(ep.coverage.note));
    const persons=add($("div","commu-panel"),$("h2","","登場・言及人物"),add($("div","commu-tags"),...item.characterIds.map(personLink)),item.mentionedIds.length?add($("div","commu-tags"),$("span","commu-note","言及のみ"),...item.mentionedIds.map(personLink)):null,note("話者・場所・作中時点は根拠が不十分な場合、未確認として扱います。"));
    const facts=ep.claims.filter(c=>c.kind!=="inference"),interpretations=ep.claims.filter(c=>c.kind==="inference");
    const right=add($("aside"),source,section("再確認が必要な区間",add($("div","commu-panel"),...ep.coverage.gaps.map(g=>gapCard(ep.source.videoId,g)),link("自動解析の記録を開く","story-lab.html?draft="+encodeURIComponent(ep.source.videoId)))),section("登場人物・関係",persons),section("発言から整理した情報",...facts.map(c=>claimCard(ep,c))),section("AI考察",...interpretations.map(c=>claimCard(ep,c))),section("確認・訂正履歴",add($("div","commu-panel"),...ep.corrections.map(c=>add($("div"),note(c.date),para(c.note))))));
    const sorted=[...ep.evidence].sort((a,b)=>a.startSec-b.startSec);
    const search=$("input","commu-search");search.type="search";search.placeholder="このコミュの発言・人物・タグを検索";search.setAttribute("aria-label","コミュ内検索");
    const list=$("div","commu-list"),count=$("div","commu-result-bar");
    const paint=()=>{
      const q=M.normalize(search.value);const matches=sorted.filter(e=>!q||[e.paraphrase,e.scene,name(e.speakerId),...e.targetIds.map(name),...e.mentionedIds.map(name),...e.tags].some(s=>M.normalize(s).includes(q)));
      count.textContent=matches.length+"件の根拠（部分抽出）";
      list.replaceChildren(...(matches.length?matches.map(e=>evidenceCard(ep,e)):[empty("該当する発言がありません。")]));
    };
    search.addEventListener("input",paint);paint();
    const left=section("出典付きタイムライン",search,count,list);
    add(app,header,warning("ネタバレ注意｜試作データ。全発言を確認済みではありません。AIの考察は公式設定ではありません。"),add($("div","commu-detail-grid"),left,right));
    if(location.hash){requestAnimationFrame(()=>document.getElementById(location.hash.slice(1))?.scrollIntoView());}
  }
  function listCard(e){
    const d=episodeMap.get(e.id);
    return add(link("",M.detailUrl(e.id),"commu-card"),meta(badge(categoryName(e.category)),statusBadge(e.reviewStatus),$("span","",e.publishedDate),$("span","",M.time(e.durationSeconds))),
      $("h2","commu-card-title",e.title),para(e.summary),add($("div","commu-tags"),...e.characterIds.map(id=>$("span","commu-tag",name(id)))),
      meta($("span","",d.evidence.length+"件の根拠（部分抽出）"),$("span","","個別ページを見る →")));
  }
  function renderList(selected){
    document.title="ストーリー研究室｜初星学園プロデューサー手帳";
    app.replaceChildren();
    add(app,hero("ストーリー研究室","コミュの出来事・発言・人物の関係を、根拠の動画と時間から調べる。"),
      warning("ネタバレ注意｜整理済みコミュ "+catalog.episodes.length+"件。AIの解析候補と確認済み情報は区別します。"));
    const filters=$("section","commu-panel commu-filters");
    const search=$("input","commu-search");search.type="search";search.id="commu-search";search.placeholder="コミュ名・発言の要旨・人物・タグを検索";
    const label=$("label","commu-label","検索");label.htmlFor="commu-search";
    add(filters,label,search);
    const catSet=new Set(),personSet=new Set(selected?[selected]:[]);
    const checkbox=(value,labelText,set,onChange)=>{
      const input=$("input");input.type="checkbox";input.value=value;input.checked=set.has(value);
      input.addEventListener("change",()=>{if(input.checked)set.add(value);else set.delete(value);onChange();});
      return add($("label","commu-choice"),input,$("span","",labelText));
    };
    const categoryGroup=add($("fieldset"),$("legend","","コミュの種類"),add($("div","commu-filter-row"),...catalog.categories.map(c=>checkbox(c.id,c.label,catSet,paint))));
    const personGroup=add($("fieldset"),$("legend","","登場・言及人物"),add($("div","commu-filter-row"),...people.characters.map(p=>checkbox(p.id,p.name,personSet,paint))));
    add(filters,categoryGroup,personGroup);
    const list=$("div","commu-list"),bar=$("div","commu-result-bar");
    function paint(){
      const hits=M.filterEpisodes(catalog,people,episodes,search.value,[...catSet],[...personSet]);
      bar.textContent=hits.length+"件 / 収集済み "+catalog.episodes.length+"件";
      list.replaceChildren(...(hits.length?hits.map(listCard):[empty("該当する収集済みコミュはありません。未収集のコミュが存在する場合があります。")]));
    }
    search.addEventListener("input",paint);paint();
    let profile=null;
    if(selected&&personMap.has(selected)){
      const p=personMap.get(selected);
      const cs=M.characterClaims(episodes,selected);
      profile=section(p.name+"の根拠付き情報",add($("div","commu-panel"),note("収集済みコミュの範囲。人物の全設定を示すものではありません。"),
          p.legacyProfileVerified&&p.legacyId?link("既存キャラページ →","idol.html?idol="+encodeURIComponent(p.legacyId)):null,
          link("人物選択を解除","story-lab.html"),...cs.map(x=>claimCard(episodeMap.get(x.episodeId),x.claim,true))));
    }
    add(app,profile,filters,section("コミュ一覧",bar,list),renderQueue(),
      section("収集元",add($("div","commu-panel"),link(catalog.sources[0].name,catalog.sources[0].url,"commu-source-link",true),note("チャンネルの収集範囲と作品全体のコミュ一覧は一致するとは限りません。"))));
  }
  function renderQueue(){
    const area=$("div","commu-panel commu-queue");
    if(!inventory||!runReport){add(area,note("まだ日次収集の実行結果がありません。"));return section("自動収集・解析状況",area);}
    const rows=inventory.videos??[], drafts=runReport.drafts??[], draftMap=new Map(drafts.map(d=>[d.videoId,d]));
    const jst=value=>{const date=new Date(value);return value&&!Number.isNaN(date.getTime())?new Intl.DateTimeFormat("ja-JP",{timeZone:"Asia/Tokyo",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).format(date)+" JST":"不明";};
    const seconds=drafts.reduce((n,d)=>n+(d.processedSeconds??0),0);
    add(area,meta(badge(inventory.scan?.status==="complete"?"投稿一覧を取得":"投稿一覧の取得が不完全"),$("span","","最終実行 "+jst(runReport.finishedAt))),
      para("動画候補 "+rows.length+"本 ／ 試行記録 "+drafts.length+"本 ／ 実際の解析 "+drafts.filter(d=>d.processedSeconds>0).length+"本（"+M.time(seconds)+"）"),
      note("動画候補はコミュの正確な話数ではありません。未確認・分類保留・切り抜きも記録します。"),
      diagnostic?note("接続診断: 文字入力 "+({passed:"成功",failed:"失敗",started:"実行中"}[diagnostic.textStatus]??"未実行")+" ／ 動画入力 "+({passed:"成功",failed:"失敗",started:"実行中"}[diagnostic.videoStatus]??"未実行")):null,
      runReport.analysisStatus==="stopped_on_error"?warning("最新の動画解析はエラーで停止。既存データを保持し、未確認区間は次回再試行します。"):null,
      ...(runReport.errors??[]).map(e=>add($("div","commu-gap"),link(M.time(e.startSec),M.videoUrl(e.videoId,e.startSec),"commu-timestamp",true),note("解析エラー: "+e.reason))));
    const search=$("input","commu-search");search.type="search";search.placeholder="収集動画名で検索";search.setAttribute("aria-label","収集動画名で検索");
    const list=$("div","commu-list"), count=$("div","commu-result-bar");let limit=30;
    const cats=new Set(), states=new Set();
    const more=$("button","commu-source-link commu-more","さらに表示");more.type="button";
    const choices=(title,opts,set)=>add($("fieldset"),$("legend","",title),add($("div","commu-filter-row"),...opts.map(([id,label])=>{
      const input=$("input");input.type="checkbox";input.value=id;input.checked=false;
      input.addEventListener("change",()=>{if(input.checked)set.add(id);else set.delete(id);limit=30;paint();});
      return add($("label","commu-choice"),input,$("span","",label));
    })));
    const categoryFilter=choices("動画の分類", [...catalog.categories,{id:"unknown",label:"分類保留"}].map(c=>[c.id,c.label+" "+rows.filter(v=>v.category===c.id).length+"本"]),cats);
    const statusFilter=choices("解析状態",[["not_started","未試行"],["attempted","解析試行あり"],["processed","一部以上解析済み"],["needs_recheck","要再確認"]],states);
    const paint=()=>{const q=M.normalize(search.value);const matches=rows.filter(v=>{
      if(q&&!M.normalize(v.title).includes(q))return false;
      if(cats.size&&!cats.has(v.category))return false;
      const d=draftMap.get(v.videoId),vs=[d?"attempted":"not_started"];
      if(d?.processedSeconds>0)vs.push("processed");
      if(d?.gapCount>0)vs.push("needs_recheck");
      return !states.size||vs.some(s=>states.has(s));
    });
    count.textContent=matches.length+"本 / "+rows.length+"本";
    list.replaceChildren(...(matches.length?matches.slice(0,limit).map(v=>{
      const d=draftMap.get(v.videoId), status=!d?"未試行":d.processedSeconds>0?"AI解析候補":"解析未成功";
      return add($("article","commu-queue-item"),add($("div","commu-queue-body"),meta(badge(categoryName(v.category)),badge(status,d&&d.processedSeconds===0?"partial":""),$("span","",M.time(v.durationSeconds??0))),$("h3","",v.title),
        note((v.availability==="public"?"公開動画":"取得状態: "+v.availability)+(d?" ／ 解析 "+M.time(d.processedSeconds??0)+" / "+M.time(d.durationSeconds)+" ／ 要確認区間 "+d.gapCount:""))),
        add($("div","commu-queue-actions"),link("原動画 ↗",M.videoUrl(v.videoId),"commu-source-link",true),d?link("解析記録","story-lab.html?draft="+encodeURIComponent(v.videoId),"commu-source-link"):null));}):[empty("該当する動画候補がありません。")]));
    more.hidden=matches.length<=limit;};
    search.addEventListener("input",()=>{limit=30;paint();});more.addEventListener("click",()=>{limit+=30;paint();});paint();
    add(area,search,add($("div","commu-filters"),categoryFilter,statusFilter),count,list,more);return section("自動収集・解析状況",area);
  }
  async function renderDraft(id){
    app.replaceChildren();
    if(!/^[A-Za-z0-9_-]{11}$/.test(id)){add(app,hero("解析記録が見つかりません","URLを確認してください。"),link("一覧","story-lab.html"));return;}
    const d=await optionalJSON("commu/drafts/"+id+".json");
    if(!d){add(app,hero("自動解析記録","この動画はまだ自動解析されていません。"),link("一覧","story-lab.html"),link("原動画",M.videoUrl(id),"commu-link",true));return;}
    add(app,hero(d.title,"解析済み "+M.time(d.processedSeconds??0)+" / "+M.time(d.durationSeconds)),link("一覧へ","story-lab.html"),
      warning("AIによる観察候補。原映像の人手確認は未実施です。未処理区間と不明箇所は別に表示します。"),
      section("再確認・未解析区間",...(d.gaps??[]).map(g=>gapCard(id,g))),
      section("発言・映像の観察候補",...Object.values(d.windows??{}).sort((a,b)=>a.startSec-b.startSec).flatMap(w=>(w.evidence??[]).map(e=>
        add($("article","commu-evidence"),add($("div","commu-timecol"),link(M.time(e.startSec),M.videoUrl(id,e.startSec),"commu-timestamp",true),$("small","","〜 "+M.time(e.endSec))),
          add($("div"),meta(badge("AI候補"),badge(sourceLabels[e.wordingBasis]??"未確認")),$("h3","",e.speaker||"話者不明"),para(e.paraphrase),
            e.phrase?para("短い文言候補（要原動画確認）: "+e.phrase):null,note("相手: "+(e.target||"未確認")+" ／ 言及: "+(e.mentioned||"なし・未確認")),
            note("話者根拠: "+e.speakerBasis+" ／ 場面: "+(e.scene||"未確認")),note("表情・動作: "+(e.visualCue||"未確認")+" ／ 口調: "+(e.tone||"未確認")),
            note("場所: "+(e.location||"未確認")+" ／ 作中時点: "+(e.storyTime||"未確認")),e.uncertainty?warning(e.uncertainty):null))))));
  }
  async function main(){
    [catalog,people,inventory,runReport,diagnostic]=await Promise.all([fetchJSON("commu/catalog.json"),fetchJSON("commu/characters.json"),optionalJSON("commu/inventory.json"),optionalJSON("commu/run-latest.json"),optionalJSON("commu/diagnostic.json")]);
    // MVP: one episode; after inventory expansion replace bulk fetch with a generated search index.
    episodes=await Promise.all(catalog.episodes.map(e=>{
      if(!/^[a-z0-9][a-z0-9_-]*$/.test(e.id)||e.file!=="episodes/"+e.id+".json")throw Error("Invalid episode path");
      return fetchJSON("commu/"+e.file);
    }));
    const errors=M.validate(catalog,people,episodes);if(errors.length)throw Error("データ検証失敗: "+errors.join(" / "));
    personMap=M.byId(people.characters);episodeMap=M.byId(episodes);catalogMap=M.byId(catalog.episodes);
    const p=new URLSearchParams(location.search),id=p.get("commu"),character=p.get("character");
    if(p.has("draft")){await renderDraft(p.get("draft"));return;}
    if(id!==null){
      if(!catalogMap.has(id)){app.replaceChildren(hero("コミュが見つかりません","URLを確認してください。"),link("コミュ一覧へ","story-lab.html"));return;}
      renderDetail(catalogMap.get(id),episodeMap.get(id));
    }else if(character!==null&&!personMap.has(character)){
      app.replaceChildren(hero("人物が見つかりません","未登録またはURLが異なる可能性があります。"),link("コミュ一覧へ","story-lab.html"));
    }else renderList(character);
  }
  main().catch(error=>{app.replaceChildren(hero("ストーリー研究室","データを読み込めませんでした。"),para(error.message,"commu-error"),link("一覧を再読み込み","story-lab.html"));});
})();
