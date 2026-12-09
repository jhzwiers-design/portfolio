/* John Zwiers portfolio, round 1 */
(function () {

  /* nav logo on touch screens: a tap plays the break-apart, then goes home;
     the home page opens with the shapes snapping back together */
  (function () {
    var br = document.querySelector('.brand');
    if (!br) return;
    /* first visit this session: the mark assembles itself */
    try {
      if (!sessionStorage.getItem('mkintro') && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        sessionStorage.setItem('mkintro', '1');
        br.classList.add('intro');
        setTimeout(function () { br.classList.remove('intro'); }, 640);
      }
    } catch (e) {}
    var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    /* arriving from a nav link or the logo: the shapes settle once */
    try {
      if (sessionStorage.getItem('mkarrive')) {
        sessionStorage.removeItem('mkarrive');
        if (!calm && !br.classList.contains('intro')) { br.classList.add('arrive'); setTimeout(function () { br.classList.remove('arrive'); }, 460); }
      }
    } catch (e) {}
    document.querySelectorAll('.brand, .seg a').forEach(function (a) {
      a.addEventListener('click', function () {
        var h = a.getAttribute('href') || '';
        if (h.charAt(0) === '#' || (a.href && new URL(a.href).pathname === location.pathname)) return;
        try { sessionStorage.setItem('mkarrive', '1'); } catch (e) {}
      });
    });
    var touch = matchMedia('(hover: none)').matches;
    try {
      if (sessionStorage.getItem('mkpop')) {
        sessionStorage.removeItem('mkpop');
        if (!calm) { br.classList.add('pop', 'pop-now'); requestAnimationFrame(function () { requestAnimationFrame(function () { br.classList.remove('pop-now'); setTimeout(function () { br.classList.remove('pop'); }, 30); }); }); }
      }
    } catch (e) {}
    br.addEventListener('click', function (e) {
      if (!touch || calm || e.metaKey || e.ctrlKey) return;
      e.preventDefault();
      var url = br.href, here = location.pathname.replace(/index\.html$/, '') === new URL(url).pathname.replace(/index\.html$/, '');
      br.classList.add('pop');
      setTimeout(function () {
        if (here) { br.classList.remove('pop'); scrollTo({ top: 0, behavior: 'smooth' }); return; }
        try { sessionStorage.setItem('mkpop', '1'); } catch (err) {}
        location.href = url;
      }, 260);
    });
  })();
  document.documentElement.classList.remove('no-js');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* images that are still loading fade in when they arrive */
  if (!reduce) document.querySelectorAll('img[loading="lazy"]').forEach(function (im) {
    if (im.complete && im.naturalWidth) return;
    im.classList.add('ld', 'ldd');
    var done = function () { im.classList.remove('ld'); };
    im.addEventListener('load', done, { once: true }); im.addEventListener('error', done, { once: true });
  });

  /* project openers: give each image its own proportion so the row shares one height */
  document.querySelectorAll('.eh-set figure').forEach(function (f) {
    var m = f.querySelector('img, video'); if (!m) return;
    var cur = f.style.getPropertyValue('--r');
    if (cur && cur.indexOf('/') > -1) { var q = cur.split('/'); f.style.setProperty('--r', (parseFloat(q[0]) / parseFloat(q[1])).toFixed(4)); }
    var set = function () { var w = m.naturalWidth || m.videoWidth, h = m.naturalHeight || m.videoHeight; if (w && h) f.style.setProperty('--r', (w / h).toFixed(4)); };
    if (m.tagName === 'VIDEO') { if (m.readyState >= 1) set(); else m.addEventListener('loadedmetadata', set, { once: true }); }
    else { if (m.complete) set(); else m.addEventListener('load', set, { once: true }); }
  });

  /* scroll reveal */
  var rvs = document.querySelectorAll('.rv');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    rvs.forEach(function (el) { io.observe(el); });
  } else { rvs.forEach(function (el) { el.classList.add('in'); }); }

  /* main nav: a sliding pill that follows the current page, Contact when the contact section is in view */
  var seg = document.querySelector('.seg');
  if (seg) {
    var ind = seg.querySelector('.ind'), navLinks = [].slice.call(seg.querySelectorAll('a'));
    var contactSec = document.getElementById('contact'), current = seg.querySelector('a.on');
    function place(a) {
      if (!a) { ind.style.opacity = 0; return; }
      ind.style.width = a.offsetWidth + 'px';
      ind.style.transform = 'translateX(' + a.offsetLeft + 'px)';
      ind.style.opacity = '';
    }
    function setOn(a) {
      navLinks.forEach(function (l) { l.classList.toggle('on', l === a); if (l === a) l.setAttribute('aria-current', 'page'); else l.removeAttribute('aria-current'); });
      current = a; place(a);
    }
    /* coming from another page: start the pill where it was, then slide it over */
    var prev = null;
    try { prev = sessionStorage.getItem('jz-nav'); sessionStorage.removeItem('jz-nav'); } catch (e) {}
    if (prev !== null && navLinks[+prev] && navLinks[+prev] !== current && !reduce) {
      ind.style.transition = 'none'; place(navLinks[+prev]);
      void ind.offsetWidth; ind.style.transition = '';
      requestAnimationFrame(function () { requestAnimationFrame(function () { place(current); }); });
    } else { place(current); }
    requestAnimationFrame(function () { seg.classList.add('ready'); });
    navLinks.forEach(function (l, i) {
      l.addEventListener('click', function () { try { sessionStorage.setItem('jz-nav', String(navLinks.indexOf(current))); } catch (e) {} place(l); });
    });
    window.addEventListener('resize', function () { place(current); });
    if (contactSec) {
      var aboutLink = navLinks[1], contactLink = seg.querySelector('[data-contact]');
      var spy = function () {
        var want = contactSec.getBoundingClientRect().top < window.innerHeight * 0.6 || window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4 ? contactLink : aboutLink;
        if (want !== current) setOn(want);
      };
      window.addEventListener('scroll', spy, { passive: true }); spy();
      contactLink.addEventListener('click', function (e) { e.preventDefault(); setOn(contactLink); contactSec.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); history.replaceState(null, '', '#contact'); });
      aboutLink.addEventListener('click', function (e) { e.preventDefault(); setOn(aboutLink); window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); history.replaceState(null, '', location.pathname); });
    }
  }

  /* header progress + sticky table of contents */
  var hdr = document.querySelector('.hdr');
  var toc = document.querySelector('.toc');
  var links = toc ? Array.prototype.slice.call(toc.querySelectorAll('ol a[href^="#"]')).filter(function (a) { return a.getAttribute('href').length > 1; }) : [];
  var secs = links.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); });
  var caseEl = document.querySelector('.case main');
  var meter = toc ? toc.querySelector('.meter b') : null;
  var stepLinks = Array.prototype.slice.call(document.querySelectorAll('.steps-nav a'));
  var steps = stepLinks.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); });
  var ticking = false;
  function onScroll() {
    ticking = false;
    var y = window.scrollY, vh = window.innerHeight;
    var max = document.documentElement.scrollHeight - vh;
    if (hdr) hdr.style.setProperty('--sp', max > 0 ? Math.min(1, y / max) : 0);
    if (caseEl && toc) {
      var r = caseEl.getBoundingClientRect();
      var p = Math.max(0, Math.min(1, (vh * 0.35 - r.top) / (r.height - vh * 0.35)));
      toc.style.setProperty('--tp', p.toFixed(4));
      var cur = -1;
      secs.forEach(function (s, i) { if (s && s.getBoundingClientRect().top < vh * 0.38) cur = i; });
      links.forEach(function (a, i) {
        a.classList.toggle('on', i === cur);
        a.classList.toggle('done', i < cur);
        if (i === cur) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
      });
      if (meter) meter.textContent = Math.round(p * 100) + '%';
      if (cur > -1 && window.innerWidth <= 900 && links[cur] && links[cur]._last !== true) {
        links.forEach(function (a) { a._last = false; });
        links[cur]._last = true;
        var bar = toc, a = links[cur];
        bar.scrollTo({ left: a.offsetLeft - 16, behavior: reduce ? 'auto' : 'smooth' });
      }
    }
    if (steps.length) {
      var line = vh * 0.4, sc = -1;
      steps.forEach(function (s, i) {
        var r = s.getBoundingClientRect();
        var f = Math.max(0, Math.min(1, (line - r.top) / r.height));
        stepLinks[i].style.setProperty('--f', f.toFixed(3));
        if (r.top < line) sc = i;
      });
      stepLinks.forEach(function (a, i) {
        a.classList.toggle('on', i === sc);
        a.classList.toggle('done', i < sc);
        if (i === sc) a.setAttribute('aria-current', 'step'); else a.removeAttribute('aria-current');
      });
      var nav = stepLinks[0].parentNode;
      if (hdr) {
        var nr = nav.getBoundingClientRect(), pr = nav.parentNode.getBoundingClientRect();
        var on = nr.top <= hdr.offsetHeight + 60 && pr.bottom > hdr.offsetHeight + nr.height;
        hdr.classList.toggle('steps-on', on);
        document.body.classList.toggle('steps-on-page', on);
      }
      if (sc > -1 && nav._cur !== sc) {
        nav._cur = sc;
        var a = stepLinks[sc];
        if (nav.scrollWidth > nav.clientWidth) nav.scrollTo({ left: a.offsetLeft - nav.clientWidth / 2 + a.offsetWidth / 2, behavior: reduce ? 'auto' : 'smooth' });
      }
    }
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  /* carousels: buttons, progress bar, drag to scroll */
  document.querySelectorAll('[data-car]').forEach(function (car) {
    var id = car.getAttribute('data-car');
    var prev = document.querySelector('[data-prev="' + id + '"]');
    var next = document.querySelector('[data-next="' + id + '"]');
    var bar = document.querySelector('[data-bar="' + id + '"] span');
    function upd() {
      var m = car.scrollWidth - car.clientWidth;
      var f = m > 0 ? car.scrollLeft / m : 0;
      if (bar) {
        var w = Math.max(0.12, car.clientWidth / car.scrollWidth);
        bar.style.width = (w * 100) + '%';
        bar.style.transform = 'translateX(' + (f * (1 / w - 1) * 100) + '%)';
      }
      if (prev) prev.disabled = car.scrollLeft < 4;
      if (next) next.disabled = car.scrollLeft > m - 4;
    }
    function go(d) { car.scrollBy({ left: d * car.clientWidth * 0.8, behavior: reduce ? 'auto' : 'smooth' }); }
    if (prev) prev.addEventListener('click', function () { go(-1); });
    if (next) next.addEventListener('click', function () { go(1); });
    car.addEventListener('scroll', upd, { passive: true });
    window.addEventListener('resize', upd);
    upd();
    /* drag with a mouse; touch scrolls natively */
    var down = false, sx = 0, sl = 0, moved = false;
    car.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse') return;
      down = true; moved = false; sx = e.clientX; sl = car.scrollLeft;
    });
    window.addEventListener('pointermove', function (e) {
      if (!down) return;
      var dx = e.clientX - sx;
      if (Math.abs(dx) > 5) { moved = true; car.classList.add('dragging'); }
      if (moved) car.scrollLeft = sl - dx;
    });
    window.addEventListener('pointerup', function () {
      if (!down) return; down = false;
      if (moved) {
        car.classList.remove('dragging');
        car.addEventListener('click', function stop(ev) { ev.stopPropagation(); ev.preventDefault(); car.removeEventListener('click', stop, true); }, true);
      }
    });
  });

  /* the opening images open in the viewer too */
  document.querySelectorAll('.eh-set figure, .eh-media .ehm').forEach(function (f) {
    var im = f.querySelector('img'); if (!im || f.querySelector('video')) return;
    f.setAttribute('data-full', im.getAttribute('src')); f.setAttribute('data-title', im.getAttribute('alt') || '');
    f.setAttribute('tabindex', '0'); f.setAttribute('role', 'button'); f.setAttribute('aria-label', 'View larger' + (im.alt ? ': ' + im.alt : ''));
    f.classList.add('zoomable');
    f.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f.click(); } });
  });

  /* lightbox: every .ph on the page, in order */
  var phs = Array.prototype.slice.call(document.querySelectorAll('.ph[data-full], .zoomable[data-full]'));
  var lb = document.querySelector('.lb');
  if (lb && phs.length) {
    var img = lb.querySelector('.lb-mid img'), t = lb.querySelector('.lb-cap b'), n = lb.querySelector('.lb-cap p'), pos = lb.querySelector('.lb-pos');
    var idx = 0, last = null;
    function show(i) {
      idx = (i + phs.length) % phs.length;
      var b = phs[idx];
      img.classList.remove('pop'); void img.offsetWidth; img.classList.add('pop');
      img.src = b.getAttribute('data-full');
      img.alt = b.getAttribute('data-title') || '';
      t.textContent = b.getAttribute('data-title') || '';
      n.textContent = b.getAttribute('data-note') || '';
      pos.textContent = (idx + 1) + ' / ' + phs.length;
    }
    function open(i) { last = document.activeElement; show(i); lb.classList.add('open'); document.body.style.overflow = 'hidden'; lb.querySelector('.lb-x').focus(); }
    function close() { lb.classList.remove('open'); document.body.style.overflow = ''; if (last) last.focus(); }
    phs.forEach(function (b, i) { b.addEventListener('click', function () { open(i); }); });
    lb.querySelector('.lb-x').addEventListener('click', close);
    lb.querySelector('.lb-p').addEventListener('click', function () { show(idx - 1); });
    lb.querySelector('.lb-n').addEventListener('click', function () { show(idx + 1); });
    lb.addEventListener('click', function (e) { if (e.target === lb || e.target.classList.contains('lb-mid')) close(); });
    document.addEventListener('keydown', function (e) {
      if (!lb.classList.contains('open')) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') show(idx - 1);
      if (e.key === 'ArrowRight') show(idx + 1);
    });
    var tx = 0;
    lb.addEventListener('touchstart', function (e) { tx = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', function (e) { var d = e.changedTouches[0].clientX - tx; if (Math.abs(d) > 50) show(idx + (d < 0 ? 1 : -1)); });
  }

  /* video: play button, and loops that only play on screen */
  document.querySelectorAll('.vplayer').forEach(function (f) {
    var v = f.querySelector('video'), b = f.querySelector('.vplay');
    b.addEventListener('click', function () { v.controls = true; f.classList.add('playing'); v.play(); });
    v.addEventListener('ended', function () { f.classList.remove('playing'); v.controls = false; v.currentTime = 0; });
  });
  var loops = document.querySelectorAll('video[data-autoplay]');
  if ('IntersectionObserver' in window) {
    var vio = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var v = e.target;
        if (e.isIntersecting && !reduce && !v._paused) { v.preload = 'auto'; v.play().catch(function () {}); } else { v.pause(); }
      });
    }, { threshold: 0.35 });
    loops.forEach(function (v) { vio.observe(v); });
  }
  var PLAY = '<svg viewBox="0 0 24 24" width="1em" height="1em" aria-hidden="true"><path d="M7 4.5v15l13-7.5z" fill="currentColor"/></svg>', PAUSE = '<svg viewBox="0 0 24 24" width="1em" height="1em" aria-hidden="true"><path d="M6 4h4v16H6zM14 4h4v16h-4z" fill="currentColor"/></svg>';
  loops.forEach(function (v) {
    var t = v.parentNode.querySelector('.vtoggle'); if (!t) return;
    if (reduce) { v._paused = true; t.innerHTML = PLAY; t.setAttribute('aria-label', 'Play'); }
    t.addEventListener('click', function () {
      if (v.paused) { v._paused = false; v.play(); t.innerHTML = PAUSE; t.setAttribute('aria-label', 'Pause'); }
      else { v._paused = true; v.pause(); t.innerHTML = PLAY; t.setAttribute('aria-label', 'Play'); }
    });
  });

  /* copy email */
  document.querySelectorAll('[data-copy]').forEach(function (b) {
    b.addEventListener('click', function () {
      var t = b.getAttribute('data-copy'), lbl = b.textContent;
      function done() { b.textContent = 'Copied ✓'; b.classList.add('done'); setTimeout(function () { b.textContent = lbl; b.classList.remove('done'); }, 1800); }
      if (navigator.clipboard) navigator.clipboard.writeText(t).then(done, function () { window.location.href = 'mailto:' + t; });
      else window.location.href = 'mailto:' + t;
    });
  });

  /* home: preview video on hover */
  document.querySelectorAll('.card .hv').forEach(function (v) {
    var c = v.closest('.card');
    if (reduce || !window.matchMedia('(hover: hover)').matches) return;
    c.addEventListener('mouseenter', function () { v.preload = 'auto'; v.currentTime = 0; v.play().then(function () { v.classList.add('on'); }).catch(function () {}); });
    c.addEventListener('mouseleave', function () { v.classList.remove('on'); v.pause(); });
  });

  /* home: filters */
  var fbtns = document.querySelectorAll('.filters button');
  var cards = document.querySelectorAll('.cards .card');
  var wh = document.querySelector('[data-h-all]'), more = document.querySelector('.more-work');
  var NW = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen'];
  function filt(f) {
    fbtns.forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-f') === f); b.setAttribute('aria-pressed', b.getAttribute('data-f') === f); });
    var n = 0;
    cards.forEach(function (c) {
      var show = f === 'all' ? !c.hasAttribute('data-more') : (' ' + c.getAttribute('data-k') + ' ').indexOf(' ' + f + ' ') > -1;
      c.classList.toggle('hide', !show);
      c.classList.remove('in'); if (show) { n++; void c.offsetWidth; c.classList.add('in'); }
    });
    if (more) more.classList.toggle('gone', f !== 'all');
    document.querySelectorAll('[data-grp]').forEach(function (g) { g.classList.toggle('hide', f !== 'all'); });
    if (wh) {
      var b = document.querySelector('.filters button[data-f="' + f + '"]');
      var label = b ? (b.querySelector('.fx') && b.firstChild.nodeType !== 3 ? b.querySelector('.fx').textContent : b.firstChild.textContent) : '';
      wh.textContent = f === 'all' ? wh.getAttribute('data-h-all') : label + ': ' + (NW[n] || n).toLowerCase() + (n === 1 ? ' project.' : ' projects.');
    }
    relabel(f);
    fit(f);
    var first = true;
    cards.forEach(function (c) { c.classList.remove('lead'); });
    cards.forEach(function (c) { if (!c.classList.contains('hide') && c.hasAttribute('data-lead')) { c.classList.add('lead'); } });
  }
  /* filtered views: cards whose main category is the filter come first, and every card shows the filtered category,
     so a Motion view never opens on a card labelled Interactive */
  var CAT = { typography: ['Typography', '#8A6100'], print: ['Print &amp;&nbsp;editorial', '#2B4BD1'], motion: ['Motion', '#C21F66'], interactive: ['Interactive', '#087553'] };
  var grid = cards.length ? cards[0].parentNode : null, order = Array.prototype.slice.call(cards), kids = grid ? Array.prototype.slice.call(grid.children) : [];
  function prim(c) { var m = c.querySelector('.meta'); var t = m ? (m.getAttribute('data-orig-t') || m.textContent).toLowerCase() : ''; for (var k in CAT) { if (t.indexOf(k === 'print' ? 'print' : k) === 0) return k; } return ''; }
  function relabel(f) {
    if (!grid) return;
    order.forEach(function (c) {
      var m = c.querySelector('.meta'); if (!m) return;
      if (!m.hasAttribute('data-orig')) { m.setAttribute('data-orig', m.innerHTML); m.setAttribute('data-orig-t', m.textContent); }
      m.innerHTML = m.getAttribute('data-orig');
      if (f !== 'all' && CAT[f] && prim(c) !== f && !m.querySelector('.cc2')) {
        var y = m.querySelector('.y'); m.innerHTML = '<i class="cc"></i>' + CAT[f][0] + (y ? y.outerHTML : '');
        m.querySelector('.cc').style.setProperty('background', CAT[f][1], 'important');
      }
    });
    grid.classList.toggle('is-filtered', f !== 'all');
    if (f === 'all') { kids.forEach(function (k) { grid.appendChild(k); }); return; }
    var list = order.slice().sort(function (a, b) { return (prim(a) === f ? 0 : 1) - (prim(b) === f ? 0 : 1) || order.indexOf(a) - order.indexOf(b); });
    list.forEach(function (c) { grid.appendChild(c); });
  }
  /* filtered views: size the visible cards so every row is full.
     desktop rows hold 2 big cards or 3 small ones; the bigger rows come first.
     on tablets (2 per row) an odd count gives the first card the full width. */
  function fit(f) {
    var vis = [];
    cards.forEach(function (c) { c.classList.remove('f-full', 'f-big', 'f-sm', 'f-tfull'); if (!c.classList.contains('hide')) vis.push(c); });
    if (f === 'all' || !vis.length) return;
    var n = vis.length, sizes = [];
    if (n === 1) { sizes = ['f-full']; }
    else {
      var b3 = Math.floor(n / 3);
      while (b3 > 0 && (n - 3 * b3) % 2) b3--;
      var a2 = (n - 3 * b3) / 2;
      for (var i = 0; i < a2 * 2; i++) sizes.push('f-big');
      for (var j = 0; j < b3 * 3; j++) sizes.push('f-sm');
    }
    vis.forEach(function (c, i) { c.classList.add(sizes[i]); });
    if (n % 2 === 1) vis[0].classList.add('f-tfull');
  }
  function setHash(f) { try { history.replaceState(null, '', f === 'all' ? location.pathname : '#' + f); } catch (e) {} }
  fbtns.forEach(function (b) { b.addEventListener('click', function () { var f = b.getAttribute('data-f'); filt(f); setHash(f); }); });
  /* a link like johnzwiers.com/#print opens with that filter on */
  var h0 = (location.hash || '').slice(1);
  if (h0 === 'editorial') { h0 = 'print'; setHash('print'); }   /* editorial is folded into print */
  if (h0 && document.querySelector('.filters button[data-f="' + h0 + '"]')) {
    filt(h0);
    var fl = document.querySelector('.filters');
    if (fl) setTimeout(function () { var t = (fl.closest('section') || fl).getBoundingClientRect().top + scrollY - 70; scrollTo(0, Math.max(0, t)); }, 60);
  }
  document.querySelectorAll('[data-skill]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var f = a.getAttribute('data-skill');
      if (document.querySelector('.filters button[data-f="' + f + '"]')) { filt(f); }
    });
  });

  /* home: index hover preview */
  var peek = document.querySelector('.peek');
  if (peek) {
    var pim = peek.querySelector('img');
    document.querySelectorAll('.index a').forEach(function (a) {
      a.addEventListener('mouseenter', function () { pim.src = a.getAttribute('data-img'); peek.classList.add('on'); });
      a.addEventListener('mouseleave', function () { peek.classList.remove('on'); });
      a.addEventListener('mousemove', function (e) { peek.style.left = e.clientX + 'px'; peek.style.top = e.clientY + 'px'; });
    });
  }
})();

