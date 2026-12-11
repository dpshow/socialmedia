(() => {
  const style = document.createElement("style");
  style.textContent = ".caption-input,.hashtags-input{display:block;width:100%;margin:0;padding:12px;border:1px solid rgba(255,255,255,.16);border-radius:0;background:rgba(0,0,0,.12);color:#e6dddd;font:400 14px/1.65 'DM Sans',Arial,sans-serif;resize:vertical}.caption-input{min-height:190px}.hashtags-input{min-height:56px}.caption-input:focus,.hashtags-input:focus{outline:2px solid #f2e900;outline-offset:2px}.hashtags-heading{margin-top:16px}.caption-actions{display:flex;justify-content:flex-end;margin-top:10px}";
  document.head.append(style);
  const copyValue = async (value, button) => {
    try { await navigator.clipboard.writeText(value); }
    catch { const helper = document.createElement("textarea"); helper.value = value; helper.style.position = "fixed"; helper.style.opacity = "0"; document.body.append(helper); helper.select(); document.execCommand("copy"); helper.remove(); }
    const label = button.textContent; button.textContent = "COPIED"; window.setTimeout(() => { button.textContent = label; }, 1600);
  };
  document.querySelectorAll(".post-card").forEach((card) => {
    const shell = card.querySelector(".caption-shell");
    const original = shell.querySelector(".caption-text").textContent.trim();
    const hashtagMatch = original.match(/(#[\p{L}\p{N}_]+(?:\s+#[\p{L}\p{N}_]+)*)\s*$/u);
    const hashtags = hashtagMatch ? hashtagMatch[1].trim() : "";
    const caption = hashtagMatch ? original.slice(0, hashtagMatch.index).trim() : original;
    const key = "dp-socialmedia-caption-" + card.dataset.post;
    let saved = null; try { saved = JSON.parse(localStorage.getItem(key) || "null"); } catch {}
    let bodyValue = saved && typeof saved.caption === "string" ? saved.caption : caption;
    let hashtagValue = saved && typeof saved.hashtags === "string" ? saved.hashtags : hashtags;
    if (hashtagMatch && !hashtagValue) { hashtagValue = hashtags; bodyValue = bodyValue.replace(/\s*(#[\p{L}\p{N}_]+(?:\s+#[\p{L}\p{N}_]+)*)\s*$/u, "").trim(); }
    const bodyField = document.createElement("textarea"); bodyField.className = "caption-input"; bodyField.setAttribute("aria-label", "Caption text"); bodyField.value = bodyValue;
    const hashtagField = document.createElement("textarea"); hashtagField.className = "hashtags-input"; hashtagField.setAttribute("aria-label", "Hashtags"); hashtagField.value = hashtagValue;
    const save = () => localStorage.setItem(key, JSON.stringify({caption: bodyField.value, hashtags: hashtagField.value}));
    bodyField.addEventListener("input", save); hashtagField.addEventListener("input", save);
    const heading = (label, buttonText, value, extraClass = "") => {
      const row = document.createElement("div"); row.className = "caption-top " + extraClass;
      const title = document.createElement("span"); title.className = "caption-label"; title.textContent = label;
      const button = document.createElement("button"); button.className = "copy-button"; button.type = "button"; button.textContent = buttonText;
      button.addEventListener("click", () => copyValue(value(), button)); row.append(title, button); return row;
    };
    shell.replaceChildren(heading("CAPTION TEXT · EDITABLE", "COPY TEXT", () => bodyField.value), bodyField, heading("HASHTAGS · EDITABLE", "COPY HASHTAGS", () => hashtagField.value, "hashtags-heading"), hashtagField);
    const actions = document.createElement("div"); actions.className = "caption-actions";
    const full = document.createElement("button"); full.className = "copy-button"; full.type = "button"; full.textContent = "COPY FULL CAPTION";
    full.addEventListener("click", () => copyValue([bodyField.value.trim(), hashtagField.value.trim()].filter(Boolean).join("\n\n"), full)); actions.append(full); shell.append(actions);
    const tags = card.querySelector(".post-tags"); if (tags) tags.remove();
  });
})();
