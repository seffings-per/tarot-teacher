// Tarot Teacher: a small single-page app. No build step, no libraries.
const $view = document.getElementById("view");
const $title = document.getElementById("title");
const $back = document.getElementById("back");

// ---------- helpers ----------
const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = (a, n) => shuffle(a).slice(0, n);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem("tarot:" + k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem("tarot:" + k, JSON.stringify(v)); } catch {} },
};
const draftTag = (on) => on ? '<span class="draft" title="Written for the app, not from your guide">draft</span>' : "";
const dayKey = (d = new Date()) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
const haptic = (p = 12) => { try { navigator.vibrate && navigator.vibrate(p); } catch {} };

// ---------- light / dark ----------
function currentTheme() {
  return document.documentElement.dataset.theme ||
    (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
}
function applyTheme(t) {
  document.documentElement.dataset.theme = t;
  document.querySelector('meta[name="theme-color"]').content = t === "dark" ? "#0c1f21" : "#f3faf8";
}
applyTheme(currentTheme());
document.getElementById("theme").onclick = () => {
  const t = currentTheme() === "dark" ? "light" : "dark";
  applyTheme(t); store.set("theme", t); haptic();
};

// ---------- celebration ----------
function confetti() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const box = document.getElementById("confetti");
  const colors = ["#0e8a84", "#4fd1c5", "#f0c674", "#f29e8e", "#8fd3a8"];
  box.innerHTML = Array.from({ length: 70 }, () => {
    const x = Math.random() * 100, dx = (Math.random() - .5) * 160, rot = Math.random() * 720;
    return `<i style="left:${x}vw;background:${colors[Math.floor(Math.random() * colors.length)]};--dx:${dx}px;--rot:${rot}deg;animation-delay:${Math.random() * .4}s"></i>`;
  }).join("");
  haptic([20, 40, 20]);
  setTimeout(() => { box.innerHTML = ""; }, 2400);
}

// ---------- progress + streak ----------
function getProg(topic) { return store.get("prog", {})[topic] || { seen: [], match: 0, best: store.get("best", {})[topic] ?? 0 }; }
function setProg(topic, fn) { const all = store.get("prog", {}); all[topic] = fn(getProg(topic)); store.set("prog", all); }
function topicPct(topic) {
  const p = getProg(topic), n = TOPICS[topic].flash.length;
  return Math.round(((Math.min(p.seen.length / n, 1)) + Math.min(p.match / 3, 1) + (p.best || 0) / 10) / 3 * 100);
}
function ring(pct) {
  const r = 26, c = 2 * Math.PI * r;
  return `<div class="ring" role="img" aria-label="${pct}% done"><svg viewBox="0 0 64 64">
    <circle class="track" cx="32" cy="32" r="${r}"/><circle class="bar" cx="32" cy="32" r="${r}" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - pct / 100)}"/>
    </svg><span>${pct}%</span></div>`;
}
function streak() {
  const s = store.get("streak", { last: null, count: 0 });
  const y = new Date(); y.setDate(y.getDate() - 1);
  return s.last === dayKey() || s.last === dayKey(y) ? s.count : 0;
}
function markStudiedToday() {
  const s = store.get("streak", { last: null, count: 0 });
  if (s.last === dayKey()) return false;
  const y = new Date(); y.setDate(y.getDate() - 1);
  store.set("streak", { last: dayKey(), count: s.last === dayKey(y) ? s.count + 1 : 1 });
  return true;
}

// ---------- card pieces ----------
function flipCard(c, { reversed = false, open = false, small = false } = {}) {
  return `<button class="flipcard ${small ? "sm" : ""} ${reversed ? "reversed" : ""} ${open ? "open" : ""}" aria-label="${open ? esc(c.name) : "Face-down card. Tap to turn it over."}">
    <div class="inner">
      <div class="side back"><span>Tap to turn</span></div>
      <div class="side front"><img src="${c.img}" alt="${esc(c.name)}${reversed ? " (reversed)" : ""}"></div>
    </div></button>`;
}
function revealBlock(title, text, isDraft) {
  return `<div class="reveal"><button class="lid" data-reveal>${esc(title)}</button>
    <div class="body" hidden><b>${esc(title)}${draftTag(isDraft)}</b>${esc(text)}</div></div>`;
}
function cardReveals(c) {
  return revealBlock("Hint", c.hint, c.hintDraft) +
         revealBlock("Full reading", c.full, false) +
         revealBlock("Reversed reading", c.rev, c.revDraft);
}
$view.addEventListener("click", (e) => {
  const lid = e.target.closest("[data-reveal]");
  if (!lid) return;
  haptic();
  lid.parentElement.querySelector(".body").hidden = false;
  lid.remove();
});