/* follow the device's light/dark setting, and fade between them */
(function () {
  var mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  if (!mq) return;
  var root = document.documentElement;
  function set(dark) { root.setAttribute('data-theme', dark ? 'dark' : 'light'); }
  set(mq.matches);
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function change(e) {
    if (reduce) { set(e.matches); return; }
    if (document.startViewTransition) { document.startViewTransition(function () { set(e.matches); }); return; }
    root.classList.add('theming'); set(e.matches);
    setTimeout(function () { root.classList.remove('theming'); }, 1000);
  }
  if (mq.addEventListener) mq.addEventListener('change', change); else if (mq.addListener) mq.addListener(change);
})();

/* pause buttons for the moving strips */
(function () {
  var PLAY = '<svg viewBox="0 0 24 24" width="1em" height="1em" aria-hidden="true"><path d="M7 4.5v15l13-7.5z" fill="currentColor"/></svg>';
  var PAUSE = '<svg viewBox="0 0 24 24" width="1em" height="1em" aria-hidden="true"><path d="M6 4h4v16H6zM14 4h4v16h-4z" fill="currentColor"/></svg>';
  document.querySelectorAll('.mq-toggle').forEach(function (b) {
    var w = b.closest('.mq-wrap'), what = b.getAttribute('aria-label').replace('Pause ', '');
    b.addEventListener('click', function (e) {
      e.preventDefault();
      var p = w.classList.toggle('paused');
      b.innerHTML = p ? PLAY : PAUSE;
      b.setAttribute('aria-pressed', p ? 'true' : 'false');
      b.setAttribute('aria-label', (p ? 'Play ' : 'Pause ') + what);
    });
  });
})();

