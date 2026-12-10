(function () {
  const COLORS = ["#ff5fa2", "#3ddc97", "#ff9f1c", "#3a86ff", "#8f5bff", "#ffb703"];
  const EMOJI = { Squishy: "🍡", Fidgets: "🌀", "Pop It": "🫧", Dumplings: "🥟" };
  const colorOf = (cat) => COLORS[(CATEGORIES.indexOf(cat) + 1) % COLORS.length] || COLORS[0];
  const thumbOf = (src) => src.replace(/^images\//, "images/thumbs/");

  const $ = (id) => document.getElementById(id);
  const grid = $("grid"), empty = $("empty"), filters = $("filters");
  const modal = $("modal"), select = $("toy-select");
  let current = "All", chosen = null;

  // ---------- Filter buttons ----------
  ["All", ...CATEGORIES].forEach((cat) => {
    const b = document.createElement("button");
    b.className = "filter" + (cat === "All" ? " active" : "");
    b.textContent = (cat === "All" ? "⭐ " : (EMOJI[cat] || "🎈") + " ") + cat;
    b.style.setProperty("--c", cat === "All" ? COLORS[0] : colorOf(cat));
    b.addEventListener("click", () => {
      current = cat;
      filters.querySelectorAll(".filter").forEach((x) => x.classList.toggle("active", x === b));
      render();
    });
    filters.appendChild(b);
  });

  // ---------- Toy grid ----------
  function render() {
    grid.innerHTML = "";
    const list = TOYS.filter((t) => current === "All" || t.category === current);
    empty.hidden = list.length > 0;
    list.forEach((toy, i) => {
      const card = document.createElement("button");
      card.className = "card";
      card.style.setProperty("--c", colorOf(toy.category));
      card.style.animationDelay = i * 40 + "ms";

      const img = document.createElement("img");
      img.loading = "lazy";
      img.alt = toy.name;
      img.src = thumbOf(toy.image);
      img.onerror = () => { img.onerror = null; img.src = toy.image; }; // no thumbnail? use full image

      const h = document.createElement("h3");
      h.textContent = toy.name;
      const tag = document.createElement("span");
      tag.className = "tag";
      tag.textContent = toy.category;

      card.append(img, h, tag);
      card.addEventListener("click", () => openToy(toy));
      grid.appendChild(card);
    });
  }

  // ---------- Big picture ----------
  function openToy(toy) {
    chosen = toy;
    $("modal-img").src = toy.image;
    $("modal-img").alt = toy.name;
    $("modal-name").textContent = toy.name;
    $("modal-cat").textContent = toy.category;
    $("modal-cat").style.setProperty("--c", colorOf(toy.category));
    modal.showModal();
  }
  $("modal-close").addEventListener("click", () => modal.close());
  modal.addEventListener("click", (e) => { if (e.target === modal) modal.close(); });

  $("want").addEventListener("click", () => {
    modal.close();
    select.value = chosen.name;
    select.classList.remove("flash");
    void select.offsetWidth;
    select.classList.add("flash");
    $("contact").scrollIntoView({ behavior: "smooth" });
    setTimeout(() => $("form").querySelector("[name=name]").focus({ preventScroll: true }), 600);
  });

  // ---------- Toy dropdown ----------
  const opt = (v, t) => { const o = document.createElement("option"); o.value = v; o.textContent = t; return o; };
  select.appendChild(opt("", "— Choose a toy (optional) —"));
  TOYS.forEach((t) => select.appendChild(opt(t.name, t.name)));
  select.appendChild(opt("Other / not sure", "Other / not sure"));

  // ---------- Contact form (Web3Forms) ----------
  const form = $("form"), status = $("form-status"), thanks = $("thanks");
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    status.textContent = "";
    if (!form.elements.namedItem("name").value.trim()) { status.textContent = "Please write your name 🙂"; form.elements.namedItem("name").focus(); return; }
    if (!form.elements.email.checkValidity() || !form.elements.email.value) { status.textContent = "Please write a valid email 📧"; form.elements.email.focus(); return; }

    const btn = form.querySelector("button[type=submit]");
    btn.disabled = true; btn.textContent = "Sending… 🚀";
    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        form.reset();
        form.hidden = true;
        thanks.hidden = false;
      } else {
        status.textContent = data.message || "Oops! Something went wrong. Please try again.";
      }
    } catch {
      status.textContent = "Oops! Couldn't send. Check your internet and try again.";
    } finally {
      btn.disabled = false; btn.textContent = "Send ✨";
    }
  });
  $("again").addEventListener("click", () => { thanks.hidden = true; form.hidden = false; });

  render();
})();
