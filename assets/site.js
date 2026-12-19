(function () {
  'use strict';
  var root = document.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var isDark = function () {
    return root.getAttribute('data-theme') === 'dark';
  };

  // Theme: follows the system until you pick one, then remembers it.
  var toggle = document.getElementById('theme-toggle');
  var label = function () {
    if (toggle) toggle.setAttribute('aria-label', isDark() ? 'Switch to light theme' : 'Switch to dark theme');
  };
  label();
  if (toggle) {
    toggle.addEventListener('click', function () {
      var next = isDark() ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      var meta = document.querySelector('meta[name="theme-color"]');
      if (meta) meta.setAttribute('content', next === 'dark' ? '#0a0a0b' : '#fafaf9');
      try {
        localStorage.setItem('orchez-theme-v2', next);
      } catch (e) {}
      label();
      document.dispatchEvent(new CustomEvent('orchez:theme'));
    });
  }

  // A hairline under the nav once the page scrolls.
  var nav = document.querySelector('.nav');
  if (nav) {
    var onScroll = function () {
      nav.classList.toggle('scrolled', window.scrollY > 8);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  // Close the phone menu after picking a link, or on Escape.
  var navmenu = document.querySelector('.navmenu');
  if (navmenu) {
    navmenu.addEventListener('click', function (e) {
      if (e.target.closest('a')) navmenu.removeAttribute('open');
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && navmenu.hasAttribute('open')) {
        navmenu.removeAttribute('open');
        navmenu.querySelector('summary').focus();
      }
    });
  }

  // Copy buttons. Delegated, so blocks rendered later by os.mjs work too.
  var live = document.createElement('p');
  live.className = 'sr-only';
  live.setAttribute('aria-live', 'polite');
  document.body.appendChild(live);
  document.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-copy]');
    if (!btn) return;
    var el = document.getElementById(btn.getAttribute('data-copy'));
    var text = el ? el.textContent.replace(/^\s*\$\s*/, '').trim() : '';
    var done = function (ok) {
      live.textContent = ok ? 'Copied: ' + text : 'Could not copy. Select the command and copy it by hand.';
      if (!ok) return;
      btn.classList.add('done');
      setTimeout(function () {
        btn.classList.remove('done');
      }, 1600);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(false); });
    else done(false);
  });

  // The hero video: the take that matches the theme, only while on screen,
  // never under reduced motion, and always with a pause button.
  var video = document.getElementById('run-video');
  var poster = document.getElementById('run-poster');
  var playBtn = document.getElementById('play-toggle');
  if (video && playBtn) {
    var userPaused = reduceMotion.matches;
    var onScreen = false;
    var srcFor = function () {
      var small = Math.min(window.innerWidth, 1200) * (window.devicePixelRatio || 1) <= 1280;
      return '/assets/media/run' + (isDark() ? '' : '-light') + (small ? '-1280' : '') + '.mp4';
    };
    var sync = function () {
      playBtn.classList.toggle('paused', video.paused);
      playBtn.setAttribute('aria-label', video.paused ? 'Play the video' : 'Pause the video');
    };
    var load = function () {
      var want = srcFor();
      if (video.getAttribute('src') !== want) {
        var t = video.currentTime || 0;
        video.setAttribute('src', want);
        video.addEventListener('loadedmetadata', function once() {
          video.removeEventListener('loadedmetadata', once);
          if (t) video.currentTime = t;
        });
      }
    };
    var tryPlay = function () {
      if (userPaused || !onScreen) return;
      load();
      var p = video.play();
      if (p && p.catch) p.catch(function () {});
    };
    video.style.opacity = '0';
    video.addEventListener('playing', function () {
      video.style.opacity = '1';
      sync();
    });
    video.addEventListener('pause', sync);
    playBtn.hidden = false;
    sync();
    playBtn.addEventListener('click', function () {
      if (video.paused) {
        userPaused = false;
        onScreen = true;
        tryPlay();
      } else {
        userPaused = true;
        video.pause();
      }
    });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        onScreen = entries[0].isIntersecting;
        if (onScreen) tryPlay();
        else video.pause();
      }, { threshold: 0.25 }).observe(video);
    }
    document.addEventListener('orchez:theme', function () {
      var dark = isDark();
      if (poster) {
        poster.srcset = dark ? '/assets/media/run-poster-1280.webp 1280w, /assets/media/run-poster.webp 2160w' : '/assets/media/run-poster-light-1280.webp 1280w, /assets/media/run-poster-light.webp 2160w';
      }
      if (video.getAttribute('src')) {
        var was = !video.paused;
        load();
        if (was) tryPlay();
      }
    });
  }

  // Tabs: the "how it works" tour and the install steps on /download.
  function tabs(list, opts) {
    var items = Array.prototype.slice.call(list.querySelectorAll('[role="tab"]'));
    var select = function (tab, focus) {
      items.forEach(function (t) {
        var on = t === tab;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        opts.show(t, on);
      });
      if (focus) tab.focus();
    };
    items.forEach(function (t, i) {
      t.addEventListener('click', function (e) {
        if (opts.preventDefault) e.preventDefault();
        select(t, false);
        if (opts.onPick) opts.onPick(t);
      });
      t.addEventListener('keydown', function (e) {
        var next = null;
        if (e.key === 'ArrowDown' || e.key === 'ArrowRight') next = items[(i + 1) % items.length];
        if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') next = items[(i - 1 + items.length) % items.length];
        if (e.key === 'Home') next = items[0];
        if (e.key === 'End') next = items[items.length - 1];
        if (next) {
          e.preventDefault();
          select(next, true);
          if (opts.onPick) opts.onPick(next);
        }
      });
    });
    return select;
  }

  var tour = document.querySelector('[data-tour]');
  if (tour) {
    var caps = tour.querySelectorAll('.tour-cap p');
    var tourTabs = Array.prototype.slice.call(tour.querySelectorAll('[role="tab"]'));
    tabs(tour.querySelector('[role="tablist"]'), {
      show: function (t, on) {
        var panel = document.getElementById(t.getAttribute('aria-controls'));
        if (panel) panel.classList.toggle('is-on', on);
        var cap = caps[tourTabs.indexOf(t)];
        if (cap) cap.classList.toggle('is-on', on);
      },
    });
  }

  var dl = document.querySelector('[data-tabs]');
  if (dl) {
    var panels = dl.querySelectorAll('[role="tabpanel"]');
    var selectOs = tabs(dl.querySelector('[role="tablist"]'), {
      preventDefault: true,
      show: function (t, on) {
        var panel = document.getElementById(t.getAttribute('aria-controls'));
        if (panel) panel.hidden = !on;
      },
      onPick: function (t) {
        history.replaceState(null, '', '#' + t.getAttribute('aria-controls'));
      },
    });
    var pick = function (id, scroll) {
      var t = document.getElementById('tab-' + id);
      if (!t) return false;
      selectOs(t, false);
      if (scroll) document.getElementById('install').scrollIntoView();
      return true;
    };
    var fromHash = function (scroll) {
      return pick(location.hash.slice(1), scroll);
    };
    if (!fromHash(true)) {
      var os = root.getAttribute('data-os');
      if (!(os && pick(os, false))) selectOs(dl.querySelector('[role="tab"]'), false);
    }
    window.addEventListener('hashchange', function () {
      fromHash(true);
    });
    document.addEventListener('orchez:os', function (e) {
      if (!location.hash) pick(e.detail, false);
    });
    void panels;
  }
})();
