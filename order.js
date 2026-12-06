(function () {
  let rice = 0, cart = [];
  const $ = id => document.getElementById(id);
  function paintRice() {
    $("rice").innerHTML = RICE.map((r, i) => `<button type="button" class="opt${i === rice ? " on" : ""}" data-i="${i}">${r}</button>`).join("");
  }
  function paintV() {
    $("viands").innerHTML = VIANDS.map((v, i) => `<button type="button" class="v" data-i="${i}"><b>${v[0]}</b><span>${p0(v[1][rice])}</span></button>`).join("");
  }
  function paintCart() {
    if (!cart.length) { $("cart").innerHTML = "<p>Your bento list is empty. Pick a rice and an ulam above.</p>"; return; }
    let t = 0;
    $("cart").innerHTML = cart.map((c, k) => {
      const pr = VIANDS[c.vi][1][c.r]; t += pr * c.q;
      return `<div class="row"><span>${VIANDS[c.vi][0]} + ${RICE[c.r]}<br><small>${p0(pr)} each</small></span>
      <span><button type="button" data-a="-" data-k="${k}">-</button> <b>${c.q}</b> <button type="button" data-a="+" data-k="${k}">+</button></span>
      <b>${p0(pr * c.q)}</b></div>`;
    }).join("") + `<div class="total">Total: ${peso(t)}</div>`;
  }
  $("rice").addEventListener("click", e => { const b = e.target.closest("[data-i]"); if (!b) return; rice = +b.dataset.i; paintRice(); paintV(); });
  $("viands").addEventListener("click", e => {
    const b = e.target.closest("[data-i]"); if (!b) return;
    const vi = +b.dataset.i, f = cart.find(c => c.vi === vi && c.r === rice);
    if (f) f.q++; else cart.push({ vi, r: rice, q: 1 });
    $("err").textContent = ""; paintCart();
  });
  $("cart").addEventListener("click", e => {
    const b = e.target.closest("[data-a]"); if (!b) return;
    const c = cart[+b.dataset.k]; c.q += b.dataset.a === "+" ? 1 : -1;
    if (c.q < 1) cart.splice(+b.dataset.k, 1);
    paintCart();
  });
  $("f").addEventListener("submit", e => {
    e.preventDefault();
    if (!cart.length) { $("err").textContent = "Please add at least one bento to your order."; return; }
    const fd = new FormData(e.target);
    const items = cart.map(c => ({ name: VIANDS[c.vi][0] + " + " + RICE[c.r], qty: c.q, price: VIANDS[c.vi][1][c.r] }));
    const o = {
      id: "IB-" + Date.now().toString(36).toUpperCase(), created: Date.now(), items,
      total: items.reduce((s, i) => s + i.qty * i.price, 0),
      name: fd.get("name"), email: fd.get("email"), phone: fd.get("phone"),
      address: fd.get("address"), pay: fd.get("pay"), notes: fd.get("notes")
    };
    const a = store.get("ib_orders", []); a.unshift(o);
    if (!store.set("ib_orders", a)) { $("err").textContent = "Your browser blocked saving the demo order. Please allow site storage and try again."; return; }
    location.href = "track.html?id=" + o.id;
  });
  paintRice(); paintV(); paintCart();
})();