/* No one-word last lines: the build glues the last two words of every text block
   with a no-break space. If a glued pair is ever too wide for its line (very large
   headings on a very narrow screen), loosen that one join so nothing is cut off. */
(function () {
  var SEL = 'p,li,figcaption,blockquote,dd,dt,td,th,.cap,.lede,div,span,a,small,b';
  var NB = ' ';
  function lastGlue(el) {
    var tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), n, hit = null;
    while ((n = tw.nextNode())) if (n.data.indexOf(NB) > -1) hit = n;
    return hit;
  }
  function overflows(el) {
    var box = el.getBoundingClientRect(), lim = box.right + 1;
    var tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), n, r = document.createRange();
    while ((n = tw.nextNode())) {
      r.selectNodeContents(n);
      var rs = r.getClientRects();
      for (var i = 0; i < rs.length; i++) if (rs[i].right > lim) return true;
    }
    return false;
  }
  var loosened = [];
  function run() {
    loosened.forEach(function (x) { x.node.data = x.data; });
    loosened = [];
    document.querySelectorAll(SEL).forEach(function (el) {
      if (!el.offsetParent || el.querySelector('p,div,li,h1,h2,h3,h4')) return;
      var n = lastGlue(el);
      if (!n || !overflows(el)) return;
      var d = n.data, i = d.lastIndexOf(NB);
      loosened.push({ node: n, data: d });
      n.data = d.slice(0, i) + ' ' + d.slice(i + 1);
    });
  }
  var t;
  function soon() { clearTimeout(t); t = setTimeout(run, 120); }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(run); else window.addEventListener('load', run);
  window.addEventListener('resize', soon);
})();

