/* SAT Study Stopwatch: subject timers + digital-SAT practice test timer */
(() => {
  'use strict';

  const KEY = 'sat-study-stopwatch-v1';
  const MILESTONE_MS = 30 * 60 * 1000;
  const MAX_SUBJECTS = 10;
  const R = Math.random, TAU = Math.PI * 2;
  const PALETTE = ['#2457c5', '#e0533d', '#1f9d55', '#8a4fd8', '#e89a17', '#0e9aa7', '#d6467e', '#5b6b8c'];

  // Digital SAT timing: R&W 2 × 32 min (27 q), 10-min break, Math 2 × 35 min (22 q)
  const SECTIONS = [
    { name: 'Reading and Writing · Module 1', short: 'R&W 1', min: 32, q: 27 },
    { name: 'Reading and Writing · Module 2', short: 'R&W 2', min: 32, q: 27 },
    { name: 'Break', short: 'Break', min: 10, brk: true },
    { name: 'Math · Module 1', short: 'Math 1', min: 35, q: 22 },
    { name: 'Math · Module 2', short: 'Math 2', min: 35, q: 22 },
  ];

  const LEVELS = {
    none:    { click: 0, ambient: null, live: false, desc: 'No motion at all. Just the timers.' },
    minimal: { click: 1, ambient: [90, 150], gentle: true, live: true, desc: 'Small click feedback, live mini-graphs, and an occasional vocab word, tip or quote.' },
    medium:  { click: 2, ambient: [20, 40], live: true, desc: 'Full click effects plus an SAT event (vocab card, formula, graph, tip) every 20–40 seconds.' },
    crazy:   { click: 3, ambient: [5, 10], live: true, desc: 'Everything turned up: bubble storms, screen shake and an event every few seconds.' },
  };

  const DEFAULT_SUBJECTS = [
    ['Reading & Writing', 'Craft & Structure · Info & Ideas · Conventions'],
    ['Math', 'Algebra · Advanced Math · Data · Geometry & Trig'],
    ['Practice Tests', 'Full-length tests · the test timer logs here'],
    ['Error Log Review', 'Redo every question you missed'],
  ];

  // ------------------------------------------------------------------ content
  const VOCAB = [
    ['ubiquitous', 'adj.', 'present or found everywhere'],
    ['meticulous', 'adj.', 'showing great attention to detail'],
    ['ambivalent', 'adj.', 'having mixed feelings about something'],
    ['corroborate', 'v.', 'to confirm or support a claim with evidence'],
    ['ephemeral', 'adj.', 'lasting a very short time'],
    ['pragmatic', 'adj.', 'dealing with things sensibly and realistically'],
    ['mitigate', 'v.', 'to make something less severe'],
    ['tenuous', 'adj.', 'very weak or slight'],
    ['substantiate', 'v.', 'to provide evidence to support or prove'],
    ['reconcile', 'v.', 'to make two ideas consistent with each other'],
    ['undermine', 'v.', 'to weaken gradually or secretly'],
    ['discern', 'v.', 'to perceive or recognize something'],
    ['novel', 'adj.', 'new and original'],
    ['prolific', 'adj.', 'producing a great deal'],
    ['scrutinize', 'v.', 'to examine closely and thoroughly'],
    ['empirical', 'adj.', 'based on observation or experiment'],
    ['contend', 'v.', 'to argue or assert as a position'],
    ['convey', 'v.', 'to communicate or make known'],
    ['anomaly', 'n.', 'something that deviates from what is expected'],
    ['arbitrary', 'adj.', 'based on random choice rather than reason'],
    ['candid', 'adj.', 'truthful and straightforward'],
    ['feasible', 'adj.', 'possible to do easily or conveniently'],
    ['inherent', 'adj.', 'existing as a permanent, essential quality'],
    ['lucid', 'adj.', 'clear and easy to understand'],
    ['obsolete', 'adj.', 'no longer produced or used'],
    ['resilient', 'adj.', 'able to recover quickly from difficulty'],
    ['skeptical', 'adj.', 'not easily convinced; having doubts'],
    ['unprecedented', 'adj.', 'never done or known before'],
    ['diminish', 'v.', 'to make or become less'],
    ['benevolent', 'adj.', 'well-meaning and kindly'],
  ];
  const TIPS = [
    ['No penalty for guessing', 'Wrong answers cost nothing. Never leave a question blank.'],
    ['Adaptive modules', 'How you do on Module 1 decides how hard Module 2 is. Bank points early.'],
    ['Calculator everywhere', 'A graphing calculator is built into the testing app for the whole Math section.'],
    ['Reference sheet', 'Math formulas are provided, but memorizing them saves you time.'],
    ['Math pacing', '44 questions in 70 minutes: about 1 minute 35 seconds each.'],
    ['Reading & Writing pacing', '54 questions in 64 minutes: about 71 seconds each.'],
    ['One passage, one question', 'Every Reading & Writing question has its own short passage. Read it fully.'],
    ['Flag and move on', 'You can mark questions for review and come back to them within the same module.'],
    ['Type-in answers', 'About a quarter of Math questions have no choices. Negative answers are allowed.'],
    ['Scoring', 'Scores run from 400 to 1600; each section is scored 200 to 800.'],
    ['Test length', 'The test is 2 hours 14 minutes, plus a 10-minute break between sections.'],
    ['Keep an error log', 'For each miss, write why: content gap, misread, careless or time.'],
    ['Transitions', 'Find the logic first: contrast (however), cause (therefore) or addition (moreover).'],
    ['Colons', 'A colon has to follow a complete sentence (an independent clause).'],
    ['Plug in numbers', 'Variables in the answer choices? Pick easy numbers and test each choice.'],
  ];
  const FORMULAS = [
    ['Area of a circle', 'A = πr²'],
    ['Circumference', 'C = 2πr'],
    ['Pythagorean theorem', 'a² + b² = c²'],
    ['Area of a triangle', 'A = ½bh'],
    ['Quadratic formula', 'x = (−b ± √(b² − 4ac)) / 2a'],
    ['Slope', 'm = (y₂ − y₁) / (x₂ − x₁)'],
    ['Slope-intercept form', 'y = mx + b'],
    ['30-60-90 triangle', 'x : x√3 : 2x'],
    ['45-45-90 triangle', 's : s : s√2'],
    ['Equation of a circle', '(x − h)² + (y − k)² = r²'],
    ['Volume of a cylinder', 'V = πr²h'],
    ['Volume of a sphere', 'V = ⁴⁄₃πr³'],
    ['Volume of a cone', 'V = ⅓πr²h'],
    ['Angles in a triangle', '180°'],
    ['Full circle', '360° = 2π radians'],
    ['Percent change', '(new − old) / old × 100'],
    ['Discriminant', 'b² − 4ac  (> 0: two real roots)'],
  ];
  const QUOTES = [
    ['Practice is the best of all instructors.', 'Publilius Syrus'],
    ['Well begun is half done.', 'Aristotle'],
    ['Genius is one percent inspiration and ninety-nine percent perspiration.', 'Thomas Edison'],
    ['Energy and persistence conquer all things.', 'Benjamin Franklin'],
    ['Success is the sum of small efforts, repeated day in and day out.', 'Robert Collier'],
    ['Nothing in the world is worth having or worth doing unless it means effort, pain, difficulty.', 'Theodore Roosevelt'],
    ['The beautiful thing about learning is that no one can take it away from you.', 'B.B. King'],
    ['Education is the most powerful weapon which you can use to change the world.', 'Nelson Mandela'],
  ];
  const START_LINES = ['Pencils up. You may begin.', 'One question at a time.', 'Read the question twice, answer once.', 'Eyes on your own paper.', 'Every point counts.', 'Locked in.'];

  // ------------------------------------------------------------------ state
  const blankTimer = () => ({ acc: 0, startedAt: null, daily: {}, sessions: 0 });
  const blankPT = () => ({ idx: 0, left: SECTIONS[0].min * 60000, endsAt: null, creditFrom: null, tests: 0, warned: false });
  const uid = () => 's' + Date.now().toString(36) + Math.floor(R() * 1e5);
  let state = load();
  function load() {
    let s;
    try { s = JSON.parse(localStorage.getItem(KEY)); } catch (e) { s = null; }
    const fresh = !s || typeof s !== 'object';
    s = fresh ? {} : s;
    if (!LEVELS[s.anim]) s.anim = 'medium';
    if (typeof s.sound !== 'boolean') s.sound = true;
    if (!(s.daily > 0)) s.daily = 60;
    s.timers = s.timers || {};
    if (!Array.isArray(s.subjects)) s.subjects = fresh ? DEFAULT_SUBJECTS.map(([name, note]) => ({ id: uid() + name.length, name, note })) : [];
    s.subjects.forEach(c => { s.timers[c.id] = Object.assign(blankTimer(), s.timers[c.id] || {}); });
    s.pt = Object.assign(blankPT(), s.pt || {});
    s.fresh = fresh;
    return s;
  }
  const save = () => { const { fresh, ...rest } = state; localStorage.setItem(KEY, JSON.stringify(rest)); };
  const level = () => LEVELS[state.anim];

  const dayKey = d => { const x = new Date(d); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`; };
  const midnight = d => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x.getTime(); };
  function creditDaily(t, from, to) { let a = from; while (a < to) { const b = Math.min(to, midnight(a) + 86400000), k = dayKey(a); t.daily[k] = (t.daily[k] || 0) + (b - a); a = b; } }
  const elapsed = (t, now) => t.acc + (t.startedAt ? now - t.startedAt : 0);
  const today = (t, now) => (t.daily[dayKey(now)] || 0) + (t.startedAt ? now - Math.max(t.startedAt, midnight(now)) : 0);
  const fmt = ms => { const s = Math.floor(ms / 1000); return [Math.floor(s / 3600), Math.floor(s % 3600 / 60), s % 60].map(v => String(v).padStart(2, '0')).join(':'); };
  const fmtMS = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };
  const fmtMin = ms => { const m = Math.round(ms / 60000); return m >= 60 ? `${Math.floor(m / 60)}h ${m % 60}m` : `${m} min`; };
  const pick = a => a[Math.floor(R() * a.length)];
  const colorOf = i => PALETTE[i % PALETTE.length];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const $ = s => document.querySelector(s);
  const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

  // ------------------------------------------------------------------ answer-sheet face
  // 12 questions (2 columns × 6). Each 5 minutes of the hour shades one answer bubble.
  const LET = ['A', 'B', 'C', 'D'];
  function faceHTML(seed) {
    let s = '';
    for (let k = 0; k < 12; k++) {
      const col = Math.floor(k / 6), row = k % 6, x0 = col * 120 + 4, y = 12 + row * 17;
      s += `<rect class="row-hl" data-k="${k}" x="${x0}" y="${y - 8}" width="114" height="16" rx="8" opacity="0"/>`;
      s += `<text class="qn" x="${x0 + 18}" y="${y + 3.5}" text-anchor="end">${k + 1}</text>`;
      for (let j = 0; j < 4; j++) {
        const cx = x0 + 34 + j * 22;
        s += `<circle class="bub" cx="${cx}" cy="${y}" r="7"/><text class="lt" x="${cx}" y="${y}">${LET[j]}</text>`;
      }
      const ans = Math.floor(hash(k + seed * 13) * 4);
      s += `<circle class="fill" data-k="${k}" cx="${x0 + 34 + ans * 22}" cy="${y}" r="7.2" opacity="0"/>`;
    }
    s += `<rect x="4" y="111" width="232" height="3" rx="1.5" fill="#eceae2"/><rect class="secbar" x="4" y="111" width="0" height="3" rx="1.5"/>`;
    return `<svg class="sheet-face" viewBox="0 0 240 116" aria-hidden="true">${s}</svg>`;
  }

  // ------------------------------------------------------------------ mini graphs
  const SCOPES = {
    graph: {
      label: 'Graphing · y = a(x − h)² + k',
      draw(g, w, h, t, col) {
        g.strokeStyle = 'rgba(28,42,68,.35)'; g.lineWidth = 1;
        g.beginPath(); g.moveTo(0, h * .7); g.lineTo(w, h * .7); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.stroke();
        const hh = Math.sin(t * .7) * w * .2, a = .006 + Math.sin(t * .4) * .003, k = -h * .45;
        g.strokeStyle = col; g.lineWidth = 2.2; g.beginPath();
        for (let x = 0; x <= w; x += 2) { const X = x - w / 2 - hh, y = h * .7 - (a * X * X + k); x ? g.lineTo(x, y) : g.moveTo(x, y); }
        g.stroke();
        const px = ((t * 60) % w), X = px - w / 2 - hh, py = h * .7 - (a * X * X + k);
        g.fillStyle = col; g.beginPath(); g.arc(px, py, 3.5, 0, TAU); g.fill();
      },
    },
    passage: {
      label: 'Passage · annotate as you read',
      draw(g, w, h, t, col) {
        const lines = 5, lh = (h - 16) / lines, cur = Math.floor(t * .6) % lines, frac = (t * .6) % 1;
        for (let i = 0; i < lines; i++) {
          const y = 14 + i * lh + lh / 2, len = w * (.62 + hash(i + 3) * .3);
          if (i < cur || i === cur) { g.fillStyle = col + '40'; g.fillRect(8, y - 5, (i < cur ? len : len * frac) - 8, 10); }
          g.fillStyle = 'rgba(28,42,68,.45)';
          for (let x = 8, n = 0; x < len; n++) { const ww = 8 + hash(i * 31 + n) * 26; g.fillRect(x, y - 1.5, Math.min(ww, len - x), 3); x += ww + 5; }
        }
      },
    },
    bubbles: {
      label: 'Answer sheet · bubbling',
      draw(g, w, h, t, col) {
        const cols = Math.floor((w - 10) / 22), rows = 3, n = Math.floor(t * 3) % (cols * rows + 6);
        for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
          const i = r * cols + c, x = 16 + c * 22, y = 20 + r * 17;
          g.strokeStyle = 'rgba(28,42,68,.35)'; g.lineWidth = 1; g.beginPath(); g.ellipse(x, y, 7, 5.5, 0, 0, TAU); g.stroke();
          if (i < n) { g.fillStyle = hash(i) < .85 ? '#1c2a44' : col; g.beginPath(); g.ellipse(x, y, 6, 4.6, 0, 0, TAU); g.fill(); }
        }
      },
    },
  };
  const scopeFor = name => /math|algebra|geometry|trig|calc|stat/i.test(name) ? 'graph' : /read|writ|vocab|grammar|english|essay|passage/i.test(name) ? 'passage' : 'bubbles';

  // ------------------------------------------------------------------ cards
  const cardsEl = $('#cards');
  let ui = {};
  function buildCards() {
    cardsEl.innerHTML = ''; ui = {};
    const now = Date.now();
    state.subjects.forEach((c, i) => {
      const scope = SCOPES[scopeFor(c.name)], color = colorOf(i);
      const el = document.createElement('section');
      el.className = 'card'; el.style.setProperty('--c', color);
      el.innerHTML = `
        <div class="card-head">
          <div class="num">${i + 1}</div>
          <div class="card-title"><h2>${esc(c.name)}</h2><div class="note">${esc(c.note || '')}</div></div>
        </div>
        ${faceHTML(i + 1)}
        <div class="readout"><span class="time">00:00:00</span><span class="centis">.00</span><div><span class="status"></span></div></div>
        <div class="scope-wrap"><span class="scope-label">${scope.label}</span><canvas class="scope"></canvas></div>
        <div class="stats"><span>Today <b class="s-today">00:00:00</b></span><span>Sessions <b class="s-sessions">0</b></span></div>
        <div class="controls"><button class="btn go"></button><button class="btn reset" title="Erase this timer (click twice)">Erase</button></div>
        <div class="adjust"><button data-d="-900000">−15m</button><button data-d="-300000">−5m</button><button data-d="300000">+5m</button><button data-d="900000">+15m</button></div>`;
      cardsEl.appendChild(el);
      const u = ui[c.id] = {
        sub: c, idx: i, color, scope, el,
        time: el.querySelector('.time'), centis: el.querySelector('.centis'), status: el.querySelector('.status'),
        today: el.querySelector('.s-today'), sessions: el.querySelector('.s-sessions'),
        go: el.querySelector('.go'), reset: el.querySelector('.reset'), canvas: el.querySelector('.scope'),
        face: el.querySelector('.sheet-face'), fills: [...el.querySelectorAll('.fill')], hls: [...el.querySelectorAll('.row-hl')], secbar: el.querySelector('.secbar'),
        milestone: Math.floor(elapsed(state.timers[c.id], now) / MILESTONE_MS), lastRow: -1,
      };
      u.ctx = u.canvas.getContext('2d');
      u.go.addEventListener('click', () => toggle(c.id));
      u.reset.addEventListener('click', () => resetClick(c.id));
      el.querySelectorAll('.adjust button').forEach(b => b.addEventListener('click', () => adjust(c.id, +b.dataset.d, b)));
    });
    $('#empty').hidden = state.subjects.length > 0;
    const bar = $('#split-bar'); bar.innerHTML = '';
    state.subjects.forEach((c, i) => { const d = document.createElement('div'); d.style.background = colorOf(i); d.title = c.name; bar.appendChild(d); });
    sizeScopes(); render(Date.now());
  }
  function updateFace(u, e, running) {
    const m = e % 3600000 / 60000, row = Math.floor(m / 5), frac = (m % 5) / 5;
    u.fills.forEach((f, k) => f.setAttribute('opacity', k < row ? 1 : k === row ? (frac * .9).toFixed(3) : 0));
    if (row !== u.lastRow || running !== u.lastRun) { u.hls.forEach((h, k) => h.setAttribute('opacity', running && k === row ? 1 : 0)); u.lastRow = row; u.lastRun = running; }
    u.secbar.setAttribute('width', (232 * (e % 60000) / 60000).toFixed(1));
  }

  // ------------------------------------------------------------------ actions
  const center = el => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
  const retrigger = (el, cls) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };
  const toggle = id => state.timers[id] && (state.timers[id].startedAt ? stop(id) : start(id));
  function start(id) {
    const t = state.timers[id], u = ui[id], L = level().click;
    if (t.startedAt) return;
    t.startedAt = Date.now(); t.sessions++; save();
    if (L) {
      retrigger(u.el, 'pop');
      const [gx, gy] = center(u.go), [fx0, fy0] = center(u.face);
      burst(gx, gy, ['#1c2a44', u.color], [0, 8, 26, 60][L], 4, 'bubble', { up: true, g: 500, size: 6, life: 1.2 });
      if (L >= 2) burst(gx, gy, ['#f5c518', '#d9a066'], 14, 3, 'shaving', { g: 400, size: 4, life: 1 });
      if (L >= 2) ring(fx0, fy0, u.color, 170);
      if (L >= 3) { shake(); ring(fx0, fy0, u.color, 300, .15); }
    }
    sfx.start();
    toast(u.sub.name, pick(START_LINES), u.color);
    render(Date.now());
  }
  function stop(id) {
    const t = state.timers[id], u = ui[id], L = level().click;
    if (!t.startedAt) return;
    const now = Date.now(), ran = now - t.startedAt;
    creditDaily(t, t.startedAt, now); t.acc += ran; t.startedAt = null; save();
    if (L) { retrigger(u.el, 'drop'); const [gx, gy] = center(u.go); burst(gx, gy, [u.color], [0, 6, 16, 30][L], 2, 'dot', { g: 350, size: 2.5, life: .8 }); }
    sfx.stop();
    toast(`${u.sub.name}: pencils down`, `Session logged: ${fmt(ran)}`, u.color);
    render(now);
  }
  function resetClick(id) {
    const u = ui[id];
    if (!u.reset.classList.contains('arm')) {
      u.reset.classList.add('arm'); u.reset.textContent = 'Sure?'; sfx.blip(300);
      clearTimeout(u.armTimer);
      u.armTimer = setTimeout(() => { u.reset.classList.remove('arm'); u.reset.textContent = 'Erase'; }, 3000);
      return;
    }
    clearTimeout(u.armTimer); u.reset.classList.remove('arm'); u.reset.textContent = 'Erase';
    state.timers[id] = blankTimer(); u.milestone = 0; save();
    const L = level().click;
    if (L) { retrigger(u.el, 'erase'); const r = u.face.getBoundingClientRect(); for (let i = 0; i < [0, 15, 40, 80][L]; i++) particles.push(mkP('crumb', r.left + R() * r.width, r.top + R() * r.height, (R() - .5) * 120, -R() * 120, '#e98aa0', 2 + R() * 3, .9 + R() * .6, { g: 500 })); }
    sfx.erase();
    toast(`${u.sub.name} erased`, 'Clean sheet. Start fresh.', u.color);
    render(Date.now());
  }
  function adjust(id, d, btn) {
    const t = state.timers[id], now = Date.now(), delta = Math.max(-elapsed(t, now), d), k = dayKey(now);
    t.acc += delta; t.daily[k] = Math.max(0, (t.daily[k] || 0) + delta); save();
    if (level().click) { const [x, y] = center(btn); burst(x, y, [ui[id].color], 4 * level().click, 2, 'bubble', { size: 4, g: 300 }); }
    sfx.blip(delta >= 0 ? 880 : 440);
    render(now);
  }

  // ------------------------------------------------------------------ practice test runner
  const ptEl = $('#ptest'), ptGo = $('#pt-go'), ptEnd = $('#pt-end');
  $('#pt-steps').innerHTML = SECTIONS.map(s => `<div class="pt-step"><div class="bar"><i></i></div><span>${s.short}${s.q ? ` · ${s.q} q · ${s.min} min` : ` · ${s.min} min`}</span></div>`).join('');
  const ptSteps = [...document.querySelectorAll('.pt-step')];
  const pt = () => state.pt;
  const ptLeft = now => pt().endsAt ? pt().endsAt - now : pt().left;
  const practiceSubject = () => state.subjects.find(s => /practice|test/i.test(s.name));
  let ptLogged = 0;
  function ptCredit(now) {
    const p = pt();
    if (p.creditFrom && !SECTIONS[p.idx].brk) {
      const subj = practiceSubject(), ms = now - p.creditFrom;
      if (subj && ms > 0) { const t = state.timers[subj.id]; creditDaily(t, p.creditFrom, now); t.acc += ms; }
      ptLogged += Math.max(0, ms);
    }
    p.creditFrom = p.endsAt ? now : null;
  }
  function ptToggle() {
    const p = pt(), now = Date.now();
    if (p.endsAt) { ptCredit(now); p.left = p.endsAt - now; p.endsAt = null; p.creditFrom = null; sfx.stop(); toast('Test paused', SECTIONS[p.idx].name, '#1c2a44'); }
    else {
      if (p.idx === 0 && p.left === SECTIONS[0].min * 60000) { ptLogged = 0; if (level().click >= 2) boom('Pencils up', 'Practice test · you may begin'); }
      p.endsAt = now + p.left; p.creditFrom = now; sfx.start();
      if (level().click) { const [x, y] = center(ptGo); burst(x, y, ['#f5c518', '#ffffff'], [0, 10, 30, 60][level().click], 4, 'bubble', { up: true, g: 500, size: 6, life: 1.2 }); }
    }
    save(); renderPT(now);
  }
  function ptAdvance(now, auto) {
    const p = pt(), wasRunning = !!p.endsAt;
    ptCredit(now);
    if (p.idx >= SECTIONS.length - 1) return ptFinish(now, true);
    p.idx++; p.left = SECTIONS[p.idx].min * 60000; p.warned = false;
    p.endsAt = wasRunning ? now + p.left : null; p.creditFrom = wasRunning ? now : null;
    const s = SECTIONS[p.idx];
    if (auto) sfx.proctor();
    toast(s.brk ? 'Break time: 10 minutes' : `Now: ${s.name}`, s.brk ? 'Stand up, stretch, drink water, have a snack.' : `${s.q} questions in ${s.min} minutes.`, '#f5c518');
    save(); renderPT(now);
  }
  function ptFinish(now, complete) {
    const p = pt();
    if (p.endsAt) ptCredit(now);
    const logged = ptLogged; ptLogged = 0;
    const tests = p.tests + (complete ? 1 : 0);
    state.pt = Object.assign(blankPT(), { tests });
    save(); renderPT(now); render(now);
    const subj = practiceSubject();
    if (complete) {
      boom('Test complete', `Practice test #${tests} · now review every miss`); bubbleStorm(120); sfx.fanfare();
    } else toast('Test ended', logged ? `${fmtMin(logged)} logged${subj ? ' to ' + subj.name : ''}.` : 'Timer reset to the start.', '#1c2a44');
  }
  ptGo.addEventListener('click', ptToggle);
  $('#pt-next').addEventListener('click', () => ptAdvance(Date.now(), false));
  ptEnd.addEventListener('click', () => {
    if (!ptEnd.classList.contains('arm')) { ptEnd.classList.add('arm'); ptEnd.textContent = 'Sure?'; setTimeout(() => { ptEnd.classList.remove('arm'); ptEnd.textContent = 'End test'; }, 3000); return; }
    ptEnd.classList.remove('arm'); ptEnd.textContent = 'End test'; ptFinish(Date.now(), false);
  });
  function renderPT(now) {
    const p = pt(), s = SECTIONS[p.idx];
    let left = ptLeft(now);
    if (p.endsAt && !s.brk && !p.warned && left <= 300000 && left > 0) { p.warned = true; save(); toast('5 minutes remaining', s.name, '#d64545'); sfx.chime(); }
    if (p.endsAt && left <= 0) { ptAdvance(p.endsAt, true); return; } // advancing from the scheduled end keeps any overshoot
    $('#pt-name').textContent = s.name + (s.brk ? '' : ` · ${s.q} questions`);
    $('#pt-clock').textContent = fmtMS(left);
    ptGo.textContent = p.endsAt ? 'Pause' : (p.idx === 0 && left === SECTIONS[0].min * 60000 ? 'Start test' : 'Resume');
    ptGo.classList.toggle('on', !!p.endsAt);
    ptEl.classList.toggle('running', !!p.endsAt);
    ptEl.classList.toggle('warn', !!p.endsAt && !s.brk && left <= 300000);
    ptSteps.forEach((el, i) => {
      el.classList.toggle('done', i < p.idx); el.classList.toggle('cur', i === p.idx);
      el.querySelector('i').style.width = i < p.idx ? '100%' : i === p.idx ? (100 * (1 - left / (SECTIONS[i].min * 60000))).toFixed(2) + '%' : '0';
    });
    $('#pt-foot').textContent = `Practice tests completed: ${p.tests}` + (practiceSubject() ? ` · test time logs to "${practiceSubject().name}"` : '');
  }

  // ------------------------------------------------------------------ render
  let lastTitle = '';
  function render(now) {
    let total = 0, todayTotal = 0;
    const totals = {};
    state.subjects.forEach(c => {
      const t = state.timers[c.id], u = ui[c.id]; if (!u) return;
      const e = elapsed(t, now), running = !!t.startedAt;
      totals[c.id] = e; total += e; todayTotal += today(t, now);
      u.el.classList.toggle('running', running);
      u.time.textContent = fmt(e);
      u.centis.textContent = '.' + String(Math.floor(e % 1000 / 10)).padStart(2, '0');
      u.status.textContent = running ? 'Testing' : (e > 0 ? 'Paused' : 'Not started');
      const goTxt = running ? 'Pencils down' : 'Start'; if (u.go.textContent !== goTxt) u.go.textContent = goTxt;
      u.go.classList.toggle('on', running);
      updateFace(u, e, running);
      u.today.textContent = fmt(today(t, now));
      u.sessions.textContent = t.sessions;
      const ms = Math.floor(e / MILESTONE_MS);
      if (running && ms > u.milestone) milestone(u, ms);
      u.milestone = ms;
    });
    $('#grand-total').textContent = fmt(total);
    $('#grand-today').textContent = fmt(todayTotal);
    const goalMs = state.daily * 60000, pct = Math.min(1, todayTotal / goalMs);
    $('#daily-fill').style.width = (pct * 100).toFixed(2) + '%';
    $('#daily-text').textContent = `${Math.floor(todayTotal / 60000)} / ${state.daily} min`;
    document.body.classList.toggle('goal-met', pct >= 1);
    if (pct >= 1 && state.goalMetDay !== dayKey(now)) {
      const firstRender = state.goalMetDay === undefined && todayTotal > goalMs + 5000;
      state.goalMetDay = dayKey(now); save();
      if (!firstRender) { if (level().click >= 2) { boom("Today's goal met", `${state.daily} minutes studied`); bubbleStorm(90); } toast("Daily goal met", 'Anything more today is bonus points.', '#1f9d55'); sfx.fanfare(); }
    }
    const bars = $('#split-bar').children;
    state.subjects.forEach((c, i) => { if (!bars[i]) return; bars[i].style.width = total ? (totals[c.id] / total * 100) + '%' : (100 / state.subjects.length) + '%'; bars[i].style.opacity = total ? 1 : .25; });
    const run = state.subjects.filter(c => state.timers[c.id].startedAt);
    let title = run.length ? run.map(c => `▶ ${c.name} ${fmt(totals[c.id])}`).join(' | ') : 'SAT Study Stopwatch';
    if (pt().endsAt) title = `⏱ ${fmtMS(ptLeft(now))} ${SECTIONS[pt().idx].short}` + (run.length ? ' | ' + title : '');
    if (title !== lastTitle) { document.title = title; lastTitle = title; }
    renderPT(now);
  }
  function renderHeader() {
    const d = state.testDate, el = $('#days-left');
    if (d) {
      const [y, m, dd] = d.split('-').map(Number), days = Math.round((new Date(y, m - 1, dd).getTime() - midnight(Date.now())) / 86400000);
      el.textContent = days > 1 ? `${days} days` : days === 1 ? 'Tomorrow' : days === 0 ? 'Today!' : 'Done';
      el.title = new Date(y, m - 1, dd).toDateString();
    } else el.textContent = 'Set date';
    $('#goal-score').textContent = state.goal || 'Set goal';
  }
  function milestone(u, n) {
    const mins = n * 30, h = Math.floor(mins / 60);
    const label = mins % 60 === 0 ? `${h} hour${h === 1 ? '' : 's'}` : `${h ? h + 'h ' : ''}30 min`;
    if (level().click >= 2) { boom(label, u.sub.name); bubbleStorm(60); }
    toast('Milestone', `${label} on ${u.sub.name}. Keep going!`, u.color);
    sfx.fanfare();
  }

  // ------------------------------------------------------------------ canvases
  const bg = $('#bg'), bctx = bg.getContext('2d'), fx = $('#fx'), fctx = fx.getContext('2d');
  let W = 0, H = 0, DPR = 1;
  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight;
    [bg, fx].forEach(cv => { cv.width = W * DPR; cv.height = H * DPR; });
    bctx.setTransform(DPR, 0, 0, DPR, 0, 0); fctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    drawBackground(); sizeScopes();
  }
  function drawBackground() { // graph paper
    const g = bctx; g.clearRect(0, 0, W, H);
    for (let x = 0; x <= W; x += 24) { g.strokeStyle = x % 120 ? 'rgba(36,87,197,.055)' : 'rgba(36,87,197,.1)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x + .5, 0); g.lineTo(x + .5, H); g.stroke(); }
    for (let y = 0; y <= H; y += 24) { g.strokeStyle = y % 120 ? 'rgba(36,87,197,.055)' : 'rgba(36,87,197,.1)'; g.beginPath(); g.moveTo(0, y + .5); g.lineTo(W, y + .5); g.stroke(); }
  }
  function sizeScopes() {
    Object.values(ui).forEach(u => {
      const r = u.canvas.getBoundingClientRect();
      u.canvas.width = r.width * DPR; u.canvas.height = r.height * DPR; u.sw = r.width; u.sh = r.height;
      u.ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    });
  }
  function drawScope(u, t, running) {
    const g = u.ctx, w = u.sw, h = u.sh; if (!w) return;
    g.clearRect(0, 0, w, h);
    g.save(); g.lineCap = 'round';
    if (running) u.scope.draw(g, w, h, t, u.color);
    else { g.strokeStyle = 'rgba(28,42,68,.25)'; g.setLineDash([3, 5]); g.beginPath(); g.moveTo(8, h / 2 + 6); g.lineTo(w - 8, h / 2 + 6); g.stroke(); }
    g.restore();
  }

  // ------------------------------------------------------------------ FX engine
  const particles = [], rings = [], sketches = [];
  const mkP = (kind, x, y, vx, vy, color, size, max, o = {}) => ({ kind, x, y, vx, vy, color, size, max, life: 0, g: o.g ?? 300, drag: o.drag ?? .985, rot: R() * TAU, spin: (R() - .5) * 8, sway: o.sway || 0, ph: R() * TAU, outline: R() < .3 });
  function burst(x, y, colors, n, speed, kind, o = {}) {
    for (let i = 0; i < n; i++) {
      const a = o.up ? -Math.PI / 2 + (R() - .5) * 1.8 : R() * TAU, s = (.3 + R()) * speed * 60;
      particles.push(mkP(kind, x, y, Math.cos(a) * s, Math.sin(a) * s, pick(colors), (o.size || 3) * (.6 + R() * .8), (o.life || .9) * (.6 + R() * .8), o));
    }
  }
  function bubbleStorm(n) {
    if (!level().live) return;
    for (let i = 0; i < n; i++) particles.push(mkP('bubble', R() * W, H + 20 + R() * H * .4, (R() - .5) * 30, -(80 + R() * 140), pick(['#1c2a44', '#2457c5', '#1c2a44', '#f5c518']), 6 + R() * 7, 5 + R() * 2, { g: -10, drag: 1, sway: 25 }));
  }
  function ring(x, y, color, maxR, delay = 0) { rings.push({ x, y, color, maxR, life: -delay, max: .7 }); }
  function mkPath(pts) { let len = 0; const cum = [0]; for (let k = 1; k < pts.length; k++) { len += Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]); cum.push(len); } return { pts, cum, len }; }
  function pointOn(p, d) {
    let k = 1; while (k < p.cum.length - 1 && p.cum[k] < d) k++;
    const a = p.pts[k - 1], b = p.pts[k], f = Math.min(1, (d - p.cum[k - 1]) / ((p.cum[k] - p.cum[k - 1]) || 1));
    return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
  }
  function sketch(o) { // progressive pencil drawing with a pencil at the tip
    o.paths = o.paths.map(p => Object.assign({ width: 2, color: '#3a4152' }, p, { path: mkPath(p.pts) }));
    o.total = o.paths.reduce((s, p) => s + p.path.len, 0) || 1;
    sketches.push(Object.assign({ life: 0, max: 7, draw: .55, texts: [] }, o));
  }
  function drawPencil(g, x, y) {
    g.save(); g.translate(x, y); g.rotate(-.9); g.globalAlpha = 1;
    g.fillStyle = '#f3dcb0'; g.beginPath(); g.moveTo(0, 0); g.lineTo(10, -4); g.lineTo(10, 4); g.fill();
    g.fillStyle = '#1c2a44'; g.beginPath(); g.moveTo(0, 0); g.lineTo(3.5, -1.4); g.lineTo(3.5, 1.4); g.fill();
    g.fillStyle = '#f5c518'; g.fillRect(10, -4, 46, 8); g.fillStyle = '#b9bcc4'; g.fillRect(56, -4, 5, 8); g.fillStyle = '#e98aa0'; g.fillRect(61, -4, 7, 8);
    g.strokeStyle = '#1c2a44'; g.lineWidth = 1; g.strokeRect(10, -4, 58, 8);
    g.restore();
  }
  const fadeOf = (o, s = .75) => o.life > o.max * s ? 1 - (o.life - o.max * s) / (o.max * (1 - s)) : 1;
  function drawFX(dt) {
    const g = fctx; g.clearRect(0, 0, W, H);
    [particles, rings, sketches].forEach(l => { for (let i = l.length - 1; i >= 0; i--) { l[i].life += dt; if (l[i].life > l[i].max) l.splice(i, 1); } });
    sketches.forEach(o => {
      const fade = fadeOf(o), reveal = Math.min(1, o.life / (o.max * o.draw)) * o.total;
      let acc = 0, tip = null;
      g.lineCap = 'round'; g.lineJoin = 'round';
      o.paths.forEach(p => {
        const d = Math.max(0, Math.min(p.path.len, reveal - acc)); acc += p.path.len;
        if (d <= 0) return;
        g.globalAlpha = fade * .9; g.strokeStyle = p.color; g.lineWidth = p.width; g.setLineDash(p.dash || []);
        g.beginPath(); let k = 0;
        for (let s = 0; s < d; s += 4) { const [x, y] = pointOn(p.path, s); k++ ? g.lineTo(x, y) : g.moveTo(x, y); }
        const end = pointOn(p.path, d); g.lineTo(end[0], end[1]); g.stroke(); g.setLineDash([]);
        if (d < p.path.len) tip = end;
      });
      o.texts.forEach(t => { if (reveal / o.total >= t.at) { g.globalAlpha = fade; g.fillStyle = t.color || '#1c2a44'; g.font = t.font; g.textAlign = t.align || 'left'; g.fillText(t.text, t.x, t.y); g.textAlign = 'left'; } });
      if (tip && fade > .5) drawPencil(g, tip[0], tip[1]);
    });
    rings.forEach(r => {
      if (r.life < 0) return;
      const f = r.life / r.max; g.globalAlpha = 1 - f; g.strokeStyle = r.color; g.lineWidth = 3 * (1 - f) + 1;
      g.beginPath(); g.arc(r.x, r.y, r.maxR * f, 0, TAU); g.stroke();
    });
    particles.forEach(p => {
      p.vy += p.g * dt; p.vx *= p.drag; p.x += (p.vx + Math.sin(p.life * 2 + p.ph) * p.sway) * dt; p.y += p.vy * dt; p.rot += p.spin * dt;
      const a = 1 - p.life / p.max; g.globalAlpha = Math.max(0, a); g.fillStyle = p.color; g.strokeStyle = p.color;
      switch (p.kind) {
        case 'bubble':
          g.lineWidth = 1.5; g.beginPath(); g.ellipse(p.x, p.y, p.size, p.size * .78, 0, 0, TAU);
          p.outline ? g.stroke() : g.fill(); break;
        case 'shaving':
          g.save(); g.translate(p.x, p.y); g.rotate(p.rot); g.beginPath(); g.moveTo(-p.size, 0); g.quadraticCurveTo(0, -p.size, p.size, 0); g.lineTo(0, p.size * .4); g.fill(); g.restore(); break;
        case 'crumb': g.save(); g.translate(p.x, p.y); g.rotate(p.rot); g.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * .66); g.restore(); break;
        default: g.beginPath(); g.arc(p.x, p.y, p.size, 0, TAU); g.fill();
      }
    });
    g.globalAlpha = 1;
  }

  // ------------------------------------------------------------------ DOM effects
  function addTemp(el, ms) { document.body.appendChild(el); setTimeout(() => el.remove(), ms); return el; }
  const shake = () => { retrigger(document.body, 'shake'); setTimeout(() => document.body.classList.remove('shake'), 500); };
  function boom(big, sub) {
    if (!level().live) return;
    const el = document.createElement('div'); el.className = 'boom';
    el.innerHTML = `<div class="bsub">${esc(sub)}</div><div class="big">${esc(big)}</div>`;
    addTemp(el, 2700);
  }
  const freeSpot = (w, h) => [40 + R() * Math.max(10, W - w - 80), 130 + R() * Math.max(10, H - h - 260)];

  // ------------------------------------------------------------------ ambient events
  let quoteTimer, quoteHide;
  const EVENTS = {
    quote() {
      const [q, by] = pick(QUOTES), box = $('#quote'), qt = box.querySelector('.q-text'), qb = box.querySelector('.q-by');
      qt.textContent = ''; qb.textContent = ''; box.classList.add('show'); sfx.scribble(6);
      let i = 0; clearInterval(quoteTimer); clearTimeout(quoteHide);
      quoteTimer = setInterval(() => { i = Math.min(q.length, i + 2); qt.textContent = q.slice(0, i); if (i >= q.length) { clearInterval(quoteTimer); qb.textContent = '— ' + by; quoteHide = setTimeout(() => box.classList.remove('show'), 7000); } }, 35);
    },
    tip() { const [a, b] = pick(TIPS); toast('SAT tip · ' + a, b, '#2457c5'); sfx.soft(); },
    vocab() {
      const [w, pos, d] = pick(VOCAB), el = document.createElement('div');
      el.className = 'vocab'; el.style.top = (18 + R() * 40) + '%'; el.style.marginLeft = (-180 + (R() - .5) * 400) + 'px';
      el.innerHTML = `<div class="kick">Word in context</div><div class="w">${esc(w)}<span class="pos">${esc(pos)}</span></div><div class="d">${esc(d)}</div>`;
      addTemp(el, 7100); sfx.flip();
    },
    formula() {
      const [label, f] = pick(FORMULAS), size = 40 + R() * 16, [x, y] = freeSpot(f.length * size * .45, 90);
      const el = document.createElement('div'); el.className = 'handwrite';
      Object.assign(el.style, { left: x + 'px', top: y + 'px', fontSize: size + 'px', rotate: `${(R() - .5) * 6}deg` });
      el.innerHTML = `<small>${esc(label)}</small>${esc(f)}`;
      addTemp(el, 6100); sfx.scribble(10);
    },
    graph() {
      const s = 34, [ox, oy] = [W * (.25 + R() * .5), H * (.4 + R() * .25)], P = (x, y) => [ox + x * s, oy - y * s];
      const axes = [{ pts: [P(-2, 0), P(6, 0)], width: 1.6 }, { pts: [P(0, -2.5), P(0, 5)], width: 1.6 }];
      if (R() < .55) { // y = x² − 4x + 3: roots 1 and 3, vertex (2, −1)
        const pts = []; for (let x = -.6; x <= 4.6; x += .1) pts.push(P(x, x * x - 4 * x + 3));
        sketch({ paths: [...axes, { pts, color: '#2457c5', width: 3 }], texts: [
          { x: P(4.4, 4.5)[0], y: P(4.4, 4.5)[1], text: 'y = x² − 4x + 3', font: '700 26px Caveat', at: .9 },
          { x: P(1, 0)[0] - 4, y: P(1, 0)[1] + 22, text: '1', font: '700 20px Caveat', color: '#d64545', at: .95 },
          { x: P(3, 0)[0] - 4, y: P(3, 0)[1] + 22, text: '3', font: '700 20px Caveat', color: '#d64545', at: .95 },
          { x: P(2, -1)[0] + 8, y: P(2, -1)[1] + 22, text: 'vertex (2, −1)', font: '700 20px Caveat', color: '#d64545', at: 1 },
        ] });
      } else { // y = 2x − 1
        sketch({ paths: [...axes, { pts: [P(-.75, -2.5), P(3, 5)], color: '#1f9d55', width: 3 }, { pts: [P(1, 1), P(2, 1), P(2, 3)], color: '#d64545', width: 2, dash: [5, 5] }], texts: [
          { x: P(3.2, 5)[0], y: P(3.2, 5)[1], text: 'y = 2x − 1', font: '700 26px Caveat', at: .9 },
          { x: P(1.2, 1)[0], y: P(1.2, 1)[1] + 22, text: 'run 1', font: '700 19px Caveat', color: '#d64545', at: 1 },
          { x: P(2, 2)[0] + 8, y: P(2, 2)[1], text: 'rise 2 → slope 2', font: '700 19px Caveat', color: '#d64545', at: 1 },
        ] });
      }
      sfx.scribble(14);
    },
    bubbles() { bubbleStorm(70); sfx.flip(); },
    score() {
      const target = state.goal || 1600, el = document.createElement('div'); el.className = 'score-pop';
      el.innerHTML = `<div class="lbl">${state.goal ? 'Your goal' : 'Aim high'}</div><div class="val">400</div>`;
      addTemp(el, 5100);
      const v = el.querySelector('.val'), t0 = performance.now();
      const step = () => { const f = Math.min(1, (performance.now() - t0) / 1600), e = 1 - Math.pow(1 - f, 3); v.textContent = Math.round((400 + (target - 400) * e) / 10) * 10; if (f < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step); sfx.fanfare();
    },
  };
  const POOL = { vocab: 3, tip: 3, formula: 3, quote: 2, graph: 2, bubbles: 1, score: 1 };
  const GENTLE = { vocab: 1, tip: 1, quote: 1 };
  let eventTimer, lastEvent = '';
  function scheduleEvent() {
    clearTimeout(eventTimer);
    const lv = level(); if (!lv.ambient) return;
    const [lo, hi] = lv.ambient;
    eventTimer = setTimeout(() => {
      if (!document.hidden && $('#settings').hidden) {
        const bag = Object.entries(lv.gentle ? GENTLE : POOL).flatMap(([n, w]) => Array(w).fill(n));
        let k, tries = 0; do { k = pick(bag); } while (k === lastEvent && tries++ < 6);
        lastEvent = k; EVENTS[k]();
      }
      scheduleEvent();
    }, (lo + R() * (hi - lo)) * 1000);
  }

  function toast(t1, t2, color) {
    const el = document.createElement('div'); el.className = 'toast'; el.style.setProperty('--c', color || '#2457c5');
    el.innerHTML = '<div class="t1"></div><div class="t2"></div>';
    el.querySelector('.t1').textContent = t1; el.querySelector('.t2').textContent = t2;
    const box = $('#toasts'); box.appendChild(el); while (box.children.length > 4) box.firstChild.remove();
    setTimeout(() => el.remove(), 3800);
  }

  // ------------------------------------------------------------------ sound
  const sfx = (() => {
    let ac = null;
    const ok = () => {
      if (!state.sound) return null;
      if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } }
      if (ac.state === 'suspended') ac.resume();
      return ac;
    };
    function tone(f1, f2, dur, type = 'sine', vol = .12, delay = 0) {
      const a = ok(); if (!a) return;
      const t0 = a.currentTime + delay, o = a.createOscillator(), g = a.createGain();
      o.type = type; o.frequency.setValueAtTime(f1, t0); o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t0 + dur);
      g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + .006); g.gain.exponentialRampToValueAtTime(.0001, t0 + dur);
      o.connect(g).connect(a.destination); o.start(t0); o.stop(t0 + dur + .05);
    }
    function noise(dur, vol = .15, freq = 3000, type = 'bandpass', delay = 0) {
      const a = ok(); if (!a) return;
      const t0 = a.currentTime + delay, buf = a.createBuffer(1, Math.ceil(a.sampleRate * dur), a.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = R() * 2 - 1;
      const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
      s.buffer = buf; f.type = type; f.frequency.value = freq; f.Q.value = 1;
      g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + .01); g.gain.exponentialRampToValueAtTime(.0001, t0 + dur);
      s.connect(f).connect(g).connect(a.destination); s.start(t0);
    }
    return {
      start() { noise(.03, .25, 5000, 'highpass'); noise(.03, .2, 5000, 'highpass', .08); tone(660, 990, .18, 'sine', .08, .14); },
      stop() { tone(880, 520, .25, 'triangle', .1); },
      erase() { for (let i = 0; i < 6; i++) noise(.07, .12, 900 + i * 60, 'bandpass', i * .07); },
      blip(f = 880) { tone(f, f * 1.01, .07, 'sine', .06); },
      soft() { tone(1200, 1210, .08, 'sine', .04); },
      flip() { noise(.12, .1, 2500, 'bandpass'); },
      scribble(n) { for (let i = 0; i < n; i++) noise(.05 + R() * .05, .05, 3000 + R() * 2000, 'bandpass', i * .09); },
      chime() { tone(880, 880, .5, 'sine', .1); tone(660, 660, .7, 'sine', .1, .35); },
      proctor() { for (let i = 0; i < 3; i++) tone(1000, 1000, .18, 'square', .05, i * .3); },
      fanfare() { [523, 659, 784, 1047].forEach((f, i) => tone(f, f, .45, 'triangle', .08, i * .1)); },
    };
  })();
  const soundBtn = $('#sound-btn');
  const syncSound = () => { soundBtn.textContent = state.sound ? '🔊' : '🔇'; };
  soundBtn.addEventListener('click', () => { state.sound = !state.sound; save(); syncSound(); sfx.blip(); });

  // ------------------------------------------------------------------ main loop
  let lastT = performance.now();
  function frame(nowP) {
    const dt = Math.min(.05, (nowP - lastT) / 1000); lastT = nowP;
    const lv = level(), t = lv.live ? nowP / 1000 : 2;
    render(Date.now());
    Object.values(ui).forEach(u => drawScope(u, t, !!state.timers[u.sub.id].startedAt));
    if (lv.live) drawFX(dt); else fctx.clearRect(0, 0, W, H);
    requestAnimationFrame(frame);
  }

  // ------------------------------------------------------------------ settings
  const modal = $('#settings');
  function openSettings(welcome) {
    $('#welcome').hidden = !welcome;
    renderSubjects(); renderAnimSeg();
    $('#set-date').value = state.testDate || ''; $('#set-goal').value = state.goal || ''; $('#set-daily').value = state.daily;
    modal.hidden = false;
  }
  function closeSettings() {
    state.subjects.forEach((c, i) => { c.name = c.name.trim() || `Subject ${i + 1}`; c.note = (c.note || '').trim(); });
    state.testDate = $('#set-date').value || null;
    const g = Math.round(+$('#set-goal').value / 10) * 10; state.goal = g >= 400 && g <= 1600 ? g : null;
    const d = Math.round(+$('#set-daily').value); state.daily = d >= 5 ? Math.min(720, d) : 60;
    save(); modal.hidden = true; buildCards(); renderHeader(); scheduleEvent();
  }
  function addSubject() {
    if (state.subjects.length >= MAX_SUBJECTS) return;
    const c = { id: uid(), name: '', note: '' };
    state.subjects.push(c); state.timers[c.id] = blankTimer(); save(); renderSubjects();
    const inputs = $('#subject-list').querySelectorAll('.name'); inputs[inputs.length - 1].focus();
  }
  function renderSubjects() {
    const list = $('#subject-list'); list.innerHTML = '';
    state.subjects.forEach((c, i) => {
      const row = document.createElement('div'); row.className = 'subj-row';
      row.innerHTML = `<span class="sw" style="background:${colorOf(i)}"></span>
        <input class="name" maxlength="28" placeholder="Subject (e.g. Algebra)" />
        <input class="note-in" maxlength="60" placeholder="Note (optional)" />
        <button class="up" title="Move up" ${i ? '' : 'disabled'}>↑</button>
        <button class="down" title="Move down" ${i < state.subjects.length - 1 ? '' : 'disabled'}>↓</button>
        <button class="del" title="Remove">✕</button>`;
      const [name, note] = row.querySelectorAll('input');
      name.value = c.name; note.value = c.note || '';
      name.addEventListener('input', () => { c.name = name.value; save(); });
      note.addEventListener('input', () => { c.note = note.value; save(); });
      name.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); i === state.subjects.length - 1 ? addSubject() : list.querySelectorAll('.name')[i + 1].focus(); } });
      row.querySelector('.up').addEventListener('click', () => move(i, -1));
      row.querySelector('.down').addEventListener('click', () => move(i, 1));
      const del = row.querySelector('.del');
      del.addEventListener('click', () => {
        const has = elapsed(state.timers[c.id], Date.now()) > 0;
        if (has && !del.classList.contains('arm')) { del.classList.add('arm'); del.textContent = 'Delete time?'; setTimeout(() => { del.classList.remove('arm'); del.textContent = '✕'; }, 3000); return; }
        state.subjects.splice(i, 1); delete state.timers[c.id]; save(); renderSubjects();
      });
      list.appendChild(row);
    });
    const add = $('#add-subject'); add.disabled = state.subjects.length >= MAX_SUBJECTS;
    add.textContent = add.disabled ? `Max ${MAX_SUBJECTS} subjects` : '+ Add subject';
  }
  function move(i, d) { const a = state.subjects; [a[i], a[i + d]] = [a[i + d], a[i]]; save(); renderSubjects(); }
  function renderAnimSeg() {
    $('#anim-seg').querySelectorAll('button').forEach(b => b.classList.toggle('sel', b.dataset.level === state.anim));
    $('#anim-desc').textContent = level().desc;
  }
  function applyAnim() { document.body.dataset.anim = state.anim; if (!level().live) { particles.length = rings.length = sketches.length = 0; } scheduleEvent(); }
  $('#anim-seg').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; state.anim = b.dataset.level; save(); applyAnim(); renderAnimSeg(); sfx.blip(660); });
  $('#add-subject').addEventListener('click', addSubject);
  $('#settings-btn').addEventListener('click', () => openSettings(false));
  $('#empty-add').addEventListener('click', () => { openSettings(false); if (!state.subjects.length) addSubject(); });
  $('#settings-close').addEventListener('click', closeSettings);
  $('#settings-done').addEventListener('click', closeSettings);
  modal.addEventListener('click', e => { if (e.target === modal) closeSettings(); });

  document.addEventListener('keydown', e => {
    if (!modal.hidden) { if (e.key === 'Escape') closeSettings(); return; }
    if (e.target.matches('input, textarea') || e.ctrlKey || e.metaKey || e.altKey) return;
    const n = parseInt(e.key, 10);
    if (n >= 1 && n <= 9 && state.subjects[n - 1]) toggle(state.subjects[n - 1].id);
    else if (e.key === 'm' || e.key === 'M') soundBtn.click();
    else if (e.key === 's' || e.key === 'S') openSettings(false);
    else if (e.key === 'p' || e.key === 'P') ptToggle();
    else if (e.code === 'Space') { e.preventDefault(); state.subjects.forEach(c => { if (state.timers[c.id].startedAt) stop(c.id); }); }
  });
  window.addEventListener('storage', e => { if (e.key === KEY && modal.hidden) { state = load(); syncSound(); applyAnim(); buildCards(); renderHeader(); } });
  window.addEventListener('resize', resize);
  setInterval(renderHeader, 60000);

  // ------------------------------------------------------------------ boot
  const firstRun = state.fresh;
  syncSound(); resize(); applyAnim(); buildCards(); renderHeader();
  requestAnimationFrame(frame);
  if (firstRun) { save(); openSettings(true); }
  else setTimeout(() => toast('Welcome back', state.testDate ? `${$('#days-left').textContent} until test day.` : 'Set your test date in settings (S).', '#2457c5'), 400);

  window.SATStopwatch = { fire: k => EVENTS[k] && EVENTS[k](), events: Object.keys(EVENTS) };
})();
