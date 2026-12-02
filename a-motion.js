/* Page A scroll motion, adapted from the ad.boutique home page (2026-12-02). No library.

   1. Hero hand-over: the hero is pinned for one scroll track; the photo shrinks into a framed
      box, the copy rises and fades, and a navy layer covers it all, so the hero ends as a
      plain navy screen that runs into the session section.
   2. Word scrub: the session paragraph lights up word by word with the scroll; <b> words end
      brighter than the rest.
   3. Disc reveal: a gold dot appears over the navy stage and grows into the paper disc that
      uncovers the stats section.
   4. Header tone: the transparent bar turns its text light over dark sections.
   5. Title reveal: section titles slide up out of a mask when they come into view.

   Everything is skipped without html.js-motion (set in <head> unless the visitor prefers
   reduced motion); the page is complete without it. */
(function () {
  'use strict';

  var root = document.documentElement;
  var motion = root.classList.contains('js-motion');
  var head = document.getElementById('navbar');

  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var range = function (v, a, b) { return clamp((v - a) / (b - a), 0, 1); };
  var easeOut = function (t) { return 1 - Math.pow(1 - t, 3); };
  var easeInOut = function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  var mobile = function () { return innerWidth <= 760; };

  /* ---------- 5. title reveal (all section titles) ---------- */
  var titles = document.querySelectorAll('.section-title, .final-title, .reveal-lines');
  if (motion && 'IntersectionObserver' in window) {
    var titleObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-in'); titleObs.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -12% 0px' });
    titles.forEach(function (t) { t.classList.add('reveal-lines'); titleObs.observe(t); });
  }

  /* ---------- 2. word scrub: wrap every word of .scrub in a span ---------- */
  var scrub = document.querySelector('.scrub');
  var words = [];
  if (scrub) {
    (function wrap(node, bold) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = document.createDocumentFragment();
          n.nodeValue.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
            var w = document.createElement('span');
            w.className = 'w' + (bold ? ' w--b' : '');
            w.textContent = part;
            frag.appendChild(w);
            words.push(w);
          });
          node.replaceChild(frag, n);
        } else if (n.nodeType === 1) {
          wrap(n, bold || n.tagName === 'B');
        }
      });
    })(scrub, false);
  }
  var sessionCta = document.querySelector('.session-cta');

  /* ---------- elements driven by the scroll ---------- */
  var track = document.querySelector('.hero-track');
  var hero = document.querySelector('.hero-section');
  var frame = hero && hero.querySelector('.hero-frame');
  var ink = hero && hero.querySelector('.hero-ink');
  var copy = hero && hero.querySelector('.hero-copy');
  var stage = document.querySelector('.xp-stage');
  var xp = stage && stage.querySelector('.xp-section');
  var dot = stage && stage.querySelector('.xp-dot');
  var tones = document.querySelectorAll('[data-tone="dark"]');

  var lit = -1;
  function update() {
    var vh = innerHeight, vw = innerWidth;

    /* 1. hero hand-over */
    if (motion && track && hero) {
      var trackRect = track.getBoundingClientRect();
      var span = Math.max(1, trackRect.height - vh);
      var p = clamp(-trackRect.top / span, 0, 1);
      // Final frame, as insets of the screen (top, right, bottom, left, in %).
      var to = mobile() ? [18, 12, 26, 12] : [9, 7, 12, 7];
      var f = easeInOut(range(p, 0, .8));
      var inset = to.map(function (v) { return (v * f).toFixed(2) + '%'; });
      frame.style.clipPath = 'inset(' + inset.join(' ') + ')';
      // The thin gold line around the shrinking photo (drawn by .hero-section::after).
      hero.style.setProperty('--frame-line', (range(p, .05, .3) * (1 - range(p, .75, 1))).toFixed(3));
      hero.style.setProperty('--fi-t', inset[0]);
      hero.style.setProperty('--fi-r', inset[1]);
      hero.style.setProperty('--fi-b', inset[2]);
      hero.style.setProperty('--fi-l', inset[3]);
      ink.style.opacity = easeInOut(range(p, .12, .92)).toFixed(3);
      var c = easeOut(range(p, 0, .42));
      copy.style.opacity = (1 - c).toFixed(3);
      copy.style.transform = 'translate3d(0,' + (-36 * easeOut(range(p, 0, .6))).toFixed(1) + 'px,0)';
    }

    /* 2. word scrub */
    if (motion && scrub && words.length) {
      var r = scrub.getBoundingClientRect();
      var start = vh * .86, end = vh * .32;
      var q = range(start - (r.top + r.height * .25), 0, (start - end));
      var n = Math.round(q * words.length);
      if (n !== lit) {
        for (var i = 0; i < words.length; i++) words[i].classList.toggle('is-lit', i < n);
        lit = n;
        if (sessionCta) sessionCta.classList.toggle('is-in', n >= words.length);
      }
    }

    /* 3. disc reveal */
    var stageDarkAtHead = false;
    if (stage && xp) {
      var s = stage.getBoundingClientRect();
      var cy = vh * .38;                         // disc centre, from the section top
      var headMid = (head ? head.offsetHeight : 72) / 2;
      if (motion) {
        // The disc starts as a dot when its centre enters the screen and has covered the
        // whole screen by the time the section top reaches the bar.
        var startTop = vh - cy, endTop = headMid * .5;
        var g = range(startTop - s.top, 0, startTop - endTop);
        var centre = s.top + cy;                 // disc centre on screen
        var full = Math.hypot(vw / 2, Math.max(centre, vh - centre)) + 40;
        var rad = g >= 1 ? 0 : easeInOut(g) * full;
        if (g >= 1) {
          xp.style.clipPath = 'none';
        } else {
          xp.style.clipPath = 'circle(' + rad.toFixed(1) + 'px at 50% ' + cy.toFixed(1) + 'px)';
        }
        if (dot) {
          var dy = s.top + cy;
          dot.style.transform = 'translate3d(-50%,' + (cy - 13).toFixed(1) + 'px,0) scale(' + (s.top + cy < vh + 13 ? 1 : 0) + ')';
          dot.style.opacity = rad > 18 || g >= 1 ? '0' : (dy < vh ? '1' : '0');
        }
        // Over the bar the stage stays navy until the disc covers the bar's middle.
        var distToHead = Math.hypot(vw / 2, (s.top + cy) - headMid);
        stageDarkAtHead = s.top < headMid && g < 1 && rad < distToHead;
      }
    }

    /* 4. header tone */
    if (head) {
      var hm = head.offsetHeight / 2, dark = false;
      for (var k = 0; k < tones.length; k++) {
        var el = tones[k];
        if (el === stage) continue;
        var b = el.getBoundingClientRect();
        if (b.top <= hm && b.bottom > hm) { dark = true; break; }
      }
      if (stageDarkAtHead) dark = true;
      if (head.dataset.tone !== (dark ? 'dark' : 'light')) head.dataset.tone = dark ? 'dark' : 'light';
    }
  }

  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { ticking = false; update(); });
  }
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll, { passive: true });
  update();
})();
