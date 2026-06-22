/* ============================================================
   OPS — clecom.jp 忠実版 共通スクリプト（バニラJS / ライブラリ無し）
   ============================================================ */
(function () {
  'use strict';

  /* ---- 隠し要素：夕焼けテーマ切替（localStorageで保持） ---- */
  var THEME_KEY = 'ops-theme';
  try {
    if (localStorage.getItem(THEME_KEY) === 'sunset') document.body.classList.add('sunset');
  } catch (e) {}
  var themeOrb = document.querySelector('.theme-orb');
  if (themeOrb) {
    var eggShown = false; // ページ表示中は1回だけ。リロードでリセット（永続化しない）
    var showEggToast = function () {
      if (eggShown) return;
      eggShown = true;
      var t = document.createElement('div');
      t.className = 'easter-toast';
      t.setAttribute('role', 'status');
      t.innerHTML = '<span class="ico" aria-hidden="true">✨</span>隠し要素発見！おめでとう！';
      document.body.appendChild(t);
      requestAnimationFrame(function () { requestAnimationFrame(function () { t.classList.add('show'); }); });
      setTimeout(function () {
        t.classList.remove('show');
        setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 700);
      }, 4200);
    };
    themeOrb.addEventListener('click', function () {
      var on = document.body.classList.toggle('sunset');
      try { localStorage.setItem(THEME_KEY, on ? 'sunset' : 'default'); } catch (e) {}
      showEggToast();
    });
  }

  /* ---- ヘッダー縮小 ---- */
  var header = document.querySelector('.header');
  if (header) {
    var onScroll = function () { header.classList.toggle('header-sm', window.scrollY > 40); };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ---- ハンバーガーメニュー ---- */
  var navBtn = document.querySelector('.gnav__btn');
  if (navBtn) {
    navBtn.addEventListener('click', function () { document.body.classList.toggle('nav-open'); });
    document.querySelectorAll('.gnav__list a').forEach(function (a) {
      a.addEventListener('click', function () { document.body.classList.remove('nav-open'); });
    });
  }

  /* ---- スクロールリビール（フェード／装飾ライン） ---- */
  var targets = document.querySelectorAll('.reveal, .deco-line');
  if ('IntersectionObserver' in window) {
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('revealed'); obs.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    targets.forEach(function (el) { obs.observe(el); });
  } else {
    targets.forEach(function (el) { el.classList.add('revealed'); });
  }

  /* ---- 今後の方針：タブ切替（クリックで表示） ---- */
  var tabs = document.querySelector('.tabs');
  if (tabs) {
    var tabBtns = tabs.querySelectorAll('.tabs__tab');
    var panels  = tabs.querySelectorAll('.tabs__panel');
    var activate = function (idx) {
      tabBtns.forEach(function (b, n) {
        var on = n === idx;
        b.classList.toggle('on', on);
        b.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      panels.forEach(function (p, n) { p.classList.toggle('on', n === idx); });
    };
    tabBtns.forEach(function (b, n) {
      b.addEventListener('click', function () { activate(n); });
      b.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight') { activate(Math.min(tabBtns.length - 1, n + 1)); tabBtns[Math.min(tabBtns.length - 1, n + 1)].focus(); }
        if (e.key === 'ArrowLeft')  { activate(Math.max(0, n - 1)); tabBtns[Math.max(0, n - 1)].focus(); }
      });
    });
    activate(0);
  }

  /* ---- スムーススクロール（ページ内 #アンカー） ---- */
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href');
      if (id === '#' || id.length < 2) return;
      var el = document.querySelector(id);
      if (!el) return;
      e.preventDefault();
      var y = el.getBoundingClientRect().top + window.scrollY - 80;
      window.scrollTo({ top: y, behavior: 'smooth' });
    });
  });

  /* ============================================================
     意見箱フォーム送信
     --------------------------------------------------------------
     ▼ Google Form 連携手順（GitHub Pages は静的のため）:
       1. Google フォームを作成（お名前・カテゴリ・メッセージ・連絡先 の項目）
       2. 「事前入力したURLを取得」で各項目の entry.xxxxx ID を調べる
       3. 下の GOOGLE_FORM_CONFIG に formAction（.../formResponse）と各 entry ID を貼る
       4. enabled を true にすると実送信、false の間は画面に成功表示のみ
     ※ 代替: <form action="https://formspree.io/f/xxxx" method="POST"> に変える方法もあり
     ============================================================ */
  var GOOGLE_FORM_CONFIG = {
    enabled: false, // ← Google Form を設定したら true に
    formAction: 'https://docs.google.com/forms/d/e/XXXXXXXX/formResponse',
    fields: {
      name:    'entry.0000000001',
      cat:     'entry.0000000002',
      msg:     'entry.0000000003',
      contact: 'entry.0000000004'
    }
  };

  var form = document.getElementById('fb-form');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var msg = form.querySelector('[name="msg"]');
      if (!msg || !msg.value.trim()) { msg && msg.focus(); return; }

      var showSuccess = function () {
        form.style.transition = 'opacity .35s';
        form.style.opacity = '0';
        setTimeout(function () {
          form.style.display = 'none';
          var ok = document.getElementById('form-success');
          if (ok) ok.classList.add('show');
        }, 350);
      };

      if (GOOGLE_FORM_CONFIG.enabled) {
        var fd = new FormData();
        var f = GOOGLE_FORM_CONFIG.fields;
        var get = function (n) { var el = form.querySelector('[name="' + n + '"]'); return el ? el.value : ''; };
        if (f.name) fd.append(f.name, get('name'));
        if (f.cat) fd.append(f.cat, get('cat'));
        if (f.msg) fd.append(f.msg, get('msg'));
        if (f.contact) fd.append(f.contact, get('contact'));
        fetch(GOOGLE_FORM_CONFIG.formAction, { method: 'POST', mode: 'no-cors', body: fd }).finally(showSuccess);
      } else {
        showSuccess();
      }
    });
  }

})();
