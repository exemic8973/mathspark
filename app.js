'use strict';
/* ================= MathSpark app ================= */
window.__errs = [];
window.addEventListener('error', e => window.__errs.push(String(e.message)));

/* ---------- persistent state ---------- */
const STORE = 'mathspark_v1';
const DEFAULTS = {
  xp: 0, todayXp: 0, todayDate: '', streak: 0, lastDay: '',
  goals: { xp: 60 },
  settings: { sound: true, noise: false, focusMin: 15 },
  topics: {},
  log: [],
  review: []
};
let S = loadState();
function loadState() {
  try {
    const raw = localStorage.getItem(STORE);
    if (!raw) return JSON.parse(JSON.stringify(DEFAULTS));
    const s = JSON.parse(raw);
    return Object.assign({}, DEFAULTS, s, {
      goals: Object.assign({}, DEFAULTS.goals, s.goals || {}),
      settings: Object.assign({}, DEFAULTS.settings, s.settings || {}),
      review: Array.isArray(s.review) ? s.review : []
    });
  } catch (e) { return JSON.parse(JSON.stringify(DEFAULTS)); }
}
function save() { try { localStorage.setItem(STORE, JSON.stringify(S)); } catch (e) {} if (window.MSAuth) window.MSAuth.queueSync(); }
function topicState(id) {
  if (!S.topics[id]) S.topics[id] = { level: 1, correct: 0, wrong: 0, fuCorrect: 0, fuWrong: 0 };
  return S.topics[id];
}
function todayStr() { return new Date().toDateString(); }
function ensureDay() {
  const t = todayStr();
  if (S.lastDay === t) return;
  if (S.lastDay) {
    const diff = Math.round((new Date(t) - new Date(S.lastDay)) / 86400000);
    S.streak = diff === 1 ? (S.streak || 0) + 1 : 1;
  } else S.streak = 1;
  S.lastDay = t; S.todayXp = 0; save();
}
function addXP(n) { ensureDay(); S.xp += n; S.todayXp += n; save(); renderHeader(); }
function logResult(topicId, ok) {
  S.log.push({ d: todayStr(), t: Date.now(), topic: topicId, ok });
  if (S.log.length > 60) S.log = S.log.slice(-60);
  save();
}

/* ---------- spaced repetition: missed problems come back ---------- */
function dueReviews() { return (S.review || []).filter(r => r.dueAt <= Date.now()); }
function captureMiss() {
  if (!P || !P.problem || !P.topic) return;
  const snap = {
    topic: P.topic.id, level: P.level,
    promptHTML: P.problem.promptHTML, inputs: P.problem.inputs,
    answer: P.problem.answer, steps: P.problem.steps, explain: P.problem.explain,
    missedAt: Date.now(), dueAt: Date.now(), reps: 0
  };
  S.review = S.review || [];
  const ex = S.review.findIndex(r => r.topic === snap.topic && r.level === snap.level);
  if (ex >= 0) S.review[ex] = snap; else S.review.push(snap);
  if (S.review.length > 30) S.review = S.review.slice(-30);
  save();
}
function dropSnap(snap) {
  S.review = (S.review || []).filter(r => !(r.topic === snap.topic && r.level === snap.level && r.missedAt === snap.missedAt));
  save();
}

/* ---------- audio ---------- */
const AudioFX = {
  ctx: null,
  ensure() {
    if (!this.ctx) { try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  },
  tone(freq, t0, dur, gain = 0.07, type = 'sine') {
    const ctx = this.ensure();
    if (!ctx || !S.settings.sound) return;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, ctx.currentTime + t0);
    g.gain.exponentialRampToValueAtTime(gain, ctx.currentTime + t0 + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + t0 + dur);
    o.connect(g).connect(ctx.destination);
    o.start(ctx.currentTime + t0); o.stop(ctx.currentTime + t0 + dur + 0.05);
  },
  correct() { this.tone(660, 0, 0.14); this.tone(880, 0.12, 0.2); },
  wrong() { this.tone(200, 0, 0.25, 0.05); },
  click() { this.tone(520, 0, 0.05, 0.035); }
};
let noiseNode = null;
function setNoise(on) {
  S.settings.noise = !!on; save();
  const ctx = AudioFX.ensure();
  if (!ctx) return;
  if (on && !noiseNode) {
    const len = ctx.sampleRate * 2;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; last = (last + 0.02 * w) / 1.02; data[i] = last * 3.5; }
    const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
    const filt = ctx.createBiquadFilter(); filt.type = 'lowpass'; filt.frequency.value = 420;
    const g = ctx.createGain(); g.gain.value = 0.045;
    src.connect(filt); filt.connect(g); g.connect(ctx.destination);
    src.start();
    noiseNode = src;
  } else if (!on && noiseNode) {
    try { noiseNode.stop(); } catch (e) {}
    noiseNode = null;
  }
}

