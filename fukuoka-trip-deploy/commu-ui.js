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
  let catalog, people, episodes, personMap, episodeMap, catalogMap;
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
    const right=add($("aside"),source,section("登場人物・関係",persons),section("発言から整理した情報",...facts.map(c=>claimCard(ep,c))),section("AI考察",...interpretations.map(c=>claimCard(ep,c))),section("確認・訂正履歴",add($("div","commu-panel"),...ep.corrections.map(c=>add($("div"),note(c.date),para(c.note))))));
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
      warning("ネタバレ注意｜試作版。収集済みは"+catalog.episodes.length+"本で、全コミュの棚卸し・日次自動解析は未開始です。"));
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
    add(app,profile,filters,section("コミュ一覧",bar,list),
      section("収集元",add($("div","commu-panel"),link(catalog.sources[0].name,catalog.sources[0].url,"commu-source-link",true),note("動画一覧の自動取得・全5分類の網羅確認はこれから実装します。旧ストーリー研究室の取得失敗記録は保持しています。"))));
  }
  async function main(){
    [catalog,people]=await Promise.all([fetchJSON("commu/catalog.json"),fetchJSON("commu/characters.json")]);
    // MVP: one episode; after inventory expansion replace bulk fetch with a generated search index.
    episodes=await Promise.all(catalog.episodes.map(e=>{
      if(!/^[a-z0-9][a-z0-9_-]*$/.test(e.id)||e.file!=="episodes/"+e.id+".json")throw Error("Invalid episode path");
      return fetchJSON("commu/"+e.file);
    }));
    const errors=M.validate(catalog,people,episodes);if(errors.length)throw Error("データ検証失敗: "+errors.join(" / "));
    personMap=M.byId(people.characters);episodeMap=M.byId(episodes);catalogMap=M.byId(catalog.episodes);
    const p=new URLSearchParams(location.search),id=p.get("commu"),character=p.get("character");
    if(id!==null){
      if(!catalogMap.has(id)){app.replaceChildren(hero("コミュが見つかりません","URLを確認してください。"),link("コミュ一覧へ","story-lab.html"));return;}
      renderDetail(catalogMap.get(id),episodeMap.get(id));
    }else if(character!==null&&!personMap.has(character)){
      app.replaceChildren(hero("人物が見つかりません","未登録またはURLが異なる可能性があります。"),link("コミュ一覧へ","story-lab.html"));
    }else renderList(character);
  }
  main().catch(error=>{app.replaceChildren(hero("ストーリー研究室","データを読み込めませんでした。"),para(error.message,"commu-error"),link("一覧を再読み込み","story-lab.html"));});
})();
