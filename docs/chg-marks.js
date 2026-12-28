/* 2.0 页面改动点虚线标示（原型展示用，不改业务逻辑）
 * 用法：页面内先定义 window.CHG_MARKS = [{sel, text?, label?, tip?, bg?}, ...]，
 * 再引入本脚本。脚本会给命中的元素加橙色虚线框（class c2-pt）、可选角标（.c2-tag）
 * 与悬停说明（改前 → 改后），并在左下角注入统一图例；对动态重渲染的内容用 MutationObserver 自动补标。
 */
(function () {
  if (window.__C2_MARKS_READY__) return;
  window.__C2_MARKS_READY__ = true;

  var CSS = ''
    + '.c2-pt{position:relative !important;background:#FFFBF6 !important;outline:1.5px dashed #FB923C !important;outline-offset:-1.5px !important;border-radius:6px;}'
    + '.c2-pt.c2-nobg{background:transparent !important;}'
    + '.c2-tag{position:absolute;z-index:8;top:-11px;left:12px;display:inline-flex;align-items:center;height:21px;padding:0 9px;border-radius:11px;'
    + 'background:#F97316;color:#fff;font-size:11px;font-weight:600;line-height:21px;white-space:nowrap;box-shadow:0 2px 6px rgba(249,115,22,.32);'
    + 'pointer-events:none;letter-spacing:0;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Noto Sans SC",sans-serif;}'
    + '.c2-tag::before{content:"";width:5px;height:5px;border-radius:50%;background:#fff;margin-right:5px;flex:none;}'
    + '.c2-tag.inline{position:static;margin-left:8px;vertical-align:middle;}'
    + '.c2-tag.right{left:calc(100% + 6px);top:50%;transform:translateY(-50%);}'
    + '.c2-tag.inside{left:auto;right:5px;top:50%;transform:translateY(-50%);height:17px;line-height:17px;font-size:10px;padding:0 6px;box-shadow:none;}'
    + '.c2-tag.inside::before{display:none;}'
    + '.c2-legend{position:fixed;left:228px;bottom:14px;z-index:12800;display:inline-flex;align-items:center;gap:6px;padding:4px 11px;border-radius:13px;'
    + 'background:#FFF9F3;border:1px dashed #FB923C;color:#C2410C;font-size:11.5px;line-height:18px;white-space:nowrap;'
    + 'box-shadow:0 2px 10px rgba(249,115,22,.14);pointer-events:none;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Noto Sans SC",sans-serif;}'
    + '.c2-legend i{width:14px;height:0;border-top:1.5px dashed #F97316;flex:none;}'
    + '.c2-legend.inline{position:static;margin-left:auto;flex:none;box-shadow:none;background:#FFF9F3;}'
    + '#c2Tip{position:fixed;z-index:99999;max-width:380px;padding:9px 12px;border-radius:7px;background:#2B2F36;color:#fff;'
    + 'font-size:12px;line-height:1.68;white-space:pre-line;box-shadow:0 8px 24px rgba(16,24,40,.28);pointer-events:none;display:none;'
    + 'font-family:-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Noto Sans SC",sans-serif;}'
    + '.c2-ovtop{padding-top:14px !important;margin-top:-14px !important;}'
    + '@media (max-width:760px){.c2-legend{left:12px;bottom:10px;font-size:10.5px;}}';

  var tipEl = null;

  function ensureBase() {
    if (!document.getElementById('c2Style')) {
      var st = document.createElement('style');
      st.id = 'c2Style';
      st.textContent = CSS;
      (document.head || document.documentElement).appendChild(st);
    }
    if (!tipEl) {
      tipEl = document.createElement('div');
      tipEl.id = 'c2Tip';
      (document.body || document.documentElement).appendChild(tipEl);
    }
    if (!document.querySelector('.c2-legend')) {
      /* 优先把图例放到页面自己的面包屑条右侧，不遮挡内容；找不到时再固定到左下角 */
      var lg0 = null, bar = document.querySelector('.breadcrumb, .crumb');
      if (bar) {
        lg0 = document.createElement('span');
        lg0.className = 'c2-legend inline';
        lg0.innerHTML = '<i></i>橙色虚线框为本页 2.0 改动点 · 悬停查看改前 → 改后';
        bar.appendChild(lg0);
        if (!lg0.offsetParent) { bar.removeChild(lg0); lg0 = null; }
      }
      if (!lg0) {
        var lg = document.createElement('div');
        lg.className = 'c2-legend';
        lg.innerHTML = '<i></i>橙色虚线框为本页 2.0 改动点 · 悬停查看改前 → 改后';
        (document.body || document.documentElement).appendChild(lg);
      }
    }
  }

  function matchText(el, text) {
    if (!text) return true;
    var t = (el.textContent || '').replace(/\s+/g, '');
    return t.indexOf(String(text).replace(/\s+/g, '')) >= 0;
  }

  function applyConfig(cfg) {
    if (!cfg || !cfg.sel) return;
    var list;
    try { list = document.querySelectorAll(cfg.sel); } catch (e) { return; }
    for (var i = 0; i < list.length; i++) {
      var el = list[i];
      if (!matchText(el, cfg.text)) continue;
      if (cfg.max && i >= cfg.max) break;
      if (cfg.exclude) {
        var ex = el.closest ? el.closest(cfg.exclude) : null;
        if (ex && ex !== el) continue;
      }
      el.classList.add('c2-pt');
      if (cfg.bg === false) el.classList.add('c2-nobg');
      if (cfg.tip) {
        var old = el.getAttribute('data-c2-tip') || '';
        if (old.indexOf(cfg.tip) < 0) {
          el.setAttribute('data-c2-tip', old ? old + '\n\n' + cfg.tip : cfg.tip);
        }
      }
      if (cfg.label) {
        var mark = el.querySelector(':scope > .c2-tag');
        if (!mark) {
          mark = document.createElement('span');
          mark.className = 'c2-tag' + (cfg.tagPos ? ' ' + cfg.tagPos : '');
          el.appendChild(mark);
        }
        mark.textContent = cfg.label;
      }
    }
  }

  /* 角标若位于 overflow 容器（表格横向滚动容器等）内且顶部被裁，给该容器补顶部内边距让角标完整可见 */
  function fixClip() {
    var tags = document.querySelectorAll('.c2-tag');
    for (var i = 0; i < tags.length; i++) {
      var t = tags[i];
      if (t.classList.contains('inline') || t.classList.contains('inside') || t.classList.contains('right')) continue;
      var r = t.getBoundingClientRect();
      if (!r.width && !r.height) continue;
      var p = t.parentElement;
      while (p && p !== document.body && p !== document.documentElement) {
        var cs = getComputedStyle(p);
        if (cs.overflowX !== 'visible' || cs.overflowY !== 'visible') {
          if (p.clientHeight > window.innerHeight * 0.8) break; /* 页面级滚动容器：滚动即可见，不算裁剪 */
          var pr = p.getBoundingClientRect();
          if (r.top < pr.top - 0.5) p.classList.add('c2-ovtop');
          break;
        }
        p = p.parentElement;
      }
    }
  }

  function applyAll() {
    var marks = window.CHG_MARKS || [];
    for (var i = 0; i < marks.length; i++) applyConfig(marks[i]);
    fixClip();
  }

  function showTip(text, x, y) {
    if (!tipEl) return;
    tipEl.textContent = text;
    tipEl.style.display = 'block';
    var w = tipEl.offsetWidth, h = tipEl.offsetHeight;
    var left = x + 16, top = y + 18;
    if (left + w > window.innerWidth - 10) left = Math.max(8, x - w - 12);
    if (top + h > window.innerHeight - 10) top = Math.max(8, y - h - 12);
    tipEl.style.left = left + 'px';
    tipEl.style.top = top + 'px';
  }
  function hideTip() { if (tipEl) tipEl.style.display = 'none'; }

  function bindGlobal() {
    document.addEventListener('mouseover', function (e) {
      var t = e.target && e.target.closest ? e.target.closest('[data-c2-tip]') : null;
      if (!t) { hideTip(); return; }
      showTip(t.getAttribute('data-c2-tip'), e.clientX, e.clientY);
    });
    document.addEventListener('mousemove', function (e) {
      if (tipEl && tipEl.style.display === 'block') showTip(tipEl.textContent, e.clientX, e.clientY);
    });
    document.addEventListener('mouseout', function (e) {
      var t = e.target && e.target.closest ? e.target.closest('[data-c2-tip]') : null;
      if (!t) return;
      var to = e.relatedTarget;
      if (!to || !to.closest || to.closest('[data-c2-tip]') !== t) hideTip();
    });
    window.addEventListener('scroll', hideTip, true);
    window.addEventListener('resize', hideTip);
  }

  var timer = null;
  function schedule() {
    if (timer) clearTimeout(timer);
    timer = setTimeout(function () { timer = null; ensureBase(); applyAll(); }, 60);
  }

  function boot() {
    ensureBase();
    applyAll();
    bindGlobal();
    try {
      new MutationObserver(function () { schedule(); }).observe(document.documentElement, { childList: true, subtree: true });
    } catch (e) {}
    setTimeout(function () { ensureBase(); applyAll(); }, 300);
    setTimeout(function () { ensureBase(); applyAll(); }, 1200);
    window.addEventListener('load', schedule);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