/* ---------- tiny DOM helpers ---------- */
function $(sel, root) { return (root || document).querySelector(sel); }
function h(html) { const d = document.createElement('div'); d.innerHTML = html.trim(); return d.firstElementChild; }
function showScreen(name) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  $('#screen-' + name).classList.add('active');
  window.scrollTo(0, 0);
}
function speak(text) {
  try {
    if (!('speechSynthesis' in window)) return;
    const t = String(text)
      .replace(/<[^>]+>/g, ' ')
      .replace(/&nbsp;/g, ' ')
      .replace(/[^\w\s.,?!()\/+\-=]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (!t) return;
    const u = new SpeechSynthesisUtterance(t);
    u.rate = 0.95;
    u.pitch = 1.1;
    speechSynthesis.cancel();
    speechSynthesis.speak(u);
  } catch (e) { /* TTS unavailable */ }
}
function renderHeader() {
  $('#xpVal').textContent = S.xp;
  $('#streakVal').textContent = S.streak || 0;
}
function openModal(html) { $('#modal').innerHTML = html; $('#modalBackdrop').classList.add('show'); }
function closeModal() { $('#modalBackdrop').classList.remove('show'); }

/* ---------- home ---------- */
let gradeFilter = 'all';
function masteryPct(id) {
  const ts = topicState(id);
  return Math.min(100, (ts.level - 1) * 30 + Math.min(ts.correct, 3) * 5 + (ts.fuCorrect > 0 ? 15 : 0));
}
function starsFor(id) { const l = topicState(id).level; return '★'.repeat(l) + '☆'.repeat(3 - l); }
function recommendedTopic() {
  const scored = TOPICS.map(t => {
    const ts = topicState(t.id);
    return { t, score: ts.level * 100 + (ts.correct + ts.wrong) };
  }).sort((a, b) => a.score - b.score || a.t.grade - b.t.grade);
  return scored[0].t;
}
/* ---------- daily printable practice ---------- */
const GRADE_LABEL = g => g === 0 ? 'Kindergarten' : 'Grade ' + g;
function mulberry(seed) {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) { h ^= seed.charCodeAt(i); h = Math.imul(h, 16777619); }
  return function () {
    h += 0x6D2B79F5;
    let t = h;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function withRng(rng, fn) {
  const old = Math.random;
  Math.random = rng;
  try { return fn(); } finally { Math.random = old; }
}
function fmtAnsKey(pr) {
  return pr.inputs.map(inp => fmtAnswerVal(inp, pr.answer[inp.key])).join(', ');
}
function openDailyModal() {
  AudioFX.click();
  openModal(`
    <h3>📄 Daily Practice Sheet</h3>
    <p class="muted" style="font-size:14px">A fresh printable worksheet every day — new problems each morning, with an answer key for grown-ups. Pick a grade:</p>
    <div class="mrow"><span>Grade</span>
      <select id="dGrade">
        <option value="0">Kindergarten</option>
        <option value="1" selected>Grade 1</option>
        <option value="2">Grade 2</option>
        <option value="3">Grade 3</option>
        <option value="4">Grade 4</option>
        <option value="5">Grade 5</option>
        <option value="6">Grade 6</option>
      </select>
    </div>
    <div class="mactions">
      <button class="btn ghost" id="dCancel">Cancel</button>
      <button class="btn" id="dGo" style="background:var(--violet)">Make my sheet</button>
    </div>
  `);
  $('#dCancel').onclick = closeModal;
  $('#dGo').onclick = () => { closeModal(); buildDailySheet(Number($('#dGrade').value)); };
}
function buildDailySheet(grade) {
  const now = new Date();
  const dateStr = now.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  const rng = mulberry(now.toISOString().slice(0, 10) + '|g' + grade);
  const pool = TOPICS.filter(t => t.grade === grade);
  if (!pool.length) return;
  const count = grade === 0 ? 8 : 12;
  const problems = [];
  for (let i = 0; i < count; i++) {
    const t = pool[i % pool.length];
    const lvl = 1 + Math.floor(rng() * 3);
    const pr = withRng(rng, () => t.gen(lvl));
    problems.push({ t, lvl, pr });
  }
  for (let i = problems.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = problems[i]; problems[i] = problems[j]; problems[j] = tmp;
  }
  renderDaily(grade, dateStr, problems);
}
function renderDaily(grade, dateStr, problems) {
  const el = $('#screen-daily');
  const items = problems.map((p, i) => `
    <div class="wp-item">
      <div class="wp-num">${i + 1}.</div>
      <div class="wp-q">${p.pr.promptHTML}</div>
      <div class="wp-blank"></div>
    </div>`).join('');
  const key = problems.map((p, i) => `<span><b>${i + 1}.</b> ${fmtAnsKey(p.pr)}</span>`).join('');
  el.innerHTML = `
    <div class="backrow"><button class="btn ghost" id="dBack">← Back home</button></div>
    <div class="wp-sheet card">
      <div class="wp-head">
        <div class="wp-title">✨ MathSpark Daily Practice — ${GRADE_LABEL(grade)}</div>
        <div class="wp-date">${dateStr}</div>
      </div>
      <div class="wp-names">Name: ______________________________&nbsp;&nbsp;&nbsp;Date: ______________</div>
      <div class="wp-items">${items}</div>
      <div class="wp-footer">Do your best — then check the answer key below! Made with ❤️ by MathSpark.</div>
      <div class="wp-key" id="wpKey"><b>Answer key (for grown-ups):</b> ${key}</div>
    </div>
    <div class="wp-actions">
      <label style="font-size:14px;display:flex;align-items:center;gap:6px"><input type="checkbox" id="wpKeyToggle" checked> Show answer key when printing</label>
      <button class="btn" id="dPrint" style="background:var(--violet)">🖨️ Print this sheet</button>
    </div>
  `;
  $('#dBack').onclick = () => { AudioFX.click(); renderHome(); showScreen('home'); };
  $('#dPrint').onclick = () => { AudioFX.click(); window.print(); };
  $('#wpKeyToggle').onchange = e => { $('#wpKey').classList.toggle('hidden', !e.target.checked); };
  showScreen('daily');
}

function renderHome() {
  ensureDay();
  const el = $('#screen-home');
  const hour = new Date().getHours();
  const greet = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const goal = S.goals.xp;
  const pct = Math.min(1, goal ? S.todayXp / goal : 0);
  const circ = 2 * Math.PI * 34;
  const rec = recommendedTopic();
  const due = dueReviews();
  const reviewHtml = due.length ? `
    <div class="card" style="border-left:5px solid var(--amber);display:flex;align-items:center;gap:12px;margin-bottom:14px;flex-wrap:wrap">
      <div style="flex:1;min-width:200px"><b>🔁 Review time!</b> <span class="muted">${due.length} problem${due.length > 1 ? 's' : ''} you missed earlier ${due.length > 1 ? 'are' : 'is'} waiting for a quick retry.</span></div>
      <button class="btn amber" id="qsReview">Start review</button>
    </div>` : '';
  el.innerHTML = `
    <h1 class="title">${greet}! Ready to spark some math? ✨</h1>
    <p class="subtitle">Pick a topic below, or jump straight into a focus session.</p>
    <div class="home-top">
      <div class="goal-card">
        <div class="ring">
          <svg width="84" height="84" viewBox="0 0 84 84">
            <circle cx="42" cy="42" r="34" fill="none" stroke="var(--line)" stroke-width="8"/>
            <circle cx="42" cy="42" r="34" fill="none" stroke="var(--teal)" stroke-width="8" stroke-linecap="round"
              stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${(circ * (1 - pct)).toFixed(1)}"/>
          </svg>
          <div class="rlabel">${Math.round(pct * 100)}%</div>
        </div>
        <div class="gtext"><b>Daily goal</b>
          <div>${S.todayXp} / ${goal} XP today · 🔥 ${S.streak || 0}-day streak</div>
          ${pct >= 1 ? '<div style="color:var(--green);font-weight:700">Goal reached — amazing! 🎉</div>' : ''}
        </div>
      </div>
      <div class="quick-card">
        <div><b>🚀 Quick start</b></div>
        <div style="font-size:13px;opacity:.9">Recommended next: <b>${rec.icon} ${rec.name}</b></div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button class="qbtn" id="qsPlay">Play now</button>
          <button class="focusbtn" id="qsFocus">🎯 Focus session</button>
          <button class="qbtn" id="qsDaily" style="background:#fff;color:#7a68f0">📄 Daily practice</button>
        </div>
      </div>
    </div>
    ${reviewHtml}
    <div class="tabs" id="gradeTabs">
      ${['all', 0, 1, 2, 3, 4, 5, 6].map(g => `<button class="tab ${String(gradeFilter) === String(g) ? 'active' : ''}" data-g="${g}">${g === 'all' ? 'All grades' : g === 0 ? 'Kindergarten' : 'Grade ' + g}</button>`).join('')}
    </div>
    <div class="tgrid" id="tgrid"></div>
    <footer class="credits">MathSpark · progress is saved on this device only · made with ❤️</footer>
  `;
  $('#qsPlay').onclick = () => { AudioFX.click(); startPractice(rec.id); };
  $('#qsFocus').onclick = () => { AudioFX.click(); openFocusModal(); };
  $('#qsDaily').onclick = () => { AudioFX.click(); openDailyModal(); };
  const qr = $('#qsReview'); if (qr) qr.onclick = () => { AudioFX.click(); startReviewSession(); };
  $('#gradeTabs').querySelectorAll('.tab').forEach(b => {
    b.onclick = () => { AudioFX.click(); gradeFilter = b.dataset.g === 'all' ? 'all' : Number(b.dataset.g); renderHome(); };
  });
  renderTopicGrid();
}
function renderTopicGrid() {
  const el = $('#tgrid');
  const list = TOPICS.filter(t => gradeFilter === 'all' || t.grade === gradeFilter).slice().sort((a, b) => a.grade - b.grade);
  el.innerHTML = list.map(t => `
    <div class="tcard">
      <div class="band g${t.grade}"></div>
      <div class="tbody">
        <div class="tname"><span>${t.icon}</span> ${t.name} <span class="muted" style="font-size:11px;font-weight:400">${t.grade === 0 ? 'Kinder' : 'Gr ' + t.grade}</span></div>
        <div class="tblurb">${t.blurb}</div>
        <div class="stars" title="Level">${starsFor(t.id)}</div>
        <div class="mbar"><i style="width:${masteryPct(t.id)}%"></i></div>
        <div class="tactions">
          <button class="btn small ghost" data-learn="${t.id}">📖 Learn</button>
          <button class="btn small" data-play="${t.id}" style="background:${t.color}">🎮 Practice</button>
        </div>
      </div>
    </div>`).join('');
  el.querySelectorAll('[data-learn]').forEach(b => { b.onclick = () => { AudioFX.click(); renderLearn(b.dataset.learn); showScreen('learn'); }; });
  el.querySelectorAll('[data-play]').forEach(b => { b.onclick = () => { AudioFX.click(); startPractice(b.dataset.play); }; });
}

/* ---------- learn ---------- */
function renderLearn(id) {
  const t = TOPICS.find(x => x.id === id);
  const c = t.concept;
  const el = $('#screen-learn');
  el.innerHTML = `
    <div class="backrow"><button class="btn ghost" id="lBack">← Back to topics</button></div>
    <div class="learn-card">
      <h2>${t.icon} ${c.title}</h2>
      ${c.body.map(p => `<p>${p}</p>`).join('')}
      <ul>${c.bullets.map(b => `<li>${b}</li>`).join('')}</ul>
      <div class="demo-box">
        <div class="dprompt">Example: ${c.demo.prompt}</div>
        ${c.demo.build()}
        <div class="dexplain">${c.demo.explain}</div>
      </div>
      <div style="display:flex;gap:10px;margin-top:14px">
        <button class="btn" id="lPlay" style="background:${t.color}">🎮 Practice ${t.name}</button>
        <button class="btn ghost" id="lBack2">Back</button>
      </div>
    </div>`;
  $('#lBack').onclick = $('#lBack2').onclick = () => { AudioFX.click(); renderHome(); showScreen('home'); };
  $('#lPlay').onclick = () => { AudioFX.click(); startPractice(id); };
}

/* ---------- practice engine ---------- */
let P = null;
let F = null;
let R = null;

function startPractice(topicId, level) {
  const t = TOPICS.find(x => x.id === topicId);
  const ts = topicState(topicId);
  P = {
    topic: t,
    level: Math.min(3, Math.max(1, level || ts.level)),
    problem: null, phase: 'answer', stepIdx: 0, firstTry: true,
    choiceSel: null, transfer: null, transferTries: 0, concept: null,
    usedConcepts: [], sessionXp: 0
  };
  newProblem();
  showScreen('practice');
}
function newProblem() {
  P.problem = P.topic.gen(P.level);
  P.phase = 'answer'; P.stepIdx = 0; P.firstTry = true; P.choiceSel = null;
  P.transfer = null; P.transferTries = 0; P.concept = null; P.sessionXp = 0;
  renderPractice();
}
/* ---------- review session (spaced repetition) ---------- */
function startReviewSession() {
  const due = dueReviews();
  if (!due.length) return;
  R = { queue: due.slice(), qi: 0, correct: 0, wrong: 0 };
  showScreen('practice');
  renderReviewItem();
}
function renderReviewItem() {
  const snap = R.queue[R.qi];
  const t = TOPICS.find(x => x.id === snap.topic) || TOPICS[0];
  P = {
    topic: t, level: snap.level, problem: snap, phase: 'answer', stepIdx: 0, firstTry: true,
    choiceSel: null, transfer: null, transferTries: 0, concept: null,
    usedConcepts: [], sessionXp: 0, reviewSnap: snap
  };
  renderPractice();
}
function nextReview() {
  R.qi++;
  if (R.qi < R.queue.length) renderReviewItem();
  else endReviewSession();
}
function endReviewSession() {
  const c = R.correct, w = R.wrong;
  R = null;
  renderHome(); showScreen('home');
  openModal(`
    <h3>🔁 Review complete!</h3>
    <p style="font-size:15px;line-height:1.6">You got <b>${c}</b> right${w ? ` — <b>${w}</b> ${w > 1 ? 'will' : 'will'} come back in about 20 minutes.` : '. Memory locked in! 🧠'}</p>
    <div class="mactions"><button class="btn" id="rvOk">OK</button></div>
  `);
  $('#rvOk').onclick = closeModal;
}
function renderPractice() {
  const t = P.topic;
  const el = $('#screen-practice');
  el.innerHTML = `
    <div class="practice-head">
      <button class="btn ghost" id="pBack">← ${F ? 'End session' : 'Back'}</button>
      <div class="p-topic"><span>${t.icon}</span> ${t.name} <span class="lvl" title="Level">${'★'.repeat(P.level)}${'☆'.repeat(3 - P.level)}</span></div>
    </div>
    <div class="card prompt-card" id="promptCard"></div>
    <div class="steps-area" id="stepsArea"></div>
    <div class="follow-area" id="followArea"></div>
  `;
  $('#pBack').onclick = () => { AudioFX.click(); if (R) { R = null; renderHome(); showScreen('home'); } else if (F) endFocusSession(true); else { renderHome(); showScreen('home'); } };
  renderPromptCard();
}
function renderPromptCard() {
  const pr = P.problem;
  const card = $('#promptCard');
  card.innerHTML = `
    <div style="display:flex;align-items:flex-start;gap:10px">
      <div class="prompt" style="flex:1">${pr.promptHTML}</div>
      <button class="iconbtn" id="btnSpeak" title="Read the problem aloud" style="flex:0 0 auto;margin-top:2px">🔊</button>
    </div>
    <div class="inputs" id="inputsBox"></div>
    <div class="p-actions">
      <button class="btn" id="btnCheck" style="background:${P.topic.color}">Check answer</button>
      <button class="btn ghost" id="btnHint">💡 Hint</button>
      <button class="btn ghost" id="btnSteps">🧭 Show me the steps</button>
    </div>
    <div id="fbBox"></div>
    <div id="hintBox" class="hintbox hidden"></div>
  `;
  renderInputs($('#inputsBox'), pr.inputs);
  $('#btnCheck').onclick = checkAnswer;
  $('#btnSpeak').onclick = () => { speak(pr.promptHTML); };
  $('#btnHint').onclick = showHint;
  $('#btnSteps').onclick = () => { AudioFX.click(); P.firstTry = false; renderSolution(); };
  card.querySelectorAll('input').forEach(i => i.addEventListener('keydown', e => { if (e.key === 'Enter') checkAnswer(); }));
}
function renderInputs(box, inputs) {
  box.innerHTML = '';
  inputs.forEach(inp => {
    if (inp.type === 'number') {
      box.appendChild(h(`<div class="field"><label>${inp.label}</label><input class="numin" type="text" inputmode="decimal" data-key="${inp.key}" autocomplete="off"></div>`));
    } else if (inp.type === 'fraction') {
      box.appendChild(h(`<div class="field"><label>${inp.label}</label>
        <div class="frac-input"><input class="numin" type="text" inputmode="numeric" data-key="${inp.key}:n" autocomplete="off"><div class="fbar"></div><input class="numin" type="text" inputmode="numeric" data-key="${inp.key}:d" autocomplete="off"></div></div>`));
    } else if (inp.type === 'choice') {
      const f = h(`<div class="field" style="width:100%"><label>${inp.label}</label><div class="opts">${inp.options.map((o, i) => `<button class="opt" data-i="${i}">${o}</button>`).join('')}</div></div>`);
      box.appendChild(f);
      f.querySelectorAll('.opt').forEach(b => {
        b.onclick = () => {
          AudioFX.click();
          f.querySelectorAll('.opt').forEach(x => x.classList.remove('sel'));
          b.classList.add('sel');
          P.choiceSel = Number(b.dataset.i);
        };
      });
    }
  });
}
function readValues(box, inputs) {
  const vals = {};
  for (const inp of inputs) {
    if (inp.type === 'number') {
      const el = box.querySelector(`[data-key="${inp.key}"]`);
      const raw = el.value.trim().replace(/,/g, '');
      if (raw === '') return null;
      const v = Number(raw);
      if (isNaN(v)) return null;
      vals[inp.key] = v;
    } else if (inp.type === 'fraction') {
      const n = box.querySelector(`[data-key="${inp.key}:n"]`).value.trim();
      const d = box.querySelector(`[data-key="${inp.key}:d"]`).value.trim();
      if (n === '' || d === '') return null;
      const nn = Number(n), dd = Number(d);
      if (isNaN(nn) || isNaN(dd) || dd === 0) return null;
      vals[inp.key] = { n: nn, d: dd };
    } else if (inp.type === 'choice') {
      if (P.choiceSel == null) return null;
      vals[inp.key] = P.choiceSel;
    }
  }
  return vals;
}
function valuesMatch(inputs, vals, answer) {
  for (const inp of inputs) {
    const v = vals[inp.key], a = answer[inp.key];
    if (inp.type === 'number') { if (Math.abs(v - a) > (inp.tol || 0.0001)) return false; }
    else if (inp.type === 'fraction') { if (!sameFrac(v, a)) return false; }
    else if (inp.type === 'choice') { if (v !== a) return false; }
  }
  return true;
}
function checkAnswer() {
  const vals = readValues($('#inputsBox'), P.problem.inputs);
  if (vals == null) { showFb('no', 'Please fill in all the boxes first. 🙂'); return; }
  if (valuesMatch(P.problem.inputs, vals, P.problem.answer)) onCorrect();
  else onWrong(vals);
}
function showFb(cls, html) { $('#fbBox').innerHTML = `<div class="fb ${cls}">${html}</div>`; }

const PRAISE = ['Awesome! 🎉', 'You got it! ⭐', 'Perfect! 💯', 'Nice work! 🚀', 'Brilliant! 🧠', "Yes! That's it! ✅"];
const ENCOURAGE = ["Not quite — no worries, let's figure it out together. 💪", "Almost! Let's walk through it step by step.", "Good try! Let's see the steps together."];

function onCorrect() {
  AudioFX.correct();
  const ts = topicState(P.topic.id);
  ts.correct++;
  let xp = 12;
  if (P.firstTry) {
    if (ts.correct >= 3 && P.level < 3) { P.level++; ts.correct = 0; }
  } else xp = 6;
  addXP(xp); P.sessionXp += xp;
  logResult(P.topic.id, P.firstTry);
  $('#btnCheck').disabled = true;
  $('#btnHint').disabled = true;
  if (R) {
    R.correct++;
    if (P.reviewSnap) dropSnap(P.reviewSnap);
    showFb('ok', `<b>${pick(PRAISE)}</b> +${xp} XP — that memory is locked in! 🔒`);
    $('#fbBox').insertAdjacentHTML('beforeend', `
      <div style="margin-top:12px">
        <button class="btn" id="rNext">${R.qi + 1 < R.queue.length ? 'Next review ➜' : 'Finish review ✓'}</button>
      </div>`);
    $('#rNext').onclick = () => { AudioFX.click(); nextReview(); };
    return;
  }
  if (F) {
    F.done++; $('#fDone').textContent = F.done;
    showFb('ok', `<b>${pick(PRAISE)}</b> +${xp} XP — next problem coming up…`);
    setTimeout(() => { if (F) nextFocusTopic(); }, 1500);
  } else {
    showFb('ok', `<b>${pick(PRAISE)}</b> +${xp} XP${P.firstTry ? '' : ' — coming back after the steps still counts!'}`);
    $('#fbBox').insertAdjacentHTML('beforeend', `
      <div style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap">
        <button class="btn" id="nNext">Next problem ➜</button>
        ${P.level < 3 ? `<button class="btn amber" id="nHarder">Try level ${P.level + 1} ⬆</button>` : ''}
        <button class="btn ghost" id="nHome">Finish</button>
      </div>`);
    $('#nNext').onclick = () => { AudioFX.click(); newProblem(); };
    const nh = $('#nHarder'); if (nh) nh.onclick = () => { AudioFX.click(); P.level++; newProblem(); };
    $('#nHome').onclick = () => { AudioFX.click(); renderHome(); showScreen('home'); };
  }
}
function onWrong(vals) {
  AudioFX.wrong();
  const ts = topicState(P.topic.id);
  if (P.firstTry) { P.firstTry = false; ts.wrong++; logResult(P.topic.id, false); if (!R) captureMiss(); }
  const diag = vals ? diagnoseWrong(P.topic.id, P.problem, vals) : null;
  showFb('no', `<b>${pick(ENCOURAGE)}</b> Let's break it down step by step below.${diag ? `<div class="hintbox" style="margin-top:8px">💡 <b>Tip:</b> ${diag}</div>` : ''}`);
  $('#btnCheck').disabled = true;
  $('#btnHint').disabled = true;
  if (R) {
    R.wrong++;
    const snap = P.reviewSnap;
    if (snap) { snap.reps = (snap.reps || 0) + 1; snap.dueAt = Date.now() + 20 * 60 * 1000; save(); }
    renderSolution();
    return;
  }
  renderSolution();
}
/* ---------- misconception-aware hints ---------- */
const stripT = s => String(s).replace(/<[^>]+>/g, '');
const normT = s => stripT(s).replace(/&nbsp;/g, ' ').replace(/\u2212/g, '-').replace(/\u00d7/g, '*').replace(/\u00f7/g, '/').replace(/,/g, '');
const gcdT = (a, b) => b ? gcdT(b, a % b) : Math.abs(a);
function evalLTR(expr) {
  let s = expr, guard = 0;
  while (s.includes('(') && guard++ < 10) s = s.replace(/\(([^()]+)\)/g, x => { try { return String(eval(x.slice(1, -1))); } catch (e) { return x; } });
  const toks = s.match(/\d+\.?\d*|[+\-*/]/g) || [];
  if (!toks.length) return NaN;
  let acc = Number(toks[0]);
  for (let i = 1; i + 1 < toks.length; i += 2) {
    const op = toks[i], b = Number(toks[i + 1]);
    acc = op === '+' ? acc + b : op === '-' ? acc - b : op === '*' ? acc * b : acc / b;
  }
  return acc;
}
const DIAGNOSE = {
  rounding(pr, v) {
    const m = normT(pr.promptHTML).match(/Round (\d+) to the nearest (\d+)/);
    if (!m || v.v == null) return null;
    const n = +m[1], p = +m[2], ans = pr.answer.v;
    if (v.v % p !== 0) return `Your answer isn't a multiple of ${p} — rounding to the nearest ${p} always lands ON a multiple of ${p}.`;
    if (v.v !== ans) {
      const rem = Math.abs(n % p), up = rem * 2 >= p;
      return `So close! Look at the digit just RIGHT of the ${p} place in ${n}: it is ${rem} — ${up ? '5 or more means round UP' : '4 or less means round DOWN'}. ${n} rounds to ${ans}.`;
    }
    return null;
  },
  multiplication(pr, v) {
    const m = normT(pr.promptHTML).match(/Multiply: (\d+) \* (\d+)/);
    if (!m || v.v == null) return null;
    const a = +m[1], b = +m[2], exp = a * b;
    if (v.v === a + b) return `That's ${a} + ${b} — check the operation sign, it's multiplication!`;
    if (v.v === exp + a || v.v === exp + b) return `One extra group slipped in — count the groups carefully: ${a} × ${b}.`;
    return `Break it into partial products: multiply each part separately, shift each row by place value, then add them up.`;
  },
  division(pr, v) {
    const m = normT(pr.promptHTML).match(/Divide: (\d+) \/ (\d+)/);
    if (!m) return null;
    const n = +m[1], d = +m[2];
    if (v.v != null) {
      if ((v.v + 1) * d <= n && v.v * d !== n) return `Almost — ${d} × ${v.v + 1} still fits into ${n}. Then check: divisor × quotient + remainder = dividend.`;
      return `Check it: does ${d} × ${v.v} plus the remainder give back ${n}?`;
    }
    if (v.q != null && v.r != null) {
      if (v.r >= d) return `Your remainder (${v.r}) is bigger than the divisor (${d}) — you can divide at least once more!`;
      if (d * v.q + v.r !== n) return `Check: ${d} × ${v.q} + ${v.r} should equal ${n}. Recount how many times ${d} fits.`;
    }
    return null;
  },
  'fraction-equivalent'(pr, v) {
    const txt = normT(pr.promptHTML);
    if (v.v != null) {
      const m = txt.match(/(\d+)\/(\d+) = \?\/(\d+)/);
      if (m) return `The bottom was scaled (${m[2]} → ${m[3]}), so the top must scale the same way: ${m[1]} × (${m[3]} ÷ ${m[2]}).`;
    }
    if (v.c != null) return `Put both fractions over a COMMON denominator first (same-size parts), then compare the numerators.`;
    if (v.f != null) {
      const m = txt.match(/Write (\d+)\/(\d+) in simplest form/);
      if (m) {
        const on = +m[1], od = +m[2];
        if (v.f.n * od === on * v.f.d && gcdT(v.f.n, v.f.d) > 1)
          return `That's equivalent — but not in SIMPLEST form. Divide the top and bottom by their greatest common factor (${gcdT(v.f.n, v.f.d)}).`;
        return `Find the GCF of ${on} and ${od}, then divide BOTH the top and bottom by it.`;
      }
    }
    return null;
  },
  'fraction-ops'(pr, v) {
    if (!v.f) return null;
    const txt = normT(pr.promptHTML);
    const m = txt.match(/(\d+)\/(\d+) ([+-]) (\d+)\/(\d+)/);
    if (m) {
      const a = +m[1], b = +m[2], c = +m[4], d = +m[5];
      if (v.f.d === b + d && v.f.n === (m[3] === '+' ? a + c : a - c))
        return `You added the DENOMINATORS too — the parts must be the same size first! Find a common denominator, then add or subtract only the numerators.`;
      return `Convert each fraction to the common denominator, then ${m[3] === '+' ? 'add' : 'subtract'} ONLY the numerators — the denominator stays the same.`;
    }
    const pm = txt.match(/cut into (\d+) equal slices\. She eats (\d+) slices/);
    if (pm) {
      if (v.f.n === +pm[2]) return `That's the amount EATEN — the question asks what's LEFT. Subtract: ${pm[1]} − ${pm[2]}.`;
      return `The total slices are the denominator; count what's LEFT for the numerator.`;
    }
    return null;
  },
  'fraction-multiply'(pr, v) {
    if (!v.f) return null;
    const txt = normT(pr.promptHTML);
    const m = txt.match(/(\d+)\/(\d+) \* (\d+)/);
    if (!m) return null;
    const a = +m[1], b = +m[2], c = +m[3];
    if (v.f.n === a + c && v.f.d === b + 1)
      return `You ADDED across — multiplying fractions means multiply straight across: tops × tops, bottoms × bottoms.`;
    return `Write the whole number as a fraction (over 1), then multiply the numerators together and the denominators together. Simplify if you can.`;
  },
  decimals(pr, v) {
    if (v.v == null) return null;
    const txt = normT(pr.promptHTML);
    const m = txt.match(/([\d.]+) ([+-]) ([\d.]+)/);
    if (m) {
      const a = +m[1], b = +m[3], exp = m[2] === '+' ? a + b : a - b;
      if (Math.abs(v.v - exp * 10) < 1e-9 || Math.abs(v.v - exp / 10) < 1e-9)
        return `Decimal point alert! Line up the decimal points vertically — the digits after the point must stay aligned.`;
      if (m[2] === '-' && v.v < 0) return `Watch the order: here we subtract the smaller number from the larger one.`;
      return `Line up the decimal points, add or subtract column by column, then bring the decimal point straight down.`;
    }
    const mm = txt.match(/([\d.]+) \* (\d+)/);
    if (mm) return `Count the total decimal places in both factors — the answer must have exactly that many decimal places.`;
    return null;
  },
  'order-ops'(pr, v) {
    if (v.v == null) return null;
    const m = normT(pr.promptHTML).match(/Evaluate: (.+)$/);
    if (!m) return null;
    const expr = m[1];
    let correct;
    try { correct = eval(expr); } catch (e) { correct = NaN; }
    const ltr = evalLTR(expr);
    if (!isNaN(correct) && Math.abs(v.v - ltr) < 1e-9 && Math.abs(v.v - correct) > 1e-9)
      return `That's the left-to-right answer — but PEMDAS says do × and ÷ BEFORE + and −. Redo it with the correct order.`;
    return `Order of operations: parentheses first, then × and ÷ (left to right), then + and − (left to right).`;
  },
  ratios(pr, v) {
    if (v.v == null && v.c == null) return null;
    const txt = normT(pr.promptHTML);
    const nt = txt.match(/A notebook costs \$(\d+(?:\.\d+)?). What do (\d+) notebooks cost/);
    if (nt && v.v != null) {
      if (v.v === +nt[1] + +nt[2]) return `That's a sum — the total cost is price × number: multiply ${nt[1]} × ${nt[2]}.`;
      return `Each notebook costs the same, so multiply the price by the number of notebooks.`;
    }
    const st = txt.match(/Store A sells (\d+) granola bars for \$(\d+(?:\.\d+)?). Store B sells (\d+) for \$(\d+(?:\.\d+)?)/);
    if (st && v.c != null)
      return `Compute the price per ONE bar at EACH store (divide total by count), then pick the SMALLER unit rate.`;
    return null;
  },
  percent(pr, v) {
    if (v.v == null) return null;
    const txt = normT(pr.promptHTML);
    const m = txt.match(/What is ([\d.]+)% of ([\d.]+)/);
    if (m) {
      const p = +m[1], n = +m[2];
      if (Math.abs(v.v - p * n) < 1e-9) return `You forgot "per 100"! Percent means divide by 100 first (move the decimal two places left), THEN multiply: ${p / 100} × ${n}.`;
      return `Turn ${p}% into a decimal (${p / 100}), then multiply by ${n}.`;
    }
    const rv = txt.match(/([\d.]+) is ([\d.]+)% of what number/);
    if (rv) return `Set up an equation: (${+rv[2]} ÷ 100) × ? = ${rv[1]}. To undo the multiplication, DIVIDE both sides.`;
    return null;
  },
  equations(pr, v) {
    if (v.v == null) return null;
    const m = normT(pr.promptHTML).match(/Solve for x:\s*(.+)/);
    if (!m) return null;
    const eq = m[1];
    let m2;
    if (v.v < 0) return `Sign check — when you undo a +, use −, and remember to do the SAME thing to BOTH sides.`;
    if ((m2 = eq.match(/(\d+)x \+ (\d+) = (\d+)/))) {
      if (v.v === (+m2[3] + +m2[2]) / +m2[1]) return `You ADDED ${m2[2]} instead of subtracting it — undo step by step: subtract ${m2[2]} from both sides first, then divide by ${m2[1]}.`;
      return `Undo step by step: first get the x-term alone (do the opposite of +${m2[2]} to both sides), then divide both sides by ${m2[1]}.`;
    }
    if ((m2 = eq.match(/\bx \+ (\d+) = (\d+)/))) return `Undo the +${m2[1]}: subtract ${m2[1]} from BOTH sides.`;
    if ((m2 = eq.match(/\bx - (\d+) = (\d+)/))) return `Undo the −${m2[1]}: add ${m2[1]} to BOTH sides.`;
    if ((m2 = eq.match(/(\d+)x = (\d+)/))) return `x is being multiplied by ${m2[1]} — undo it by DIVIDING both sides by ${m2[1]}.`;
    return `Whatever you do to one side, do the SAME to the other side — that keeps the equation balanced.`;
  },
  integers(pr, v) {
    if (v.v == null) return null;
    const txt = normT(pr.promptHTML);
    const m = txt.match(/\((-?\d+)\) \+ \((-?\d+)\)/);
    if (m) {
      const a = +m[1], b = +m[2];
      if (a < 0 && b < 0 && v.v > 0) return `Both numbers are negative — the sum must be MORE negative. Think: owing $${Math.abs(a)} plus owing $${Math.abs(b)}.`;
      return `Think of negatives as money you owe, then combine carefully using the sign rules.`;
    }
    const m2 = txt.match(/^(\d+) ([+-]) \((-?\d+)\)/);
    if (m2) {
      const a = +m2[1], b = +m2[3];
      if (m2[2] === '-' && b < 0 && v.v === a + b) return `Subtracting a NEGATIVE is the same as ADDING — two wrongs make a right! ${a} − (${b}) = ${a} + ${Math.abs(b)}.`;
      if (m2[2] === '+' && b < 0 && v.v === a - b) return `Adding a negative moves you LEFT on the number line: ${a} + (${b}) = ${a} − ${Math.abs(b)}.`;
      return `Use a number line: start at ${a}, then move in the direction the signs tell you.`;
    }
    const m3 = txt.match(/temperature was (-?\d+)°F.*?dropped (\d+)°.*?rose (\d+)°/);
    if (m3) return `Track the changes one at a time: start at ${m3[1]}, move DOWN ${m3[2]}, then UP ${m3[3]} — one step at a time.`;
    return null;
  },
  'triangle-area'(pr, v) {
    if (v.v == null) return null;
    const txt = normT(pr.promptHTML);
    const m = txt.match(/base (\d+(?:\.\d+)?) cm and height (\d+(?:\.\d+)?) cm/);
    if (m) {
      if (Math.abs(v.v - +m[1] * +m[2]) < 1e-9) return `That's the RECTANGLE's area! A triangle is exactly HALF of it — don't forget to divide by 2.`;
      return `Area of a triangle = base × height ÷ 2. Multiply first, then divide by 2.`;
    }
    const rm = txt.match(/area ([\d.]+) square cm and height (\d+(?:\.\d+)?) cm/);
    if (rm) {
      if (Math.abs(v.v - +rm[1] / +rm[2]) < 1e-9) return `You divided but forgot to UNDO first: base = area × 2 ÷ height.`;
      return `To find the base, undo the formula: multiply the area by 2 first, then divide by the height.`;
    }
    return null;
  }
};
function diagnoseWrong(topicId, pr, vals) {
  try { const f = DIAGNOSE[topicId]; return f ? f(pr, vals) : null; } catch (e) { return null; }
}
function showHint() {
  AudioFX.click();
  const box = $('#hintBox');
  let diag = null;
  const vals = readValues($('#inputsBox'), P.problem.inputs);
  if (vals) diag = diagnoseWrong(P.topic.id, P.problem, vals);
  box.classList.remove('hidden');
  if (diag) {
    box.innerHTML = `<b>💡 Hint:</b> ${diag}`;
  } else {
    const st = P.problem.steps[0];
    box.innerHTML = `<b>💡 Hint:</b> ${st.html}${st.viz ? `<div class="stepviz">${st.viz}</div>` : ''}`;
  }
  $('#btnHint').disabled = true;
}
function stepEl(st, i) {
  return h(`<div class="step">
    <div class="step-n">${i + 1}</div>
    <div class="step-body"><b class="st">${st.title}</b><div>${st.html}</div>${st.viz ? `<div class="stepviz">${st.viz}</div>` : ''}${st.html2 ? `<div class="stepviz">${st.html2}</div>` : ''}</div>
  </div>`);
}
function renderSolution() {
  const area = $('#stepsArea');
  area.innerHTML = '';
  let idx = 0, btnHolder = null;
  const next = () => {
    if (btnHolder) btnHolder.remove();
    area.appendChild(stepEl(P.problem.steps[idx], idx));
    idx++;
    if (idx < P.problem.steps.length) {
      btnHolder = h(`<div style="text-align:right"><button class="btn violet">Next step ➜</button></div>`);
      btnHolder.querySelector('button').onclick = () => { AudioFX.click(); next(); };
      area.appendChild(btnHolder);
    } else {
      area.appendChild(h(`<div class="hintbox">💡 <b>Key idea:</b> ${P.problem.explain}</div>`));
      const b = h(R
        ? `<div style="text-align:right;margin-top:10px"><button class="btn" style="background:var(--amber)">Save for later & continue ➜</button></div>`
        : `<div style="text-align:right;margin-top:10px"><button class="btn" style="background:var(--violet)">I get it — try a similar problem ➜</button></div>`);
      b.querySelector('button').onclick = () => { AudioFX.click(); if (R) nextReview(); else renderTransfer(); };
      area.appendChild(b);
    }
  };
  next();
}
function fmtAnswerVal(inp, av) {
  if (inp.type === 'fraction') return `${av.n}/${av.d}`;
  if (inp.type === 'choice') return inp.options[av];
  return String(av);
}
function renderTransfer() {
  P.choiceSel = null;
  P.transfer = P.topic.gen(P.level);
  const area = $('#followArea');
  area.innerHTML = `
    <div class="fu-badge" id="tBadge">🧠 Understanding check 1 of 2 — solve a similar problem</div>
    <div class="card">
      <div class="prompt">${P.transfer.promptHTML}</div>
      <div class="inputs" id="tInputs"></div>
      <div class="p-actions">
        <button class="btn" id="tCheck" style="background:var(--violet)">Check</button>
        <button class="btn ghost" id="tSkip">Skip</button>
      </div>
      <div id="tFb"></div>
    </div>`;
  renderInputs($('#tInputs'), P.transfer.inputs);
  $('#tInputs').querySelectorAll('input').forEach(i => i.addEventListener('keydown', e => { if (e.key === 'Enter') $('#tCheck').click(); }));
  $('#tSkip').onclick = () => { AudioFX.click(); renderConcept(); };
  $('#tCheck').onclick = () => {
    const vals = readValues($('#tInputs'), P.transfer.inputs);
    if (vals == null) { $('#tFb').innerHTML = '<div class="fb no">Fill in the boxes first 🙂</div>'; return; }
    const ts = topicState(P.topic.id);
    if (valuesMatch(P.transfer.inputs, vals, P.transfer.answer)) {
      AudioFX.correct();
      ts.fuCorrect++; addXP(6); P.sessionXp += 6;
      $('#tFb').innerHTML = '<div class="fb ok"><b>Yes! You really understand it. +6 XP</b></div>';
      $('#tCheck').disabled = true; $('#tSkip').disabled = true;
      $('#tBadge').textContent = '✓ Check 1 passed';
      setTimeout(renderConcept, 1100);
    } else {
      AudioFX.wrong();
      P.transferTries++; ts.fuWrong++;
      if (P.transferTries >= 2) {
        const txt = P.transfer.inputs.map(inp => fmtAnswerVal(inp, P.transfer.answer[inp.key])).join(',  ');
        $('#tFb').innerHTML = `<div class="fb no">The answer was <b>${txt}</b>. Here's the thinking:<div class="stepviz" style="margin-top:8px">${P.transfer.steps.map(s => `<b>${s.title}</b><div>${s.html}</div>`).join('<hr style="border:none;border-top:1px solid var(--line);margin:8px 0">')}</div></div>`;
        $('#tCheck').disabled = true;
        setTimeout(renderConcept, 2800);
      } else {
        $('#tFb').innerHTML = '<div class="fb no">Not quite — take one more shot! You\'ve got this.</div>';
      }
    }
  };
}
function renderConcept() {
  if (!P) return;
  P.choiceSel = null;
  const bank = P.topic.concepts;
  let idx = 0;
  if (bank.length > 1) {
    let guard = 0;
    do { idx = rint(0, bank.length - 1); } while (P.usedConcepts.includes(idx) && P.usedConcepts.length < bank.length && guard++ < 30);
  }
  P.usedConcepts.push(idx);
  const cq = bank[idx];
  P.concept = cq;
  const area = $('#followArea');
  area.innerHTML = `
    <div class="fu-badge">🧠 Understanding check 2 of 2 — think about WHY</div>
    <div class="card">
      <div class="prompt">${cq.q}</div>
      <div class="opts" id="cOpts">${cq.options.map((o, i) => `<button class="opt" data-i="${i}">${o}</button>`).join('')}</div>
      <div class="p-actions"><button class="btn" id="cCheck" style="background:var(--violet)">Check</button></div>
      <div id="cFb"></div>
    </div>`;
  area.querySelectorAll('#cOpts .opt').forEach(b => {
    b.onclick = () => {
      AudioFX.click();
      area.querySelectorAll('#cOpts .opt').forEach(x => x.classList.remove('sel'));
      b.classList.add('sel');
      P.choiceSel = Number(b.dataset.i);
    };
  });
  $('#cCheck').onclick = () => {
    if (P.choiceSel == null) { $('#cFb').innerHTML = '<div class="fb no">Pick an answer first 🙂</div>'; return; }
    const ts = topicState(P.topic.id);
    if (P.choiceSel === cq.a) {
      AudioFX.correct(); ts.fuCorrect++; addXP(4); P.sessionXp += 4;
      $('#cFb').innerHTML = `<div class="fb ok"><b>Correct! +4 XP</b><div style="margin-top:6px">${cq.why}</div></div>`;
    } else {
      AudioFX.wrong(); ts.fuWrong++;
      $('#cFb').innerHTML = `<div class="fb no"><b>Not quite.</b> ${cq.why}</div>`;
    }
    $('#cCheck').disabled = true;
    setTimeout(renderDone, 1700);
  };
}
function renderDone() {
  if (!P) return;
  const area = $('#followArea');
  const ts = topicState(P.topic.id);
  area.innerHTML = `
    <div class="card done-card">
      <div class="big">${ts.fuCorrect > 0 ? '🌟' : '💪'}</div>
      <h3>Round complete!</h3>
      <p>You earned <b>${P.sessionXp} XP</b> this round.${ts.fuCorrect > 0 ? ' And you aced the understanding checks — that means you REALLY get it.' : ' Keep practicing — the checks will come around again.'}</p>
      <div style="display:flex;gap:10px;justify-content:center;margin-top:14px;flex-wrap:wrap">
        <button class="btn" id="dNext">Next problem ➜</button>
        <button class="btn ghost" id="dHome">Done for now</button>
      </div>
    </div>`;
  $('#dNext').onclick = () => { AudioFX.click(); if (F) nextFocusTopic(); else newProblem(); };
  $('#dHome').onclick = () => { AudioFX.click(); if (F) endFocusSession(true); else { renderHome(); showScreen('home'); } };
  if (F) { F.done++; $('#fDone').textContent = F.done; }
}

/* ---------- focus sessions ---------- */
function openFocusModal() {
  const rec = recommendedTopic();
  openModal(`
    <h3>🎯 Focus session</h3>
    <p class="muted" style="font-size:14px;line-height:1.5">A distraction-free workout: calm screen, countdown timer, and a rotating mix of recommended topics. Pick a length and go!</p>
    <div class="mrow"><span>Session length</span>
      <select id="fLen">${[10, 15, 20, 25].map(m => `<option value="${m}" ${S.settings.focusMin === m ? 'selected' : ''}>${m} minutes</option>`).join('')}</select></div>
    <div class="mrow"><span>Topics</span><span class="muted" style="font-size:13px">Recommended mix (incl. ${rec.icon} ${rec.name})</span></div>
    <div class="mrow"><span>Soft focus sound</span><input type="checkbox" id="fNoise" ${S.settings.noise ? 'checked' : ''}></div>
    <div class="mactions">
      <button class="btn ghost" id="fCancel">Cancel</button>
      <button class="btn violet" id="fStart">Start ▶</button>
    </div>
  `);
  $('#fCancel').onclick = closeModal;
  $('#fStart').onclick = () => {
    const min = Number($('#fLen').value);
    const noise = $('#fNoise').checked;
    S.settings.focusMin = min; save();
    closeModal();
    startFocusSession(min, noise);
  };
}
function startFocusSession(min, noise) {
  const rec = recommendedTopic();
  const others = TOPICS.filter(t => t.id !== rec.id).sort(() => Math.random() - 0.5).slice(0, 2);
  const revTopics = [...new Set(dueReviews().map(r => r.topic))].filter(id => id !== rec.id && TOPICS.some(t => t.id === id));
  const queue = [rec.id].concat(revTopics).concat(others.map(t => t.id));
  F = { queue, qi: 0, endAt: Date.now() + min * 60000, total: min * 60000, done: 0, startXp: S.xp, timer: null };
  document.body.classList.add('focus');
  if (noise) setNoise(true);
  F.timer = setInterval(updateFocusTimer, 500);
  updateFocusTimer();
  startPractice(queue[0]);
}
function nextFocusTopic() {
  if (!F) { newProblem(); return; }
  F.qi = (F.qi + 1) % F.queue.length;
  const t = TOPICS.find(x => x.id === F.queue[F.qi]) || pick(TOPICS);
  P.topic = t;
  P.level = topicState(t.id).level;
  newProblem();
}
function updateFocusTimer() {
  if (!F) return;
  const left = Math.max(0, F.endAt - Date.now());
  const m = Math.floor(left / 60000), s = Math.floor((left % 60000) / 1000);
  $('#fTime').textContent = `${m}:${String(s).padStart(2, '0')}`;
  const circ = 2 * Math.PI * 19;
  $('#fRingCircle').setAttribute('stroke-dashoffset', (circ * (1 - left / F.total)).toFixed(1));
  if (left <= 0) endFocusSession(false);
}
function endFocusSession(early) {
  if (!F) return;
  clearInterval(F.timer);
  const done = F.done, xpEarned = S.xp - F.startXp;
  F = null;
  document.body.classList.remove('focus');
  setNoise(false);
  renderHome(); showScreen('home');
  openModal(`
    <h3>${early ? '🏁 Session ended' : '⏰ Focus session complete!'}</h3>
    <p style="font-size:15px;line-height:1.6">You solved <b>${done}</b> problem(s) and earned <b>${xpEarned} XP</b>. ${done >= 3 ? 'Fantastic focus! 🌟' : done >= 1 ? 'Great start — your brain is warmed up! 🧠' : 'Tomorrow will be even better. 💪'}</p>
    <div class="mactions"><button class="btn" id="fOk">Yay!</button></div>
  `);
  $('#fOk').onclick = closeModal;
}

/* ---------- modals: settings / report / help ---------- */
function openSettings() {
  openModal(`
    <h3>⚙️ Settings</h3>
    <div class="mrow"><span>Sound effects</span><input type="checkbox" id="sSound" ${S.settings.sound ? 'checked' : ''}></div>
    <div class="mrow"><span>Focus sound (soft noise)</span><input type="checkbox" id="sNoise" ${S.settings.noise ? 'checked' : ''}></div>
    <div class="mrow"><span>Default focus length</span>
      <select id="sFocus">${[10, 15, 20, 25].map(m => `<option value="${m}" ${S.settings.focusMin === m ? 'selected' : ''}>${m} min</option>`).join('')}</select></div>
    <div class="mrow"><span>Daily XP goal</span><input type="number" id="sGoal" value="${S.goals.xp}" min="10" max="500" step="10" style="width:90px"></div>
    <div class="mrow"><span class="muted" style="font-size:12px">Progress is stored only on this device.</span><button class="btn ghost small" id="sReset">Reset all progress</button></div>
    <div class="mactions"><button class="btn" id="sSave">Save</button></div>
  `);
  $('#sSave').onclick = () => {
    S.settings.sound = $('#sSound').checked;
    S.settings.focusMin = Number($('#sFocus').value);
    S.goals.xp = Math.max(10, Number($('#sGoal').value) || 60);
    const noise = $('#sNoise').checked;
    S.settings.noise = noise; save();
    setNoise(noise);
    renderHeader(); closeModal();
  };
  $('#sReset').onclick = () => {
    if (confirm('Erase all progress, XP and streak?')) {
      localStorage.removeItem(STORE);
      S = loadState(); ensureDay(); save();
      renderHeader(); renderHome(); closeModal();
    }
  };
}
function openReport() {
  const totalCorrect = S.log.filter(l => l.ok).length;
  const total = S.log.length;
  const acc = total ? Math.round(totalCorrect / total * 100) : 0;
  const rows = TOPICS.map(t => {
    const ts = topicState(t.id);
    const tot = ts.correct + ts.wrong;
    return `<tr><td>${t.icon} ${t.name}</td><td>${'★'.repeat(ts.level) || '—'}</td><td>${tot ? Math.round(ts.correct / tot * 100) + '%' : '—'}</td><td>${tot}</td></tr>`;
  }).join('');
  openModal(`
    <h3>📊 Progress report</h3>
    <p style="font-size:14px">Total XP: <b>${S.xp}</b> · Streak: <b>🔥 ${S.streak || 0}</b> · Recent accuracy: <b>${total ? acc + '% (' + totalCorrect + '/' + total + ')' : 'no practice yet'}</b>${dueReviews().length ? ` · 🔁 <b>${dueReviews().length}</b> awaiting review` : ''}</p>
    <table class="report-table"><tr><th>Topic</th><th>Level</th><th>Accuracy</th><th>Attempts</th></tr>${rows}</table>
    <p class="muted" style="font-size:12px;margin-top:10px">Levels go ★ → ★★ → ★★★: three correct answers in a row at one level unlocks the next.</p>
    <div class="mactions"><button class="btn" id="rOk">Close</button></div>
  `);
  $('#rOk').onclick = closeModal;
}
function openHelp() {
  openModal(`
    <h3>❔ For grown-ups</h3>
    <div style="font-size:14px;line-height:1.7">
      <p><b>MathSpark</b> is offline practice for US grades K–6 math. It is one self-contained file — everything runs locally and progress is saved in the browser (localStorage) on this device only.</p>
      <ul>
        <li><b>📖 Learn</b> pages explain each idea with pictures first (number lines, area models, fraction bars, balance scales).</li>
        <li><b>🎮 Practice</b> generates unlimited problems at 3 difficulty levels per topic. Wrong answers unlock step-by-step worked solutions with visuals — one step at a time.</li>
        <li><b>🧠 Understanding checks</b>: after the steps, she solves a <i>similar</i> problem and answers a "why" question. That is how we verify real understanding, not memorization.</li>
        <li><b>🔁 Smart review</b>: missed problems come back automatically (a banner appears on the home screen). Wrong answers also trigger a targeted tip that names the likely mistake — e.g. adding denominators instead of finding a common one, or forgetting to divide by 2 for triangle area.</li>
        <li><b>🎯 Focus sessions</b> hide distractions, add a countdown timer (10–25 min) and optional soft noise, rotating through recommended topics.</li>
        <li><b>📄 Daily practice</b>: a printable worksheet for any grade — new problems every day, with an answer key. Great for a morning routine.</li>
        <li><b>🔊 Read aloud</b>: every problem has a speaker button, useful for younger readers or focus support.</li>
        <li>Stars, XP and a daily goal keep motivation up; the 📊 report shows accuracy per topic.</li>
      </ul>
      <p class="muted">Tip: 10–15 minute focus sessions match typical attention spans for ages 9–12.</p>
    </div>
    <div class="mactions"><button class="btn" id="hOk">Got it</button></div>
  `);
  $('#hOk').onclick = closeModal;
}

/* ---------- init ---------- */
function init() {
  ensureDay(); save(); renderHeader(); renderHome();
  $('#brandBtn').onclick = () => { renderHome(); showScreen('home'); };
  $('#btnSettings').onclick = openSettings;
  $('#btnReport').onclick = openReport;
  $('#btnHelp').onclick = openHelp;
  $('#fEnd').onclick = () => endFocusSession(true);
  $('#modalBackdrop').addEventListener('click', e => { if (e.target.id === 'modalBackdrop') closeModal(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });
}
init();

/* test hook */
window.APP = {
  get state() { return S; },
  TOPICS, V,
  startPractice, practice: () => P, focus: () => F,
  renderHome, newProblem, renderLearn
};