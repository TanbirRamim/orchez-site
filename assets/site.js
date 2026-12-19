(function () {
  'use strict';
  var root = document.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  // Theme toggle. Dark is the default; a choice is remembered.
  var toggle = document.getElementById('theme-toggle');
  function setToggleLabel() {
    if (!toggle) return;
    var light = root.getAttribute('data-theme') === 'light';
    toggle.setAttribute('aria-label', light ? 'Switch to dark theme' : 'Switch to light theme');
  }
  setToggleLabel();
  if (toggle) {
    toggle.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      root.setAttribute('data-theme', next);
      var meta = document.querySelector('meta[name="theme-color"]');
      if (meta) meta.setAttribute('content', next === 'light' ? '#fbfbfa' : '#09090a');
      try {
        localStorage.setItem('orchez-theme-v2', next);
      } catch (e) {}
      setToggleLabel();
    });
  }

  // Border under the nav once the page scrolls.
  var nav = document.querySelector('.nav');
  if (nav) {
    var onScroll = function () {
      nav.classList.toggle('scrolled', window.scrollY > 8);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  // Copy buttons.
  var status = document.getElementById('copy-status');
  document.querySelectorAll('[data-copy-text]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var text = btn.getAttribute('data-copy-text');
      var done = function (ok) {
        if (status) status.textContent = ok ? 'Install commands copied' : 'Could not copy. Select the commands and copy them by hand.';
        if (!ok) return;
        btn.classList.add('done');
        var label = btn.querySelector('span');
        if (label) label.textContent = 'Copied';
        setTimeout(function () {
          btn.classList.remove('done');
          if (label) label.textContent = 'Copy';
        }, 1800);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(
          function () {
            done(true);
          },
          function () {
            done(false);
          }
        );
      } else {
        done(false);
      }
    });
  });

  // The product video: plays only while on screen, never under reduced motion,
  // and always has a visible pause button.
  var video = document.getElementById('run-video');
  var playBtn = document.getElementById('play-toggle');
  if (video && playBtn) {
    var userPaused = reduceMotion.matches;
    var onScreen = false;
    var started = false;
    var sync = function () {
      playBtn.classList.toggle('paused', video.paused);
      playBtn.setAttribute('aria-label', video.paused ? 'Play the product video' : 'Pause the product video');
    };
    var tryPlay = function () {
      if (userPaused || !onScreen) return;
      if (!started) {
        video.preload = 'auto';
        started = true;
      }
      var p = video.play();
      if (p && p.catch) p.catch(function () {});
    };
    video.addEventListener('play', sync);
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
      new IntersectionObserver(
        function (entries) {
          onScreen = entries[0].isIntersecting;
          if (onScreen) tryPlay();
          else if (!video.paused) video.pause();
        },
        { threshold: 0.12 }
      ).observe(video);
    } else {
      onScreen = true;
      tryPlay();
    }
  }

  // Fade sections in as they arrive.
  var items = document.querySelectorAll('.reveal');
  if (!reduceMotion.matches && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) {
            e.target.classList.add('in');
            io.unobserve(e.target);
          }
        });
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.05 }
    );
    items.forEach(function (el) {
      io.observe(el);
    });
  } else {
    items.forEach(function (el) {
      el.classList.add('in');
    });
  }
})();
