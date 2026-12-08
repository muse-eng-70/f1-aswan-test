/* ===== منطق متجر فورمولا وان أسوان (v2) — مشترك بين كل الصفحات ===== */
(function () {
  "use strict";
  var S = window.SHOP || {};
  var WA = S.phoneIntl || "201031779966";
  var GREET = "أهلاً فورمولا وان أسوان";

  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;")
      .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function waLink(text) { return "https://wa.me/" + WA + "?text=" + encodeURIComponent(text); }
  function byId(id) {
    for (var i = 0; i < window.PRODUCTS.length; i++) if (window.PRODUCTS[i].id === id) return window.PRODUCTS[i];
    return null;
  }

  /* ---------- السلة (localStorage) ---------- */
  var CART_KEY = "f1cart";
  function getCart() {
    try {
      var c = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
      if (!Array.isArray(c)) return [];
      return c.filter(function (it) { return it && byId(it.id) && it.qty > 0; });
    } catch (e) { return []; }
  }
  function saveCart(c) { try { localStorage.setItem(CART_KEY, JSON.stringify(c)); } catch (e) {} }
  function cartCount() { return getCart().reduce(function (n, it) { return n + it.qty; }, 0); }
  function inCart(id) { return getCart().some(function (it) { return it.id === id; }); }
  function addToCart(id) {
    var c = getCart(), found = false;
    c.forEach(function (it) { if (it.id === id) { it.qty += 1; found = true; } });
    if (!found) c.push({ id: id, qty: 1 });
    saveCart(c); syncCartUI();
  }
  function toggleCart(id) {
    var c = getCart(), was = inCart(id);
    if (was) c = c.filter(function (it) { return it.id !== id; });
    else c.push({ id: id, qty: 1 });
    saveCart(c); syncCartUI();
    return !was;
  }
  function setQty(id, qty) {
    var c = getCart();
    if (qty <= 0) c = c.filter(function (it) { return it.id !== id; });
    else c.forEach(function (it) { if (it.id === id) it.qty = qty; });
    saveCart(c); syncCartUI();
  }
  function clearCart() { saveCart([]); syncCartUI(); }

  function syncCartUI() {
    var n = cartCount();
    document.querySelectorAll(".cart-count").forEach(function (el) {
      el.textContent = n; el.classList.toggle("show", n > 0);
      el.classList.remove("pop"); void el.offsetWidth; if (n > 0) el.classList.add("pop");
    });
    document.querySelectorAll("[data-add]").forEach(function (b) {
      var on = inCart(b.getAttribute("data-add"));
      b.textContent = on ? "✅ في الطلب" : "➕ أضف للطلب";
      b.classList.toggle("in", on);
    });
  }

  /* ---------- توست ---------- */
  var toastTimer = null;
  function toast(msg) {
    var t = document.querySelector(".toast");
    if (!t) return;
    t.textContent = msg; t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove("show"); }, 2200);
  }

  /* ---------- مؤشر مفتوح / مغلق ---------- */
  function isOpen() {
    var h = new Date().getHours();
    var f = (S.openFrom != null ? S.openFrom : 10), t = (S.openTo != null ? S.openTo : 22);
    return h >= f && h < t;
  }
  function refreshOpen() {
    var on = isOpen();
    document.querySelectorAll(".open-ind").forEach(function (el) {
      el.classList.toggle("on", on); el.classList.toggle("off", !on);
      var tx = el.querySelector(".open-txt");
      if (tx) tx.textContent = on ? "مفتوح دلوقتي" : "مغلق دلوقتي";
    });
  }

  /* ---------- هيدر + فوتر + تنقل سفلي ---------- */
  function mapsUrl() {
    return "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(S.mapsQuery || S.address || "");
  }
  function initCommon(active) {
    var top = document.createElement("div");
    top.innerHTML =
      '<div class="topbar">' +
        '<a href="index.html"><img class="tb-logo" src="logo-neon.png" alt="' + esc(S.nameEn || "") + '"></a>' +
        '<div><div class="tb-name">' + esc(S.nameAr || "") + '</div>' +
        '<div class="tb-hours">🕙 ' + esc(S.hoursText || "") + '</div></div>' +
        '<div class="open-ind"><span class="open-dot"></span><span class="open-txt"></span></div>' +
      '</div>';
    document.body.insertBefore(top.firstChild, document.body.firstChild);

    var foot = document.getElementById("footSlot");
    if (foot) {
      foot.innerHTML =
        '<div class="info"><h3>📍 زورنا في المحل</h3>' +
        '<p>' + esc(S.address || "") + '<br>📞 ' + esc(S.phone || "") + ' — 🕙 ' + esc(S.hoursText || "") + '</p>' +
        '<div class="social">' +
          '<a href="' + esc(S.facebook || "#") + '" target="_blank" rel="noopener">📘 فيسبوك</a>' +
          '<a href="' + esc(S.tiktok || "#") + '" target="_blank" rel="noopener">🎵 تيك توك</a>' +
          '<a href="' + mapsUrl() + '" target="_blank" rel="noopener">🗺️ الاتجاهات</a>' +
        '</div></div>' +
        '<button class="install-btn" id="installBtn">📲 ثبّت متجر فورمولا وان على موبايلك</button>' +
        '<footer class="site">فورمولا وان أسوان 🏎️ — كل اللي عربيتك محتاجاه في مكان واحد<br>' +
        '<a href="kiosk.html">وضع المحل (للعرض داخل المحل)</a> · <a href="qr-sheet.html">ورقة أكواد QR للمنتجات</a></footer>';
    }

    var nav = document.createElement("nav");
    nav.className = "bottomnav";
    nav.innerHTML =
      '<a href="index.html" class="' + (active === "home" ? "on" : "") + '">🏠 الرئيسية</a>' +
      '<a href="cats.html" class="' + (active === "cats" ? "on" : "") + '">🗂️ الأقسام</a>' +
      '<a href="cart.html" class="' + (active === "cart" ? "on" : "") + '">🛒 طلباتي<span class="cart-count">0</span></a>';
    document.body.appendChild(nav);

    var tst = document.createElement("div");
    tst.className = "toast"; document.body.appendChild(tst);

    if (S.announce) {
      var an = document.getElementById("announce");
      if (an) { an.textContent = S.announce; an.style.display = "block"; }
    }
    if (S.hero) document.documentElement.style.setProperty("--hero", "url('" + S.hero + "')");

    refreshOpen(); setInterval(refreshOpen, 60000);
    syncCartUI();
    initInstall();
    setupReveal();
  }

  /* ظهور انسيابي للكروت وهي داخلة الشاشة (حركة حية) */
  function setupReveal() {
    var sel = ".card,.cat-card,.bundle,.gframe";
    if (!("IntersectionObserver" in window)) {
      document.querySelectorAll(sel).forEach(function (e) { e.classList.add("vis"); });
      return;
    }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("vis"); io.unobserve(en.target); } });
    }, { threshold: 0.06 });
    function watch() {
      document.querySelectorAll(sel).forEach(function (e) { if (!e.classList.contains("vis")) io.observe(e); });
    }
    watch();
    var deb = null;
    new MutationObserver(function () { clearTimeout(deb); deb = setTimeout(watch, 120); })
      .observe(document.body, { childList: true, subtree: true });
  }

  /* تثبيت التطبيق */
  var deferredPrompt = null;
  window.addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); deferredPrompt = e; });
  function initInstall() {
    document.addEventListener("click", function (e) {
      if (!e.target.closest || !e.target.closest("#installBtn")) return;
      if (deferredPrompt) {
        deferredPrompt.prompt();
        deferredPrompt.userChoice.then(function () { deferredPrompt = null; });
      } else {
        alert("لتثبيت التطبيق: افتح قائمة المتصفح (⋮) واختار «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية»");
      }
    });
  }

  /* ---------- كارت منتج ---------- */
  function badgesHTML(p) {
    var h = "";
    if (p.isNew) h += '<span class="badge new">وصل جديد</span>';
    if (p.pop > 0) h += '<span class="badge pop">الأكثر طلبًا</span>';
    if (p.stock === 0) h += '<span class="badge out">خالص دلوقتي</span>';
    else if (p.stock != null && p.stock >= 1 && p.stock <= 2) h += '<span class="badge low">فاضل ' + p.stock + ' بس</span>';
    return h;
  }
  function notifyLink(p) {
    return waLink(GREET + "، نبّهني لما يوصل منتج: " + p.title + " — أنا مهتم بيه");
  }
  function orderLink(p) { return waLink(GREET + "، عايز أسأل عن: " + p.title); }

  function cardHTML(p) {
    var btns;
    if (p.stock === 0) {
      btns = '<a class="notify-b" target="_blank" rel="noopener" href="' + notifyLink(p) + '">🔔 نبّهني لما يوصل</a>' +
             '<a class="view-b" href="product.html?id=' + p.id + '">👁️ عرض المنتج</a>';
    } else {
      btns = '<button type="button" data-add="' + p.id + '">➕ أضف للطلب</button>' +
             '<a class="ord" target="_blank" rel="noopener" href="' + orderLink(p) + '">اطلب واتساب</a>' +
             '<a class="view-b" href="product.html?id=' + p.id + '">👁️ عرض</a>';
    }
    return '<article class="card">' +
      '<div class="imgwrap">' +
        '<img src="' + esc(p.img) + '" alt="' + esc(p.title) + '" loading="lazy"' +
          (p.img2 ? ' data-swap data-alt-src="' + esc(p.img2) + '"' : '') + '>' +
        '<div class="badges">' + badgesHTML(p) + '</div>' +
        (p.img2 ? '<span class="swap-hint">دوس لصورة المنتج من جوه</span>' : '') +
      '</div>' +
      '<div class="pad"><h3>' + esc(p.title) + '</h3><p>' + esc(p.short) + '</p>' +
      '<div class="price">السعر: اسأل واتساب</div>' +
      '<div class="pbtns">' + btns + '</div>' +
      (p.video ? '<a class="vid" target="_blank" rel="noopener" href="' + esc(p.video) + '">🎵 شاهد الفيديو على التيك توك</a>' : '') +
      '</div></article>';
  }
  function renderGrid(el, list) {
    el.innerHTML = list.map(cardHTML).join("");
    syncCartUI();
  }

  /* أحداث عامة: أضف للطلب + تبديل الصور */
  document.addEventListener("click", function (e) {
    if (!e.target.closest) return;
    var add = e.target.closest("[data-add]");
    if (add) {
      var p = byId(add.getAttribute("data-add"));
      var now = toggleCart(add.getAttribute("data-add"));
      toast(now ? ("✅ اتضاف لطلبك: " + (p ? p.title : "")) : "اتشال من الطلب");
      return;
    }
    var sw = e.target.closest("[data-swap]");
    if (sw) {
      var cur = sw.getAttribute("src"), alt = sw.getAttribute("data-alt-src");
      if (alt) { sw.setAttribute("src", alt); sw.setAttribute("data-alt-src", cur); }
    }
  });

  /* ---------- فورم اطلب قطعة مش موجودة ---------- */
  function requestFormHTML() {
    return '<form class="req-form"><h3>🔎 اطلب قطعة مش موجودة</h3>' +
      '<input type="text" name="part" placeholder="اسم القطعة اللي بتدور عليها" required>' +
      '<input type="text" name="car" placeholder="موديل العربية وسنة الصنع" required>' +
      '<input type="text" name="cname" placeholder="اسمك (اختياري)">' +
      '<button type="submit">🟢 ابعت الطلب واتساب</button></form>';
  }
  document.addEventListener("submit", function (e) {
    var f = e.target;
    if (!f.classList || !f.classList.contains("req-form")) return;
    e.preventDefault();
    var part = f.part.value.trim(), car = f.car.value.trim(), nm = f.cname.value.trim();
    if (!part || !car) { alert("اكتب اسم القطعة وموديل العربية الأول"); return; }
    var msg = GREET + "، بدوّر على قطعة مش موجودة في المتجر:\n• القطعة: " + part + "\n• العربية: " + car +
              (nm ? "\n• الاسم: " + nm : "") + "\nلو متوفرة عندكم أو تقدر توفرهالي يا ريت تبلغني.";
    window.open(waLink(msg), "_blank");
  });

  /* ================= الصفحات ================= */

  function catImage(cat) {
    var first = window.PRODUCTS.filter(function (p) { return p.cat === cat; })[0];
    return first ? first.img : "hero.jpg";
  }
  function catCardHTML(cat) {
    var n = window.PRODUCTS.filter(function (p) { return p.cat === cat; }).length;
    return '<a class="cat-card" href="cat.html?c=' + cat + '">' +
      '<img src="' + esc(catImage(cat)) + '" alt="' + esc(window.CATS[cat]) + '" loading="lazy">' +
      '<div class="cpad"><h3>' + esc(window.CATS[cat]) + '</h3><p>' + n + ' منتج — دوس وشوفهم كلهم</p></div></a>';
  }

  function initHome() {
    /* الشريط المتحرك */
    var tt = document.getElementById("tickerTrack");
    if (tt) {
      var tItems = ["🔥 منتجات جديدة وصلت المحل", "💬 <b>الأسعار على واتساب</b>", "💡 إضاءة LED وعدسات", "🎵 صوتيات وصب ووفر", "📺 شاشات وكاميرات", "✨ إكسسوارات وكماليات", "📍 أسوان – الإشارة – أمام هايبر خير زمان", "📞 <b>01031779966</b>"];
      var tSeq = tItems.map(function (t) { return "<span>" + t + "</span>"; }).join("");
      tt.innerHTML = tSeq + tSeq;
    }
    /* الستوريز */
    var stories = [
      { img: "prod-tjz204.jpg", label: "وصل جديد", cap: "وصل جديد — أحدث منتجات نزلت المحل", href: "cat.html?new=1", cta: "شوف الجديد" },
      { img: "led.jpg", label: "إضاءة LED", cap: "قسم إضاءة LED — لمبات وعدسات لكل العربيات", href: "cat.html?c=led", cta: "شوف الإضاءة" },
      { img: "shelves.jpg", label: "من جوه المحل", cap: "من جوه المحل — تعالى زورنا في الإشارة", href: "cats.html", cta: "شوف الأقسام" },
      { img: "prod-kb2.jpg", label: "الأكثر طلبًا", cap: "الأكثر طلبًا هذا الشهر عند عملائنا", href: "#popular", cta: "شوفهم تحت" }
    ];
    var sWrap = document.getElementById("stories");
    if (sWrap) {
      sWrap.innerHTML = stories.map(function (st, i) {
        return '<button type="button" class="story" data-story="' + i + '"><span class="ring"><img src="' + st.img + '" alt=""></span><span>' + st.label + '</span></button>';
      }).join("");
      var viewer = document.getElementById("storyViewer"), vImg = document.getElementById("svImg"),
          vCap = document.getElementById("svCap"), vCta = document.getElementById("svCta");
      sWrap.addEventListener("click", function (e) {
        var b = e.target.closest("[data-story]");
        if (!b) return;
        var st = stories[+b.getAttribute("data-story")];
        vImg.src = st.img; vCap.textContent = st.cap; vCta.textContent = st.cta; vCta.href = st.href;
        viewer.classList.add("open"); document.body.style.overflow = "hidden";
      });
      var closeSv = function () { viewer.classList.remove("open"); document.body.style.overflow = ""; };
      document.getElementById("svClose").addEventListener("click", closeSv);
      vCta.addEventListener("click", closeSv);
    }

    /* بحث الرئيسية */
    var sf = document.getElementById("homeSearch");
    if (sf) sf.addEventListener("submit", function (e) {
      e.preventDefault();
      var q = document.getElementById("homeQ").value.trim();
      location.href = "cat.html?all" + (q ? "&q=" + encodeURIComponent(q) : "");
    });

    /* اختصارات الأقسام */
    var hc = document.getElementById("homeCats");
    if (hc) hc.innerHTML = Object.keys(window.CATS).map(catCardHTML).join("");

    /* الأكثر طلبًا هذا الشهر */
    var pop = window.PRODUCTS.filter(function (p) { return p.pop > 0; })
      .sort(function (a, b) { return b.pop - a.pop; });
    var strip = document.getElementById("popStrip");
    if (strip) renderGrid(strip, pop);

    /* الباكدجات */
    var bWrap = document.getElementById("bundles");
    if (bWrap) {
      bWrap.innerHTML = window.BUNDLES.map(function (b) {
        var items = b.items.map(byId).filter(Boolean);
        return '<div class="bundle"><h3>🎁 ' + esc(b.title) + '</h3><div class="note">' + esc(b.note) + '</div>' +
          '<div class="items">' + items.map(function (p) {
            return '<span class="bitem"><img src="' + esc(p.img) + '" alt="">' + esc(p.title) + '</span>';
          }).join("") + '</div>' +
          '<div class="price">السعر: اسأل واتساب</div>' +
          '<div class="pbtns">' +
            '<button type="button" data-bundle="' + b.id + '">➕ أضف الباكدج للطلب</button>' +
            '<a class="ord" target="_blank" rel="noopener" href="' + waLink(GREET + "، عايز أسأل عن " + b.title + " (" + items.map(function (p) { return p.title; }).join(" + ") + ")") + '">اطلب واتساب</a>' +
          '</div></div>';
      }).join("");
      bWrap.addEventListener("click", function (e) {
        var btn = e.target.closest("[data-bundle]");
        if (!btn) return;
        var b = window.BUNDLES.filter(function (x) { return x.id === btn.getAttribute("data-bundle"); })[0];
        if (!b) return;
        b.items.forEach(function (id) { if (!inCart(id)) addToCart(id); else syncCartUI(); });
        toast("✅ الباكدج اتضاف لطلبك");
      });
    }

    /* قبل / بعد */
    var range = document.getElementById("baRange");
    if (range) {
      var after = document.getElementById("baAfter"), line = document.getElementById("baLine");
      var upd = function () {
        var v = +range.value;
        after.style.clipPath = "inset(0 0 0 " + (100 - v) + "%)";
        line.style.left = v + "%";
      };
      range.addEventListener("input", upd); upd();
      /* حركة تلقائية لسلايدر قبل/بعد لحد ما الزبون يلمسه */
      var baAuto = true, baT0 = Date.now();
      range.addEventListener("pointerdown", function () { baAuto = false; });
      range.addEventListener("input", function () { baAuto = false; });
      (function baAnim() {
        if (!baAuto) return;
        var t = (Date.now() - baT0) / 1000;
        range.value = Math.round(50 + 38 * Math.sin(t * 0.9));
        upd();
        setTimeout(function () { requestAnimationFrame(baAnim); }, 50);
      })();
    }

    /* فورم الطلب الخاص */
    document.querySelectorAll(".req-slot").forEach(function (el) { el.innerHTML = requestFormHTML(); });
  }

  function initCats() {
    var g = document.getElementById("catGrid");
    if (g) g.innerHTML = Object.keys(window.CATS).map(catCardHTML).join("");
    document.querySelectorAll(".req-slot").forEach(function (el) { el.innerHTML = requestFormHTML(); });
  }

  function initCat() {
    var params = new URLSearchParams(location.search);
    var c = params.get("c"), isNew = params.has("new"), q0 = params.get("q") || "";
    var title = document.getElementById("catTitle"), sub = document.getElementById("catSub");
    var list;
    if (isNew) {
      list = window.PRODUCTS.filter(function (p) { return p.isNew; });
      title.textContent = "وصل جديد 🆕"; sub.textContent = "أحدث منتجات نزلت المحل";
    } else if (c && window.CATS[c]) {
      list = window.PRODUCTS.filter(function (p) { return p.cat === c; });
      title.textContent = window.CATS[c]; sub.textContent = list.length + " منتج في القسم ده";
    } else {
      list = window.PRODUCTS.slice();
      title.textContent = "كل المنتجات"; sub.textContent = "كل اللي موجود في المحل — " + list.length + " منتج";
    }
    /* شيبس تنقل بين الأقسام */
    var chips = document.getElementById("catChips");
    if (chips) {
      var h = '<a class="chip' + (!c && !isNew ? " on" : "") + '" href="cat.html?all">الكل</a>' +
              '<a class="chip' + (isNew ? " on" : "") + '" href="cat.html?new=1">وصل جديد</a>';
      Object.keys(window.CATS).forEach(function (k) {
        h += '<a class="chip' + (c === k ? " on" : "") + '" href="cat.html?c=' + k + '">' + esc(window.CATS[k]) + '</a>';
      });
      chips.innerHTML = h;
    }
    var grid = document.getElementById("catGrid"), empty = document.getElementById("catEmpty");
    var search = document.getElementById("catSearch");
    function apply() {
      var q = (search ? search.value.trim() : "") || q0;
      var shown = list.filter(function (p) {
        if (!q) return true;
        return (p.title + " " + p.short + " " + p.desc).indexOf(q) >= 0;
      });
      renderGrid(grid, shown);
      empty.style.display = shown.length ? "none" : "block";
    }
    if (search) { search.value = q0; search.addEventListener("input", function () { q0 = ""; apply(); }); }
    apply();
  }

  function initProduct() {
    var id = new URLSearchParams(location.search).get("id");
    var p = id ? byId(id) : null;
    var wrap = document.getElementById("pdWrap");
    if (!p) {
      wrap.innerHTML = '<div class="cart-empty">المنتج ده مش موجود — <a href="cats.html" style="color:#7df3ff;font-weight:800">ارجع للأقسام</a></div>';
      return;
    }
    document.title = p.title + " | فورمولا وان أسوان";
    var photos = [{ s: p.img, c: "العلبة" }];
    if (p.img2) photos.push({ s: p.img2, c: "المنتج من جوه" });
    var thumbs = photos.length > 1 ?
      '<div class="thumbs">' + photos.map(function (ph, i) {
        return '<div class="th"><img src="' + esc(ph.s) + '" data-photo="' + i + '" class="' + (i === 0 ? "on" : "") + '" alt=""><div class="cap">' + ph.c + '</div></div>';
      }).join("") + '</div>' : "";

    var actions;
    if (p.stock === 0) {
      actions = '<a class="notify-b" target="_blank" rel="noopener" href="' + notifyLink(p) + '">🔔 نبّهني لما يوصل</a>';
    } else {
      actions = '<button type="button" data-add="' + p.id + '">➕ أضف للطلب</button>' +
                '<a class="ord" target="_blank" rel="noopener" href="' + orderLink(p) + '">🟢 اطلب واتساب</a>';
      if (p.stock != null && p.stock >= 1 && p.stock <= 2) {
        actions += '<a class="reserve-b" target="_blank" rel="noopener" href="' +
          waLink(GREET + "، عايز أحجز: " + p.title + " قبل ما يخلص") + '">⏳ فاضل ' + p.stock + ' بس — احجزها</a>';
      }
    }
    if (p.video) actions += '<a class="share-b" target="_blank" rel="noopener" href="' + esc(p.video) + '">🎵 فيديو التيك توك</a>';
    actions += '<a class="share-b" target="_blank" rel="noopener" href="https://wa.me/?text=' +
      encodeURIComponent(p.title + " — من متجر فورمولا وان أسوان\n" + location.href) + '">↗️ شارك المنتج</a>';

    wrap.innerHTML =
      '<img class="big-img" id="pdImg" src="' + esc(p.img) + '" alt="' + esc(p.title) + '">' + thumbs +
      '<h1>' + esc(p.title) + '</h1>' +
      '<div class="badges">' + badgesHTML(p) + '</div>' +
      '<p class="desc">' + esc(p.desc) + '</p>' +
      '<div class="price">السعر: اسأل واتساب</div>' +
      '<div class="big-btns">' + actions + '</div>';

    var big = document.getElementById("pdImg");
    wrap.querySelectorAll("[data-photo]").forEach(function (t) {
      t.addEventListener("click", function () {
        big.src = photos[+t.getAttribute("data-photo")].s;
        wrap.querySelectorAll("[data-photo]").forEach(function (x) { x.classList.remove("on"); });
        t.classList.add("on");
      });
    });
    syncCartUI();

    var sim = window.PRODUCTS.filter(function (x) { return x.cat === p.cat && x.id !== p.id; }).slice(0, 4);
    var sg = document.getElementById("similarGrid");
    if (sg && sim.length) renderGrid(sg, sim);
    else if (sg) sg.innerHTML = '<p style="color:var(--mut);text-align:center;padding:10px">مفيش منتجات تانية في القسم ده دلوقتي</p>';
  }

  function initCart() {
    var listEl = document.getElementById("cartItems");
    function render() {
      var c = getCart();
      if (!c.length) {
        listEl.innerHTML = '<div class="cart-empty">🛒 طلبك فاضي دلوقتي<br>شوف <a href="cats.html" style="color:#7df3ff;font-weight:800">الأقسام</a> واختار اللي يعجبك</div>';
        return;
      }
      listEl.innerHTML = c.map(function (it) {
        var p = byId(it.id);
        return '<div class="cart-item"><img src="' + esc(p.img) + '" alt="">' +
          '<div class="ci-body"><h4>' + esc(p.title) + '</h4>' +
          '<div class="qty"><button type="button" data-dec="' + p.id + '">−</button><b>' + it.qty + '</b>' +
          '<button type="button" data-inc="' + p.id + '">+</button></div>' +
          '<button type="button" class="ci-rm" data-rm="' + p.id + '">🗑️ شيل من الطلب</button></div></div>';
      }).join("");
    }
    listEl.addEventListener("click", function (e) {
      var inc = e.target.closest("[data-inc]"), dec = e.target.closest("[data-dec]"), rm = e.target.closest("[data-rm]");
      var c = getCart();
      function qtyOf(i) { var f = c.filter(function (x) { return x.id === i; })[0]; return f ? f.qty : 0; }
      if (inc) setQty(inc.getAttribute("data-inc"), qtyOf(inc.getAttribute("data-inc")) + 1);
      else if (dec) setQty(dec.getAttribute("data-dec"), qtyOf(dec.getAttribute("data-dec")) - 1);
      else if (rm) setQty(rm.getAttribute("data-rm"), 0);
      else return;
      render();
    });
    render();

    var send = document.getElementById("sendOrder");
    if (send) send.addEventListener("click", function () {
      var c = getCart();
      if (!c.length) { alert("طلبك فاضي — اختار منتج الأول"); return; }
      var name = document.getElementById("buyerName").value.trim();
      var phone = document.getElementById("buyerPhone").value.trim();
      var addr = document.getElementById("buyerAddr").value.trim();
      if (!name || !phone) { alert("اكتب اسمك ورقم موبايلك عشان المحل يقدر يتواصل معاك"); return; }
      var lines = c.map(function (it) {
        var p = byId(it.id);
        return "• " + p.title + " × " + it.qty;
      });
      var msg = GREET + "، عايز أطلب:\n" + lines.join("\n") +
        "\n———\nالاسم: " + name + "\nرقم الموبايل: " + phone +
        (addr ? "\nالعنوان / ملاحظات: " + addr : "");
      window.open(waLink(msg), "_blank");
      clearCart(); render();
      toast("✅ اتبعت طلبك — هنكمل معاك على واتساب");
    });
  }

  function initKiosk() {
    var g = document.getElementById("kioskGrid");
    if (!g) return;
    g.innerHTML = window.PRODUCTS.map(function (p) {
      return '<div class="kiosk-card" data-kiosk="' + p.id + '"><img src="' + esc(p.img) + '" alt=""><h3>' + esc(p.title) + '</h3></div>';
    }).join("");
    var ov = document.getElementById("kioskOverlay");
    g.addEventListener("click", function (e) {
      var card = e.target.closest("[data-kiosk]");
      if (!card) return;
      var p = byId(card.getAttribute("data-kiosk"));
      document.getElementById("koImg").src = p.img;
      document.getElementById("koTitle").textContent = p.title;
      document.getElementById("koDesc").textContent = p.desc;
      ov.classList.add("open");
    });
    document.getElementById("koClose").addEventListener("click", function () { ov.classList.remove("open"); });
    ov.addEventListener("click", function (e) { if (e.target === ov) ov.classList.remove("open"); });
  }

  /* ---------- بيانات حية من قاعدة البيانات (تعديلات الداش بورد تظهر للزوار) ---------- */
  var SB_URL = "https://gdbrbvflmidncrvdqvxm.supabase.co";
  var SB_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdkYnJidmZsbWlkbmNydmRxdnhtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY3MjQ0NzUsImV4cCI6MjExMjMwMDQ3NX0.MyJVk5BJEeGNpNOYeLVnZ8ROAaYO3WBtBx8VPL9_8gQ";
  var LIVE_TTL = 60000; /* كاش دقيقة واحدة — بعدها تتجدد البيانات */

  function applyLive(d) {
    if (!d || !d.products || !d.products.length) return false;
    window.PRODUCTS = d.products.map(function (r) {
      var desc = r.descr || "";
      return {
        id: r.id, title: r.name, cat: r.cat, img: r.img || "", img2: r.img2 || "",
        video: r.video || "", desc: desc,
        short: desc.length > 110 ? desc.slice(0, 110) + "…" : desc,
        stock: (r.stock === undefined ? null : r.stock), pop: r.pop || 0, isNew: !!r.is_new
      };
    });
    if (d.cats && d.cats.length) {
      var cm = {};
      d.cats.forEach(function (c) { cm[c.id] = c.name; });
      window.CATS = cm;
    }
    if (d.bundles) {
      window.BUNDLES = d.bundles.map(function (b) {
        return { id: b.id, title: b.name, note: b.descr || "", items: String(b.items || "").split(",").map(function (s) { return s.trim(); }).filter(Boolean) };
      });
    }
    return true;
  }
  function fetchTable(path) {
    return fetch(SB_URL + "/rest/v1/" + path, { headers: { "apikey": SB_KEY, "Authorization": "Bearer " + SB_KEY } })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); });
  }
  function loadLive() {
    return Promise.all([
      fetchTable("dash_products?select=*&order=created_at.desc"),
      fetchTable("dash_categories?select=*&order=sort.asc"),
      fetchTable("dash_bundles?select=*")
    ]).then(function (res) { return { products: res[0], cats: res[1], bundles: res[2] }; });
  }
  function cacheLive(d) {
    try { localStorage.setItem("f1live", JSON.stringify({ t: Date.now(), data: d })); } catch (e) {}
  }
  function start(page, initFn) {
    initCommon(page);
    var done = false;
    function go() { if (done) return; done = true; initFn(); }
    var cached = null;
    try { cached = JSON.parse(localStorage.getItem("f1live") || "null"); } catch (e) {}
    if (cached && cached.data && (Date.now() - cached.t < LIVE_TTL) && applyLive(cached.data)) {
      go();
      Promise.resolve().then(loadLive).then(function (d) { if (d && d.products && d.products.length) cacheLive(d); }).catch(function () {});
      return;
    }
    var to = setTimeout(go, 4000); /* لو النت بطيء أو القاعدة نايمة: اعرض النسخة المحلية */
    Promise.resolve().then(loadLive).then(function (d) {
      if (applyLive(d)) cacheLive(d);
      clearTimeout(to); go();
    }).catch(function () { clearTimeout(to); go(); });
  }

  window.F1 = {
    initCommon: initCommon, initHome: initHome, initCats: initCats, initCat: initCat,
    initProduct: initProduct, initCart: initCart, initKiosk: initKiosk,
    waLink: waLink, byId: byId, start: start
  };
})();
