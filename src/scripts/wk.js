/* WolfsKnigge Redesign D: gemeinsame Effekte für alle Seiten.
   Jeder Baustein prüft selbst, ob es ihn auf der Seite gibt. */
(function () {
  'use strict';
  var d = document, root = d.documentElement;
  var $ = function (s, r) { return (r || d).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var calm = root.classList.contains('calm');
  var vh = window.innerHeight;
  window.addEventListener('resize', function () { vh = window.innerHeight; schedule(); });

  /* "Angebote" in Tab-Leiste und Menü springt zum Abschnitt, wenn es ihn auf der Seite gibt */
  if (d.getElementById('angebote')) $$('[data-angebote]').forEach(function (a) { a.setAttribute('href', '#angebote'); });

  /* Menü schließt nach Sprunglink */
  $$('#menu a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function () { var m = $('#menu'); if (m && m.hidePopover) m.hidePopover(); });
  });

  /* Überschriften: Worte leuchten beim Scrollen auf, weiße und orange Teile */
  var lits = $$('.lit').map(function (h) {
    $$('[data-words]', h).forEach(function (part) {
      part.innerHTML = part.textContent.split(/\s+/).filter(Boolean).map(function (w) { return '<span class="w">' + w + '</span>'; }).join(' ');
    });
    return { el: h, words: $$('.w', h) };
  });
  function litUpdate() {
    if (calm) return;
    lits.forEach(function (l) {
      var r = l.el.getBoundingClientRect(), words = l.words;
      if (r.top > vh || r.bottom < 0) return;
      var q = clamp((vh * 0.88 - r.top) / (vh * 0.5), 0, 1) * (words.length + 1);
      for (var i = 0; i < words.length; i++) words[i].style.opacity = (0.14 + 0.86 * clamp(q - i, 0, 1)).toFixed(2);
    });
  }

  var hasIO = 'IntersectionObserver' in window;

  /* Bewertungen trudeln als Nachrichten ein */
  if (hasIO) {
    var queueAt = 0;
    var chatIO = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        chatIO.unobserve(e.target);
        var el = e.target, now = performance.now(), start = Math.max(now, queueAt);
        queueAt = start + 500;
        setTimeout(function () { el.classList.add('t'); setTimeout(function () { el.classList.remove('t'); el.classList.add('s'); }, 800); }, start - now);
      });
    }, { rootMargin: '0px 0px -12% 0px' });
    $$('.msg').forEach(function (m) { chatIO.observe(m); });
  } else {
    $$('.msg').forEach(function (m) { m.classList.add('s'); });
  }

  /* Ablauf: Zählwerk wechselt synchron mit der Schritt-Überschrift */
  var odo = $('.odo'), strip = $('.odo-strip'), steps = $$('.step-list li'), heads = steps.map(function (li) { return $('h3', li); }), curStep = -1;
  function setStep(n) {
    if (n === curStep) return;
    curStep = n;
    steps.forEach(function (s, i) { s.classList.toggle('active', i === n); });
    if (strip) strip.style.transform = 'translateY(-' + n * (100 / steps.length) + '%)';
  }
  function stepUpdate() {
    if (!odo || !steps.length) return;
    var o = odo.getBoundingClientRect();
    if (!o.height) { setStep(0); return; }
    var line = o.top + 56, n = 0;
    for (var i = 0; i < heads.length; i++) if (heads[i] && heads[i].getBoundingClientRect().top <= line) n = i;
    setStep(n);
  }

  /* Bild vor dem Footer: Parallaxe */
  var pars = $$('[data-par]');
  function parUpdate() {
    if (calm) return;
    for (var i = 0; i < pars.length; i++) {
      var r = pars[i].parentElement.getBoundingClientRect();
      if (r.top > vh || r.bottom < 0) continue;
      pars[i].style.transform = 'translateY(' + ((r.top + r.height / 2 - vh / 2) * -0.1).toFixed(1) + 'px) scale(1.18)';
    }
  }

  /* Karten stapeln sich (Handy), je Stapel einzeln; .flow = lange Karten, nicht stapeln */
  var stacks = $$('.stack:not(.flow)').map(function (s) { return $$('.ocard', s); }).filter(function (c) { return c.length; });
  var desk = window.matchMedia('(min-width: 960px)');
  function stackUpdate() {
    if (calm || desk.matches || !stacks.length) return;
    stacks.forEach(function (ocards) {
      var first = ocards[0].getBoundingClientRect(), last = ocards[ocards.length - 1].getBoundingClientRect();
      if (first.top > vh || last.bottom < 0) return;
      var tops = ocards.map(function (c) { return c.getBoundingClientRect().top; });
      for (var i = 0; i < ocards.length; i++) {
        var depth = 0;
        for (var k = i + 1; k < ocards.length; k++) depth += clamp(1 - (tops[k] - (16 + k * 12)) / (vh * 0.55), 0, 1);
        ocards[i].style.transform = depth > 0.001 ? 'scale(' + (1 - Math.min(depth, 4) * 0.03).toFixed(4) + ')' : '';
      }
    });
  }

  /* WhatsApp-Baukasten. Die Herkunfts-Zeile (aus dem Layout) bleibt als zweite Zeile erhalten. */
  var bubble = $('#bubble'), waSend = $('#waSend');
  if (bubble && waSend) {
    var WA = 'https://wa.me/4915147736042?text=', msg = { anliegen: '', ort: '', weiter: '' };
    var zeile = window.wkHerkunftZeile || '';
    $$('.opts').forEach(function (g) { var on = $('[aria-pressed="true"]', g); if (on) msg[g.dataset.k] = on.dataset.line || on.textContent; });
    var renderMsg = function () {
      var FREI = '\n\nHier ist Platz für deinen Text: ';
      var text = 'Hallo René,' + zeile + '\nAnliegen: ' + msg.anliegen + '\nWohnort: ' + msg.ort + (msg.weiter ? '\n' + msg.weiter : '') + FREI;
      bubble.textContent = 'Hallo René,\nAnliegen: ' + (msg.anliegen || '…') + '\nWohnort: ' + (msg.ort || '…') + (msg.weiter ? '\n' + msg.weiter : '') + FREI + '…';
      var note = d.createElement('small');
      note.textContent = 'Vorschau, in WhatsApp schreibst du ganz normal weiter';
      bubble.appendChild(note);
      waSend.href = WA + encodeURIComponent(text);
    };
    $$('.opts').forEach(function (g) {
      g.addEventListener('click', function (e) {
        var b = e.target.closest('button'); if (!b) return;
        var on = b.getAttribute('aria-pressed') !== 'true';
        $$('button', g).forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
        b.setAttribute('aria-pressed', String(on));
        msg[g.dataset.k] = on ? (b.dataset.line || b.textContent) : '';
        renderMsg();
      });
    });
    renderMsg();
  }

  /* Einblenden beim Scrollen: data-rv="" (von unten), "l", "r", "z" (Zoom), "pop".
     Eltern mit data-stagger staffeln ihre Kinder. */
  var rvEls = $$('[data-rv]');
  var revs = $$('.reveal');
  /* Was schon im ersten Bildschirm steht, bleibt sofort sichtbar (schnellere Anzeige).
     Versteckt wird erst ab Klasse .rv, also nachdem dieses Skript gelaufen ist. */
  rvEls.concat(revs).forEach(function (el) { if (el.getBoundingClientRect().top < vh) el.classList.add('in'); });
  root.classList.add('rv');
  $$('[data-stagger]').forEach(function (p) {
    var n = 0;
    Array.prototype.forEach.call(p.children, function (c) {
      if (c.hasAttribute('data-rv')) c.style.setProperty('--d', Math.min(n++, 6) * 0.09 + 's');
    });
  });
  if (hasIO && !calm) {
    var rvIO = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); rvIO.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.12 });
    rvEls.forEach(function (el) { rvIO.observe(el); });
  } else {
    rvEls.forEach(function (el) { el.classList.add('in'); });
  }
  /* Ältere Bausteine mit .reveal (Blog-Karten) */
  if (hasIO && !calm) {
    var revIO = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); revIO.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.1 });
    revs.forEach(function (el) { revIO.observe(el); });
  } else {
    revs.forEach(function (el) { el.classList.add('in'); });
  }

  /* Video-Messung wie bisher in VideoIntro.astro: GA4-Events über den dataLayer
     (GTM feuert erst nach Consent). Videos in [data-video-intro] misst die alte Komponente selbst. */
  $$('video').forEach(function (video) {
    if (video.closest('[data-video-intro]')) return;
    var src = (video.currentSrc || ($('source', video) || video).getAttribute('src') || '');
    var push = function (event, extra) {
      var o = { event: event, video_title: video.dataset.title || (/rene-vorstellung/.test(src) ? 'René stellt sich vor' : src), video_provider: 'self-hosted', video_url: src, video_duration: Math.round(video.duration) || 0 };
      for (var k in extra) o[k] = extra[k];
      (window.dataLayer = window.dataLayer || []).push(o);
    };
    var gestartet = false, erreicht = {};
    video.addEventListener('playing', function () { if (gestartet) return; gestartet = true; push('video_start', { video_percent: 0 }); });
    video.addEventListener('timeupdate', function () {
      if (!video.duration) return;
      var pct = video.currentTime / video.duration * 100;
      [25, 50, 75].forEach(function (m) {
        if (pct >= m && !erreicht[m]) { erreicht[m] = 1; push('video_progress', { video_percent: m, video_current_time: Math.round(video.currentTime) }); }
      });
    });
    video.addEventListener('ended', function () { push('video_complete', { video_percent: 100 }); });
  });

  var ticking = false;
  function schedule() { if (!ticking) { ticking = true; requestAnimationFrame(function () { ticking = false; litUpdate(); stackUpdate(); stepUpdate(); parUpdate(); }); } }
  window.addEventListener('scroll', schedule, { passive: true });
  schedule();
})();