const ICON = {
  note: '<svg viewBox="0 0 24 24"><path d="M9 18V6l11-2v12" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><circle cx="6.5" cy="18" r="2.5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.5" cy="16" r="2.5" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
  sun: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="2"/><g stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/></g></svg>',
  book: '<svg viewBox="0 0 24 24"><path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v16H5.5A1.5 1.5 0 0 1 4 18.5zM13 4h5.5A1.5 1.5 0 0 1 20 5.5v13a1.5 1.5 0 0 1-1.5 1.5H13z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
  cards: '<svg viewBox="0 0 24 24"><rect x="3" y="6" width="9" height="14" rx="2" fill="none" stroke="currentColor" stroke-width="2" transform="rotate(-10 7.5 13)"/><rect x="11" y="4" width="9" height="14" rx="2" fill="none" stroke="currentColor" stroke-width="2" transform="rotate(8 15.5 11)"/></svg>',
};

// ---------- lesson content ----------
// Each topic has "sets" of question → answer pairs. Quiz choices and match pairs come from one set.
const TOPICS = {
  major: {
    title: "Major Arcana",
    intro: "The 22 Major Arcana cards are the big life lessons, from The Fool (0) to The World (XXI).",
    sets: {
      meaning: { q: "What does this card mean?", items: MAJORS.map((m) => ({ img: `cards/M${m.n}.jpg`, q: `${m.r} · ${m.name}`, a: m.kw })) },
      number:  { q: "Which card has this number?", items: MAJORS.map((m) => ({ q: m.r, a: m.name })) },
    },
    flash: MAJORS.map((m) => ({ img: `cards/M${m.n}.jpg`, front: m.name, frontSub: m.r, back: m.kw, backSub: "Hint: " + m.hint })),
  },
  suits: {
    title: "Suits",
    intro: "The 56 Minor Arcana cards come in four suits. Each suit has an element and an area of life.",
    sets: {
      element: { q: "Which element goes with this suit?", items: SUIT_ORDER.map((s) => ({ q: s, a: SUITS[s].el })) },
      theme:   { q: "Which suit is about this?", items: SUIT_ORDER.map((s) => ({ q: SUITS[s].about, a: s })) },
      higher:  { q: "Higher cards in this suit lead to…", items: SUIT_ORDER.map((s) => ({ q: s, a: SUITS[s].higher })) },
    },
    flash: SUIT_ORDER.flatMap((s) => [
      { front: s, frontSub: SUITS[s].sym, back: SUITS[s].el, backSub: SUITS[s].about },
      { front: `Higher ${s} cards`, frontSub: "lead toward…", back: SUITS[s].higher, backSub: `${s} · ${SUITS[s].el}` },
    ]),
  },
  numbers: {
    title: "Numbers",
    intro: "Numbers tell the story of each suit, from Ace (a fresh start) to Ten (an ending).",
    sets: {
      theme: { q: "What is this number's theme?", items: NUMBERS.map((n) => ({ q: n.n === 1 ? "Ace" : `${n.n} · ${n.name}`, a: n.theme })) },
      about: { q: "Which number is this?", items: NUMBERS.map((n) => ({ q: n.about, a: n.name })) },
      combo: { q: "Which card means this? (suit + number)", items: SUIT_ORDER.flatMap((s) =>
               NUMBERS.map((n, i) => ({ q: PIPS[s][i][0], a: `${n.name} of ${s}`, imgAfter: `cards/${s[0]}${n.n}.jpg` }))) },
    },
    flash: NUMBERS.map((n) => ({ front: n.name, frontSub: n.n === 1 ? "A" : String(n.n), back: n.theme, backSub: n.about })),
  },
};


// ---------- my notes (song lyrics and personal notes, saved on this device) ----------
const PH = { song: "Song — Artist, and why it fits this card…", lyric: "Lyrics that remind you of this card, and the song and artist…", note: "What this card means to you…" };
const NOTE_KINDS = { song: "Song pairing", lyric: "Song lyric", note: "Note" };
const getNotes = (id) => store.get("notes", {})[id] || [];
function setNotes(id, list) {
  const all = store.get("notes", {});
  if (list.length) all[id] = list; else delete all[id];
  store.set("notes", all);
}
const noteCount = () => Object.values(store.get("notes", {})).reduce((s, l) => s + l.length, 0);

