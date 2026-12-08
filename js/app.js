// Wymaga: js/data.js (Z = strefy, T = tematy). Opcjonalnie window.IMG (obrazy inline).
const $ = id => document.getElementById(id);
const src = k => (window.IMG && IMG[k]) || `img/${k}.jpg`;
const V = new Set();
try { JSON.parse(sessionStorage.getItem("v") || "[]").forEach(i => V.add(i)); } catch (e) {}
let cur = 0, gal = [], gi = 0;

function draw(f) {
  const q = (f || "").toLowerCase();
  let h = "";
  Z.forEach(z => {
    const ts = T.map((t, i) => [t, i]).filter(([t]) => t.z == z[0] && (!q || JSON.stringify(t).toLowerCase().includes(q)));
    if (!ts.length) return;
    h += `<h2>${z[1]}</h2><p class="zd">${z[2]}</p><div class="g">` +
      ts.map(([t, i]) => `<button class="c${V.has(i) ? " v" : ""}" data-i="${i}"><b>${t.t}</b><span>${t.d}</span></button>`).join("") + "</div>";
  });
  $("mn").innerHTML = h || "<p>Nic nie znaleziono.</p>";
  $("pt").textContent = `Ukończono ${V.size} z ${T.length} tematów`;
  $("pi").style.width = V.size / T.length * 100 + "%";
}

function openTopic(i) {
  cur = i; const t = T[i]; V.add(i);
  try { sessionStorage.setItem("v", JSON.stringify([...V])); } catch (e) {}
  let h = `<button class="x" id="cl">Zamknij</button><h3>${t.t}</h3><p class="src">Źródło: ${t.s}</p>`;
  if (t.i.length) {
    h += `<div class="imgs${t.i.length == 1 ? " one" : ""}">` +
      t.i.map((k, n) => `<figure><img src="${src(k)}" data-n="${n}" alt="${t.t}"></figure>`).join("") +
      `</div><p class="src">Kliknij schemat, aby otworzyć go na pełnym ekranie. Wszystkie schematy pochodzą z dostarczonych dokumentów.</p>`;
  }
  if (t.f) h += "<h4>Szczegóły</h4><ul>" + t.f.map(x => `<li>${x}</li>`).join("") + "</ul>";
  if (t.st) h += "<h4>Krok po kroku</h4><ol>" + t.st.map(x => `<li>${x}</li>`).join("") + "</ol>";
  if (t.n) h += t.n.map(x => `<div class="w">${x}</div>`).join("");
  h += `<div class="nav"><button id="pv">← Wstecz</button><button id="nx">Dalej →</button></div>`;
  $("bx").innerHTML = h;
  $("m").classList.add("o"); $("m").scrollTop = 0;
  draw($("q").value);
}
const closeTopic = () => $("m").classList.remove("o");

function showImg(n) {
  gi = (n + gal.length) % gal.length;
  const li = $("li"); li.classList.remove("full"); li.src = src(gal[gi]);
  $("lt").textContent = `${T[cur].t} — ${gi + 1}/${gal.length}`;
  $("lp").style.display = $("ln").style.display = gal.length > 1 ? "" : "none";
}
function openLb(n) { gal = T[cur].i; $("lb").classList.add("o"); showImg(n); }
const closeLb = () => $("lb").classList.remove("o");

document.addEventListener("click", e => {
  const id = e.target.id, c = e.target.closest(".c");
  if (c) return openTopic(+c.dataset.i);
  if (id == "cl" || id == "m") return closeTopic();
  if (id == "nx") return openTopic((cur + 1) % T.length);
  if (id == "pv") return openTopic((cur + T.length - 1) % T.length);
  if (e.target.matches(".imgs img")) return openLb(+e.target.dataset.n);
  if (id == "lc" || e.target.classList.contains("lw")) return closeLb();
  if (id == "lp") return showImg(gi - 1);
  if (id == "ln") return showImg(gi + 1);
  if (id == "li") e.target.classList.toggle("full");
});
document.addEventListener("keydown", e => {
  const lb = $("lb").classList.contains("o");
  if (e.key == "Escape") return lb ? closeLb() : closeTopic();
  if (lb && e.key == "ArrowLeft") showImg(gi - 1);
  if (lb && e.key == "ArrowRight") showImg(gi + 1);
});
$("q").addEventListener("input", e => draw(e.target.value));
draw();
