/* D&P Social Review — the whole page, one file.
   Content: posts.js (English, what gets published) + posts-pt.js (Portuguese reading aid).
   Interface text: i18n.js. Review data: review-store.js. */
(() => {
  "use strict";
  const STATIC = window.MONTHS || [];
  const ART = window.ART || {};          // art for posts created on the page: { id: { folder, files: [], zip } }
  /* Apps Script web app that e-mails Felipe when a post is approved for design
     (tools/notify-apps-script.gs). Empty = no e-mail. */
  /* 1 = the deployed script only knows "design"; 2 = it also e-mails Felipe + Anne on "approved" */
  const NOTIFY_V = 2; // set to 3 once the script that e-mails Gillian + Anne on "review" is deployed
  const NOTIFY_URL = "https://script.google.com/macros/s/AKfycbyJH-uo0Bzi-Bu1b85fjN8oL-sPCx5et-ooxKC5hFpf6G1T7KoncP8_3Mcrsjp0vqWpFQ/exec";
  const STATUSES = ["copy", "design", "review", "adjust", "approved", "scheduled", "published"];
  const CHARS = ["bear", "elephant", "monkey"];
  /* the furthest checked step colours the card */
  const topStep = (list) => [...STATUSES].reverse().find((x) => (list || []).includes(x)) || "";
  let MONTHS = [];
  const POSTS = {};
  const PT = window.POSTS_PT || { months: {}, posts: {} };
  const L = window.I18N;
  const t = window.dpT;
  const S = window.ReviewStore;
  const $ = (s, el = document) => el.querySelector(s);
  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const pad = (n) => String(n).padStart(2, "0");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hasGsap = () => !reduced && window.gsap;
  const pt = () => L.lang === "pt";

  /* ---------- localized content ---------- */
  const cap1 = (x) => x.charAt(0).toUpperCase() + x.slice(1);
  const monthName = (m) => (pt() && PT.months[m.id] && PT.months[m.id].name)
    || (pt() && m.dynamic ? cap1(new Date(m.year, +m.id.slice(5) - 1, 15).toLocaleDateString("pt-BR", { month: "long" })) : m.name);
  const monthLabel = (m) => `${monthName(m)} ${m.year}`;
  const headline = (m) => (pt() && PT.months[m.id] && PT.months[m.id].headline) || m.headline || "";
  const ptPost = (p) => PT.posts[p.id] || {};
  const field = (p, k) => (pt() && ptPost(p)[k]) || p[k] || "";
  const isISO = (d) => /^\d{4}-\d{2}-\d{2}$/.test(d || "");
  const fmtDay = (d, long) => isISO(d)
    ? new Date(d + "T12:00:00").toLocaleDateString(pt() ? "pt-BR" : "en-US", long ? { weekday: "short", month: "short", day: "numeric", year: "numeric" } : { month: "short", day: "numeric" })
    : (d || "");
  const nPosts = (n) => `${pad(n)} ${n === 1 ? t("post") : t("posts")}`;

  let unsubs = [];
  const fmtDate = (v) => {
    const d = new Date(v);
    return isNaN(d) ? String(v || "") : new Intl.DateTimeFormat(pt() ? "pt-BR" : "en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }).format(d);
  };
  const fail = (e) => { console.error(e); toast(e && e.message ? e.message : t("save.failGeneric"), 6000); };

  /* ---------- paths ---------- */
  const base = (f) => f.replace(/\.[^.]+$/, "");
  const full = (p, f) => `assets/${p._folder}/${f}`;
  const view = (f) => `assets/view/${base(f)}.webp`;
  const thumb = (f) => `assets/thumb/${base(f)}.webp`;
  const isVideo = (f) => /\.(mp4|mov|webm)$/i.test(f || "");

  /* ---------- toast / clipboard / download ---------- */
  let toastTimer;
  function toast(msg, ms = 2600) {
    const el = $(".toast");
    el.textContent = msg;
    el.classList.add("is-on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("is-on"), ms);
  }
  async function copyText(text) {
    try { await navigator.clipboard.writeText(text); return true; }
    catch {
      const h = document.createElement("textarea");
      h.value = text; h.style.cssText = "position:fixed;opacity:0";
      document.body.append(h); h.select();
      const ok = document.execCommand("copy"); h.remove(); return ok;
    }
  }
  function download(href) {
    const a = document.createElement("a");
    a.href = href; a.download = href.split("/").pop();
    document.body.append(a); a.click(); a.remove();
  }

  /* ---------- static text ---------- */
  function applyStatic() {
    document.documentElement.lang = pt() ? "pt-BR" : "en";
    document.querySelectorAll("[data-i18n]").forEach((el) => { el.textContent = t(el.dataset.i18n); });
    document.querySelectorAll("[data-i18n-html]").forEach((el) => { el.innerHTML = t(el.dataset.i18nHtml); });
    document.querySelectorAll("[data-i18n-aria]").forEach((el) => el.setAttribute("aria-label", t(el.dataset.i18nAria)));
    document.querySelectorAll(".lang button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.lang === L.lang));
  }

  /* ---------- model: posts grouped by month of their (editable) date ---------- */
  const effDate = (p) => { const d = S.get(p.id).date; return isISO(d) ? d : (isISO(p.date) ? p.date : ""); };
  function monthMeta(id) {
    const st = STATIC.find((m) => m.id === id);
    if (st) return st;
    const [y, mo] = id.split("-").map(Number);
    return { id, name: new Date(y, mo - 1, 15).toLocaleDateString("en-US", { month: "long" }), year: y, headline: "", character: CHARS[(mo - 1) % 3], dynamic: true };
  }
  function buildModel() {
    const all = [];
    STATIC.forEach((m) => m.posts.forEach((p, i) => all.push({ ...p, _folder: m.folder, _home: m.id, _order: i })));
    S.customPosts().forEach((c, i) => {
      if (!isISO(c.date)) return;
      const art = ART[c.id] || {};
      const brief = c.slides && c.slides.length ? c.slides : [""];
      all.push({
        id: c.id, custom: true, date: c.date, title: c.title, subtitle: c.subtitle, caption: c.caption, hashtags: c.hashtags,
        links: (c.links && c.links.length ? c.links : (c.link ? [c.link] : [])), brief, slides: brief.map((txt, j) => [(art.files || [])[j] || null, txt]), zip: art.zip,
        createdBy: c.createdBy || "", _folder: art.folder || "", _home: c.date.slice(0, 7), _order: 1000 + i,
      });
    });
    Object.keys(POSTS).forEach((k) => delete POSTS[k]);
    all.forEach((p) => { POSTS[p.id] = p; });
    const groups = {};
    STATIC.forEach((m) => { groups[m.id] = []; });
    all.forEach((p) => { const d = effDate(p); const k = d ? d.slice(0, 7) : p._home; (groups[k] = groups[k] || []).push(p); });
    MONTHS = Object.keys(groups).sort().map((id) => ({
      ...monthMeta(id),
      posts: groups[id].sort((a, b) => (effDate(a) || "9").localeCompare(effDate(b) || "9") || a._order - b._order),
    }));
  }
  const signature = () => MONTHS.map((m) => m.id + ":" + m.posts.map((p) => p.id).join(",")).join("|") + JSON.stringify(S.customPosts());

  /* rebuild and redraw, keeping slides; optionally jump to one post */
  function refresh(focusId) {
    const slides = {};
    document.querySelectorAll(".post").forEach((p) => { slides[p.id.replace(/^post-/, "")] = +p.dataset.slide || 0; });
    const y = scrollY;
    buildModel();
    let target = current && MONTHS.some((m) => m.id === current.id) ? current.id : pickInitial();
    if (focusId) { const hm = MONTHS.find((m) => m.posts.some((p) => p.id === focusId)); if (hm) target = hm.id; }
    renderTabs(target);
    showMonth(target, false, { slides });
    if (!focusId && deepPending && MONTHS.some((m) => m.posts.some((p) => p.id === deepPending))) { focusId = deepPending; deepPending = null; return refresh(focusId); }
    if (focusId && $(`#post-${CSS.escape(focusId)}`)) requestAnimationFrame(() => scrollToEl($(`#post-${CSS.escape(focusId)}`)));
    else scrollTo(0, y);
  }
  let lastSig = "";
  let deepPending = new URLSearchParams(location.search).get("post");
  let pendingRefresh = false;
  function maybeRefresh() {
    const before = lastSig;
    const now = (buildModel(), signature());
    lastSig = now;
    if (now === before) return;
    const a = document.activeElement;
    if (a && $("#post-list").contains(a) && /^(TEXTAREA|INPUT)$/.test(a.tagName)) { pendingRefresh = true; return; }
    refresh();
  }

  /* ---------- months ---------- */
  function pickInitial() {
    const fromHash = location.hash.replace("#", "");
    if (MONTHS.some((m) => m.id === fromHash)) return fromHash;
    const now = new Date();
    const cur = `${now.getFullYear()}-${pad(now.getMonth() + 1)}`;
    return (MONTHS.find((m) => m.id === cur) || MONTHS[MONTHS.length - 1]).id;
  }

  function renderTabs(activeId) {
    const box = $("#month-tabs");
    box.innerHTML = MONTHS.map((m) => `<button class="tab" role="tab" type="button" data-month="${m.id}" aria-selected="${m.id === activeId}" tabindex="${m.id === activeId ? 0 : -1}" aria-controls="post-list">${esc(monthName(m))} <small>${nPosts(m.posts.length)}</small></button>`).join("");
    box.querySelectorAll(".tab").forEach((tab) => {
      tab.addEventListener("click", () => showMonth(tab.dataset.month, true));
      tab.addEventListener("keydown", (e) => {
        if (!["ArrowLeft", "ArrowRight"].includes(e.key)) return;
        e.preventDefault();
        const tabs = [...box.querySelectorAll(".tab")];
        const next = tabs[(tabs.indexOf(tab) + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length];
        next.focus(); next.click();
      });
    });
  }

  function setHeroTitle(text, animate) {
    const h = $("#hero-title");
    h.setAttribute("aria-label", text);
    h.innerHTML = [...text].map((c) => c === " " ? " " : `<span class="ch" aria-hidden="true">${esc(c)}</span>`).join("");
    if (animate && hasGsap()) gsap.from(h.querySelectorAll(".ch"), { yPercent: 70, opacity: 0, duration: .55, ease: "power3.out", stagger: .025 });
  }

  let current = null;
  function showMonth(id, fromUser, opts = {}) {
    const m = MONTHS.find((x) => x.id === id);
    if (!m) return;
    const changed = !current || current.id !== id;
    current = m;
    document.title = t("doc.title", { m: monthLabel(m) });
    if (location.hash !== `#${id}`) history.replaceState(null, "", location.pathname + location.search + `#${id}`);
    document.querySelectorAll(".tab").forEach((tb) => {
      const on = tb.dataset.month === id;
      tb.setAttribute("aria-selected", on); tb.tabIndex = on ? 0 : -1;
    });
    setHeroTitle(monthLabel(m), changed);
    $("#month-kicker").textContent = `${monthLabel(m)} · ${nPosts(m.posts.length)}`;
    $("#month-headline").textContent = headline(m);
    const ch = $("#hero-char");
    const src = `assets/brand/${m.character || "bear"}.webp`;
    if (!ch.src.endsWith(src)) {
      ch.src = src;
      if (hasGsap()) gsap.fromTo(ch, { y: 40, opacity: 0, rotate: -4 }, { y: 0, opacity: 1, rotate: 0, duration: .7, ease: "back.out(1.6)" });
    }
    const list = $("#post-list");
    unsubs.forEach((u) => u()); unsubs = [];
    list.replaceChildren(...m.posts.map((p) => renderPost(m, p, (opts.slides || {})[p.id] || 0)));
    if (changed && hasGsap()) {
      gsap.from(list.children, { y: 40, opacity: 0, duration: .6, ease: "power2.out", stagger: .08, clearProps: "transform,opacity" });
    }
    window.ScrollTrigger && ScrollTrigger.refresh();
    requestAnimationFrame(() => list.querySelectorAll("textarea.field").forEach(autosize));
    if (fromUser) scrollToEl($("#posts"));
  }

  function scrollToEl(el) {
    const y = el.getBoundingClientRect().top + scrollY - 90;
    if (window.__lenis) window.__lenis.scrollTo(y, { duration: 1.1 });
    else scrollTo({ top: y, behavior: reduced ? "auto" : "smooth" });
  }

  /* ---------- posts ---------- */
  function captionSource(m, post) {
    return post.captionFrom ? POSTS[post.captionFrom] || post : post;
  }
  function autosize(el) { el.style.height = "auto"; el.style.height = el.scrollHeight + 2 + "px"; }

  const NETWORKS = [["linkedin", "LinkedIn"], ["instagram", "Instagram"], ["x", "X"], ["facebook", "Facebook"]];

  /* a slide is [file, alt]; file null/"" = artwork not made yet */
  const hasArt = (s) => !!(s && s[0]);

  function placeholder(i, n, alt) {
    return `<div class="pending" role="img" aria-label="${esc(t("art.pending"))}: ${esc(alt || "")}">
      <span class="pending__mark"></span>
      <span class="pending__title">${esc(t("art.pending"))}</span>
      ${n > 1 ? `<span class="pending__n">${esc(t("art.slideOf", { n: i + 1, total: n }))}</span>` : ""}
      ${alt ? `<span class="pending__alt">${esc(alt)}</span>` : ""}
    </div>`;
  }

  function renderPost(m, post, startIdx) {
    const slides = post.slides && post.slides.length ? post.slides : [[null, ""]];
    const n = slides.length;
    const multi = n > 1;
    const ready = slides.every(hasArt);
    const made = slides.filter(hasArt).length;
    const src = captionSource(m, post);
    const orig = { caption: src.caption || "", hashtags: src.hashtags || "" };
    const ptCaption = pt() ? (ptPost(src).caption || "") : "";
    S.register(post.id, { title: post.title, month: `${m.name} ${m.year}` });
    const who = (e) => e ? cap1(String(e).split("@")[0]) : "";
    const st = S.get(post.id);

    const el = document.createElement("article");
    el.className = "post";
    el.id = `post-${post.id}`;
    el.dataset.status = topStep(st.steps);

    const kind = multi ? t("kind.carousel", { n }) : (isVideo(slides[0][0]) ? t("kind.video") : t("kind.single"));
    const progress = !ready ? ` · ${t("art.progress", { made, n })}` : "";

    el.innerHTML = `
      <div class="art"><div class="art__inner">
        <div class="stage">
          <div class="holder">
            <div class="holder__frame" data-frame></div>
            ${multi ? `<button class="arrow arrow--prev" type="button" aria-label="${esc(t("slide.prev"))}"><svg><use href="#ic-prev"/></svg></button>
            <button class="arrow arrow--next" type="button" aria-label="${esc(t("slide.next"))}"><svg><use href="#ic-next"/></svg></button>` : ""}
          </div>
        </div>
        ${multi ? `<div class="count" aria-live="polite"></div>
        <ul class="thumbs" style="--n:${n}">${slides.map(([f, a], i) => `<li><button class="thumb${f ? "" : " thumb--pending"}" type="button" data-i="${i}" aria-label="${esc(t("slide.n", { n: i + 1, a: a || t("art.pending") }))}" aria-current="false">${f ? `<img src="${thumb(f)}" alt="" loading="lazy" width="240" height="320">` : `<span>${pad(i + 1)}</span>`}</button></li>`).join("")}</ul>` : ""}
        <div class="downloads">
          <a class="btn btn--acid" data-dl-slide download>${esc(multi ? t("dl.slide") : (isVideo(slides[0][0]) ? (post.silent ? t("dl.videoAudio") : t("dl.video")) : t("dl.art")))}</a>
          ${post.silent ? `<a class="btn" href="${full(post, post.silent)}" download>${esc(t("dl.videoSilent"))}</a>` : ""}
          ${multi && post.zip && ready ? `<a class="btn" href="assets/downloads/${post.zip}" download>${esc(t("dl.carousel", { n }))}</a>` : ""}
        </div>
      </div></div>

      <div class="copy">
        <div>
          <p class="label copy__date"><span class="late" data-late hidden></span><span data-datelabel></span> · ${esc(kind)}${esc(progress)}</p>
          <h3 class="copy__title">${esc(field(post, "title"))}</h3>
          ${field(post, "subtitle") ? `<p class="copy__sub">${esc(field(post, "subtitle"))}</p>` : ""}
          ${post.custom ? `<p class="copy__by">${esc(post.createdBy ? t("np.by", { u: who(post.createdBy) }) : t("np.local"))} <span class="copy__acts"><button class="reset" type="button" data-edit>${esc(t("np.edit"))}</button><span aria-hidden="true">•</span><button class="reset" type="button" data-delpost>${esc(t("np.delete"))}</button></span></p>` : ""}
        </div>

        ${post.custom ? `<div class="block">
          <div class="block__head"><p class="label block__title">${esc(t("np.brief"))}</p></div>
          <ol class="brief">${post.brief.map((x, i) => `<li><span class="label">${esc(post.brief.length > 1 ? t("np.slideN", { n: i + 1 }) : t("np.single"))}</span><p>${esc(x) || `<em>${esc(t("np.noBrief"))}</em>`}</p></li>`).join("")}</ol>
          ${post.links.length ? `<p class="label refs__title">${esc(t("np.links"))}</p><ul class="refs__links">${post.links.map((u) => `<li><a href="${esc(safeUrl(u))}" target="_blank" rel="noopener">${esc(u.replace(/^https?:\/\//, ""))}</a></li>`).join("")}</ul>` : ""}
          <div data-refs></div>
        </div>` : ""}

        <div class="block">
          <div class="block__head"><label class="label block__title" for="date-${post.id}">${esc(t("date.label"))}</label><span class="block__note" data-datenote></span><button class="reset" type="button" data-reset-date>${esc(t("restore"))}</button></div>
          <input class="field field--date" type="date" id="date-${post.id}" min="2026-01-01" max="2030-12-31">
        </div>

        <div class="block">
          <div class="block__head"><p class="label block__title">${esc(t("status.title"))}</p></div>
          <div class="status" role="group" aria-label="${esc(t("status.title"))}">
            ${STATUSES.map((v) => `<button type="button" role="checkbox" data-v="${v}" aria-checked="${st.steps.includes(v)}" aria-pressed="${st.steps.includes(v)}">${esc(t(`status.${v}`))}</button>`).join("")}
          </div>
        </div>

        <div class="block">
          <div class="block__head"><label class="label block__title" for="cap-${post.id}">${esc(t("caption.label"))}</label><span class="block__note" data-save></span><button class="reset" type="button" data-reset="caption">${esc(t("restore"))}</button></div>
          <textarea class="field" id="cap-${post.id}" data-f="caption" rows="4" spellcheck="true" lang="en"></textarea>
          ${ptCaption ? `<div class="translation"><p class="label translation__label">${esc(t("translation.label"))}</p><p class="translation__note" data-trnote hidden>${esc(t("translation.edited"))}</p><div class="translation__text" lang="pt-BR">${esc(ptCaption)}</div></div>` : ""}
          <div class="block__head" style="margin-top:20px"><label class="label block__title" for="tag-${post.id}">${esc(t("hashtags.label"))}</label><button class="reset" type="button" data-reset="hashtags">${esc(t("restore"))}</button></div>
          <textarea class="field field--tags" id="tag-${post.id}" data-f="hashtags" rows="1" placeholder="${esc(t("hashtags.ph"))}"></textarea>
          <div class="field__row">
            <button class="btn btn--acid" type="button" data-copy="all">${esc(t("copy.all"))}</button>
            <button class="btn btn--plain" type="button" data-copy="caption">${esc(t("copy.caption"))}</button>
            <button class="btn btn--plain" type="button" data-copy="hashtags">${esc(t("copy.hashtags"))}</button>
          </div>
        </div>

        <div class="block">
          <div class="block__head"><p class="label block__title">${esc(t("net.title"))}</p><span class="block__note">${esc(t("net.note"))}</span></div>
          <div class="nets" role="group" aria-label="${esc(t("net.title"))}">
            ${NETWORKS.map(([k, name]) => `<label class="net"><input type="checkbox" value="${k}" ${(st.networks || []).includes(k) ? "checked" : ""}><span class="net__icon" title="${name}"><svg aria-hidden="true"><use href="#ic-${k}"/></svg></span><span class="net__check" aria-hidden="true"></span><span class="sr">${name}</span></label>`).join("")}
          </div>
        </div>

        <div class="block">
          <div class="block__head"><p class="label block__title">${esc(t("notes.title"))}</p><span class="badge" data-count></span></div>
          <form class="newticket">
            <textarea class="field" aria-label="${esc(t("notes.aria"))}" placeholder="${esc(t("notes.ph"))}"></textarea>
            <div><button class="btn btn--sm" type="submit">${esc(t("notes.add"))}</button></div>
          </form>
          <div class="tickets"></div>
        </div>
      </div>`;

    /* --- slides --- */
    let idx = 0;
    const frame = $("[data-frame]", el);
    const dl = $("[data-dl-slide]", el);
    function paint(i, animate) {
      idx = (i + n) % n;
      const [f, a] = slides[idx];
      const html = f
        ? (isVideo(f)
          ? `<video src="${full(post, f)}" poster="${view(f)}" aria-label="${esc(a)}" autoplay muted loop playsinline preload="metadata" width="1080" height="1440"></video><button class="sound" type="button" data-sound aria-pressed="false" aria-label="${esc(t("video.sound"))}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z"/><path class="sound__on" d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path class="sound__off" d="M16 9l5 6M21 9l-5 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button>`
          : `<a href="${full(post, f)}" target="_blank" rel="noopener"><img src="${view(f)}" alt="${esc(a)}" width="1080" height="1440" decoding="async"></a>`)
        : placeholder(idx, n, a);
      if (animate && hasGsap()) {
        gsap.to(frame.firstElementChild || frame, { opacity: 0, duration: .14, onComplete: () => { frame.innerHTML = html; gsap.from(frame.firstElementChild, { opacity: 0, duration: .22 }); } });
      } else frame.innerHTML = html;
      if (f) { dl.href = full(post, f); dl.removeAttribute("aria-disabled"); dl.classList.remove("is-off"); }
      else { dl.removeAttribute("href"); dl.setAttribute("aria-disabled", "true"); dl.classList.add("is-off"); }
      const c = $(".count", el); if (c) c.textContent = `${pad(idx + 1)} / ${pad(n)}`;
      el.querySelectorAll(".thumb").forEach((tb, j) => tb.setAttribute("aria-current", j === idx));
      const nx = slides[idx + 1]; if (nx && nx[0]) new Image().src = view(nx[0]);
    }
    frame.addEventListener("click", (e) => {
      const b = e.target.closest("[data-sound]");
      if (!b) return;
      const v = $("video", frame);
      if (!v) return;
      v.muted = !v.muted;
      if (!v.muted) { v.currentTime = 0; v.play().catch(() => {}); }
      b.setAttribute("aria-pressed", String(!v.muted));
    });
    paint(Math.min(startIdx, n - 1), false);
    el.dataset.slide = idx;
    const go = (i) => { paint(i, true); el.dataset.slide = idx; };
    if (multi) {
      $(".arrow--prev", el).addEventListener("click", () => go(idx - 1));
      $(".arrow--next", el).addEventListener("click", () => go(idx + 1));
      el.querySelectorAll(".thumb").forEach((tb) => tb.addEventListener("click", () => go(+tb.dataset.i)));
      $(".art", el).addEventListener("keydown", (e) => {
        if (e.key === "ArrowLeft") { e.preventDefault(); go(idx - 1); }
        if (e.key === "ArrowRight") { e.preventDefault(); go(idx + 1); }
      });
    }

    let shownSteps = st.steps.slice();
    const curSteps = () => shownSteps;
    /* --- late: the publish date has passed and it is not published yet --- */
    const lateEl = $("[data-late]", el);
    const drawLate = () => {
      const d = effDate(post);
      const now = new Date();
      const today = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
      const late = isISO(d) && d < today && !curSteps().includes("published");
      lateEl.hidden = !late;
      el.classList.toggle("is-late", late);
      if (late) {
        const days = Math.round((new Date(today + "T12:00:00") - new Date(d + "T12:00:00")) / 864e5);
        lateEl.textContent = t(days === 1 ? "late.one" : "late.n", { n: days });
      }
    };

    /* --- publish date (editable; original comes from posts.js) --- */
    const dIn = $(".field--date", el);
    const dLabel = $("[data-datelabel]", el);
    const dNote = $("[data-datenote]", el);
    const dReset = $("[data-reset-date]", el);
    const origDate = isISO(post.date) ? post.date : "";
    const drawDate = (v) => {
      const d = isISO(v) ? v : origDate;
      if (document.activeElement !== dIn) dIn.value = d;
      dLabel.textContent = d ? fmtDay(d, true) : field(post, "date");
      const moved = d && origDate && d !== origDate;
      dNote.textContent = moved ? t("date.moved", { d: fmtDay(origDate) }) : (post.tentative ? t("date.tentative") : "");
      dReset.hidden = !moved;
      drawLate();
    };
    drawDate(st.date);
    dIn.addEventListener("change", async () => {
      const v = dIn.value;
      if (!isISO(v)) return;
      drawDate(v);
      try { await S.setText(post.id, "date", v === origDate ? null : v); toast(t("toast.date"), 1600); lastSig = ""; dIn.blur(); refresh(post.id); }
      catch (e) { drawDate(S.get(post.id).date); fail(e); }
    });
    dReset.addEventListener("click", async () => {
      dIn.value = origDate; drawDate(null);
      try { await S.setText(post.id, "date", null); toast(t("toast.restored"), 1600); lastSig = ""; refresh(post.id); } catch (e) { fail(e); }
    });

    /* --- status --- */
    const drawStatus = (list) => {
      shownSteps = (list || []).slice();
      el.dataset.status = topStep(shownSteps);
      el.querySelectorAll(".status button").forEach((x) => {
        const on = shownSteps.includes(x.dataset.v);
        x.setAttribute("aria-pressed", on); x.setAttribute("aria-checked", on);
      });
      drawLate();
    };
    el.querySelectorAll(".status button").forEach((b) => b.addEventListener("click", async () => {
      const before = shownSteps.slice();
      const k = b.dataset.v;
      const on = !before.includes(k);
      const next = STATUSES.filter((x) => (x === k ? on : before.includes(x)));
      drawStatus(next);
      try {
        await S.setSteps(post.id, next);
        toast(t(on ? "toast.checked" : "toast.unchecked", { s: b.textContent }), 1600);
        if (on && (k === "design" || k === "approved" || k === "review")) notifyDesign(post, effDate(post), k);
      } catch (e) { drawStatus(before); fail(e); }
    }));

    /* --- caption fields --- */
    const fields = {};
    const saveNote = $("[data-save]", el);
    const trNote = $("[data-trnote]", el);
    const timers = {};
    const dirty = {};
    const setSave = (s) => { if (saveNote) saveNote.textContent = s; };
    const markEdited = () => { if (trNote) trNote.hidden = fields.caption.value.trim() === orig.caption.trim(); };
    async function persist(k, v) {
      try {
        setSave(S.connected ? t("save.saving") : "");
        await S.setText(post.id, k, v);
        dirty[k] = false;
        setSave(S.connected ? t("save.team") : t("save.local"));
      } catch (e) { setSave(t("save.fail")); fail(e); }
    }
    el.querySelectorAll("textarea[data-f]").forEach((ta) => {
      const k = ta.dataset.f;
      fields[k] = ta;
      ta.value = typeof st[k] === "string" ? st[k] : orig[k];
      ta.addEventListener("input", () => {
        autosize(ta);
        dirty[k] = true;
        if (k === "caption") markEdited();
        setSave(S.connected ? t("save.editing") : "");
        clearTimeout(timers[k]);
        timers[k] = setTimeout(() => persist(k, ta.value), S.connected ? 1200 : 250);
      });
      ta.addEventListener("blur", () => { if (dirty[k]) { clearTimeout(timers[k]); persist(k, ta.value); } });
    });
    markEdited();
    el.querySelectorAll("[data-reset]").forEach((b) => b.addEventListener("click", async () => {
      const k = b.dataset.reset;
      clearTimeout(timers[k]);
      fields[k].value = orig[k]; autosize(fields[k]); markEdited();
      await persist(k, null);
      toast(t("toast.restored"), 1600);
    }));
    const fullText = () => [fields.caption.value.trim(), fields.hashtags.value.trim()].filter(Boolean).join("\n\n");
    el.querySelectorAll("[data-copy]").forEach((b) => b.addEventListener("click", async () => {
      const k = b.dataset.copy;
      const text = k === "all" ? fullText() : fields[k].value.trim();
      if (!text) return toast(t("toast.nothing"), 1400);
      await copyText(text);
      toast(k === "hashtags" ? t("toast.copiedTags") : k === "caption" ? t("toast.copiedCaption") : t("toast.copiedAll"), 1600);
    }));

    /* --- networks --- */
    const netBoxes = [...el.querySelectorAll(".nets input")];
    const drawNets = (list) => netBoxes.forEach((x) => { x.checked = (list || []).includes(x.value); });
    netBoxes.forEach((x) => x.addEventListener("change", async () => {
      const before = S.get(post.id).networks;
      const list = NETWORKS.map(([k]) => k).filter((k) => netBoxes.find((y) => y.value === k).checked);
      try { await S.setNetworks(post.id, list); }
      catch (e) { drawNets(before); fail(e); }
    }));

    /* --- tickets --- */
    const tList = $(".tickets", el);
    const count = $("[data-count]", el);
    function drawTickets() {
      const list = S.get(post.id).tickets;
      const open = list.filter((x) => !x.done).length;
      count.textContent = list.length ? t("notes.count", { o: open, r: list.length - open }) : "";
      if (!list.length) { tList.innerHTML = `<p class="empty">${esc(t("notes.empty"))}</p>`; return; }
      tList.innerHTML = list.map((x) => `
        <div class="ticket${x.done ? " is-done" : ""}">
          <input type="checkbox" ${x.done ? "checked" : ""} data-id="${esc(x.id)}" aria-label="${esc(t("notes.resolve"))}">
          <div><p>${esc(x.text)}</p><small>${x.by ? `${esc(x.by.charAt(0).toUpperCase() + x.by.slice(1))} · ` : ""}${esc(fmtDate(x.at))}${x.done ? ` · ${esc(t("notes.resolved"))}` : ""}</small></div>
          <button class="ticket__del" type="button" data-del="${esc(x.id)}" aria-label="${esc(t("notes.delete"))}">×</button>
        </div>`).join("");
      tList.querySelectorAll("input").forEach((c) => c.addEventListener("change", async () => {
        c.disabled = true;
        try { await S.setTicketDone(post.id, c.dataset.id, c.checked); }
        catch (e) { c.checked = !c.checked; c.disabled = false; fail(e); }
      }));
      tList.querySelectorAll("[data-del]").forEach((d) => d.addEventListener("click", async () => {
        if (!confirm(t("notes.confirmDel"))) return;
        try { await S.deleteTicket(post.id, d.dataset.del); } catch (e) { fail(e); }
      }));
    }
    const form = $(".newticket", el);
    const nt = $("textarea", form);
    const addBtn = $("button[type=submit]", form);
    nt.addEventListener("input", () => autosize(nt));
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const text = nt.value.trim();
      if (!text) return nt.focus();
      addBtn.disabled = true;
      try { await S.addTicket(post.id, text); nt.value = ""; autosize(nt); }
      catch (err) { fail(err); }
      addBtn.disabled = false;
    });
    nt.addEventListener("keydown", (e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) form.requestSubmit(); });
    drawTickets();

    /* --- someone else changed something (or we signed in) --- */
    unsubs.push(S.on((id) => {
      if (id !== "*" && id !== post.id) return;
      const now = S.get(post.id);
      drawStatus(now.steps);
      drawNets(now.networks);
      drawDate(now.date);
      drawTickets();
      Object.entries(fields).forEach(([k, ta]) => {
        if (document.activeElement === ta || dirty[k]) return;
        const v = typeof now[k] === "string" ? now[k] : orig[k];
        if (ta.value !== v) { ta.value = v; autosize(ta); }
      });
      markEdited();
    }));
    if (!S.connected) el.querySelectorAll("textarea.field, .field--date").forEach((x) => { x.readOnly = true; });
    const refsBox = $("[data-refs]", el);
    const drawRefs = () => {
      if (!refsBox) return;
      const list = S.refs(post.id);
      refsBox.innerHTML = list.length ? `<p class="label refs__title">${esc(t("np.files"))}</p><div class="refs">${list.map((r) => refTile(r)).join("")}</div>` : "";
      refsBox.querySelectorAll("[data-open]").forEach((b) => b.addEventListener("click", () => openRef(list.find((r) => r.id === b.dataset.open))));
    };
    drawRefs();
    if (refsBox) unsubs.push(S.on((id) => { if (id === "refs" || id === "*") drawRefs(); }));
    const editBtn = $("[data-edit]", el);
    if (editBtn) editBtn.addEventListener("click", () => openPostDialog(post));
    const delBtn = $("[data-delpost]", el);
    if (delBtn) delBtn.addEventListener("click", async () => {
      if (!confirm(t("np.confirmDel", { t: post.title }))) return;
      try { await S.deleteCustom(post.id); toast(t("np.deleted"), 2000); lastSig = ""; refresh(); } catch (e) { fail(e); }
    });
    return el;
  }

  /* ---------- reference images / files ---------- */
  const safeUrl = (u) => (/^https?:\/\//i.test(u) ? u : `https://${u}`);
  const isImg = (r) => /^image\//.test(r.type || "");
  function refTile(r, removable) {
    const inner = isImg(r) ? `<img src="${r.data}" alt="">` : `<span class="ref__file">${esc((r.name.split(".").pop() || "file").toUpperCase())}</span>`;
    return `<div class="ref${r.removed ? " is-removed" : ""}"><button type="button" class="ref__open" data-open="${esc(r.id)}" title="${esc(r.name)}">${inner}<span class="ref__name">${esc(r.name)}</span></button>${removable ? `<button type="button" class="ref__x" data-rm="${esc(r.id)}" aria-label="${esc(t("np.remove"))}">×</button>` : ""}</div>`;
  }
  function openRef(r) {
    if (!r) return;
    const [head, b64] = r.data.split(",");
    const bin = atob(b64); const u8 = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
    const url = URL.createObjectURL(new Blob([u8], { type: head.slice(5).split(";")[0] }));
    window.open(url, "_blank", "noopener");
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  }
  const MAX_DATA = 950000; // a Firestore document holds up to 1 MiB
  const readURL = (file) => new Promise((res, rej) => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.onerror = rej; fr.readAsDataURL(file); });
  async function shrinkImage(file) {
    const src = await readURL(file);
    const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
    for (const [max, q] of [[1800, .85], [1400, .78], [1100, .7], [800, .62]]) {
      const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
      const c = document.createElement("canvas");
      c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      const out = c.toDataURL("image/webp", q);
      if (out.length <= MAX_DATA) return { name: file.name.replace(/\.[^.]+$/, "") + ".webp", type: "image/webp", data: out };
    }
    throw new Error(t("np.tooBig", { n: file.name }));
  }
  async function prepareFile(file) {
    if (/^image\//.test(file.type) && !/svg/.test(file.type)) return shrinkImage(file);
    const data = await readURL(file);
    if (data.length > MAX_DATA) throw new Error(t("np.tooBig", { n: file.name }));
    return { name: file.name, type: file.type || "application/octet-stream", data };
  }

  /* ---------- e-mail to Felipe when a post is approved for design ---------- */
  async function notifyDesign(post, date, event = "design") {
    if (!NOTIFY_URL || !S.connected) return;
    if (event !== "design" && NOTIFY_V < 2) return;
    if (event === "review" && NOTIFY_V < 3) return;
    try {
      const token = await S.idToken();
      const link = `${location.origin}${location.pathname}?post=${encodeURIComponent(post.id)}`;
      await fetch(NOTIFY_URL, {
        method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({ token, event, id: post.id, title: post.title, date, slides: post.slides.length, link }),
      });
    } catch (e) { console.error(e); }
  }

  /* ---------- New post / edit post ---------- */
  let editing = null;
  function openPostDialog(post) {
    editing = post || null;
    const dlg = $("#newpost");
    const f = $("#np-form");
    f.reset();
    $("[data-np-title]").textContent = t(post ? "np.editTitle" : "np.title");
    $("[data-np-hint]").textContent = S.connected ? t("np.hintShared") : t("np.hintLocal");
    $("#np-delete").hidden = !post;
    $("#np-status-row").hidden = !!post;
    const src = post || {};
    f.elements.title.value = src.title || "";
    f.elements.subtitle.value = src.subtitle || "";
    f.elements.date.value = post ? effDate(post) : "";
    const n = post ? post.brief.length : 1;
    f.elements.format.value = n > 1 ? "carousel" : "single";
    f.elements.count.value = Math.max(2, n);
    const st = post ? S.get(post.id) : {};
    f.elements.caption.value = post ? (typeof st.caption === "string" ? st.caption : src.caption || "") : "";
    f.elements.hashtags.value = post ? (typeof st.hashtags === "string" ? st.hashtags : src.hashtags || "") : "";
    drawLinkFields(post ? post.links : []);
    npFiles = post ? S.refs(post.id).map((r) => ({ ...r })) : [];
    drawFiles();
    drawSlideFields(post ? post.brief : []);
    $("#np-msg").textContent = "";
    dlg.showModal();
    f.elements.title.focus();
  }
  let npFiles = [];
  function drawLinkFields(values) {
    const box = $("#np-links");
    const keep = values || [...box.querySelectorAll("input")].map((x) => x.value);
    const list = keep.length ? keep : [""];
    box.innerHTML = list.map((v) => `<div class="np__link"><input class="field ghd__input" type="url" placeholder="https://" value="${esc(v)}"><button type="button" class="ref__x" data-rmlink aria-label="${esc(t("np.remove"))}">×</button></div>`).join("");
    box.querySelectorAll("[data-rmlink]").forEach((b, i) => b.addEventListener("click", () => {
      const vals = [...box.querySelectorAll("input")].map((x) => x.value); vals.splice(i, 1); drawLinkFields(vals);
    }));
  }
  function drawFiles() {
    const box = $("#np-files");
    box.innerHTML = npFiles.length ? `<div class="refs">${npFiles.map((r) => refTile(r, true)).join("")}</div>` : "";
    box.querySelectorAll("[data-rm]").forEach((b) => b.addEventListener("click", () => {
      const r = npFiles.find((x) => x.id === b.dataset.rm);
      if (r.isNew) npFiles = npFiles.filter((x) => x !== r); else r.removed = !r.removed;
      drawFiles();
    }));
    box.querySelectorAll("[data-open]").forEach((b) => b.addEventListener("click", () => openRef(npFiles.find((x) => x.id === b.dataset.open))));
    $("#np-pick").classList.toggle("is-off", !S.connected);
    $("[data-files-note]").textContent = S.connected ? t("np.filesNote") : t("np.filesSignin");
  }
  function slideCount() {
    const f = $("#np-form");
    return f.elements.format.value === "carousel" ? Math.min(20, Math.max(2, +f.elements.count.value || 2)) : 1;
  }
  function drawSlideFields(values) {
    const f = $("#np-form");
    const box = $("#np-slides");
    const keep = values || [...box.querySelectorAll("textarea")].map((x) => x.value);
    const n = slideCount();
    $("#np-count-wrap").hidden = n === 1;
    box.innerHTML = Array.from({ length: n }, (_, i) => `<label class="np__slide"><span class="label">${esc(n > 1 ? t("np.slideN", { n: i + 1 }) : t("np.single"))}</span><textarea class="field" rows="2" placeholder="${esc(t("np.slidePh"))}">${esc(keep[i] || "")}</textarea></label>`).join("");
    void f;
  }
  function setupPostDialog() {
    const dlg = $("#newpost");
    const f = $("#np-form");
    const msg = $("#np-msg");
    $("#newpost-open").addEventListener("click", () => openPostDialog(null));
    $("#np-addlink").addEventListener("click", () => {
      const vals = [...$("#np-links").querySelectorAll("input")].map((x) => x.value);
      if (vals.length >= 10) return;
      drawLinkFields([...vals, ""]);
      const ins = $("#np-links").querySelectorAll("input"); ins[ins.length - 1].focus();
    });
    $("#np-file").addEventListener("change", async (ev) => {
      const files = [...ev.target.files]; ev.target.value = "";
      if (!S.connected) return;
      msg.textContent = t("np.reading");
      for (const file of files) {
        try { const r = await prepareFile(file); npFiles.push({ ...r, id: `n${Math.random().toString(36).slice(2)}`, isNew: true }); }
        catch (x) { toast(x.message, 5000); }
      }
      msg.textContent = "";
      drawFiles();
    });
    f.elements.format.addEventListener("change", () => drawSlideFields());
    f.elements.count.addEventListener("input", () => drawSlideFields());
    $("#np-delete").addEventListener("click", async () => {
      if (!editing || !confirm(t("np.confirmDel", { t: editing.title }))) return;
      try { await S.deleteCustom(editing.id); dlg.close(); toast(t("np.deleted"), 2000); lastSig = ""; refresh(); } catch (e) { fail(e); }
    });
    f.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (e.submitter && e.submitter.value === "cancel") return dlg.close();
      const el = f.elements;
      const title = el.title.value.trim();
      const date = el.date.value;
      if (!title) { msg.textContent = t("np.needTitle"); return el.title.focus(); }
      if (!isISO(date)) { msg.textContent = t("np.needDate"); return el.date.focus(); }
      const slides = [...$("#np-slides").querySelectorAll("textarea")].map((x) => x.value.trim());
      const links = [...$("#np-links").querySelectorAll("input")].map((x) => x.value.trim()).filter(Boolean);
      const data = { title, subtitle: el.subtitle.value.trim(), date, caption: el.caption.value.trim(), hashtags: el.hashtags.value.trim(), slides, links };
      msg.textContent = t("save.saving");
      try {
        const wasEditing = editing;
        const id = await S.saveCustom(wasEditing ? wasEditing.id : null, data);
        for (const r of npFiles) {
          if (r.isNew) { msg.textContent = t("np.uploading", { n: r.name }); await S.addRef(id, r); }
          else if (r.removed) await S.deleteRef(r.id);
        }
        if (wasEditing) {
          // the dialog's text becomes the original; drop older on-page edits and date moves
          const st = S.get(id);
          if (typeof st.caption === "string") await S.setText(id, "caption", null);
          if (typeof st.hashtags === "string") await S.setText(id, "hashtags", null);
          if (isISO(st.date)) await S.setText(id, "date", null);
        } else {
          const status = el.status.value;
          if (status) await S.setSteps(id, status === "design" ? ["copy", "design"] : [status]);
          if (status === "design") notifyDesign({ id, title, slides }, date);
        }
        dlg.close();
        toast(t(wasEditing ? "np.updated" : "np.created"), 2200);
        lastSig = "";
        refresh(id);
      } catch (x) { msg.textContent = x.message || t("save.failGeneric"); }
    });
  }

  /* ---------- sign-in (e-mail link) ---------- */
  function openSignin(note) {
    const dlg = $("#signin");
    if (dlg.open) return;
    $("#signin-msg").textContent = note || "";
    dlg.showModal();
    $("#signin-email").focus();
  }
  /* signed out = look, copy and download only; anything that changes the review asks to sign in */
  function setupReadOnly() {
    const bar = $("#ro-bar");
    let wasConnected = false; // the page first renders as signed out
    const sync = () => {
      document.body.classList.toggle("is-readonly", !S.connected);
      bar.hidden = S.connected;
      if (wasConnected !== S.connected) { lastSig = ""; refresh(); }
      wasConnected = S.connected;
    };
    $("#ro-signin").addEventListener("click", () => openSignin(""));
    const EDIT = ".post .status button, .post .nets label, .post .newticket, .post [data-edit], .post [data-delpost], .post .reset, .post .ticket input, .post .ticket__del, .post textarea.field, .post .field--date, #newpost-open";
    document.addEventListener("click", (e) => {
      if (S.connected || S.starting) return;
      const tgt = e.target.closest(EDIT);
      if (!tgt || tgt.closest("a[href]")) return;
      e.preventDefault(); e.stopPropagation();
      openSignin(t("ro.ask"));
    }, true);
    S.on((id) => {
      if (id === "*") sync();
      if (typeof id === "string" && id.startsWith("migrated:")) toast(t("store.migrated", { n: id.split(":")[1] }), 6000);
    });
    return sync;
  }

  function setupSync() {
    const box = $("#sync");
    const dlg = $("#signin");
    const input = $("#signin-email");
    const msg = $("#signin-msg");
    const draw = () => {
      box.innerHTML = S.connected
        ? `<button class="sync__on" type="button" title="${esc(t("sync.hint"))}"><span class="sync__dot"></span>${esc(t("sync.shared", { u: S.user.split("@")[0] }))}</button>`
        : `<button class="btn btn--sm" type="button">${esc(t("sync.signin"))}</button>`;
      $("button", box).addEventListener("click", () => {
        if (S.connected) {
          if (confirm(t("sync.confirmOut"))) S.signOut().then(() => toast(t("sync.out"))).catch(fail);
        } else openSignin("");
      });
    };
    $("#signin-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      if (e.submitter && e.submitter.value === "cancel") return dlg.close();
      const email = input.value.trim();
      if (!email) return input.focus();
      msg.textContent = t("sync.sending");
      try {
        await S.sendLink(email);
        msg.textContent = t("sync.sent", { e: email });
      } catch (x) { msg.textContent = x.message || t("sync.sendFail"); }
    });
    draw();
    S.on((id) => { if (id === "*") draw(); });
    L.on(draw);
    S.start().then((m) => {
      S.starting = false;
      if (m) toast(m, 6000);
      else if (S.connected && sessionStorage.getItem("dp-sr-welcomed") !== S.user) {
        sessionStorage.setItem("dp-sr-welcomed", S.user);
        toast(t("sync.welcome", { u: S.user }), 3600);
      }
    }).catch(fail);
  }

  /* ---------- language switch ---------- */
  function setupLang() {
    document.querySelectorAll(".lang button").forEach((b) => b.addEventListener("click", () => {
      if (b.dataset.lang === L.lang) return;
      if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); // flush unsaved edits
      const slides = {};
      document.querySelectorAll(".post").forEach((p) => { slides[p.id.replace(/^post-/, "")] = +p.dataset.slide || 0; });
      const y = scrollY;
      L.set(b.dataset.lang);
      applyStatic();
      renderTabs(current.id);
      showMonth(current.id, false, { slides });
      scrollTo(0, y);
    }));
  }

  /* ---------- boot ---------- */
  function boot() {
    if (!STATIC.length) return;
    applyStatic();
    buildModel();
    lastSig = signature();
    const deep = new URLSearchParams(location.search).get("post");
    const deepMonth = deep && MONTHS.find((m) => m.posts.some((p) => p.id === deep));
    const first = deepMonth ? deepMonth.id : pickInitial();
    renderTabs(first);
    showMonth(first, false);
    setupLang();
    S.starting = true;
    setupReadOnly();
    setupSync();
    setupPostDialog();
    S.on((id) => { if (id === "*" || id === "custom") maybeRefresh(); });
    $("#post-list").addEventListener("focusout", () => setTimeout(() => {
      if (pendingRefresh && !$("#post-list").contains(document.activeElement)) { pendingRefresh = false; lastSig = ""; maybeRefresh(); }
    }, 50));
    if (deep) setTimeout(() => {
      const target = $(`#post-${CSS.escape(deep)}`);
      if (target) { deepPending = null; scrollToEl(target); }
      else if (!S.connected) toast(t("np.signinToSee"), 5000);
    }, 600);
    addEventListener("hashchange", () => {
      const id = location.hash.replace("#", "");
      if (current && id !== current.id && MONTHS.some((m) => m.id === id)) showMonth(id, true);
    });
    addEventListener("resize", () => document.querySelectorAll("textarea.field").forEach(autosize));
    document.fonts && document.fonts.ready.then(() => document.querySelectorAll("textarea.field").forEach(autosize));

    if (!reduced && window.Lenis) {
      const lenis = new Lenis({ lerp: .11, smoothWheel: true });
      window.__lenis = lenis;
      if (window.gsap && window.ScrollTrigger) {
        gsap.registerPlugin(ScrollTrigger);
        lenis.on("scroll", ScrollTrigger.update);
        gsap.ticker.add((tm) => lenis.raf(tm * 1000));
        gsap.ticker.lagSmoothing(0);
        gsap.to("#hero-char", { yPercent: 12, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
      } else {
        const raf = (tm) => { lenis.raf(tm); requestAnimationFrame(raf); };
        requestAnimationFrame(raf);
      }
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
