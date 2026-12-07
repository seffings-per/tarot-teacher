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
  set(k, v) { localStorage.setItem("tarot:" + k, JSON.stringify(v)); },
};
const draftTag = (on) => on ? '<span class="draft" title="Written for the app, not from your guide">draft</span>' : "";

function cardFace(c, opts = {}) {
  if (c.img) return `<div class="card img ${opts.big ? "big" : ""} ${opts.reversed ? "reversed" : ""}" role="img" aria-label="${esc(c.name)}${opts.reversed ? " (reversed)" : ""}">
    <img src="${c.img}" alt="" loading="lazy"></div>`;
  return `<div class="card ${opts.big ? "big" : ""} ${opts.reversed ? "reversed" : ""}" style="--c:${c.color}" aria-label="${esc(c.name)}${opts.reversed ? " (reversed)" : ""}">
    <div class="lab">${esc(c.label)}</div><div class="sym">${c.sym}</div><div class="nm">${esc(c.name)}</div></div>`;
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
  lid.hidden = true;
  lid.nextElementSibling.hidden = false;
});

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

// ---------- views ----------
const routes = {
  home() {
    setTitle("Tarot Teacher");
    const today = dailyCard();
    $view.innerHTML = `
      <h2>Welcome back</h2>
      <p class="muted">Learn the cards a little at a time, then practice reading.</p>
      <div class="tiles">
        <a class="tile" href="#daily"><b>☀ Today's card: ${esc(today.card.name)}</b><span class="muted">One card a day with a reading tip.</span></a>
        <a class="tile" href="#lessons"><b>✎ Mini lessons</b><span class="muted">Flash cards, match up and quick quiz on the Major Arcana, suits and numbers.</span></a>
        <a class="tile" href="#reading"><b>✦ Practice reading</b><span class="muted">Deal random cards. Tap for a hint, the full reading and the reversed reading.</span></a>
      </div>
      <h3>Reader's reminder</h3>
      <div class="tip">${esc(READER_TIPS[0])}</div>
      <p class="muted center" style="margin-top:24px;font-size:.8rem">Card art by Pamela Colman Smith, Rider-Waite-Smith deck (1909), public domain.</p>`;
  },

  lessons() {
    setTitle("Mini lessons");
    const best = store.get("best", {});
    $view.innerHTML = Object.entries(TOPICS).map(([key, t]) => `
      <h3>${esc(t.title)}</h3>
      <p class="muted">${esc(t.intro)}</p>
      <div class="tiles">
        <a class="tile" href="#lesson/${key}/flash"><b>Flash cards</b><span class="muted">Tap a card to flip it.</span></a>
        <a class="tile" href="#lesson/${key}/match"><b>Match up</b><span class="muted">Tap one on the left, then its partner on the right.</span></a>
        <a class="tile" href="#lesson/${key}/quiz"><b>Quick quiz</b><span class="muted">10 questions, four choices each.${best[key] != null ? ` Best: ${best[key]}/10` : ""}</span></a>
      </div>`).join("") + `
      <h3>Reading reversals</h3>
      <div class="tiles">${REVERSAL_WAYS.map((r) => `<div class="tile"><b>${esc(r.name)}</b><span class="muted">${esc(r.about)}</span></div>`).join("")}</div>`;
  },

  lesson(topic, mode) {
    const t = TOPICS[topic];
    if (!t) return go("lessons");
    setTitle(`${t.title} · ${{ flash: "Flash cards", match: "Match up", quiz: "Quick quiz" }[mode]}`, "lessons");
    ({ flash: flashView, match: matchView, quiz: quizView }[mode] || flashView)(topic, t);
  },

  daily() {
    setTitle("Daily card");
    const { card, reversed, tip, date } = dailyCard();
    $view.innerHTML = `
      <p class="muted center">${date.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}</p>
      <div class="row" style="justify-content:center;margin:10px 0 14px">${cardFace(card, { big: true, reversed })}</div>
      <h2 class="center">${esc(card.name)}${reversed ? " (reversed)" : ""}</h2>
      <p class="muted center">Before you peek, what do you think it means?</p>
      ${cardReveals(card)}
      <h3>Tip of the day</h3>
      <div class="tip">${esc(tip)}</div>`;
  },

  reading() {
    setTitle("Practice reading");
    const prefs = store.get("readingPrefs", { count: 3, reversals: true });
    const render = (cards) => {
      $view.innerHTML = `
        <div class="row" style="justify-content:space-between">
          <div class="seg" role="group" aria-label="Number of cards">
            ${[1, 3, 5].map((n) => `<button data-count="${n}" class="${prefs.count === n ? "on" : ""}">${n} card${n > 1 ? "s" : ""}</button>`).join("")}
          </div>
          <label class="toggle"><input type="checkbox" id="rev" ${prefs.reversals ? "checked" : ""}> Reversals</label>
        </div>
        <div class="row" style="margin:14px 0"><button class="btn" id="deal">${cards ? "Deal again" : "Deal cards"}</button></div>
        ${cards ? `<div class="spread">${cards.map((d, i) => `
          <section class="spread-card">
            <div class="pos">${esc(positions(prefs.count)[i])}${draftTag(true)}</div>
            <div class="head" style="margin-top:8px">
              ${cardFace(d.card, { reversed: d.reversed })}
              <div><h2 style="margin-top:0">${esc(d.card.name)}</h2>
                ${d.reversed ? '<p class="muted">Drawn reversed. Try reading the reversed meaning, or flip it upright and carry on.</p>' : '<p class="muted">Drawn upright.</p>'}
              </div>
            </div>
            ${cardReveals(d.card)}
          </section>`).join("")}</div>` : '<p class="muted">Pick how many cards, then deal. Each card hides its hint, full reading and reversed reading until you tap.</p>'}`;
      $view.querySelectorAll("[data-count]").forEach((b) => b.onclick = () => { prefs.count = +b.dataset.count; store.set("readingPrefs", prefs); render(null); });
      $view.querySelector("#rev").onchange = (e) => { prefs.reversals = e.target.checked; store.set("readingPrefs", prefs); };
      $view.querySelector("#deal").onclick = () => render(pick(DECK, prefs.count).map((card) => ({ card, reversed: prefs.reversals && Math.random() < 0.3 })));
    };
    render(null);
  },
};

