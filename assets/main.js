/* AI 全栈教学 · 交互脚本 v3
 * 改进：侧边栏滚动位置记忆/恢复 + 交互优化
 */
(function () {
  'use strict';

  /* ========== 主题切换 ========== */
  var THEME_KEY = 'ai-tutorial-theme';
  function getTheme() { return localStorage.getItem(THEME_KEY) || 'light'; }
  function applyTheme(t) {
    document.documentElement.setAttribute('data-theme', t);
    localStorage.setItem(THEME_KEY, t);
    var ic = document.querySelector('.theme-toggle .icon');
    var lb = document.querySelector('.theme-toggle .label');
    if (ic) ic.textContent = t === 'dark' ? '\u2600' : '\u{1F319}';
    if (lb) lb.textContent = t === 'dark' ? '\u4eae\u8272' : '\u6697\u8272';
  }
  // 立即应用主题（防闪烁）
  applyTheme(getTheme());

  /* ========== 注入顶部栏 ========== */
  var topbar = document.querySelector('.topbar');
  if (!topbar) {
    topbar = document.createElement('div');
    topbar.className = 'topbar';
    topbar.innerHTML =
      '<button class="theme-toggle" id="themeBtn" title="\u5207\u6362\u4eae\u8272/\u6697\u8272">' +
      '<span class="icon">\u{1F319}</span><span class="label">\u6697\u8272</span></button>';
    var layout = document.querySelector('.layout');
    if (layout && layout.parentNode) {
      layout.parentNode.insertBefore(topbar, layout);
    }
  }
  applyTheme(getTheme()); // 更新按钮文字

  if (!window.__aiTutorialThemeBound) {
    window.__aiTutorialThemeBound = true;
    document.addEventListener('click', function (e) {
      if (e.target.closest('#themeBtn')) {
        applyTheme(getTheme() === 'dark' ? 'light' : 'dark');
      }
    });
  }

  /* ========== 侧边栏滚动位置记忆/恢复（无动画） ========== */
  var SIDEBAR_SCROLL_KEY = 'ai-tutorial-sidebar-scroll';
  var sidebar = document.querySelector('.sidebar');

  if (sidebar) {
    // 页面加载时：静默恢复，无任何动画
    sidebar.style.scrollBehavior = 'auto';
    var saved = parseInt(localStorage.getItem(SIDEBAR_SCROLL_KEY) || '0', 10);
    sidebar.scrollTop = saved;

    // 滚动时保存位置（节流 150ms）
    var scrollTimer = null;
    sidebar.addEventListener('scroll', function () {
      if (scrollTimer) clearTimeout(scrollTimer);
      scrollTimer = setTimeout(function () {
        localStorage.setItem(SIDEBAR_SCROLL_KEY, sidebar.scrollTop.toString());
      }, 150);
    }, { passive: true });

    // 点击导航链接前保存当前位置
    sidebar.addEventListener('click', function (e) {
      var link = e.target.closest('a');
      if (link) {
        localStorage.setItem(SIDEBAR_SCROLL_KEY, sidebar.scrollTop.toString());
      }
    }, { passive: true });
  }

  /* ========== 阅读进度条 ========== */
  var bar = document.createElement('div');
  bar.className = 'progress';
  bar.style.width = '0%';
  document.body.appendChild(bar);

  var scrollTicking = false;
  function updateProgress() {
    var h = document.documentElement;
    var max = h.scrollHeight - h.clientHeight;
    var sc = max > 0 ? h.scrollTop / max : 0;
    bar.style.width = (sc * 100) + '%';
    scrollTicking = false;
  }
  window.addEventListener('scroll', function () {
    if (!scrollTicking) {
      requestAnimationFrame(updateProgress);
      scrollTicking = true;
    }
  }, { passive: true });
  updateProgress();

  /* ========== 回到顶部按钮 ========== */
  var toTop = document.createElement('button');
  toTop.className = 'back-to-top';
  toTop.innerHTML = '\u2191';
  toTop.title = '\u56de\u5230\u9876\u90e8';
  toTop.setAttribute('aria-label', '\u56de\u5230\u9876\u90e8');
  document.body.appendChild(toTop);

  toTop.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // 滚动超过 500px 才显示
  var toTopTicking = false;
  function updateToTop() {
    toTop.classList.toggle('visible', window.scrollY > 500);
    toTopTicking = false;
  }
  window.addEventListener('scroll', function () {
    if (!toTopTicking) {
      requestAnimationFrame(updateToTop);
      toTopTicking = true;
    }
  }, { passive: true });

  /* ========== 键盘快捷键 ========== */
  document.addEventListener('keydown', function (e) {
    // 忽略输入框中的按键
    if (e.target.matches('input, textarea, [contenteditable]')) return;

    // t: 切换主题
    if (e.key === 't' || e.key === 'T') {
      applyTheme(getTheme() === 'dark' ? 'light' : 'dark');
    }
    // ← : 上一章
    var prevLink = document.querySelector('.chapter-nav a:not(.next)');
    if (e.key === 'ArrowLeft' && prevLink && !e.metaKey && !e.ctrlKey) {
      // 保存侧边栏位置再跳转
      if (sidebar) localStorage.setItem(SIDEBAR_SCROLL_KEY, sidebar.scrollTop.toString());
      window.location.href = prevLink.href;
    }
    // → : 下一章
    var nextLink = document.querySelector('.chapter-nav a.next');
    if (e.key === 'ArrowRight' && nextLink && !e.metaKey && !e.ctrlKey) {
      if (sidebar) localStorage.setItem(SIDEBAR_SCROLL_KEY, sidebar.scrollTop.toString());
      window.location.href = nextLink.href;
    }
  });

  /* ========== GitHub 开源地址与 Star / 关注引导 ========== */
  var REPO_URL = 'https://github.com/carljings/ai-tutorial';
  var PROFILE_URL = 'https://github.com/carljings';
  var GH_SVG = '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"/></svg>';
  var STAR_SVG = '<svg class="oss-ic-star" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M8 .25a.75.75 0 01.673.418l1.882 3.815 4.21.612a.75.75 0 01.416 1.279l-3.046 2.97.719 4.192a.75.75 0 01-1.088.791L8 12.347l-3.766 1.98a.75.75 0 01-1.088-.79l.72-4.194L.818 6.374a.75.75 0 01.416-1.28l4.21-.611L7.327.668A.75.75 0 018 .25z"/></svg>';
  var HEART_SVG = '<svg class="oss-ic-heart" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>';

  if (topbar && !document.getElementById('oss-topbar-links')) {
    var topLinks = document.createElement('div');
    topLinks.id = 'oss-topbar-links';
    topLinks.className = 'oss-topbar-links';
    topLinks.innerHTML =
      '<a class="oss-pill oss-pill--star" href="' + REPO_URL + '" target="_blank" rel="noopener noreferrer" title="前往 GitHub 查看源码并点 Star 支持">' +
        GH_SVG + '<span>开源 · 点 Star</span>' + STAR_SVG +
      '</a>' +
      '<a class="oss-pill oss-pill--follow" href="' + PROFILE_URL + '" target="_blank" rel="noopener noreferrer" title="关注作者 GitHub @carljings">' +
        HEART_SVG + '<span>关注 @carljings</span>' +
      '</a>';
    var themeBtn = topbar.querySelector('#themeBtn');
    if (themeBtn) {
      topbar.insertBefore(topLinks, themeBtn);
    } else {
      topbar.appendChild(topLinks);
    }
  }

  var mainEl = document.querySelector('main.content') || document.querySelector('main');
  if (mainEl && !document.getElementById('oss-promo-card')) {
    var promo = document.createElement('section');
    promo.id = 'oss-promo-card';
    promo.className = 'oss-promo-card';
    promo.setAttribute('aria-label', 'GitHub 开源支持');
    promo.innerHTML =
      '<div class="oss-promo-body">' +
        '<span class="oss-promo-badge">' + GH_SVG + ' OPEN SOURCE · 免费开源</span>' +
        '<h3 class="oss-promo-title">觉得这套教程有帮助？欢迎去 GitHub 点 Star 爱心支持</h3>' +
        '<p class="oss-promo-desc">《AI 全栈实战教学》全站 254 章图文教程与示例已完整开源。如果你从中有所收获，顺手点一颗 Star / 爱心并关注 @carljings，不错过后续更新与更多开源项目。</p>' +
        '<a class="oss-promo-url" href="' + REPO_URL + '" target="_blank" rel="noopener noreferrer">https://github.com/carljings/ai-tutorial ↗</a>' +
      '</div>' +
      '<div class="oss-promo-actions">' +
        '<a class="oss-btn oss-btn--primary" href="' + REPO_URL + '" target="_blank" rel="noopener noreferrer">' + STAR_SVG + '<span>点亮 Star 支持</span></a>' +
        '<a class="oss-btn oss-btn--secondary" href="' + PROFILE_URL + '" target="_blank" rel="noopener noreferrer">' + HEART_SVG + '<span>关注 @carljings</span></a>' +
      '</div>';
    var footerEl = mainEl.querySelector('footer');
    if (footerEl) {
      mainEl.insertBefore(promo, footerEl);
    } else {
      mainEl.appendChild(promo);
    }
  }
})();
