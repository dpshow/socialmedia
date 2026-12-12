/* D&P Social Review — where review data lives.

   Not connected: everything stays in this browser (localStorage).
   Connected: everything lives in the private repo dpshow/socialmedia-review as
   GitHub Issues, so the whole team sees the same thing:
     - one issue per post, labels kind:post + post:<id> (+ status:<state>),
       caption/hashtag edits in its body;
     - one issue per note/ticket, labels kind:ticket + post:<id>;
       resolved = closed, deleted = closed as "not planned".
   Each reviewer connects once with a fine-grained token limited to that repo,
   Issues read/write. The token is kept in this browser only. */
(function (root) {
  "use strict";
  const REPO = "dpshow/socialmedia-review";
  const API = "https://api.github.com";
  const TOKEN_KEY = "dp-social-review:gh-token";
  const CACHE_KEY = "dp-social-review:gh-cache";
  const LKEY = (id) => `dp-social-review:${id}`;
  const STATUS = { approved: "status:approved", adjust: "status:needs-adjustments", published: "status:published" };
  const FROM_LABEL = Object.fromEntries(Object.entries(STATUS).map(([k, v]) => [v, k]));
  const ls = root.localStorage;

  const read = (k, d) => { try { const v = JSON.parse(ls.getItem(k)); return v ?? d; } catch { return d; } };
  const write = (k, v) => { try { ls.setItem(k, JSON.stringify(v)); } catch {} };

  let token = ls.getItem(TOKEN_KEY) || "";
  let user = read(`${TOKEN_KEY}:user`, null);
  let state = read(CACHE_KEY, { posts: {}, tickets: {} });
  const meta = {};
  /* GitHub's issue list lags a few seconds behind writes. Anything this browser
     wrote in the last two minutes wins over the list, so a refresh right after
     a save never rolls it back (or makes a duplicate post issue). */
  const touched = {};
  const touch = (k) => { touched[k] = Date.now(); };
  const recent = (k) => Date.now() - (touched[k] || 0) < 120000;
  const gone = new Set();
  const listeners = new Set();
  const emit = (id) => listeners.forEach((f) => { try { f(id); } catch (e) { console.error(e); } });

  async function gh(path, opts = {}) {
    const headers = { Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28", Authorization: `Bearer ${token}` };
    if (opts.body) headers["Content-Type"] = "application/json";
    const r = await fetch(API + path, { ...opts, headers, cache: "no-store" });
    if (r.status === 401) { disconnect(); throw new Error("GitHub did not accept the token. Connect again."); }
    if (!r.ok) {
      let m = ""; try { m = (await r.json()).message; } catch {}
      if (r.status === 404 || r.status === 403) m = `No access to ${REPO}. The token needs that repo with Issues: read and write, and your account needs write access to it. ${m}`;
      throw new Error(m || `GitHub error ${r.status}`);
    }
    return r.status === 204 ? null : r.json();
  }
  const issue = (n) => `/repos/${REPO}/issues/${n}`;

  /* ---------- body of a post issue ---------- */
  function postBody(id, data) {
    const m = meta[id] || {};
    const parts = [`Review state for **${m.title || id}**${m.month ? ` (${m.month})` : ""}, written by the social review page. Edit it from the page, not here.`];
    if (typeof data.caption === "string") parts.push(`### Edited caption\n\n${data.caption}`);
    if (typeof data.hashtags === "string") parts.push(`### Edited hashtags\n\n${data.hashtags}`);
    parts.push(`<!-- dp-review\n${JSON.stringify(data).replace(/--/g, "\\u002d\\u002d")}\n-->`);
    return parts.join("\n\n");
  }
  function parseBody(body) {
    const m = (body || "").match(/<!-- dp-review\n([\s\S]*?)\n-->/);
    if (!m) return {};
    try { return JSON.parse(m[1]) || {}; } catch { return {}; }
  }
  const labelsOf = (i) => i.labels.map((l) => (typeof l === "string" ? l : l.name));

  /* ---------- public API ---------- */
  const store = {
    repo: REPO,
    get connected() { return !!token; },
    get user() { return user; },
    register(id, m) { meta[id] = m; },
    on(f) { listeners.add(f); return () => listeners.delete(f); },

    get(id) {
      if (!token) {
        const s = read(LKEY(id), {});
        const tickets = (s.tickets || []).map((t, i) => ({ id: t.id || `l${i}`, text: t.text, done: !!t.done, by: "", at: t.at || "" }));
        return { status: s.status || "", caption: s.caption, hashtags: s.hashtags, tickets };
      }
      const p = state.posts[id] || {};
      return { status: p.status || "", caption: p.caption, hashtags: p.hashtags, tickets: state.tickets[id] || [] };
    },

    async refresh() {
      if (!token) return;
      let all = [];
      for (let page = 1; page < 30; page++) {
        const batch = await gh(`/repos/${REPO}/issues?state=all&per_page=100&page=${page}`);
        all = all.concat(batch);
        if (batch.length < 100) break;
      }
      const posts = {}, tickets = {};
      all.filter((i) => !i.pull_request).sort((a, b) => a.number - b.number).forEach((i) => {
        const names = labelsOf(i);
        const pl = names.find((n) => n.startsWith("post:"));
        if (!pl) return;
        const id = pl.slice(5);
        if (names.includes("kind:post")) {
          if (posts[id] || i.state === "closed") return; // oldest open one wins if two were created at once
          const st = names.find((n) => FROM_LABEL[n]);
          posts[id] = { issue: i.number, status: st ? FROM_LABEL[st] : "", ...parseBody(i.body) };
        } else if (names.includes("kind:ticket")) {
          if (i.state_reason === "not_planned") return;
          (tickets[id] = tickets[id] || []).push({ id: i.number, text: i.body || i.title, done: i.state === "closed", by: i.user && i.user.login, at: i.created_at });
        }
      });
      const prev = state;
      Object.keys(prev.posts).forEach((id) => { if (recent(`p:${id}`) && prev.posts[id]) posts[id] = prev.posts[id]; });
      Object.entries(prev.tickets).forEach(([id, list]) => list.forEach((t) => {
        if (!recent(`t:${t.id}`)) return;
        const l = (tickets[id] = tickets[id] || []);
        const i = l.findIndex((x) => x.id === t.id);
        if (i > -1) l[i] = t; else l.push(t);
      }));
      Object.keys(tickets).forEach((id) => { tickets[id] = tickets[id].filter((t) => !(gone.has(t.id) && recent(`t:${t.id}`))); });
      Object.values(tickets).forEach((l) => l.sort((a, b) => b.id - a.id));
      state = { posts, tickets };
      write(CACHE_KEY, state);
      emit("*");
    },

    async connect(t) {
      const prev = token;
      token = t.trim();
      try {
        const me = await gh("/user");
        const repo = await gh(`/repos/${REPO}`);
        if (repo.permissions && !repo.permissions.push && !repo.permissions.triage) throw new Error(`@${me.login} can read ${REPO} but not write to it. Ask an admin to give you write access.`);
        user = me.login;
        ls.setItem(TOKEN_KEY, token);
        write(`${TOKEN_KEY}:user`, user);
        await store.refresh();
        return user;
      } catch (e) { token = prev; throw e; }
    },

    disconnect,

    async setStatus(id, v) {
      if (!token) { const s = read(LKEY(id), {}); s.status = v; write(LKEY(id), s); emit(id); return; }
      const p = await ensurePost(id);
      const labels = ["kind:post", `post:${id}`].concat(v ? [STATUS[v]] : []);
      await gh(`${issue(p.issue)}/labels`, { method: "PUT", body: JSON.stringify({ labels }) });
      p.status = v; touch(`p:${id}`); write(CACHE_KEY, state); emit(id);
    },

    /* v === null restores the original text */
    async setText(id, key, v) {
      if (!token) { const s = read(LKEY(id), {}); if (v === null) delete s[key]; else s[key] = v; write(LKEY(id), s); return; }
      const p = await ensurePost(id);
      const fresh = await gh(issue(p.issue)); // merge with what others saved meanwhile
      const data = parseBody(fresh.body);
      if (v === null) delete data[key]; else data[key] = v;
      await gh(issue(p.issue), { method: "PATCH", body: JSON.stringify({ body: postBody(id, data) }) });
      Object.assign(p, { caption: undefined, hashtags: undefined }, data);
      touch(`p:${id}`);
      write(CACHE_KEY, state);
    },

    async addTicket(id, text) {
      if (!token) {
        const s = read(LKEY(id), {}); s.tickets = s.tickets || [];
        s.tickets.unshift({ id: `l${Date.now()}`, text, done: false, at: new Date().toISOString() });
        write(LKEY(id), s); emit(id); return;
      }
      const m = meta[id] || {};
      const short = text.replace(/\s+/g, " ").slice(0, 70) + (text.length > 70 ? "…" : "");
      const i = await gh(`/repos/${REPO}/issues`, { method: "POST", body: JSON.stringify({ title: `[${m.title || id}] ${short}`, body: text, labels: ["kind:ticket", `post:${id}`] }) });
      (state.tickets[id] = state.tickets[id] || []).unshift({ id: i.number, text, done: false, by: i.user && i.user.login, at: i.created_at });
      touch(`t:${i.number}`);
      write(CACHE_KEY, state); emit(id);
    },

    async setTicketDone(id, tid, done) {
      if (!token) { localTicket(id, tid, (s, i) => { s.tickets[i].done = done; }); return; }
      await gh(issue(tid), { method: "PATCH", body: JSON.stringify({ state: done ? "closed" : "open", state_reason: done ? "completed" : "reopened" }) });
      const t = (state.tickets[id] || []).find((x) => x.id === tid); if (t) t.done = done;
      touch(`t:${tid}`);
      write(CACHE_KEY, state); emit(id);
    },

    async deleteTicket(id, tid) {
      if (!token) { localTicket(id, tid, (s, i) => { s.tickets.splice(i, 1); }); return; }
      await gh(issue(tid), { method: "PATCH", body: JSON.stringify({ state: "closed", state_reason: "not_planned" }) });
      state.tickets[id] = (state.tickets[id] || []).filter((x) => x.id !== tid);
      gone.add(tid); touch(`t:${tid}`);
      write(CACHE_KEY, state); emit(id);
    },
  };

  function localTicket(id, tid, fn) {
    const s = read(LKEY(id), {}); s.tickets = s.tickets || [];
    const i = s.tickets.findIndex((t, j) => (t.id || `l${j}`) === tid);
    if (i > -1) { fn(s, i); write(LKEY(id), s); }
    emit(id);
  }

  const pending = {};
  async function ensurePost(id) {
    const p = state.posts[id];
    if (p && p.issue) return p;
    if (pending[id]) return pending[id];
    pending[id] = (async () => {
      await store.refresh(); // someone else may have created it
      if (state.posts[id]) return state.posts[id];
      const m = meta[id] || {};
      const i = await gh(`/repos/${REPO}/issues`, { method: "POST", body: JSON.stringify({ title: `${m.title || id}${m.month ? ` · ${m.month}` : ""}`, body: postBody(id, {}), labels: ["kind:post", `post:${id}`] }) });
      touch(`p:${id}`);
      return (state.posts[id] = { issue: i.number, status: "" });
    })();
    try { return await pending[id]; } finally { delete pending[id]; }
  }

  function disconnect() {
    token = ""; user = null;
    try { ls.removeItem(TOKEN_KEY); ls.removeItem(`${TOKEN_KEY}:user`); ls.removeItem(CACHE_KEY); } catch {}
    state = { posts: {}, tickets: {} };
    emit("*");
  }

  root.ReviewStore = store;
})(typeof window !== "undefined" ? window : globalThis);
