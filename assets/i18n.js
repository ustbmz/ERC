/* 轻量 i18n：无依赖，纯静态站点可用。
 * 语言状态存 localStorage（key: erc-lang）；切换时广播 'i18n:change'。
 * 词典在 i18n-ui.js / i18n-content.js，统一挂到 window.I18N_DICT，键即中文原文。
 * 数据文件 data.js 零改动——只在文案输出界面时把中文交给 T() 查词典；
 * 未收录的 key 自动回退中文，便于分批补全。
 */
(function (global) {
  'use strict';
  var KEY = 'erc-lang';
  var lang = 'en';
  try { var s = localStorage.getItem(KEY); if (s === 'zh' || s === 'en') lang = s; } catch (e) {}
  var listeners = [];

  // 长 key 优先的片段替换缓存，覆盖「中文 + 变量」这类动态拼接串
  var sortedKeys = null, cache = {};
  function buildKeys() {
    if (sortedKeys) return sortedKeys;
    var d = global.I18N_DICT || {}, ks = [];
    for (var k in d) { if (typeof d[k] === 'string' && k.length >= 2) ks.push(k); }
    ks.sort(function (a, b) { return b.length - a.length; });
    sortedKeys = ks; return ks;
  }

  function T(zh) {
    if (lang !== 'en' || typeof zh !== 'string') return zh;
    if (cache[zh] !== undefined) return cache[zh];
    var d = global.I18N_DICT;
    if (!d) return zh;
    if (typeof d[zh] === 'string') return (cache[zh] = d[zh]);
    var out = zh, keys = buildKeys();
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      if (k.length >= 4 && out.indexOf(k) >= 0) out = out.split(k).join(d[k]);
    }
    cache[zh] = out; return out;
  }

  function applyStatic(root) {
    var nodes = (root || document).querySelectorAll('[data-i18n],[data-i18n-ph],[data-i18n-title]');
    Array.prototype.forEach.call(nodes, function (el) {
      var key = el.getAttribute('data-i18n') || el.getAttribute('data-i18n-ph') || el.getAttribute('data-i18n-title');
      if (!key) return;
      if (!key) return;
      if (el.hasAttribute('data-i18n-ph')) el.placeholder = T(key);
      else if (el.hasAttribute('data-i18n-title')) el.title = T(key);
      else if (el.tagName === 'META' && el.hasAttribute('content')) el.content = T(key);
      else el.textContent = T(key);
    });
  }

  var I = {
    T: T,
    t: T,
    applyStatic: applyStatic,
    lang: lang,
    set: function (l) {
      if (l !== 'zh' && l !== 'en') return;
      lang = l; I.lang = l;
      try { localStorage.setItem(KEY, l); } catch (e) {}
      document.documentElement.lang = (l === 'zh' ? 'zh-CN' : 'en');
      var btn = document.getElementById('langBtn');
      if (btn) btn.textContent = (l === 'zh' ? 'EN' : '中文');
      applyStatic(document);
      listeners.forEach(function (fn) { try { fn(l); } catch (e) {} });
    },
    toggle: function () { I.set(lang === 'zh' ? 'en' : 'zh'); },
    onChange: function (fn) { if (typeof fn === 'function') listeners.push(fn); }
  };
  document.documentElement.lang = (lang === 'zh' ? 'zh-CN' : 'en');
  global.I18N = I;

  function initStatic() {
    var btn = document.getElementById('langBtn');
    if (btn) { btn.textContent = (lang === 'zh' ? 'EN' : '中文'); btn.addEventListener('click', function () { I.toggle(); }); }
    applyStatic(document);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initStatic);
  else initStatic();
})(window);
