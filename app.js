const RICE = ["Java Rice", "Adobo Rice", "Regular Rice", "Fried Rice"];
// [viand, [Java, Adobo, Regular, Fried] price in pesos]. Edit prices here.
const VIANDS = [
  ["Adobo", [185, 180, 175, 185]],
  ["Kare-Kare", [245, 245, 240, 245]],
  ["Chicken Inasal", [215, 215, 210, 215]],
  ["Pakbet", [160, 155, 150, 160]],
  ["Chopsuey", [155, 150, 145, 155]],
  ["Tocino", [175, 170, 165, 175]],
  ["Ginisang Ampalaya", [140, 135, 130, 140]],
  ["Beef Tapa", [205, 205, 200, 205]],
  ["Fried Hotdog", [155, 150, 145, 155]],
  ["Fried Chicken", [190, 190, 185, 190]]
];
const p0 = n => "\u20B1" + Number(n).toLocaleString("en-PH");
const peso = n => "\u20B1" + Number(n).toLocaleString("en-PH", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const store = {
  get(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
};
(function () {
  const L = document.getElementById("loader");
  if (!L) return;
  const t0 = Date.now();
  const hide = () => { L.classList.add("out"); setTimeout(() => L.remove(), 600); };
  const done = () => {
    try { sessionStorage.setItem("seen", "1"); } catch (e) {}
    setTimeout(hide, Math.max(0, 1800 - (Date.now() - t0)));
  };
  if (document.readyState === "complete") done(); else addEventListener("load", done);
  setTimeout(hide, 4500);
})();
