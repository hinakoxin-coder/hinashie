(() => {
  "use strict";

  // Put this AFTER site-nav.js on every page.
  // It only intercepts idol/cast links that live inside navigation UI.
  const NAV_SCOPE = "nav,[role='navigation'],.site-nav,.site-menu,.global-nav,.nav-menu,.site-nav-drawer,.site-nav-panel";

  function getUser(){
    const p = new URLSearchParams(location.search);
    return p.get("user") || localStorage.getItem("fukuokaActiveUser") || "hinako";
  }

  function selectorTarget(anchor){
    if (!anchor || location.pathname.endsWith("/producer-select.html")) return null;
    let url;
    try { url = new URL(anchor.href,location.href); } catch { return null; }
    const file = url.pathname.split("/").pop();
    if (file !== "idol.html" && file !== "cast.html") return null;

    const mode = file === "idol.html" ? "idol" : "cast";
    const out = new URL("producer-select.html",location.href);
    out.searchParams.set("mode",mode);
    out.searchParams.set("user",getUser());
    const selected = url.searchParams.get(mode);
    if (selected) out.searchParams.set(mode,selected);
    out.searchParams.set("from",`${location.pathname}${location.search}${location.hash}`);
    return `${out.pathname}${out.search}`;
  }

  document.addEventListener("click",(event)=>{
    const anchor = event.target.closest?.("a[href]");
    if (!anchor || !anchor.closest(NAV_SCOPE)) return;
    const target = selectorTarget(anchor);
    if (!target) return;
    event.preventDefault();
    location.href = target;
  },true);
})();