/* Headings and short labels: glue their last two words only where the pair fits
   on one line, measured on this screen, so a big heading never runs off the edge. */
(function () {
  var SEL = 'h1,h2,h3,h4,.h2,.h3,.steps-nav a b,.nx .t';
  var NB = ' ', glued = [];
  function texts(el) {
    var a = [], tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), n;
    while ((n = tw.nextNode())) a.push(n);
    return a;
  }
  function lastJoin(el) {
    var ts = texts(el), sawWord = false, wordEnd = null;
    for (var t = ts.length - 1; t >= 0; t--) {
      var d = ts[t].data;
      for (var i = d.length - 1; i >= 0; i--) {
        var c = d[i];
        if (c === NB) { if (sawWord) return null; continue; }
        if (/\s/.test(c)) { if (sawWord) return { node: ts[t], i: i, end: wordEnd }; continue; }
        if (!sawWord) { sawWord = true; wordEnd = { node: ts[t], i: i + 1 }; }
      }
    }
    return null;
  }
  function pairWidth(j) {
    // start of the word before the space
    var n = j.node, k = j.i - 1, d = n.data;
    while (k > 0 && !/\s/.test(d[k - 1])) k--;
    var r = document.createRange();
    r.setStart(n, Math.max(k, 0)); r.setEnd(j.end.node, j.end.i);
    var rs = r.getClientRects(), w = 0, top = null, same = true;
    for (var x = 0; x < rs.length; x++) { if (!rs[x].width) continue; w += rs[x].width; if (top === null) top = rs[x].top; else if (Math.abs(rs[x].top - top) > 4) same = false; }
    if (same) { var b = r.getBoundingClientRect(); w = b.width; }
    return w;
  }
  function room(el) {
    var cs = getComputedStyle(el);
    return el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
  }
  function run() {
    glued.forEach(function (g) { g.node.data = g.node.data.slice(0, g.i) + ' ' + g.node.data.slice(g.i + 1); });
    glued = [];
    var todo = [];
    document.querySelectorAll(SEL).forEach(function (el) {
      if (!el.offsetParent || el.querySelector('p,div,li')) return;
      var j = lastJoin(el);
      if (j && pairWidth(j) <= room(el) - 2) todo.push(j);
    });
    todo.forEach(function (j) {
      var d = j.node.data; j.node.data = d.slice(0, j.i) + NB + d.slice(j.i + 1); glued.push(j);
    });
  }
  var t, w0 = window.innerWidth;
  function soon() { if (window.innerWidth === w0) return; w0 = window.innerWidth; clearTimeout(t); t = setTimeout(run, 150); }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(run); else window.addEventListener('load', run);
  window.addEventListener('resize', soon);
})();

