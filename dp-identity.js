(() => {
  const style = document.createElement("style");
  style.textContent = `@font-face{font-family:"Big Shoulders";src:url("https://dpsite.web.app/assets/fonts/bigshoulders-latin.woff2") format("woff2");font-weight:100 900;font-display:swap}@font-face{font-family:"Big Shoulders";src:url("https://dpsite.web.app/assets/fonts/bigshoulders-latin-ext.woff2") format("woff2");font-weight:100 900;font-display:swap;unicode-range:U+0100-024F,U+1E00-1EFF}@font-face{font-family:Onest;src:url("https://dpsite.web.app/assets/fonts/onest-latin.woff2") format("woff2");font-weight:100 900;font-display:swap}@font-face{font-family:Onest;src:url("https://dpsite.web.app/assets/fonts/onest-latin-ext.woff2") format("woff2");font-weight:100 900;font-display:swap;unicode-range:U+0100-024F,U+1E00-1EFF}:root{--dp-cream:#faf5eb;--dp-bright-red:#e6001e;--dp-red:#be001e;--dp-dark-red:#8c0000;--dp-wine:#500a14;--dp-yellow:#e6f032;--dp-cream:#faf5eb;--dp-charcoal:#323232;--dp-blue:#2869ff;--dp-green:#00be78;--dp-ink:#211d1a}body{background-color:var(--dp-cream)!important;background-image:radial-gradient(rgba(75,16,24,.07) .6px,transparent .6px)!important;background-size:12px 12px!important;color:var(--dp-ink)!important;font-family:Onest,"Helvetica Neue",Arial,sans-serif!important}.topbar,.hero,.month-nav,.month-section,.future-months,.footer{background-color:var(--dp-cream)!important;color:var(--dp-ink)!important}.topbar{border-bottom:1px solid rgba(190,0,30,.35)!important}.brand-mark{display:none!important}.dp-brand-logo{display:block;width:180px;height:auto;max-height:56px;object-fit:contain}.footer .dp-brand-logo{width:172px}.brand{display:flex;align-items:center;gap:18px}.topbar{min-height:82px!important;padding-inline:clamp(24px,4vw,86px)!important}.topbar .brand{gap:18px!important;min-height:56px!important}.topbar .dp-brand-logo{width:180px!important;max-height:56px!important}.topbar .brand-label{font-size:15px!important;line-height:1!important;padding:0!important;margin:0!important}.topbar .edition{display:none!important}.brand-label,.edition,.month-nav-label,.season-label,.hero-foot,.eyebrow,.section-kicker,.post-meta,.caption-label,.caption-top,.slide-count,.image-link,.future-badge{color:var(--dp-red)!important}.brand-label{border-color:rgba(190,0,30,.35)!important;font-size:15px!important;line-height:1.2!important;font-weight:500!important}.hero h1,.month-heading h2,.post-title,.future-months h2{color:var(--dp-red)!important;font-family:"Big Shoulders",sans-serif!important;font-weight:300!important;text-transform:uppercase!important;letter-spacing:.015em!important}.hero h1 em{color:var(--dp-bright-red)!important;font-style:normal!important;text-shadow:none!important}.hero-deck,.hero-note,.month-summary,.post-subtitle,.future-months p,.footer{color:var(--dp-ink)!important}.button-bright{background:var(--dp-yellow)!important;color:var(--dp-wine)!important;border:1px solid var(--dp-red)!important;box-shadow:3px 3px 0 rgba(190,0,30,.18)!important}.hero-stage .stage-caption,.hero-stage .stage-ring{color:var(--dp-yellow)!important}.month-nav{border-top:1px solid rgba(190,0,30,.3)!important;border-bottom:1px solid rgba(190,0,30,.3)!important}.month-tab{color:var(--dp-red)!important;border-color:rgba(190,0,30,.22)!important}.month-tab.is-active{background:var(--dp-yellow)!important;color:var(--dp-wine)!important;border-color:var(--dp-red)!important}.month-tab small{color:inherit!important}.month-section{background:transparent!important}.section-kicker{letter-spacing:.14em!important}.post-card{background:rgba(255,253,247,.88)!important;border:1px solid rgba(190,0,30,.48)!important;box-shadow:4px 4px 0 rgba(75,16,24,.1)!important}.post-art{background:#f1eadc!important;display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:flex-start!important;padding:24px!important}.post-copy{background:rgba(255,253,247,.7)!important}.art-window{position:relative!important;width:min(100%,540px)!important;height:auto!important;aspect-ratio:var(--slide-ratio,4/5)!important;margin:0 auto!important;background:#fffdf7!important;border:1px solid rgba(190,0,30,.45)!important;overflow:hidden!important}.slide-link{display:block!important;width:100%!important;height:100%!important;background:#fffdf7!important}.slide-link img{display:block!important;width:100%!important;height:100%!important;object-fit:contain!important}.slide-arrow{z-index:5!important;width:50px!important;height:50px!important;display:grid!important;place-items:center!important;border-radius:12px!important;background:var(--dp-yellow)!important;color:var(--dp-bright-red)!important;border:1px solid var(--dp-bright-red)!important;box-shadow:4px 4px 0 rgba(50,50,50,.2)!important;font-size:25px!important;line-height:1!important}.art-controls{width:min(100%,540px)!important;margin:12px auto 0!important;color:var(--dp-red)!important}.slide-dots{display:none!important}.slide-thumbnails{display:flex;width:min(100%,540px);margin:10px auto 0;gap:0;overflow-x:auto;overflow-y:hidden;border:1px solid rgba(190,0,30,.45)}.slide-thumbnail{position:relative;display:block;flex:1 1 0;min-width:0;aspect-ratio:4/5;margin:0;padding:0;border:0;border-radius:0;background:#fffdf7;cursor:pointer;overflow:hidden}.slide-thumbnail img{display:block;width:100%;height:100%;object-fit:cover}.slide-thumbnail.is-active{z-index:1;outline:3px solid var(--dp-red);outline-offset:-3px}.slide-thumbnail:focus-visible{z-index:2;outline:3px solid var(--dp-wine);outline-offset:-3px}.image-link,.copy-button{border-color:var(--dp-red)!important;color:var(--dp-red)!important}.copy-button{background:var(--dp-yellow)!important;color:var(--dp-wine)!important;border:1px solid var(--dp-red)!important}.caption-shell{background:#fffdf7!important;border-color:var(--dp-red)!important}.caption-input,.hashtags-input{background:#fffdf7!important;color:var(--dp-ink)!important;border-color:rgba(190,0,30,.38)!important;font-family:Onest,Arial,sans-serif!important}.caption-input:focus,.hashtags-input:focus{outline-color:var(--dp-yellow)!important}.future-months{border-color:rgba(190,0,30,.55)!important;background:var(--dp-wine)!important;color:var(--dp-cream)!important}.future-months h2,.future-months .section-kicker,.future-months p{color:var(--dp-yellow)!important}.future-icon,.future-badge{background:var(--dp-yellow)!important;color:var(--dp-wine)!important}.footer{border-top:1px solid rgba(190,0,30,.35)!important}.footer .brand-label{color:var(--dp-red)!important}@media(max-width:760px){.post-art{padding:12px!important}.art-window,.art-controls,.slide-thumbnails{width:min(100%,460px)!important}.slide-thumbnail{aspect-ratio:4/5}.dp-brand-logo{width:122px}}`;
  document.head.append(style);
  document.querySelectorAll(".brand-mark").forEach((mark) => {
    const logo = document.createElement("img"); logo.className = "dp-brand-logo"; logo.src = "https://dpsite.web.app/assets/img/dp-logo.svg?v=f914e00b"; logo.alt = "Dog & Pony"; mark.replaceWith(logo);
  });
  document.querySelectorAll(".post-card").forEach((card) => {
    const windowEl = card.querySelector(".art-window");
    const controls = card.querySelector(".art-controls");
    const dots = Array.from(card.querySelectorAll(".slide-dot"));
    const image = card.querySelector(".slide-link img");
    if (!windowEl || !image) return;
    const setRatio = () => { if (image.naturalWidth && image.naturalHeight) windowEl.style.setProperty("--slide-ratio", image.naturalWidth + " / " + image.naturalHeight); };
    image.addEventListener("load", setRatio);
    new MutationObserver(setRatio).observe(image,{attributes:true,attributeFilter:["src"]});
    setRatio();
    if (!controls || dots.length < 2) return;
    const count = card.querySelector(".slide-count");
    const currentMatch = count && count.textContent.match(/(\d+)\s*\//);
    const currentIndex = Math.max(0, Number(currentMatch ? currentMatch[1] : 1) - 1);
    const sources = [];
    dots.forEach((dot, index) => { dot.click(); sources.push(image.src); });
    (dots[currentIndex] || dots[0]).click();
    const rail = document.createElement("div"); rail.className = "slide-thumbnails"; rail.setAttribute("role","group"); rail.setAttribute("aria-label","Imagens do carrossel");
    const thumbs = dots.map((dot, index) => {
      const button = document.createElement("button"); button.className = "slide-thumbnail"; button.type = "button";
      const label = (dot.getAttribute("aria-label") || "").replace(/^Ir para slide \d+:?\s*/i, "");
      button.setAttribute("aria-label", label ? "Exibir " + label : "Exibir slide " + (index + 1));
      const thumb = document.createElement("img"); thumb.src = sources[index]; thumb.alt = ""; thumb.loading = "lazy"; button.append(thumb);
      button.addEventListener("click", () => { dot.click(); sync(); }); rail.append(button); return button;
    });
    function sync() {
      thumbs.forEach((thumb, i) => { const active = dots[i].getAttribute("aria-pressed") === "true" || dots[i].classList.contains("is-active"); thumb.classList.toggle("is-active", active); thumb.setAttribute("aria-current", active ? "true" : "false"); });
      if (image.naturalWidth && image.naturalHeight) windowEl.style.setProperty("--slide-ratio", image.naturalWidth + " / " + image.naturalHeight);
    }
    dots.forEach(dot => dot.addEventListener("click", () => requestAnimationFrame(sync)));
    image.addEventListener("load", sync); new MutationObserver(sync).observe(image,{attributes:true,attributeFilter:["src"]});
    windowEl.after(rail); sync();
  });
  const pageTitle = document.querySelector("#page-title");
  const monthTabs = Array.from(document.querySelectorAll(".month-tab"));
  const updateMonthTitle = (tab) => {
    if (!pageTitle || !tab) return;
    const month = tab.id === "tab-december" ? "DECEMBER" : "NOVEMBER";
    const year = document.createElement("span");
    year.textContent = "2026";
    pageTitle.replaceChildren(document.createTextNode(month), document.createElement("br"), year);
  };
  monthTabs.forEach((tab) => tab.addEventListener("click", () => updateMonthTitle(tab)));
  updateMonthTitle(monthTabs.find((tab) => tab.getAttribute("aria-selected") === "true") || monthTabs[0]);
  if (monthTabs[0]) new MutationObserver(() => updateMonthTitle(monthTabs.find((tab) => tab.getAttribute("aria-selected") === "true") || monthTabs[0])).observe(monthTabs[0].parentElement, {subtree:true, attributes:true, attributeFilter:["aria-selected"]});
})();
