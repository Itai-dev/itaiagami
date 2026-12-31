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
      im.src = SANITY + id + '.jpg?w=' + Math.max(500, w) + '&auto=format&q=75';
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
