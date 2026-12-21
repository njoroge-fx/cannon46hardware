const PHONE = "254746306159";
const wa = msg => `https://wa.me/${PHONE}?text=${encodeURIComponent(msg)}`;
const kes = n => "KES " + Number(n).toLocaleString("en-KE");
const $ = id => document.getElementById(id);
const state = { q: "", cat: "All", sort: "new" };

/* WhatsApp links */
$("waTop").href = wa("Hello Cannon46, I have a question.");
$("waFloat").href = wa("Hello Cannon46, I have a question.");
$("waVisit").href = wa("Hello Cannon46, I have a question.");
$("svc1").href = wa("Hello Cannon46, I need glass cut. Size: ___ Thickness: ___");
$("svc2").href = wa("Hello Cannon46, I need a custom mirror. Size: ___");
$("svc3").href = wa("Hello Cannon46, I need delivery to: ___");

/* Open now badge, Nairobi time */
function updateOpen() {
  const p = new Intl.DateTimeFormat("en-GB", { timeZone: "Africa/Nairobi", weekday: "short", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(new Date());
  const get = t => p.find(x => x.type === t).value;
  const mins = (+get("hour") % 24) * 60 + +get("minute");
  const open = get("weekday") !== "Sun" && mins >= 540 && mins < 1080;
  const b = $("openBadge");
  b.textContent = open ? "Open now" : "Closed now";
  b.className = "badge " + (open ? "on" : "off");
}
updateOpen(); setInterval(updateOpen, 60000);

/* Search with small-typo tolerance */
function lev(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
    d[i][j] = Math.min(d[i-1][j] + 1, d[i][j-1] + 1, d[i-1][j-1] + (a[i-1] === b[j-1] ? 0 : 1));
  return d[a.length][b.length];
}
function matches(p, q) {
  const words = `${p.name} ${p.category} ${p.description}`.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
  return q.toLowerCase().split(/\s+/).filter(Boolean).every(t =>
    words.some(w => w.startsWith(t) || w.includes(t) || (t.length > 3 && lev(t, w.slice(0, t.length + 1)) <= (t.length > 5 ? 2 : 1))));
}

/* Rendering */
function placeholder(name) {
  const d = document.createElement("div");
  d.className = "ph"; d.textContent = name.trim()[0] || "C";
  return d;
}
function img(p, i = 0) {
  const el = document.createElement("img");
  el.src = p.images?.[i] || ""; el.alt = p.name; el.loading = "lazy";
  el.onerror = () => el.replaceWith(placeholder(p.name));
  if (!p.images?.[i]) return placeholder(p.name);
  return el;
}
function chips() {
  const cats = ["All", ...new Set(PRODUCTS.map(p => p.category))];
  $("chips").innerHTML = "";
  cats.forEach(c => {
    const b = document.createElement("button");
    b.textContent = c; b.className = "chip" + (c === state.cat ? " on" : "");
    b.setAttribute("aria-pressed", c === state.cat);
    b.onclick = () => { state.cat = c; chips(); render(); };
    $("chips").appendChild(b);
  });
}
function render() {
  let list = PRODUCTS.filter(p => (state.cat === "All" || p.category === state.cat) && (!state.q || matches(p, state.q)));
  const s = {
    new: (a, b) => (b.isNew | 0) - (a.isNew | 0) || b.id - a.id,
    low: (a, b) => a.price - b.price, high: (a, b) => b.price - a.price,
    az: (a, b) => a.name.localeCompare(b.name)
  }[state.sort];
  list.sort(s);
  const g = $("grid"); g.innerHTML = "";
  list.forEach(p => {
    const c = document.createElement("div"); c.className = "card";
    const open = document.createElement("button"); open.className = "open"; open.onclick = () => openDetail(p);
    const media = document.createElement("div"); media.className = "media"; media.appendChild(img(p));
    open.appendChild(media);
    open.insertAdjacentHTML("beforeend", `<span class="cat">${p.category}</span><span class="name">${p.name}</span><span class="price">${kes(p.price)} <small>${p.unit || ""}</small></span>`);
    const add = document.createElement("button"); add.className = "add"; add.textContent = "Add to cart";
    add.onclick = () => addToCart(p.id);
    c.append(open, add); g.appendChild(c);
  });
  $("count").textContent = `${list.length} item${list.length === 1 ? "" : "s"}`;
  $("empty").hidden = list.length > 0;
  $("waEmpty").href = wa(`Hello Cannon46, do you have: ${state.q || "..."}?`);
}

/* Item detail */
function openDetail(p) {
  const body = $("detailBody");
  body.innerHTML = "";
  const main = document.createElement("div"); main.className = "dmain"; main.appendChild(img(p));
  const thumbs = document.createElement("div"); thumbs.className = "thumbs";
  (p.images || []).forEach((_, i) => {
    if (p.images.length < 2) return;
    const t = document.createElement("button"); t.appendChild(img(p, i));
    t.onclick = () => { main.innerHTML = ""; main.appendChild(img(p, i)); };
    thumbs.appendChild(t);
  });
  const info = document.createElement("div"); info.className = "dinfo";
  info.innerHTML = `<span class="cat">${p.category}</span><h3>${p.name}</h3>
    <p class="price big">${kes(p.price)} <small>${p.unit || ""}</small></p><p>${p.description || ""}</p>
    <button class="btn" id="dAdd">Add to cart</button>
    <a class="btn wa" target="_blank" rel="noopener" href="${wa(`Hello Cannon46, I'm interested in ${p.name} (${kes(p.price)}). Is it available?`)}">Ask on WhatsApp</a>
    <a class="btn ghost" href="tel:+254746306159">Call us</a>`;
  info.querySelector("#dAdd").onclick = () => { addToCart(p.id); $("detail").close(); };
  const left = document.createElement("div"); left.append(main, thumbs);
  body.append(left, info);
  $("detail").showModal();
}
$("closeD").onclick = () => $("detail").close();
$("detail").addEventListener("click", e => { if (e.target === $("detail")) $("detail").close(); });

$("q").addEventListener("input", e => { state.q = e.target.value.trim(); render(); });
$("sort").addEventListener("change", e => { state.sort = e.target.value; render(); });
chips(); render();

/* ---------------- Shopping cart ---------------- */
let cart = {};
try { cart = JSON.parse(localStorage.getItem("c46cart") || "{}"); } catch (e) { cart = {}; }
const saveCart = () => { try { localStorage.setItem("c46cart", JSON.stringify(cart)); } catch (e) {} };
const byId = id => PRODUCTS.find(p => String(p.id) === String(id));
const lines = () => Object.keys(cart).map(id => ({ p: byId(id), q: cart[id] })).filter(l => l.p && l.q > 0);
const total = () => lines().reduce((s, l) => s + l.p.price * l.q, 0);

let toastTimer;
function toast(msg) {
  const t = $("toast"); t.textContent = msg; t.classList.add("show");
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove("show"), 1800);
}
function addToCart(id) { cart[id] = (cart[id] || 0) + 1; saveCart(); updateCart(); toast("Added to cart"); }
function setQty(id, n) {
  n = Math.floor(Number(n) || 0);
  if (n <= 0) delete cart[id]; else cart[id] = Math.min(n, 999);
  saveCart(); updateCart();
}

function updateCart() {
  const ls = lines();
  $("cartCount").textContent = ls.reduce((s, l) => s + l.q, 0);
  const box = $("cartLines"); box.innerHTML = "";
  if (!ls.length) {
    box.innerHTML = '<p class="cart-empty">Your cart is empty. Add items from the shop and send us your order on WhatsApp.</p>';
    $("cartFoot").hidden = true; return;
  }
  ls.forEach(({ p, q }) => {
    const row = document.createElement("div"); row.className = "crow";
    const thumb = document.createElement("div"); thumb.className = "cthumb"; thumb.appendChild(img(p));
    const info = document.createElement("div"); info.className = "cinfo";
    info.innerHTML = `<b>${p.name}</b><span>${kes(p.price)} ${p.unit || ""}</span>`;
    const qty = document.createElement("div"); qty.className = "qty";
    const minus = Object.assign(document.createElement("button"), { textContent: "-", ariaLabel: "Reduce quantity" });
    const plus = Object.assign(document.createElement("button"), { textContent: "+", ariaLabel: "Increase quantity" });
    const inp = Object.assign(document.createElement("input"), { type: "number", value: q, min: 0, inputMode: "numeric", ariaLabel: "Quantity" });
    minus.onclick = () => setQty(p.id, q - 1); plus.onclick = () => setQty(p.id, q + 1);
    inp.onchange = () => setQty(p.id, inp.value);
    qty.append(minus, inp, plus);
    const sum = document.createElement("div"); sum.className = "csum";
    sum.innerHTML = `<b>${kes(p.price * q)}</b>`;
    const rm = Object.assign(document.createElement("button"), { textContent: "Remove", className: "linkbtn" });
    rm.onclick = () => setQty(p.id, 0);
    sum.appendChild(rm);
    row.append(thumb, info, qty, sum); box.appendChild(row);
  });
  $("cartTotal").textContent = kes(total());
  $("cartFoot").hidden = false;
}

function sendOrder() {
  const ls = lines(); if (!ls.length) return;
  const mode = document.querySelector('input[name="mode"]:checked').value;
  const loc = $("cLoc").value.trim(), name = $("cName").value.trim();
  if (mode === "Delivery" && !loc) { $("cartMsg").textContent = "Enter your delivery location so we can quote the delivery charge."; $("cLoc").focus(); return; }
  $("cartMsg").textContent = "";
  let msg = "Hello Cannon46, I would like to order:\n\n";
  ls.forEach((l, i) => { msg += `${i + 1}. ${l.p.name} x ${l.q} (${kes(l.p.price)} ${l.p.unit || ""}) = ${kes(l.p.price * l.q)}\n`; });
  msg += `\nTotal: ${kes(total())} (delivery not included)\n`;
  if (name) msg += `Name: ${name}\n`;
  msg += mode === "Delivery" ? `Delivery to: ${loc}\n` : "I will pick up at the shop.\n";
  msg += "\nPlease confirm availability and the final amount.";
  window.open(wa(msg), "_blank", "noopener");
}

$("cartBtn").onclick = () => $("cartD").showModal();
$("closeC").onclick = () => $("cartD").close();
$("cartD").addEventListener("click", e => { if (e.target === $("cartD")) $("cartD").close(); });
$("sendOrder").onclick = sendOrder;
$("clearCart").onclick = () => { cart = {}; saveCart(); updateCart(); };
document.querySelectorAll('input[name="mode"]').forEach(r => r.addEventListener("change", () => {
  $("locRow").hidden = document.querySelector('input[name="mode"]:checked').value !== "Delivery";
}));
updateCart();