function notesBlock(c) {
  const list = getNotes(c.id);
  return `<div class="notes" data-card="${c.id}">
    <div class="notes-head"><b>My notes</b><span class="muted small">${list.length ? list.length + (list.length > 1 ? " notes" : " note") : "None yet"}</span></div>
    ${list.map((n) => `<div class="note ${n.kind}" data-note="${n.id}">
      <div class="note-kind">${n.kind !== "note" ? "♪ " : ""}${esc(NOTE_KINDS[n.kind] || "Note")}</div>
      <div class="note-text">${esc(n.text)}</div>
      <div class="note-actions"><button class="link" data-edit>Edit</button><button class="link" data-del>Delete</button></div>
    </div>`).join("")}
    <button class="btn ghost wide" data-add>+ Add a song lyric or note</button>
  </div>`;
}
function noteEditor(n = { kind: "lyric", text: "" }) {
  return `<form class="note-form">
    <div class="seg" role="group" aria-label="Kind of note">
      ${Object.entries(NOTE_KINDS).map(([k, v]) => `<button type="button" data-kind="${k}" class="${n.kind === k ? "on" : ""}">${v}</button>`).join("")}
    </div>
    <textarea rows="5" placeholder="${PH[n.kind] || PH.note}">${esc(n.text)}</textarea>
    <div class="row"><button class="btn" type="submit">Save</button><button class="btn ghost" type="button" data-cancel>Cancel</button></div>
  </form>`;
}
function rerenderNotes(box) {
  const c = DECK.find((x) => x.id === box.dataset.card);
  box.outerHTML = notesBlock(c);
}
function openEditor(box, note) {
  box.querySelector(".note-form")?.remove();
  const holder = note ? box.querySelector(`[data-note="${note.id}"]`) : box.querySelector("[data-add]");
  holder.insertAdjacentHTML("afterend", noteEditor(note || undefined));
  holder.hidden = true;
  const form = box.querySelector(".note-form"), ta = form.querySelector("textarea");
  let kind = note ? note.kind : "lyric";
  form.querySelectorAll("[data-kind]").forEach((b) => b.onclick = () => {
    kind = b.dataset.kind; haptic();
    form.querySelectorAll("[data-kind]").forEach((x) => x.classList.toggle("on", x === b));
    ta.placeholder = PH[kind];
  });
  form.querySelector("[data-cancel]").onclick = () => rerenderNotes(box);
  form.onsubmit = (e) => {
    e.preventDefault();
    const text = ta.value.trim();
    if (!text) { ta.focus(); return; }
    const list = getNotes(box.dataset.card);
    if (note) Object.assign(list.find((x) => x.id === note.id), { kind, text, edited: Date.now() });
    else list.push({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), kind, text, at: Date.now() });
    setNotes(box.dataset.card, list); haptic(15); rerenderNotes(box);
  };
  ta.focus();
}
$view.addEventListener("click", (e) => {
  const box = e.target.closest(".notes");
  if (!box) return;
  const noteEl = e.target.closest("[data-note]");
  const note = noteEl && getNotes(box.dataset.card).find((n) => n.id === noteEl.dataset.note);
  if (e.target.closest("[data-add]")) { haptic(); openEditor(box, null); }
  else if (e.target.closest("[data-edit]") && note) { haptic(); openEditor(box, note); }
  else if (e.target.closest("[data-del]") && note) {
    const btn = e.target.closest("[data-del]");
    if (btn.dataset.sure) { setNotes(box.dataset.card, getNotes(box.dataset.card).filter((n) => n.id !== note.id)); haptic(15); rerenderNotes(box); }
    else { btn.dataset.sure = "1"; btn.textContent = "Tap again to delete"; setTimeout(() => { if (btn.isConnected) { delete btn.dataset.sure; btn.textContent = "Delete"; } }, 3000); }
  }
});

// Add the built-in song pairings to notes once (and again only if the list gets a new version).
(function seedSongs() {
  if (typeof SONG_NOTES === "undefined" || store.get("songsSeeded", 0) >= SONG_NOTES_VERSION) return;
  const all = store.get("notes", {});
  for (const n of SONG_NOTES) {
    const list = all[n.card] || (all[n.card] = []);
    if (!list.some((x) => x.id === n.id)) list.push({ id: n.id, kind: "song", text: n.text, at: Date.now() });
  }
  store.set("notes", all); store.set("songsSeeded", SONG_NOTES_VERSION);
})();

