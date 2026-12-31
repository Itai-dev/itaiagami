/* ============================================================
   itaiagami.com — the table (see css/board.css, js/board.js).
   The things you can pick up: how the tiles land on the table,
   and the pieces with weight to them. No dependencies.
     Channel 13   the mark in five pieces; pull it apart, it holds together
     Riddle       one of the games as a 3D object to turn and take apart
     The rail     nine more projects on hangers, to flick through
     Tomo         stickers to put anywhere on the table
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
      const st = e.target.closest && e.target.closest('.stage, .stuck');
      const tile = st && e.target.closest('[data-do]');                  /* the nearest word wins: a part of a tile can have its own */
      const was = on; on = !!tile && !e.target.closest('.hours, .inks');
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
     Riddle: one of the games, as an object in the hand.
     Eight blocks in the brand's four colours, built of plain boxes in CSS 3D. Drag to turn it,
     let go and it keeps turning; a tap takes it apart and a second tap puts it back.
     ============================================================ */
  function turn(stage) {
    /* x, y (up), z (toward you), width, height, depth, colour, face */
    const SPEC = [
      [0, 0, 0, 2, 1, 2, 'y', 'snout'], [2, 0, 0, 1, 2, 2, 'b'], [0, 1, 0, 2, 1, 2, 'c', 'ears'], [0, 2, 0, 1, 1, 2, 'r', 'plain'],
      [1, 2, 1, 1, 1, 1, 'y', 'comb'], [1, 2, 0, 1, 1, 1, 'c'], [2, 2, 0, 1, 1, 2, 'r'], [.5, 3, .5, 2, 1, 1, 'b', 'plain'],
    ];
    const C = [1.5, 2, 1];                                           /* the middle of the tower */
    const obj = document.createElement('div'); obj.className = 'obj';
    const P = SPEC.map(([x, y, z, w, h, d, k, face]) => {
      const el = document.createElement('div');
      el.className = 'pc k-' + k + (face ? ' f-' + face : '');
      el.style.cssText = `--w:${w};--h:${h};--d:${d}`;
      el.innerHTML = '<i class="f">' + (face ? '<b class="eye"></b><b class="eye"></b>' : '') + '</i><i class="k"></i><i class="r"></i><i class="l"></i><i class="t"></i><i class="o"></i>';
      obj.appendChild(el);
      return { el, c: [x + w / 2 - C[0], y + h / 2 - C[1], z + d / 2 - C[2]] };
    });
    const shade = document.createElement('i'); shade.className = 'shade'; shade.setAttribute('aria-hidden', 'true');
    stage.append(shade, obj);

    let U = 40;
    const size = () => { U = Math.max(18, Math.min(stage.clientHeight / 7, stage.clientWidth / 6.8)); stage.style.setProperty('--u', U.toFixed(2) + 'px'); };
    new ResizeObserver(size).observe(stage); size();

    let yaw = -32, pitch = -18, vyaw = 0, held = false, moved = 0, last = [0, 0], lastT = 0, quiet = 0;
    let apart = 0, e = 0, ve = 0, show = 0;
    stage.addEventListener('pointerdown', (ev) => {
      held = true; moved = 0; last = [ev.clientX, ev.clientY]; lastT = performance.now(); vyaw = 0; quiet = 0; show = 0;
      stage.classList.add('held');
      try { stage.setPointerCapture(ev.pointerId); } catch (_) {}
    });
    stage.addEventListener('pointermove', (ev) => {
      if (!held) return;
      const dx = ev.clientX - last[0], dy = ev.clientY - last[1], now = performance.now(), dt = Math.max(8, now - lastT) / 1000;
      moved += Math.abs(dx) + Math.abs(dy);
      yaw += dx * .55; pitch = clamp(pitch - dy * .3, -46, 14);
      vyaw = vyaw * .5 + (dx * .55 / dt) * .5;
      last = [ev.clientX, ev.clientY]; lastT = now;
    });
    const up = (ev) => {
      if (!held) return;
      held = false; stage.classList.remove('held'); quiet = 0;
      if (ev.type === 'pointerup' && moved < 6) { apart = apart ? 0 : 1; vyaw = 0; }       /* a tap: apart, or back together */
      else if (performance.now() - lastT > 90) vyaw = 0;
      vyaw = clamp(vyaw, -900, 900);
    };
    stage.addEventListener('pointerup', up);
    stage.addEventListener('pointercancel', up);

    whileSeen(stage, (t, dt) => {
      if (!held) {
        quiet += dt;
        yaw += vyaw * dt; vyaw *= Math.pow(.18, dt);
        if (!calm && quiet > 1.4) yaw += 16 * dt * Math.min(1, (quiet - 1.4) / 1.5);     /* left alone it keeps turning, slowly */
        if (!calm && quiet > 7 && !apart) { show += dt; if (show > 6) show = 0; }            /* and now and then shows how it comes apart */
      }
      const want = apart || (show > 4.4 ? 1 : 0);
      if (calm) e = want; else { ve += ((want - e) * 120 - ve * 13) * dt; e += ve * dt; }
      obj.style.transform = `rotateX(${pitch.toFixed(2)}deg) rotateY(${yaw.toFixed(2)}deg)`;
      const k = U * (1 + e * .5);
      for (const p of P) p.el.style.transform = `translate3d(${(p.c[0] * k).toFixed(1)}px,${(-p.c[1] * k).toFixed(1)}px,${(p.c[2] * k).toFixed(1)}px)`;
      shade.style.transform = `translate(-50%,0) scale(${(1 + e * .5).toFixed(2)},1)`;
    })();
  }
  document.querySelectorAll('[data-turn]').forEach(turn);


  /* ============================================================
     The rail: nine more projects, hung up to be flicked through.
     Each one hangs from the rod by its own hanger. Drag the rail and they swing with it,
     let go and it runs on; a click on a card opens that project.
     ============================================================ */
  function rail(stage) {
    const WORK = [
      ['museum-of-natural-history', 'Museum of Natural History'], ['sky-max', 'SkyMax'], ['tower-of-david', 'Tower of David'],
      ['partner-tv', 'Partner TV'], ['national-library-of-israel', 'National Library of Israel'], ['interactive-elections-kan-11', 'Kan 11 Elections'],
      ['google-shopping-il', 'Google Shopping'], ['ten-facts-kan-11', 'Kan 11: 10 Facts'], ['sodastream', 'SodaStream'],
    ];
    const rod = document.createElement('i'); rod.className = 'rod'; rod.setAttribute('aria-hidden', 'true'); stage.appendChild(rod);
    const H = WORK.map(([slug, name], i) => {
      const a = document.createElement('a');
      a.className = 'hang'; a.href = '/work/' + slug + '.html'; a.draggable = false;
      a.innerHTML = '<svg class="hanger" viewBox="0 0 100 34" preserveAspectRatio="none" aria-hidden="true"><path d="M50 9V15L4 33H96L50 15" vector-effect="non-scaling-stroke"/><path d="M50 9C50 2 59 2 59 6" vector-effect="non-scaling-stroke"/></svg>'
        + '<span class="card"><img src="/assets/board/rail/' + slug + '.webp" alt="" loading="lazy" draggable="false"></span><span class="name">' + name + '</span>';
      stage.appendChild(a);
      return { a, i, th: 0, w: 0, stiff: 34 + (i * 7 % 5) * 3 };
    });

    let W = 0, cw = 100, step = 120, L = 1;
    const size = () => {
      W = stage.clientWidth; const h = stage.clientHeight;
      cw = Math.min(h * .6 * .75, W * .56); step = cw * 1.16; L = step * H.length;
      stage.style.setProperty('--cw', cw.toFixed(1) + 'px');
    };
    new ResizeObserver(size).observe(stage); size();

    let x = 0, v = 0, pv = 0, held = false, dragged = false, startX = 0, lastX = 0, lastT = 0, over = false, id = 0;
    x = -step * .35;
    stage.addEventListener('pointerdown', (e) => { held = true; dragged = false; startX = lastX = e.clientX; lastT = performance.now(); v = 0; id = e.pointerId; });
    stage.addEventListener('pointermove', (e) => {
      over = true;
      if (!held) return;
      const dx = e.clientX - lastX, now = performance.now(), dt = Math.max(8, now - lastT) / 1000;
      if (!dragged && Math.abs(e.clientX - startX) > 6) { dragged = true; stage.classList.add('held'); try { stage.setPointerCapture(id); } catch (_) {} }
      if (dragged) { x += dx; v = v * .4 + (dx / dt) * .6; }
      lastX = e.clientX; lastT = now;
    });
    const up = () => { if (!held) return; held = false; stage.classList.remove('held'); if (performance.now() - lastT > 90) v = 0; v = clamp(v, -2600, 2600); };
    stage.addEventListener('pointerup', up);
    stage.addEventListener('pointercancel', up);
    stage.addEventListener('pointerleave', () => { over = false; });
    stage.addEventListener('click', (e) => { if (dragged) { e.preventDefault(); e.stopPropagation(); dragged = false; } }, true);
    H.forEach((h) => {
      h.a.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse' && !held) h.w += (Math.random() < .5 ? -1 : 1) * .5; });
      h.a.addEventListener('focus', () => { const at = ((h.i * step + x) % L + L) % L; x += W / 2 - cw / 2 - at; v = 0; });     /* by keyboard: bring it to the middle */
    });

    whileSeen(stage, (t, dt) => {
      if (!held) {
        x += v * dt; v *= Math.pow(.2, dt);
        if (!calm && !over && Math.abs(v) < 30) x -= 22 * dt;                            /* left alone it drifts along */
      }
      const vel = dragged || !held ? v : 0, acc = dt ? (vel - pv) / dt : 0; pv = vel;
      for (const h of H) {
        const px = ((h.i * step + x) % L + L) % L - step;
        if (!calm) {
          h.w += (-h.stiff * h.th - 3.4 * h.w - acc * .00042) * dt;
          h.th = clamp(h.th + h.w * dt, -.6, .6);
        }
        h.a.style.transform = `translate3d(${px.toFixed(1)}px,0,0) rotate(${(h.th + (calm ? 0 : Math.sin(t * .9 + h.i * 1.7) * .012)).toFixed(4)}rad)`;
      }
    })();
  }
  document.querySelectorAll('[data-rail]').forEach(rail);


  /* ============================================================
     Tomo: stickers.
     The five felt characters again, die-cut. Take one from the sheet and put it anywhere on the table:
     it stays where you leave it, over whatever is under it, and can be picked up again.
     Dropped back on the sheet, or double-clicked, it is gone.
     ============================================================ */
  function stickers(sheet) {
    const stage = sheet.closest('.stage');
    const layer = document.createElement('div'); layer.className = 'stuck'; document.body.appendChild(layer);
    const MAX = 24, all = [];
    const build = (felt) => {
      const s = document.createElement('span'); s.className = 'stk';
      const inn = document.createElement('span'); inn.className = 'stk-in';
      const body = felt.querySelector('.body').cloneNode(); body.className = 'b'; body.removeAttribute('loading'); body.draggable = false;
      const gaze = document.createElement('span'); gaze.className = 'gaze';
      const eyes = felt.querySelector('.eyes-open').cloneNode(true); eyes.style.opacity = 1; eyes.style.transform = '';
      eyes.querySelectorAll('img').forEach((im) => { im.draggable = false; });
      gaze.appendChild(eyes); inn.append(body, gaze); s.appendChild(inn);
      return s;
    };
    const kinds = [...stage.querySelectorAll('.tomo .felt')];
    if (!kinds.length) return;

    const place = (s, pageX, pageY) => {                                         /* x as a share of the page's width, so it holds when the window changes */
      s.style.left = (pageX / document.documentElement.clientWidth * 100).toFixed(3) + '%';
      s.style.top = pageY.toFixed(1) + 'px';
    };
    const put = (kind, pageX, pageY, rot) => {
      const s = build(kinds[kind]); s.classList.add('on-table');
      const st = { s, rot: rot == null ? (Math.random() - .5) * 26 : rot, tilt: 0, vt: 0, held: false };
      s.firstChild.style.setProperty('--rot', st.rot.toFixed(1) + 'deg');
      place(s, pageX, pageY); layer.appendChild(s); all.push(st);
      if (all.length > MAX) all.shift().s.remove();
      s.addEventListener('pointerdown', (e) => grab(st, e));
      s.addEventListener('dblclick', () => remove(st));
      return st;
    };
    const remove = (st) => { st.s.classList.add('gone'); setTimeout(() => st.s.remove(), 220); const i = all.indexOf(st); if (i >= 0) all.splice(i, 1); };

    let cur = null, lastX = 0, lastT = 0, raf = 0;
    const grab = (st, e) => {
      e.preventDefault(); e.stopPropagation();
      cur = st; st.held = true; lastX = e.clientX; lastT = performance.now();
      st.s.classList.add('held'); layer.appendChild(st.s);
      try { st.s.setPointerCapture(e.pointerId); } catch (_) {}
      const move = (ev) => {
        place(st.s, ev.clientX + scrollX, ev.clientY + scrollY);
        const now = performance.now(), dt = Math.max(8, now - lastT) / 1000;
        st.vt += clamp((ev.clientX - lastX) / dt * .012, -30, 30) - st.tilt * .2;       /* it trails behind the hand */
        lastX = ev.clientX; lastT = now;
        if (!raf) raf = requestAnimationFrame(sway);
      };
      const drop = (ev) => {
        st.s.removeEventListener('pointermove', move); st.s.removeEventListener('pointerup', drop); st.s.removeEventListener('pointercancel', drop);
        st.held = false; cur = null; st.s.classList.remove('held');
        const r = sheet.getBoundingClientRect();
        if (ev.type === 'pointerup' && ev.clientX > r.left - 8 && ev.clientX < r.right + 8 && ev.clientY > r.top - 8 && ev.clientY < r.bottom + 8) { remove(st); return; }
        st.rot = clamp(st.rot + st.tilt * .5, -24, 24);
        st.s.firstChild.style.setProperty('--rot', st.rot.toFixed(1) + 'deg');
        st.s.classList.remove('slap'); void st.s.offsetWidth; st.s.classList.add('slap');
        if (!raf) raf = requestAnimationFrame(sway);
      };
      st.s.addEventListener('pointermove', move); st.s.addEventListener('pointerup', drop); st.s.addEventListener('pointercancel', drop);
      place(st.s, e.clientX + scrollX, e.clientY + scrollY);
    };
    const sway = () => {
      raf = 0; let alive = false;
      for (const st of all) {
        if (calm) { st.tilt = st.vt = 0; }
        st.vt += (-st.tilt * 160 - st.vt * 14) / 60; st.tilt += st.vt / 60;
        if (Math.abs(st.tilt) > .05 || Math.abs(st.vt) > .5 || st.held) alive = true; else st.tilt = st.vt = 0;
        st.s.firstChild.style.setProperty('--tilt', st.tilt.toFixed(2) + 'deg');
      }
      if (alive) raf = requestAnimationFrame(sway);
    };

    /* the sheet: one of each, always there to take */
    kinds.forEach((felt, i) => {
      const src = build(felt); src.classList.add('src'); src.setAttribute('role', 'button'); src.setAttribute('aria-label', 'Take a Tomo sticker');
      src.firstChild.style.setProperty('--rot', ((i % 2 ? 1 : -1) * (4 + i * 2)) + 'deg');
      src.addEventListener('pointerdown', (e) => { const st = put(i, e.clientX + scrollX, e.clientY + scrollY); grab(st, e); });
      sheet.appendChild(src);
    });

    /* two already on the table, so it is plain that they go anywhere */
    const first = () => {
      const r = stage.getBoundingClientRect(); if (!r.width) return;
      const wide = document.documentElement.clientWidth > 760;
      if (wide) { put(2, r.left + scrollX - 40, r.top + scrollY + 64, -13); put(4, r.right + scrollX + 5, r.bottom + scrollY - 72, 11); }
      else put(2, r.right + scrollX - 30, r.top + scrollY - 30, 12);
    };
    if (document.readyState === 'complete') first(); else addEventListener('load', first);
  }
  document.querySelectorAll('[data-stickers]').forEach(stickers);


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
