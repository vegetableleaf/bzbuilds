{
  const $ = (q, el = document) => el.querySelector(q), $$ = (q, el = document) => [...el.querySelectorAll(q)];
  const make = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
  const root = document.documentElement, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), smooth = x => { x = clamp(x); return x * x * (3 - 2 * x); };
  const { createScene, LOOK } = window.BZScene;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let calm = reduce.matches;
  root.classList.add('js');

  /* ---------- content that is easier to keep as data. Numbers are scene ids ---------- */
  const ALL = 7, FLAG = 'bz{every_structure_has_a_flaw}';
  const FLAWS = {
    0: ['Vacancy', 'One atom is missing from this crystal. Atoms move through a solid by hopping into gaps like this one.', 'Start'],
    1: ['Crack tip', 'Pull on the fabric and the load gathers at the end of the tear. That point decides when the whole piece lets go.', 'Composites'],
    2: ['Pore', 'A void trapped inside the print. Hot isostatic pressing uses heat and gas pressure to squeeze voids like this closed.', 'Metal'],
    3: ['Missing part', 'Every other site on the board has a component. A trained detector learns to box the one that doesn’t match.', 'Vision'],
    4: ['Overrated move', 'The policy scores this tile far higher than its neighbors. Paired tests are there to catch a model that plays like this.', 'ClashAI'],
    7: ['Stray via', 'A via on top of the NFC chip. I really did this once, and the design rule check caught it.', 'Hardware'],
    5: ['Open port', 'One host is still listening, and nobody set a password. That is all it takes to get in.', 'Security']
  };
  const PAGES = [['composites', 1, 'Composites'], ['metal', 2, 'Metal'], ['vision', 3, 'Vision'], ['clashai', 4, 'ClashAI'], ['hardware', 7, 'Hardware'], ['security', 5, 'Security'], ['about', 6, 'About']];
  const KIT = [
    ['Oc', 'Organic chemistry', 'lab', 1, 1], ['Wl', 'Wet lab', 'lab', 2, 1], ['Mp', 'Metal powders', 'lab', 2, 2], ['Pg', 'Pressurized gas', 'lab', 3, 1], ['Em', 'SEM coursework', 'lab', 3, 2], ['Cd', 'ChemDraw', 'lab', 4, 1], ['Av', 'Avogadro', 'lab', 4, 2],
    ['Lt', 'DMG-MORI LT-12', 'make', 4, 3], ['Hi', 'Hot isostatic press', 'make', 4, 4], ['Lc', 'CO₂ laser cutter', 'make', 4, 5], ['Sd', 'Soldering', 'make', 5, 1], ['Dp', 'Drill press', 'make', 5, 2], ['Bs', 'Band saw', 'make', 5, 3], ['On', 'Onshape', 'make', 5, 4], ['Ki', 'KiCad', 'make', 5, 5], ['Ee', 'EasyEDA', 'make', 5, 6],
    ['Pt', 'PyTorch', 'code', 2, 7], ['Yo', 'YOLOv11', 'code', 2, 8], ['Rl', 'PPO', 'code', 3, 6], ['Il', 'Imitation learning', 'code', 3, 7], ['Py', 'Python, learning', 'code', 4, 6], ['Gt', 'Git', 'code', 4, 7], ['Tx', 'LaTeX', 'code', 5, 7], ['As', 'Asymptote', 'code', 5, 8],
    ['Ka', 'Kali Linux', 'sec', 1, 9], ['Nm', 'nmap', 'sec', 2, 9], ['Sb', 'SMB', 'sec', 3, 8], ['Fp', 'FTP', 'sec', 3, 9], ['Vp', 'OpenVPN', 'sec', 4, 8], ['Vb', 'VirtualBox', 'sec', 4, 9]
  ];

  /* ---------- widgets: one function per data-w, run each time a page is mounted ---------- */
  let force = {}; // a widget can drive the scene behind it: { sceneId: progress }
  const svg = (t, a, x) => { const e = document.createElementNS('http://www.w3.org/2000/svg', t); for (const k in a) e.setAttribute(k, a[k]); if (x !== undefined) e.textContent = x; return e; };
  const WIDGETS = {
    table(table) {
      for (const [sym, name, g, r, c] of KIT) { const d = make('div', 'el'), b = make('b', '', sym); d.dataset.g = g; d.style.setProperty('--rc', `${r} / ${c}`); b.setAttribute('aria-hidden', 'true'); d.append(b, make('span', '', name)); table.append(d); }
      $$('.key button', table).forEach(b => b.onclick = () => {
        const on = b.getAttribute('aria-pressed') !== 'true';
        $$('.key button', table).forEach(o => o.setAttribute('aria-pressed', o === b && on));
        if (on) table.dataset.on = b.dataset.g; else delete table.dataset.on;
      });
    },

    // a dogbone sample stretches, thins, then breaks; the curve is drawn as it goes
    pull(el) {
      const bone = $('.bone', el), curve = $('.curve', el), input = $('input', el), again = $('button', el), note = $('.note', el), rest = note.textContent, BREAK = 84;
      const force01 = s => { const x = s / BREAK; return .12 * x + .88 * x * x * (1.6 - .6 * x); };
      const half = (side, L, w, gap, jag) => { // one half of the sample, drawn from its grip to the middle
        const d = side, c = 310 + d * gap, x0 = 310 + d * (L + 92), x1 = 310 + d * (L + 34), x2 = 310 + d * L, edge = jag ? [[0, -1], [9, -.55], [-5, -.2], [11, .15], [-3, .5], [6, 1]].map(([j, y]) => `L${c + j} ${85 + y * w}`).join('') : `L${c - d} ${85 - w}L${c - d} ${85 + w}`;
        return `M${x0} 40L${x1} 40C${x1 - d * 18} 40 ${x2 + d * 16} ${85 - w} ${x2} ${85 - w}${edge}L${x2} ${85 + w}C${x2 + d * 16} ${85 + w} ${x1 - d * 18} 130 ${x1} 130L${x0} 130Z`;
      };
      const a = svg('path', { style: 'fill:var(--accent)' }), b = svg('path', { style: 'fill:var(--accent)' }), grip = [0, 1].map(() => svg('rect', { y: 26, width: 46, height: 118, rx: 8, fill: '#e8ecea' })); bone.append(a, b, ...grip);
      curve.append(svg('path', { d: 'M46 12V190H606', fill: 'none', stroke: 'rgba(244,247,245,.4)' }), svg('text', { x: 606, y: 216, 'text-anchor': 'end', class: 'dim' }, 'Stretch'), svg('text', { x: 58, y: 24, class: 'dim' }, 'Force'));
      const line = svg('path', { style: 'fill:none;stroke:var(--accent)', 'stroke-width': 4, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }), dot = svg('circle', { r: 8, style: 'fill:var(--ink)' }); curve.append(line, dot);
      let broke = false;
      const X = s => 46 + s * 5.4, Y = f => 190 - f * 160;
      function draw() {
        const s = +input.value; if (s >= BREAK) broke = true;
        const u = Math.min(s, BREAK) / 100, L = 96 + u * 92, w = 27 * (1 - .34 * u), gap = broke ? 10 + (s - BREAK > 0 ? (s - BREAK) * .9 : 0) : 0;
        a.setAttribute('d', half(-1, L, w, gap, broke)); b.setAttribute('d', half(1, L, w, gap, broke));
        grip[0].setAttribute('x', 310 - L - 104); grip[1].setAttribute('x', 310 + L + 58);
        const top = Math.min(s, BREAK); let d = 'M46 190'; for (let i = 0; i <= top; i += 2) d += `L${X(i).toFixed(1)} ${Y(force01(i)).toFixed(1)}`; d += `L${X(top)} ${Y(force01(top))}`;
        if (broke) d = d.slice(0, d.lastIndexOf('L')) + `L${X(BREAK)} ${Y(1)}L${X(BREAK + 2)} 186L${X(Math.max(s, BREAK + 2))} 186`;
        line.setAttribute('d', d); dot.setAttribute('cx', broke ? X(Math.max(s, BREAK + 2)) : X(top)); dot.setAttribute('cy', broke ? 186 : Y(force01(top)));
        again.hidden = !broke; input.disabled = broke && s >= 100; note.textContent = broke ? 'It broke in the narrow middle, where a dogbone is meant to break. Illustration only.' : rest;
        input.setAttribute('aria-valuetext', broke ? 'Broken' : s + ' percent'); force[1] = .1 + s / 100 * .72; kick();
      }
      input.oninput = () => { if (broke && +input.value < BREAK) input.value = BREAK; draw(); };
      again.onclick = () => { broke = false; input.disabled = false; input.value = 0; draw(); input.focus(); };
      draw(); delete force[1]; // let the page scroll drive the scene until the slider moves
    },

    // voids in a slice of metal shrink as heat and pressure rise
    hip(el) {
      const s = $('svg', el), input = $('input', el), note = $('.note', el), rest = note.textContent;
      s.append(svg('rect', { x: 20, y: 20, width: 580, height: 280, rx: 16, fill: '#c9702a' }));
      for (let i = 1; i < 9; i++) s.append(svg('path', { d: `M20 ${20 + i * 31}H600`, stroke: 'rgba(40,14,2,.28)', 'stroke-width': 2 }));
      const V = [[92, 74, 21], [170, 196, 30], [236, 96, 14], [300, 238, 18], [330, 142, 34], [420, 78, 24], [446, 214, 15], [520, 150, 27], [548, 258, 12], [120, 262, 13], [392, 268, 10], [260, 172, 9]].map(([x, y, r], n) => {
        const p = []; for (let i = 0; i < 9; i++) { const t = i / 9 * 6.283, k = 1 + .26 * Math.sin(i * 2.4 + n * 1.7); p.push([Math.cos(t) * r * k * 1.15, Math.sin(t) * r * k * .85]); }
        const e = svg('path', { fill: '#180802' }); s.append(e); return { x, y, r, p, e };
      });
      const arrows = [[310, 4, 0], [310, 316, 180], [6, 160, 270], [614, 160, 90]].map(([x, y, a]) => { const e = svg('path', { d: 'M-16 -10L0 10L16 -10Z', style: 'fill:var(--ink)', transform: `translate(${x} ${y}) rotate(${a})` }); s.append(e); return e; });
      const glow = svg('rect', { x: 20, y: 20, width: 580, height: 280, rx: 16, fill: '#ffd36b', opacity: 0 }); s.insertBefore(glow, V[0].e);
      input.oninput = () => {
        const v = input.value / 100; let left = 0;
        V.forEach(({ x, y, r, p, e }) => { const k = Math.pow(clamp(1 - v * (1.02 + .5 * (1 - r / 34))), .8); if (k > .03) left++; e.setAttribute('d', 'M' + p.map(q => `${(x + q[0] * k).toFixed(1)} ${(y + q[1] * k).toFixed(1)}`).join('L') + 'Z'); });
        glow.setAttribute('opacity', (v * .5).toFixed(2)); arrows.forEach(a => a.setAttribute('opacity', (.2 + .8 * v).toFixed(2)));
        note.textContent = v === 0 ? rest : left ? `${left} of ${V.length} voids still open. Illustration only.` : 'All closed. Illustration only.'; input.setAttribute('aria-valuetext', left + ' voids open');
      };
      input.oninput(); note.textContent = rest;
    },

    // find the odd component on a drawn board
    spot(el) {
      const grid = $('.grid', el), score = $('.score', el), COLS = 6, ROWS = 4; let round = 0, miss = 0;
      const part = kind => {
        const s = svg('svg', { viewBox: '0 0 60 60', 'aria-hidden': 'true' });
        s.append(svg('path', { d: kind === 'wire' ? 'M0 30H9M21 30H39M51 30H60' : 'M0 30H60', stroke: '#7ea6ff', 'stroke-width': 3 }));
        const g = svg('g', kind === 'turn' ? { transform: 'rotate(17 30 30)' } : {}); s.append(g);
        g.append(svg('rect', { x: 13, y: 16, width: 34, height: 28, rx: 3, fill: '#4a78e8' }));
        if (kind !== 'gone') g.append(svg('rect', { x: 21, y: 22, width: 18, height: 16, rx: 2, fill: '#dfe9ff' }), svg('path', { d: 'M13 24H21M13 36H21M39 24H47M39 36H47', stroke: '#dfe9ff', 'stroke-width': 2 }));
        return s;
      };
      const WHAT = { gone: 'a missing part', turn: 'a rotated part', wire: 'a broken trace' }, kinds = Object.keys(WHAT); let last = -1;
      function deal() {
        round++; grid.textContent = ''; let at; do at = Math.random() * COLS * ROWS | 0; while (at === last); last = at; const kind = kinds[(round - 1) % 3];
        for (let i = 0; i < COLS * ROWS; i++) {
          const b = make('button'); b.type = 'button'; b.setAttribute('aria-label', `Part, row ${(i / COLS | 0) + 1}, column ${i % COLS + 1}${i === at ? ', looks different' : ''}`); b.append(part(i === at ? kind : 'ok'));
          b.onclick = () => {
            if (grid.dataset.done) return;
            if (i !== at) { miss++; b.classList.add('no'); score.textContent = `That one is fine. ${miss} wrong so far`; return; }
            grid.dataset.done = 1; b.classList.add('hit'); score.textContent = `Found ${WHAT[kind]}`; next.hidden = false;
          };
          grid.append(b);
        }
        delete grid.dataset.done; next.hidden = true; score.textContent = `Round ${round}`;
      }
      const next = make('button', 'btn', 'Next board'); next.type = 'button'; next.onclick = () => { deal(); $('button', grid).focus({ preventScroll: true }); }; score.after(next); deal();
    },

    pad(el) {
      const out = $('.oled', el), keys = $('.keys', el), B = [];
      const press = n => { out.textContent = n; const b = B[n - 1]; b.classList.add('down'); setTimeout(() => b.classList.remove('down'), 130); };
      for (let n = 1; n <= 8; n++) { const b = make('button', '', n); b.type = 'button'; b.onclick = () => press(n); keys.append(b); B.push(b); }
      const onKey = e => { if (/^[1-8]$/.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) press(+e.key); };
      addEventListener('keydown', onKey); return () => removeEventListener('keydown', onKey);
    },

    trophies(el) {
      const D = [['Start', 11816], ['Oct 15', 12427], ['Oct 17', 13063], ['Oct 23', 14060]];
      const draw = () => {
        const W = Math.max(280, el.clientWidth || 600), H = 300, l = 62, r = 34, X = i => l + 26 + i * (W - l - r - 26) / 3, Y = v => 262 - (v - 11500) / 3000 * 226;
        const s = svg('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'Trophies: ' + D.map(d => d.join(' ')).join(', ') });
        for (const g of [12000, 13000, 14000]) s.append(svg('path', { d: `M${l} ${Y(g)}H${W - 6}`, stroke: 'rgba(244,247,245,.16)' }), svg('text', { x: l - 10, y: Y(g) + 5, 'text-anchor': 'end', class: 'dim' }, g.toLocaleString('en-US')));
        s.append(svg('path', { d: 'M' + D.map((d, i) => `${X(i)} ${Y(d[1])}`).join('L'), style: 'fill:none;stroke:var(--accent)', 'stroke-width': 3, 'stroke-linejoin': 'round' }));
        D.forEach((d, i) => { s.append(svg('circle', { cx: X(i), cy: Y(d[1]), r: 7, style: 'fill:var(--accent);stroke:#04120d;stroke-width:3px' }), svg('text', { x: X(i), y: Y(d[1]) - 16, 'text-anchor': i === 3 ? 'end' : 'middle', dx: i === 3 ? 14 : 0, style: 'font-weight:700' }, d[1].toLocaleString('en-US')), svg('text', { x: X(i), y: 288, 'text-anchor': 'middle', class: 'dim' }, d[0])); });
        el.replaceChildren(s);
      };
      const ro = new ResizeObserver(draw); ro.observe(el); draw(); return () => ro.disconnect();
    },
    ranked(el) {
      const ul = make('ul', 'bars');
      for (const [n, m, v] of [['CLX', 233, 48.1], ['CLXIII', 629, 32.7], ['CLXV', 150, 34.7], ['CLXVI', 150, 42.7]]) { const li = make('li'), a = make('span', '', n), t = make('span', 'track'); a.append(make('small', '', m + ' matches')); const b = make('i'), e = make('em', '', v + '%'); b.style.width = (v / .6).toFixed(2) + '%'; b.append(e); t.append(b); li.append(a, t); ul.append(li); }
      const h = make('p', 'half'); h.append(make('span', '', 'half of games')); el.append(ul, h);
    },

    term(el) {
      const out = $('#out', el), form = $('#cmd', el), input = $('#in', el);
      const HOSTS = {
        meow: ['23/tcp', 'telnet', 'Telnet accepted a login it should not have.', 'No writeup yet.'],
        fawn: ['21/tcp', 'ftp', 'Anonymous FTP login was switched on.', 'Fix: turn off anonymous access, or move to SFTP. Writeup done.'],
        dancing: ['445/tcp', 'microsoft-ds', 'An SMB share opened without a password.', 'Fix: restrict anonymous access to shares and enforce SMB signing. Writeup done.'],
        redeemer: ['6379/tcp', 'redis', 'Redis answered without asking who I was.', 'No writeup yet.']
      };
      const say = (s, c) => { out.append(make('p', c, s)); out.scrollTop = out.scrollHeight; };
      const CMDS = {
        help: () => say('nmap <machine>   scan meow, fawn, dancing or redeemer\nls               list the pages of this site\ncd <page>        open one\nwhoami           about me\nflag             check the hunt\nclear            empty the screen'),
        whoami: () => say('Benjamin Zhu. Materials science student, learning security.'),
        ls: () => say(['home', ...PAGES.map(p => p[0])].join('  ')),
        cd: a => { const p = !a || a === '~' || a === 'home' ? 'index' : (PAGES.find(p => p[0] === a) || [])[0]; if (!p) return say('No page called ' + a + '. Try ls.'); if (p === page) return say('You are already here.'); say('Opening ' + (a || 'home')); go(new URL(p + '.html', document.baseURI)); },
        flag: () => say(found.size === ALL ? FLAG : `${found.size} of ${ALL} flaws found. Keep looking.`),
        clear: () => { out.textContent = ''; },
        sudo: () => say('Nice try.'),
        nmap: a => { const h = Object.hasOwn(HOSTS, a || '') && HOSTS[a]; if (!h) return say('Which machine? meow, fawn, dancing or redeemer.'); say('PORT      STATE  SERVICE'); say(h[0].padEnd(10) + 'open   ' + h[1], 'o'); say(h[2]); say(h[3]); }
      };
      const run = line => { line = line.trim(); if (!line) return; say('$ ' + line, 'c'); const [c, a] = line.toLowerCase().split(/\s+/); Object.hasOwn(CMDS, c) ? CMDS[c](a) : say('Command not found: ' + c + '. Try help.'); };
      form.addEventListener('submit', e => { e.preventDefault(); run(input.value); input.value = ''; });
      $$('.chips button', el).forEach(b => b.onclick = () => run(b.textContent));
    }
  };

  /* ---------- photos ---------- */
  const box = $('#box');
  $('.x', box).onclick = () => box.close();
  box.addEventListener('click', e => { if (e.target === box) box.close(); });
  function enlarge(f) {
    const img = $('img', f), vid = $('video', f), hold = make(img ? 'button' : 'div', 'media'), cap = $('figcaption', f); (img || vid).replaceWith(hold); hold.append(img || vid);
    if (img) { hold.type = 'button'; hold.setAttribute('aria-label', 'Enlarge photo: ' + img.alt); hold.onclick = () => { const b = $('img', box); b.src = img.src; b.alt = img.alt; $('p', box).textContent = cap ? cap.textContent : ''; box.showModal(); }; }
  }
  function reels(main) {
    $$('.reel', main).forEach(reel => {
      const wrap = make('div', 'reelwrap rv'), arrows = make('div', 'arrows');
      reel.replaceWith(wrap); wrap.append(arrows, reel); reel.tabIndex = 0; reel.setAttribute('role', 'region'); reel.setAttribute('aria-label', reel.dataset.label);
      const step = d => reel.scrollBy({ left: d * reel.clientWidth * .7, behavior: calm ? 'auto' : 'smooth' });
      [['←', 'Previous photos', -1], ['→', 'Next photos', 1]].forEach(([t, l, d]) => { const b = make('button', '', t); b.type = 'button'; b.setAttribute('aria-label', l); b.onclick = () => step(d); arrows.append(b); });
      reel.addEventListener('keydown', e => { if (e.target === reel && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { e.preventDefault(); step(e.key === 'ArrowRight' ? 1 : -1); } });
    });
    $$('.reel figure,.row figure', main).forEach(enlarge);
  }

  /* ---------- mount: wire up whatever page is inside <main> ---------- */
  const core = $('.core'), canvas = $('#scene'), marker = $('#flaw'), fb = $('#fallback');
  let page = '', secs = [], ids = [], tops = [], intros = [], end = 0, letters = [], pulls = [], vids = [], rail = [], undo = [], now = -1, hasEnd = false;
  let W = 1, H = 1, y = scrollY;
  function mount() {
    undo.forEach(f => f()); undo = []; force = {};
    const main = $('#main'); page = main.dataset.page === 'home' ? 'index' : main.dataset.page;
    secs = $$('[data-scene]', main); ids = secs.map(s => +s.dataset.scene); hasEnd = !!$('.end', main); now = -1;
    reels(main);
    $$('[data-w]', main).forEach(e => { const u = WIDGETS[e.dataset.w](e); if (u) undo.push(u); });

    vids = $$('video[data-src]', main);
    const vidWatch = new IntersectionObserver(es => es.forEach(({ target: v, isIntersecting: on }) => {
      v.near = on; if (on && !v.src) v.src = v.dataset.src;
      if (on && !calm) v.play().catch(() => {}); else v.pause();
    }), { rootMargin: '150px' });
    vids.forEach(v => { v.muted = true; v.controls = calm; vidWatch.observe(v); }); undo.push(() => { vidWatch.disconnect(); vids.forEach(v => v.pause()); });

    $$('.facts li,.line,.term,.side,.table,.who,.demo,.row>*,.show>*,.duo>*,.peek>*,.stats li,.ports li,.hosts li,.defs div,.log li,.time li,blockquote,.foot', main).forEach(e => { if (e.closest('.reel')) return; e.classList.add('rv'); e.style.setProperty('--d', [...e.parentNode.children].indexOf(e) % 4); });
    $$('.line li', main).forEach(e => e.style.setProperty('--n', [...e.parentNode.children].indexOf(e)));
    const seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    $$('.rv', main).forEach(e => seen.observe(e)); undo.push(() => seen.disconnect());

    letters = []; // the name on the home page: each letter widens under the pointer
    $$('h1 .name', main).forEach(n => { const t = n.textContent; n.textContent = ''; for (const c of t) { const s = make('span', '', c); n.append(s); letters.push({ s, w: 50, x: 0, y: 0 }); } });
    pulls = $$('.pull', main).map(s => ({ s, w: 0, top: 0, max: s.closest('.end') ? 122 : 92 }));

    $$('.tilt', main).forEach(b => {
      b.addEventListener('pointermove', e => { if (calm) return; const r = b.getBoundingClientRect(); b.style.setProperty('--tx', ((e.clientX - r.left) / r.width * 2 - 1).toFixed(2)); b.style.setProperty('--ty', (1 - (e.clientY - r.top) / r.height * 2).toFixed(2)); });
      b.addEventListener('pointerleave', () => { b.style.removeProperty('--tx'); b.style.removeProperty('--ty'); });
    });

    // rail: a core sample. On the home page it jumps to sections, elsewhere to pages
    const items = page === 'index' ? secs.map((s, i) => ['#' + s.id, ids[i], s.dataset.name]) : PAGES.map(p => [p[0] + '.html', p[1], p[2]]);
    core.textContent = ''; rail = items.map(([href, id, name]) => { const a = make('a'); a.href = href; a.dataset.id = id; a.style.setProperty('--c', LOOK[id].dot); a.setAttribute('aria-label', name); a.title = name; core.append(a); return a; });
    $$('#nav a').forEach(a => a.dataset.p === page ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
    showFlag(); measure();
  }

  /* ---------- moving between pages without dropping the scene ---------- */
  let trans = null, going = 0;
  const web = /^https?:$/.test(location.protocol), spots = new Map();
  let here = web ? new URL(location.href) : null;
  const isPage = u => web && u.origin === location.origin && /\/([a-z]+(\.html)?)?$/.test(u.pathname);
  const bare = u => u.pathname.replace(/(index)?\.html$/, '');
  async function go(url, back) {
    if (!isPage(url)) { location.href = url; return; }
    const turn = ++going, main = $('#main'), from = current(); openMenu(false); hideCard(); spots.set(bare(here), scrollY);
    main.classList.add('out');
    let doc;
    try {
      const [r] = await Promise.all([fetch(url.pathname + url.search), new Promise(f => setTimeout(f, calm ? 0 : 280))]);
      if (!r.ok) throw 0; doc = new DOMParser().parseFromString(await r.text(), 'text/html'); if (!$('#main', doc)) throw 0;
    } catch (e) { location.href = url; return; }
    if (turn !== going) return;
    const fresh = document.importNode($('#main', doc), true); fresh.classList.add('pre'); fresh.tabIndex = -1; main.replaceWith(fresh); document.title = doc.title;
    if (!back) try { history.pushState(null, '', /(^|\.)bzbuilds\.net$/.test(url.hostname) ? bare(url) + url.hash : url); } catch (e) {}
    here = url; mount();
    const at = url.hash && document.getElementById(url.hash.slice(1)), to = at ? at.getBoundingClientRect().top + scrollY : back ? spots.get(bare(url)) || 0 : 0;
    scrollTo({ top: to, behavior: 'instant' }); y = to; now = -1;
    const next = current(); trans = from === next || calm ? null : { from, m: 0 };
    void fresh.offsetWidth; fresh.classList.remove('pre'); fresh.focus({ preventScroll: true }); kick();
  }
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]'); if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target || !web) return;
    const u = new URL(a.getAttribute('href'), document.baseURI); if (!isPage(u)) return;
    if (bare(u) === bare(here)) { if (!u.hash) { e.preventDefault(); openMenu(false); scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }); } return; }
    e.preventDefault(); go(u);
  });
  if (web) { try { history.scrollRestoration = 'manual'; } catch (e) {} addEventListener('popstate', () => { const u = new URL(location.href); if (bare(u) !== bare(here)) go(u, true); else here = u; }); }
  const menu = $('#menu');
  function openMenu(v) { root.classList.toggle('open', v); menu.setAttribute('aria-expanded', v); menu.textContent = v ? 'Close' : 'Menu'; }
  menu.onclick = () => openMenu(!root.classList.contains('open'));

  /* ---------- scene and scroll ---------- */
  let gl = null, scene = null, q = Math.min(devicePixelRatio || 1, 2), mx = 0, my = 0, px = 0, py = 0, mouse = false, mX = -1e4, mY = -1e4;
  const small = matchMedia('(max-width: 860px)').matches || (navigator.hardwareConcurrency || 8) < 4;
  function boot3D() {
    try { gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance' }); scene = gl && createScene(gl, { count: small ? 7000 : 14000 }); } catch (e) { scene = null; }
    root.classList.toggle('flat', !scene);
  }
  boot3D();
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); scene = null; root.classList.add('flat'); });
  canvas.addEventListener('webglcontextrestored', () => { boot3D(); size(); });

  const absTop = e => e.getBoundingClientRect().top + scrollY;
  function size() { W = root.clientWidth; H = innerHeight; canvas.width = Math.round(W * q); canvas.height = Math.round(H * q); measure(); }
  function measure() {
    tops = secs.map(absTop); intros = secs.map(s => ($('.intro', s) || s).offsetHeight); end = root.scrollHeight;
    pulls.forEach(p => p.top = absTop(p.s));
    letters.forEach(l => { const r = l.s.getBoundingClientRect(); l.x = r.left + r.width / 2; l.y = r.top + scrollY + r.height / 2; });
    kick();
  }
  addEventListener('resize', size); new ResizeObserver(measure).observe(document.body);
  document.fonts && document.fonts.ready.then(measure);
  addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; mouse = true; mX = e.clientX; mY = e.clientY; mx = mX / W * 2 - 1; my = 1 - mY / H * 2; }, { passive: true });
  document.addEventListener('pointerleave', () => { mouse = false; mX = mY = -1e4; mx = my = 0; });
  addEventListener('scroll', () => kick(), { passive: true });

  const found = new Set(); try { JSON.parse(localStorage.getItem('bz-flaws') || '[]').forEach(n => FLAWS[n] && found.add(n)); } catch (e) {}
  let last = 0, t = 0, queued = false, settled = false, slow = 0, frames = 0, spot = null;
  function kick() { if (!queued) { queued = true; requestAnimationFrame(frame); } }
  // which two sections are on stage, and how far between them
  function stage() {
    const c = y + H * .5; let i = 0; while (i < tops.length - 1 && c > tops[i + 1] - H * .38) i++;
    let m = 0; if (i > 0 && c < tops[i] + H * .38) { m = (c - (tops[i] - H * .38)) / (H * .76); i--; }
    if (calm) { if (m > .5) i++; m = 0; }
    return [c, i, m];
  }
  function current() { const [, i, m] = stage(); return ids[m > .5 ? i + 1 : i]; }

  function frame(ts) {
    queued = false;
    const dt = Math.min(.05, (ts - last) / 1000 || .016);
    if (!settled && t > 2) { settled = true; measure(); } // letters have finished stretching, so note where they ended up
    if (last && !calm && ts - last < 400) { frames++; slow += ts - last; if (frames === 50) { if (slow / 50 > 26 && q > .8) { q = Math.max(.75, q * .75); canvas.width = Math.round(W * q); canvas.height = Math.round(H * q); } frames = slow = 0; } }
    last = ts; if (!calm) t += dt;
    const k = calm ? 1 : 1 - Math.exp(-dt * 7), target = scrollY; y += (target - y) * k; if (Math.abs(target - y) < .3) y = target;
    px += ((mouse ? mx : 0) - px) * (calm ? 1 : k * .6); py += ((mouse ? my : 0) - py) * (calm ? 1 : k * .6);

    let [c, i, m] = stage();
    const local = {}; ids.forEach((id, n) => { const v = calm ? .45 : clamp((c - tops[n]) / (H * 1.25), 0, 1.3); if (!(id in local) || n === i) local[id] = v; }); Object.assign(local, force);
    const into = (c - tops[i] - intros[i]) / (H * .5), next = tops[i + 1] === undefined ? end : tops[i + 1];
    let dim = !$('.intro', secs[i]) ? 1 : 1 - (W < 860 ? .76 : .66) * smooth(into + .3) * smooth((next - c) / (H * .45));
    if (m > 0) dim = Math.max(dim, smooth(m * 3)); if (hasEnd && i === secs.length - 1) dim = 1 - .6 * smooth(into + .3) * smooth((end - H * 1.25 - y) / (H * .5));

    const at = m > .5 ? i + 1 : i, id = ids[at];
    if (at !== now) {
      now = at; root.style.setProperty('--accent', LOOK[id].accent); root.style.setProperty('--base', LOOK[id].base); $('meta[name=theme-color]').content = LOOK[id].base;
      rail.forEach((a, n) => (page === 'index' ? n === at : a.getAttribute('href') === page + '.html') ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
      if (!scene) fb.style.backgroundImage = `url(media/scene-${id}.webp)`;
    }

    let A = ids[i], B = ids[Math.min(i + 1, ids.length - 1)], mm = m;
    if (trans) { trans.m += dt / 1.15; if (trans.m >= 1) trans = null; else { B = id; A = trans.from; mm = smooth(trans.m); dim = 1; if (!(A in local)) local[A] = .45; } }
    if (scene) spot = scene.render({ w: W, h: H, dpr: q, t, i: A, j: mm > 0 ? B : A, m: mm, local, px, py, touch: mouse && !calm, dim, still: calm, boot: calm ? 0 : Math.pow(clamp(1 - t / 2.2), 2) });
    // the marker rides on the flaw, only while the structure is clear of the text blocks
    const show = spot && FLAWS[A] && mm < .08 && dim > .72 && t > (calm ? -1 : 1.6) && spot[1] > 70 && spot[1] < H - 30 && spot[0] > 20 && spot[0] < W - 20;
    if (show) { marker.hidden = false; marker.style.transform = `translate(${spot[0].toFixed(1)}px,${spot[1].toFixed(1)}px)`; marker.dataset.n = A; marker.classList.toggle('got', found.has(A)); marker.classList.toggle('flip', spot[0] > W - 210); marker.setAttribute('aria-label', 'Inspect the flaw in this scene'); }
    else if (!marker.hidden && document.activeElement !== marker) marker.hidden = true;

    // type under tension
    if (letters.length && y < H * 1.2) for (const l of letters) {
      const d = Math.hypot(l.x - mX, l.y - y - mY), want = calm ? 118 : 118 + 30 * Math.exp(-((d / (W * .11)) ** 2)) + 14 * clamp(y / H);
      const w = l.w + (want - l.w) * (calm ? 1 : k * .9); if (Math.abs(w - l.w) > .15) { l.w = w; l.s.style.fontStretch = w.toFixed(1) + '%'; }
    }
    for (const p of pulls) { const v = (p.top - y) / H; if (v < -.3 || v > 1.2) continue; const w = calm ? p.max : 50 + (p.max - 50) * smooth((1.02 - v) / .62); if (Math.abs(w - p.w) > .2) { p.w = w; p.s.style.fontStretch = w.toFixed(1) + '%'; } }
    if (!calm) kick();
  }

  const mo = $('#motion');
  function setCalm(v) { calm = v; root.classList.toggle('calm', v); mo.setAttribute('aria-pressed', v); mo.textContent = v ? 'Play motion' : 'Pause motion'; vids.forEach(x => { x.controls = v; if (v) x.pause(); else if (x.near) x.play().catch(() => {}); }); last = 0; kick(); }
  mo.onclick = () => setCalm(!calm); reduce.addEventListener('change', e => setCalm(e.matches));

  /* ---------- flaw hunt ---------- */
  const card = $('#flawcard');
  function showCard(h, p) { card.hidden = true; $('h2', card).textContent = h; $('p', card).textContent = p; void card.offsetWidth; card.hidden = false; $('#found').setAttribute('aria-expanded', 'true'); }
  function hideCard() { card.hidden = true; $('#found').setAttribute('aria-expanded', 'false'); }
  function showFlag() { $('#count').textContent = found.size; $('#found').classList.toggle('all', found.size === ALL); const f = $('#flag'); if (f && found.size === ALL) { f.textContent = FLAG; f.classList.add('won'); } }
  $('.x', card).onclick = hideCard;
  marker.onclick = () => {
    const n = +marker.dataset.n, fresh = !found.has(n); found.add(n); try { localStorage.setItem('bz-flaws', JSON.stringify([...found])); } catch (e) {}
    showCard(FLAWS[n][0], FLAWS[n][1] + (fresh && found.size === ALL ? ' That was the last one. Your flag: ' + FLAG : '')); showFlag(); kick();
  };
  $('#found').onclick = () => {
    if (!card.hidden) return hideCard();
    const left = [0, 1, 2, 3, 4, 7, 5].filter(i => !found.has(i)).map(i => FLAWS[i][2]);
    showCard(left.length ? `${found.size} of ${ALL} found` : 'All seven found', left.length ? 'Still hidden in: ' + left.join(', ') + '. Look for the ring on the structure behind each title.' : 'Flag: ' + FLAG);
  };
  addEventListener('keydown', e => { if (e.key === 'Escape') { hideCard(); openMenu(false); } });

  mount(); size(); if (calm) setCalm(true); kick();
}
