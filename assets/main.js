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
  var topbar = document.createElement('div');
  topbar.className = 'topbar';
  topbar.innerHTML =
    '<button class="theme-toggle" id="themeBtn" title="\u5207\u6362\u4eae\u8272/\u6697\u8272">' +
    '<span class="icon">\u{1F319}</span><span class="label">\u6697\u8272</span></button>';
  var layout = document.querySelector('.layout');
  if (layout && layout.parentNode) {
    layout.parentNode.insertBefore(topbar, layout);
  }
  applyTheme(getTheme()); // 更新按钮文字

  document.addEventListener('click', function (e) {
    if (e.target.closest('#themeBtn')) {
      applyTheme(getTheme() === 'dark' ? 'light' : 'dark');
    }
  });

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
})();


// === Code Block Collapse ===
(function() {
    var pres = document.querySelectorAll('main pre');
    pres.forEach(function(pre) {
        var lines = pre.innerHTML.split('\n').length;
        if (lines > 25) { // 超过25行才折叠
            pre.classList.add('collapsible');
            var btn = document.createElement('button');
            btn.className = 'code-toggle';
            btn.textContent = '展开 (' + lines + '行)';
            btn.addEventListener('click', function() {
                if (pre.classList.contains('expanded')) {
                    pre.classList.remove('expanded');
                    btn.textContent = '展开 (' + lines + '行)';
                } else {
                    pre.classList.add('expanded');
                    btn.textContent = '收起';
                }
            });
            pre.appendChild(btn);
        }
    });
})();


// === Reading Progress Bar ===
(function() {
    var bar = document.createElement('div');
    bar.className = 'reading-progress';
    bar.style.width = '0%';
    document.body.appendChild(bar);
    
    window.addEventListener('scroll', function() {
        var total = document.documentElement.scrollHeight - window.innerHeight;
        var progress = (window.scrollY / total) * 100;
        bar.style.width = Math.min(progress, 100) + '%';
    });
})();


// === Floating TOC ===
(function() {
    var main = document.querySelector('main');
    if (!main) return;
    
    var h2s = main.querySelectorAll('h2[id]');
    if (h2s.length < 4) return; // 少于4个章节不显示
    
    var toc = document.createElement('nav');
    toc.className = 'floating-toc';
    var html = '<h4>📋 目录</h4>';
    h2s.forEach(function(h2) {
        var text = h2.textContent.replace(/^[★\s]+/, '').trim();
        if (text && text !== '延伸阅读') {
            html += '<a href="#' + h2.id + '">' + text.substring(0, 24) + '</a>';
        }
    });
    toc.innerHTML = html;
    document.body.appendChild(toc);
    toc.classList.add('visible');
    
    // 点击平滑滚动
    toc.querySelectorAll('a').forEach(function(a) {
        a.addEventListener('click', function(e) {
            e.preventDefault();
            var target = document.querySelector(a.getAttribute('href'));
            if (target) {
                target.scrollIntoView({behavior: 'smooth', block: 'start'});
            }
        });
    });
    
    // 当前章节高亮
    window.addEventListener('scroll', function() {
        var scrollPos = window.scrollY + 100;
        toc.querySelectorAll('a').forEach(function(a) {
            var target = document.querySelector(a.getAttribute('href'));
            if (target) {
                var targetTop = target.offsetTop;
                var targetBottom = targetTop + target.offsetHeight;
                if (scrollPos >= targetTop && scrollPos < targetBottom) {
                    a.style.color = 'var(--accent)';
                    a.style.borderLeftColor = 'var(--accent)';
                } else {
                    a.style.color = '';
                    a.style.borderLeftColor = '';
                }
            }
        });
    });
})();


// === Navigation Collapse ===
(function() {
    var groups = document.querySelectorAll('.nav-group');
    var FIRST_OPEN = 2;
    var sessionKey = 'nav-collapse-initialized';
    var initialized = sessionStorage.getItem(sessionKey);

    groups.forEach(function(group, idx) {
        var h3 = group.querySelector('h3');
        if (!h3) return;
        var title = h3.textContent.trim();
        var storageKey = 'nav-collapse-' + title;

        if (!initialized) {
            if (idx >= FIRST_OPEN) {
                group.classList.add('collapsed');
            }
            localStorage.setItem(storageKey, idx >= FIRST_OPEN ? '1' : '0');
        } else {
            if (localStorage.getItem(storageKey) === '1') {
                group.classList.add('collapsed');
            }
        }

        h3.addEventListener('click', function() {
            group.classList.toggle('collapsed');
            localStorage.setItem(storageKey, group.classList.contains('collapsed') ? '1' : '0');
        });
    });

    sessionStorage.setItem(sessionKey, '1');
})();


// === 动态高亮当前页面的导航项 ===
(function() {
    var current = location.pathname.split("/").pop() || "index.html";
    var links = document.querySelectorAll(".sidebar a");
    links.forEach(function(link) {
        var href = link.getAttribute("href");
        if (href === current) {
            link.classList.add("active");
        }
    });
})();


// === Site Search ===
(function() {
    var sidebar = document.querySelector('.sidebar');
    if (!sidebar) return;
    
    // 创建搜索框
    var searchBox = document.createElement('div');
    searchBox.className = 'search-box';
    searchBox.innerHTML = '<input type="text" placeholder="🔍 搜索章节..." id="site-search"><div class="search-results" id="search-results"></div>';
    sidebar.insertBefore(searchBox, sidebar.firstChild);
    
    var input = searchBox.querySelector('input');
    var results = searchBox.querySelector('.search-results');
    
    // 收集所有导航链接
    var navLinks = [];
    sidebar.querySelectorAll('a[href]').forEach(function(a) {
        var text = a.textContent.trim();
        var href = a.getAttribute('href');
        if (href.endsWith('.html') && text && text.length > 2) {
            navLinks.push({text: text, href: href, title: a.title || text});
        }
    });
    
    input.addEventListener('input', function() {
        var query = input.value.trim().toLowerCase();
        if (query.length < 1) {
            results.classList.remove('visible');
            return;
        }
        
        var matches = navLinks.filter(function(item) {
            return item.text.toLowerCase().includes(query) || 
                   item.title.toLowerCase().includes(query);
        }).slice(0, 15); // 最多显示15个结果
        
        if (matches.length === 0) {
            results.innerHTML = '<div style="padding:12px;color:var(--text-faint)">未找到相关章节</div>';
        } else {
            results.innerHTML = matches.map(function(m) {
                return '<a href="' + m.href + '">' + m.text + '</a>';
            }).join('');
        }
        results.classList.add('visible');
    });
    
    // 点击其他区域关闭结果
    document.addEventListener('click', function(e) {
        if (!searchBox.contains(e.target)) {
            results.classList.remove('visible');
        }
    });
})();
