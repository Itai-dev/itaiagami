/* ============================================================
   itaiagami.com — the table (see css/board.css).
   Small behaviours for the tiles. The Tomo family runs on its own
   script (js/board-felt.js, from the Tomo site). No dependencies.
   ============================================================ */
(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const SANITY = 'https://cdn.sanity.io/images/c8rr77b1/production/';

  /* ---------- flip: leaf through a launch's own frames ---------- */
  /* the same stills the Olive and East 7 sites are built from, in their order */
  const FRAMES = {
    olive: [
      '8c33cd35f3caca489582053c75eb73a6d6ea71bc-1400x2502', 'f55da68932293b995acbdc49506ae18c59ffae28-1400x2508',
      '338fdd3b178f2c5826f353f3369df32efb84fa34-1400x2502', '159e30ab0315b7c31934159d11f601f48f1cd564-1400x2502',
      '45a08395ec9ff98b1b19a50d5bc0d70df7f55171-1400x2502', '3160cbc08bd2aac35762b7a8528c9da324bc1e3b-1400x2502',
      'c163a00bfc6560a45b13975a8f2e819a83862593-1400x2502', 'c221d59596b8477dc2f66a0af908b51f82cef7f0-1400x2502',
      '6997633eb40aa6d76dd47f8d66f39adcfce483b6-1400x2502', 'd62fb55d95a9a59c60d0ddf2b8851f89b9481c72-1400x2502',
      'fa869325984033a427f80872d4fe234359e6507c-1400x2502', '458a0bfde1c2042678d40b31bdae41df1cda55af-1400x2502',
    ],
    east7: [
      'bc5aa4774ff38d6f394454eb85fede65aad6c451-2160x3840', 'b4bec64ae5769bc5036a8c0b769402e76f5932f1-2160x3840',
      '490bab8464df70e4fcf63f1b36806599c1799f80-2160x3840', '7a5dd2299d79ff21fd13b7bbcc4827ab37fb8807-2160x3840',
      'c66ae7a343ee721b52d289972679ed1da81f2172-2160x3840', '5c9d83011c795fdafa6937465f122b0eec860948-2160x3840',
      'ca44349a033271e56f279a87268fda7260392c2f-2160x3840', 'c7e3e0711380c38bea104854b4cb916441598b75-2160x3840',
    ],
    /* Channel 13: the case page's own images, from the mark to the brand book */
    ch13: [
      '/assets/opt/77bb87005dfc.webp', '/assets/opt/aefbadcae172.webp', '/assets/opt/d7fd4e53769b.webp',
      '/assets/opt/eac93ab3583a.webp', '/assets/opt/e89149e4b990.webp', '/assets/opt/15a84e7eac60.webp',
    ],
  };

  function flip(stage) {
    const ids = FRAMES[stage.dataset.flip] || [];
    if (!ids.length) return;
    const w = Math.min(1100, Math.round(stage.clientWidth * Math.min(devicePixelRatio || 1, 2) / 100) * 100 || 700);
    const imgs = ids.map((id, i) => {
      const im = new Image();
      im.alt = ''; im.decoding = 'async'; im.draggable = false;
      if (i) im.loading = 'lazy';
      im.onerror = () => { im.style.visibility = 'hidden'; };
      im.src = id[0] === '/' ? id : SANITY + id + '.jpg?w=' + Math.max(500, w) + '&auto=format&q=75';
      stage.appendChild(im);
      return im;
    });
    const ticks = document.createElement('div');
    ticks.className = 'ticks'; ticks.setAttribute('aria-hidden', 'true');
    const marks = ids.map(() => ticks.appendChild(document.createElement('i')));
    stage.appendChild(ticks);

    let at = -1, held = false, timer = 0;
    const show = (i) => {
      i = Math.max(0, Math.min(ids.length - 1, i));
      if (i === at) return;
      at = i;
      imgs.forEach((im, k) => { im.classList.toggle('on', k === i); if (Math.abs(k - i) <= 1) im.loading = 'eager'; });
      marks.forEach((m, k) => m.classList.toggle('on', k === i));
    };
    const fromPointer = (e) => {
      const r = stage.getBoundingClientRect();
      show(Math.floor(((e.clientX - r.left) / r.width) * ids.length));
    };
    /* left alone, it turns a frame every few seconds */
    const idle = () => {
      clearInterval(timer);
      if (!calm) timer = setInterval(() => { if (!held && !document.hidden && seen) show((at + 1) % ids.length); }, 2600);
    };
    let seen = false;
    new IntersectionObserver((es) => { seen = es[0].isIntersecting; }).observe(stage);
    stage.addEventListener('pointerenter', () => { held = true; });
    stage.addEventListener('pointermove', fromPointer);
    stage.addEventListener('pointerdown', fromPointer);
    stage.addEventListener('pointerleave', () => { held = false; idle(); });
    stage.addEventListener('pointercancel', () => { held = false; idle(); });
    show(0); idle();
  }
  document.querySelectorAll('[data-flip]').forEach(flip);


  /* ---------- shared: run a frame loop only while a stage is on screen ---------- */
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

  /* ---------- Taormina: the pointer is the projector ---------- */
  /* The landmark stands in the dark; the mapped scene shows only inside the beam. A click changes the scene. */
  function torch(stage) {
    const SCENES = [
      ['/assets/opt/cfede6c39e69.webp', '50% 74%'],
      ['/assets/opt/f3126a951bfa.webp', '50% 70%'],
      ['/assets/opt/629a9b014570.webp', '50% 34%'],
    ];
    const dim = new Image(), lit = new Image();
    dim.className = 'dim'; lit.className = 'lit';
    for (const im of [dim, lit]) { im.alt = ''; im.draggable = false; stage.prepend(im); }
    const svg = svgEl('svg', { 'aria-hidden': 'true' }, stage);
    const beam = svgEl('polygon', { fill: 'rgba(255,244,220,.10)' }, svg);
    const ring = svgEl('circle', { fill: 'none', stroke: 'rgba(255,244,220,.35)', 'stroke-width': 1 }, svg);
    let scene = -1;
    const show = (i) => {
      scene = (i + SCENES.length) % SCENES.length;
      const [src, pos] = SCENES[scene];
      for (const im of [dim, lit]) { im.src = src; im.style.objectPosition = pos; }
    };
    show(0);
    SCENES.forEach(([src]) => { const pre = new Image(); pre.src = src; });

    let x = .5, y = .5, tx = .5, ty = .5, held = false, since = 0;
    const at = (e) => { const r = stage.getBoundingClientRect(); tx = (e.clientX - r.left) / r.width; ty = (e.clientY - r.top) / r.height; };
    stage.addEventListener('pointerenter', (e) => { held = true; at(e); });
    stage.addEventListener('pointermove', (e) => { held = true; at(e); });
    stage.addEventListener('pointerleave', () => { held = false; since = 0; });
    stage.addEventListener('click', () => {
      stage.classList.add('swap');
      setTimeout(() => { show(scene + 1); stage.classList.remove('swap'); }, 260);
    });
    whileSeen(stage, (t, dt) => {
      const w = stage.clientWidth, h = stage.clientHeight;
      if (!held && !calm) { since += dt; if (since > 1.2) { tx = .5 + .36 * Math.sin(t * .31); ty = .56 + .2 * Math.sin(t * .47 + 1); } }
      const k = calm ? 1 : Math.min(1, dt * 7);
      x += (tx - x) * k; y += (ty - y) * k;
      const rad = Math.max(90, h * .56), px = x * w, py = y * h;
      stage.style.setProperty('--x', px.toFixed(1) + 'px');
      stage.style.setProperty('--y', py.toFixed(1) + 'px');
      stage.style.setProperty('--rad', rad.toFixed(0) + 'px');
      /* the cone, from the projector below the frame to the two edges of the pool of light */
      const ox = w / 2, oy = h * 1.25, a = Math.atan2(py - oy, px - ox) + Math.PI / 2;
      const ex = Math.cos(a) * rad * .82, ey = Math.sin(a) * rad * .82;
      beam.setAttribute('points', `${ox},${oy} ${(px - ex).toFixed(1)},${(py - ey).toFixed(1)} ${(px + ex).toFixed(1)},${(py + ey).toFixed(1)}`);
      ring.setAttribute('cx', px.toFixed(1)); ring.setAttribute('cy', py.toFixed(1)); ring.setAttribute('r', (rad * .82).toFixed(1));
    })();
  }
  document.querySelectorAll('[data-torch]').forEach(torch);

  /* ---------- Tidhar: move the sun over the masterplan ---------- */
  /* The film draws sun, wind and flow back onto the aerial. Here the sun is yours: it goes round the park
     with the pointer, its rays cross the plan, and the light on the photograph turns with it. */
  function sun(stage) {
    const svg = stage.querySelector('svg'), wash = stage.querySelector('.wash');
    const CX = 700, CY = 395, R = 292;            /* the park's centre and the sun's path, in the still's own pixels */
    const line = { stroke: '#fff', 'stroke-width': 2, fill: 'none', 'stroke-linecap': 'round' };
    svgEl('circle', { cx: CX, cy: CY, r: R, ...line, 'stroke-width': 1.5, 'stroke-dasharray': '2 9', opacity: .75 }, svg);
    const rays = [-2, -1, 0, 1, 2].map(() => svgEl('path', { ...line, 'stroke-dasharray': '10 8', opacity: .8 }, svg));
    const heads = rays.map(() => svgEl('path', { ...line }, svg));
    const disc = svgEl('g', {}, svg);
    svgEl('circle', { r: 13, ...line, 'stroke-width': 3 }, disc);
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      svgEl('line', { x1: Math.cos(a) * 20, y1: Math.sin(a) * 20, x2: Math.cos(a) * 28, y2: Math.sin(a) * 28, ...line, 'stroke-width': 3 }, disc);
    }
    const label = svgEl('text', { 'text-anchor': 'middle' }, svg);

    let ang = Math.PI * .1, target = ang, held = false, since = 9;
    const at = (e) => {
      const m = svg.getScreenCTM(); if (!m) return;
      const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
      target = Math.atan2(p.y - CY, p.x - CX);
    };
    stage.addEventListener('pointermove', (e) => { held = true; at(e); });
    stage.addEventListener('pointerdown', (e) => { held = true; at(e); });
    stage.addEventListener('pointerleave', () => { held = false; since = 0; });
    const pad = (n) => String(n).padStart(2, '0');
    whileSeen(stage, (t, dt) => {
      if (!held && !calm) { since += dt; if (since > 1.5) target = Math.PI * (.5 - .42 * Math.cos(t * .18)); }   /* left alone: a slow day, east to west */
      let d = target - ang; d = Math.atan2(Math.sin(d), Math.cos(d));
      ang += d * (calm ? 1 : Math.min(1, dt * 6));
      const c = Math.cos(ang), s = Math.sin(ang), sx = CX + c * R, sy = CY + s * R;
      disc.setAttribute('transform', `translate(${sx.toFixed(1)} ${sy.toFixed(1)})`);
      rays.forEach((ray, i) => {
        const o = (i - 2) * 62, ox = -s * o, oy = c * o;                 /* side by side, across the light */
        const x1 = sx + ox - c * 52, y1 = sy + oy - s * 52, x2 = CX + ox - c * (150 - Math.abs(i - 2) * 26), y2 = CY + oy - s * (150 - Math.abs(i - 2) * 26);
        ray.setAttribute('d', `M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}`);
        const hx = x2 + c * 16, hy = y2 + s * 16;
        heads[i].setAttribute('d', `M${(hx - s * 8).toFixed(1)} ${(hy + c * 8).toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}L${(hx + s * 8).toFixed(1)} ${(hy - c * 8).toFixed(1)}`);
      });
      /* east is right, south is down: the lower half of the circle is the day */
      const deg = ((ang * 180 / Math.PI) % 360 + 360) % 360;
      const hours = 6 + deg / 15, hh = Math.floor(hours) % 24, mm = Math.floor((hours % 1) * 6) * 10;
      const day = deg <= 180;
      label.textContent = pad(hh) + ':' + pad(mm);
      label.setAttribute('x', (sx + c * 4).toFixed(1));
      label.setAttribute('y', (sy + (s > 0 ? 58 : -42)).toFixed(1));
      const low = day ? Math.abs(Math.cos(ang)) : 1;                      /* 1 at sunrise and sunset, 0 at noon */
      const warm = day ? `rgba(255,${Math.round(205 - 70 * low)},${Math.round(120 - 80 * low)},${(.5 + .25 * low).toFixed(2)})` : 'rgba(40,58,120,.55)';
      const cool = day ? `rgba(30,50,110,${(.3 + .3 * low).toFixed(2)})` : 'rgba(8,12,40,.8)';
      wash.style.background = `linear-gradient(${(ang * 180 / Math.PI + 270).toFixed(1)}deg, ${warm}, ${cool})`;
    })();
  }
  document.querySelectorAll('[data-sun]').forEach(sun);

  /* ---------- Community Lights: paint the candles ---------- */
  /* Nine columns of light, as the installation stood. The brush paints across them all; a click leaves a star.
     Left alone it paints by itself, and old strokes fade so there is always room for the next person. */
  function paint(stage) {
    const cv = stage.querySelector('canvas'), inks = stage.querySelector('.inks');
    const ctx = cv.getContext('2d'), layer = document.createElement('canvas'), lx = layer.getContext('2d');
    const INKS = ['#35e3d2', '#ffd24a', '#ff5aa5', '#9b6bff', '#ffffff'];
    let ink = 0, W = 0, H = 0, D = 1, cols = [];
    INKS.forEach((c, i) => {
      const b = document.createElement('button');
      b.type = 'button'; b.style.setProperty('--ink-c', c); b.setAttribute('aria-label', 'Colour ' + (i + 1));
      b.setAttribute('aria-pressed', i === ink ? 'true' : 'false');
      b.addEventListener('click', (e) => { e.stopPropagation(); ink = i; auto = false; [...inks.children].forEach((x, k) => x.setAttribute('aria-pressed', k === i ? 'true' : 'false')); });
      inks.appendChild(b);
    });
    const size = () => {
      D = Math.min(devicePixelRatio || 1, 2); W = stage.clientWidth; H = stage.clientHeight;
      const keep = document.createElement('canvas'); keep.width = layer.width || 1; keep.height = layer.height || 1;
      if (layer.width) keep.getContext('2d').drawImage(layer, 0, 0);
      for (const c of [cv, layer]) { c.width = Math.round(W * D); c.height = Math.round(H * D); }
      if (keep.width > 1) lx.drawImage(keep, 0, 0, layer.width, layer.height);
      const n = 9, span = Math.min(W * .8, H * 2.1), cw = span / (n + (n - 1) * .42), gap = cw * .42, x0 = (W - span) / 2, base = H * .9;
      cols = Array.from({ length: n }, (_, i) => { const h = H * (i === 4 ? .64 : .52); return { x: x0 + i * (cw + gap), y: base - h, w: cw, h }; });
    };
    new ResizeObserver(size).observe(stage); size();

    const stroke = (x1, y1, x2, y2, c, soft) => {
      lx.save(); lx.scale(D, D);
      lx.globalCompositeOperation = 'lighter';
      lx.strokeStyle = c; lx.lineCap = 'round'; lx.lineWidth = Math.max(7, cols[0].w * .5);
      lx.shadowColor = c; lx.shadowBlur = 14;
      lx.globalAlpha = soft ? .16 : .4;
      lx.beginPath(); lx.moveTo(x1, y1); lx.lineTo(x2, y2); lx.stroke();
      lx.restore();
    };
    const star = (x, y, c) => {
      const r = cols[0].w * 1.1;
      lx.save(); lx.scale(D, D); lx.translate(x, y); lx.fillStyle = c; lx.shadowColor = c; lx.shadowBlur = 18;
      lx.beginPath();
      for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .45 : r; lx.lineTo(Math.cos(a) * q, Math.sin(a) * q); }
      lx.closePath(); lx.fill(); lx.restore();
    };

    let last = null, auto = true, away = 0, moved = 0, fade = 0;
    const pos = (e) => { const r = stage.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    cv.addEventListener('pointerdown', (e) => { auto = false; last = pos(e); moved = 0; try { cv.setPointerCapture(e.pointerId); } catch (_) {} });
    cv.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse' && !e.buttons) return;
      auto = false; away = 0;
      const p = pos(e);
      if (last) { stroke(last[0], last[1], p[0], p[1], INKS[ink]); moved += Math.hypot(p[0] - last[0], p[1] - last[1]); }
      last = p;
    });
    cv.addEventListener('pointerup', (e) => { if (moved < 4) { const p = pos(e); star(p[0], p[1], INKS[ink]); } if (e.pointerType !== 'mouse') last = null; });
    cv.addEventListener('pointerleave', () => { last = null; });

    let ap = null;
    whileSeen(stage, (t, dt) => {
      /* the brush that paints when nobody does */
      if (!auto) { away += dt; if (away > 6 && !calm) { auto = true; ap = null; } }
      if (auto && !calm) {
        const x = W * (.5 + .4 * Math.sin(t * .55)), y = H * (.6 + .24 * Math.sin(t * 1.3 + .6));
        if (ap) stroke(ap[0], ap[1], x, y, INKS[Math.floor(t / 4) % (INKS.length - 1)], true);
        ap = [x, y];
      }
      /* old paint thins out */
      fade += dt;
      if (fade > .5) { fade = 0; lx.save(); lx.globalCompositeOperation = 'destination-out'; lx.fillStyle = 'rgba(0,0,0,.07)'; lx.fillRect(0, 0, layer.width, layer.height); lx.restore(); }

      ctx.setTransform(D, 0, 0, D, 0, 0);
      ctx.clearRect(0, 0, W, H);
      const glow = ctx.createLinearGradient(0, H * .55, 0, H);
      glow.addColorStop(0, 'rgba(60,30,120,0)'); glow.addColorStop(1, 'rgba(90,40,160,.28)');
      ctx.fillStyle = glow; ctx.fillRect(0, 0, W, H);
      cols.forEach((c, i) => {
        ctx.save();
        ctx.beginPath(); ctx.rect(c.x, c.y, c.w, c.h); ctx.clip();
        const g = ctx.createLinearGradient(0, c.y, 0, c.y + c.h);
        g.addColorStop(0, '#2a1a6e'); g.addColorStop(1, '#16124a');
        ctx.fillStyle = g; ctx.fillRect(c.x, c.y, c.w, c.h);
        ctx.drawImage(layer, 0, 0, W, H);
        ctx.restore();
        ctx.strokeStyle = 'rgba(255,255,255,.22)'; ctx.lineWidth = 1; ctx.strokeRect(c.x + .5, c.y + .5, c.w - 1, c.h - 1);
        /* the flame, a line of orange light */
        const f = 1 + (calm ? 0 : .08 * Math.sin(t * 5 + i * 1.7)), fw = c.w * .34, fh = c.w * .95 * f, fx = c.x + c.w / 2, fy = c.y - c.w * .18;
        ctx.save(); ctx.strokeStyle = '#ff9a3c'; ctx.lineWidth = 2; ctx.shadowColor = '#ff7a1a'; ctx.shadowBlur = 10;
        ctx.beginPath(); ctx.moveTo(fx, fy - fh);
        ctx.bezierCurveTo(fx + fw * 1.5, fy - fh * .45, fx + fw, fy, fx, fy);
        ctx.bezierCurveTo(fx - fw, fy, fx - fw * 1.5, fy - fh * .45, fx, fy - fh);
        ctx.stroke(); ctx.restore();
      });
    })();
  }
  document.querySelectorAll('[data-paint]').forEach(paint);


  /* ---------- Reel Estate: stand in the sample penthouse ---------- */
  /* The living room of the product's own sample property, as a strip of its 360° render. Drag to look round;
     the four hours are the four renders the tour itself offers. Left alone it turns slowly and the day passes. */
  function tour(stage) {
    const HOURS = ['morning', 'day', 'sunset', 'night'];
    const bar = stage.querySelector('.hours');
    const layers = HOURS.map((h) => {
      const d = document.createElement('div');
      d.className = 'pano'; d.style.backgroundImage = `url(/assets/board/reelestate/living-${h}.webp)`;
      stage.prepend(d);
      return d;
    });
    let hour = -1, picked = false;
    const buttons = HOURS.map((h, i) => {
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = h;
      b.addEventListener('click', (e) => { e.stopPropagation(); picked = true; set(i); });
      b.addEventListener('pointerdown', (e) => e.stopPropagation());
      bar.appendChild(b);
      return b;
    });
    function set(i) {
      hour = (i + HOURS.length) % HOURS.length;
      layers.forEach((l, k) => l.classList.toggle('on', k === hour));
      buttons.forEach((b, k) => b.setAttribute('aria-pressed', k === hour ? 'true' : 'false'));
    }
    set(2);

    let px = 0, v = 0, held = false, lastX = 0, idle = 0, clock = 0;
    stage.addEventListener('pointerdown', (e) => { held = true; lastX = e.clientX; v = 0; stage.classList.add('held'); try { stage.setPointerCapture(e.pointerId); } catch (_) {} });
    stage.addEventListener('pointermove', (e) => { if (!held) return; const dx = e.clientX - lastX; lastX = e.clientX; px += dx; v = dx * 60; });
    const up = () => { held = false; idle = 0; stage.classList.remove('held'); };
    stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
    whileSeen(stage, (t, dt) => {
      if (!held) {
        idle += dt;
        px += v * dt; v *= Math.pow(.04, dt);                       /* what is left of the throw */
        if (!calm && idle > 1.2) px -= 14 * dt;                      /* then a slow turn */
        if (!calm && !picked) { clock += dt; if (clock > 6) { clock = 0; set(hour + 1); } }
      }
      stage.style.setProperty('--px', px.toFixed(1) + 'px');
    })();
  }
  document.querySelectorAll('[data-tour]').forEach(tour);

  /* ---------- hints fade after the first touch ---------- */
  document.querySelectorAll('[data-hint]').forEach((h) => {
    h.parentElement.addEventListener('pointerdown', () => h.classList.add('done'), { once: true });
  });

  /* ---------- the way in: the chips write the email's first line ---------- */
  const brief = $('#brief');
  if (brief) {
    const line = $('#brief-line'), go = $('#brief-go');
    const chips = [...brief.querySelectorAll('.chips button')];
    const list = (a) => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
    const update = () => {
      const picked = chips.filter((c) => c.getAttribute('aria-pressed') === 'true').map((c) => c.textContent.trim().toLowerCase());
      if (!picked.length) {
        line.textContent = 'Pick what fits. The email writes its own first line.';
        line.classList.remove('set');
        go.href = '/contact.html';
        return;
      }
      const first = 'Hi Itai, I am launching ' + list(picked) + '.';
      line.textContent = first;
      line.classList.add('set');
      go.href = 'mailto:itaiagami@gmail.com?subject=' + encodeURIComponent('Launching ' + list(picked)) + '&body=' + encodeURIComponent(first + '\n\n');
    };
    chips.forEach((c) => c.addEventListener('click', () => {
      c.setAttribute('aria-pressed', c.getAttribute('aria-pressed') === 'true' ? 'false' : 'true');
      update();
    }));
  }
})();
