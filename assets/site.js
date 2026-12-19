// Theme toggle and copy button. Nothing else runs on this page.
(function () {
  var root = document.documentElement;
  var toggle = document.getElementById('theme-toggle');
  var media = window.matchMedia('(prefers-color-scheme: dark)');

  function current() {
    var t = root.getAttribute('data-theme');
    if (t === 'light' || t === 'dark') return t;
    return media.matches ? 'dark' : 'light';
  }

  function label() {
    if (!toggle) return;
    toggle.setAttribute('aria-label', current() === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
  }

  if (toggle) {
    toggle.addEventListener('click', function () {
      var next = current() === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try {
        localStorage.setItem('orchez-theme', next);
      } catch (e) {}
      label();
    });
    if (media.addEventListener) media.addEventListener('change', label);
    label();
  }

  var status = document.getElementById('copy-status');
  document.querySelectorAll('[data-copy]').forEach(function (btn) {
    var text = btn.querySelector('.cmd-copy-label');
    var timer;
    btn.addEventListener('click', function () {
      var src = document.querySelector(btn.getAttribute('data-copy'));
      if (!src) return;
      var value = src.textContent.trim();
      var done = function (ok) {
        btn.classList.toggle('done', ok);
        if (text) text.textContent = ok ? 'Copied' : 'Selected';
        if (status) status.textContent = ok ? 'Install command copied to clipboard.' : '';
        clearTimeout(timer);
        timer = setTimeout(function () {
          btn.classList.remove('done');
          if (text) text.textContent = 'Copy';
          if (status) status.textContent = '';
        }, 1800);
      };
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(value).then(
          function () { done(true); },
          function () { selectText(src); done(false); }
        );
      } else {
        selectText(src);
        done(false);
      }
    });
  });

  function selectText(el) {
    var range = document.createRange();
    range.selectNodeContents(el);
    var sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(range);
  }
})();
