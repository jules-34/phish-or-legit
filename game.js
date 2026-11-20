(() => {
  "use strict";
  const ROUND = 12, SCAMS_PER_ROUND = 8, TIME = 15;
  const $ = id => document.getElementById(id);
  const params = new URLSearchParams(location.search);
  const DEMO = params.has("demo");

  // ---------- Helpers ----------
  function rng(seed) { // mulberry32: same daily challenge for everyone
    return () => {
      seed |= 0; seed = seed + 0x6D2B79F5 | 0;
      let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function shuffle(arr, rand) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  const esc = s => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const renderText = t => esc(t).replace(/\[\[(.+?)\]\]/g, '<span class="clue">$1</span>');
  const plain = t => t.replace(/\[\[|\]\]/g, "");
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* private mode */ } }
  };

  // ---------- State ----------
  let deck = [], i = 0, score = 0, streak = 0, bestStreak = 0, results = [];
  let timeLeft = TIME, tick = null, answered = false, mode = "free";

  function show(screen) {
    document.querySelectorAll(".screen").forEach(s => s.classList.toggle("on", s.id === "screen-" + screen));
  }

  function start(kind) {
    mode = kind;
    const today = new Date();
    const seed = kind === "daily" ? today.getFullYear() * 10000 + (today.getMonth() + 1) * 100 + today.getDate()
      : DEMO ? 42 : Math.floor(Math.random() * 1e9);
    const rand = rng(seed);
    const scams = shuffle(MESSAGES.filter(m => m.scam), rand).slice(0, SCAMS_PER_ROUND);
    const legit = shuffle(MESSAGES.filter(m => !m.scam), rand).slice(0, ROUND - SCAMS_PER_ROUND);
    deck = shuffle(scams.concat(legit), rand);
    i = 0; score = 0; streak = 0; bestStreak = 0; results = [];
    show("play");
    next();
  }

  function next() {
    if (i >= deck.length) return end();
    const m = deck[i];
    answered = false;
    const card = $("card");
    card.className = "card";
    void card.offsetWidth;
    card.classList.add("enter");
    card.style.transform = "";
    $("channel").textContent = m.channel;
    $("from").textContent = m.from;
    $("text").innerHTML = renderText(m.text);
    $("count").textContent = `${i + 1}/${deck.length}`;
    $("score").textContent = score;
    $("streak").textContent = streak;
    $("feedback").hidden = true;
    $("btn-scam").disabled = $("btn-legit").disabled = false;
    timeLeft = TIME;
    $("timer-bar").style.transform = "scaleX(1)";
    clearInterval(tick);
    tick = setInterval(() => {
      timeLeft -= 0.1;
      $("timer-bar").style.transform = `scaleX(${Math.max(0, timeLeft / TIME)})`;
      if (timeLeft <= 0) answer(null);
    }, 100);
    if (!DEMO) card.focus({ preventScroll: true });
  }

  function answer(saidScam) {
    if (answered) return;
    answered = true;
    clearInterval(tick);
    const m = deck[i];
    const correct = saidScam === m.scam;
    if (correct) {
      streak++; bestStreak = Math.max(bestStreak, streak);
      score += 100 + Math.round(Math.max(0, timeLeft) * 5) + (streak - 1) * 20;
    } else {
      streak = 0;
    }
    results.push({ cat: m.cat, correct });
    const card = $("card");
    card.classList.add("revealed", m.scam ? "show-scam" : "show-legit");
    if (saidScam !== null) card.style.transform = `translateX(${saidScam ? -14 : 14}px) rotate(${saidScam ? -2 : 2}deg)`;
    $("btn-scam").disabled = $("btn-legit").disabled = true;
    $("score").textContent = score;
    $("streak").textContent = streak;
    const t = $("fb-title");
    t.className = "fb-title " + (correct ? "ok" : "ko");
    t.textContent = saidScam === null ? "⏰ Too slow! It was " + (m.scam ? "a scam." : "legit.")
      : correct ? (m.scam ? "🎯 Nice catch! That was a scam." : "👍 Right, that one is legit.")
      : (m.scam ? "😬 Careful! That was a scam." : "🤔 Actually, that one was legit.");
    $("fb-why").textContent = m.why;
    $("feedback").hidden = false;
    if (!DEMO) $("btn-next").focus({ preventScroll: true });
  }

  function end() {
    clearInterval(tick);
    const ok = results.filter(r => r.correct).length;
    $("final-score").textContent = score;
    $("final-acc").textContent = `${ok} of ${results.length} correct · best streak ${bestStreak}`;
    const byCat = {};
    results.forEach(r => { (byCat[r.cat] = byCat[r.cat] || { ok: 0, n: 0 }).n++; if (r.correct) byCat[r.cat].ok++; });
    const rows = Object.entries(byCat).sort((a, b) => a[1].ok / a[1].n - b[1].ok / b[1].n);
    $("skills").innerHTML = rows.map(([cat, v]) => {
      const p = Math.round(100 * v.ok / v.n);
      return `<div class="skill"><span>${esc(CATEGORIES[cat].name)}</span><span class="bar"><i class="${p < 50 ? "low" : p < 100 ? "mid" : ""}" style="width:${p}%"></i></span><b>${p}%</b></div>`;
    }).join("");
    const weakest = rows[0];
    $("tip").innerHTML = `<b>Your tip:</b> ${esc(CATEGORIES[weakest[0]].tip)}`;
    const key = "pol-best";
    const best = Number(store.get(key) || 0);
    if (score > best) store.set(key, String(score));
    show("end");
  }

  function copyResult() {
    const ok = results.filter(r => r.correct).length;
    const txt = `🎣 Phish or Legit${mode === "daily" ? " (daily challenge)" : ""}: ${score} points, ${ok}/${results.length} scams spotted correctly. Can you beat me?`;
    const b = $("btn-copy");
    (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject())
      .then(() => { b.textContent = "Copied ✓"; }, () => { b.textContent = "Copy failed"; });
  }

  // ---------- Input: buttons, keyboard, swipe ----------
  $("btn-play").onclick = () => start("free");
  $("btn-daily").onclick = () => start("daily");
  $("btn-again").onclick = () => { $("btn-copy").textContent = "Copy my result"; show("start"); showBest(); };
  $("btn-copy").onclick = copyResult;
  $("btn-scam").onclick = () => answer(true);
  $("btn-legit").onclick = () => answer(false);
  $("btn-next").onclick = () => { i++; next(); };

  document.addEventListener("keydown", e => {
    if (!$("screen-play").classList.contains("on")) return;
    if (!answered && e.key === "ArrowLeft") { e.preventDefault(); answer(true); }
    else if (!answered && e.key === "ArrowRight") { e.preventDefault(); answer(false); }
    else if (answered && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); $("btn-next").click(); }
  });

  let x0 = null;
  const card = $("card");
  card.addEventListener("pointerdown", e => { if (!answered) { x0 = e.clientX; card.setPointerCapture(e.pointerId); } });
  card.addEventListener("pointermove", e => {
    if (x0 === null) return;
    const dx = e.clientX - x0;
    card.style.transform = `translateX(${dx}px) rotate(${dx / 20}deg)`;
  });
  card.addEventListener("pointerup", e => {
    if (x0 === null) return;
    const dx = e.clientX - x0; x0 = null;
    if (Math.abs(dx) > 80) answer(dx < 0); else card.style.transform = "";
  });

  function showBest() {
    const b = Number(store.get("pol-best") || 0);
    $("best").textContent = b ? `Your best: ${b} points` : "";
  }
  showBest();

  // ---------- Demo mode (?demo) : plays by itself, used to record the demo video ----------
  if (DEMO) {
    const wait = ms => new Promise(r => setTimeout(r, ms));
    (async () => {
      await wait(Number(params.get("intro") || 6000));
      start("free");
      for (let k = 0; k < deck.length; k++) {
        await wait(2600);
        const m = deck[k];
        const wrong = k === 3; // one mistake, to show the learning feedback
        answer(wrong ? !m.scam : m.scam);
        await wait(k < 4 ? 5200 : 2800);
        $("btn-next").click();
      }
    })();
  }
})();
