(() => {
  const style = document.createElement("style");
  style.textContent =     ":root{--body:Onest,Arial,sans-serif;--display:'Big Shoulders',Impact,sans-serif;--mono:Onest,Arial,sans-serif}body{font-family:Onest,Arial,sans-serif!important}.hero h1,.month-heading h2,.post-title,.future-months h2{font-weight:600!important}.hero{background-color:#faf5eb!important;background-image:none!important;color:#211d1a!important}.hero::before,.hero::after{display:none!important}.hero-deck,.hero-note{color:#211d1a!important}.hero-stage .stage-ring,.hero-stage .stage-ring span{color:#4b1018!important;border-color:#be001e!important}.hero-stage .stage-caption{color:#be001e!important}.post-card{width:calc(100% - 48px)!important;max-width:1480px!important;margin-inline:auto!important;grid-template-columns:minmax(0,1fr) minmax(0,1fr)!important}.post-art{padding:20px!important}.art-window,.art-controls,.slide-thumbnails{width:min(100%,520px)!important}.art-window{display:block!important;overflow:visible!important}.art-window .slide-link{position:absolute!important;inset:0!important;width:100%!important;height:100%!important}.art-window .slide-arrow{position:absolute!important;top:50%!important;transform:translateY(-50%)!important;z-index:5!important}.art-window .slide-arrow.prev{left:-48px!important}.art-window .slide-arrow.next{right:-48px!important}.art-window .slide-link img{display:block!important;width:100%!important;height:100%!important;max-width:none!important;max-height:none!important;object-fit:contain!important}.slide-thumbnail{aspect-ratio:var(--slide-ratio,4/5)!important}@media(max-width:760px){.post-card{width:calc(100% - 24px)!important;grid-template-columns:1fr!important}.post-art{padding:12px!important}.art-window,.art-controls,.slide-thumbnails{width:min(100%,460px)!important}.art-window{display:block!important;overflow:visible!important}.art-window .slide-link{position:absolute!important;inset:0!important;width:100%!important;height:100%!important}.art-window .slide-arrow{position:absolute!important;top:50%!important;transform:translateY(-50%)!important;z-index:5!important}.art-window .slide-arrow.prev{left:-48px!important}.art-window .slide-arrow.next{right:-48px!important}.art-window .slide-link img{display:block!important;width:100%!important;height:100%!important;max-width:none!important;max-height:none!important;object-fit:contain!important}}";
  document.head.append(style);
  function syncRatios() {
    document.querySelectorAll(".post-card").forEach((card) => {
      const image = card.querySelector(".art-window img");
      const rail = card.querySelector(".slide-thumbnails");
      const dots = Array.from(card.querySelectorAll(".slide-dot"));
      const thumbs = Array.from(card.querySelectorAll(".slide-thumbnail"));
      dots.forEach((dot, index) => {
        const active = dot.getAttribute("aria-pressed") === "true" || dot.classList.contains("is-active");
        if (thumbs[index]) {
          thumbs[index].classList.toggle("is-active", active);
          if (thumbs[index].getAttribute("aria-current") !== (active ? "true" : "false")) {
            thumbs[index].setAttribute("aria-current", active ? "true" : "false");
          }
        }
      });
      if (image && rail && image.naturalWidth && image.naturalHeight) {
        rail.style.setProperty("--slide-ratio", image.naturalWidth + " / " + image.naturalHeight);
      }
    });
  }
  syncRatios();
  document.addEventListener("click", () => requestAnimationFrame(syncRatios), true);
  document.addEventListener("load", syncRatios, true);
  new MutationObserver(syncRatios).observe(document.body, { childList: true, attributes: true, subtree: true, attributeFilter: ["aria-pressed", "class", "src"] });
})();































































































































