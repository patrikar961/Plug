/* Brume — JS vanilla. Aucune dependance.
   NB : site statique -> toutes les donnees viennent de api/products.json.
   Le panier est stocke en localStorage. Pour ecrire une commande il
   faudrait une API : voir la version dynamique du projet. */
(function () {
  "use strict";
  var KEY = "brume.cart.v1";
  var CATALOG = [];

  function eur(n) { return n.toFixed(2).replace(".", ",") + " \u20ac"; }
  function read() { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; } }
  function write(c) { localStorage.setItem(KEY, JSON.stringify(c)); paintCount(); }

  function paintCount() {
    var n = read().reduce(function (a, l) { return a + l.qty; }, 0);
    document.querySelectorAll("[data-cart-count]").forEach(function (el) { el.textContent = n; });
  }

  function toast(msg) {
    var t = document.createElement("div");
    t.className = "toast"; t.textContent = msg;
    document.body.appendChild(t);
    requestAnimationFrame(function () { t.classList.add("show"); });
    setTimeout(function () { t.remove(); }, 2200);
  }

  function add(slug, qty, price) {
    var p = CATALOG.find(function (x) { return x.slug === slug; });
    if (!p) return;
    var c = read();
    var line = c.find(function (l) { return l.slug === slug; });
    var unit = price || p.price;
    if (line) { line.qty += (qty || 1); } else {
      c.push({ slug: slug, title: p.title, qty: qty || 1, price: unit, weight: p.weight });
    }
    write(c);
    toast(p.title + " ajout\u00e9 au panier");
  }

  function cartPage() {
    var host = document.querySelector("[data-cart-page]");
    if (!host) return;
    var c = read();
    if (!c.length) { host.innerHTML = '<p class="empty">Votre panier est vide.</p>'; return; }
    host.innerHTML = c.map(function (l, i) {
      return '<div class="cart-line">' +
        '<span>' + l.title + ' <span class="muted small">' + l.weight + '</span></span>' +
        '<span class="muted">' + eur(l.price) + '</span>' +
        '<input class="input" type="number" min="1" value="' + l.qty + '" data-qty="' + i + '">' +
        '<button class="btn btn-ghost" data-del="' + i + '">Retirer</button></div>';
    }).join("");
    var total = c.reduce(function (a, l) { return a + l.price * l.qty; }, 0);
    var foot = document.querySelector("[data-cart-foot]");
    var tot = document.querySelector("[data-cart-total]");
    if (foot) foot.hidden = false;
    if (tot) tot.textContent = eur(total);
    host.querySelectorAll("[data-qty]").forEach(function (inp) {
      inp.addEventListener("change", function () {
        var c2 = read(); c2[+inp.dataset.qty].qty = Math.max(1, +inp.value || 1); write(c2); cartPage();
      });
    });
    host.querySelectorAll("[data-del]").forEach(function (b) {
      b.addEventListener("click", function () {
        var c3 = read(); c3.splice(+b.dataset.del, 1); write(c3); cartPage();
      });
    });
  }

  function catalog() {
    var host = document.querySelector("[data-catalog]");
    var search = document.querySelector("[data-search]");
    var cat = document.querySelector("[data-filter-cat]");
    var sort = document.querySelector("[data-sort]");
    if (!host || !CATALOG.length) return;
    var cards = Array.prototype.slice.call(host.children);
    var bySlug = {};
    cards.forEach(function (el) {
      var a = el.querySelector("[data-add]");
      if (a) bySlug[a.dataset.add] = el;
    });
    function apply() {
      var q = (search && search.value || "").toLowerCase().trim();
      var k = cat && cat.value || "";
      var s = sort && sort.value || "default";
      var visible = CATALOG.filter(function (p) {
        var okQ = !q || p.title.toLowerCase().indexOf(q) > -1 || p.tagline.toLowerCase().indexOf(q) > -1;
        var okK = !k || p.category === k;
        return okQ && okK;
      });
      if (s === "price-asc") visible.sort(function (a, b) { return a.price - b.price; });
      if (s === "price-desc") visible.sort(function (a, b) { return b.price - a.price; });
      if (s === "rating") visible.sort(function (a, b) { return b.rating - a.rating; });
      cards.forEach(function (el) { el.style.display = "none"; });
      visible.forEach(function (p) { if (bySlug[p.slug]) bySlug[p.slug].style.display = ""; });
      visible.forEach(function (p) { host.appendChild(bySlug[p.slug]); });
      var cnt = document.querySelector("[data-count]");
      if (cnt) cnt.textContent = visible.length + " référence" + (visible.length > 1 ? "s" : "");
    }
    [search, cat, sort].forEach(function (el) { if (el) el.addEventListener("input", apply); });
  }

  function chat() {
    var form = document.querySelector("[data-chat-form]");
    if (!form) return;
    var log = document.querySelector("[data-chat-log]");
    var input = document.querySelector("[data-chat-input]");
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var v = (input.value || "").trim(); if (!v) return;
      log.insertAdjacentHTML("beforeend", '<div class="msg me"><span></span></div>');
      log.lastElementChild.firstElementChild.textContent = v;
      input.value = "";
      log.scrollTop = log.scrollHeight;
      setTimeout(function () {
        log.insertAdjacentHTML("beforeend",
          '<div class="msg bot"><span>Merci ! Un membre de l\'\u00e9quipe vous r\u00e9pond d\'ici quelques minutes (d\u00e9monstration : aucun message n\'est envoy\u00e9).</span></div>');
        log.scrollTop = log.scrollHeight;
      }, 700);
    });
  }

  function misc() {
    document.querySelectorAll("[data-review-form],[data-profile-form]").forEach(function (f) {
      f.addEventListener("submit", function (e) {
        e.preventDefault();
        var m = f.querySelector("[data-review-msg],[data-profile-msg]");
        if (m) m.hidden = false;
      });
    });
    var cancel = document.querySelector("[data-cancel-sub]");
    if (cancel) cancel.addEventListener("click", function () { toast("Abonnement suspendu (d\u00e9monstration)"); });
    var checkout = document.querySelector("[data-checkout]");
    if (checkout) checkout.addEventListener("click", function () {
      toast("D\u00e9monstration statique : aucun paiement, aucune donn\u00e9e envoy\u00e9e");
    });
  }

  function variants() {
    document.querySelectorAll("[data-variant]").forEach(function (sel) {
      sel.addEventListener("change", function () {
        var price = parseFloat(sel.value);
        var out = document.querySelector('[data-price-for="' + sel.dataset.variant + '"]');
        if (out) out.textContent = eur(price);
      });
    });
  }

  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-add]");
    if (!b) return;
    var sel = document.querySelector('[data-variant="' + b.dataset.add + '"]');
    var price = sel ? parseFloat(sel.value) : null;
    add(b.dataset.add, 1, price && !isNaN(price) ? price : null);
  });

  fetch("api/products.json")
    .then(function (r) { return r.json(); })
    .then(function (d) { CATALOG = d.products || []; })
    .catch(function () { CATALOG = []; })
    .then(function () { paintCount(); cartPage(); catalog(); });

  paintCount(); cartPage(); chat(); misc(); variants();
})();
