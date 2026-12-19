'use strict';
/* ================= MathSpark account layer =================
   Parent accounts (email + password), RBAC (parent manages, student plays),
   kid profiles with optional PINs, and cloud progress sync.
   Degrades gracefully: no session => guest mode, network down => local mode.
   Loaded AFTER app.js — uses its globals (S via window.APP.state, save,
   renderHeader, renderHome, openModal, closeModal). */
(function () {
  const API = '/api';
  const SESS_KEY = 'mathsp…s_v1';
  const GRADE_NAMES = ['Kindergarten', '1st grade', '2nd grade', '3rd grade', '4th grade', '5th grade', '6th grade'];
  const PALETTE = ['#0e9e9e', '#f4745c', '#f5a623', '#7a68f0', '#31b06d', '#3aa0ff', '#e0559b'];

  let sess = loadSess();     // { token, user:{id,email,name,role}, studentToken?, studentProfile? }
  let active = null;         // { id, name, grade, color, mode:'parent'|'student' }
  let syncTimer = null;
  let offline = false;

  /* ---------------- session + API ---------------- */
  function loadSess() { try { const r = localStorage.getItem(SESS_KEY); return r ? JSON.parse(r) : null; } catch (e) { return null; } }
  function saveSess() { try { if (sess) localStorage.setItem(SESS_KEY, JSON.stringify(sess)); else localStorage.removeItem(SESS_KEY); } catch (e) {} }

  function activeToken() {
    if (!sess) return null;
    if (active && active.mode === 'student' && sess.studentToken) return sess.studentToken;
    return sess.token;
  }

  async function api(method, path, body, tokenOverride) {
    const opts = { method, headers: {} };
    if (body !== undefined && body !== null) {
      opts.headers['Content-Type'] = 'application/json';
      opts.body = JSON.stringify(body);
    }
    const t = (tokenOverride !== undefined) ? tokenOverride : activeToken();
    if (t) opts.headers['Authorization'] = 'Bearer ' + t;
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 15000);
    try {
      const r = await fetch(API + path, Object.assign({ signal: ctrl.signal }, opts));
      let d = {};
      try { d = await r.json(); } catch (e) {}
      if (!r.ok) { const err = new Error(d.error || ('HTTP ' + r.status)); err.status = r.status; throw err; }
      offline = false;
      return d;
    } finally { clearTimeout(timer); }
  }

  /* ---------------- helpers ---------------- */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
  function num(v, d) { return (typeof v === 'number' && isFinite(v)) ? v : d; }
  function colorFor(name) { let h = 0; const s = String(name || ''); for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return PALETTE[h % PALETTE.length]; }
  function gradeLabel(g) { return GRADE_NAMES[Math.max(0, Math.min(6, Number(g) || 0))]; }

  function toast(msg, ms) {
    let t = document.getElementById('msToast');
    if (!t) {
      t = document.createElement('div');
      t.id = 'msToast';
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.className = 'show';
    clearTimeout(t._timer);
    t._timer = setTimeout(() => { t.className = ''; }, ms || 2600);
  }

  /* ---------------- state <-> app ---------------- */
  function applyState(data) {
    const S = window.APP && window.APP.state;
    if (!S) return;
    const d = (data && typeof data === 'object') ? data : {};
    const merged = {
      xp: num(d.xp, 0),
      todayXp: num(d.todayXp, 0),
      todayDate: typeof d.todayDate === 'string' ? d.todayDate : '',
      streak: num(d.streak, 0),
      lastDay: typeof d.lastDay === 'string' ? d.lastDay : '',
      goals: Object.assign({ xp: 60 }, (d.goals && typeof d.goals === 'object') ? d.goals : {}),
      settings: Object.assign({ sound: true, noise: false, focusMin: 15 }, (d.settings && typeof d.settings === 'object') ? d.settings : {}),
      topics: (d.topics && typeof d.topics === 'object') ? d.topics : {},
      log: Array.isArray(d.log) ? d.log.slice(-60) : [],
      review: Array.isArray(d.review) ? d.review.slice(-30) : []
    };
    for (const k of Object.keys(S)) delete S[k];
    Object.assign(S, merged);
    try { if (window.renderHeader) renderHeader(); } catch (e) {}
    try { if (window.renderHome) renderHome(); } catch (e) {}
  }

  function snapshot(S) {
    return {
      xp: num(S.xp, 0), todayXp: num(S.todayXp, 0), todayDate: S.todayDate || '',
      streak: num(S.streak, 0), lastDay: S.lastDay || '',
      goals: S.goals || { xp: 60 }, settings: S.settings || {},
      topics: S.topics || {},
      log: (S.log || []).slice(-60),
      review: (S.review || []).slice(-30)
    };
  }

  async function pushState() {
    if (!active) return;
    const S = window.APP && window.APP.state;
    if (!S) return;
    try {
      await api('PUT', '/progress?profileId=' + encodeURIComponent(active.id), { data: snapshot(S) });
      refreshChip();
    } catch (e) {
      if (e.status === 401) { handleAuthFailure(); return; }
      offline = true;
      refreshChip();
    }
  }

  function queueSync() {
    if (!active) return;
    clearTimeout(syncTimer);
    syncTimer = setTimeout(() => { syncTimer = null; pushState(); }, 2000);
  }

  function flushSync() {
    if (syncTimer) { clearTimeout(syncTimer); syncTimer = null; }
    if (active) pushState();
  }

  async function loadProgress() {
    try {
      const d = await api('GET', '/progress?profileId=' + encodeURIComponent(active.id));
      applyState(d.data);
      offline = false;
    } catch (e) {
      if (e.status === 401) { handleAuthFailure(); return; }
      offline = true;
      toast('Could not reach the server — using progress saved on this device.');
    }
    refreshChip();
  }

  function handleAuthFailure() {
    if (active && active.mode === 'student') {
      exitKidMode(false);
      toast('Kid session expired — sign in again.');
      return;
    }
    sess = null; active = null; saveSess();
    showView('login');
    refreshChip();
  }

  /* ---------------- profile activation ---------------- */
  async function openProfile(p, mode) {
    flushSync();
    active = {
      id: p.id, name: p.name, grade: p.grade,
      color: p.color || colorFor(p.name), mode
    };
    hideOverlay();
    refreshChip();
    await loadProgress();
  }

  function exitKidMode(clearToken) {
    if (clearToken !== false && sess) { sess.studentToken = null; sess.studentProfile = null; saveSess(); }
    flushSync();
    active = null;
    if (sess) { showView('home'); loadProfiles(); }
    else showView('login');
    refreshChip();
  }

  function signOut() {
    flushSync();
    sess = null; active = null; saveSess();
    showView('login');
    refreshChip();
    toast('Signed out.');
  }

  /* ---------------- overlay UI ---------------- */
  let overlayEl = null, bodyEl = null;

  function injectOverlay() {
    overlayEl = document.createElement('div');
    overlayEl.id = 'msAuth';
    overlayEl.innerHTML = '<div class="ms-auth-card"><div class="ms-auth-brand">✨ Math<b>Spark</b></div><div id="msAuthBody"></div></div>';
    document.body.appendChild(overlayEl);
    bodyEl = overlayEl.querySelector('#msAuthBody');
  }
  function showOverlay() { if (overlayEl) overlayEl.style.display = 'flex'; }
  function hideOverlay() { if (overlayEl) overlayEl.style.display = 'none'; }

  function showView(name, arg) {
    showOverlay();
    if (name === 'login') renderLogin(arg);
    else if (name === 'home') { renderHomeView(); loadProfiles(); }
    else if (name === 'editProfile') renderEditProfile(arg);
    else if (name === 'addProfile') renderEditProfile(null);
    else if (name === 'pin') renderPinView(arg);
  }

  /* ----- login / signup ----- */
  let loginMode = 'signin';
  function renderLogin(errMsg) {
    bodyEl.innerHTML = `
      <div class="ms-auth-sub">Practice math that sticks — grades K–6.</div>
      <div class="ms-tabs">
        <button class="ms-tab ${loginMode === 'signin' ? 'active' : ''}" id="msTabIn">Sign in</button>
        <button class="ms-tab ${loginMode === 'signup' ? 'active' : ''}" id="msTabUp">Create account</button>
      </div>
      ${loginMode === 'signup' ? '<div class="ms-field"><label>Grown-up name</label><input id="msName" maxlength="40" autocomplete="name"></div>' : ''}
      <div class="ms-field"><label>Email</label><input id="msEmail" type="email" autocomplete="email" placeholder="you@example.com"></div>
      <div class="ms-field"><label>Password</label><input id="msPass" type="password" autocomplete="${loginMode === 'signup' ? 'new-password' : 'current-password'}" placeholder="at least 8 characters"></div>
      <div class="ms-err ${errMsg ? '' : 'hidden'}" id="msErr">${esc(errMsg || '')}</div>
      <button class="btn" id="msGo" style="width:100%;margin-top:6px">${loginMode === 'signup' ? 'Create account' : 'Sign in'}</button>
      <div class="ms-or">or</div>
      <button class="btn ghost" id="msGuest" style="width:100%">Continue as guest (this device only)</button>
    `;
    bodyEl.querySelector('#msTabIn').onclick = () => { loginMode = 'signin'; renderLogin(); };
    bodyEl.querySelector('#msTabUp').onclick = () => { loginMode = 'signup'; renderLogin(); };
    bodyEl.querySelector('#msGuest').onclick = () => {
      hideOverlay(); refreshChip();
      toast('Guest mode — progress stays on this device only.');
    };
    const submit = async () => {
      const email = bodyEl.querySelector('#msEmail').value.trim();
      const password = bodyEl.querySelector('#msPass').value;
      const nameEl = bodyEl.querySelector('#msName');
      const name = nameEl ? nameEl.value.trim() : '';
      const btn = bodyEl.querySelector('#msGo');
      btn.disabled = true; btn.textContent = '…';
      try {
        const path = loginMode === 'signup' ? '/signup' : '/login';
        const body = loginMode === 'signup' ? { email, password, name } : { email, password };
        const d = await api('POST', path, body);
        sess = { token: d.token, user: d.user };
        saveSess();
        showView('home');
      } catch (e) {
        btn.disabled = false; btn.textContent = loginMode === 'signup' ? 'Create account' : 'Sign in';
        const errEl = bodyEl.querySelector('#msErr');
        if (errEl) { errEl.textContent = e.message; errEl.className = 'ms-err'; }
      }
    };
    bodyEl.querySelector('#msGo').onclick = submit;
    bodyEl.addEventListener('keydown', e => { if (e.key === 'Enter') submit(); });
  }

  /* ----- parent home: profile manager ----- */
  function renderHomeView() {
    const u = (sess && sess.user) || {};
    bodyEl.innerHTML = `
      <div class="ms-auth-sub">Family account · <b>${esc(u.email || '')}</b>
        <button class="btn ghost small" id="msSignOut" style="margin-left:8px">Sign out</button>
      </div>
      <div class="ms-section-title">Profiles</div>
      <div id="msProfiles"><div class="ms-loading">Loading profiles…</div></div>
      <button class="btn" id="msAddProfile" style="margin-top:12px">+ Add a profile</button>
      <div class="ms-hint">Kids can sign in on their own with a profile PIN — no password needed.</div>
    `;
    bodyEl.querySelector('#msSignOut').onclick = signOut;
    bodyEl.querySelector('#msAddProfile').onclick = () => showView('addProfile');
  }

  async function loadProfiles() {
    const wrap = bodyEl.querySelector('#msProfiles');
    if (!wrap) return;
    let list = [];
    try {
      const d = await api('GET', '/profiles');
      list = d.profiles || [];
    } catch (e) {
      if (e.status === 401) { handleAuthFailure(); return; }
      wrap.innerHTML = '<div class="ms-err">Could not load profiles' + (offline ? ' (offline)' : '') + '.</div>';
      return;
    }
    if (!list.length) {
      wrap.innerHTML = '<div class="ms-empty">No profiles yet — add one to start tracking a kid\'s progress. ☝️</div>';
      return;
    }
    wrap.innerHTML = list.map(p => `
      <div class="ms-profile" data-id="${p.id}">
        <div class="ms-avatar" style="background:${esc(p.color || colorFor(p.name))}">${esc((p.name || '?').charAt(0).toUpperCase())}</div>
        <div class="ms-pinfo">
          <div class="ms-pname">${esc(p.name)}</div>
          <div class="ms-pmeta">${gradeLabel(p.grade)} · ${p.has_pin ? '🔒 PIN set' : 'no PIN'}${p.has_progress ? ' · ☁️ progress saved' : ''}</div>
        </div>
        <div class="ms-pactions">
          <button class="btn small" data-act="play" title="Play as this profile (parent mode)">▶ Play</button>
          <button class="btn small violet" data-act="kid" title="Kid signs in with PIN">🔑 Kid mode</button>
          <button class="btn small ghost" data-act="edit" title="Edit profile">✏️</button>
          <button class="btn small ghost" data-act="del" title="Delete profile">🗑</button>
        </div>
      </div>`).join('');
    wrap.querySelectorAll('.ms-profile').forEach(card => {
      const id = card.getAttribute('data-id');
      const p = list.find(x => x.id === id);
      card.querySelector('[data-act="play"]').onclick = () => openProfile(p, 'parent');
      card.querySelector('[data-act="kid"]').onclick = () => startKidMode(p);
      card.querySelector('[data-act="edit"]').onclick = () => showView('editProfile', p);
      card.querySelector('[data-act="del"]').onclick = async () => {
        if (!confirm('Delete profile "' + p.name + '"? Its cloud progress is removed too.')) return;
        try {
          await api('DELETE', '/profiles', { id });
          if (active && active.id === id) { active = null; }
          toast('Profile deleted.');
          loadProfiles(); refreshChip();
        } catch (e) { toast(e.message); }
      };
    });
  }

  /* ----- add / edit profile ----- */
  function renderEditProfile(p) {
    const isEdit = !!p;
    const selColor = p ? (p.color || colorFor(p.name)) : PALETTE[0];
    bodyEl.innerHTML = `
      <div class="ms-auth-sub">${isEdit ? 'Edit profile' : 'New profile'}</div>
      <div class="ms-field"><label>Kid\'s name</label><input id="msPName" maxlength="40" value="${esc(p ? p.name : '')}"></div>
      <div class="ms-field"><label>Grade</label>
        <select id="msPGrade">${GRADE_NAMES.map((g, i) => `<option value="${i}" ${Number(p ? p.grade : -1) === i ? 'selected' : ''}>${g}</option>`).join('')}</select>
      </div>
      <div class="ms-field"><label>Color</label>
        <div class="ms-swatches">${PALETTE.map(c => `<button class="ms-swatch ${c === selColor ? 'sel' : ''}" data-c="${c}" style="background:${c}"></button>`).join('')}</div>
      </div>
      <div class="ms-field"><label style="display:flex;align-items:center;gap:8px"><input type="checkbox" id="msHasPin" ${p && p.has_pin ? 'checked' : ''} style="width:auto"> Require a 4–6 digit PIN for kid sign-in</label></div>
      <div class="ms-field hidden" id="msPinWrap"><label>PIN</label><input id="msPin" inputmode="numeric" maxlength="6" placeholder="digits only" value="${isEdit && p.has_pin ? '' : ''}"></div>
      <div class="ms-err hidden" id="msErr"></div>
      <div class="ms-rowbtns">
        <button class="btn ghost" id="msCancel">Cancel</button>
        <button class="btn" id="msSave">${isEdit ? 'Save changes' : 'Create profile'}</button>
      </div>
    `;
    let color = selColor;
    bodyEl.querySelectorAll('.ms-swatch').forEach(b => {
      b.onclick = () => { color = b.getAttribute('data-c'); bodyEl.querySelectorAll('.ms-swatch').forEach(x => x.className = 'ms-swatch' + (x === b ? ' sel' : '')); };
    });
    const pinBox = bodyEl.querySelector('#msHasPin');
    const pinWrap = bodyEl.querySelector('#msPinWrap');
    const syncPin = () => pinWrap.className = 'ms-field' + (pinBox.checked ? '' : ' hidden');
    pinBox.onchange = syncPin; syncPin();

    bodyEl.querySelector('#msCancel').onclick = () => showView('home');
    bodyEl.querySelector('#msSave').onclick = async () => {
      const name = bodyEl.querySelector('#msPName').value.trim();
      const grade = Number(bodyEl.querySelector('#msPGrade').value);
      let pin = bodyEl.querySelector('#msPin').value.trim();
      const errEl = bodyEl.querySelector('#msErr');
      const showErr = m => { errEl.textContent = m; errEl.className = 'ms-err'; };
      if (!name) return showErr('Please enter a name.');
      const body = { name, grade, color };
      if (pinBox.checked) {
        if (!isEdit || pin) {
          if (!/^\d{4,6}$/.test(pin)) return showErr('PIN must be 4–6 digits.');
          body.pin = pin;
        }
      } else if (isEdit && p.has_pin) {
        body.pin = ''; // clear PIN
      }
      try {
        if (isEdit) await api('PUT', '/profiles', Object.assign({ id: p.id }, body));
        else await api('POST', '/profiles', body);
        toast(isEdit ? 'Profile updated.' : 'Profile created — add a kid to play!');
        showView('home');
      } catch (e) { showErr(e.message); }
    };
  }

  /* ----- kid mode: PIN sign-in ----- */
  async function startKidMode(p) {
    if (!p.has_pin) {
      try {
        const d = await api('POST', '/pin', { profileId: p.id });
        enterStudent(d);
      } catch (e) { toast(e.message); }
      return;
    }
    showView('pin', p);
  }

  function renderPinView(p) {
    bodyEl.innerHTML = `
      <div class="ms-auth-sub">Hi <b>${esc(p.name)}</b>! Enter your PIN to play.</div>
      <div class="ms-field"><label>PIN</label><input id="msPinIn" inputmode="numeric" maxlength="6" autofocus></div>
      <div class="ms-err hidden" id="msErr"></div>
      <div class="ms-rowbtns">
        <button class="btn ghost" id="msBack">Back</button>
        <button class="btn" id="msGoPin">Let me play ▶</button>
      </div>
    `;
    bodyEl.querySelector('#msBack').onclick = () => showView('home');
    const go = async () => {
      const pin = bodyEl.querySelector('#msPinIn').value.trim();
      try {
        const d = await api('POST', '/pin', { profileId: p.id, pin });
        enterStudent(d);
      } catch (e) {
        const errEl = bodyEl.querySelector('#msErr');
        errEl.textContent = e.message; errEl.className = 'ms-err';
      }
    };
    bodyEl.querySelector('#msGoPin').onclick = go;
    bodyEl.querySelector('#msPinIn').addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
    setTimeout(() => { const i = bodyEl.querySelector('#msPinIn'); if (i) i.focus(); }, 50);
  }

  function enterStudent(d) {
    if (!sess) return;
    sess.studentToken = d.token;
    sess.studentProfile = { id: d.profile.id, name: d.profile.name, grade: d.profile.grade, color: d.profile.color };
    saveSess();
    openProfile(d.profile, 'student');
    toast('Welcome, ' + d.profile.name + '! 🔒 kid mode');
  }

  /* ---------------- header chip + account menu ---------------- */
  function injectChip() {
    const chips = document.querySelector('#topbar .chips');
    if (!chips) return;
    const btn = document.createElement('button');
    btn.className = 'iconbtn';
    btn.id = 'msAccountBtn';
    btn.textContent = '👤';
    btn.onclick = openAccountMenu;
    chips.insertBefore(btn, chips.firstChild);
  }

  function refreshChip() {
    const btn = document.getElementById('msAccountBtn');
    if (!btn) return;
    if (!sess) { btn.textContent = '👤'; btn.title = 'Sign in to sync progress across devices'; return; }
    if (active) {
      btn.textContent = active.mode === 'student' ? '🧒' : '👤';
      btn.title = 'Playing as ' + active.name + (active.mode === 'student' ? ' (kid mode)' : ' (parent mode)') + (offline ? ' — offline, saving locally' : ' — cloud sync on');
    } else {
      btn.textContent = '👤';
      btn.title = 'Family account — manage profiles' + (offline ? ' (offline)' : '');
    }
  }

  function openAccountMenu() {
    const rows = [];
    if (!sess) {
      rows.push('<div class="mrow"><span>Not signed in — guest mode</span></div>');
    } else {
      rows.push('<div class="mrow"><span>Signed in as <b>' + esc(sess.user.email) + '</b></span></div>');
      if (active) {
        rows.push('<div class="mrow"><span>Playing as <b>' + esc(active.name) + '</b> (' + (active.mode === 'student' ? 'kid mode 🔒' : 'parent mode') + ')</span></div>');
        rows.push('<div class="mrow"><span>Sync</span><span>' + (offline ? '📴 offline — saving on this device' : '☁️ cloud sync on') + '</span></div>');
      }
    }
    openModal(`
      <h3>👤 Account</h3>
      ${rows.join('')}
      <div class="mactions" style="flex-direction:column;align-items:stretch;gap:8px">
        ${!sess ? '<button class="btn" id="msMenuIn">Sign in / create account</button>' : ''}
        ${sess && !active ? '<button class="btn" id="msMenuProfiles">Open profile manager</button>' : ''}
        ${sess && active && active.mode === 'student' ? '<button class="btn violet" id="msMenuExit">Exit kid mode</button>' : ''}
        ${sess && active && active.mode === 'parent' ? '<button class="btn ghost" id="msMenuBack">Back to profiles</button>' : ''}
        ${sess ? '<button class="btn ghost" id="msMenuOut">Sign out</button>' : ''}
        <button class="btn ghost" id="msMenuClose">Close</button>
      </div>
    `);
    const bind = (id, fn) => { const el = document.getElementById(id); if (el) el.onclick = fn; };
    bind('msMenuIn', () => { closeModal(); showView('login'); });
    bind('msMenuProfiles', () => { closeModal(); showView('home'); });
    bind('msMenuExit', () => { closeModal(); exitKidMode(false); });
    bind('msMenuBack', () => { closeModal(); flushSync(); active = null; showView('home'); refreshChip(); });
    bind('msMenuOut', () => { closeModal(); signOut(); });
    bind('msMenuClose', closeModal);
  }

  /* ---------------- boot ---------------- */
  async function boot() {
    injectStyle();
    injectOverlay();
    injectChip();
    refreshChip();

    if (!sess) { showView('login'); return; }
    try {
      await api('GET', '/me', null, sess.token);
      if (sess.studentToken && sess.studentProfile) {
        active = { id: sess.studentProfile.id, name: sess.studentProfile.name, grade: sess.studentProfile.grade, color: sess.studentProfile.color, mode: 'student' };
        hideOverlay();
        refreshChip();
        await loadProgress();
      } else {
        showView('home');
        refreshChip();
      }
    } catch (e) {
      if (e.status === 401) { sess = null; saveSess(); showView('login'); refreshChip(); }
      else { hideOverlay(); offline = true; refreshChip(); toast('Offline — continuing on this device.'); }
    }
  }

  /* ---------------- styles ---------------- */
  function injectStyle() {
    const st = document.createElement('style');
    st.textContent = `
#msAuth{position:fixed;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;padding:18px;
  background:radial-gradient(900px 500px at 85% -60px,#ffe8c2aa,transparent),radial-gradient(800px 460px at -80px 240px,#c6efeeaa,transparent),rgba(245,242,234,.96);
  backdrop-filter:blur(6px);overflow:auto}
.ms-auth-card{width:100%;max-width:430px;background:var(--card);border:1px solid var(--line);border-radius:20px;
  box-shadow:var(--shadow);padding:26px;margin:auto}
.ms-auth-brand{font-size:26px;font-weight:800;text-align:center;margin-bottom:4px}
.ms-auth-brand b{color:var(--teal)}
.ms-auth-sub{text-align:center;color:var(--muted);font-size:14px;margin-bottom:16px}
.ms-tabs{display:flex;gap:8px;margin-bottom:14px}
.ms-tab{flex:1;border:1.5px solid var(--line);background:var(--bg);border-radius:12px;padding:9px;font-size:14px;font-weight:800;cursor:pointer;color:var(--ink)}
.ms-tab.active{background:var(--teal);border-color:var(--teal);color:#fff}
.ms-field{margin-bottom:12px}
.ms-field label{display:block;font-size:13px;font-weight:700;color:var(--muted);margin-bottom:5px}
.ms-field input[type=email],.ms-field input[type=password],.ms-field input:not([type]),.ms-field select{
  width:100%;padding:10px 12px;border:1.5px solid var(--line);border-radius:12px;font-size:15px;background:var(--bg);color:var(--ink);outline:none}
.ms-field input:focus,.ms-field select:focus{border-color:var(--teal)}
.ms-err{background:color-mix(in srgb,var(--coral) 12%,var(--card));border:1px solid var(--coral);color:var(--ink);border-radius:10px;padding:9px 12px;font-size:13.5px;margin-bottom:10px}
.ms-or{text-align:center;color:var(--muted);font-size:12px;margin:12px 0}
.ms-section-title{font-size:13px;font-weight:800;color:var(--muted);text-transform:uppercase;letter-spacing:.6px;margin:14px 0 8px}
.ms-profile{display:flex;align-items:center;gap:12px;border:1.5px solid var(--line);border-radius:14px;padding:12px;margin-bottom:10px;background:var(--bg)}
.ms-avatar{flex:0 0 44px;width:44px;height:44px;border-radius:50%;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:18px}
.ms-pinfo{flex:1;min-width:0}
.ms-pname{font-weight:800;font-size:15px}
.ms-pmeta{color:var(--muted);font-size:12.5px;margin-top:2px}
.ms-pactions{display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end}
.ms-empty{color:var(--muted);font-size:14px;padding:14px;border:1.5px dashed var(--line);border-radius:12px;text-align:center}
.ms-loading{color:var(--muted);font-size:14px;padding:8px}
.ms-hint{color:var(--muted);font-size:12.5px;margin-top:12px}
.ms-swatches{display:flex;gap:8px}
.ms-swatch{width:30px;height:30px;border-radius:50%;border:3px solid transparent;cursor:pointer}
.ms-swatch.sel{border-color:var(--ink)}
.ms-rowbtns{display:flex;gap:10px;justify-content:flex-end;margin-top:8px}
.ms-rowbtns .btn{flex:0 0 auto}
.btn.violet{background:var(--violet)}
#msToast{position:fixed;left:50%;bottom:26px;transform:translateX(-50%) translateY(20px);z-index:80;
  background:var(--ink);color:var(--bg);padding:10px 16px;border-radius:12px;font-size:14px;box-shadow:var(--shadow);
  opacity:0;pointer-events:none;transition:all .25s ease;max-width:90vw;text-align:center}
#msToast.show{opacity:1;transform:translateX(-50%) translateY(0)}
@media (max-width:560px){
  .ms-profile{flex-wrap:wrap}
  .ms-pactions{width:100%;justify-content:flex-start}
}
`;
    document.head.appendChild(st);
  }

  /* ---------------- public hooks ---------------- */
  window.MSAuth = {
    queueSync,            // called from app.js save()
    flushSync,
    signOut,
    get active() { return active; },
    get session() { return sess; },
    get offline() { return offline; }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();