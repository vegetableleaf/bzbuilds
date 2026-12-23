{
  const $ = (q, el = document) => el.querySelector(q), $$ = (q, el = document) => [...el.querySelectorAll(q)];
  const root = document.documentElement, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), smooth = x => { x = clamp(x); return x * x * (3 - 2 * x); };
  const { createScene, LOOK } = window.BZScene;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let calm = reduce.matches;
  root.classList.add('js');

  /* ---------- content that is easier to keep as data ---------- */
  const FLAWS = [
    ['Vacancy', 'One atom is missing from this crystal. Atoms move through a solid by hopping into gaps like this one.'],
    ['Crack tip', 'Pull on the fabric and the load gathers at the end of the tear. That point decides when the whole piece lets go.'],
    ['Pore', 'A void trapped inside the print. Hot isostatic pressing uses heat and gas pressure to squeeze voids like this closed.'],
    ['Missing part', 'Every other site on the board has a component. A trained detector learns to box the one that doesn’t match.'],
    ['Overrated move', 'The policy scores this tile far higher than its neighbors. Paired tests are there to catch a model that plays like this.'],
    ['Open port', 'One host is still listening, and nobody set a password. That is all it takes to get in.']
  ];
  const KIT = [
    ['Oc', 'Organic chemistry', 'lab', 1, 1], ['Wl', 'Wet lab', 'lab', 2, 1], ['Mp', 'Metal powders', 'lab', 2, 2], ['Pg', 'Pressurized gas', 'lab', 3, 1], ['Em', 'SEM coursework', 'lab', 3, 2], ['Cd', 'ChemDraw', 'lab', 4, 1], ['Av', 'Avogadro', 'lab', 4, 2],
    ['Lt', 'DMG-MORI LT-12', 'make', 4, 3], ['Hi', 'Hot isostatic press', 'make', 4, 4], ['Lc', 'CO₂ laser cutter', 'make', 4, 5], ['Sd', 'Soldering', 'make', 5, 1], ['Dp', 'Drill press', 'make', 5, 2], ['Bs', 'Band saw', 'make', 5, 3], ['On', 'Onshape', 'make', 5, 4], ['Ki', 'KiCad', 'make', 5, 5], ['Ee', 'EasyEDA', 'make', 5, 6],
    ['Pt', 'PyTorch', 'code', 2, 7], ['Yo', 'YOLOv11', 'code', 2, 8], ['Rl', 'PPO', 'code', 3, 6], ['Il', 'Imitation learning', 'code', 3, 7], ['Py', 'Python, learning', 'code', 4, 6], ['Gt', 'Git', 'code', 4, 7], ['Tx', 'LaTeX', 'code', 5, 7], ['As', 'Asymptote', 'code', 5, 8],
    ['Ka', 'Kali Linux', 'sec', 1, 9], ['Nm', 'nmap', 'sec', 2, 9], ['Sb', 'SMB', 'sec', 3, 8], ['Fp', 'FTP', 'sec', 3, 9], ['Vp', 'OpenVPN', 'sec', 4, 8], ['Vb', 'VirtualBox', 'sec', 4, 9]
  ];
  const table = $('#table');
  for (const [sym, name, g, r, c] of KIT) {
    const d = document.createElement('div'); d.className = 'el'; d.dataset.g = g; d.style.setProperty('--rc', `${r} / ${c}`);
    const b = document.createElement('b'), s = document.createElement('span'); b.textContent = sym; b.setAttribute('aria-hidden', 'true'); s.textContent = name; d.append(b, s); table.append(d);
  }
  $$('.key button').forEach(b => b.addEventListener('click', () => {
    const on = b.getAttribute('aria-pressed') !== 'true';
    $$('.key button').forEach(o => o.setAttribute('aria-pressed', o === b && on));
    if (on) table.dataset.on = b.dataset.g; else delete table.dataset.on;
  }));

  /* ---------- photo reels ---------- */
  const box = $('#box');
  $$('.reel').forEach(reel => {
    const wrap = document.createElement('div'), arrows = document.createElement('div'); wrap.className = 'reelwrap rv'; arrows.className = 'arrows';
    reel.replaceWith(wrap); wrap.append(arrows, reel); reel.tabIndex = 0; reel.setAttribute('role', 'region'); reel.setAttribute('aria-label', reel.dataset.label);
    const step = d => reel.scrollBy({ left: d * reel.clientWidth * .7, behavior: calm ? 'auto' : 'smooth' });
    [['←', 'Previous photos', -1], ['→', 'Next photos', 1]].forEach(([t, l, d]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.setAttribute('aria-label', l); b.onclick = () => step(d); arrows.append(b); });
    reel.addEventListener('keydown', e => { if (e.target === reel && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { e.preventDefault(); step(e.key === 'ArrowRight' ? 1 : -1); } });
    $$('figure', reel).forEach(f => {
      const img = $('img', f), vid = $('video', f), hold = document.createElement(img ? 'button' : 'div'); hold.className = 'media'; (img || vid).replaceWith(hold); hold.append(img || vid);
      if (img) { hold.type = 'button'; hold.setAttribute('aria-label', 'Enlarge photo: ' + img.alt); hold.onclick = () => { const b = $('img', box); b.src = img.src; b.alt = img.alt; $('p', box).textContent = $('figcaption', f).textContent; box.showModal(); }; }
    });
  });
  $('.x', box).onclick = () => box.close();
  box.addEventListener('click', e => { if (e.target === box) box.close(); });
  const vids = $$('video[data-src]');
  const vidWatch = new IntersectionObserver(es => es.forEach(({ target: v, isIntersecting: on }) => {
    v.near = on; if (on && !v.src) v.src = v.dataset.src;
    if (on && !calm) v.play().catch(() => {}); else v.pause();
  }), { rootMargin: '150px' });
  vids.forEach(v => { v.muted = true; v.controls = calm; vidWatch.observe(v); });

  /* ---------- reveals ---------- */
  $$('.facts li,.line,.clash,.pair article,.term,.side,.table,.also article,.who').forEach(e => { e.classList.add('rv'); e.style.setProperty('--d', [...e.parentNode.children].indexOf(e) % 4); });
  $$('.line li').forEach(e => e.style.setProperty('--n', [...e.parentNode.children].indexOf(e)));
  const seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  $$('.rv').forEach(e => seen.observe(e));

  /* ---------- name: each letter widens under the pointer ---------- */
  const letters = [];
  $$('.name').forEach(n => { const t = n.textContent; n.textContent = ''; for (const c of t) { const s = document.createElement('span'); s.textContent = c; n.append(s); letters.push({ s, w: 50, x: 0, y: 0 }); } });
  const pulls = $$('.pull').map(s => ({ s, w: 0, top: 0, max: s.closest('.end') ? 122 : 92 }));

  /* ---------- scroll state ---------- */
  const secs = $$('[data-scene]'), links = $$('.bar nav a'), core = $('.core');
  const names = ['Start', 'Composites', 'Metal', 'Vision', 'Builds', 'Security', 'Skills'];
  secs.forEach((s, i) => { const a = document.createElement('a'); a.href = '#' + s.id; a.style.setProperty('--c', LOOK[i].dot); a.setAttribute('aria-label', names[i]); a.title = names[i]; core.append(a); });
  const rail = [...core.children];
  let W = 1, H = 1, tops = [], intros = [], end = 0, y = scrollY, now = -1;
  const canvas = $('#scene'), marker = $('#flaw'), fb = $('#fallback');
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
  function size() {
    W = root.clientWidth; H = innerHeight; canvas.width = Math.round(W * q); canvas.height = Math.round(H * q);
    measure();
  }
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

  const found = new Set(); let last = 0, t = 0, queued = false, settled = false, navKey = '', slow = 0, frames = 0, spot = null;
  function kick() { if (!queued) { queued = true; requestAnimationFrame(frame); } }

  function frame(ts) {
    queued = false;
    const dt = Math.min(.05, (ts - last) / 1000 || .016);
    if (!settled && t > 2) { settled = true; measure(); } // letters have finished stretching, so note where they ended up
    if (last && !calm && ts - last < 400) { frames++; slow += ts - last; if (frames === 50) { if (slow / 50 > 26 && q > .8) { q = Math.max(.75, q * .75); canvas.width = Math.round(W * q); canvas.height = Math.round(H * q); } frames = slow = 0; } }
    last = ts; if (!calm) t += dt;
    const k = calm ? 1 : 1 - Math.exp(-dt * 7), target = scrollY; y += (target - y) * k; if (Math.abs(target - y) < .3) y = target;
    px += ((mouse ? mx : 0) - px) * (calm ? 1 : k * .6); py += ((mouse ? my : 0) - py) * (calm ? 1 : k * .6);

    // which two scenes are on stage, and how far between them
    const c = y + H * .5; let i = 0; while (i < tops.length - 1 && c > tops[i + 1] - H * .38) i++;
    let m = 0; if (i > 0 && c < tops[i] + H * .38) { m = (c - (tops[i] - H * .38)) / (H * .76); i--; }
    if (calm) { if (m > .5) i++; m = 0; }
    const local = tops.map(p => clamp((c - p) / (H * 1.25), 0, 1.3)); if (calm) local.fill(.45);
    const into = (c - tops[i] - intros[i]) / (H * .5), next = tops[i + 1] === undefined ? end : tops[i + 1];
    let dim = i === 0 ? 1 : 1 - (W < 860 ? .76 : .66) * smooth(into + .3) * smooth((next - c) / (H * .45));
    if (m > 0) dim = Math.max(dim, smooth(m * 3)); if (i === 6) dim = 1 - .6 * smooth(into + .3) * smooth((end - H * 1.25 - y) / (H * .5));

    const at = m > .5 ? i + 1 : i;
    if (at !== now) {
      now = at; root.style.setProperty('--accent', LOOK[at].accent); root.style.setProperty('--base', LOOK[at].base); $('meta[name=theme-color]').content = LOOK[at].base;
      rail.forEach((a, n) => n === at ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
      if (!scene) fb.style.backgroundImage = `url(media/scene-${at}.webp)`;
    }
    const here = secs[at].id, atEnd = y + H * 1.4 > end; if (navKey !== here + atEnd) { navKey = here + atEnd; links.forEach(a => (atEnd ? a.hash === '#contact' : a.hash === '#' + here) ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')); }

    if (scene) spot = scene.render({ w: W, h: H, dpr: q, t, i, m, local, px, py, touch: mouse && !calm, dim, still: calm, boot: calm ? 0 : Math.pow(clamp(1 - t / 2.2), 2) });
    // the marker rides on the flaw, only while the structure is clear of the text blocks
    const show = spot && m < .08 && dim > .72 && t > (calm ? -1 : 1.6) && spot[1] > 70 && spot[1] < H - 30 && spot[0] > 20 && spot[0] < W - 20;
    if (show) { marker.hidden = false; marker.style.transform = `translate(${spot[0].toFixed(1)}px,${spot[1].toFixed(1)}px)`; marker.dataset.n = i; marker.classList.toggle('got', found.has(i)); marker.classList.toggle('flip', spot[0] > W - 210); marker.setAttribute('aria-label', 'Inspect the flaw in this scene'); }
    else if (!marker.hidden && document.activeElement !== marker) marker.hidden = true;

    // type under tension
    if (y < H * 1.2) for (const l of letters) {
      const d = Math.hypot(l.x - mX, l.y - y - mY), want = calm ? 118 : 118 + 30 * Math.exp(-((d / (W * .11)) ** 2)) + 14 * clamp(y / H);
      const w = l.w + (want - l.w) * (calm ? 1 : k * .9); if (Math.abs(w - l.w) > .15) { l.w = w; l.s.style.fontStretch = w.toFixed(1) + '%'; }
    }
    for (const p of pulls) { const v = (p.top - y) / H; if (v < -.3 || v > 1.2) continue; const w = calm ? p.max : 50 + (p.max - 50) * smooth((1.02 - v) / .62); if (Math.abs(w - p.w) > .2) { p.w = w; p.s.style.fontStretch = w.toFixed(1) + '%'; } }
    if (!calm) kick();
  }
  size(); if (!calm) kick(); else requestAnimationFrame(frame);

  const mo = $('#motion');
  function setCalm(v) { calm = v; root.classList.toggle('calm', v); mo.setAttribute('aria-pressed', v); mo.textContent = v ? 'Play motion' : 'Pause motion'; vids.forEach(x => { x.controls = v; if (v) x.pause(); else if (x.near) x.play().catch(() => {}); }); last = 0; kick(); }
  mo.onclick = () => setCalm(!calm); reduce.addEventListener('change', e => setCalm(e.matches)); if (calm) setCalm(true);

  /* ---------- flaw hunt ---------- */
  const card = $('#flawcard'), FLAG = 'bz{every_structure_has_a_flaw}';
  const showCard = (h, p) => { card.hidden = true; $('h2', card).textContent = h; $('p', card).textContent = p; void card.offsetWidth; card.hidden = false; $('#found').setAttribute('aria-expanded', 'true'); };
  const hideCard = () => { card.hidden = true; $('#found').setAttribute('aria-expanded', 'false'); };
  $('.x', card).onclick = hideCard;
  marker.onclick = () => {
    const n = +marker.dataset.n, fresh = !found.has(n); found.add(n); $('#count').textContent = found.size;
    showCard(FLAWS[n][0], FLAWS[n][1] + (fresh && found.size === 6 ? ' That was the last one. Your flag is at the bottom of the page.' : ''));
    if (found.size === 6) { $('#found').classList.add('all'); const f = $('#flag'); f.textContent = FLAG; f.classList.add('won'); }
    kick();
  };
  $('#found').onclick = () => {
    if (!card.hidden) return hideCard();
    const left = secs.slice(0, 6).map((_, i) => i).filter(i => !found.has(i)).map(i => names[i]);
    showCard(left.length ? `${found.size} of 6 found` : 'All six found', left.length ? 'Still hidden in: ' + left.join(', ') + '. Look for the ring on the structure behind each title.' : 'Flag: ' + FLAG);
  };
  addEventListener('keydown', e => { if (e.key === 'Escape') hideCard(); });

  /* ---------- circuit boards tilt toward the pointer ---------- */
  $$('.tilt').forEach(b => {
    b.addEventListener('pointermove', e => { if (calm) return; const r = b.getBoundingClientRect(); b.style.setProperty('--tx', ((e.clientX - r.left) / r.width * 2 - 1).toFixed(2)); b.style.setProperty('--ty', (1 - (e.clientY - r.top) / r.height * 2).toFixed(2)); });
    b.addEventListener('pointerleave', () => { b.style.removeProperty('--tx'); b.style.removeProperty('--ty'); });
  });

  /* ---------- terminal ---------- */
  const out = $('#out'), form = $('#cmd'), input = $('#in');
  const HOSTS = {
    meow: ['23/tcp', 'telnet', 'Telnet accepted a login it should not have.', 'No writeup yet.'],
    fawn: ['21/tcp', 'ftp', 'Anonymous FTP login was switched on.', 'Fix: turn off anonymous access, or move to SFTP. Writeup done.'],
    dancing: ['445/tcp', 'microsoft-ds', 'An SMB share opened without a password.', 'Fix: restrict anonymous access to shares and enforce SMB signing. Writeup done.'],
    redeemer: ['6379/tcp', 'redis', 'Redis answered without asking who I was.', 'No writeup yet.']
  };
  const say = (s, c) => { const p = document.createElement('p'); p.textContent = s; if (c) p.className = c; out.append(p); out.scrollTop = out.scrollHeight; };
  const CMDS = {
    help: () => say('nmap <machine>   scan meow, fawn, dancing or redeemer\nls               list the sections of this page\ncd <section>     go to one\nwhoami           about me\nflag             check the hunt\nclear            empty the screen'),
    whoami: () => say('Benjamin Zhu. Materials science student, learning security.'),
    ls: () => say(secs.map(s => s.id).concat('contact').join('  ')),
    cd: a => { const s = document.getElementById(a || 'top'); if (s && s.matches('section')) { s.scrollIntoView(); say('Going to ' + (a || 'top')); } else say('No section called ' + a + '. Try ls.'); },
    flag: () => say(found.size === 6 ? FLAG : `${found.size} of 6 flaws found. Keep looking.`),
    clear: () => { out.textContent = ''; },
    sudo: () => say('Nice try.'),
    nmap: a => { const h = HOSTS[a]; if (!h) return say('Which machine? meow, fawn, dancing or redeemer.'); say('PORT      STATE  SERVICE'); say(h[0].padEnd(10) + 'open   ' + h[1], 'o'); say(h[2]); say(h[3]); }
  };
  function run(line) { line = line.trim(); if (!line) return; say('$ ' + line, 'c'); const [c, a] = line.toLowerCase().split(/\s+/); Object.hasOwn(CMDS, c) ? CMDS[c](a) : say('Command not found: ' + c + '. Try help.'); }
  form.addEventListener('submit', e => { e.preventDefault(); run(input.value); input.value = ''; });
  $$('.chips button').forEach(b => b.onclick = () => run(b.textContent));
}
