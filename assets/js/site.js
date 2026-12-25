// Shared: mobile menu, hero pillars, countdown, footer year.
(() => {
  const menu = document.querySelector('.menu'), links = document.getElementById('links');
  if (menu && links) {
    menu.addEventListener('click', () => {
      const open = links.classList.toggle('open');
      menu.setAttribute('aria-expanded', open);
      menu.textContent = open ? 'Close' : 'Menu';
    });
    links.addEventListener('click', e => {
      if (e.target.tagName === 'A') { links.classList.remove('open'); menu.setAttribute('aria-expanded', false); menu.textContent = 'Menu'; }
    });
  }

  // Twelve glowing pillars, one for each year; two hold the speakers, as on the poster.
  const P = document.getElementById('pillars');
  if (P) {
    let html = '', i = 0;
    const cell = (cls, inner, ht) => `<div class="pl ${cls}" style="--i:${i++};height:${ht}%"><i>${inner}</i></div>`;
    html += cell('', '', 46);
    html += cell('', '', 60);
    html += cell('wide', '<span class="tag">Rev. Roy Mathew<span>Founder President</span></span><img src="assets/img/roy-mathew.jpg" alt="">', 86);
    html += cell('', '', 70);
    html += cell('wide', '<span class="tag">Rev. Blesson Vargis<span>Life Coach &amp; Mentor</span></span><img src="assets/img/blesson-vargis.jpg" alt="">', 100);
    html += cell('', '', 64);
    html += cell('', '', 52);
    P.innerHTML = html;
  }

  // Countdown to day one.
  const C = document.getElementById('countdown');
  if (C && window.L12) {
    const start = new Date(L12.eventStart).getTime();
    const put = (k, v) => { const el = C.querySelector(`[data-k="${k}"]`); if (el) el.textContent = v; };
    const tick = () => {
      const ms = start - Date.now();
      if (ms <= 0) { C.innerHTML = '<p class="kicker" style="margin:0">The gathering has begun.</p>'; return; }
      put('d', Math.floor(ms / 864e5));
      put('h', Math.floor(ms / 36e5) % 24);
      put('m', Math.floor(ms / 6e4) % 60);
    };
    tick(); setInterval(tick, 30000);
  }

  document.querySelectorAll('[data-year]').forEach(el => el.textContent = new Date().getFullYear());
})();
