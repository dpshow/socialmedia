/* D&P Social Review — where review data lives.

   Signed out: everything stays in this browser (localStorage).
   Signed in (e-mail link, no password): everything lives in Cloud Firestore in
   the Firebase project dpshow-survey, live for the whole team:
     socialReviewPosts/{postId}   steps (approval checklist) + caption/hashtag/date edits
     socialReviewTickets/{auto}   one note/adjustment per doc
     socialReviewCustom/{auto}    posts created on the page (New post)
     socialReviewRefs/{auto}      one reference image/file per doc (data URL, < 1 MB)
   Who may sign in is enforced by isSocialReviewer() in
   dp-survey/firestore.rules; REVIEWERS below only gives a friendlier message. */
(function (root) {
  "use strict";
  const SDK = "https://www.gstatic.com/firebasejs/11.10.0/";
  const CONFIG = {
    apiKey: "AIzaSyDe77Ji9w5hEiVEazM668nD80ZxnoXQo6o",
    authDomain: "dpshow-survey.firebaseapp.com",
    projectId: "dpshow-survey",
    appId: "1:415030616140:web:1a0667fd1d8c1f2455d4e9",
  };
  const REVIEWERS = ["anne@dpshow.com", "gillian@dpshow.com", "felipe@dpshow.com"];
  const EMAIL_KEY = "dp-social-review:email-for-link";
  const LKEY = (id) => `dp-social-review:${id}`;
  const ls = root.localStorage;
  const read = (k, d) => { try { const v = JSON.parse(ls.getItem(k)); return v ?? d; } catch { return d; } };
  const write = (k, v) => { try { ls.setItem(k, JSON.stringify(v)); } catch {} };

  let fb = null;          // { auth, db, m: modules }
  let user = null;        // signed-in, allowed e-mail
  let posts = {};
  let tickets = {};
  let custom = [];
  let refs = {};
  let unsubs = [];
  const CKEY = "dp-social-review:custom";
  const meta = {};
  const listeners = new Set();
  const emit = (id) => listeners.forEach((f) => { try { f(id); } catch (e) { console.error(e); } });

  async function load() {
    if (fb) return fb;
    const [app, auth, fs] = await Promise.all([
      import(SDK + "firebase-app.js"), import(SDK + "firebase-auth.js"), import(SDK + "firebase-firestore.js"),
    ]);
    const a = app.initializeApp(CONFIG, "social-review");
    fb = { auth: auth.getAuth(a), db: fs.getFirestore(a), A: auth, F: fs };
    await auth.setPersistence(fb.auth, auth.browserLocalPersistence);
    return fb;
  }

  function listen() {
    const { db, F } = fb;
    unsubs.push(F.onSnapshot(F.collection(db, "socialReviewRefs"), (snap) => {
      const r = {};
      snap.forEach((d) => {
        const x = d.data();
        const at = x.at && x.at.toMillis ? x.at.toMillis() : Date.now();
        (r[x.post] = r[x.post] || []).push({ id: d.id, name: x.name, type: x.type, data: x.data, by: x.by, at });
      });
      Object.values(r).forEach((l) => l.sort((a, b) => a.at - b.at));
      refs = r;
      emit("refs");
    }, (e) => console.error(e)));
    unsubs.push(F.onSnapshot(F.collection(db, "socialReviewCustom"), (snap) => {
      custom = [];
      snap.forEach((d) => { const x = d.data(); custom.push({ ...x, id: d.id }); });
      emit("custom");
    }, (e) => console.error(e)));
    unsubs.push(F.onSnapshot(F.collection(db, "socialReviewPosts"), (snap) => {
      posts = {};
      snap.forEach((d) => { posts[d.id] = d.data(); });
      emit("*");
    }, (e) => console.error(e)));
    unsubs.push(F.onSnapshot(F.collection(db, "socialReviewTickets"), (snap) => {
      const t = {};
      snap.forEach((d) => {
        const x = d.data();
        const at = x.at && x.at.toDate ? x.at.toDate() : new Date();
        (t[x.post] = t[x.post] || []).push({ id: d.id, text: x.text, done: !!x.done, by: (x.by || "").split("@")[0], at: at.toISOString(), ts: at.getTime() });
      });
      Object.values(t).forEach((l) => l.sort((a, b) => b.ts - a.ts));
      tickets = t;
      emit("*");
    }, (e) => console.error(e)));
  }
  function stopListening() { unsubs.forEach((u) => u()); unsubs = []; posts = {}; tickets = {}; custom = []; refs = {}; }

  /* Work done while signed out lives only in this browser. On sign-in, move it
     to the team's Firestore so nothing looks "erased": steps are merged, text
     and dates fill in only what the team copy does not have yet, notes and
     page-created posts are added. Returns how many posts were moved. */
  async function migrateLocal() {
    const { db, F } = fb;
    const keys = [];
    for (let i = 0; i < ls.length; i++) {
      const k = ls.key(i);
      if (k && k.startsWith("dp-social-review:") && !/:(lang|email-for-link)$/.test(k)) keys.push(k);
    }
    if (!keys.length) return 0;
    let moved = 0;
    const customKey = "dp-social-review:custom";
    const localCustom = read(customKey, []);
    const idMap = {};
    for (const c of localCustom) {
      if (!c || !c.title || !c.date) continue;
      const ref = await F.addDoc(F.collection(db, "socialReviewCustom"), {
        title: String(c.title).slice(0, 200), subtitle: String(c.subtitle || "").slice(0, 400), date: c.date,
        caption: String(c.caption || "").slice(0, 6000), hashtags: String(c.hashtags || "").slice(0, 1000),
        slides: (c.slides && c.slides.length ? c.slides : [""]).slice(0, 20).map((x) => String(x || "").slice(0, 1500)),
        links: (c.links || (c.link ? [c.link] : [])).slice(0, 10), link: "",
        createdBy: user, createdAt: F.serverTimestamp(), updatedBy: user, updatedAt: F.serverTimestamp(),
      });
      idMap[c.id] = ref.id; moved++;
    }
    ls.removeItem(customKey);
    for (const k of keys) {
      if (k === customKey) continue;
      const local = read(k, null);
      if (!local || typeof local !== "object") { ls.removeItem(k); continue; }
      const id = idMap[k.slice("dp-social-review:".length)] || k.slice("dp-social-review:".length);
      const snap = await F.getDoc(F.doc(db, "socialReviewPosts", id));
      const team = snap.exists() ? snap.data() : {};
      const patch = {};
      const STEPS = ["copy", "design", "review", "adjust", "approved", "scheduled", "published"];
      const mine = local.steps || (local.status ? [local.status] : []);
      const theirs = team.steps || (team.status ? [team.status] : []);
      const merged = STEPS.filter((x) => mine.includes(x) || theirs.includes(x));
      if (merged.length !== theirs.length) { patch.steps = merged; if ("status" in team) patch.status = F.deleteField(); }
      if (Array.isArray(local.networks) && local.networks.length && !(team.networks || []).length) patch.networks = local.networks;
      if (local.date && !team.date) patch.date = local.date;
      if (typeof local.caption === "string" && typeof team.caption !== "string") patch.caption = local.caption.slice(0, 6000);
      if (typeof local.hashtags === "string" && typeof team.hashtags !== "string") patch.hashtags = local.hashtags.slice(0, 1000);
      if (Object.keys(patch).length) {
        await F.setDoc(F.doc(db, "socialReviewPosts", id), { ...patch, updatedBy: user, updatedAt: F.serverTimestamp() }, { merge: true });
      }
      for (const tk of local.tickets || []) {
        if (!tk || !tk.text) continue;
        await F.addDoc(F.collection(db, "socialReviewTickets"), { post: id, text: String(tk.text).slice(0, 4000), done: false, by: user, at: F.serverTimestamp() });
      }
      if (Object.keys(patch).length || (local.tickets || []).length) moved++;
      ls.removeItem(k);
    }
    return moved;
  }

  const allowed = (email) => REVIEWERS.includes(String(email || "").toLowerCase());

  const store = {
    reviewers: REVIEWERS,
    get connected() { return !!user; },
    get user() { return user; },
    register(id, m) { meta[id] = m; },
    on(f) { listeners.add(f); return () => listeners.delete(f); },

    get(id) {
      if (!user) {
        const s = read(LKEY(id), {});
        const t = (s.tickets || []).map((x, i) => ({ id: x.id || `l${i}`, text: x.text, done: !!x.done, by: "", at: x.at || "" }));
        return { steps: s.steps || (s.status ? [s.status] : []), networks: s.networks || [], date: s.date, caption: s.caption, hashtags: s.hashtags, tickets: t };
      }
      const p = posts[id] || {};
      return { steps: p.steps || (p.status ? [p.status] : []), networks: p.networks || [], date: p.date, caption: p.caption, hashtags: p.hashtags, tickets: tickets[id] || [] };
    },

    /* Called once on page load: finishes an e-mail-link sign-in if the URL is
       one, and restores an existing session. Returns a message for the user. */
    async start() {
      const { auth, A } = await load();
      let message = "";
      if (A.isSignInWithEmailLink(auth, location.href)) {
        let email = ls.getItem(EMAIL_KEY);
        if (!email) email = root.prompt((root.dpT || ((k) => k))("store.confirmEmail")) || "";
        try {
          await A.signInWithEmailLink(auth, email.trim().toLowerCase(), location.href);
          ls.removeItem(EMAIL_KEY);
        } catch (e) {
          message = e.code === "auth/invalid-action-code" || e.code === "auth/expired-action-code"
            ? (root.dpT || ((k) => k))("store.linkExpired") : (root.dpT || ((k) => k))("store.signinFailed", { m: e.message });
        }
        history.replaceState(null, "", location.pathname + location.hash);
      }
      await new Promise((res) => {
        const off = A.onAuthStateChanged(auth, (u) => {
          stopListening();
          if (u && allowed(u.email)) {
            user = u.email.toLowerCase(); listen();
            migrateLocal().then((n) => { if (n) emit("migrated:" + n); }).catch((e) => console.error("migrate", e));
          }
          else {
            if (u) { message = (root.dpT || ((k) => k))("store.notOnList", { e: u.email }); A.signOut(auth); }
            user = null;
          }
          emit("*");
          res(); // first call resolves; later calls keep the UI in sync
        });
        void off;
      });
      return message;
    },

    async sendLink(email) {
      email = String(email || "").trim().toLowerCase();
      if (!allowed(email)) throw new Error((root.dpT || ((k) => k))("store.notAllowed"));
      const { auth, A } = await load();
      await A.sendSignInLinkToEmail(auth, email, { url: location.origin + location.pathname + location.hash, handleCodeInApp: true });
      ls.setItem(EMAIL_KEY, email);
    },

    /* posts created on the page */
    customPosts() { return user ? custom.slice() : read(CKEY, []); },
    async saveCustom(id, data) {
      const clean = {
        title: String(data.title || "").slice(0, 200), subtitle: String(data.subtitle || "").slice(0, 400),
        date: data.date, caption: String(data.caption || "").slice(0, 6000), hashtags: String(data.hashtags || "").slice(0, 1000),
        slides: (data.slides || []).slice(0, 20).map((x) => String(x || "").slice(0, 1500)),
        links: (data.links || []).filter(Boolean).slice(0, 10).map((x) => String(x).slice(0, 600)), link: "",
      };
      if (!user) {
        const list = read(CKEY, []);
        const i = list.findIndex((x) => x.id === id);
        if (i > -1) list[i] = { ...list[i], ...clean }; else { id = `c${Date.now().toString(36)}`; list.push({ ...clean, id, createdBy: "" }); }
        write(CKEY, list); emit("custom"); return id;
      }
      const { db, F } = fb;
      if (id) { await F.updateDoc(F.doc(db, "socialReviewCustom", id), { ...clean, updatedBy: user, updatedAt: F.serverTimestamp() }); return id; }
      const ref = await F.addDoc(F.collection(db, "socialReviewCustom"), { ...clean, createdBy: user, createdAt: F.serverTimestamp(), updatedBy: user, updatedAt: F.serverTimestamp() });
      return ref.id;
    },
    async deleteCustom(id) {
      if (!user) { write(CKEY, read(CKEY, []).filter((x) => x.id !== id)); emit("custom"); return; }
      const { db, F } = fb;
      await F.deleteDoc(F.doc(db, "socialReviewCustom", id));
    },
    /* reference images/files (signed in only: they are too big for this browser's storage) */
    refs(id) { return user ? (refs[id] || []) : []; },
    async addRef(id, f) {
      if (!user) throw new Error("Sign in to attach files.");
      const { db, F } = fb;
      await F.addDoc(F.collection(db, "socialReviewRefs"), { post: id, name: String(f.name).slice(0, 200), type: String(f.type || "").slice(0, 100), data: f.data, by: user, at: F.serverTimestamp() });
    },
    async deleteRef(rid) {
      if (!user) return;
      const { db, F } = fb;
      await F.deleteDoc(F.doc(db, "socialReviewRefs", rid));
    },

    /* proof of who is signed in, for the e-mail notifier */
    async idToken() { if (!user) return ""; const { auth } = await load(); return auth.currentUser ? auth.currentUser.getIdToken() : ""; },

    async signOut() { const { auth, A } = await load(); await A.signOut(auth); },

    /* v = list of checked approval steps */
    async setSteps(id, v) {
      if (!user) { const s = read(LKEY(id), {}); s.steps = v; delete s.status; write(LKEY(id), s); emit(id); return; }
      const { db, F } = fb;
      await F.setDoc(F.doc(db, "socialReviewPosts", id), { steps: v, status: F.deleteField(), updatedBy: user, updatedAt: F.serverTimestamp() }, { merge: true });
    },

    /* list of network keys this post goes to */
    async setNetworks(id, list) {
      if (!user) { const s = read(LKEY(id), {}); s.networks = list; write(LKEY(id), s); emit(id); return; }
      const { db, F } = fb;
      await F.setDoc(F.doc(db, "socialReviewPosts", id), { networks: list, updatedBy: user, updatedAt: F.serverTimestamp() }, { merge: true });
    },

    /* v === null restores the original text */
    async setText(id, key, v) {
      if (!user) { const s = read(LKEY(id), {}); if (v === null) delete s[key]; else s[key] = v; write(LKEY(id), s); return; }
      const { db, F } = fb;
      await F.setDoc(F.doc(db, "socialReviewPosts", id), { [key]: v === null ? F.deleteField() : v, updatedBy: user, updatedAt: F.serverTimestamp() }, { merge: true });
    },

    async addTicket(id, text) {
      if (!user) {
        const s = read(LKEY(id), {}); s.tickets = s.tickets || [];
        s.tickets.unshift({ id: `l${Date.now()}`, text, done: false, at: new Date().toISOString() });
        write(LKEY(id), s); emit(id); return;
      }
      const { db, F } = fb;
      await F.addDoc(F.collection(db, "socialReviewTickets"), { post: id, text, done: false, by: user, at: F.serverTimestamp() });
    },

    async setTicketDone(id, tid, done) {
      if (!user) { localTicket(id, tid, (s, i) => { s.tickets[i].done = done; }); return; }
      const { db, F } = fb;
      await F.updateDoc(F.doc(db, "socialReviewTickets", String(tid)), { done });
    },

    async deleteTicket(id, tid) {
      if (!user) { localTicket(id, tid, (s, i) => { s.tickets.splice(i, 1); }); return; }
      const { db, F } = fb;
      await F.deleteDoc(F.doc(db, "socialReviewTickets", String(tid)));
    },
  };

  function localTicket(id, tid, fn) {
    const s = read(LKEY(id), {}); s.tickets = s.tickets || [];
    const i = s.tickets.findIndex((t, j) => (t.id || `l${j}`) === tid);
    if (i > -1) { fn(s, i); write(LKEY(id), s); }
    emit(id);
  }

  root.ReviewStore = store;
})(window);