/* trailer scene bar: click a scene to play the trailer from there */
(function () {
  var bar = document.querySelector('[data-tbar]'); if (!bar) return;
  var f = document.querySelector('.vplayer'); if (!f) return;
  var v = f.querySelector('video');
  bar.addEventListener('click', function (e) {
    var b = e.target.closest('.tseg'); if (!b) return;
    var t = parseFloat(b.getAttribute('data-t')) || 0;
    v.controls = true; f.classList.add('playing');
    var go = function () { try { v.currentTime = t; } catch (x) {} v.play().catch(function () {}); };
    if (v.readyState >= 1) go(); else { v.preload = 'auto'; v.addEventListener('loadedmetadata', go, { once: true }); v.load(); }
    f.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' });
  });
})();

/* trailer scene bar: the preview screen follows the hovered or focused scene */
(function () {
  var bar = document.querySelector('[data-tbar]'), sc = document.querySelector('.tb-screen'); if (!bar || !sc) return;
  var im = sc.querySelector('img'), cap = sc.querySelector('figcaption'), hint = cap.textContent, on = null;
  function show(b) {
    if (on) on.classList.remove('on'); on = b;
    if (!b) { cap.textContent = hint; return; }
    b.classList.add('on');
    var i = b.querySelector('.tb-img'), c = b.querySelector('.tb-cap');
    if (i) im.src = i.currentSrc || i.src;
    if (c) cap.textContent = c.textContent;
  }
  bar.addEventListener('mouseover', function (e) { var b = e.target.closest('.tseg'); if (b && b !== on) show(b); });
  bar.addEventListener('focusin', function (e) { var b = e.target.closest('.tseg'); if (b) show(b); });
  bar.addEventListener('mouseleave', function () { show(null); });
  bar.querySelectorAll('.tb-img').forEach(function (i) { i.loading = 'eager'; });

})();

