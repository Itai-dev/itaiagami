/* ============================================================
   itaiagami.com — the table (see css/board.css, js/board.js).
   The things you can pick up: how the tiles land on the table,
   and three pieces with weight to them. No dependencies.
     Channel 13   the mark in five pieces; pull it apart, it holds together
     Riddle       the blocks of the thinking games, to stack your own way
     Amdocs       the film's pinball table, with a ball in it
   ============================================================ */
(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  window.__dealt = true;                         /* tells the page's fallback that this script is running */

  /* run a frame loop only while a stage is on screen */
  function whileSeen(stage, frame) {
    let seen = false, raf = 0, last = 0;
    const tick = (now) => {
      raf = 0;
      if (!seen || document.hidden) { last = 0; return; }
      const dt = last ? Math.min(.05, (now - last) / 1000) : 0; last = now;
      frame(now / 1000, dt);
      raf = requestAnimationFrame(tick);
    };
    const go = () => { if (!raf && seen && !document.hidden) raf = requestAnimationFrame(tick); };
    new IntersectionObserver((es) => { seen = es[0].isIntersecting; go(); }).observe(stage);
    document.addEventListener('visibilitychange', go);
    return go;
  }
  const svgEl = (tag, attrs, parent) => {
    const n = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  };

  /* ---------- the table: tiles are dealt onto it as they come into view ---------- */
  const tiles = [...document.querySelectorAll('.board .tile')];
  if (calm || !('IntersectionObserver' in window)) tiles.forEach((t) => t.classList.add('in'));
  else {
    tiles.forEach((t, i) => t.style.setProperty('--tilt', ((i % 2 ? 1 : -1) * (1.2 + (i * 37 % 10) / 7)).toFixed(2) + 'deg'));
    const io = new IntersectionObserver((es) => {
      es.filter((e) => e.isIntersecting).forEach((e, k) => {
        io.unobserve(e.target);
        setTimeout(() => e.target.classList.add('in'), 60 + k * 90);
      });
    }, { threshold: .08 });
    tiles.forEach((t) => io.observe(t));
  }

  /* ---------- a tile that is a picture leans toward the hand ---------- */
  if (fine && !calm) document.querySelectorAll('[data-tilt] .stage').forEach((st) => {
    st.addEventListener('pointermove', (e) => {
      const r = st.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      st.style.setProperty('--ry', (x * 7).toFixed(2) + 'deg');
      st.style.setProperty('--rx', (-y * 5).toFixed(2) + 'deg');
    });
    st.addEventListener('pointerleave', () => { st.style.setProperty('--ry', '0deg'); st.style.setProperty('--rx', '0deg'); });
  });

  /* ---------- the cue: beside the pointer, the one word for what this tile does ---------- */
  if (fine) {
    const cue = document.createElement('div');
    cue.className = 'cue'; cue.setAttribute('aria-hidden', 'true');
    document.body.appendChild(cue);
    let x = 0, y = 0, tx = 0, ty = 0, on = false, raf = 0;
    const run = () => {
      raf = 0;
      x += (tx - x) * .28; y += (ty - y) * .28;
      cue.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
      if (on && (Math.abs(tx - x) > .3 || Math.abs(ty - y) > .3)) raf = requestAnimationFrame(run);
    };
    addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      const st = e.target.closest && e.target.closest('.stage');
      const tile = st && st.closest('[data-do]');
      const was = on; on = !!tile && !e.target.closest('button,a');
      tx = e.clientX + 14; ty = e.clientY + 18;
      if (on && !was) { x = tx; y = ty; }
      if (on) cue.textContent = tile.dataset.do;
      cue.classList.toggle('on', on);
      if (on && !raf) raf = requestAnimationFrame(run);
    }, { passive: true });
    document.addEventListener('pointerleave', () => { on = false; cue.classList.remove('on'); });
  }

  /* ---------- the address: one click and it is in your clipboard ---------- */
  document.querySelectorAll('[data-copy]').forEach((a) => {
    const label = a.textContent;
    let timer = 0;
    a.addEventListener('click', (e) => {
      if (!navigator.clipboard || !navigator.clipboard.writeText) return;       /* no clipboard: the link opens the mail app */
      e.preventDefault();
      navigator.clipboard.writeText(a.dataset.copy).then(() => {
        a.textContent = 'Copied: ' + a.dataset.copy;
        clearTimeout(timer); timer = setTimeout(() => { a.textContent = label; }, 2200);
      }, () => { location.href = a.href; });
    });
  });


  /* ============================================================
     Channel 13: the mark, in the five pieces it is built from.
     Each piece is on a spring to its place. The pointer pushes them apart, you can take one
     and throw it, a click on the ground scatters them all, and the mark always comes back together.
     The thin lines are the construction grid of the logo; they show while it is whole.
     ============================================================ */
  function mark13(stage) {
    const svg = stage.querySelector('svg');
    const grid = svgEl('g', { class: 'grid' }, svg);
    [405, 477, 492, 713].forEach((x) => svgEl('line', { x1: x, y1: 20, x2: x, y2: 610 }, grid));
    [145, 213, 367, 480].forEach((y) => svgEl('line', { x1: 200, y1: y, x2: 920, y2: y }, grid));
    svgEl('circle', { cx: 605, cy: 367, r: 115 }, grid);
    svgEl('circle', { cx: 605, cy: 367, r: 43 }, grid);
    svgEl('line', { x1: 370, y1: 90, x2: 790, y2: 510 }, grid);
    svgEl('line', { x1: 800, y1: 126, x2: 420, y2: 506 }, grid);

    const WHITE = '#f4f4f4';
    const PIECES = [
      { c: [441, 312], make: (g) => svgEl('path', { d: 'M420 145H477V480H405V160A15 15 0 0 1 420 145Z', fill: WHITE }, g) },
      { c: [612, 396], make: (g) => svgEl('path', { d: 'M526 367A79 79 0 1 0 646.9 300', fill: 'none', stroke: WHITE, 'stroke-width': 72 }, g) },
      { c: [585, 179], make: (g) => svgEl('path', { d: 'M492 145H713L645 213H492Z', fill: '#ff1778' }, g) },
      { c: [690, 190], make: (g) => svgEl('path', { d: 'M713 145V213H645Z', fill: '#ffd400' }, g) },
      { c: [652, 268], make: (g) => svgEl('path', { d: 'M645 213H713V243L617 339L573 295Z', fill: '#06efcf', stroke: '#06efcf', 'stroke-width': 8, 'stroke-linejoin': 'round' }, g) },
    ].map((p, i) => {
      const g = svgEl('g', { class: 'piece' }, svg);
      p.make(g);
      return { ...p, g, i, x: 0, y: 0, vx: 0, vy: 0, a: 0, va: 0 };
    });

    const at = (e) => {
      const m = svg.getScreenCTM(); if (!m) return [0, 0];
      const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
      return [p.x, p.y];
    };
    const scatter = (cx, cy, power) => PIECES.forEach((p) => {
      const dx = p.c[0] + p.x - cx, dy = p.c[1] + p.y - cy, d = Math.hypot(dx, dy) || 1;
      const k = power * (.6 + Math.random() * .8);
      p.vx += dx / d * k + (Math.random() - .5) * power * .5;
      p.vy += dy / d * k + (Math.random() - .5) * power * .5;
      p.va += (Math.random() - .5) * power * .9;
    });

    let held = null, last = null, lastT = 0, mouse = null, quiet = 3;
    PIECES.forEach((p) => p.g.addEventListener('pointerdown', (e) => {
      e.stopPropagation(); e.preventDefault();
      held = p; last = at(e); lastT = performance.now(); quiet = 0;
      p.vx = p.vy = 0; p.va += (Math.random() - .5) * 60;
      svg.appendChild(p.g);                                        /* the piece in the hand is on top */
      stage.classList.add('held');
      try { svg.setPointerCapture(e.pointerId); } catch (_) {}
      stage.querySelectorAll('[data-hint]').forEach((h) => h.classList.add('done'));
    }));
    svg.addEventListener('pointerdown', (e) => { if (!held) { const p = at(e); scatter(p[0], p[1], 620); quiet = 0; } });
    svg.addEventListener('pointermove', (e) => {
      const p = at(e); quiet = 0;
      if (held) {
        const now = performance.now(), dt = Math.max(8, now - lastT) / 1000;
        const dx = p[0] - last[0], dy = p[1] - last[1];
        held.x += dx; held.y += dy;
        held.vx = held.vx * .5 + dx / dt * .5; held.vy = held.vy * .5 + dy / dt * .5;
        last = p; lastT = now;
      } else if (e.pointerType === 'mouse') mouse = p;
    });
    const drop = () => { if (held) { held.va += held.vx * .02; held = null; stage.classList.remove('held'); } };
    svg.addEventListener('pointerup', drop);
    svg.addEventListener('pointercancel', drop);
    stage.addEventListener('pointerleave', () => { mouse = null; });

    whileSeen(stage, (t, dt) => {
      quiet += dt;
      if (!calm && quiet > 5) { quiet = 0; scatter(605 + Math.sin(t) * 60, 320, 420); }      /* left alone, it shows the trick itself */
      let off = 0;
      for (const p of PIECES) {
        if (p !== held) {
          let fx = -70 * p.x - 7.5 * p.vx, fy = -70 * p.y - 7.5 * p.vy;
          if (mouse && !held) {
            const dx = p.c[0] + p.x - mouse[0], dy = p.c[1] + p.y - mouse[1], d = Math.hypot(dx, dy) || 1;
            if (d < 130) { const k = (1 - d / 130) * 3400; fx += dx / d * k; fy += dy / d * k; p.va += (dx > 0 ? 1 : -1) * k * dt * .012; }
          }
          p.vx += fx * dt; p.vy += fy * dt;
          p.x += p.vx * dt; p.y += p.vy * dt;
          p.va += (-90 * p.a - 9 * p.va) * dt;
          p.a += p.va * dt;
          if (calm) { p.x = p.y = p.a = p.vx = p.vy = p.va = 0; }
        } else {
          p.va += (-30 * p.a - 6 * p.va) * dt; p.a += p.va * dt;
        }
        off += Math.abs(p.x) + Math.abs(p.y) + Math.abs(p.a) * 2;
        p.g.setAttribute('transform', `translate(${p.x.toFixed(2)} ${p.y.toFixed(2)}) rotate(${p.a.toFixed(2)} ${p.c[0]} ${p.c[1]})`);
      }
      grid.style.opacity = clamp(1 - off / 40, 0, 1).toFixed(2);
    })();
  }
  document.querySelectorAll('[data-mark13]').forEach(mark13);


  /* ============================================================
     Riddle: the blocks.
     Seven blocks in the brand's four colours, some with a face. They fall in, you pick one up,
     push the others with it, drop it, stack them. Boxes only: they do not turn, they have weight.
     Positions are kept in block units so the tile can change size under them.
     ============================================================ */
  function blocks(stage) {
    const SPEC = [
      { w: 2, h: 1, c: 'y', face: 'snout' },
      { w: 1, h: 2, c: 'b' },
      { w: 2, h: 1, c: 'c', face: 'ears' },
      { w: 1, h: 1, c: 'r', face: 'plain' },
      { w: 1, h: 1, c: 'y', face: 'comb' },
      { w: 1, h: 1, c: 'c' },
      { w: 2, h: 1, c: 'r' },
    ];
    let U = 50, WU = 10, FU = 5;                       /* a unit in px, the stage's width and floor in units */
    const B = SPEC.map((s, i) => {
      const el = document.createElement('div');
      el.className = 'blk k-' + s.c + (s.face ? ' f-' + s.face : '');
      el.innerHTML = '<span class="body">' + (s.face ? '<i class="eye"></i><i class="eye"></i>' : '') + '</span>';
      stage.appendChild(el);
      return { ...s, el, body: el.firstChild, i, x: 0, y: -10, vx: 0, vy: 0, rest: false };
    });

    const measure = () => {
      const W = stage.clientWidth, H = stage.clientHeight; if (!W || !H) return;
      U = Math.max(26, Math.min(H / 5.3, W / 7.4)); WU = W / U; FU = H / U - .32;
      stage.style.setProperty('--u', U.toFixed(2) + 'px');
      B.forEach((b) => { b.el.style.width = (b.w * U).toFixed(1) + 'px'; b.el.style.height = (b.h * U).toFixed(1) + 'px'; });
    };
    /* where each block starts: a half-built tower in the middle, the rest lying about (or on top, when it is narrow) */
    const deal = () => {
      measure();
      const x0 = Math.max(0, WU / 2 - 1.5), wide = WU > 13.2;
      const P = wide
        ? [[x0, 0], [x0 + 2, 0], [x0, 1], [x0 + 6.4, 0], [x0 + 4.4, 0], [x0 - 2.4, 0], [x0 - 5.2, 0]]
        : [[x0, 0], [x0 + 2, 0], [x0, 1], [x0, 2], [x0 + 1, 2], [x0 + 2, 2], [x0 + .5, 3]];
      B.forEach((b, i) => {
        b.x = clamp(P[i][0], 0, WU - b.w);
        b.home = FU - P[i][1] - b.h;
        b.y = b.home - (calm ? 0 : 7 + i * 2.2);       /* they come down one after the other */
        b.vx = b.vy = 0;
      });
    };
    new ResizeObserver(() => { const w = WU; measure(); if (!w) deal(); B.forEach((b) => { b.x = clamp(b.x, 0, Math.max(0, WU - b.w)); }); }).observe(stage);
    deal();

    let held = null, grab = [0, 0], lastP = null, lastT = 0, look = null;
    const pos = (e) => { const r = stage.getBoundingClientRect(); return [(e.clientX - r.left) / U, (e.clientY - r.top) / U]; };
    B.forEach((b) => {
      b.el.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        const p = pos(e);
        held = b; grab = [p[0] - b.x, p[1] - b.y]; lastP = p; lastT = performance.now();
        b.vx = b.vy = 0; b.el.classList.add('held');
        B.forEach((o) => { o.el.style.zIndex = o === b ? 3 : 1; });
        try { b.el.setPointerCapture(e.pointerId); } catch (_) {}
      });
      b.el.addEventListener('pointermove', (e) => {
        if (held !== b) return;
        const p = pos(e), now = performance.now(), dt = Math.max(8, now - lastT) / 1000;
        const nx = clamp(p[0] - grab[0], 0, WU - b.w), ny = clamp(p[1] - grab[1], -b.h + .2, FU - b.h);
        b.vx = b.vx * .4 + (nx - b.x) / dt * .6; b.vy = b.vy * .4 + (ny - b.y) / dt * .6;
        b.x = nx; b.y = ny; lastP = p; lastT = now;
      });
      const drop = () => {
        if (held !== b) return;
        held = null; b.el.classList.remove('held');
        if (performance.now() - lastT > 90) b.vx = b.vy = 0;                   /* set down, not thrown */
        b.vx = clamp(b.vx, -9, 9); b.vy = clamp(b.vy, -9, 9);
      };
      b.el.addEventListener('pointerup', drop);
      b.el.addEventListener('pointercancel', drop);
    });
    stage.addEventListener('pointermove', (e) => { look = pos(e); });
    stage.addEventListener('pointerleave', () => { look = null; });

    const step = (dt) => {
      for (const b of B) {
        if (b === held) continue;
        b.vy += 46 * dt;
        b.x += b.vx * dt; b.y += b.vy * dt;
        b.vx *= Math.pow(b.rest ? .0004 : .3, dt);
        b.was = b.rest; b.rest = false;
      }
      const order = [...B].sort((p, q) => (q.y + q.h) - (p.y + p.h));           /* from the floor up */
      for (let it = 0; it < 6; it++) {
        for (const b of order) {
          if (b !== held) {
            if (b.y + b.h > FU) { if (b.vy > 9 && !b.was) land(b); b.y = FU - b.h; b.vy = 0; b.rest = true; }
            if (b.x < 0) { b.x = 0; b.vx = 0; } else if (b.x + b.w > WU) { b.x = WU - b.w; b.vx = 0; }
          }
        }
        for (let i = 0; i < order.length; i++) for (let j = i + 1; j < order.length; j++) {
          const lo = order[i], hi = order[j];                                   /* lo is nearer the floor */
          const ox = Math.min(lo.x + lo.w, hi.x + hi.w) - Math.max(lo.x, hi.x);
          const oy = Math.min(lo.y + lo.h, hi.y + hi.h) - Math.max(lo.y, hi.y);
          if (ox <= .001 || oy <= .001) continue;
          if (oy <= ox + .02) {                                                 /* one is on top of the other */
            const top = (hi.y + hi.h / 2 <= lo.y + lo.h / 2) ? hi : lo, under = top === hi ? lo : hi;
            if (top !== held) { if (top.vy > 9 && !top.was) land(top); top.y -= oy; top.vy = Math.min(top.vy, 0); top.rest = true; }
            else if (under !== held) { under.y += oy; }
          } else {                                                              /* side by side: push */
            const left = (lo.x + lo.w / 2 <= hi.x + hi.w / 2) ? lo : hi, right = left === lo ? hi : lo;
            if (left === held) { right.x += ox; right.vx = Math.max(right.vx, 0); }
            else if (right === held) { left.x -= ox; left.vx = Math.min(left.vx, 0); }
            else { left.x -= ox / 2; right.x += ox / 2; left.vx = right.vx = (left.vx + right.vx) / 2; }
          }
        }
      }
    };
    const land = (b) => {
      if (calm) return;
      b.el.classList.remove('land'); void b.el.offsetWidth; b.el.classList.add('land');
    };

    let acc = 0;
    whileSeen(stage, (t, dt) => {
      acc = Math.min(acc + dt, .1);
      while (acc >= 1 / 120) { step(1 / 120); acc -= 1 / 120; }
      for (const b of B) {
        b.el.style.transform = `translate3d(${(b.x * U).toFixed(1)}px,${(b.y * U).toFixed(1)}px,0)`;
        if (b.face) {                                                           /* the faces watch the hand */
          let ex = 0, ey = 0;
          if (look && !calm) { const dx = look[0] - (b.x + b.w / 2), dy = look[1] - (b.y + b.h / 2), d = Math.hypot(dx, dy) || 1; ex = dx / d * Math.min(1, d / 3); ey = dy / d * Math.min(1, d / 3); }
          b.body.style.setProperty('--ex', (ex * .07 * U).toFixed(1) + 'px');
          b.body.style.setProperty('--ey', (ey * .06 * U).toFixed(1) + 'px');
        }
      }
    })();
  }
  document.querySelectorAll('[data-blocks]').forEach(blocks);


  /* ============================================================
     Amdocs: the pinball table of the film, with a ball in it.
     The picture is a still of the film's table, seen from above; the table's low end is on the left.
     The ball, the six bumpers and the two flippers are worked out in the still's own pixels (1600 x 867).
     Press and hold anywhere (or Space) to raise the flippers. Left alone, the table plays itself.
     ============================================================ */
  function pinball(stage) {
    const cv = stage.querySelector('canvas'), ctx = cv.getContext('2d'), scoreEl = stage.querySelector('.score');
    const TW = 1600, TH = 867, R = 19, G = 820;
    const img = new Image(); img.src = '/assets/opt/e004c9888258.webp';
    const BUMPERS = [[662, 323, 70], [876, 323, 70], [662, 541, 70], [876, 541, 70], [1484, 295, 66], [1484, 550, 66]].map(([x, y, r]) => ({ x, y, r, hit: 0 }));
    const chain = (pts, e) => pts.slice(1).map((p, i) => ({ a: pts[i], b: p, e }));
    const WALLS = [
      ...chain([[150, 255], [300, 70], [1290, 70], [1470, 135], [1570, 290], [1570, 580], [1470, 732], [1290, 797], [300, 797], [150, 582]], .5),
      /* the two red guides above the flippers */
      ...chain([[265, 239], [326, 163], [458, 176], [474, 204], [397, 244], [305, 265], [265, 239]], .85),
      ...chain([[265, 628], [305, 602], [397, 623], [474, 663], [458, 691], [326, 704], [265, 628]], .85),
    ];
    const FLIP = [
      { px: 153, py: 277, len: 104, rest: 114.4, up: 56 },
      { px: 153, py: 560, len: 104, rest: -115.6, up: -56 },
    ].map((f) => ({ ...f, a: f.rest * Math.PI / 180, w: 0 }));
    const rad = (d) => d * Math.PI / 180;

    let W = 0, H = 0, D = 1, S = 1, OX = 0, OY = 0;
    const size = () => {
      D = Math.min(devicePixelRatio || 1, 2); W = stage.clientWidth; H = stage.clientHeight;
      cv.width = Math.round(W * D); cv.height = Math.round(H * D);
      S = Math.min(W / TW, H / TH); OX = (W - TW * S) / 2; OY = (H - TH * S) / 2;
    };
    new ResizeObserver(size).observe(stage); size();

    const ball = { x: 0, y: 0, vx: 0, vy: 0, live: false, wait: .6, age: 0, still: 0 };
    let score = 0, press = false, user = false, away = 0, autoHold = 0;
    const launch = () => {
      ball.x = 1330; ball.y = 433 + (Math.random() - .5) * 60;
      ball.vx = 380 + Math.random() * 260; ball.vy = (Math.random() < .5 ? -1 : 1) * (240 + Math.random() * 320);
      ball.live = true; ball.age = 0; ball.still = 0;
    };
    const show = () => { scoreEl.textContent = String(score % 1000).padStart(3, '0'); };

    const down = () => { press = true; user = true; away = 0; };
    const up = () => { press = false; };
    stage.addEventListener('pointerdown', (e) => { down(); try { stage.setPointerCapture(e.pointerId); } catch (_) {} });
    stage.addEventListener('pointerup', up);
    stage.addEventListener('pointercancel', up);
    stage.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat) down(); stage.querySelectorAll('[data-hint]').forEach((h) => h.classList.add('done')); } });
    stage.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') up(); });
    stage.addEventListener('blur', up);

    /* the nearest point of a segment to the ball */
    const near = (ax, ay, bx, by, x, y) => {
      const dx = bx - ax, dy = by - ay, t = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
      return [ax + dx * t, ay + dy * t];
    };
    const step = (dt) => {
      /* the flippers */
      const want = user ? press : autoHold > 0;
      for (const f of FLIP) {
        const target = rad(want ? f.up : f.rest), speed = want ? 26 : 14, d = target - f.a;
        const mv = clamp(d, -speed * dt, speed * dt);
        f.w = mv / dt; f.a += mv;
      }
      if (!ball.live) return;
      ball.vx -= G * dt;
      ball.x += ball.vx * dt; ball.y += ball.vy * dt;
      for (const w of WALLS) {
        const [cx, cy] = near(w.a[0], w.a[1], w.b[0], w.b[1], ball.x, ball.y);
        const dx = ball.x - cx, dy = ball.y - cy, d = Math.hypot(dx, dy);
        if (d < R && d > 0) {
          const nx = dx / d, ny = dy / d, vn = ball.vx * nx + ball.vy * ny;
          ball.x = cx + nx * R; ball.y = cy + ny * R;
          if (vn < 0) { ball.vx -= (1 + w.e) * vn * nx; ball.vy -= (1 + w.e) * vn * ny; }
        }
      }
      for (const b of BUMPERS) {
        const dx = ball.x - b.x, dy = ball.y - b.y, d = Math.hypot(dx, dy), min = b.r + R;
        if (d < min && d > 0) {
          const nx = dx / d, ny = dy / d, vn = ball.vx * nx + ball.vy * ny;
          ball.x = b.x + nx * min; ball.y = b.y + ny * min;
          if (vn < 0) {
            ball.vx -= 2 * vn * nx; ball.vy -= 2 * vn * ny;                    /* off the bumper, and a kick with it */
            const out = ball.vx * nx + ball.vy * ny, kick = Math.max(0, 760 - out);
            ball.vx += nx * kick; ball.vy += ny * kick;
            b.hit = 1; score++; show();
          }
        }
      }
      for (const f of FLIP) {
        const tx = f.px + Math.cos(f.a) * f.len, ty = f.py + Math.sin(f.a) * f.len;
        const [cx, cy] = near(f.px, f.py, tx, ty, ball.x, ball.y);
        const dx = ball.x - cx, dy = ball.y - cy, d = Math.hypot(dx, dy), min = R + 15;
        if (d < min && d > 0) {
          const nx = dx / d, ny = dy / d;
          ball.x = cx + nx * min; ball.y = cy + ny * min;
          const sx = -f.w * (cy - f.py), sy = f.w * (cx - f.px);              /* how fast the flipper moves where it touches */
          const vn = (ball.vx - sx) * nx + (ball.vy - sy) * ny;
          if (vn < 0) { ball.vx -= 1.45 * vn * nx; ball.vy -= 1.45 * vn * ny; }
        }
      }
      const sp = Math.hypot(ball.vx, ball.vy);
      if (sp > 2100) { ball.vx *= 2100 / sp; ball.vy *= 2100 / sp; }
      ball.age += dt; ball.still = sp < 40 ? ball.still + dt : 0;
      /* lost past the flippers, out of the table, or stuck: the next ball */
      if (ball.x < 70 || ball.x > TW + 60 || ball.y < -60 || ball.y > TH + 60 || ball.still > 1.5 || ball.age > 45) { ball.live = false; ball.wait = .9; }
    };

    const capsule = (x1, y1, x2, y2, w, style) => { ctx.strokeStyle = style; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); };
    let acc = 0;
    whileSeen(stage, (t, dt) => {
      if (user) { away += dt; if (away > 9 && !press) user = false; }
      if (!ball.live) { ball.wait -= dt; if (ball.wait <= 0 && !calm) launch(); }
      /* nobody playing: flip when the ball comes down to the flippers */
      autoHold -= dt;
      if (!user && ball.live && ball.vx < 60 && ball.x < 268 && ball.x > 120 && autoHold < -.12) autoHold = .16;
      acc = Math.min(acc + dt, .05);
      while (acc >= 1 / 360) { step(1 / 360); acc -= 1 / 360; }

      ctx.setTransform(D, 0, 0, D, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.setTransform(D * S, 0, 0, D * S, D * OX, D * OY);
      if (img.complete && img.naturalWidth) ctx.drawImage(img, 0, 0, TW, TH);
      for (const b of BUMPERS) {
        if (b.hit <= 0) continue;
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = `rgba(255,214,150,${(b.hit * .9).toFixed(2)})`; ctx.lineWidth = 10 + 26 * (1 - b.hit);
        ctx.shadowColor = '#ffb060'; ctx.shadowBlur = 40;
        ctx.beginPath(); ctx.arc(b.x, b.y, b.r + 8 + 30 * (1 - b.hit), 0, 7); ctx.stroke();
        ctx.fillStyle = `rgba(255,236,200,${(b.hit * .35).toFixed(2)})`; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 7); ctx.fill();
        ctx.restore();
        b.hit -= dt * 3.2;
      }
      for (const f of FLIP) {
        const rx = f.px + Math.cos(rad(f.rest)) * f.len, ry = f.py + Math.sin(rad(f.rest)) * f.len;
        capsule(f.px, f.py, rx, ry, 46, 'rgba(22,34,33,.9)');                  /* the bed the still's own flipper lies in */
        const tx = f.px + Math.cos(f.a) * f.len, ty = f.py + Math.sin(f.a) * f.len;
        ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = 14; ctx.shadowOffsetX = -5;
        capsule(f.px, f.py, tx, ty, 30, '#8d3a22'); ctx.restore();
        capsule(f.px, f.py, tx, ty, 18, '#efe6d6');
        capsule(f.px, f.py, tx, ty, 8, '#8d3a22');
        ctx.fillStyle = '#efe6d6'; ctx.beginPath(); ctx.arc(f.px, f.py, 7, 0, 7); ctx.fill();
      }
      if (ball.live) {
        ctx.save();
        ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 16; ctx.shadowOffsetX = -7; ctx.shadowOffsetY = 5;
        const g = ctx.createRadialGradient(ball.x + 6, ball.y - 7, 2, ball.x, ball.y, R);
        g.addColorStop(0, '#fff6d2'); g.addColorStop(.35, '#f0bd4c'); g.addColorStop(1, '#7d4a12');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(ball.x, ball.y, R, 0, 7); ctx.fill();
        ctx.restore();
      }
    })();
  }
  document.querySelectorAll('[data-pinball]').forEach(pinball);
})();
