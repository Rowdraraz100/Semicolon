// Language switch: English (default) or Bangla. Load this first in <head> on every page.
// Bangla pages are translated in the browser from assets/js/data/i18n-bn.js:
//   text     exact text of a text node or an aria-label/title/placeholder → Bangla
//   html     exact inner HTML of an element, for sentences whose word order changes → Bangla HTML
//   patterns [regex, replacement] for text with numbers in it ("3 of 24 lessons")
// Lesson content is translated per course instead (assets/js/data/lessons/bn/).
// Code, answers and lesson text stay protected by the more specific lesson/code selectors below.
(function () {
  var KEY = "semicolon-lang";
  var lang = "en";
  try { if (localStorage.getItem(KEY) === "bn") lang = "bn"; } catch (e) {}
  var root = document.documentElement;
  var base = (document.currentScript && document.currentScript.src || "").replace(/assets\/js\/core\/i18n\.js.*$/, "");

  window.SemicolonLang = {
    lang: lang,
    set: function (next) {
      try { localStorage.setItem(KEY, next === "bn" ? "bn" : "en"); } catch (e) {}
      location.reload();
    }
  };

  // Fonts and the toggle. The brand fonts have no Bengali letters, so Bengali characters borrow
  // matching faces under the same family names (Baloo Da 2 for headings, Hind Siliguri for text).
  // unicode-range means nothing downloads unless the page shows Bengali.
  var R = "U+0951-0952,U+0964-0965,U+0980-09FE,U+1CD0,U+1CD2,U+1CD5-1CD6,U+1CD8,U+1CE1,U+1CEA,U+1CED,U+1CF2,U+1CF5-1CF7,U+200C-200D,U+25CC,U+A8F1";
  var BD = "https://fonts.gstatic.com/s/balooda2/v26/2-ci9J9j0IaUMQZwAJyJQvvdoLNAb2XKYw.woff2";
  var H = "https://fonts.gstatic.com/s/hindsiliguri/v14/";
  var face = function (family, weight, url) { return '@font-face{font-family:"' + family + '";font-weight:' + weight + ';font-display:swap;src:url(' + url + ') format("woff2");unicode-range:' + R + "}"; };
  var style = document.createElement("style");
  style.textContent = face("Baloo 2", "400 800", BD) + face("Outfit", "400 800", BD)
    + face("Nunito", "400", H + "ijwTs5juQtsyLLR5jN4cxBEoTI7ax8s3JimW3w.woff2")
    + face("Nunito", "500 600", H + "ijwOs5juQtsyLLR5jN4cxBEoREP-0vQVKwOs1tqhwg.woff2")
    + face("Nunito", "700 900", H + "ijwOs5juQtsyLLR5jN4cxBEoRCf_0vQVKwOs1tqhwg.woff2")
    + "html.i18n-wait body{visibility:hidden}"
    + ".lang-toggle{display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:36px;padding:4px 11px;border:2px solid currentColor;border-radius:99px;background:transparent;color:inherit;font:800 14px Nunito,system-ui,sans-serif;line-height:1;cursor:pointer;white-space:nowrap;opacity:.9}"
    + ".lang-toggle:hover{opacity:1;background:color-mix(in srgb,#f9a912 22%,transparent)}"
    + ".right>.lang-toggle{margin-right:6px}";
  document.head.appendChild(style);

  function addToggle() {
    if (document.querySelector(".lang-toggle")) return;
    var spot = document.querySelector("[data-lang-toggle-host]") || document.querySelector("header .right, nav .right, .right[data-profile-shortcut]")
      || document.querySelector("#site-footer .copy, .admin-top, header, .card");
    if (!spot) return;
    var b = document.createElement("button");
    b.type = "button";
    b.className = "lang-toggle";
    b.setAttribute("data-no-i18n", "");
    b.lang = lang === "bn" ? "en" : "bn";
    b.textContent = lang === "bn" ? "EN" : "বাংলা";
    b.setAttribute("aria-label", lang === "bn" ? "Switch to English" : "বাংলায় দেখুন");
    b.onclick = function () { window.SemicolonLang.set(lang === "bn" ? "en" : "bn"); };
    spot.insertBefore(b, spot.firstChild);
  }
  var ready = function (fn) { if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", fn); else fn(); };
  ready(addToggle);
  if (lang !== "bn") return;

  // ---- Bangla ----
  root.lang = "bn";
  root.classList.add("lang-bn", "i18n-wait");
  var reveal = function () { root.classList.remove("i18n-wait"); };
  setTimeout(reveal, 1500);

  var SKIP = "script,style,svg,pre,code,.opt,.chip,.chips,.slot,.prose,.learning-article,.code-editor,.bit-msg,.fd-code,.fd-out,[data-no-i18n]";
  var ATTRS = ["aria-label", "title", "placeholder", "data-tip"];
  var D = null;
  var norm = function (s) { return s.replace(/\s+/g, " ").trim(); };

  function tr(s) {
    var k = norm(s);
    if (!k || !/[A-Za-z]/.test(k)) return null;
    var v = D.text[k];
    if (v == null) {
      var out = k;
      for (var i = 0; i < D.patterns.length; i++) out = out.replace(D.patterns[i][0], D.patterns[i][1]);
      if (out === k) return null;
      v = out;
    }
    var m = s.match(/^(\s*)[\s\S]*?(\s*)$/);
    return m[1] + v + m[2];
  }
  function skipped(el) {
    if (!el || !el.closest) return false;
    var blocked = el.closest(SKIP), allowed = el.closest("[data-i18n-allow]");
    return !!blocked && blocked !== allowed;
  }
  function element(el) {
    if (skipped(el)) return;
    // Translate labels and placeholders on form fields, but never their values.
    if (!el.matches("input,textarea")) {
      var html = D.html[norm(el.innerHTML)];
      if (html != null) { el.innerHTML = html; return; }
    }
    for (var i = 0; i < ATTRS.length; i++) {
      var a = el.getAttribute(ATTRS[i]);
      if (a) { var t = tr(a); if (t != null) el.setAttribute(ATTRS[i], t); }
    }
  }
  function textNode(n) {
    if (!n.parentElement || skipped(n.parentElement) || n.parentElement.closest("input,textarea")) return;
    var t = tr(n.nodeValue);
    if (t != null && t !== n.nodeValue) n.nodeValue = t;
  }
  function walk(node) {
    if (node.nodeType === 3) return textNode(node);
    if (node.nodeType !== 1 || skipped(node)) return;
    element(node);
    var els = node.querySelectorAll("*");
    for (var i = 0; i < els.length; i++) element(els[i]);
    var w = document.createTreeWalker(node, NodeFilter.SHOW_TEXT), list = [], n;
    while ((n = w.nextNode())) list.push(n);
    for (var j = 0; j < list.length; j++) textNode(list[j]);
  }
  function start() {
    var t = tr(document.title);
    if (t) document.title = t;
    walk(document.body);
    new MutationObserver(function (records) {
      for (var i = 0; i < records.length; i++) {
        var r = records[i];
        if (r.type === "characterData") textNode(r.target);
        else if (r.type === "attributes") element(r.target);
        else for (var j = 0; j < r.addedNodes.length; j++) walk(r.addedNodes[j]);
      }
    }).observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
    reveal();
  }

  var s = document.createElement("script");
  s.src = base + "assets/js/data/i18n-bn.js";
  s.onload = function () {
    D = window.I18N_BN;
    if (!D) return reveal();
    var extra = document.createElement("script");
    extra.src = base + "assets/js/data/i18n-bn-pages.js";
    extra.onload = function () {
      var more = window.I18N_BN_PAGES || {};
      Object.assign(D.text, more.text || {});
      Object.assign(D.html, more.html || {});
      D.patterns = (D.patterns || []).concat(more.patterns || []).map(function (p) { return [new RegExp(p[0]), p[1]]; });
      ready(start);
    };
    extra.onerror = function () {
      D.patterns = (D.patterns || []).map(function (p) { return [new RegExp(p[0]), p[1]]; });
      ready(start);
    };
    document.head.appendChild(extra);
  };
  s.onerror = reveal;
  document.head.appendChild(s);
})();
