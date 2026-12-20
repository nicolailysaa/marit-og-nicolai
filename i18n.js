// Enkel flerspråklig støtte (norsk / engelsk / fransk).
// Norsk er standardteksten i HTML-filene; engelsk og fransk ligger i ordbøkene.
// - data-i18n="nøkkel"                      -> erstatter innholdet i elementet
// - data-i18n-attr="alt:nøkkel,title:nøkkel" -> erstatter attributter
// - I18N.t("nøkkel", { variabel: verdi })    -> til bruk i JavaScript
(function () {
  "use strict";

  var LANGS = ["no", "en", "fr"];
  var LABELS = { no: "Norsk", en: "English", fr: "Français" };
  var STORAGE_KEY = "bryllup_sprak";
  var dict = { no: {}, en: {}, fr: {} };
  var originals = new WeakMap();

  function detect() {
    var saved = null;
    try {
      saved = localStorage.getItem(STORAGE_KEY);
    } catch (e) {}
    if (LANGS.indexOf(saved) !== -1) return saved;
    var nav = String(navigator.language || "").slice(0, 2).toLowerCase();
    if (nav === "fr" || nav === "en") return nav;
    return "no";
  }

  var lang = detect();

  function add(l, entries) {
    for (var k in entries) dict[l][k] = entries[k];
  }

  function t(key, vars) {
    var s = dict[lang][key];
    if (s === undefined) s = dict.no[key];
    if (s === undefined) s = dict.en[key];
    if (s === undefined) return key;
    if (vars) {
      s = s.replace(/\{(\w+)\}/g, function (m, name) {
        return vars[name] === undefined ? m : vars[name];
      });
    }
    return s;
  }

  function getOriginal(el, name) {
    var store = originals.get(el);
    if (!store) {
      store = {};
      originals.set(el, store);
    }
    if (!(name in store)) {
      if (name !== "#html") store[name] = el.getAttribute(name);
      else store[name] = el.tagName === "TITLE" ? el.textContent : el.innerHTML;
    }
    return store[name];
  }

  function translateElement(el) {
    var key = el.getAttribute("data-i18n");
    if (key) {
      var original = getOriginal(el, "#html");
      var text = lang === "no" ? original : dict[lang][key];
      if (text === undefined) text = original;
      if (el.tagName === "TITLE") el.textContent = text;
      else el.innerHTML = text;
    }
    var attrs = el.getAttribute("data-i18n-attr");
    if (attrs) {
      attrs.split(",").forEach(function (pair) {
        var parts = pair.split(":");
        var name = parts[0].trim();
        var k = parts[1].trim();
        var orig = getOriginal(el, name);
        var val = lang === "no" ? orig : dict[lang][k];
        if (val === undefined) val = orig;
        el.setAttribute(name, val);
      });
    }
  }

  function apply(root) {
    root = root || document;
    document.documentElement.lang = lang;
    var nodes = root.querySelectorAll("[data-i18n], [data-i18n-attr]");
    for (var i = 0; i < nodes.length; i++) translateElement(nodes[i]);
    var sel = document.getElementById("lang-select");
    if (sel) sel.value = lang;
  }

  function setLang(l) {
    if (LANGS.indexOf(l) === -1 || l === lang) return;
    lang = l;
    try {
      localStorage.setItem(STORAGE_KEY, l);
    } catch (e) {}
    if (document.body && document.body.hasAttribute("data-i18n-reload")) {
      location.reload();
      return;
    }
    apply();
    document.dispatchEvent(new CustomEvent("langchange", { detail: l }));
  }

  function buildSwitcher() {
    if (document.getElementById("lang-select")) return;
    var wrap = document.createElement("div");
    wrap.className = "lang-switch";
    var sel = document.createElement("select");
    sel.id = "lang-select";
    sel.setAttribute("aria-label", "Language / Språk / Langue");
    LANGS.forEach(function (l) {
      var o = document.createElement("option");
      o.value = l;
      o.textContent = LABELS[l];
      sel.appendChild(o);
    });
    sel.value = lang;
    sel.addEventListener("change", function () {
      setLang(sel.value);
    });
    wrap.appendChild(sel);
    document.body.appendChild(wrap);
  }

  function init() {
    buildSwitcher();
    apply();
  }

  window.I18N = {
    add: add,
    t: t,
    apply: apply,
    setLang: setLang,
    get lang() {
      return lang;
    },
  };

  // Felles tekster for alle sider
  add("en", {
    "nav.home": "Home",
    "nav.info": "Practical information",
    "nav.rsvp": "RSVP",
    "nav.toast": "Toastmasters and best men & maids",
    "nav.games": "Games",
    "back.home": "&larr; Back to the front page",
    "back.games": "&larr; Back to the games",
    "footer.credit": "Made with love by Sander &amp; Nico",
    "date.wedding": "June 5, 2027",
    "date.heroLine": "Marit <em>&amp;</em> Nicolai &middot; June 5, 2027",
  });
  add("fr", {
    "nav.home": "Accueil",
    "nav.info": "Informations pratiques",
    "nav.rsvp": "Réponse (RSVP)",
    "nav.toast": "Maîtres de cérémonie et témoins",
    "nav.games": "Jeux",
    "back.home": "&larr; Retour à l'accueil",
    "back.games": "&larr; Retour aux jeux",
    "footer.credit": "Fait avec amour par Sander &amp; Nico",
    "date.wedding": "5 juin 2027",
    "date.heroLine": "Marit <em>&amp;</em> Nicolai &middot; 5 juin 2027",
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
