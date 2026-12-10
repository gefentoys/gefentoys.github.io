(function () {
  "use strict";

  // ---------- Look & feel per category ----------
  // [soft background, stronger accent, icon]
  const PALETTE = [
    ["#ffdbe9", "#f48fb8", "heart"],    // סקווישי
    ["#d3f5e7", "#5fc79c", "sparkle"],  // פידג'טים
    ["#d8ecff", "#6fb0ea", "bubbles"],  // פופ איט
    ["#ffe4d3", "#f2a273", "dumpling"], // דמפלינג
    ["#ebe0ff", "#b79cf2", "heart"],
  ];
  const styleOf = (cat) => {
    const i = CATEGORIES.indexOf(cat);
    return PALETTE[i < 0 ? PALETTE.length - 1 : i % PALETTE.length];
  };
  const thumbOf = (src) => src.replace(/^images\//, "images/thumbs/");

  const $ = (id) => document.getElementById(id);
  const SVG_NS = "http://www.w3.org/2000/svg";
  function icon(name, cls) {
    const svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("class", cls || "ico");
    svg.setAttribute("aria-hidden", "true");
    const use = document.createElementNS(SVG_NS, "use");
    use.setAttribute("href", "#i-" + name);
    svg.appendChild(use);
    return svg;
  }
  function el(tag, props, ...children) {
    const e = document.createElement(tag);
    Object.assign(e, props || {});
    children.forEach((c) => c != null && e.append(c));
    return e;
  }
  function thumbImg(toy, alt) {
    const img = el("img", { loading: "lazy", alt: alt ?? toy.name, src: thumbOf(toy.image) });
    img.onerror = () => { img.onerror = null; img.src = toy.image; }; // no thumbnail? use the full image
    return img;
  }
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- Cart state (saved in localStorage) ----------
  const STORE = "gefen-toys-cart";
  const byId = new Map(TOYS.map((t) => [t.image, t])); // the image path is the toy's id
  let cart = loadCart();

  function loadCart() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORE)) || {};
      const clean = {};
      for (const [id, q] of Object.entries(raw)) {
        if (byId.has(id) && Number.isInteger(q) && q > 0) clean[id] = Math.min(q, 99);
      }
      return clean;
    } catch { return {}; }
  }
  function saveCart() {
    try { localStorage.setItem(STORE, JSON.stringify(cart)); } catch { /* private mode etc. */ }
  }
  const cartEntries = () => TOYS.filter((t) => cart[t.image]).map((t) => [t, cart[t.image]]);
  const cartCount = () => Object.values(cart).reduce((a, b) => a + b, 0);
  const priceOf = (t) => (typeof t.price === "number" && t.price >= 0 ? t.price : null);
  const fmt = (n) => (Number.isInteger(n) ? n : n.toFixed(2)) + "\u00A0₪";
  const cartTotal = () => cartEntries().reduce((sum, [t, q]) => sum + (priceOf(t) ?? 0) * q, 0);
  const hasUnpriced = () => cartEntries().some(([t]) => priceOf(t) === null);
  const GIFT = typeof GIFT_THRESHOLD === "number" ? GIFT_THRESHOLD : 20;
  const giftOk = () => cartTotal() >= GIFT;
  const giftText = () => giftOk()
    ? "מגיעה לכם הפתעה ושקית מעוצבת! 🎉"
    : `עוד ${fmt(GIFT - cartTotal())} ותקבלו הפתעה ושקית מעוצבת!`;
  // readable order for the email, e.g. "2 × דמפלינג מצא את הכריש (15 ₪ ליח׳) = 30 ₪, 1 × קפיץ מסולסל (2 ₪ ליח׳) = 2 ₪"
  const cartText = () => cartEntries().map(([t, q]) => {
    const p = priceOf(t);
    return p === null ? `${q} × ${t.name} (ללא מחיר)` : `${q} × ${t.name} (${fmt(p)} ליח׳) = ${fmt(p * q)}`;
  }).join(", ");
  const totalText = () => fmt(cartTotal()) + (hasUnpriced() ? " (+ פריטים ללא מחיר)" : "");
  const itemsWord = (n) => (n === 1 ? "פריט אחד" : `${n} פריטים`);

  function setQty(id, q) {
    if (q <= 0) delete cart[id];
    else cart[id] = Math.min(q, 99);
    saveCart();
    renderCart();
  }
  // keep several open tabs in sync
  window.addEventListener("storage", (e) => { if (e.key === STORE) { cart = loadCart(); renderCart(); } });

  // ---------- Filter buttons ----------
  const filters = $("filters"), grid = $("grid"), empty = $("empty");
  let current = "הכל";

  ["הכל", ...CATEGORIES].forEach((cat) => {
    const isAll = cat === "הכל";
    const [soft, strong, ico] = isAll ? ["#ebe0ff", "#b79cf2", "rainbow"] : styleOf(cat);
    const b = el("button", { type: "button", className: "filter" + (isAll ? " active" : "") },
      icon(ico, "ico" + (ico === "rainbow" ? " ico-rainbow" : "")), cat);
    b.style.setProperty("--c-soft", soft);
    b.style.setProperty("--c-strong", strong);
    b.setAttribute("aria-pressed", String(isAll));
    b.addEventListener("click", () => {
      current = cat;
      filters.querySelectorAll(".filter").forEach((x) => {
        x.classList.toggle("active", x === b);
        x.setAttribute("aria-pressed", String(x === b));
      });
      renderGrid();
    });
    filters.appendChild(b);
  });

  // ---------- Toy grid ----------
  const ADD_LABEL = "הוספה לסל";

  function renderGrid() {
    grid.innerHTML = "";
    const list = TOYS.filter((t) => current === "הכל" || t.category === current);
    empty.hidden = list.length > 0;

    list.forEach((toy, i) => {
      const [soft] = styleOf(toy.category);
      const tag = el("span", { className: "tag", textContent: toy.category });
      tag.style.setProperty("--c-soft", soft);

      const open = el("button", { type: "button", className: "card-open" },
        thumbImg(toy), el("h3", { textContent: toy.name }),
        priceOf(toy) !== null ? el("span", { className: "price", textContent: fmt(priceOf(toy)) }) : null,
        tag);
      open.setAttribute("aria-label", "הגדלת תמונה: " + toy.name);
      open.addEventListener("click", () => openToy(toy));

      const add = el("button", { type: "button", className: "btn btn-primary btn-add" }, icon("heart"), ADD_LABEL);
      add.addEventListener("click", () => addToCart(toy, add));

      const badge = el("span", { className: "card-badge" });
      badge.dataset.id = toy.image;

      const card = el("article", { className: "card" }, open, add, badge);
      card.style.setProperty("--c-soft", soft);
      card.style.animationDelay = i * 45 + "ms";
      grid.appendChild(card);
    });
    updateBadges();
  }

  function updateBadges() {
    grid.querySelectorAll(".card-badge").forEach((b) => {
      const q = cart[b.dataset.id] || 0;
      b.hidden = q === 0;
      b.replaceChildren(icon("cart"), `${q} בסל`);
    });
  }

  function addToCart(toy, btn) {
    setQty(toy.image, (cart[toy.image] || 0) + 1);
    flyHeart(btn);
    if (btn.classList.contains("btn-add")) {
      btn.classList.add("added");
      btn.replaceChildren(icon("heart"), "נוסף לסל!");
      clearTimeout(btn._t);
      btn._t = setTimeout(() => { btn.classList.remove("added"); btn.replaceChildren(icon("heart"), ADD_LABEL); }, 1200);
    }
  }

  // little heart that flies from the button to the cart
  const cartBtn = $("cart-btn");
  function flyHeart(fromEl) {
    const bump = () => { cartBtn.classList.remove("bump"); void cartBtn.offsetWidth; cartBtn.classList.add("bump"); };
    if (reducedMotion || !fromEl || !fromEl.animate) return bump();
    const a = fromEl.getBoundingClientRect(), b = cartBtn.getBoundingClientRect();
    const h = icon("heart", "fly-heart");
    const x0 = a.left + a.width / 2 - 13, y0 = a.top + a.height / 2 - 13;
    const dx = b.left + b.width / 2 - 13 - x0, dy = b.top + b.height / 2 - 13 - y0;
    h.style.left = x0 + "px";
    h.style.top = y0 + "px";
    // inside an open dialog the heart must live in the dialog to be visible (top layer)
    (document.querySelector("dialog[open]") || document.body).appendChild(h);
    h.animate([
      { transform: "translate(0,0) scale(.6)", opacity: 0 },
      { transform: `translate(${dx * 0.35}px, ${dy * 0.35 - 70}px) scale(1.3)`, opacity: 1, offset: 0.4 },
      { transform: `translate(${dx}px, ${dy}px) scale(.5)`, opacity: 0.7 },
    ], { duration: 750, easing: "cubic-bezier(.5,0,.5,1)" }).onfinish = () => { h.remove(); bump(); };
  }

  // ---------- Enlarged toy ----------
  const modal = $("modal");
  let shown = null;

  function openToy(toy) {
    shown = toy;
    const [soft] = styleOf(toy.category);
    $("modal-img").src = toy.image;
    $("modal-img").alt = toy.name;
    $("modal-name").textContent = toy.name;
    $("modal-price").textContent = priceOf(toy) !== null ? fmt(priceOf(toy)) : "";
    $("modal-price").hidden = priceOf(toy) === null;
    $("modal-cat").textContent = toy.category;
    $("modal-cat").style.setProperty("--c-soft", soft);
    updateModal();
    modal.showModal();
  }
  function updateModal() {
    if (!shown) return;
    const q = cart[shown.image] || 0;
    $("modal-incart").textContent = q ? `כבר בסל: ${q}` : "";
  }
  $("modal-add").addEventListener("click", (e) => addToCart(shown, e.currentTarget));
  $("modal-close").addEventListener("click", () => modal.close());
  $("modal-view-cart").addEventListener("click", () => { modal.close(); openDrawer(); });
  modal.addEventListener("click", (e) => { if (e.target === modal) modal.close(); });

  // ---------- Cart drawer ----------
  const drawer = $("drawer");
  function openDrawer() { renderCart(); drawer.showModal(); }
  cartBtn.addEventListener("click", openDrawer);
  $("drawer-close").addEventListener("click", () => drawer.close());
  $("keep-shopping").addEventListener("click", () => drawer.close());
  $("keep-shopping-empty").addEventListener("click", () => drawer.close());
  drawer.addEventListener("click", (e) => { if (e.target === drawer) drawer.close(); });

  function renderCart() {
    const entries = cartEntries();
    const n = cartCount();

    // floating button counter
    const count = $("cart-count");
    count.textContent = n > 99 ? "99+" : n;
    count.hidden = n === 0;
    cartBtn.setAttribute("aria-label", n ? `הסל שלי, ${itemsWord(n)}` : "הסל שלי, ריק");

    // drawer
    const list = $("cart-list");
    list.replaceChildren(...entries.map(([toy, q]) => {
      const minus = el("button", { type: "button", textContent: "−", ariaLabel: "פחות " + toy.name });
      const plus = el("button", { type: "button", textContent: "+", ariaLabel: "עוד " + toy.name });
      minus.addEventListener("click", () => setQty(toy.image, q - 1));
      plus.addEventListener("click", () => setQty(toy.image, q + 1));
      const remove = el("button", { type: "button", className: "icon-btn remove", ariaLabel: "הסרה של " + toy.name, title: "הסרה" }, icon("trash"));
      remove.addEventListener("click", () => setQty(toy.image, 0));
      const p = priceOf(toy);
      return el("li", { className: "cart-item" },
        thumbImg(toy, ""),
        el("div", { className: "cart-item-name" }, toy.name,
          p !== null ? el("div", { className: "cart-item-price", textContent: fmt(p) + " ליחידה" }) : null),
        el("div", { className: "cart-item-row" },
          el("div", { className: "qty" }, plus, el("output", { textContent: q }), minus),
          el("span", { className: "cart-item-line", textContent: p !== null ? fmt(p * q) : "ללא מחיר" })),
        remove);
    }));
    $("cart-empty").hidden = n > 0;
    list.hidden = n === 0;
    $("drawer-foot").hidden = n === 0;
    $("cart-total").replaceChildren(`${itemsWord(n)} · לתשלום: `, el("b", { textContent: totalText() }));

    // gift progress
    const total = cartTotal();
    $("gift-bar-fill").style.width = Math.min(total / GIFT, 1) * 100 + "%";
    $("gift-bar").setAttribute("aria-valuenow", String(Math.min(total, GIFT)));
    for (const g of [$("cart-gift"), $("order-gift")]) {
      g.textContent = giftText();
      g.classList.toggle("ok", giftOk());
    }
    $("order-gift").hidden = n === 0;

    // order summary inside the form
    $("order-list").replaceChildren(...entries.map(([toy, q]) =>
      el("li", {}, thumbImg(toy, ""), el("span", { textContent: toy.name }), el("span", { className: "q", textContent: "× " + q }),
        el("span", { className: "line-price", textContent: priceOf(toy) !== null ? fmt(priceOf(toy) * q) : "ללא מחיר" }))));
    $("order-total").replaceChildren(...(n ? [el("span", { textContent: "סה״כ לתשלום" }), el("b", { textContent: totalText() })] : []));
    $("order-list").hidden = n === 0;
    $("order-empty").hidden = n > 0;
    $("edit-cart").hidden = n === 0;
    $("send-btn").textContent = n ? "שליחת הזמנה" : "שליחת הודעה";

    updateBadges();
    updateModal();
  }

  // ---------- Checkout ----------
  const contact = $("contact");
  $("checkout").addEventListener("click", () => {
    drawer.close();
    showForm();
    contact.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" });
    const box = document.querySelector(".order-box");
    box.classList.remove("flash"); void box.offsetWidth; box.classList.add("flash");
    setTimeout(() => form.elements.namedItem("name").focus({ preventScroll: true }), 700);
  });
  $("edit-cart").addEventListener("click", openDrawer);

  // ---------- Order form (Web3Forms) ----------
  const form = $("form"), status = $("form-status"), thanks = $("thanks"), sendBtn = $("send-btn");
  const field = (n) => form.elements.namedItem(n);

  function showForm() { thanks.hidden = true; form.hidden = false; }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    status.textContent = "";
    const name = field("name").value.trim();
    const phone = field("phone").value.trim();
    const email = field("email").value.trim();
    const message = field("message").value.trim();

    if (!name) { status.textContent = "נשמח לדעת איך קוראים לכם"; field("name").focus(); return; }
    if (!phone && !email) { status.textContent = "צריך טלפון או אימייל כדי שנוכל לחזור אליכם"; field("phone").focus(); return; }
    if (email && !field("email").checkValidity()) { status.textContent = "כתובת האימייל לא נראית תקינה"; field("email").focus(); return; }
    if (!cartCount() && !message) { status.textContent = "הסל ריק — הוסיפו צעצוע או כתבו לנו הודעה"; field("message").focus(); return; }

    const n = cartCount();
    const payload = {
      access_key: "b0796e2b-578b-4fe0-8b1f-9e3f6c1a83e4",
      subject: "הזמנה חדשה מהצעצועים של גפן",
      from_name: "אתר הצעצועים של גפן",
      name,
      "טלפון": phone || "—",
      "הזמנה": n ? cartText() : "אין צעצועים בסל (הודעה בלבד)",
      "סה״כ פריטים": String(n),
      "סה״כ לתשלום": n ? totalText() : "—",
      ...(n && giftOk() ? { "מתנה": "זכאי/ת להפתעה ושקית מעוצבת" } : {}),
      "אמצעי תשלום": "מזומן בלבד",
      "הודעה": message || "—",
    };
    if (email) payload.email = email;
    if (field("botcheck").checked) payload.botcheck = true;

    sendBtn.disabled = true;
    sendBtn.textContent = "שולחים…";
    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        cart = {};
        saveCart();
        renderCart();
        form.reset();
        form.hidden = true;
        thanks.hidden = false;
        thanks.focus({ preventScroll: true });
        contact.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "center" });
      } else {
        status.textContent = "אופס! משהו השתבש. אפשר לנסות שוב?";
        console.warn("Web3Forms:", data);
      }
    } catch (err) {
      status.textContent = "אופס! לא הצלחנו לשלוח. בדקו את החיבור לאינטרנט ונסו שוב.";
    } finally {
      sendBtn.disabled = false;
      sendBtn.textContent = cartCount() ? "שליחת הזמנה" : "שליחת הודעה";
    }
  });

  $("again").addEventListener("click", () => {
    showForm();
    document.querySelector(".filters").scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" });
  });

  document.querySelectorAll(".gift-amt").forEach((e) => { e.textContent = fmt(GIFT); });
  renderGrid();
  renderCart();
})();
