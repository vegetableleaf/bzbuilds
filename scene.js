/* One particle system, seven structures. Every section of the page is a different
   arrangement of the same points, and each arrangement hides one flaw.
   Plain WebGL, no libraries. createScene() returns null when WebGL is missing. */
(function (root) {
  const TAU = Math.PI * 2;
  const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);

  /* base = page color, glow = light behind the structure, dot / hot = particle colors, accent = text color */
  const LOOK = [
    { base: '#051719', glow: '#11646a', dot: '#9fe3dc', hot: '#ffffff', accent: '#ff7a4d' },
    { base: '#1c0407', glow: '#96101f', dot: '#ff6d68', hot: '#ffe1dc', accent: '#ff8f86' },
    { base: '#1a0903', glow: '#b84208', dot: '#ff8b2e', hot: '#fff3cf', accent: '#ffb545' },
    { base: '#040c2c', glow: '#1746d1', dot: '#6f9dff', hot: '#ffffff', accent: '#8fd8ff' },
    { base: '#03160f', glow: '#0b6f49', dot: '#e2ae45', hot: '#fff2c4', accent: '#f3c969' },
    { base: '#060a04', glow: '#2c5a0c', dot: '#b2f53a', hot: '#f6ffe2', accent: '#c4ff52' },
    { base: '#0a1315', glow: '#3f6670', dot: '#dfeaec', hot: '#ffffff', accent: '#ffb27a' }
  ];

  /* ---------- structures: each fills N points of [x, y, z, w] ---------- */
  function fib(i, n) { const y = 1 - 2 * (i + .5) / n, r = Math.sqrt(1 - y * y), a = i * 2.399963; return [Math.cos(a) * r, y, Math.sin(a) * r]; }

  // Body-centred cubic grain, cut as a rhombic dodecahedron (iron and beta-titanium pack this way).
  function lattice(N, R, vacancy) {
    const at = [], a = .42, c = 1.27;
    for (let i = -8; i <= 8; i++) for (let j = -8; j <= 8; j++) for (let k = -8; k <= 8; k++) {
      if ((i & 1) !== (j & 1) || (j & 1) !== (k & 1)) continue;
      const x = i * a / 2, y = j * a / 2, z = k * a / 2, X = Math.abs(x), Y = Math.abs(y), Z = Math.abs(z);
      if (Math.max(X + Y, Y + Z, X + Z) < c - .02) at.push([x, y, z, i & 1]);
    }
    const hole = [-a * .5, a * .5, a * 1.5], out = new Float32Array(N * 4), lines = [];
    const same = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) < .01;
    const atoms = vacancy ? at.filter(p => !same(p, hole)) : at;
    const per = Math.max(10, Math.floor(N * .94 / atoms.length));
    let n = 0;
    for (const p of atoms) for (let s = 0; s < per && n < N; s++, n++) {
      const d = fib(s, per), r = p[3] ? .078 : .062;
      out.set([p[0] + d[0] * r, p[1] + d[1] * r, p[2] + d[2] * r, p[3]], n * 4);
    }
    for (; n < N; n++) { const d = fib(R() * 997 | 0, 997), r = 1.5 + R() * 1.6; out.set([d[0] * r, d[1] * r, d[2] * r, 2], n * 4); }
    for (const p of atoms) if (p[3]) for (const q of atoms) if (!q[3] && Math.abs(Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) - a * .866) < .01) lines.push(p[0], p[1], p[2], q[0], q[1], q[2]);
    return { pts: out, lines: new Float32Array(lines), flaw: hole };
  }

  // Plain weave: each yarn passes over and under its neighbours. The tear is opened in the shader.
  function weave(N, R) {
    const out = new Float32Array(N * 4), K = 13, per = N / (K * 2);
    for (let n = 0; n < N; n++) {
      const y = Math.floor(n / per), warp = y < K, i = warp ? y : y - K;
      const u = ((n % per) / per) * 2 - 1, c = (i + .5) / K * 2 - 1;
      const s = (n % 5) / 4 - .5, th = s * .105, z = .06 * Math.sin((u * K / 2 + (warp ? 0 : 1)) * Math.PI + i * Math.PI + Math.PI / 2 * (K & 1 ? 1 : 0)) + .026 * Math.sqrt(1 - s * s * 3.2);
      out.set(warp ? [(c + th) * .86, u * 1.06, z, 0] : [u * .86, (c + th) * 1.06, z, 1], n * 4);
    }
    return { pts: out, flaw: [.22, 0, 0] };
  }

  // Five hearts on a build plate, stacked in layers with hatch lines, after a real print in the photos below.
  function hearts(N, R) {
    const out = new Float32Array(N * 4), L = 9, plate = Math.floor(N * .2), H = .3;
    const C = [[-.55, -.5], [.55, -.5], [-.55, .52], [.55, .52], [0, .02]], sc = .0205;
    const heart = t => [16 * Math.sin(t) ** 3 * sc, -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * sc];
    const inside = (x, z) => { x /= 17 * sc; z = -z / (17 * sc) + .12; const q = x * x + z * z - .62; return q * q * q - x * x * z * z * z < 0; };
    const pore = [-.55, H + .01, .5];
    let n = 0;
    for (; n < plate; n++) {
      let x = R() * 2 - 1, z = R() * 2 - 1; const q = Math.max(Math.abs(x), Math.abs(z));
      if (Math.abs(x) + Math.abs(z) > 1.8) { x *= .8; z *= .8; }
      out.set([x * 1.05, -.012 * R() - (q > .97 ? .02 : 0), z * 1.05, -1], n * 4);
    }
    const ring = Math.min(150, N * .02 | 0);
    for (let i = 0; i < ring; i++, n++) { const d = fib(i, ring); out.set([pore[0] + d[0] * .09, pore[1] - Math.abs(d[1]) * .1, pore[2] + d[2] * .09, 1], n * 4); }
    while (n < N) {
      const h = n % 5, l = Math.floor(R() * L), y = (l + 1) / L * H; let x, z;
      if (R() < .58) { [x, z] = heart(R() * TAU); if (h === 4) { x *= .82; z *= .82; } } else if (h === 4) { continue; }
      else { let g = 0; do { const r = Math.floor(R() * 13) / 13 * 2 - 1, s = R() * 2 - 1; x = (l & 1 ? r : s) * .34; z = (l & 1 ? s : r) * .34; } while (!inside(x, z) && ++g < 40); }
      x += C[h][0]; z += C[h][1];
      if (Math.hypot(x - pore[0], y - pore[1], z - pore[2]) < .1) continue;
      out.set([x, y, z, (l + 1) / L], n * 4); n++;
    }
    return { pts: out, flaw: pore };
  }

  // An inspection image: rows of components as brightness on a pixel grid. One part is missing.
  function board(N, R) {
    const out = new Float32Array(N * 4), W = Math.floor(Math.sqrt(N * 1.5)), Hh = Math.floor(N / W);
    const miss = [4, 2];
    const v = (x, y) => {
      const cx = (x + 1) / 2 * 7, cy = (y + 1) / 2 * 5, i = Math.floor(cx), j = Math.floor(cy), fx = cx - i, fy = cy - j;
      if (Math.abs(x) > .965 || Math.abs(y) > .95) return .55;
      const pad = fx > .2 && fx < .8 && fy > .24 && fy < .76, die = fx > .34 && fx < .66 && fy > .36 && fy < .64, wire = Math.abs(fy - .5) < .05;
      if (i === miss[0] && j === miss[1]) return pad && !die ? .16 : .06;
      return die ? 1 : pad ? .5 : wire ? .3 : .05;
    };
    for (let n = 0; n < N; n++) {
      const x = ((n % W) + .5) / W * 2 - 1, y = (Math.floor(n / W) + .5) / Hh * 2 - 1, k = v(x, y);
      out.set([x * 1.2, y * .84, k * .13, k], n * 4);
    }
    return { pts: out, flaw: [((miss[0] + .5) / 7 * 2 - 1) * 1.2, ((miss[1] + .5) / 5 * 2 - 1) * .84, .05] };
  }

  // A decision map: every tile of a board, as tall as the policy rates playing there.
  function policy(N, R) {
    const out = new Float32Array(N * 4), cells = [], gx = 18, gz = 28;
    const g = (x, z, a, b, s) => Math.exp(-((x - a) ** 2 + (z - b) ** 2) / s);
    for (let i = 0; i < gx; i++) for (let j = 0; j < gz; j++) {
      if ((j === 13 || j === 14) && ![3, 4, 13, 14].includes(i)) continue;
      const x = (i + .5) / gx * 2 - 1, z = (j + .5) / gz * 2 - 1;
      cells.push([x * .82, z * 1.2, .05 + .62 * g(x, z, -.5, .22, .05) + .42 * g(x, z, .55, .62, .07) + .3 * g(x, z, .4, -.4, .1) + .1 * R(), i, j]);
    }
    const bad = cells.find(c => c[3] === 13 && c[4] === 7); bad[2] = .66;
    for (let n = 0; n < N; n++) {
      const c = cells[n % cells.length], m = n / cells.length | 0, top = m < 16, e = R() * 4 | 0, u = (R() - .5) * .068, s = .034;
      const x = top ? ((m & 3) / 3 - .5) * .068 : e < 2 ? (e ? s : -s) : u, z = top ? ((m >> 2) / 3 - .5) * .068 : e < 2 ? u : (e === 2 ? s : -s);
      out.set([c[0] + x, top ? c[2] : R() * c[2], c[1] + z, Math.min(1, c[2] / .66)], n * 4);
    }
    return { pts: out, flaw: [bad[0], bad[2] + .03, bad[1]] };
  }

  // Hosts and the links between them. Points on links carry traffic; one host has a port open.
  function network(N, R) {
    const out = new Float32Array(N * 4), H = 44, nodes = [], E = [], lines = [];
    for (let i = 0; i < H; i++) { const d = fib(i, H), r = .72 + R() * .5; nodes.push([d[0] * r * 1.15, d[1] * r * .95, d[2] * r]); }
    nodes[0] = [0, 0, 0];
    const D = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), seen = new Set();
    nodes.forEach((p, i) => nodes.map((q, j) => [D(p, q), j]).sort((a, b) => a[0] - b[0]).slice(1, 4).forEach(([, j]) => { const k = Math.min(i, j) + '-' + Math.max(i, j); if (!seen.has(k)) { seen.add(k); E.push([i, j]); } }));
    for (let i = 3; i < H; i += 6) E.push([0, i]);
    for (const [i, j] of E) lines.push(...nodes[i], ...nodes[j]);
    const score = p => p[2] - Math.abs(p[0]) - Math.abs(p[1]), open = nodes.reduce((b, p, i) => i && score(p) > score(nodes[b]) ? i : b, 1);
    const per = Math.floor(N * .55 / H);
    for (let n = 0; n < N; n++) {
      if (n < per * H) { const h = n / per | 0, d = fib(n % per, per), r = h === 0 ? .12 : h === open ? .085 : .05; out.set([nodes[h][0] + d[0] * r, nodes[h][1] + d[1] * r, nodes[h][2] + d[2] * r, h === open ? -2 : -1], n * 4); }
      else { const e = E[n % E.length], u = R(), a = nodes[e[0]], b = nodes[e[1]]; out.set([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u, u + (n % E.length)], n * 4); }
    }
    return { pts: out, lines: new Float32Array(lines), flaw: nodes[open] };
  }

  /* where each structure sits: [side offset, height, scale, tilt x, turn y] on wide screens */
  const POSE = [
    [.66, .12, 1.18, .32, .5], [.7, 0, 1.12, -.16, -.46], [.68, -.06, 1.1, .98, .5], [.66, .02, 1.0, -.1, -.4],
    [.7, -.1, .98, .86, .6], [.68, 0, 1.12, .15, .3], [.66, .04, 1.2, .32, .5]
  ];

  const VS = `
precision highp float;
attribute vec4 a, b; attribute vec3 s;
uniform mat3 RA, RB; uniform vec3 OA, OB; uniform vec2 K, ID, LP; uniform float M, T, F, AS, PX, STILL, BOOT;
uniform vec3 DA, DB, HA, HB; uniform vec3 PTR;
varying vec3 vC; varying float vA;
vec3 temper(float h){ vec3 c=mix(vec3(.18,.86,.80),vec3(.16,.50,.98),smoothstep(0.,.36,h)); c=mix(c,vec3(.93,.38,.15),smoothstep(.36,.68,h)); return mix(c,vec3(1.,.80,.36),smoothstep(.68,1.,h)); }
vec4 shape(vec4 p, float id, float lp, out float heat, out float vis){
  heat=0.; vis=1.; vec3 q=p.xyz; float z=1.;
  if(id<.5||id>5.5){ heat=p.w>1.5?0.:p.w*.35; vis=p.w>1.5?.45:1.; q*=1.+.012*sin(T*.9+p.x*4.); }
  else if(id<1.5){ float o=smoothstep(.15,.75,lp); q.y*=1.+.10*o; q.x*=1.-.05*o; float e=max(0.,q.x-.22+.12*o);
    q.y+=sign(p.y)*o*.30*sqrt(e)*exp(-abs(p.y)*2.4); q.z+=.05*sin(q.x*3.+T*.8)+.04*sin(q.y*2.6-T*.6);
    float d=length(q.xy-vec2(.22-.12*o,0.)); heat=.9*o*exp(-d*d*16.); vis=.07+1.25*smoothstep(-.02,.085,p.z)+heat*.35; }
  else if(id<2.5){ float g=mix(.12,1.06,smoothstep(.02,.4,lp)); float top=floor(g*9.)/9.;
    if(p.w>top+.001){ vis=0.; }
    float a1=T*1.7; vec2 L=vec2(sin(a1)*.62,cos(a1*.73)*.6); float d=length(q.xz-L);
    float at=step(abs(p.w-top),.05); heat=p.w<0.?0.:at*.35+at*1.3*exp(-d*d*26.); if(p.w<0.){vis=.42;heat=.5*exp(-d*d*40.)*step(top,.2);} }
  else if(id<3.5){ float y=mix(-1.,1.,fract(T*.11)); float d=q.y-y; heat=p.w*.45+.9*exp(-d*d*240.); vis=.25+p.w*.9+.5*exp(-d*d*240.); }
  else if(id<4.5){ q.y*=smoothstep(-.05,.35,lp)*(1.+.08*sin(T*1.3+q.x*5.+q.z*4.)); heat=p.w*p.w*.75; vis=.4+p.w*.8; }
  else { if(p.w<-1.5){ heat=.6+.4*sin(T*4.); q*=1.; } else if(p.w<0.){ heat=.25; } else { float u=fract(p.w), r=fract(floor(p.w)*.37+T*.22); float d=abs(u-r); d=min(d,1.-d); heat=1.1*exp(-d*d*260.); vis=.22+heat; } }
  return vec4(q,1.);
}
void main(){
  float hA,hB,vaA,vaB;
  vec3 A=RA*(shape(a,ID.x,LP.x,hA,vaA).xyz*K.x)+OA;
  vec3 B=RB*(shape(b,ID.y,LP.y,hB,vaB).xyz*K.y)+OB;
  float t=clamp(M*1.7-s.x*.7,0.,1.); t=t*t*(3.-2.*t);
  float mid=sin(t*3.14159)*(1.-STILL);
  vec3 P=mix(A,B,t);
  vec3 w=vec3(sin(s.y*40.+P.y*3.+T),cos(s.z*40.+P.x*3.-T),sin(s.x*40.+P.x*2.));
  P+=w*mid*(.22+.35*s.y)+(s-.5)*BOOT*7.*vec3(1.4,1.,.5); P.y+=mid*(s.z-.5)*.9;
  vec2 dp=P.xy-PTR.xy; P.xy+=normalize(dp+1e-4)*.09*exp(-dot(dp,dp)*9.)*PTR.z;
  float d=4.2-P.z;
  gl_Position=vec4(P.x*F/AS,P.y*F,(d-1.)*.2,d);
  float heat=mix(hA,hB,t)+mid*.35, v=mix(vaA,vaB,t);
  vec3 cA=mix(DA,HA,clamp(heat,0.,1.)), cB=mix(DB,HB,clamp(heat,0.,1.));
  if(ID.x>5.5) cA=mix(cA,temper(clamp(a.y*.42+.5,0.,1.)),.85); if(ID.y>5.5) cB=mix(cB,temper(clamp(b.y*.42+.5,0.,1.)),.85);
  vC=mix(cA,cB,t)*(1.+heat*.9);
  float depth=clamp(1.25-(d-3.)*.42,.18,1.);
  vA=v*depth*(.8+.2*s.z);
  float big=mix(abs(ID.x-1.)<.5?1.75:1.,abs(ID.y-1.)<.5?1.75:1.,t);
  gl_PointSize=PX*big*(1.+heat*1.1+mid*.4)*(.75+s.y*.5)*4.2/d*step(.01,v);
}`;
  const FS = `
precision mediump float; varying vec3 vC; varying float vA; uniform float DIM;
void main(){ vec2 c=gl_PointCoord-.5; float r=dot(c,c)*4.; if(r>1.) discard; float k=(1.-r); float al=k*vA*DIM; gl_FragColor=vec4(vC*al,al); }`;
  const LV = `precision highp float; attribute vec3 p; uniform mat3 R; uniform vec3 O; uniform float K,F,AS; varying float z; void main(){ vec3 P=R*(p*K)+O; float d=4.2-P.z; z=clamp(1.25-(d-3.)*.45,.08,1.); gl_Position=vec4(P.x*F/AS,P.y*F,(d-1.)*.2,d); }`;
  const LF = `precision mediump float; uniform vec3 C; uniform float A; varying float z; void main(){ float a=A*z; gl_FragColor=vec4(C*a,a); }`;
  const BV = `attribute vec2 p; varying vec2 u; void main(){ u=p; gl_Position=vec4(p,0.,1.); }`;
  const BF = `precision highp float; varying vec2 u; uniform vec3 B,G; uniform vec2 C; uniform float AS,T,Q;
float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
void main(){ vec2 p=vec2(u.x*AS,u.y), c=vec2(C.x*AS,C.y);
  float n=smoothstep(1.2,.6,AS); float d=length((p-c)*mix(vec2(.8,1.),vec2(1.15,1.25),n)); float g=exp(-d*d*.95)*.52+exp(-d*1.1)*.24;
  vec2 c2=vec2(-AS*.8+.2*sin(T*.13),-1.05); float e=length((p-c2)*vec2(.55,1.)); g+=exp(-e*e*1.8)*mix(.42,.1,n);
  vec3 col=B+G*g*Q; col+=(h(gl_FragCoord.xy)-.5)*.014; gl_FragColor=vec4(col,1.); }`;

  function createScene(gl, opt) {
    const N = opt.count || 7200, R = rng(7);
    const prog = (v, f) => {
      const p = gl.createProgram();
      for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); }
      gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
      const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name] = gl.getUniformLocation(p, a.name); }
      return { p, u, at: k => gl.getAttribLocation(p, k) };
    };
    const buf = d => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); return b; };
    const S = [lattice(N, R, true), weave(N, R), hearts(N, R), board(N, R), policy(N, R), network(N, R), lattice(N, R, false)];
    for (const s of S) { s.b = buf(s.pts); if (s.lines) { s.lb = buf(s.lines); s.ln = s.lines.length / 3; s.lines = null; } s.pts = null; }
    const seeds = new Float32Array(N * 3); for (let i = 0; i < seeds.length; i++) seeds[i] = R();
    const sb = buf(seeds), qb = buf(new Float32Array([-1, -1, 3, -1, -1, 3]));
    const P = prog(VS, FS), L = prog(LV, LF), G = prog(BV, BF);
    const C = LOOK.map(l => Object.fromEntries(Object.entries(l).map(([k, v]) => [k, hex(v)])));
    const mix3 = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), F = 1 / Math.tan(21 * Math.PI / 180);

    function pose(i, st) {
      const o = POSE[i], wide = st.w / st.h > 1.05, as = st.w / st.h, sway = st.still ? 0 : 1;
      const lp = st.local[i] || 0;
      const ry = o[4] + sway * .22 * Math.sin(st.t * .16 + i) + st.px * .16 + (lp - .3) * .5, rx = o[3] - st.py * .1 + (lp - .3) * .12;
      const cy = Math.cos(ry), sy = Math.sin(ry), cx = Math.cos(rx), sx = Math.sin(rx);
      const k = o[2] * (wide ? Math.min(1, as / 1.5) : Math.min(.86, as * 1.25));
      // column-major Rx * Ry
      return { r: [cy, sx * sy, -cx * sy, 0, cx, sx, sy, -sx * cy, cx * cy], o: wide ? [o[0] * Math.min(as, 2.1) * .92, o[1], 0] : [0, .5 + o[1] * .5, 0], k };
    }
    const project = (p, q, st) => {
      const v = p.map(x => x * q.k), r = q.r;
      const x = r[0] * v[0] + r[3] * v[1] + r[6] * v[2] + q.o[0], y = r[1] * v[0] + r[4] * v[1] + r[7] * v[2] + q.o[1], z = r[2] * v[0] + r[5] * v[1] + r[8] * v[2] + q.o[2], d = 4.2 - z;
      return [(x * F / (st.w / st.h) / d * .5 + .5) * st.w, (.5 - y * F / d * .5) * st.h];
    };
    const attr = (g, k, b, n) => { const l = g.at(k); if (l < 0) return; gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, 0, 0); };

    /* st: { w, h, dpr, t, i, m, local[], px, py, dim, still } -> i = scene, m = blend toward i + 1 */
    function render(st) {
      const i = st.i, j = Math.min(i + 1, S.length - 1), m = st.m, as = st.w / st.h, A = C[i], B = C[j], qa = pose(i, st), qb2 = pose(j, st);
      const quiet = 1 - .8 * Math.sin(Math.PI * m); // dip to near-dark between colors so they never blend into mud or purple
      const dark = [.022, .034, .038], veil = .85 * Math.sin(Math.PI * m), base = mix3(mix3(A.base, B.base, m), dark, veil), glow = mix3(mix3(A.glow, B.glow, m), dark, veil);
      gl.viewport(0, 0, st.w * st.dpr, st.h * st.dpr); gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST);
      gl.useProgram(G.p); attr(G, 'p', qb, 2);
      gl.uniform3fv(G.u.B, base); gl.uniform3fv(G.u.G, glow); gl.uniform1f(G.u.AS, as); gl.uniform1f(G.u.T, st.t); gl.uniform1f(G.u.Q, quiet * (.45 + .55 * st.dim));
      const cx = (qa.o[0] + (qb2.o[0] - qa.o[0]) * m) * F / 4.2 / as, cy = (qa.o[1] + (qb2.o[1] - qa.o[1]) * m) * F / 4.2; gl.uniform2f(G.u.C, cx, cy);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
      gl.useProgram(L.p); gl.uniform1f(L.u.F, F); gl.uniform1f(L.u.AS, as);
      for (const [k, q, vis] of [[i, qa, 1 - m * 3], [j, qb2, m * 3 - 2]]) if (S[k].lb && vis > 0 && (k !== i || q === qa)) {
        attr(L, 'p', S[k].lb, 3); gl.uniformMatrix3fv(L.u.R, false, q.r); gl.uniform3fv(L.u.O, q.o); gl.uniform1f(L.u.K, q.k);
        gl.uniform3fv(L.u.C, C[k].dot); gl.uniform1f(L.u.A, .26 * Math.min(1, vis) * st.dim * (1 - Math.min(1, (st.boot || 0) * 3))); gl.drawArrays(gl.LINES, 0, S[k].ln);
      }
      const u = P.u; gl.useProgram(P.p); attr(P, 'a', S[i].b, 4); attr(P, 'b', S[j].b, 4); attr(P, 's', sb, 3);
      gl.uniformMatrix3fv(u.RA, false, qa.r); gl.uniformMatrix3fv(u.RB, false, qb2.r); gl.uniform3fv(u.OA, qa.o); gl.uniform3fv(u.OB, qb2.o);
      gl.uniform2f(u.K, qa.k, qb2.k); gl.uniform2f(u.ID, i, j); gl.uniform2f(u.LP, st.local[i] || 0, st.local[j] || 0);
      gl.uniform1f(u.M, m); gl.uniform1f(u.T, st.t); gl.uniform1f(u.F, F); gl.uniform1f(u.AS, as); gl.uniform1f(u.STILL, st.still ? 1 : 0); gl.uniform1f(u.BOOT, st.boot || 0);
      gl.uniform1f(u.PX, st.dpr * Math.max(1.7, st.h / 330) * Math.sqrt(9000 / N) * (as < 1.05 ? .72 : 1)); gl.uniform1f(u.DIM, st.dim);
      gl.uniform3fv(u.DA, A.dot); gl.uniform3fv(u.DB, B.dot); gl.uniform3fv(u.HA, A.hot); gl.uniform3fv(u.HB, B.hot);
      gl.uniform3f(u.PTR, st.px * as * 4.2 / F, st.py * 4.2 / F, st.touch ? 1 : 0);
      gl.drawArrays(gl.POINTS, 0, N);
      return S[i].flaw && i < 6 ? project(flawAt(i, st), qa, st) : null;
    }
    // follow the shader's own motion so the marker stays on the flaw
    function flawAt(i, st) {
      const f = S[i].flaw, lp = st.local[i] || 0, sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
      if (i === 1) { const o = sm(.15, .75, lp), x = (.22 - .12 * o) * (1 - .05 * o); return [x, 0, .05 * Math.sin(x * 3 + st.t * .8) - .04 * Math.sin(st.t * .6)]; }
      if (i === 4) return [f[0], f[1] * sm(-.05, .35, lp), f[2]];
      return f;
    }
    return { render, count: N };
  }
  root.BZScene = { createScene, LOOK };
})(typeof window !== 'undefined' ? window : module.exports);
