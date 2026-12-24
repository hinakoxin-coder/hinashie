(() => {
  "use strict";

  /*
    Image sources supplied for this selector:
    Idol photos: anihonetwallpaper.com
    Cast photos: pbs.twimg.com
    Visible attribution is intentionally omitted from the UI.
  */
  const PEOPLE = [
    {
      index:"01", color:"#ff3b5c",
      idol:{key:"saki", name:"花海 咲季", roman:"SAKI HANAMI",
        image:"https://anihonetwallpaper.com/image/2026/04/202600509-Gakuen_idolmaster-HanamiSaki.jpg",
        focus:"51% 38%", role:"CV. 長月あおい"},
      cast:{key:"aoi", name:"長月あおい", roman:"AOI NAGATSUKI",
        image:"https://pbs.twimg.com/media/HKNlOafbwAE9luy?format=jpg&name=large",
        focus:"50% 28%", zoom:1.28, role:"花海咲季 役"}
    },
    {
      index:"02", color:"#2f6fed",
      idol:{key:"temari", name:"月村 手毬", roman:"TEMARI TSUKIMURA",
        image:"https://anihonetwallpaper.com/image/2026/01/202600046-Gakuen_idolmaster-TsukimuraTemari.jpg",
        focus:"50% 38%", role:"CV. 小鹿なお"},
      cast:{key:"nao", name:"小鹿なお", roman:"NAO OJIKA",
        image:"https://pbs.twimg.com/media/HKIaMJWbwAA7Uo0.jpg",
        focus:"50% 33%", role:"月村手毬 役"}
    },
    {
      index:"03", color:"#f1c400",
      idol:{key:"kotone", name:"藤田 ことね", roman:"KOTONE FUJITA",
        image:"https://anihonetwallpaper.com/image/2025/08/202501273-Gakuen_idolmaster-FujitaKotone.jpg",
        focus:"50% 40%", role:"CV. 飯田ヒカル"},
      cast:{key:"hikaru", name:"飯田ヒカル", roman:"HIKARU IIDA",
        image:"https://pbs.twimg.com/media/HKNtloVbcAAuM5p.jpg",
        focus:"50% 33%", role:"藤田ことね 役"}
    },
    {
      index:"04", color:"#22c3f5",
      idol:{key:"hiro", name:"篠澤 広", roman:"HIRO SHINOSAWA",
        image:"https://anihonetwallpaper.com/image/2025/07/202501143-Gakuen_idolmaster-ShinosawaHiro.jpg",
        focus:"50% 39%", role:"CV. 川村玲奈"},
      cast:{key:"reina", name:"川村玲奈", roman:"REINA KAWAMURA",
        image:"https://pbs.twimg.com/media/HKIebpqagAAz-w0.jpg",
        focus:"50% 22%", zoom:1.58, role:"篠澤広 役"}
    },
    {
      index:"05", color:"#a855f7",
      idol:{key:"tsubame", name:"雨夜 燕", roman:"TSUBAME AMAYA",
        image:"https://anihonetwallpaper.com/image/2026/08/202601012-Gakuen_idolmaster-AmayaTsubame.jpg",
        focus:"50% 39%", role:"CV. 天音ゆかり"},
      cast:{key:"yukari", name:"天音ゆかり", roman:"YUKARI AMANE",
        image:"https://pbs.twimg.com/media/HKNkwrQacAE1OYv.jpg:large",
        focus:"50% 34%", role:"雨夜燕 役"}
    }
  ];

  const $ = (id) => document.getElementById(id);
  const params = new URLSearchParams(location.search);
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let mode = params.get("mode") === "cast" ? "cast" : "idol";
  let selected = 0;
  let switching = false;
  let launching = false;

  const requestedKey = params.get(mode);
  if (requestedKey) {
    const found = PEOPLE.findIndex(p => p[mode].key === requestedKey);
    if (found >= 0) selected = found;
  }

  function currentUser(){
    return params.get("user") || localStorage.getItem("fukuokaActiveUser") || "hinako";
  }

  function safeFrom(){
    const from = params.get("from");
    if (!from) return "";
    try {
      const u = new URL(from, location.href);
      if (u.origin !== location.origin) return "";
      return `${u.pathname}${u.search}${u.hash}`;
    } catch { return ""; }
  }

  function renderCards(initial=false){
    const stage = $("memberStage");
    if (initial) {
      stage.innerHTML = PEOPLE.map((pair,i) => cardTemplate(pair,i)).join("");
      stage.querySelectorAll(".member-card").forEach((card,i) => {
        // Desktop and mobile both commit selection only on an intentional click/tap.
        // Hover is visual preview only so pointer movement never changes the active member.
        card.addEventListener("click", () => select(i, true));
      });
    } else {
      stage.querySelectorAll(".member-card").forEach((card,i) => {
        const person = PEOPLE[i][mode];
        const img = card.querySelector(".member-photo");
        const pairImg = card.querySelector(".member-pair img");
        card.style.setProperty("--member", PEOPLE[i].color);
        card.style.setProperty("--focus", person.focus);
        const z = Number(person.zoom) || 1;
        card.style.setProperty("--photo-scale-base", String(1.035 * z));
        card.style.setProperty("--photo-scale-hover", String(1.015 * z));
        card.style.setProperty("--photo-scale-selected", String(z));
        card.style.setProperty("--photo-scale-reveal", String(1.08 * z));
        img.src = person.image;
        img.alt = person.name;
        card.querySelector(".member-kind").textContent = mode === "idol" ? "IDOL" : "CAST";
        card.querySelector(".member-name").textContent = person.name;
        card.querySelector(".member-roman").textContent = person.roman;
        const opposite = PEOPLE[i][mode === "idol" ? "cast" : "idol"];
        pairImg.src = opposite.image;
        pairImg.alt = opposite.name;
        card.querySelector(".member-pair span").textContent =
          mode === "idol" ? `CV. ${opposite.name}` : `${opposite.name} 役`;
      });
    }
    refreshSelection(false);
  }

  function cardTemplate(pair,i){
    const person = pair[mode];
    const opposite = pair[mode === "idol" ? "cast" : "idol"];
    const z = Number(person.zoom) || 1;
    const photoVars = `--photo-scale-base:${1.035*z};--photo-scale-hover:${1.015*z};--photo-scale-selected:${z};--photo-scale-reveal:${1.08*z}`;
    return `
      <button class="member-card${i===selected?" selected":""}" type="button"
        data-index="${i}" style="--member:${pair.color};--focus:${person.focus};${photoVars}"
        aria-label="${person.name}を選択" aria-pressed="${i===selected}">
        <img class="member-photo" src="${person.image}" alt="${person.name}">
        <span class="member-aura" aria-hidden="true"></span>
        <span class="member-stars" aria-hidden="true"></span>
        <span class="member-shine" aria-hidden="true"></span>
        <span class="member-flare" aria-hidden="true"></span>
        <span class="member-no">${pair.index}</span>
        <span class="member-select-mark">✓</span>
        <span class="member-hover-cue" aria-hidden="true"><i></i><b>SELECT</b></span>
        <span class="member-copy">
          <span class="member-kind">${mode==="idol"?"IDOL":"CAST"}</span>
          <strong class="member-name">${person.name}</strong>
          <span class="member-roman">${person.roman}</span>
          <span class="member-pair">
            <img src="${opposite.image}" alt="${opposite.name}">
            <span>${mode==="idol" ? `CV. ${opposite.name}` : `${opposite.name} 役`}</span>
          </span>
        </span>
      </button>`;
  }

  function select(index, scroll=true){
    const next = Math.max(0,Math.min(PEOPLE.length-1,index));
    const changed = next !== selected;
    selected = next;
    refreshSelection(scroll);

    if (changed && !reducedMotion) {
      const card = document.querySelector(`.member-card[data-index="${selected}"]`);
      if (card) {
        card.classList.remove("selection-pop");
        void card.offsetWidth;
        card.classList.add("selection-pop");
        setTimeout(() => card.classList.remove("selection-pop"), 720);
      }
    }
  }

  function centerSelectedMember(behavior = "smooth") {
    if (innerWidth > 980) return;
    const stage = $("memberStage");
    const card = document.querySelector(`.member-card[data-index="${selected}"]`);
    if (!stage || !card) return;

    const target = card.offsetLeft + (card.offsetWidth / 2) - (stage.clientWidth / 2);
    const max = Math.max(0, stage.scrollWidth - stage.clientWidth);
    stage.scrollTo({
      left: Math.max(0, Math.min(max, target)),
      behavior
    });
  }

  function refreshSelection(scroll=true){
    const pair = PEOPLE[selected];
    const person = pair[mode];
    const oppositeMode = mode === "idol" ? "cast" : "idol";
    const opposite = pair[oppositeMode];
    document.documentElement.style.setProperty("--accent", pair.color);

    document.querySelectorAll(".member-card").forEach((card,i) => {
      const active = i === selected;
      card.classList.toggle("selected",active);
      card.setAttribute("aria-pressed",String(active));
    });

    $("selectionNumber").textContent = pair.index;
    $("dockIndex").textContent = pair.index;
    $("dockType").textContent = mode.toUpperCase();
    $("dockName").textContent = person.name;
    $("dockSub").textContent = person.roman;
    $("pairImage").src = opposite.image;
    $("pairImage").alt = opposite.name;
    $("pairName").textContent = opposite.name;
    $("pairRole").textContent = mode === "idol" ? `${person.name} / ${person.role}` : `${opposite.name} / ${person.role}`;
    $("pairLabel").textContent = mode === "idol" ? "CV / CAST" : "CHARACTER / IDOL";
    $("enterSub").textContent = mode === "idol" ? "START PRODUCE" : "OPEN CAST FILE";
    $("enterText").textContent = mode === "idol" ? "このアイドルをプロデュース" : "このキャストを見る";
    $("launchName").textContent = person.name;
    $("launchRoman").textContent = person.roman;
    $("launchPortrait").src = person.image;
    $("launchPortrait").alt = person.name;
    $("launchBackdropImage").src = person.image;
    $("launchEyebrow").textContent = mode === "idol" ? "PRODUCE START" : "CAST SELECTED";
    $("launchConfirm").textContent = mode === "idol" ? "PRODUCE MEMBER SELECTED" : "CAST FILE SELECTED";
    const launchBadge = $("launchCardBadge");
    if (launchBadge) launchBadge.textContent = mode === "idol" ? "IDOL SELECTED" : "CAST SELECTED";

    if (scroll && innerWidth <= 980) {
      // The selected card grows after selection. Center once as it starts moving,
      // then correct again after the flex transition settles so edge members
      // (01 / 05) also finish exactly in the middle of the viewport.
      requestAnimationFrame(() => requestAnimationFrame(() => centerSelectedMember("smooth")));
      window.setTimeout(() => centerSelectedMember("smooth"), 360);
      window.setTimeout(() => centerSelectedMember("auto"), 760);
    }
  }

  function updateModeCopy(){
    document.body.classList.toggle("mode-idol",mode==="idol");
    document.body.classList.toggle("mode-cast",mode==="cast");
    $("modeSmall").textContent = mode.toUpperCase();
    $("headingKicker").textContent = mode === "idol" ? "PRODUCE MEMBER" : "CAST MEMBER";
    $("headingTitle").innerHTML = mode === "idol"
      ? `どのアイドルを<br><em>プロデュースしますか？</em>`
      : `どのキャストを<br><em>追いかけますか？</em>`;
    $("headingText").textContent = mode === "idol"
      ? "福岡のステージで追いかける、あなたのアイドルを選択してください。"
      : "アイドルに命を吹き込む5人。もっと知りたいキャストを選択してください。";
    document.querySelectorAll(".mode-btn").forEach(btn => {
      const active = btn.dataset.mode === mode;
      btn.classList.toggle("active",active);
      btn.setAttribute("aria-selected",String(active));
    });
  }

  function changeMode(next){
    if (next === mode || switching || launching) return;
    switching = true;
    const overlay = $("modeTransition");
    $("transitionWord").textContent = next.toUpperCase();

    document.querySelectorAll(".member-card").forEach(c => c.classList.add("switch-out"));
    if (!reducedMotion) overlay.classList.add("active");

    setTimeout(() => {
      mode = next;
      updateModeCopy();
      renderCards(false);
      document.querySelectorAll(".member-card").forEach(c => {
        c.classList.remove("switch-out");
        c.classList.add("switch-in");
      });
    }, reducedMotion ? 0 : 260);

    setTimeout(() => {
      overlay.classList.remove("active");
      document.querySelectorAll(".member-card").forEach(c => c.classList.remove("switch-in"));
      switching = false;
    }, reducedMotion ? 10 : 760);
  }

  function targetUrl(){
    const pair = PEOPLE[selected];
    const user = currentUser();
    if (mode === "idol") {
      return `idol.html?idol=${encodeURIComponent(pair.idol.key)}&user=${encodeURIComponent(user)}&from=selector`;
    }
    return `cast.html?cast=${encodeURIComponent(pair.cast.key)}&user=${encodeURIComponent(user)}&from=selector`;
  }

  function launch(){
    if (launching || switching) return;
    launching = true;

    const pair = PEOPLE[selected];
    const person = pair[mode];
    const overlay = $("launchTransition");

    document.documentElement.style.setProperty("--accent", pair.color);
    $("launchName").textContent = person.name;
    $("launchRoman").textContent = person.roman;
    $("launchPortrait").src = person.image;
    $("launchPortrait").alt = person.name;
    $("launchBackdropImage").src = person.image;
    $("launchEyebrow").textContent = mode === "idol" ? "PRODUCE START" : "CAST SELECTED";
    $("launchConfirm").textContent = mode === "idol" ? "PRODUCE MEMBER SELECTED" : "CAST FILE SELECTED";
    const launchBadge = $("launchCardBadge");
    if (launchBadge) launchBadge.textContent = mode === "idol" ? "IDOL SELECTED" : "CAST SELECTED";

    overlay.style.setProperty("--launch-focus", person.focus || "50% 35%");
    overlay.style.setProperty("--launch-zoom", String(person.zoom || 1));

    document.body.classList.add("is-launching");
    const go = () => { location.href = targetUrl(); };
    if (reducedMotion) { go(); return; }

    /*
      v2.14: SEAMLESS TRANSITION
      The overlay is made fully visible synchronously and NEVER animated from
      opacity:0. This prevents the selector screen from flashing back between
      the selection and the destination page.
      The portrait also starts from its final center position; only scale and
      softness animate, so there is no center -> source-card -> center jump.
    */
    overlay.querySelectorAll("*").forEach(el => el.getAnimations?.().forEach(a => a.cancel()));
    overlay.getAnimations?.().forEach(a => a.cancel());
    overlay.classList.add("active", "is-seamless");
    overlay.style.opacity = "1";
    overlay.style.visibility = "visible";

    const portraitWrap = overlay.querySelector(".launch-portrait-wrap");
    const portrait = overlay.querySelector(".launch-portrait");
    const copy = overlay.querySelector(".launch-copy");
    const bloom = overlay.querySelector(".launch-bloom");
    const sheen = overlay.querySelector(".launch-portrait-sheen");
    const fade = overlay.querySelector(".launch-fadeout");
    const sparkles = [...overlay.querySelectorAll(".launch-sparkles i")];

    if (portraitWrap) {
      portraitWrap.style.opacity = "1";
      portraitWrap.style.transform = "translate(-50%,-50%) scale(.94)";
    }
    if (copy) copy.style.opacity = "0";
    if (fade) fade.style.opacity = "0";
    if (bloom) bloom.style.opacity = ".24";

    requestAnimationFrame(() => {
      portraitWrap?.animate([
        {opacity:1, transform:"translate(-50%,-50%) scale(.94)", filter:"brightness(1.04)"},
        {offset:.62, opacity:1, transform:"translate(-50%,-50%) scale(1.025)", filter:"brightness(1.02)"},
        {opacity:1, transform:"translate(-50%,-50%) scale(1)", filter:"brightness(1)"}
      ],{duration:760,easing:"cubic-bezier(.16,1,.3,1)",fill:"forwards"});

      portrait?.animate([
        {transform:`scale(${(Number(person.zoom)||1)*1.025})`},
        {transform:`scale(${Number(person.zoom)||1})`}
      ],{duration:900,easing:"cubic-bezier(.16,1,.3,1)",fill:"forwards"});

      bloom?.animate([
        {opacity:.24,transform:"translate(-50%,-50%) scale(.78)"},
        {offset:.55,opacity:.72,transform:"translate(-50%,-50%) scale(1.08)"},
        {opacity:.40,transform:"translate(-50%,-50%) scale(1)"}
      ],{duration:1050,easing:"cubic-bezier(.16,1,.3,1)",fill:"forwards"});

      copy?.animate([
        {opacity:0,transform:innerWidth<=760?"translateY(10px)":"translateX(-50%) translateY(10px)"},
        {opacity:1,transform:innerWidth<=760?"translateY(0)":"translateX(-50%) translateY(0)"}
      ],{duration:430,delay:250,easing:"cubic-bezier(.16,1,.3,1)",fill:"forwards"});

      sheen?.animate([
        {left:"-38%",opacity:0},
        {offset:.22,opacity:.8},
        {left:"118%",opacity:0}
      ],{duration:650,delay:300,easing:"ease-out",fill:"forwards"});

      sparkles.forEach((star,i)=>{
        const side=i%2?1:-1;
        star.animate([
          {opacity:0,transform:`translate(${side*3}px,8px) scale(.35) rotate(45deg)`},
          {offset:.42,opacity:1,transform:"translate(0,0) scale(1) rotate(45deg)"},
          {opacity:0,transform:`translate(${side*8}px,-10px) scale(.72) rotate(45deg)`}
        ],{duration:700,delay:220+i*65,easing:"ease-out",fill:"forwards"});
      });

      /* White-out happens only at the END. The launch overlay itself stays
         mounted and opaque until location.href replaces the document. */
      fade?.animate([
        {opacity:0},
        {opacity:.985}
      ],{duration:300,delay:1500,easing:"ease-in",fill:"forwards"});
    });

    setTimeout(go,1810);
  }

  function goBack(){
    const from = safeFrom();
    if (from) { location.href = from; return; }
    if (history.length > 1) history.back();
    else location.href = `main.html?user=${encodeURIComponent(currentUser())}`;
  }

  document.querySelectorAll(".mode-btn").forEach(btn => btn.addEventListener("click",()=>changeMode(btn.dataset.mode)));
  $("enterButton").addEventListener("click",launch);
  $("backButton").addEventListener("click",goBack);

  addEventListener("keydown",(e)=>{
    if (launching) return;
    if (e.key === "ArrowRight"){e.preventDefault();select((selected+1)%PEOPLE.length,true)}
    else if (e.key === "ArrowLeft"){e.preventDefault();select((selected-1+PEOPLE.length)%PEOPLE.length,true)}
    else if (e.key === "Enter"){e.preventDefault();launch()}
    else if (e.key.toLowerCase() === "t"){e.preventDefault();changeMode(mode==="idol"?"cast":"idol")}
  });

  // preload both modes so the transformation feels immediate.
  PEOPLE.flatMap(p=>[p.idol.image,p.cast.image]).forEach(src=>{const im=new Image();im.src=src});

  updateModeCopy();
  renderCards(true);
})();