/* short <-> full: remember which version you came from, so the next page can shift its paper colour */
(function () {
  var kind = document.documentElement.classList.contains('pg-full') ? 'full' : 'short';
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('.ver-switch a, a.full-cta, .full-link a');
    if (a) { try { sessionStorage.setItem('pg-from', kind); } catch (x) {} }
  });
})();

/* coming from the short page's closing button: open the full case study at the top, then glide down to the brief,
   so it is clear this page goes further than the one before */
(function () {
  var go = location.hash === '#to-brief';
  try { if (sessionStorage.getItem('pg-to-brief') === '1') { go = true; sessionStorage.removeItem('pg-to-brief'); } } catch (e) {}
  if (!go || !document.documentElement.classList.contains('pg-full')) return;
  var t = document.getElementById('brief') || document.getElementById('overview');
  if (!t) return;
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  if (location.hash === '#to-brief') history.replaceState(null, '', location.pathname);
  window.scrollTo(0, 0);
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function glide() {
    var hdr = document.querySelector('header, .hdr'); var off = hdr ? hdr.getBoundingClientRect().height + 24 : 96;
    window.scrollTo({ top: Math.max(0, t.getBoundingClientRect().top + window.scrollY - off), behavior: reduce ? 'auto' : 'smooth' });
  }
  function start() { setTimeout(glide, reduce ? 0 : 700); }
  if (document.readyState === 'complete') start(); else window.addEventListener('load', start);
})();
/* the short page's closing button marks the trip, so the full page knows to glide down even if the link has no hash */
document.addEventListener('click', function (e) {
  var a = e.target.closest && e.target.closest('.full-band a.full-cta');
  if (a) { try { sessionStorage.setItem('pg-to-brief', '1'); } catch (x) {} }
});
