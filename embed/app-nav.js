// Cross-app navigation embed: the one canonical app list, rendered
// as the right-margin app-links stack and the Ctrl+Shift+O go-to bar.
// Generated from model/app-nav.mjs by scripts/build-app-nav-embed.mjs
// in the design-system repo — do not edit, and do not copy the list
// into an app. Contract: docs/app-nav.md there.
//
// Drop into any page in the set:
//   <script src="https://<host>/app-nav.js" data-current="<app-id>" defer></script>
// data-current marks this surface in both renderings. Add
// data-ctrl-o="app-nav" only where the app has no quick bar of its
// own, so Ctrl+O falls back to the go-to bar; otherwise Ctrl+O
// stays the app's. Hrefs are built from the current protocol and
// hostname plus each entry's hostname-relative suffix, so no
// hostname is baked in. An app built for someone else is not in
// the list and must not load this script.
(function () {
  if (window.__appNav) return;
  window.__appNav = true;
  var script = document.currentScript;
  var current = script && script.dataset ? script.dataset.current || "" : "";
  var ctrlOFallback = !!(script && script.dataset && script.dataset.ctrlO === "app-nav");
  var entries = [["home","home",":8449/home"],["handoff","handoff",":8443/?view=handoff"],["commonplace","commonplace",""],["read-later","read later","/articles"],["timer","timer","/timer"],["edition","edition","/edition"],["writing","writing","/writing"],["intention","intention",":8443"],["daily","daily",":8444"],["nutrition","nutrition",":8445"],["loose-ends","loose ends",":8447"],["dashboard","dashboard",":8449"]].map(function (e) {
    var suffix = /^:\d+$/.test(e[2]) ? e[2] + "/" : e[2];
    return { id: e[0], label: e[1], href: location.protocol + "//" + location.hostname + (suffix || "/") };
  });
  window.AppNav = { entries: entries, current: current };

  var style = document.createElement("style");
  style.textContent =
    ".app-links{display:none}" +
    "@media (min-width:1540px){.app-links{display:flex;flex-direction:column;gap:var(--space-xxs,2px);" +
    "position:fixed;top:calc(var(--topbar-height,44px) + var(--space-xl,24px));right:var(--space-xl,24px);" +
    "font-size:var(--text-sm,12px);z-index:40}" +
    ".app-links a{color:var(--muted,#6e6e6b);text-decoration:none;padding:3px 8px;border-radius:var(--radius-button,6px)}" +
    ".app-links a:hover{background:var(--hover,#f2f2ef);color:var(--ink,#1b1b1a)}" +
    ".app-links a[aria-current]{color:var(--ink,#1b1b1a);font-weight:var(--weight-semibold,600)}}" +
    ".app-nav-overlay{position:fixed;inset:0;background:rgba(0,0,0,.28);z-index:60;" +
    "display:flex;align-items:flex-start;justify-content:center;padding-top:12vh}" +
    ".app-nav-bar{background:var(--surface,#fff);color:var(--ink,#1b1b1a);width:min(420px,92vw);" +
    "border:1px solid var(--hairline,#e7e7e3);border-radius:var(--radius-card,10px);padding:8px;" +
    "box-shadow:0 12px 40px rgba(0,0,0,.18);font-size:var(--text-md,13px)}" +
    ".app-nav-bar input{width:100%;box-sizing:border-box;font:inherit;color:inherit;background:transparent;" +
    "border:0;border-bottom:1px solid var(--hairline,#e7e7e3);padding:6px 8px;outline:none}" +
    ".app-nav-bar a{display:block;color:var(--muted,#6e6e6b);text-decoration:none;padding:5px 8px;" +
    "border-left:2px solid transparent}" +
    ".app-nav-bar a[aria-current]{color:var(--ink,#1b1b1a);font-weight:var(--weight-semibold,600)}" +
    ".app-nav-bar a.selected{background:var(--hover,#f2f2ef);color:var(--ink,#1b1b1a);" +
    "border-left-color:var(--accent,#2557c9)}";
  document.head.appendChild(style);

  var nav = document.createElement("nav");
  nav.className = "app-links";
  nav.setAttribute("aria-label", "Apps");
  entries.forEach(function (entry) {
    var a = document.createElement("a");
    a.href = entry.href;
    a.textContent = entry.label;
    if (entry.id === current) a.setAttribute("aria-current", "page");
    nav.appendChild(a);
  });
  document.body.appendChild(nav);

  var overlay = null, input = null, listEl = null, shown = [], selected = 0, invoker = null;
  function renderList() {
    var q = input.value.trim().toLowerCase();
    shown = entries.filter(function (e) { return !q || e.label.indexOf(q) !== -1; });
    if (selected >= shown.length) selected = Math.max(0, shown.length - 1);
    listEl.innerHTML = "";
    shown.forEach(function (entry, i) {
      var a = document.createElement("a");
      a.href = entry.href;
      a.textContent = entry.label;
      if (entry.id === current) a.setAttribute("aria-current", "page");
      if (i === selected) a.className = "selected";
      a.addEventListener("mouseenter", function () { selected = i; renderList(); });
      listEl.appendChild(a);
    });
  }
  function open() {
    if (overlay) return;
    invoker = document.activeElement;
    overlay = document.createElement("div");
    overlay.className = "app-nav-overlay";
    var bar = document.createElement("div");
    bar.className = "app-nav-bar";
    bar.setAttribute("role", "dialog");
    bar.setAttribute("aria-modal", "true");
    bar.setAttribute("aria-label", "Go to app");
    input = document.createElement("input");
    input.type = "text";
    input.placeholder = "Go to app";
    input.setAttribute("aria-label", "Go to app");
    listEl = document.createElement("div");
    bar.appendChild(input);
    bar.appendChild(listEl);
    overlay.appendChild(bar);
    overlay.addEventListener("click", function (e) { if (e.target === overlay) close(); });
    input.addEventListener("input", function () { selected = 0; renderList(); });
    input.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        if (!shown.length) return;
        selected = (selected + (e.key === "ArrowDown" ? 1 : -1) + shown.length) % shown.length;
        renderList();
      } else if (e.key === "Enter" && shown[selected]) {
        e.preventDefault();
        if (e.ctrlKey) window.open(shown[selected].href, "_blank");
        else location.assign(shown[selected].href);
      } else if (e.key === "Escape") {
        e.preventDefault();
        close();
      }
    });
    document.body.appendChild(overlay);
    selected = Math.max(0, entries.findIndex(function (e) { return e.id === current; }));
    renderList();
    input.focus();
    input.select();
  }
  function close() {
    if (!overlay) return;
    overlay.remove();
    overlay = null;
    if (invoker && invoker.focus) invoker.focus();
  }
  document.addEventListener("keydown", function (e) {
    if (!e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key.toLowerCase() !== "o") return;
    if (e.shiftKey || ctrlOFallback) {
      e.preventDefault();
      if (overlay) close(); else open();
    }
  });
})();