function backupNotes() {
  const data = { app: "tarot-teacher", kind: "notes", saved: new Date().toISOString(), notes: store.get("notes", {}) };
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
  a.download = `tarot-notes-${dayKey()}.json`;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
function restoreNotes(file, done) {
  const r = new FileReader();
  r.onload = () => {
    try {
      const data = JSON.parse(r.result);
      if (!data || typeof data.notes !== "object") throw new Error();
      const all = store.get("notes", {});
      let added = 0;
      for (const [id, list] of Object.entries(data.notes)) {
        if (!DECK.some((c) => c.id === id) || !Array.isArray(list)) continue;
        const have = new Set((all[id] || []).map((n) => n.id));
        const fresh = list.filter((n) => n && typeof n.text === "string" && !have.has(n.id))
          .map((n) => ({ id: String(n.id), kind: NOTE_KINDS[n.kind] ? n.kind : "note", text: n.text, at: n.at || Date.now() }));
        if (fresh.length) { all[id] = [...(all[id] || []), ...fresh]; added += fresh.length; }
      }
      store.set("notes", all); done(`Restored ${added} note${added === 1 ? "" : "s"}.`);
    } catch { done("That file isn't a Tarot Teacher notes backup."); }
  };
  r.readAsText(file);
}

// ---------- views ----------
const routes = {
  cards() {
    setTitle("All cards", "home");
    const all = store.get("notes", {});
    const groups = [["Major Arcana", DECK.filter((c) => c.kind === "major")], ...SUIT_ORDER.map((s) => [s, DECK.filter((c) => c.suit === s)])];
    const filter = store.get("cardsFilter", "all");
    $view.innerHTML = `
      <p class="muted">Tap any card to study it and add your own song lyrics or notes.</p>
      <div class="seg" role="group" aria-label="Show">
        <button data-f="all" class="${filter === "all" ? "on" : ""}">All cards</button>
        <button data-f="notes" class="${filter === "notes" ? "on" : ""}">With my notes (${Object.keys(all).length})</button>
      </div>
      ${groups.map(([name, cards]) => {
        const shown = filter === "notes" ? cards.filter((c) => all[c.id]) : cards;
        return shown.length ? `<h3>${esc(name)}</h3><div class="grid">${shown.map((c) => `
          <a class="thumb" href="#card/${c.id}"><img src="${c.img}" alt="" loading="lazy">
            ${all[c.id] ? `<span class="count">${all[c.id].length}</span>` : ""}<span class="nm">${esc(c.name)}</span></a>`).join("")}</div>` : "";
      }).join("") || '<p class="muted center" style="margin-top:24px">No notes yet. Open any card and tap "Add a song lyric or note".</p>'}
      <h3>Backup</h3>
      <div class="tip">
        <p style="margin-top:0">Your notes are saved on this phone only. Save a backup file now and then, so you can restore them if you change phones or clear Chrome's data.</p>
        <div class="row"><button class="btn" id="bk">Save backup file</button>
        <label class="btn ghost">Restore from file<input type="file" id="rs" accept=".json,application/json" hidden></label></div>
        <p class="muted small" id="bkmsg" style="margin-bottom:0"></p>
      </div>`;
    $view.querySelectorAll("[data-f]").forEach((b) => b.onclick = () => { haptic(); store.set("cardsFilter", b.dataset.f); routes.cards(); });
    $view.querySelector("#bk").onclick = () => { haptic(); backupNotes(); $view.querySelector("#bkmsg").textContent = "Backup saved to your Downloads."; };
    $view.querySelector("#rs").onchange = (e) => { const f = e.target.files[0]; if (f) restoreNotes(f, (msg) => { routes.cards(); $view.querySelector("#bkmsg").textContent = msg; }); };
  },

  card(id) {
    const c = DECK.find((x) => x.id === id);
    if (!c) return go("cards");
    setTitle(c.name, "cards");
    $view.innerHTML = `
      ${flipCard(c, { open: true })}
      <h2 class="center" style="margin-top:18px">${esc(c.name)}</h2>
      <p class="muted center">${esc(c.keywords)}</p>
      ${cardReveals(c)}
      ${notesBlock(c)}`;
  },

  home() {
    setTitle("Tarot Teacher");
    const { card, reversed, date } = dailyCard();
    const flipped = store.get("dailyOpened", null) === dayKey();
    const total = Math.round(Object.keys(TOPICS).reduce((s, k) => s + topicPct(k), 0) / Object.keys(TOPICS).length);
    const st = streak();
    $view.innerHTML = `
      <h2>${greeting()}</h2>
      <p class="muted">Learn the cards a little at a time, then practice reading.</p>
      <a class="hero" href="#daily">
        ${flipped ? `<img src="${card.img}" alt="" style="${reversed ? "transform:rotate(180deg)" : ""}">` : `<div class="flipcard" style="width:104px;margin:0;pointer-events:none"><div class="inner"><div class="side back"></div></div></div>`}
        <div><div class="eyebrow">Today's card</div>
          <div class="name">${flipped ? esc(card.name) : "Waiting to be turned over"}</div>
          <span class="muted small">${date.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}</span></div>
      </a>
      <div class="stats">
        <div class="stat"><div class="num">${st}</div><div class="muted">day streak${st ? "" : ". Turn today's card to start one!"}</div></div>
        <div class="stat"><div class="num">${total}%</div><div class="muted">of lessons done</div></div>
      </div>
      <h3>Keep going</h3>
      <div class="tiles">
        <a class="tile" href="#lessons"><div class="badge">${ICON.book}</div><div class="tx"><b>Mini lessons</b><span class="muted">Flash cards, match up and quick quiz</span></div><span class="go">›</span></a>
        <a class="tile" href="#reading"><div class="badge">${ICON.cards}</div><div class="tx"><b>Practice reading</b><span class="muted">Deal cards and read them</span></div><span class="go">›</span></a>
        <a class="tile" href="#cards"><div class="badge">${ICON.note}</div><div class="tx"><b>All cards & my notes</b><span class="muted">${noteCount() ? `${noteCount()} saved note${noteCount() === 1 ? "" : "s"} and lyrics` : "Add song lyrics and notes to any card"}</span></div><span class="go">›</span></a>
      </div>
      <h3>Reader's reminder</h3>
      <div class="tip">${esc(READER_TIPS[0])}</div>
      <p class="muted center small" style="margin-top:28px">Card art by Pamela Colman Smith, Rider-Waite-Smith deck (1909), public domain.</p>`;
  },

  lessons() {
    setTitle("Learn");
    const best = (k) => getProg(k).best;
    $view.innerHTML = `<p class="muted">Pick a topic. Your ring fills as you flip every flash card, finish 3 match rounds and ace the quiz.</p>` +
      Object.entries(TOPICS).map(([key, t]) => {
        const p = getProg(key);
        return `<section class="topic">
          <div class="topic-head">${ring(topicPct(key))}<div><h3>${esc(t.title)}</h3><p class="muted">${esc(t.intro)}</p></div></div>
          <div class="modes">
            <a class="mode" href="#lesson/${key}/flash">Flash cards<small>${Math.min(p.seen.length, t.flash.length)}/${t.flash.length} seen</small></a>
            <a class="mode" href="#lesson/${key}/match">Match up<small>${Math.min(p.match, 3)}/3 rounds</small></a>
            <a class="mode" href="#lesson/${key}/quiz">Quick quiz<small>Best ${best(key)}/10</small></a>
          </div></section>`;
      }).join("") + `
      <h3>Reading reversals</h3>
      <div class="tiles">${REVERSAL_WAYS.map((r) => `<div class="tip"><div class="label">${esc(r.name)}</div>${esc(r.about)}</div>`).join("")}</div>`;
  },

  lesson(topic, mode) {
    const t = TOPICS[topic];
    if (!t) return go("lessons");
    setTitle(`${{ flash: "Flash cards", match: "Match up", quiz: "Quick quiz" }[mode] || "Flash cards"}`, "lessons");
    ({ flash: flashView, match: matchView, quiz: quizView }[mode] || flashView)(topic, t);
  },

  daily() {
    setTitle("Daily card");
    const { card, reversed, tip, date } = dailyCard();
    const opened = store.get("dailyOpened", null) === dayKey();
    $view.innerHTML = `
      <p class="muted center">${date.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}</p>
      ${flipCard(card, { reversed, open: opened })}
      <p class="flip-hint" ${opened ? "hidden" : ""}>Take a breath, then tap the card to turn it over.</p>
      <div class="after" ${opened ? "" : "hidden"}>
        <h2 class="center" style="margin-top:18px">${esc(card.name)}${reversed ? " (reversed)" : ""}</h2>
        <p class="muted center">Before you peek, what do you think it means?</p>
        ${cardReveals(card)}
        ${notesBlock(card)}
        <h3>Tip of the day</h3>
        <div class="tip">${esc(tip)}</div>
      </div>`;
    const fc = $view.querySelector(".flipcard");
    fc.onclick = () => {
      if (fc.classList.contains("open")) return;
      fc.classList.add("open"); fc.setAttribute("aria-label", card.name); haptic(25);
      store.set("dailyOpened", dayKey());
      const isNew = markStudiedToday();
      setTimeout(() => {
        $view.querySelector(".flip-hint").hidden = true;
        $view.querySelector(".after").hidden = false;
        if (isNew && streak() > 1) confetti();
      }, 450);
    };
  },

  reading() {
    setTitle("Practice reading");
    const prefs = store.get("readingPrefs", { count: 3, reversals: true });
    const render = (cards) => {
      $view.innerHTML = `
        <div class="controls">
          <div class="row" style="justify-content:space-between">
            <div class="seg" role="group" aria-label="Number of cards">
              ${[1, 3, 5].map((n) => `<button data-count="${n}" class="${prefs.count === n ? "on" : ""}">${n} card${n > 1 ? "s" : ""}</button>`).join("")}
            </div>
            <label class="toggle"><input type="checkbox" id="rev" ${prefs.reversals ? "checked" : ""}> Reversals</label>
          </div>
          <button class="btn wide" id="deal">${cards ? "Shuffle and deal again" : "Shuffle and deal"}</button>
        </div>
        ${cards ? `<div class="spread">${cards.map((d, i) => `
          <section class="spread-card" data-i="${i}">
            <div class="pos">${esc(positions(prefs.count)[i])}${draftTag(true)}</div>
            ${flipCard(d.card, { reversed: d.reversed, small: true })}
            <div class="after">
              <h2>${esc(d.card.name)}</h2>
              <p class="muted center">${d.reversed ? "Drawn reversed. Try the reversed meaning, or flip it upright and carry on." : "Drawn upright."}</p>
              ${cardReveals(d.card)}
              ${notesBlock(d.card)}
            </div>
          </section>`).join("")}</div>` : '<p class="muted center" style="margin-top:22px">Pick how many cards, then deal. Turn each card over when you are ready, then tap for its hint, full reading and reversed reading.</p>'}`;
      $view.querySelectorAll("[data-count]").forEach((b) => b.onclick = () => { haptic(); prefs.count = +b.dataset.count; store.set("readingPrefs", prefs); render(null); });
      $view.querySelector("#rev").onchange = (e) => { prefs.reversals = e.target.checked; store.set("readingPrefs", prefs); };
      $view.querySelector("#deal").onclick = () => { haptic(20); render(pick(DECK, prefs.count).map((card) => ({ card, reversed: prefs.reversals && Math.random() < 0.3 }))); };
      $view.querySelectorAll(".spread-card").forEach((sec) => {
        const fc = sec.querySelector(".flipcard");
        fc.onclick = () => {
          if (fc.classList.contains("open")) return;
          fc.classList.add("open"); haptic(25);
          fc.setAttribute("aria-label", cards[+sec.dataset.i].card.name);
          setTimeout(() => sec.classList.add("shown"), 450);
        };
      });
    };
    render(null);
  },
};

function greeting() { const h = new Date().getHours(); return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening"; }

// Spread positions are drafts: the guide doesn't define any spreads.
function positions(n) {
  return { 1: ["Your card"], 3: ["Past", "Present", "Future"], 5: ["Situation", "Challenge", "Advice", "Hidden influence", "Likely outcome"] }[n];
}

function dailyCard() {
  const date = new Date();
  const key = dayKey(date);
  let saved = store.get("daily", null);
  if (!saved || saved.key !== key || !DECK.some((c) => c.id === saved.id)) {
    const card = DECK[Math.floor(Math.random() * DECK.length)];
    saved = { key, id: card.id, reversed: Math.random() < 0.25, tip: Math.floor(Math.random() * READER_TIPS.length) };
    store.set("daily", saved);
  }
  return { card: DECK.find((c) => c.id === saved.id), reversed: saved.reversed, tip: READER_TIPS[saved.tip], date };
}

// ---------- lesson modes ----------
function flashView(topic, t) {
  let order = shuffle(t.flash.map((_, k) => k)), i = 0;
  const seen = (k) => setProg(topic, (p) => ({ ...p, seen: p.seen.includes(k) ? p.seen : [...p.seen, k] }));
  const render = () => {
    const k = order[i], c = t.flash[k];
    $view.innerHTML = `
      <div class="progress"><div style="width:${((i + 1) / order.length) * 100}%"></div></div>
      <p class="muted center small">${esc(t.title)} · ${i + 1} of ${order.length} · tap the card to flip</p>
      <div class="flash ${c.img ? "tall" : ""}" id="fc"><div class="inner">
        <div class="face">${c.img ? `<img class="fimg" src="${c.img}" alt="">` : ""}<div class="big">${esc(c.front)}</div><div class="sub">${esc(c.frontSub)}</div></div>
        <div class="face back"><div class="big">${esc(c.back)}</div><div class="sub">${esc(c.backSub)}</div></div>
      </div></div>
      <div class="row" style="justify-content:space-between">
        <button class="btn ghost" id="prev" ${i === 0 ? "disabled" : ""}>Back</button>
        <button class="btn ghost" id="shuf">Shuffle</button>
        <button class="btn" id="next">${i === order.length - 1 ? "Start over" : "Next"}</button>
      </div>`;
    $view.querySelector("#fc").onclick = (e) => { haptic(); e.currentTarget.classList.toggle("flipped"); seen(k); };
    $view.querySelector("#prev").onclick = () => { haptic(); i = Math.max(0, i - 1); render(); };
    $view.querySelector("#next").onclick = () => {
      haptic();
      if (i === order.length - 1) { confetti(); i = 0; } else i++;
      render();
    };
    $view.querySelector("#shuf").onclick = () => { haptic(); order = shuffle(order); i = 0; render(); };
  };
  render();
}

function quizView(topic, t) {
  const sets = Object.values(t.sets);
  const qs = Array.from({ length: 10 }, () => {
    const set = sets[Math.floor(Math.random() * sets.length)];
    const item = set.items[Math.floor(Math.random() * set.items.length)];
    const wrong = pick([...new Set(set.items.map((x) => x.a))].filter((a) => a !== item.a), 3);
    return { prompt: set.q, q: item.q, a: item.a, img: item.img, imgAfter: item.imgAfter, choices: shuffle([item.a, ...wrong]) };
  });
  let i = 0, score = 0;
  const render = () => {
    if (i === qs.length) {
      const prev = getProg(topic).best || 0;
      if (score > prev) setProg(topic, (p) => ({ ...p, best: score }));
      $view.innerHTML = `<div class="center" style="margin-top:30px"><p class="muted">You scored</p><div class="score">${score} / ${qs.length}</div>
        ${score > prev ? '<p><b>New personal best!</b></p>' : ""}
        <p>${score >= 9 ? "Wonderful! You know these well." : score >= 6 ? "Nice work. A few more rounds and it'll stick." : "Keep going. Try the flash cards, then come back."}</p>
        <div class="row" style="justify-content:center;margin-top:16px"><button class="btn" id="again">Play again</button>
        <a class="btn ghost" href="#lesson/${topic}/flash">Flash cards</a></div></div>`;
      $view.querySelector("#again").onclick = () => quizView(topic, t);
      if (score >= 8 || score > prev) confetti();
      return;
    }
    const q = qs[i];
    $view.innerHTML = `
      <div class="progress"><div style="width:${(i / qs.length) * 100}%"></div></div>
      <p class="muted small">${esc(t.title)} · Question ${i + 1} of ${qs.length} · Score ${score}</p>
      <p class="muted" style="margin-bottom:0">${esc(q.prompt)}</p>
      ${q.img ? `<img class="qimg" src="${q.img}" alt="">` : ""}
      <h2>${esc(q.q)}</h2>
      <div class="choices">${q.choices.map((c) => `<button class="choice">${esc(c)}</button>`).join("")}</div>
      <div class="feedback" id="fb"></div>`;
    $view.querySelectorAll(".choice").forEach((b) => b.onclick = () => {
      const ok = b.textContent === q.a;
      if (ok) score++;
      haptic(ok ? 15 : [30, 50, 30]);
      $view.querySelectorAll(".choice").forEach((x) => { x.disabled = true; if (x.textContent === q.a) x.classList.add("right"); });
      if (!ok) b.classList.add("wrong");
      $view.querySelector("#fb").innerHTML = `${q.imgAfter ? `<img class="qimg" src="${q.imgAfter}" alt="${esc(q.a)}">` : ""}<p>${ok ? "✓ Correct!" : `✗ It's ${esc(q.a)}.`}</p><button class="btn wide" id="nx">${i === qs.length - 1 ? "See score" : "Next"}</button>`;
      $view.querySelector("#nx").onclick = () => { haptic(); i++; render(); };
    });
  };
  render();
}

function matchView(topic, t) {
  // Use one set with distinct answers, and up to 5 pairs.
  const sets = Object.values(t.sets);
  const set = sets[Math.floor(Math.random() * sets.length)];
  const byAnswer = new Map();
  shuffle(set.items).forEach((x) => { if (!byAnswer.has(x.a)) byAnswer.set(x.a, x); });
  const pairs = [...byAnswer.values()].slice(0, 5).map((p, k) => ({ ...p, k }));
  const left = shuffle(pairs), right = shuffle(pairs);
  let sel = null, matched = 0, misses = 0;
  $view.innerHTML = `
    <p class="muted small">${esc(t.title)}</p>
    <p class="muted">${esc(set.q)} Tap one on the left, then its match on the right.</p>
    <div class="match">
      <div class="col">${left.map((p) => `<button class="choice" data-side="L" data-k="${p.k}">${esc(p.q)}</button>`).join("")}</div>
      <div class="col">${right.map((p) => `<button class="choice" data-side="R" data-k="${p.k}">${esc(p.a)}</button>`).join("")}</div>
    </div>
    <div class="feedback" id="fb"></div>`;
  const fb = $view.querySelector("#fb");
  $view.querySelectorAll(".match .choice").forEach((b) => b.onclick = () => {
    if (b.dataset.side === "L" || !sel) {
      if (b.dataset.side === "R") { fb.textContent = "Start with the left column."; return; }
      haptic();
      $view.querySelectorAll('.choice[data-side="L"]').forEach((x) => x.classList.remove("sel"));
      sel = b; b.classList.add("sel"); fb.textContent = ""; return;
    }
    if (b.dataset.k === sel.dataset.k) {
      haptic(15);
      [sel, b].forEach((x) => { x.classList.remove("sel"); x.classList.add("right", "done"); });
      sel = null; matched++;
      if (matched === pairs.length) {
        setProg(topic, (p) => ({ ...p, match: p.match + 1 }));
        fb.innerHTML = `<p>All matched${misses ? ` with ${misses} miss${misses > 1 ? "es" : ""}` : " with no misses"}!</p><button class="btn wide" id="again">New round</button>`;
        $view.querySelector("#again").onclick = () => matchView(topic, t);
        confetti();
      } else fb.textContent = "✓ Match!";
    } else {
      misses++; haptic([30, 50, 30]); b.classList.add("wrong"); fb.textContent = "Not quite, try another.";
      setTimeout(() => b.classList.remove("wrong"), 600);
    }
  });
}

// ---------- router ----------
let backTo = null;
function setTitle(text, back = null) {
  $title.textContent = text; document.title = text === "Tarot Teacher" ? text : `${text} · Tarot Teacher`;
  backTo = back; $back.hidden = !back;
}
$back.onclick = () => { haptic(); go(backTo || "home"); };
function go(hash) { location.hash = hash; }
function route() {
  const [name, ...args] = (location.hash.slice(1) || "home").split("/");
  (routes[name] || routes.home)(...args);
  const tab = name === "lesson" ? "lessons" : (routes[name] && !["cards", "card"].includes(name) ? name : "home");
  document.querySelectorAll(".tabs a").forEach((a) => a.classList.toggle("active", a.dataset.tab === tab));
  $view.classList.remove("enter"); void $view.offsetWidth; $view.classList.add("enter");
  window.scrollTo(0, 0);
}
document.querySelectorAll(".tabs a").forEach((a) => a.addEventListener("click", () => haptic(8)));
window.addEventListener("hashchange", route);
route();

if ("serviceWorker" in navigator) {
  // When a new version takes over, reload once so you see it straight away.
  const hadController = !!navigator.serviceWorker.controller;
  let reloaded = false;
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (hadController && !reloaded) { reloaded = true; location.reload(); }
  });
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js", { updateViaCache: "none" })
      .then((reg) => { reg.update(); document.addEventListener("visibilitychange", () => { if (!document.hidden) reg.update(); }); })
      .catch(() => {});
  });
}