// Spread positions are drafts: the guide doesn't define any spreads.
function positions(n) {
  return { 1: ["Your card"], 3: ["Past", "Present", "Future"], 5: ["Situation", "Challenge", "Advice", "Hidden influence", "Likely outcome"] }[n];
}

function dailyCard() {
  const date = new Date();
  const key = `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
  let saved = store.get("daily", null);
  if (!saved || saved.key !== key) {
    const card = DECK[Math.floor(Math.random() * DECK.length)];
    saved = { key, id: card.id, reversed: Math.random() < 0.25, tip: Math.floor(Math.random() * READER_TIPS.length) };
    store.set("daily", saved);
  }
  return { card: DECK.find((c) => c.id === saved.id) || DECK[0], reversed: saved.reversed, tip: READER_TIPS[saved.tip], date };
}

// ---------- lesson modes ----------
function flashView(topic, t) {
  let cards = shuffle(t.flash), i = 0;
  const render = () => {
    const c = cards[i];
    $view.innerHTML = `
      <div class="progress"><div style="width:${((i + 1) / cards.length) * 100}%"></div></div>
      <p class="muted center">${i + 1} of ${cards.length} · tap the card to flip</p>
      <div class="flash ${c.img ? "tall" : ""}" id="fc"><div class="inner">
        <div class="face">${c.img ? `<img class="fimg" src="${c.img}" alt="">` : ""}<div class="big">${esc(c.front)}</div><div class="sub">${esc(c.frontSub)}</div></div>
        <div class="face back"><div class="big">${esc(c.back)}</div><div class="sub">${esc(c.backSub)}</div></div>
      </div></div>
      <div class="row" style="justify-content:space-between">
        <button class="btn ghost" id="prev" ${i === 0 ? "disabled" : ""}>Back</button>
        <button class="btn ghost small" id="shuf">Shuffle</button>
        <button class="btn" id="next">${i === cards.length - 1 ? "Start over" : "Next"}</button>
      </div>`;
    $view.querySelector("#fc").onclick = (e) => e.currentTarget.classList.toggle("flipped");
    $view.querySelector("#prev").onclick = () => { i = Math.max(0, i - 1); render(); };
    $view.querySelector("#next").onclick = () => { i = i === cards.length - 1 ? 0 : i + 1; render(); };
    $view.querySelector("#shuf").onclick = () => { cards = shuffle(cards); i = 0; render(); };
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
      const best = store.get("best", {});
      if (best[topic] == null || score > best[topic]) { best[topic] = score; store.set("best", best); }
      $view.innerHTML = `<div class="center"><p class="muted">You scored</p><div class="score">${score} / ${qs.length}</div>
        <p>${score >= 9 ? "Wonderful! You know these well." : score >= 6 ? "Nice work. A few more rounds and it'll stick." : "Keep going. Try the flash cards, then come back."}</p>
        <div class="row" style="justify-content:center"><button class="btn" id="again">Play again</button>
        <a class="btn ghost" href="#lesson/${topic}/flash" style="text-decoration:none">Flash cards</a></div></div>`;
      $view.querySelector("#again").onclick = () => quizView(topic, t);
      return;
    }
    const q = qs[i];
    $view.innerHTML = `
      <div class="progress"><div style="width:${(i / qs.length) * 100}%"></div></div>
      <p class="muted">Question ${i + 1} of ${qs.length} · Score ${score}</p>
      <p class="muted" style="margin-bottom:0">${esc(q.prompt)}</p>
      ${q.img ? `<img class="qimg" src="${q.img}" alt="">` : ""}
      <h2>${esc(q.q)}</h2>
      <div class="choices">${q.choices.map((c) => `<button class="choice">${esc(c)}</button>`).join("")}</div>
      <div class="feedback" id="fb"></div>`;
    $view.querySelectorAll(".choice").forEach((b) => b.onclick = () => {
      const ok = b.textContent === q.a;
      if (ok) score++;
      $view.querySelectorAll(".choice").forEach((x) => { x.disabled = true; if (x.textContent === q.a) x.classList.add("right"); });
      if (!ok) b.classList.add("wrong");
      $view.querySelector("#fb").innerHTML = `${q.imgAfter ? `<img class="qimg" src="${q.imgAfter}" alt="${esc(q.a)}">` : ""}<p>${ok ? "✓ Correct!" : `✗ It's <b>${esc(q.a)}</b>.`}</p><button class="btn" id="nx">${i === qs.length - 1 ? "See score" : "Next"}</button>`;
      $view.querySelector("#nx").onclick = () => { i++; render(); };
    });
  };
  render();
}

function matchView(topic, t) {
  // Use sets with distinct answers; pick one set and up to 5 pairs.
  const sets = Object.values(t.sets);
  const set = sets[Math.floor(Math.random() * sets.length)];
  const byAnswer = new Map();
  shuffle(set.items).forEach((x) => { if (!byAnswer.has(x.a)) byAnswer.set(x.a, x); });
  const pairs = [...byAnswer.values()].slice(0, 5).map((p, k) => ({ ...p, k }));
  const left = shuffle(pairs), right = shuffle(pairs);
  let sel = null, matched = 0, misses = 0;
  $view.innerHTML = `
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
      $view.querySelectorAll('.choice[data-side="L"]').forEach((x) => x.classList.remove("sel"));
      sel = b; b.classList.add("sel"); fb.textContent = ""; return;
    }
    if (b.dataset.k === sel.dataset.k) {
      [sel, b].forEach((x) => { x.classList.remove("sel"); x.classList.add("right", "done"); });
      sel = null; matched++;
      if (matched === pairs.length) {
        fb.innerHTML = `<p>🎉 All matched${misses ? ` with ${misses} miss${misses > 1 ? "es" : ""}` : " with no misses"}!</p><button class="btn" id="again">New round</button>`;
        $view.querySelector("#again").onclick = () => matchView(topic, t);
      } else fb.textContent = "✓ Match!";
    } else {
      misses++; b.classList.add("wrong"); fb.textContent = "Not quite, try another.";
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
$back.onclick = () => go(backTo || "home");
function go(hash) { location.hash = hash; }
function route() {
  const [name, ...args] = (location.hash.slice(1) || "home").split("/");
  (routes[name] || routes.home)(...args);
  const tab = name === "lesson" ? "lessons" : name;
  document.querySelectorAll(".tabs a").forEach((a) => a.classList.toggle("active", a.dataset.tab === tab));
  window.scrollTo(0, 0);
}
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
