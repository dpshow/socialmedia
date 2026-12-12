/* D&P Social Review — the whole page, one file. Content lives in posts.js. */
(() => {
  "use strict";
  const MONTHS = window.MONTHS || [];
  const $ = (s, el = document) => el.querySelector(s);
  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const pad = (n) => String(n).padStart(2, "0");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hasGsap = () => !reduced && window.gsap;

  /* ---------- review data: this browser, or GitHub when connected (review-store.js) ---------- */
  const S = window.ReviewStore;
  let unsubs = [];
  const fmtDate = (v) => {
    const d = new Date(v);
    return isNaN(d) ? String(v || "") : new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }).format(d);
  };
  const fail = (e) => { console.error(e); toast(e && e.message ? e.message : "Could not save. Try again.", 6000); };

  /* ---------- paths ---------- */
  const base = (f) => f.replace(/\.[^.]+$/, "");
  const full = (m, f) => `assets/${m.folder}/${f}`;
  const view = (f) => `assets/view/${base(f)}.webp`;
  const thumb = (f) => `assets/thumb/${base(f)}.webp`;

  /* ---------- toast ---------- */
  let toastTimer;
  function toast(msg, ms = 2600) {
    const t = $(".toast");
    t.textContent = msg;
    t.classList.add("is-on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("is-on"), ms);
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
  function download(href, name) {
    const a = document.createElement("a");
    a.href = href; a.download = name || href.split("/").pop();
    document.body.append(a); a.click(); a.remove();
  }

  /* ---------- months ---------- */
  const monthLabel = (m) => `${m.name} ${m.year}`;
  function pickInitial() {
    const fromHash = location.hash.replace("#", "");
    if (MONTHS.some((m) => m.id === fromHash)) return fromHash;
    const now = new Date();
    const cur = `${now.getFullYear()}-${pad(now.getMonth() + 1)}`;
    return (MONTHS.find((m) => m.id === cur) || MONTHS[MONTHS.length - 1]).id;
  }

  function renderTabs(activeId) {
    const box = $("#month-tabs");
    box.innerHTML = MONTHS.map((m) => {
      const n = m.posts.length;
      return `<button class="tab" role="tab" type="button" data-month="${m.id}" aria-selected="${m.id === activeId}" tabindex="${m.id === activeId ? 0 : -1}" aria-controls="post-list">${esc(m.name)} <small>${pad(n)} ${n === 1 ? "post" : "posts"}</small></button>`;
    }).join("");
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

  function setHeroTitle(text) {
    const h = $("#hero-title");
    h.setAttribute("aria-label", text);
    h.innerHTML = [...text].map((c) => c === " " ? " " : `<span class="ch" aria-hidden="true">${esc(c)}</span>`).join("");
    if (hasGsap()) gsap.from(h.querySelectorAll(".ch"), { yPercent: 70, opacity: 0, duration: .55, ease: "power3.out", stagger: .025 });
  }

  let current = null;
  function showMonth(id, fromUser) {
    const m = MONTHS.find((x) => x.id === id);
    if (!m) return;
    current = m;
    document.title = `D&P Social Review — ${monthLabel(m)}`;
    if (location.hash !== `#${id}`) history.replaceState(null, "", `#${id}`);
    document.querySelectorAll(".tab").forEach((t) => {
      const on = t.dataset.month === id;
      t.setAttribute("aria-selected", on); t.tabIndex = on ? 0 : -1;
    });
    setHeroTitle(monthLabel(m));
    const n = m.posts.length;
    $("#month-kicker").textContent = `${monthLabel(m)} · ${pad(n)} ${n === 1 ? "post" : "posts"}`;
    $("#month-headline").textContent = m.headline || "";
    const ch = $("#hero-char");
    const src = `assets/brand/${m.character || "bear"}.webp`;
    if (!ch.src.endsWith(src)) {
      ch.src = src;
      if (hasGsap()) gsap.fromTo(ch, { y: 40, opacity: 0, rotate: -4 }, { y: 0, opacity: 1, rotate: 0, duration: .7, ease: "back.out(1.6)" });
    }
    const list = $("#post-list");
    unsubs.forEach((u) => u()); unsubs = [];
    list.replaceChildren(...m.posts.map((p) => renderPost(m, p)));
    if (hasGsap()) {
      gsap.from(list.children, { y: 40, opacity: 0, duration: .6, ease: "power2.out", stagger: .08, clearProps: "transform,opacity" });
      window.ScrollTrigger && ScrollTrigger.refresh();
    }
    requestAnimationFrame(() => list.querySelectorAll("textarea.field").forEach(autosize));
    if (fromUser) scrollToEl($("#posts"));
  }

  function scrollToEl(el) {
    const y = el.getBoundingClientRect().top + scrollY - 90;
    if (window.__lenis) window.__lenis.scrollTo(y, { duration: 1.1 });
    else scrollTo({ top: y, behavior: reduced ? "auto" : "smooth" });
  }

  /* ---------- posts ---------- */
  function captionOf(m, post) {
    const src = post.captionFrom ? m.posts.find((p) => p.id === post.captionFrom) : post;
    return { caption: src.caption || "", hashtags: src.hashtags || "" };
  }
  function autosize(t) { t.style.height = "auto"; t.style.height = t.scrollHeight + 2 + "px"; }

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

  function renderPost(m, post) {
    const multi = post.slides.length > 1;
    S.register(post.id, { title: post.title, month: monthLabel(m) });
    const st = S.get(post.id);
    const orig = captionOf(m, post);
    const el = document.createElement("article");
    el.className = "post";
    el.id = `post-${post.id}`;
    el.dataset.status = st.status || "";
    const [f0, a0] = post.slides[0];

    el.innerHTML = `
      <div class="art"><div class="art__inner">
        <div class="stage">
          <div class="holder">
            <div class="holder__frame">
              <a href="${full(m, f0)}" target="_blank" rel="noopener" data-open><img src="${view(f0)}" alt="${esc(a0)}" width="1080" height="1440" decoding="async"></a>
            </div>
            ${multi ? `<button class="arrow arrow--prev" type="button" aria-label="Previous slide"><svg><use href="#ic-prev"/></svg></button>
            <button class="arrow arrow--next" type="button" aria-label="Next slide"><svg><use href="#ic-next"/></svg></button>` : ""}
          </div>
        </div>
        ${multi ? `<div class="count" aria-live="polite">${pad(1)} / ${pad(post.slides.length)}</div>
        <ul class="thumbs" style="--n:${post.slides.length}">${post.slides.map(([f, a], i) => `<li><button class="thumb" type="button" data-i="${i}" aria-label="Slide ${i + 1}: ${esc(a)}" aria-current="${i === 0}"><img src="${thumb(f)}" alt="" loading="lazy" width="240" height="320"></button></li>`).join("")}</ul>` : ""}
        <div class="downloads">
          <a class="btn btn--acid" data-dl-slide href="${full(m, f0)}" download>${multi ? "Download this slide" : "Download artwork"}</a>
          ${multi && post.zip ? `<a class="btn" href="assets/downloads/${post.zip}" download>Download carousel · ${post.slides.length} slides</a>` : ""}
        </div>
      </div></div>

      <div class="copy">
        <div>
          <p class="label copy__date">${esc(post.date)} · ${multi ? `Carousel · ${post.slides.length} slides` : "Single post"}</p>
          <h3 class="copy__title">${esc(post.title)}</h3>
          ${post.subtitle ? `<p class="copy__sub">${esc(post.subtitle)}</p>` : ""}
        </div>

        <div class="block">
          <div class="block__head"><p class="label block__title">Review status</p></div>
          <div class="status" role="group" aria-label="Review status">
            <button type="button" data-v="approved" aria-pressed="${st.status === "approved"}">Approved</button>
            <button type="button" data-v="adjust" aria-pressed="${st.status === "adjust"}">Needs adjustments</button>
            <button type="button" data-v="published" aria-pressed="${st.status === "published"}">Published</button>
          </div>
        </div>

        <div class="block">
          <div class="block__head"><label class="label block__title" for="cap-${post.id}">Caption · editable</label><span class="block__note" data-save></span><button class="reset" type="button" data-reset="caption">Restore original</button></div>
          <textarea class="field" id="cap-${post.id}" data-f="caption" rows="4" spellcheck="true"></textarea>
          <div class="block__head" style="margin-top:20px"><label class="label block__title" for="tag-${post.id}">Hashtags · editable</label><button class="reset" type="button" data-reset="hashtags">Restore original</button></div>
          <textarea class="field field--tags" id="tag-${post.id}" data-f="hashtags" rows="1" placeholder="No hashtags on this post. Add some here."></textarea>
          <div class="field__row">
            <button class="btn btn--acid" type="button" data-copy="all">Copy caption + hashtags</button>
            <button class="btn btn--plain" type="button" data-copy="caption">Copy caption</button>
            <button class="btn btn--plain" type="button" data-copy="hashtags">Copy hashtags</button>
          </div>
        </div>

        <div class="block">
          <div class="block__head"><p class="label block__title">Publish</p><span class="block__note">Copies the caption, downloads the art and opens the composer.</span></div>
          <div class="share">
            ${NETWORKS.map(([k, n]) => `<button class="btn" type="button" data-net="${k}"><svg aria-hidden="true"><use href="#ic-${k}"/></svg>${n}</button>`).join("")}
            ${canShareFiles ? `<button class="btn btn--acid btn--plain" type="button" data-net="native">Share with images…</button>` : ""}
          </div>
        </div>

        <div class="block">
          <div class="block__head"><p class="label block__title">Notes &amp; adjustments</p><span class="badge" data-count></span></div>
          <form class="newticket">
            <textarea class="field" id="nt-${post.id}" aria-label="New note or adjustment" placeholder="Write a note or an adjustment for this post…"></textarea>
            <div><button class="btn btn--sm" type="submit">Add ticket</button></div>
          </form>
          <div class="tickets"></div>
        </div>
      </div>`;

    /* --- slides --- */
    let idx = 0;
    const img = $(".holder__frame img", el);
    const open = $("[data-open]", el);
    const dl = $("[data-dl-slide]", el);
    function go(i) {
      const n = post.slides.length;
      idx = (i + n) % n;
      const [f, a] = post.slides[idx];
      const swap = () => { img.src = view(f); img.alt = a; };
      if (hasGsap()) gsap.to(img, { opacity: 0, duration: .14, onComplete: () => { swap(); gsap.to(img, { opacity: 1, duration: .22 }); } });
      else swap();
      open.href = full(m, f); dl.href = full(m, f);
      const c = $(".count", el); if (c) c.textContent = `${pad(idx + 1)} / ${pad(n)}`;
      el.querySelectorAll(".thumb").forEach((t, j) => t.setAttribute("aria-current", j === idx));
      if (post.slides[idx + 1]) new Image().src = view(post.slides[idx + 1][0]);
    }
    if (multi) {
      $(".arrow--prev", el).addEventListener("click", () => go(idx - 1));
      $(".arrow--next", el).addEventListener("click", () => go(idx + 1));
      el.querySelectorAll(".thumb").forEach((t) => t.addEventListener("click", () => go(+t.dataset.i)));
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
        toast(v ? `Marked as ${b.textContent.toLowerCase()}` : "Status cleared", 1600);
      } catch (e) { drawStatus(before); fail(e); }
    }));

    /* --- caption fields --- */
    const fields = {};
    const saveNote = $("[data-save]", el);
    const timers = {};
    const dirty = {};
    const setSave = (t) => { if (saveNote) saveNote.textContent = t; };
    async function persist(k, v) {
      try {
        setSave(S.connected ? "Saving to GitHub…" : "");
        await S.setText(post.id, k, v);
        dirty[k] = false;
        setSave(S.connected ? "Saved to GitHub" : "Saved in this browser");
      } catch (e) { setSave("Not saved"); fail(e); }
    }
    el.querySelectorAll("textarea[data-f]").forEach((t) => {
      const k = t.dataset.f;
      fields[k] = t;
      t.value = typeof st[k] === "string" ? st[k] : orig[k];
      t.addEventListener("input", () => {
        autosize(t);
        dirty[k] = true;
        setSave(S.connected ? "Editing…" : "");
        clearTimeout(timers[k]);
        timers[k] = setTimeout(() => persist(k, t.value), S.connected ? 1200 : 250);
      });
      t.addEventListener("blur", () => { if (dirty[k]) { clearTimeout(timers[k]); persist(k, t.value); } });
    });
    el.querySelectorAll("[data-reset]").forEach((b) => b.addEventListener("click", async () => {
      const k = b.dataset.reset;
      clearTimeout(timers[k]);
      fields[k].value = orig[k]; autosize(fields[k]);
      await persist(k, null);
      toast("Original text restored", 1600);
    }));
    const fullText = () => [fields.caption.value.trim(), fields.hashtags.value.trim()].filter(Boolean).join("\n\n");
    el.querySelectorAll("[data-copy]").forEach((b) => b.addEventListener("click", async () => {
      const k = b.dataset.copy;
      const text = k === "all" ? fullText() : fields[k].value.trim();
      if (!text) return toast("Nothing to copy", 1400);
      await copyText(text);
      toast(k === "hashtags" ? "Hashtags copied" : k === "caption" ? "Caption copied" : "Caption and hashtags copied", 1600);
    }));

    /* --- publish --- */
    const artFiles = () => post.slides.map(([f]) => full(m, f));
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
        } catch (e) { if (e && e.name !== "AbortError") toast("Sharing was not available here. Use the network buttons instead."); }
        return;
      }
      const [, name, url] = NETWORKS.find(([k]) => k === net);
      const win = window.open(url(text), "_blank", "noopener");
      await copyText(text);
      if (multi && post.zip) download(`assets/downloads/${post.zip}`);
      else download(artFiles()[0]);
      toast(`${name}: caption copied and ${multi ? "carousel zip" : "artwork"} downloaded. Paste the caption and attach the ${multi ? "slides" : "image"} in the composer.`, 5200);
      if (!win) toast(`Caption copied and art downloaded. Your browser blocked the ${name} tab; allow pop-ups for this page.`, 5200);
    }));

    /* --- tickets --- */
    const tList = $(".tickets", el);
    const count = $("[data-count]", el);
    function drawTickets() {
      const t = S.get(post.id).tickets;
      const open = t.filter((x) => !x.done).length;
      count.textContent = t.length ? `${open} open · ${t.length - open} resolved` : "";
      if (!t.length) { tList.innerHTML = `<p class="empty">No notes yet.</p>`; return; }
      tList.innerHTML = t.map((x) => `
        <div class="ticket${x.done ? " is-done" : ""}">
          <input type="checkbox" ${x.done ? "checked" : ""} data-id="${esc(x.id)}" aria-label="Mark as resolved">
          <div><p>${esc(x.text)}</p><small>${x.by ? `@${esc(x.by)} · ` : ""}${esc(fmtDate(x.at))}${x.done ? " · resolved" : ""}</small></div>
          <button class="ticket__del" type="button" data-del="${esc(x.id)}" aria-label="Delete ticket">×</button>
        </div>`).join("");
      const tid = (v) => (/^\d+$/.test(v) ? +v : v);
      tList.querySelectorAll("input").forEach((c) => c.addEventListener("change", async () => {
        c.disabled = true;
        try { await S.setTicketDone(post.id, tid(c.dataset.id), c.checked); }
        catch (e) { c.checked = !c.checked; c.disabled = false; fail(e); }
      }));
      tList.querySelectorAll("[data-del]").forEach((d) => d.addEventListener("click", async () => {
        if (!confirm("Delete this ticket?")) return;
        try { await S.deleteTicket(post.id, tid(d.dataset.del)); } catch (e) { fail(e); }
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
      try {
        await S.addTicket(post.id, text);
        nt.value = ""; autosize(nt);
      } catch (err) { fail(err); }
      addBtn.disabled = false;
    });
    nt.addEventListener("keydown", (e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) form.requestSubmit(); });
    drawTickets();

    /* --- someone else changed something (or we reconnected) --- */
    unsubs.push(S.on((id) => {
      if (id !== "*" && id !== post.id) return;
      const now = S.get(post.id);
      drawStatus(now.status);
      drawTickets();
      Object.entries(fields).forEach(([k, t]) => {
        if (document.activeElement === t || dirty[k]) return;
        const v = typeof now[k] === "string" ? now[k] : orig[k];
        if (t.value !== v) { t.value = v; autosize(t); }
      });
    }));
    return el;
  }

  /* ---------- GitHub connection ---------- */
  function setupSync() {
    const box = $("#sync");
    const dlg = $("#gh-dialog");
    const input = $("#gh-token");
    const err = $("#gh-error");
    const draw = () => {
      box.innerHTML = S.connected
        ? `<button class="sync__on" type="button" title="Notes are shared through GitHub (${esc(S.repo)})"><span class="sync__dot"></span>Shared · @${esc(S.user || "github")}</button>`
        : `<button class="btn btn--sm" type="button">Connect GitHub</button>`;
      $("button", box).addEventListener("click", () => {
        if (S.connected) {
          if (confirm(`Disconnect GitHub on this browser?\n\nNotes stay in ${S.repo}. This browser goes back to local notes until you connect again.`)) { S.disconnect(); draw(); toast("Disconnected from GitHub"); }
        } else { err.textContent = ""; input.value = ""; dlg.showModal(); input.focus(); }
      });
    };
    $("#gh-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      if (e.submitter && e.submitter.value === "cancel") return dlg.close();
      const t = input.value.trim();
      if (!t) return input.focus();
      err.textContent = "Checking…";
      try {
        const who = await S.connect(t);
        dlg.close(); draw();
        toast(`Connected as @${who}. Notes, status and caption edits are now shared with the team.`, 4200);
      } catch (x) { err.textContent = x.message || "Could not connect."; }
    });
    draw();
    S.on((id) => { if (id === "*") draw(); });
    if (S.connected) S.refresh().catch(fail);
    const quiet = () => { if (S.connected && document.visibilityState === "visible") S.refresh().catch(() => {}); };
    setInterval(quiet, 45000);
    document.addEventListener("visibilitychange", quiet);
  }

  /* ---------- boot ---------- */
  function boot() {
    if (!MONTHS.length) return;
    const first = pickInitial();
    renderTabs(first);
    showMonth(first, false);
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
        gsap.ticker.add((t) => lenis.raf(t * 1000));
        gsap.ticker.lagSmoothing(0);
        gsap.to("#hero-char", { yPercent: 12, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
      } else {
        const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
        requestAnimationFrame(raf);
      }
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
