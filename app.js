/* D&P Social Review — the whole page, one file.
   Content: posts.js (English, what gets published) + posts-pt.js (Portuguese reading aid).
   Interface text: i18n.js. Review data: review-store.js. */
(() => {
  "use strict";
  const MONTHS = window.MONTHS || [];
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
  const monthName = (m) => (pt() && PT.months[m.id] && PT.months[m.id].name) || m.name;
  const monthLabel = (m) => `${monthName(m)} ${m.year}`;
  const headline = (m) => (pt() && PT.months[m.id] && PT.months[m.id].headline) || m.headline || "";
  const ptPost = (p) => PT.posts[p.id] || {};
  const field = (p, k) => (pt() && ptPost(p)[k]) || p[k] || "";
  const nPosts = (n) => `${pad(n)} ${n === 1 ? t("post") : t("posts")}`;

  let unsubs = [];
  const fmtDate = (v) => {
    const d = new Date(v);
    return isNaN(d) ? String(v || "") : new Intl.DateTimeFormat(pt() ? "pt-BR" : "en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }).format(d);
  };
  const fail = (e) => { console.error(e); toast(e && e.message ? e.message : t("save.failGeneric"), 6000); };

  /* ---------- paths ---------- */
  const base = (f) => f.replace(/\.[^.]+$/, "");
  const full = (m, f) => `assets/${m.folder}/${f}`;
  const view = (f) => `assets/view/${base(f)}.webp`;
  const thumb = (f) => `assets/thumb/${base(f)}.webp`;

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
    return post.captionFrom ? m.posts.find((p) => p.id === post.captionFrom) || post : post;
  }
  function autosize(el) { el.style.height = "auto"; el.style.height = el.scrollHeight + 2 + "px"; }

  const NETWORKS = [
    ["instagram", "Instagram", () => "https://www.instagram.com/"],
    ["facebook", "Facebook", () => "https://www.facebook.com/"],
    ["x", "X", (text) => `https://x.com/intent/post?text=${encodeURIComponent(text)}`],
    ["linkedin", "LinkedIn", (text) => `https://www.linkedin.com/feed/?shareActive=true&text=${encodeURIComponent(text)}`],
  ];
  const canShareFiles = (() => {
    try { return !!(navigator.canShare && navigator.canShare({ files: [new File(["x"], "x.png", { type: "image/png" })] })); }
    catch { return false; }
  })();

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
    const st = S.get(post.id);

    const el = document.createElement("article");
    el.className = "post";
    el.id = `post-${post.id}`;
    el.dataset.status = st.status || "";

    const kind = multi ? t("kind.carousel", { n }) : t("kind.single");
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
          <a class="btn btn--acid" data-dl-slide download>${esc(multi ? t("dl.slide") : t("dl.art"))}</a>
          ${multi && post.zip && ready ? `<a class="btn" href="assets/downloads/${post.zip}" download>${esc(t("dl.carousel", { n }))}</a>` : ""}
        </div>
      </div></div>

      <div class="copy">
        <div>
          <p class="label copy__date">${esc(field(post, "date"))} · ${esc(kind)}${esc(progress)}</p>
          <h3 class="copy__title">${esc(field(post, "title"))}</h3>
          ${field(post, "subtitle") ? `<p class="copy__sub">${esc(field(post, "subtitle"))}</p>` : ""}
        </div>

        <div class="block">
          <div class="block__head"><p class="label block__title">${esc(t("status.title"))}</p></div>
          <div class="status" role="group" aria-label="${esc(t("status.title"))}">
            ${["approved", "adjust", "published"].map((v) => `<button type="button" data-v="${v}" aria-pressed="${st.status === v}">${esc(t(`status.${v}`))}</button>`).join("")}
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
          <div class="block__head"><p class="label block__title">${esc(t("publish.title"))}</p><span class="block__note">${esc(ready ? t("publish.note") : t("publish.waiting"))}</span></div>
          <div class="share">
            ${NETWORKS.map(([k, name]) => `<button class="btn" type="button" data-net="${k}" ${ready ? "" : "disabled"}><svg aria-hidden="true"><use href="#ic-${k}"/></svg>${name}</button>`).join("")}
            ${canShareFiles && ready ? `<button class="btn btn--acid btn--plain" type="button" data-net="native">${esc(t("share.native"))}</button>` : ""}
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
        ? `<a href="${full(m, f)}" target="_blank" rel="noopener"><img src="${view(f)}" alt="${esc(a)}" width="1080" height="1440" decoding="async"></a>`
        : placeholder(idx, n, a);
      if (animate && hasGsap()) {
        gsap.to(frame.firstElementChild || frame, { opacity: 0, duration: .14, onComplete: () => { frame.innerHTML = html; gsap.from(frame.firstElementChild, { opacity: 0, duration: .22 }); } });
      } else frame.innerHTML = html;
      if (f) { dl.href = full(m, f); dl.removeAttribute("aria-disabled"); dl.classList.remove("is-off"); }
      else { dl.removeAttribute("href"); dl.setAttribute("aria-disabled", "true"); dl.classList.add("is-off"); }
      const c = $(".count", el); if (c) c.textContent = `${pad(idx + 1)} / ${pad(n)}`;
      el.querySelectorAll(".thumb").forEach((tb, j) => tb.setAttribute("aria-current", j === idx));
      const nx = slides[idx + 1]; if (nx && nx[0]) new Image().src = view(nx[0]);
    }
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

    /* --- status --- */
    const drawStatus = (v) => {
      el.dataset.status = v || "";
      el.querySelectorAll(".status button").forEach((x) => x.setAttribute("aria-pressed", x.dataset.v === v));
    };
    el.querySelectorAll(".status button").forEach((b) => b.addEventListener("click", async () => {
      const before = S.get(post.id).status;
      const v = before === b.dataset.v ? "" : b.dataset.v;
      drawStatus(v);
      try {
        await S.setStatus(post.id, v);
        toast(v ? t("toast.marked", { s: b.textContent.toLowerCase() }) : t("toast.cleared"), 1600);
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

    /* --- publish --- */
    const artFiles = () => slides.map(([f]) => full(m, f));
    el.querySelectorAll("[data-net]").forEach((b) => b.addEventListener("click", async () => {
      const net = b.dataset.net;
      const text = fullText();
      if (net === "native") {
        try {
          const files = await Promise.all(artFiles().map(async (u) => {
            const blob = await (await fetch(u)).blob();
            return new File([blob], u.split("/").pop(), { type: blob.type });
          }));
          await navigator.share({ files, text });
        } catch (e) { if (e && e.name !== "AbortError") toast(t("share.fail")); }
        return;
      }
      const [, name, url] = NETWORKS.find(([k]) => k === net);
      const win = window.open(url(text), "_blank", "noopener");
      await copyText(text);
      if (multi && post.zip) download(`assets/downloads/${post.zip}`);
      else download(artFiles()[0]);
      toast(t(multi ? "share.doneMulti" : "share.doneSingle", { name }), 5200);
      if (!win) toast(t("share.blocked", { name }), 5200);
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
      drawStatus(now.status);
      drawTickets();
      Object.entries(fields).forEach(([k, ta]) => {
        if (document.activeElement === ta || dirty[k]) return;
        const v = typeof now[k] === "string" ? now[k] : orig[k];
        if (ta.value !== v) { ta.value = v; autosize(ta); }
      });
      markEdited();
    }));
    return el;
  }

  /* ---------- sign-in (e-mail link) ---------- */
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
        } else { msg.textContent = ""; dlg.showModal(); input.focus(); }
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
    if (!MONTHS.length) return;
    applyStatic();
    const first = pickInitial();
    renderTabs(first);
    showMonth(first, false);
    setupLang();
    setupSync();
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
