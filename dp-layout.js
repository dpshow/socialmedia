(() => {
  const style = document.createElement("style");
  style.textContent =     ".hero{background-color:#faf5eb!important;background-image:none!important;color:#211d1a!important}.hero::before,.hero::after{display:none!important}.hero-deck,.hero-note{color:#211d1a!important}.post-card{width:calc(100% - 48px)!important;max-width:1480px!important;margin-inline:auto!important;grid-template-columns:minmax(0,1fr) minmax(0,1fr)!important}.post-art{padding:20px!important}.art-window,.art-controls,.slide-thumbnails{width:min(100%,520px)!important}.slide-thumbnail{aspect-ratio:var(--slide-ratio,4/5)!important}@media(max-width:760px){.post-card{width:calc(100% - 24px)!important;grid-template-columns:1fr!important}.post-art{padding:12px!important}.art-window,.art-controls,.slide-thumbnails{width:min(100%,460px)!important}}";
  document.head.append(style);
  function syncRatios() {
    document.querySelectorAll(".post-card").forEach((card) => {
      const image = card.querySelector(".art-window img");
      const rail = card.querySelector(".slide-thumbnails");
      if (!image || !rail || !image.naturalWidth || !image.naturalHeight) return;
      const ratio = image.naturalWidth + " / " + image.naturalHeight;
      rail.style.setProperty("--slide-ratio", ratio);
    });
  }
  syncRatios();
  document.addEventListener("click", () => requestAnimationFrame(syncRatios), true);
  document.addEventListener("load", syncRatios, true);
  new MutationObserver(syncRatios).observe(document.body, { childList: true, subtree: true });
})();
