const $ = s => document.querySelector(s), $$ = s => document.querySelectorAll(s);
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
let chapter = "intro", opening;
function go(id) {
  chapter = id;
  $$(".confetti").forEach(c => c.remove());
  $$(".scene").forEach(s => s.scrollTop = 0);
  $$(".scene").forEach(s => s.classList.toggle("on", s.id === id));
  $$(".open").forEach(s => s.classList.remove("open"));
  $("#audio").pause();
}
$$("[data-go]").forEach(b => b.onclick = () => go(b.dataset.go));
$$("[data-nai]").forEach(i => i.src = CONFIG.nailong[i.dataset.nai]);
$$("[data-text]").forEach(e => e.textContent = CONFIG[e.dataset.text]);
$("#box").onclick = e => {
  if (opening) return;
  opening = true; e.currentTarget.classList.add("opening");
  setTimeout(() => burst(innerWidth / 2, innerHeight * .42), 700);
  setTimeout(() => go("menu"), 2200);
};
$$(".env").forEach(e => e.onclick = () => e.parentElement.classList.add("open"));

// Gallery
const gallery = $("#gallery"), viewer = $("#viewer"), loaded = [];
let at = 0;
function show(i) {
  const list = loaded.filter(Boolean);
  at = (i + list.length) % list.length;
  viewer.querySelector("img").src = list[at].src;
  viewer.querySelector("img").alt = list[at].caption || "Our memory";
  viewer.querySelector("p").textContent = list[at].caption;
}
CONFIG.photos.forEach((p, i) => {
  const card = document.createElement("button"), img = new Image();
  card.className = "photo"; card.setAttribute("aria-label", p.caption || "View photo " + (i + 1));
  img.alt = p.caption || "";
  img.onload = () => { loaded[i] = p; card.append(img, p.caption); };
  img.onerror = () => {
    card.classList.add("empty"); card.disabled = true;
    const note = document.createElement("span"); note.textContent = "Add " + p.src; card.append(note);
  };
  img.src = p.src;
  const view = () => { if (loaded[i]) { show(loaded.slice(0, i).filter(Boolean).length); viewer.showModal(); } };
  card.onclick = view;
  const ball = document.createElement("button"), row = [0, 1, 1, 2, 2, 3, 3, 3, 4, 4, 4, 4][i], n = [1, 2, 2, 3, 4][row], k = i - [0, 1, 3, 5, 8][row];
  ball.className = "ball"; ball.setAttribute("aria-label", "Tree photo " + (i + 1));
  ball.style.left = 50 + (k - (n - 1) / 2) * 19 + "%"; ball.style.top = [17, 31, 45, 60, 76][row] + "%";
  ball.style.backgroundImage = `url("${p.src}")`; ball.onclick = view; $("#tree").append(ball);
  gallery.append(card);
});
viewer.onclick = e => {
  if (e.target === viewer || "close" in e.target.dataset) viewer.close();
  else if (e.target.dataset.step) show(at + +e.target.dataset.step);
};
viewer.onkeydown = e => { if (e.key === "ArrowLeft") show(at - 1); if (e.key === "ArrowRight") show(at + 1); };

// Music
const a = $("#audio"), m = CONFIG.music, time = s => Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0");
if (m.title) $("#song").textContent = m.title;
if (m.artist) $("#artist").textContent = m.artist;
if (m.art) $("#art").style.backgroundImage = `url("${m.art}")`;
if (m.src) { a.src = m.src; $("#play").disabled = false; $("#note").textContent = ""; }
a.onloadedmetadata = () => { $("#dur").textContent = time(a.duration); $("#play").disabled = $("#seek").disabled = false; $("#note").textContent = ""; };
a.onerror = () => $("#note").textContent = "The song file could not be loaded. Check its path in js/config.js.";
a.ontimeupdate = () => { $("#now").textContent = time(a.currentTime); $("#seek").value = a.currentTime / a.duration * 100 || 0; };
a.onplay = a.onpause = () => { $("#play").textContent = a.paused ? "Play" : "Pause"; $("#music").classList.toggle("playing", !a.paused); };
$("#play").onclick = () => a.paused ? a.play().catch(() => $("#note").textContent = "Can’t play the song. Check that the file is at " + m.src) : a.pause();
$("#seek").oninput = e => a.currentTime = e.target.value / 100 * a.duration;
$("#vol").oninput = e => a.volume = e.target.value;

// Sky: stars, constellation, drifting light, shooting stars, fireworks
const c = $("#sky"), x = c.getContext("2d"), R = Math.random;
let w, h, sparks = [], meteors = [], last = 0;
const stars = Array.from({ length: 170 }, () => ({ x: R(), y: R(), r: R() * 1.3 + .2, p: R() * 7, s: R() * .002 + .0005 }));
const size = () => {
  const d = Math.min(devicePixelRatio, 2);
  w = innerWidth; h = innerHeight; c.width = w * d; c.height = h * d; x.setTransform(d, 0, 0, d, 0, 0);
  if (calm) draw(0);
};
function burst(px = w * (.15 + R() * .7), py = h * (.12 + R() * .35)) {
  const color = ["#1f5fa8", "#e0a93b", "#4aa3f0"][R() * 3 | 0];
  for (let i = 0; i < 70; i++) {
    const a = i / 70 * 6.283, v = 1 + R() * 2.4;
    sparks.push({ x: px, y: py, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, color });
  }
}
function dot(px, py, r, color, alpha) {
  x.globalAlpha = alpha; x.fillStyle = color; x.beginPath(); x.arc(px, py, r, 0, 7); x.fill();
}
function draw(t) {
  x.clearRect(0, 0, w, h);
  stars.forEach(s => dot((s.x * w + Math.sin(t / 900 + s.p) * 9 + w) % w, (s.y * h + t * s.s * 14) % h, s.r * 2, "#fff", .9));
  sparks = sparks.filter(p => (p.life -= .012) > 0);
  sparks.forEach(p => { p.x += p.vx; p.y += p.vy; p.vx *= .98; p.vy = p.vy * .98 + .025; dot(p.x, p.y, 3, p.color, p.life); });
}
function loop(t) {
  if (t - last > (chapter === "newyear" ? 1100 : 2600)) { burst(); last = t; }
  draw(t); requestAnimationFrame(loop);
}
addEventListener("resize", size); size();
if (!calm) requestAnimationFrame(loop);

// The deal
$("#agree").onclick = e => {
  $("#thanks").classList.add("agreed");
  e.target.textContent = "Thank you, me too ♡";
  e.target.closest(".paper").scrollTop = 0;
  $$(".confetti").forEach(c => c.remove());
  for (let i = 0; i < 60; i++) {
    const s = document.createElement("i");
    s.className = "confetti"; s.textContent = ["★", "♡", "❄", "✦", "●", "🎄", "🎁"][i % 7];
    s.style.cssText = `left:${R() * 100}%;color:hsl(${R() * 360} 80% 55%);animation-delay:${R() * 3}s;font-size:${14 + R() * 18}px`;
    document.body.append(s);
  }
};