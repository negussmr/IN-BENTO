(function () {
  const STAGES = ["Order received", "Preparing your bento", "Out for delivery", "Delivered"];
  const STEP = 8000; // demo: each stage lasts 8 seconds
  const v = document.getElementById("view");
  const orders = () => store.get("ib_orders", []);
  const id = new URLSearchParams(location.search).get("id");
  const save = o => { const a = orders(), i = a.findIndex(x => x.id === o.id); if (i > -1) { a[i] = o; store.set("ib_orders", a); } };
  const n2 = n => Number(n).toLocaleString("en-PH", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const fmt = t => new Date(t).toLocaleString("en-PH");

  if (!id) {
    const a = orders();
    v.innerHTML = a.length
      ? a.map(o => `<div class="card"><h3>${esc(o.id)}</h3><p>${fmt(o.created)} &middot; ${peso(o.total)}</p><a class="btn" href="track.html?id=${encodeURIComponent(o.id)}">Track this order</a></div>`).join("")
      : '<div class="card"><h3>No orders yet</h3><p>Place a demo order and you can track it here.</p><a class="btn" href="order.html">Order a bento</a></div>';
    return;
  }
  const o = orders().find(x => x.id === id);
  if (!o) { v.innerHTML = '<div class="card"><h3>Order not found</h3><p>Demo orders are saved only in the browser they were placed in.</p><a class="btn" href="order.html">Order a bento</a></div>'; return; }

  const text = () => `Hi ${o.name},\n\nThank you for trying IN-BENTO! Your demo order ${o.id} was delivered.\n\n` +
    o.items.map(i => `${i.qty} x ${i.name} - ${peso(i.qty * i.price)}`).join("\n") +
    `\n\nTotal: ${peso(o.total)}\nPayment: ${o.pay}\n\nYou can download your receipt from the order page. Return your bento box to earn Return-and-Recycle rewards.\n\nREMINDER: This is a DEMO. No real order, payment or delivery happened.\n\nMix Your Cravings, Enjoy Every Serving!\n- IN-BENTO`;

  async function sendEmail() {
    const c = window.EMAILJS || {};
    if (!(c.service && c.template && c.key)) return "demo";
    try {
      const r = await fetch("https://api.emailjs.com/api/v1.0/email/send", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ service_id: c.service, template_id: c.template, user_id: c.key,
          template_params: { to_email: o.email, email: o.email, to_name: o.name, order_id: o.id, total: peso(o.total), message: text(),
            payment: o.pay, address: o.address,
            orders: o.items.map(i => ({ name: i.name, units: i.qty, price: n2(i.qty * i.price) })),
            cost: { total: n2(o.total) } } })
      });
      return r.ok ? "sent" : "failed";
    } catch (e) { return "failed"; }
  }

  function receipt() {
    const { jsPDF } = window.jspdf, d = new jsPDF({ unit: "mm", format: "a5" });
    const m = n => "PHP " + n.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    d.setFillColor(201, 26, 26); d.rect(0, 0, 148, 28, "F");
    d.setTextColor(251, 246, 207); d.setFont("times", "bold"); d.setFontSize(22); d.text("IN-BENTO", 10, 15);
    d.setFont("times", "italic"); d.setFontSize(10); d.text("Mix Your Cravings, Enjoy Every Serving!", 10, 22);
    d.setTextColor(201, 26, 26); d.setFont("helvetica", "bold"); d.setFontSize(9);
    d.text("DEMO RECEIPT - NOT AN OFFICIAL RECEIPT", 10, 36);
    d.setTextColor(30, 30, 30); d.setFont("helvetica", "normal"); d.setFontSize(9);
    let y = 44;
    [["Order no.", o.id], ["Placed", fmt(o.created)], ["Delivered", fmt(o.delivered || Date.now())], ["Customer", o.name], ["Payment", o.pay]]
      .forEach(r => { d.text(r[0] + ":", 10, y); d.text(String(r[1]), 36, y); y += 6; });
    const ad = d.splitTextToSize(o.address || "", 100); d.text("Address:", 10, y); d.text(ad, 36, y); y += 6 * ad.length + 4;
    d.setFont("helvetica", "bold"); d.text("Item", 10, y); d.text("Qty", 80, y); d.text("Price", 98, y); d.text("Amount", 122, y);
    d.line(10, y + 2, 138, y + 2); y += 8; d.setFont("helvetica", "normal");
    o.items.forEach(i => {
      d.text(d.splitTextToSize(i.name, 66), 10, y); d.text(String(i.qty), 82, y);
      d.text(m(i.price), 98, y); d.text(m(i.qty * i.price), 122, y); y += 7;
    });
    d.line(10, y, 138, y); y += 7; d.setFont("helvetica", "bold"); d.setFontSize(11);
    d.text("TOTAL: " + m(o.total), 138, y, { align: "right" }); y += 12;
    d.setFont("helvetica", "normal"); d.setFontSize(8);
    d.text(d.splitTextToSize("Prices are based on cost-plus pricing (30% markup, rounded up to the nearest 5 pesos). Return your bento box for Return-and-Recycle rewards. Thank you!", 128), 10, y);
    d.setTextColor(201, 26, 26); d.setFont("helvetica", "bold");
    d.text(d.splitTextToSize("THIS IS A DEMO WEBSITE. No real order, payment or delivery took place.", 128), 10, y + 14);
    d.save("IN-BENTO-receipt-" + o.id + ".pdf");
  }

  v.innerHTML = `<div class="stack"><div class="card"><h3>Order ${esc(o.id)}</h3>
    <p>${esc(o.name)} &middot; ${fmt(o.created)} &middot; ${esc(o.pay)}</p>
    ${o.items.map(i => `<div class="row"><span>${i.qty} x ${esc(i.name)}</span><b>${p0(i.qty * i.price)}</b></div>`).join("")}
    <div class="total">Total: ${peso(o.total)}</div></div>
    <div class="card"><h3>Delivery status (demo)</h3><div class="tl" id="tl"></div><p id="eta"></p></div>
    <div id="fin"></div></div>`;

  function showMail(r) {
    const m = { sent: "A confirmation email with your receipt details was sent to " + esc(o.email) + ".",
      failed: "We could not send the email. Please check the EmailJS settings.",
      demo: "Demo mode: no real email was sent. This is the email customers would receive:" }[r] || "";
    document.getElementById("em").innerHTML = m + (r === "sent" ? "" : `<div class="mail">${esc(text())}</div>`);
  }

  async function finish(first) {
    document.getElementById("fin").innerHTML = `<div class="card"><h3>Delivered! Enjoy your IN-BENTO</h3>
      <p id="dl"></p><p id="em"></p><button class="btn" id="rb" type="button">Download receipt (PDF)</button><a class="btn" href="order.html">Order again</a></div>`;
    const dl = document.getElementById("dl");
    document.getElementById("rb").addEventListener("click", () => { try { receipt(); } catch (e) { dl.textContent = "The receipt tool did not load. Check your internet and try again."; } });
    if (first) {
      try { receipt(); dl.textContent = "Your receipt was downloaded automatically. If it did not appear, tap the button below."; }
      catch (e) { dl.textContent = "The receipt could not be created automatically. Tap the button below."; }
      o.mail = await sendEmail(); save(o); showMail(o.mail);
    } else showMail(o.mail || "demo");
  }

  let doneNow = false;
  function tick() {
    const s = Math.min(3, Math.floor((Date.now() - o.created) / STEP));
    document.getElementById("tl").innerHTML = STAGES.map((n, i) => `<div class="st ${i < s || (i === 3 && s === 3) ? "done" : i === s ? "now" : ""}">${n}</div>`).join("");
    document.getElementById("eta").textContent = s < 3 ? "Demo mode: your order moves to the next step every few seconds. Keep this page open." : "Your demo order has arrived.";
    if (s === 3 && !doneNow) {
      doneNow = true; clearInterval(timer);
      const first = !o.done; if (first) { o.done = true; o.delivered = Date.now(); save(o); }
      finish(first);
    }
  }
  const timer = setInterval(tick, 1000); tick();
})();
