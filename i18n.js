/* D&P Social Review — interface text in English (default) and Portuguese.
   t("key", {var}) returns the string in the current language. Post content in
   Portuguese lives in posts-pt.js. */
(function (root) {
  "use strict";
  const STR = {
    en: {
      "doc.title": "D&P Social Review — {m}",
      "skip": "Skip to posts",
      "nav.label": "Social review",
      "lang.group": "Language",
      "eyebrow": "The Dog & Pony Show <span>/</span> Social media",
      "hero.lede": "Every post, every slide, and the words that bring it all together.",
      "months.aria": "Choose a month",
      "post": "post", "posts": "posts",
      "slide.prev": "Previous slide", "slide.next": "Next slide", "slide.n": "Slide {n}: {a}",
      "dl.slide": "Download this slide", "dl.art": "Download artwork", "dl.carousel": "Download carousel · {n} slides",
      "kind.carousel": "Carousel · {n} slides", "kind.single": "Single post",
      "status.title": "Review status", "status.approved": "Approved", "status.adjust": "Needs adjustments", "status.published": "Published",
      "toast.marked": "Marked as {s}", "toast.cleared": "Status cleared",
      "caption.label": "Caption · editable", "hashtags.label": "Hashtags · editable", "restore": "Restore original", "date.label": "Publish date · editable", "date.tentative": "Tentative", "date.moved": "Planned for {d}", "toast.date": "Publish date saved.",
      "hashtags.ph": "No hashtags on this post. Add some here.",
      "copy.all": "Copy caption + hashtags", "copy.caption": "Copy caption", "copy.hashtags": "Copy hashtags",
      "save.editing": "Editing…", "save.saving": "Saving…", "save.team": "Saved for the team", "save.local": "Saved in this browser", "save.fail": "Not saved", "save.failGeneric": "Could not save. Try again.",
      "toast.restored": "Original text restored", "toast.nothing": "Nothing to copy",
      "toast.copiedTags": "Hashtags copied", "toast.copiedCaption": "Caption copied", "toast.copiedAll": "Caption and hashtags copied",
      "net.title": "Networks", "net.note": "Tick where this post goes.", "publish.title": "Publish", "publish.note": "Copies the caption, downloads the art and opens the composer.",
      "share.native": "Share with images…", "share.fail": "Sharing was not available here. Use the network buttons instead.",
      "share.doneMulti": "{name}: caption copied and carousel zip downloaded. Paste the caption and attach the slides in the composer.",
      "share.doneSingle": "{name}: caption copied and artwork downloaded. Paste the caption and attach the image in the composer.",
      "share.blocked": "Caption copied and art downloaded. Your browser blocked the {name} tab; allow pop-ups for this page.",
      "notes.title": "Notes & adjustments", "notes.count": "{o} open · {r} resolved", "notes.empty": "No notes yet.",
      "notes.ph": "Write a note or an adjustment for this post…", "notes.aria": "New note or adjustment", "notes.add": "Add ticket",
      "notes.resolve": "Mark as resolved", "notes.resolved": "resolved", "notes.delete": "Delete ticket", "notes.confirmDel": "Delete this ticket?",
      "sync.signin": "Sign in", "sync.shared": "Shared · {u}", "sync.hint": "Notes are shared with the review team",
      "sync.confirmOut": "Sign out on this browser?\n\nShared notes stay saved for the team.", "sync.out": "Signed out",
      "sync.sending": "Sending…", "sync.sent": "Done. Open the e-mail sent to {e} and click the link. Check spam if it doesn't show up in a minute.",
      "sync.sendFail": "Could not send the link.", "sync.welcome": "Signed in as {u}. Notes, status and caption edits are shared with the team.",
      "dlg.title": "Sign in to share notes",
      "dlg.body": "Enter your D&amp;P e-mail. We’ll send you a link: click it and you’re in, no password. Status, caption edits and notes are then shared with everyone on the review team.",
      "dlg.email": "E-mail", "dlg.cancel": "Cancel", "dlg.send": "Send me a link",
      "store.notAllowed": "This address is not on the review list. Ask Felipe to add it.",
      "store.notOnList": "{e} is not on the review list.",
      "store.linkExpired": "That sign-in link has expired or was already used. Ask for a new one.",
      "store.signinFailed": "Sign-in failed: {m}",
      "store.confirmEmail": "Confirm the e-mail address you used to sign in:",
      "foot.joke": "No dogs or ponies were harmed in the making of this website. We can’t speak for the monkey.",
      "foot.cta": "Let’s start the show",
      "art.pending": "Artwork in progress", "art.slideOf": "Slide {n} of {total}", "art.progress": "{made} of {n} artworks in",
      "publish.waiting": "Available once all the artwork is in.",
    },
    pt: {
      "doc.title": "D&P Revisão de social — {m}",
      "skip": "Pular para os posts",
      "nav.label": "Revisão de social",
      "lang.group": "Idioma",
      "eyebrow": "The Dog & Pony Show <span>/</span> Redes sociais",
      "hero.lede": "Cada post, cada slide e as palavras que amarram tudo.",
      "months.aria": "Escolha um mês",
      "post": "post", "posts": "posts",
      "slide.prev": "Slide anterior", "slide.next": "Próximo slide", "slide.n": "Slide {n}: {a}",
      "dl.slide": "Baixar este slide", "dl.art": "Baixar arte", "dl.carousel": "Baixar carrossel · {n} slides",
      "kind.carousel": "Carrossel · {n} slides", "kind.single": "Post único",
      "status.title": "Status da revisão", "status.approved": "Aprovado", "status.adjust": "Precisa de ajustes", "status.published": "Publicado",
      "toast.marked": "Marcado como {s}", "toast.cleared": "Status removido",
      "caption.label": "Legenda em inglês · editável", "hashtags.label": "Hashtags · editáveis", "restore": "Voltar ao original", "date.label": "Data de publicação · editável", "date.tentative": "A confirmar", "date.moved": "Previsto para {d}", "toast.date": "Data de publicação salva.",
      "hashtags.ph": "Este post não tem hashtags. Adicione aqui se quiser.",
      "copy.all": "Copiar legenda + hashtags", "copy.caption": "Copiar legenda", "copy.hashtags": "Copiar hashtags",
      "translation.label": "Tradução para leitura · não é publicada",
      "translation.edited": "A legenda em inglês foi editada; esta tradução é do texto original.",
      "save.editing": "Editando…", "save.saving": "Salvando…", "save.team": "Salvo para a equipe", "save.local": "Salvo neste navegador", "save.fail": "Não salvo", "save.failGeneric": "Não foi possível salvar. Tente de novo.",
      "toast.restored": "Texto original restaurado", "toast.nothing": "Nada para copiar",
      "toast.copiedTags": "Hashtags copiadas", "toast.copiedCaption": "Legenda copiada", "toast.copiedAll": "Legenda e hashtags copiadas",
      "net.title": "Redes", "net.note": "Marque onde este post entra.", "publish.title": "Publicar", "publish.note": "Copia a legenda, baixa a arte e abre a tela de postar.",
      "share.native": "Compartilhar com imagens…", "share.fail": "Compartilhamento indisponível aqui. Use os botões das redes.",
      "share.doneMulti": "{name}: legenda copiada e zip do carrossel baixado. Cole a legenda e anexe os slides na tela de postar.",
      "share.doneSingle": "{name}: legenda copiada e arte baixada. Cole a legenda e anexe a imagem na tela de postar.",
      "share.blocked": "Legenda copiada e arte baixada. O navegador bloqueou a aba do {name}; permita pop-ups para esta página.",
      "notes.title": "Notas e ajustes", "notes.count": "{o} em aberto · {r} resolvidos", "notes.empty": "Nenhuma nota ainda.",
      "notes.ph": "Escreva uma nota ou um ajuste para este post…", "notes.aria": "Nova nota ou ajuste", "notes.add": "Adicionar ticket",
      "notes.resolve": "Marcar como resolvido", "notes.resolved": "resolvido", "notes.delete": "Apagar ticket", "notes.confirmDel": "Apagar este ticket?",
      "sync.signin": "Entrar", "sync.shared": "Compartilhado · {u}", "sync.hint": "As notas são compartilhadas com a equipe de revisão",
      "sync.confirmOut": "Sair neste navegador?\n\nAs notas compartilhadas continuam salvas para a equipe.", "sync.out": "Você saiu",
      "sync.sending": "Enviando…", "sync.sent": "Pronto. Abra o e-mail enviado para {e} e clique no link. Se não chegar em um minuto, olhe o spam.",
      "sync.sendFail": "Não foi possível enviar o link.", "sync.welcome": "Você entrou como {u}. Notas, status e legendas editadas agora são compartilhados com a equipe.",
      "dlg.title": "Entre para compartilhar notas",
      "dlg.body": "Digite seu e-mail da D&amp;P. Vamos mandar um link: clique nele e pronto, sem senha. Status, legendas editadas e notas passam a ser compartilhados com toda a equipe de revisão.",
      "dlg.email": "E-mail", "dlg.cancel": "Cancelar", "dlg.send": "Enviar link",
      "store.notAllowed": "Este e-mail não está na lista da revisão. Peça ao Felipe para incluir.",
      "store.notOnList": "{e} não está na lista da revisão.",
      "store.linkExpired": "Esse link de acesso expirou ou já foi usado. Peça um novo.",
      "store.signinFailed": "Não foi possível entrar: {m}",
      "store.confirmEmail": "Confirme o e-mail que você usou para entrar:",
      "foot.joke": "Nenhum cachorro ou pônei se machucou na produção deste site. Não podemos dizer o mesmo do macaco.",
      "foot.cta": "Vamos começar o show",
      "art.pending": "Arte em produção", "art.slideOf": "Slide {n} de {total}", "art.progress": "{made} de {n} artes prontas",
      "publish.waiting": "Disponível quando todas as artes estiverem prontas.",
    },
  };
  const KEY = "dp-social-review:lang";
  let lang = (() => { try { return localStorage.getItem(KEY) === "pt" ? "pt" : "en"; } catch { return "en"; } })();
  const listeners = new Set();
  root.I18N = {
    get lang() { return lang; },
    set(l) {
      lang = l === "pt" ? "pt" : "en";
      try { localStorage.setItem(KEY, lang); } catch {}
      listeners.forEach((f) => f(lang));
    },
    on(f) { listeners.add(f); },
  };
  root.dpT = (key, vars) => {
    let s = (STR[lang] && STR[lang][key]) ?? STR.en[key] ?? key;
    if (vars) s = s.replace(/\{(\w+)\}/g, (_, k) => (k in vars ? vars[k] : `{${k}}`));
    return s;
  };
})(window);
