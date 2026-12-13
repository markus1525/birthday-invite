/* Level 7 birthday invite: Kyle, Thu Htet, Seint (30 Nov to 1 Dec 2026) */

const firebaseConfig = {
  apiKey: "AIzaSyC_HcMA4bS1VAN6N38AvBnQotHgVGktwM8",
  authDomain: "birthday-party-19e3c.firebaseapp.com",
  databaseURL: "https://birthday-party-19e3c-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "birthday-party-19e3c",
  storageBucket: "birthday-party-19e3c.firebasestorage.app",
  messagingSenderId: "685655993872",
  appId: "1:685655993872:web:38f922d3008755670ca495"
};
const SDK = "https://www.gstatic.com/firebasejs/10.12.2/";
const START = Date.parse("2026-11-30T15:00:00+08:00");
const END = Date.parse("2026-12-01T11:30:00+08:00");
const STATUS_LABEL = { going: "Going", maybe: "Maybe", no: "Can’t make it" };
const PEOPLE = [
  { id: "kyle", name: "Kyle" },
  { id: "thuhtet", name: "Thu Htet" },
  { id: "seint", name: "Seint" }
];
const PERSON = Object.fromEntries(PEOPLE.map(p => [p.id, p]));
const N = PEOPLE.length;

document.documentElement.classList.add("js");
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
const mobile = () => innerWidth < 810;

/* ---------- helpers ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const store = {
  get(k, d = null) { try { const v = localStorage.getItem(k); return v === null ? d : v; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch { /* private mode */ } },
  del(k) { try { localStorage.removeItem(k); } catch { /* private mode */ } }
};
const rid = n => {
  const abc = "abcdefghijklmnopqrstuvwxyz0123456789";
  const a = new Uint8Array(n); crypto.getRandomValues(a);
  return Array.from(a, b => abc[b % 36]).join("");
};
const el = (tag, cls, text) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
};
const pad = n => String(n).padStart(2, "0");
const mod = (a, n) => ((a % n) + n) % n;
const avatar = name => { const a = el("span", "av", (name.trim()[0] || "?").toUpperCase()); a.setAttribute("aria-hidden", "true"); return a; };
const fmtTime = t => {
  if (!t) return "";
  const d = new Date(t), now = new Date();
  const time = d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  return d.toDateString() === now.toDateString() ? time : d.toLocaleDateString([], { day: "numeric", month: "short" }) + ", " + time;
};
const isKey = k => /^[A-Za-z0-9_-]{1,40}$/.test(k);
const token = name => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
const restart = (node, cls) => { node.classList.remove(cls); void node.offsetWidth; node.classList.add(cls); };

/* ---------- identity on this device ---------- */
const deviceId = store.get("l7.device") || (() => { const id = "g_" + rid(12); store.set("l7.device", id); return id; })();
const deviceSecret = store.get("l7.secret") || (() => { const s = rid(24); store.set("l7.secret", s); return s; })();

/* ---------- toast ---------- */
const toastEl = $("#toast"); let toastT;
function toast(msg) { toastEl.textContent = msg; toastEl.classList.add("is-on"); clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove("is-on"), 2500); }

/* ---------- status bar: clock, countdown, solid on scroll ---------- */
const clock = $("#clock"), barCount = $("#barCount"), bar = $(".bar"), deck = $(".deck");
const clockFmt = new Intl.DateTimeFormat(undefined, { hour: "2-digit", minute: "2-digit" });
(function tickClock() { clock.textContent = clockFmt.format(new Date()); setTimeout(tickClock, 60000 - (Date.now() % 60000) + 50); })();
const onScroll = () => bar.classList.toggle("is-solid", scrollY > deck.offsetHeight - bar.offsetHeight - 4);
addEventListener("scroll", onScroll, { passive: true }); onScroll();

/* ---------- countdown ---------- */
const cdText = $("#cdText"), cdSub = $("#cdSub");
const mytDate = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kuala_Lumpur", year: "numeric", month: "2-digit", day: "2-digit" });
function tick() {
  const now = Date.now();
  if (now >= START && now <= END) { cdText.textContent = "Doors are open"; cdSub.textContent = "come up to Level 7"; barCount.textContent = "Party is on"; return; }
  if (now > END) { cdText.textContent = "That’s a wrap"; cdSub.textContent = "thanks for coming"; barCount.textContent = "That’s a wrap"; return; }
  let s = Math.floor((START - now) / 1000);
  const d = Math.floor(s / 86400); s %= 86400;
  const h = Math.floor(s / 3600); s %= 3600;
  const m = Math.floor(s / 60);
  cdText.textContent = d > 0 ? `${d}d ${h}h ${pad(m)}m` : `${h}h ${pad(m)}m ${pad(s % 60)}s`;
  cdSub.textContent = "until doors open";
  /* count calendar days in Malaysia time, not 24-hour blocks: on 29 Nov after 3 PM it is still "Tomorrow" */
  const [y, mo, da] = mytDate.format(now).split("-").map(Number);
  const days = Math.round((Date.UTC(2026, 10, 30) - Date.UTC(y, mo - 1, da)) / 864e5);
  barCount.textContent = days > 1 ? `${days} days to go` : days === 1 ? "Tomorrow, 3 PM" : "Today, 3 PM";
}
tick(); setInterval(tick, 1000);

/* ================= LINEUP ================= */
const stage = $("#stage"), models = $$(".model"), pieces = $$(".piece");
const nowEl = $("#now"), nowIdx = $("#nowIdx"), nowName = $("#nowName"), liveEl = $("#liveMsg");
const autoBtn = $("#auto");
let active = 0, autoplay = !reduced, autoT = null, stageVisible = true, dragging = false, dragEnd = 0, slipHover = false;
let focusOpen = false, drawerOpen = false;

function setActive(i, quiet = false) {
  i = mod(i, N);
  if (i === active && !quiet) return;
  active = i;
  models.forEach((m, k) => {
    const o = mod(k - i + 1, N) - 1, was = +m.style.getPropertyValue("--o");
    m.classList.toggle("is-wrap", !quiet && Math.abs(o - was) > 1);
    m.style.setProperty("--o", o);
    m.classList.toggle("is-active", k === i);
    m.querySelector(".model__hit").tabIndex = k === i ? 0 : -1;
  });
  pieces.forEach((p, k) => p.setAttribute("aria-current", String(k === i)));
  const p = PEOPLE[i];
  nowIdx.textContent = pad(i + 1); nowName.textContent = p.name;
  if (!quiet) {
    liveEl.textContent = `${p.name}, birthday ${i + 1} of ${N}`;
    if (!reduced) { restart(stage, "is-glint"); restart(nowEl, "is-swap"); }
  }
  if (focusOpen) renderCard();
  schedule();
}
const next = () => setActive(active + 1);
const prev = () => setActive(active - 1);

function setAutoplay(on) { autoplay = on; autoBtn.setAttribute("aria-pressed", String(on)); deck.classList.toggle("is-playing", on); schedule(); }
function stopAuto() { if (autoplay) setAutoplay(false); }
function schedule() {
  clearTimeout(autoT);
  if (!autoplay) return;
  autoT = setTimeout(() => {
    if (stageVisible && !dragging && !document.hidden && !slipHover && !focusOpen && !drawerOpen) next();
    else schedule();
  }, 5000);
}
autoBtn.addEventListener("click", () => setAutoplay(!autoplay));
document.addEventListener("visibilitychange", () => { if (!document.hidden) schedule(); });
if ("IntersectionObserver" in window) new IntersectionObserver(es => { stageVisible = es[es.length - 1].isIntersecting; }).observe(stage);

pieces.forEach(p => p.addEventListener("click", () => { stopAuto(); setActive(+p.dataset.p); }));
$("#shop").addEventListener("click", () => openFocus());

/* drag / swipe */
let px = 0, py = 0, pid = null, intent = false;
stage.addEventListener("pointerdown", e => {
  if (focusOpen || drawerOpen || (e.pointerType === "mouse" && e.button !== 0)) return;
  px = e.clientX; py = e.clientY; pid = e.pointerId; intent = true;
});
stage.addEventListener("pointermove", e => {
  follow.move(e);
  if (e.pointerId !== pid || !intent) return;
  if (e.pointerType === "mouse" && !(e.buttons & 1)) { release(e); return; }
  const dx = e.clientX - px, dy = e.clientY - py;
  if (!dragging) {
    if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { intent = false; pid = null; return; }
    if (Math.abs(dx) > 8 && Math.abs(dx) > 1.2 * Math.abs(dy)) {
      dragging = true; deck.classList.add("is-dragging"); stopAuto();
      try { stage.setPointerCapture(e.pointerId); } catch { /* ignore */ }
    }
  }
});
function release(e) {
  if (e.pointerId !== pid) return;
  if (dragging) {
    const dx = e.clientX - px;
    if (Math.abs(dx) > 40) dx < 0 ? next() : prev();
    dragEnd = performance.now();
  }
  dragging = false; intent = false; pid = null; deck.classList.remove("is-dragging");
}
stage.addEventListener("pointerup", release);
stage.addEventListener("pointercancel", release);
stage.addEventListener("click", e => {
  if (performance.now() - dragEnd < 60) return;
  const hit = e.target.closest(".model__hit");
  if (!hit) return;
  const i = +hit.dataset.i;
  if (i === active) openFocus();
  else { stopAuto(); setActive(i); }
});
stage.addEventListener("keydown", e => {
  if (focusOpen) return;
  if (e.key === "ArrowRight") { e.preventDefault(); stopAuto(); next(); }
  else if (e.key === "ArrowLeft") { e.preventDefault(); stopAuto(); prev(); }
  else if (e.key === "Enter" && e.target === stage) { e.preventDefault(); openFocus(); }
});
document.addEventListener("keydown", e => {
  if (e.key !== "Escape") return;
  if (chatOpen) setChat(false); else if (focusOpen) closeFocus(); else if (drawerOpen) setDrawer(false);
});

/* follow cursor */
const follow = (() => {
  const node = $("#follow");
  if (!finePointer) { node.remove(); return { move() {} }; }
  deck.classList.add("has-follow");
  let tx = 0, ty = 0, x = 0, y = 0, raf = 0, on = false;
  const k = reduced ? 1 : .18;
  const loop = () => {
    x += (tx - x) * k; y += (ty - y) * k;
    node.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
    raf = Math.hypot(tx - x, ty - y) > .4 ? requestAnimationFrame(loop) : 0;
  };
  stage.addEventListener("pointerleave", () => { on = false; node.classList.remove("is-on", "is-view", "is-link"); });
  return {
    move(e) {
      if (e.pointerType !== "mouse") return;
      const r = stage.getBoundingClientRect();
      tx = e.clientX - r.left; ty = e.clientY - r.top;
      if (!on) { x = tx; y = ty; on = true; node.classList.add("is-on"); }
      const hit = e.target.closest?.(".model__hit");
      const isActive = hit && +hit.dataset.i === active;
      node.classList.toggle("is-view", !!isActive && !dragging);
      node.classList.toggle("is-link", !!hit && !isActive && !dragging);
      if (!raf) raf = requestAnimationFrame(loop);
    }
  };
})();

/* ---------- drawer ---------- */
const drawer = $("#drawer"), drawerBtn = $("#drawerBtn");
function setDrawer(open) {
  drawerOpen = open;
  deck.classList.toggle("is-drawer", open);
  drawer.setAttribute("aria-hidden", String(!open));
  drawer.inert = !open;
  drawerBtn.setAttribute("aria-expanded", String(open));
  if (open) {
    stopAuto(); if (focusOpen) closeFocus();
    if (scrollY > 2) scrollTo({ top: 0, behavior: "instant" });
    setTimeout(() => $(".drawer__item", drawer)?.focus({ preventScroll: true }), 60);
  } else if (drawer.contains(document.activeElement)) drawerBtn.focus({ preventScroll: true });
}
drawerBtn.addEventListener("click", () => setDrawer(!drawerOpen));
$("#drawerClose").addEventListener("click", () => setDrawer(false));
drawer.addEventListener("click", e => { if (e.target.closest("a")) setDrawer(false); });

/* ---------- focus: one person's card ---------- */
const focusEl = $("#focus"), focusStage = $("#focusStage"), slip = $("#slip");
let focusModel = null;
const srcFig = () => models[active].querySelector(".model__fig");
function flipFrom(fig, target) {
  const s = fig.getBoundingClientRect(), d = target.getBoundingClientRect();
  return `translate3d(${(s.left - d.left).toFixed(1)}px, ${(s.bottom - d.bottom).toFixed(1)}px, 0) scale(${(s.height / d.height).toFixed(4)})`;
}
async function openFocus() {
  if (focusOpen) return;
  focusOpen = true;
  stopAuto(); if (drawerOpen) setDrawer(false); if (chatOpen) setChat(false);
  if (scrollY > 2) scrollTo({ top: 0, behavior: "instant" });
  const p = PEOPLE[active];
  $("#focusNum").textContent = pad(active + 1) + ".";
  $("#focusName").textContent = p.name;
  focusModel?.remove();
  const r = focusStage.getBoundingClientRect();
  const h = Math.max(160, Math.min(r.height, r.width / (4 / 7)));
  const m = focusModel = el("div", "focus__model");
  m.style.setProperty("--model-h", h + "px");
  m.style.visibility = "hidden";
  const fig = el("div", "model__fig");
  fig.append(el("span", "model__shadow"));
  const src = srcFig().querySelector("img");
  const img = el("img", "model__pic"); img.src = src.getAttribute("src"); img.alt = ""; img.draggable = false;
  fig.append(img); m.append(fig); focusStage.append(m);
  /* decode the big picture before anything moves, so the growth never stalls on a blank frame */
  await Promise.race([img.decode().catch(() => {}), new Promise(res => setTimeout(res, 300))]);
  if (!focusOpen || focusModel !== m) { m.remove(); return; }
  deck.classList.add("is-focus");
  for (const n of [focusEl, slip]) { n.setAttribute("aria-hidden", "false"); n.inert = false; }
  renderCard(true);
  if (!reduced) {
    m.classList.add("is-flipping");
    m.style.transition = "none";
    m.style.transform = flipFrom(srcFig(), m);
    m.style.visibility = "";
    void m.offsetWidth;
    requestAnimationFrame(() => { m.style.transition = ""; m.style.transform = ""; });
    m.addEventListener("transitionend", () => m.classList.remove("is-flipping"), { once: true });
  } else m.style.visibility = "";
  $("#focusClose").focus({ preventScroll: true });
}
function closeFocus() {
  if (!focusOpen) return;
  const m = focusModel;
  if (m && !reduced) { m.classList.add("is-flipping"); m.style.transform = flipFrom(srcFig(), m); }
  focusOpen = false;
  deck.classList.remove("is-focus");
  const hadFocus = focusEl.contains(document.activeElement) || slip.contains(document.activeElement);
  for (const n of [focusEl, slip]) { n.setAttribute("aria-hidden", "true"); n.inert = true; }
  setTimeout(() => { m?.remove(); if (focusModel === m) focusModel = null; }, reduced ? 0 : 950);
  if (hadFocus) stage.focus({ preventScroll: true });
}
$("#focusClose").addEventListener("click", closeFocus);
focusStage.addEventListener("click", e => { if (!e.target.closest(".model__fig")) closeFocus(); });
slip.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") slipHover = true; });
slip.addEventListener("pointerleave", () => { slipHover = false; });

/* ---------- reveal and copy ---------- */
const GATED = new Set(["doorCode", "wifiPass", "giDoor", "giWifi"]);
const passOK = () => store.get("l7.rsvped") === "1" || isHost();
document.addEventListener("click", e => {
  const b = e.target.closest("button[data-action]");
  if (!b) return;
  if (GATED.has(b.dataset.target) && !passOK()) { openPass("Save your party pass first to see the door code and the wifi.", "in"); return; }
  const out = document.getElementById(b.dataset.target);
  const val = out?.dataset.value || "";
  if (!val) return;
  if (b.dataset.action === "reveal") {
    const shown = out.classList.toggle("is-shown");
    out.textContent = shown ? val : "•".repeat(val.length);
    b.textContent = shown ? "Hide" : "Show";
  } else {
    const done = () => { b.textContent = "Copied"; setTimeout(() => { b.textContent = "Copy"; }, 1400); };
    if (navigator.clipboard?.writeText) navigator.clipboard.writeText(val).then(done, () => window.prompt("Copy this:", val));
    else window.prompt("Copy this:", val);
  }
});

/* ---------- entrances ---------- */
const revealTargets = $$(".sec__head, .ticket, .rsvp, .manifest, .tabs, .panel, .amenities li, .gallery figure, .step, .fact, .rules > div, .cash, .slip--static, .foot__mark, .foot__nav");
revealTargets.forEach((t, i) => { t.dataset.reveal = ""; t.style.setProperty("--d", (i % 4) * 70 + "ms"); });
if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver(entries => entries.forEach(en => {
    if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
  }), { rootMargin: "0px 0px -8% 0px" });
  revealTargets.forEach(t => io.observe(t));
} else revealTargets.forEach(t => t.classList.add("in"));

/* ---------- getting-in row ---------- */
const steps = $("#steps"), rowBar = $("#rowBar");
const stepW = () => (steps.querySelector(".step")?.getBoundingClientRect().width || 300) + 16;
const syncBar = () => {
  const max = steps.scrollWidth - steps.clientWidth;
  rowBar.style.transform = `scaleX(${Math.max(0.12, max > 0 ? steps.scrollLeft / max : 1)})`;
};
steps.addEventListener("scroll", syncBar, { passive: true });
addEventListener("resize", syncBar);
$("#rowPrev").addEventListener("click", () => steps.scrollBy({ left: -stepW(), behavior: reduced ? "auto" : "smooth" }));
$("#rowNext").addEventListener("click", () => steps.scrollBy({ left: stepW(), behavior: reduced ? "auto" : "smooth" }));
syncBar();

/* ---------- live board tabs ---------- */
const tabs = $$('[role="tab"]');
function selectTab(tab, focus = false) {
  tabs.forEach(t => {
    const on = t === tab;
    t.setAttribute("aria-selected", String(on));
    t.tabIndex = on ? 0 : -1;
    document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
  });
  if (focus) tab.focus();
  const feed = document.getElementById(tab.getAttribute("aria-controls")).querySelector(".feed--chat");
  if (feed) feed.scrollTop = feed.scrollHeight;
}
tabs.forEach((t, i) => {
  t.addEventListener("click", () => selectTab(t));
  t.addEventListener("keydown", e => {
    let j = null;
    if (e.key === "ArrowRight") j = (i + 1) % tabs.length;
    if (e.key === "ArrowLeft") j = (i - 1 + tabs.length) % tabs.length;
    if (e.key === "Home") j = 0;
    if (e.key === "End") j = tabs.length - 1;
    if (j !== null) { e.preventDefault(); selectTab(tabs[j], true); }
  });
});

/* ---------- RSVP form + pass ---------- */
const form = $("#rsvpForm"), nameEl = $("#guestName"), noteEl = $("#guestNote"), paidEl = $("#guestPaid");
const postingAs = $("#postingAs"), cardWho = $("#cardWho");
const statusMsg = $("#rsvpStatus"), passName = $("#passName"), passStatus = $("#passStatus"), ticket = $(".ticket");
nameEl.value = store.get("l7.name") || store.get("partyName") || "";
noteEl.value = store.get("l7.note") || "";
let myStatus = null;

function paintPass() {
  const n = nameEl.value.trim();
  passName.textContent = n || "Your name here";
  passStatus.textContent = myStatus ? STATUS_LABEL[myStatus] : "Not answered yet";
  if (myStatus) { ticket.classList.add("is-stamped"); ticket.dataset.stamp = STATUS_LABEL[myStatus]; }
  else { ticket.classList.remove("is-stamped"); delete ticket.dataset.stamp; }
  postingAs.replaceChildren(); cardWho.replaceChildren();
  const link = txt => { const a = el("a", null, txt); a.href = "#pass"; a.addEventListener("click", () => closeFocus()); return a; };
  if (n) { postingAs.append("Posting as ", el("b", null, n), ". ", link("Change")); cardWho.append(n); }
  else { postingAs.append("Add your name in ", link("your pass"), " before posting."); cardWho.append(link("Add your name first")); }
}
nameEl.addEventListener("input", () => { store.set("l7.name", nameEl.value.trim()); nameEl.removeAttribute("aria-invalid"); paintPass(); });
noteEl.addEventListener("input", () => store.set("l7.note", noteEl.value.trim()));
paintPass();

function say(msg, err = false) { statusMsg.textContent = msg; statusMsg.classList.toggle("err", err); }
function requireName() {
  const n = nameEl.value.trim();
  if (n) return n;
  closeFocus();
  nameEl.setAttribute("aria-invalid", "true");
  say("Type your name first.", true);
  document.getElementById("pass").scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
  setTimeout(() => nameEl.focus({ preventScroll: true }), 500);
  return null;
}

/* ---------- confetti on Going ---------- */
function confetti() {
  if (reduced) return;
  const c = el("canvas");
  c.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:1900";
  c.width = innerWidth; c.height = innerHeight; document.body.append(c);
  const ctx = c.getContext("2d");
  const cols = ["--ink", "--muted", "--gold", "--paper"].map(token);
  const P = Array.from({ length: 140 }, () => ({
    x: c.width / 2, y: c.height * .4, vx: (Math.random() - .5) * 15, vy: -(Math.random() * 13 + 4),
    s: Math.random() * 7 + 4, r: Math.random() * Math.PI, vr: (Math.random() - .5) * .3, col: cols[Math.random() * cols.length | 0]
  }));
  let t0;
  const step = ts => {
    t0 ??= ts;
    ctx.clearRect(0, 0, c.width, c.height);
    for (const p of P) {
      p.x += p.vx; p.y += p.vy; p.vy += .35; p.vx *= .99; p.r += p.vr;
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.col; ctx.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * .6); ctx.restore();
    }
    if (ts - t0 < 2200) requestAnimationFrame(step); else c.remove();
  };
  requestAnimationFrame(step);
}

/* ---------- notifications: asked on the visitor's first tap, with the reason shown ---------- */
const notifyBtn = $("#notifyBtn"), notifyNote = $("#notifyNote");
function paintNotify() {
  if (!("Notification" in window)) { notifyBtn.hidden = true; return; }
  const p = Notification.permission;
  notifyBtn.hidden = p !== "default";
  notifyNote.textContent = p === "granted" ? "Notifications are on for this browser while the page is open."
    : p === "denied" ? "Notifications are blocked for this site in your browser settings." : "";
}
async function askNotify() {
  if (!("Notification" in window) || Notification.permission !== "default") return;
  toast("Allow notifications to hear about host updates, wishes and @mentions.");
  try { await Notification.requestPermission(); } catch { /* old Safari */ }
  paintNotify();
}
notifyBtn.addEventListener("click", askNotify);
paintNotify();
/* browsers only allow the prompt from a real tap, so the first tap anywhere asks once per visit */
if ("Notification" in window && Notification.permission === "default") {
  const first = e => {
    if (e.target.closest?.("#hostDialog, input, textarea, select")) return; // never interrupt typing
    removeEventListener("pointerup", first, true);
    askNotify();
  };
  addEventListener("pointerup", first, true);
}
let unseen = 0; const baseTitle = document.title;
document.addEventListener("visibilitychange", () => { if (!document.hidden) { unseen = 0; document.title = baseTitle; } });
function notify(title, body) {
  if (!document.hidden) return;
  unseen++; document.title = `(${unseen}) ${baseTitle}`;
  if (!("Notification" in window) || Notification.permission !== "granted") return;
  const opts = { body, icon: "icon-192.png?v=8", badge: "favicon-32.png?v=8", tag: "level7", renotify: true };
  /* phones only show notifications through the service worker; desktops accept either */
  (navigator.serviceWorker?.getRegistration() || Promise.resolve(null))
    .then(reg => (reg ? reg.showNotification(title, opts) : new Notification(title, opts)))
    .catch(() => { try { new Notification(title, opts); } catch { /* not allowed here */ } });
}
const seen = {};
function diff(path, obj, fn) {
  const keys = new Set(Object.keys(obj || {}));
  if (seen[path]) for (const k of keys) if (!seen[path].has(k)) { const it = obj[k]; if (it && it.by !== deviceId && k !== deviceId) fn(it); }
  seen[path] = keys;
}

/* ---------- birthday cards (wishes per person) ---------- */
let wishes = {};
const lines = $("#lines");
const wishList = () => Object.entries(wishes).filter(([k, v]) => isKey(k) && v && typeof v.text === "string");
const wishesFor = id => wishList().filter(([, v]) => v.to === id || !v.to || v.to === "all");
function renderCard(fresh = false) {
  const p = PEOPLE[active];
  $("#slipLook").textContent = `Card ${pad(active + 1)} — ${p.name}`;
  $("#cardText").placeholder = `Write a wish for ${p.name}`;
  $("#ctaText").textContent = `Sign ${p.name}’s card`;
  const prev = new Set($$("li[data-k]", lines).map(li => li.dataset.k));
  const list = wishesFor(p.id).sort((a, b) => (b[1].t || 0) - (a[1].t || 0));
  lines.replaceChildren();
  if (!list.length) lines.append(el("li", "line line--empty", `No wishes yet. Be the first to sign ${p.name}’s card.`));
  for (const [k, v] of list) {
    const li = el("li", "line" + (!fresh && prev.size && !prev.has(k) ? " is-new" : ""));
    li.dataset.k = k;
    li.append(el("span", "line__text", v.text),
      el("span", "line__who cap", (v.name || "Someone") + (v.to === p.id ? "" : " · to all three")),
      el("time", "line__when cap", fmtTime(v.t)));
    lines.append(li);
  }
}
function paintCounts() {
  let total = 0;
  for (const p of PEOPLE) {
    const n = wishesFor(p.id).length;
    const c = $(`[data-wcount="${p.id}"]`);
    if (c) c.textContent = n ? `${n} wish${n === 1 ? "" : "es"}` : "Sign first";
  }
  total = wishList().length;
  $('[data-meta="cards"]').textContent = total ? `${total} wish${total === 1 ? "" : "es"}` : "3 cards";
  if (focusOpen) renderCard();
}

/* ---------- host mode ---------- */
let hostKey = store.get("l7.hostKey");
const isHost = () => !!hostKey;
const paintHost = () => document.body.classList.toggle("is-host", isHost());
paintHost();

/* ---------- 3D cash scene, loaded when the chip-in section is near ---------- */
(() => {
  const host = $("#cash"), canvas = $("#cashCanvas");
  if (!("IntersectionObserver" in window) || reduced) return;
  const gl = (() => { try { const c = document.createElement("canvas"); return !!(c.getContext("webgl2") || c.getContext("webgl")); } catch { return false; } })();
  if (!gl) return;
  const io = new IntersectionObserver(async es => {
    if (!es.some(e => e.isIntersecting)) return;
    io.disconnect();
    try { const m = await import("./cash.js?v=19"); await m.mountCash(host, canvas); }
    catch (err) { console.error("Cash scene failed", err); host.classList.remove("is-3d"); }
  }, { rootMargin: "600px 0px" });
  io.observe(host);
})();

/* ---------- floating chat ---------- */
const chatFab = $("#chatFab"), chatbox = $("#chatbox"), chatIn = $("#chatboxIn"), chatFeedBox = $("#chatboxFeed");
const chatBadge = $("#chatBadge"), chatNameRow = $("#chatboxNameRow"), chatName = $("#chatboxName");
let chatOpen = false, chatSeen = +store.get("l7.chatSeen", "0") || 0, chatItems = {};
function paintChatName() { chatNameRow.hidden = !!nameEl.value.trim(); }
function markChatSeen() {
  chatSeen = Math.max(chatSeen, ...Object.values(chatItems).map(v => v?.t || 0));
  store.set("l7.chatSeen", String(chatSeen)); paintBadge();
}
function paintBadge() {
  const n = Object.values(chatItems).filter(v => v && v.by !== deviceId && (v.t || 0) > chatSeen).length;
  chatBadge.hidden = !n || chatOpen;
  chatBadge.textContent = n > 9 ? "9+" : String(n);
  chatFab.setAttribute("aria-label", n ? `Chat, ${n} new message${n === 1 ? "" : "s"}` : "Chat");
}
function setChat(open) {
  chatOpen = open;
  document.body.classList.toggle("chat-open", open);
  chatbox.setAttribute("aria-hidden", String(!open)); chatbox.inert = !open;
  chatFab.setAttribute("aria-expanded", String(open));
  if (open) {
    stopAuto(); if (focusOpen) closeFocus(); if (drawerOpen) setDrawer(false);
    paintChatName(); markChatSeen();
    chatFeedBox.scrollTop = chatFeedBox.scrollHeight;
    setTimeout(() => (chatNameRow.hidden ? chatIn : chatName).focus({ preventScroll: true }), 80);
  } else { paintBadge(); if (chatbox.contains(document.activeElement)) chatFab.focus({ preventScroll: true }); }
}
chatFab.addEventListener("click", () => setChat(!chatOpen));
$("#chatClose").addEventListener("click", () => setChat(false));
document.addEventListener("pointerdown", e => { if (chatOpen && !chatbox.contains(e.target) && !chatFab.contains(e.target)) setChat(false); });
chatName.addEventListener("input", () => { nameEl.value = chatName.value; nameEl.dispatchEvent(new Event("input", { bubbles: true })); });
$$(".emote").forEach(b => b.addEventListener("click", () => {
  const e = b.dataset.emote, a = chatIn.selectionStart ?? chatIn.value.length, z = chatIn.selectionEnd ?? a;
  if (chatIn.value.length + e.length > chatIn.maxLength) return;
  chatIn.value = chatIn.value.slice(0, a) + e + chatIn.value.slice(z);
  chatIn.focus({ preventScroll: true }); chatIn.setSelectionRange(a + e.length, a + e.length);
}));
/* stickers: the 3D party pack (img/sticker-<id>.webp); labels are printed on the art, kept here for screen readers and reply quotes */
const STICKERS = {
  cake: { label: "Happy birthday" },
  encore: { label: "Encore!" },
  paid: { label: "RM20 paid" },
  seven: { label: "Level 7" },
  cheers: { label: "Cheers" },
  omw: { label: "On my way" }
};
function stickerNode(id) {
  const st = STICKERS[id], f = el("figure", "sticker");
  const img = el("img"); img.src = `img/sticker-${id}.webp?v=1`; img.alt = ""; img.width = 136; img.height = 160;
  img.decoding = "async"; img.draggable = false;
  f.append(img, el("figcaption", "sr", st.label));
  f.setAttribute("role", "img"); f.setAttribute("aria-label", "Sticker: " + st.label);
  return f;
}
const stickerTray = $("#stickerTray"), stickerBtn = $("#stickerBtn");
for (const id of Object.keys(STICKERS)) {
  const b = el("button", "sticker-pick"); b.type = "button"; b.dataset.st = id;
  b.setAttribute("aria-label", "Send sticker: " + STICKERS[id].label);
  b.append(stickerNode(id)); b.firstChild.removeAttribute("role"); b.firstChild.removeAttribute("aria-label");
  stickerTray.append(b);
}
function setStickers(open) { stickerTray.hidden = !open; stickerBtn.setAttribute("aria-expanded", String(open)); }
stickerBtn.addEventListener("click", () => setStickers(stickerTray.hidden));

/* replies */
let replyTo = null;
const replyBar = $("#chatReply");
function setReply(rp) {
  replyTo = rp; replyBar.hidden = !rp;
  if (rp) { $("#chatReplyName").textContent = rp.n; $("#chatReplyText").textContent = rp.x; chatIn.focus({ preventScroll: true }); }
}
$("#chatReplyClose").addEventListener("click", () => { setReply(null); chatIn.focus({ preventScroll: true }); });

/* @mentions: the birthday crew first, then everyone on the guest list */
let guestNames = [];
const mentionList = $("#mentionList");
const mentionNames = () => [...new Set([...PEOPLE.map(p => p.name), ...guestNames])];
const escRx = t => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
function mentionRx() {
  const names = mentionNames().filter(Boolean).sort((a, b) => b.length - a.length).map(escRx);
  return names.length ? new RegExp("@(" + names.join("|") + ")", "gi") : null;
}
function richText(text) {
  const p = el("p", "text"), rx = mentionRx();
  if (!rx) { p.textContent = text; return p; }
  let i = 0;
  for (const m of text.matchAll(rx)) { p.append(text.slice(i, m.index), el("b", "mention", m[0])); i = m.index + m[0].length; }
  p.append(text.slice(i));
  return p;
}
const mentionsMe = text => { const n = nameEl.value.trim().toLowerCase(); return !!n && typeof text === "string" && text.toLowerCase().includes("@" + n); };
function paintMentions() {
  const pos = chatIn.selectionStart ?? chatIn.value.length;
  const m = chatIn.value.slice(0, pos).match(/(^|\s)@([^@\n]{0,20})$/);
  if (!m) { mentionList.hidden = true; return; }
  const q = m[2].toLowerCase();
  const opts = mentionNames().filter(n => n.toLowerCase().startsWith(q)).slice(0, 6);
  mentionList.replaceChildren(...opts.map(n => {
    const b = el("button", "pill pill--sm", "@" + n); b.type = "button";
    b.addEventListener("click", () => {
      const start = pos - m[2].length - 1;
      chatIn.value = chatIn.value.slice(0, start) + "@" + n + " " + chatIn.value.slice(pos);
      const c = start + n.length + 2; chatIn.focus(); chatIn.setSelectionRange(c, c); mentionList.hidden = true;
    });
    return b;
  }));
  mentionList.hidden = !opts.length;
}
chatIn.addEventListener("input", paintMentions);
chatIn.addEventListener("keydown", e => { if (e.key === "Escape" && !mentionList.hidden) { e.stopPropagation(); mentionList.hidden = true; } });
function jumpTo(k) {
  const li = isKey(k) && chatFeedBox.querySelector(`li[data-k="${k}"]`);
  if (!li) { toast("That message is no longer in the chat."); return; }
  li.scrollIntoView({ block: "center", behavior: reduced ? "auto" : "smooth" });
  restart(li, "flash");
}
$$("[data-open-chat]").forEach(b => b.addEventListener("click", () => setChat(true)));

if ("requestIdleCallback" in window) requestIdleCallback(() => ["thuhtet", "seint"].forEach(id => { new Image().src = `img/p-${id}-1000.webp`; }));

/* ---------- install as an app ---------- */
(() => {
  const btn = $("#installBtn"), tip = $("#installTip"), status = $("#installStatus");
  const standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  const supportsWebInstall = typeof Navigator.prototype.install === "function";
  let deferred;
  if (standalone) return;
  if (supportsWebInstall) btn.hidden = false;
  addEventListener("beforeinstallprompt", e => { e.preventDefault(); deferred = e; tip.hidden = true; if (!supportsWebInstall) btn.hidden = false; });
  addEventListener("appinstalled", () => { btn.hidden = true; status.textContent = "Installed. Open Level 7 from your home screen."; });
  const ua = navigator.userAgent;
  const iOS = !/Android/i.test(ua) && (/iP(hone|ad|od)/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1 && "standalone" in navigator));
  if (iOS && !supportsWebInstall) tip.hidden = false;
  btn.addEventListener("click", async () => {
    if (btn.getAttribute("aria-disabled") === "true") return;
    btn.setAttribute("aria-disabled", "true");
    try {
      if (supportsWebInstall) { await navigator.install(); status.textContent = "Installed or opened."; btn.hidden = true; }
      else if (deferred) {
        const ev = deferred; deferred = undefined;
        await ev.prompt();
        const { outcome } = await ev.userChoice;
        status.textContent = outcome === "accepted" ? "Installed. Open Level 7 from your home screen." : "Install cancelled.";
        if (!deferred) btn.hidden = true;
      }
    } catch (err) {
      status.textContent = err.name === "AbortError" ? "Install cancelled." : "Couldn’t install right now.";
      if (err.name !== "AbortError") console.error(err);
    } finally { btn.removeAttribute("aria-disabled"); }
  });
})();
if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(err => console.error("SW", err));
/* door code from the last visit, for weak signal at the venue */
(() => {
  const v = store.get("l7.door");
  if (!v) return;
  for (const d of [$("#doorCode"), $("#giDoor")]) { d.dataset.value = v; d.textContent = "•".repeat(v.length); }
  $$('[data-target="doorCode"], [data-target="giDoor"]').forEach(b => { b.hidden = false; });
})();

/* ---------- sheets: Party pass and Getting in ---------- */
const passDialog = $("#passDialog"), inDialog = $("#inDialog"), ppName = $("#ppName"), ppMsg = $("#ppMsg");
let afterPass = null, saveRsvpFn = null;
$$("dialog [data-close]").forEach(b => b.addEventListener("click", () => b.closest("dialog").close()));
if (!("closedBy" in HTMLDialogElement.prototype)) {
  const outside = (e, d) => { const r = d.getBoundingClientRect(); return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom; };
  for (const d of $$('dialog[closedby="any"]')) {
    let down = false;
    d.addEventListener("pointerdown", e => { down = outside(e, d); });
    d.addEventListener("pointerup", e => { if (down && outside(e, d)) d.close(); });
  }
}
function openPass(lead, next = null) {
  if (chatOpen) setChat(false);
  if (focusOpen) closeFocus();
  for (const d of $$("dialog[open]")) d.close();
  afterPass = next;
  $("#ppLead").textContent = lead || "Tell the crew if you’re coming. Saving your pass unlocks the way in: the door code and the wifi.";
  ppName.value = nameEl.value.trim();
  const st = form.status.value;
  for (const r of $$('input[name="ppStatus"]', passDialog)) r.checked = r.value === st;
  ppMsg.textContent = ""; ppMsg.classList.remove("err");
  passDialog.showModal();
}
function openGettingIn() {
  if (!passOK()) { openPass("Save your party pass first to see the way in: the route, the door code and the wifi.", "in"); return; }
  if (chatOpen) setChat(false);
  if (focusOpen) closeFocus();
  inDialog.showModal();
}
$("#gettingInBtn").addEventListener("click", openGettingIn);
$("#passQuick").addEventListener("submit", async e => {
  e.preventDefault();
  const n = ppName.value.trim(), st = passDialog.querySelector('input[name="ppStatus"]:checked')?.value;
  const fail = m => { ppMsg.textContent = m; ppMsg.classList.add("err"); };
  if (!n) { fail("Type your name first."); ppName.focus(); return; }
  if (!st) { fail("Pick Going, Maybe or Can’t make it."); return; }
  if (!saveRsvpFn) { fail("Can’t save right now. Check your connection and try again."); return; }
  nameEl.value = n; nameEl.dispatchEvent(new Event("input", { bubbles: true }));
  form.querySelector(`input[name="status"][value="${st}"]`).checked = true;
  const btn = $("#ppSave"); btn.disabled = true;
  try {
    if (await saveRsvpFn()) {
      const next = afterPass; afterPass = null;
      passDialog.close();
      toast("Party pass saved. The way in is unlocked.");
      if (next === "in") inDialog.showModal();
    } else fail("Couldn’t save. Check your connection and try again.");
  } finally { btn.disabled = false; }
});

/* ---------- boot the lineup ---------- */
setActive(0, true);
models.forEach(m => m.addEventListener("transitionend", e => { if (e.propertyName === "transform") m.classList.remove("is-wrap"); }));
setAutoplay(autoplay);
if (!reduced) { $("#pieces").classList.add("is-in"); }

/* ================= Firebase ================= */
const conn = $("#conn");
let db = null, fb = null;
try {
  const appMod = await import(SDK + "firebase-app.js");
  fb = await import(SDK + "firebase-database.js");
  db = fb.getDatabase(appMod.initializeApp(firebaseConfig));
  /* local testing only: http://localhost:…/?emu talks to the database emulator, never the live data */
  if (["localhost", "127.0.0.1"].includes(location.hostname) && new URLSearchParams(location.search).has("emu")) fb.connectDatabaseEmulator(db, "127.0.0.1", 9000);
} catch (e) {
  console.error("Firebase failed to load", e);
}

if (!db) {
  conn.textContent = "Offline right now.";
  $("#tally").textContent = "Can’t load the guest list";
  $$(".composer button, #rsvpSave, #cta, #chatboxForm button[type=submit]").forEach(b => { b.disabled = true; });
  $("#chatboxConn").textContent = "Offline right now";
} else {
  const TS = fb.serverTimestamp();
  const r = p => fb.ref(db, p);
  const hostUpdate = paths => fb.update(fb.ref(db), { ...paths, hostAuth: { k: hostKey, t: TS } });

  fb.onValue(r(".info/connected"), s => { conn.textContent = s.val() ? "Live now." : "Reconnecting…"; $("#chatboxConn").textContent = s.val() ? "Live now" : "Reconnecting…"; });

  /* ----- RSVP ----- */
  async function saveRsvp({ silent = false } = {}) {
    const name = requireName(); if (!name) return false;
    const status = form.status.value;
    if (!status) { say("Pick Going, Maybe or Can’t make it.", true); return false; }
    $("#rsvpSave").disabled = true;
    try {
      await fb.update(fb.ref(db), {
        ["rsvpKeys/" + deviceId]: { s: deviceSecret, t: TS },
        ["rsvps/" + deviceId]: { name, status, note: noteEl.value.trim(), paid: paidEl.checked, t: TS }
      });
      const first = myStatus !== status;
      myStatus = status; paintPass();
      if (!silent) say(status === "going" ? "Saved. You’re on the guest list. See you on Level 7!" : "Saved. Thanks for letting us know.");
      if (status === "going" && first) confetti();
      store.set("l7.rsvped", "1");
      return true;
    } catch (e) {
      console.error(e);
      say("Couldn’t save. Check your connection and try again.", true);
      return false;
    } finally { $("#rsvpSave").disabled = false; }
  }
  saveRsvpFn = () => saveRsvp({ silent: true });
  form.addEventListener("submit", e => { e.preventDefault(); saveRsvp(); });
  form.addEventListener("change", e => {
    if (e.target.name === "status" && nameEl.value.trim()) saveRsvp();
    if (e.target === paidEl && myStatus) saveRsvp({ silent: true }).then(() => say(paidEl.checked ? "Marked as paid. Thank you! The hosts will check it against the transfers." : "Payment mark removed."));
  });
  noteEl.addEventListener("change", () => { if (myStatus) saveRsvp({ silent: true }).then(() => say("Note saved.")); });
  $("#markPaidLink").addEventListener("click", () => {
    paidEl.checked = true; setTimeout(() => paidEl.focus({ preventScroll: true }), 500);
    if (myStatus) saveRsvp({ silent: true }).then(() => say("Marked as paid. Thank you!")); else say("Pick your answer, then save to mark as paid.");
  });

  const manifest = $("#manifest"), tally = $("#tally"), goingEls = $$("[data-going]");
  let lastGoing = -1;
  const payTrack = $("#payTrack"), CHIP = 20;
  function renderPayTrack(all) {
    if (!isHost()) { payTrack.hidden = true; payTrack.replaceChildren(); return; }
    const rows = Object.entries(all || {}).filter(([k, v]) => isKey(k) && v && typeof v.name === "string")
      .sort((a, b) => a[1].name.localeCompare(b[1].name));
    const paid = rows.filter(([, v]) => v.paid === true);
    const owing = rows.filter(([, v]) => v.status === "going" && v.paid !== true);
    payTrack.hidden = false;
    const sum = el("div", "paytrack__sum");
    sum.append(el("h3", "cap", "Payments · hosts only"), el("p", "paytrack__total", "RM" + paid.length * CHIP),
      el("p", "paytrack__meta", `${paid.length} paid · ${owing.length} going but not paid yet · RM${(paid.length + owing.length) * CHIP} expected`));
    sum.firstChild.id = "paytrack-title";
    const lists = el("div", "paytrack__lists");
    const list = (title, items, label, value) => {
      const col = el("div"); col.append(el("h4", "cap", title));
      if (!items.length) col.append(el("p", "paytrack__none", "Nobody."));
      for (const [k, v] of items) {
        const row = el("div", "paytrack__row"); row.append(el("span", null, v.name));
        const b = el("button", "pill pill--sm", label); b.type = "button";
        b.setAttribute("aria-label", `${label}: ${v.name}`);
        b.addEventListener("click", () => hostUpdate({ [`rsvps/${k}/paid`]: value }).then(() => toast(value ? `${v.name} marked as paid.` : `${v.name} marked as not paid.`)).catch(hostFail));
        row.append(b); col.append(row);
      }
      return col;
    };
    lists.append(list("Not paid yet", owing, "Mark paid", true), list("Paid", paid, "Undo", false));
    payTrack.replaceChildren(sum, lists);
  }
  function renderRsvps(all) {
    renderPayTrack(all);
    const by = { going: [], maybe: [], no: [] };
    for (const [k, v] of Object.entries(all || {})) if (v && by[v.status] && typeof v.name === "string") by[v.status].push([k, v]);
    for (const list of Object.values(by)) list.sort((a, b) => a[1].name.localeCompare(b[1].name));
    tally.textContent = `${by.going.length} going · ${by.maybe.length} maybe · ${by.no.length} can’t`;
    $('[data-meta="pass"]').textContent = `${by.going.length} going`;
    if (by.going.length !== lastGoing) {
      goingEls.forEach(g => { g.textContent = String(by.going.length); if (lastGoing >= 0 && !reduced) restart(g, "bump"); });
      lastGoing = by.going.length;
    }
    manifest.replaceChildren();
    for (const [key, label] of [["going", "Going"], ["maybe", "Maybe"], ["no", "Can’t make it"]]) {
      const col = el("div", "m-col m-col-" + key);
      col.append(el("h4", null, `${label} (${by[key].length})`));
      if (!by[key].length) col.append(el("p", "m-empty", key === "going" ? "Nobody yet. Be the first." : "Nobody."));
      const ul = el("ul");
      for (const [k, v] of by[key]) {
        const li = el("li", "m-item" + (k === deviceId ? " me" : ""));
        const body = el("div");
        body.append(el("div", "m-name", v.name + (k === deviceId ? " (you)" : "")));
        if (v.note) body.append(el("div", "m-note", v.note));
        li.append(avatar(v.name), body);
        if (v.paid) li.append(el("span", "m-paid", "Paid"));
        if (isHost() && isKey(k)) {
          const del = el("button", "pill pill--sm", "Remove"); del.type = "button";
          del.setAttribute("aria-label", "Remove " + v.name);
          del.addEventListener("click", () => { if (confirm(`Remove ${v.name} from the guest list?`)) hostUpdate({ ["rsvps/" + k]: null }).catch(hostFail); });
          li.append(del);
        }
        ul.append(li);
      }
      col.append(ul);
      manifest.append(col);
    }
    const mine = all?.[deviceId];
    if (mine) store.set("l7.rsvped", "1");
    if (mine) {
      myStatus = mine.status;
      const radio = form.querySelector(`input[name="status"][value="${mine.status}"]`);
      if (radio) radio.checked = true;
      paidEl.checked = !!mine.paid;
      if (!nameEl.value.trim()) nameEl.value = mine.name;
      paintPass();
    }
  }
  let lastRsvps = null, passPrompted = false;
  fb.onValue(r("rsvps"), s => {
    const v = s.val() || {}; lastRsvps = v;
    if (!passPrompted) {
      passPrompted = true;
      let asked = false; try { asked = sessionStorage.getItem("l7.passAsked") === "1"; } catch { /* private mode */ }
      if (!v[deviceId] && !passOK() && !asked) setTimeout(() => {
        if (passOK() || $("dialog[open]") || chatOpen || focusOpen) return;
        try { sessionStorage.setItem("l7.passAsked", "1"); } catch { /* private mode */ }
        openPass();
      }, 1600);
    }
    diff("rsvps", v, x => notify("New RSVP", `${x.name}: ${STATUS_LABEL[x.status] || ""}`));
    renderRsvps(v);
    guestNames = Object.values(v).map(x => (x && typeof x.name === "string" ? x.name.trim() : "")).filter(Boolean);
    renderChat();
  }, err => { console.error(err); tally.textContent = "Can’t load the guest list"; });

  /* ----- feeds ----- */
  const FEEDS = {
    announcements: { el: "#feed-updates", cnt: "#cnt-updates", newest: true, host: true, label: "New host update" },
    wishes: { el: "#feed-wishes", cnt: "#cnt-wishes", newest: true, wish: true, label: "New birthday wish" },
    songs: { el: "#feed-songs", cnt: "#cnt-songs", newest: false, songs: true, label: "New song request" }
  };
  const lastData = {};
  function renderFeed(kind, data) {
    const cfg = FEEDS[kind], list = $(cfg.el);
    const prevKeys = new Set($$("li[data-k]", list).map(li => li.dataset.k));
    const entries = Object.entries(data || {}).filter(([k, v]) => isKey(k) && v && typeof v.text === "string")
      .sort((a, b) => cfg.newest ? (b[1].t || 0) - (a[1].t || 0) : (a[1].t || 0) - (b[1].t || 0));
    const nearBottom = list.scrollHeight - list.scrollTop - list.clientHeight < 80;
    list.replaceChildren();
    entries.forEach(([k, v], i) => {
      const li = el("li", "item" + (cfg.host ? " item-host" : "") + (v.by === deviceId ? " mine" : "") + (prevKeys.size && !prevKeys.has(k) ? " new" : ""));
      li.dataset.k = k;
      if (cfg.songs) li.append(el("span", "qpos", pad(i + 1)));
      else li.append(avatar(v.name || "Hosts"));
      const body = el("div", "item-body"), head = el("div", "item-head");
      if (cfg.songs) {
        head.append(el("span", "who", v.text), el("span", "when", "asked by " + (v.name || "someone")));
        body.append(head);
      } else {
        head.append(el("span", "who", v.name || "Hosts"));
        if (cfg.wish) head.append(el("span", "to", "to " + (PERSON[v.to]?.name || "all three")));
        head.append(el("time", "when", fmtTime(v.t)));
        body.append(head, el("p", "text", v.text));
      }
      li.append(body);
      if (isHost()) {
        const b = el("button", "pill pill--sm", cfg.songs ? "Sung" : "Delete"); b.type = "button";
        b.setAttribute("aria-label", (cfg.songs ? "Mark as sung: " : "Delete: ") + v.text.slice(0, 40));
        b.addEventListener("click", () => hostUpdate({ [kind + "/" + k]: null }).catch(hostFail));
        li.append(b);
      }
      list.append(li);
    });
    $(cfg.cnt).textContent = entries.length ? String(entries.length) : "";
    if (!cfg.newest && (nearBottom || !prevKeys.size)) list.scrollTop = list.scrollHeight;
  }
  for (const [kind, cfg] of Object.entries(FEEDS)) {
    const q = cfg.limit ? fb.query(r(kind), fb.limitToLast(cfg.limit)) : r(kind);
    fb.onValue(q, s => {
      const v = s.val() || {}; lastData[kind] = v;
      diff(kind, v, x => notify(cfg.label, (x.name ? x.name + ": " : "") + x.text));
      renderFeed(kind, v);
      if (kind === "wishes") { wishes = v; paintCounts(); }
      if (kind === "songs") renderChat();
    }, err => console.error(kind, err));
  }

  async function postWish(to, text) {
    const name = requireName(); if (!name) return false;
    const k = fb.push(r("wishes")).key;
    await fb.set(r("wishes/" + k), { name, text, to, t: TS, by: deviceId });
    return true;
  }

  $$("form.composer[data-kind]").forEach(f => f.addEventListener("submit", async e => {
    e.preventDefault();
    const kind = f.dataset.kind, input = f.querySelector("input"), text = input.value.trim();
    if (!text) { input.focus(); return; }
    const btn = f.querySelector("button"); btn.disabled = true;
    try {
      if (kind === "announcements") {
        const k = fb.push(r(kind)).key;
        await hostUpdate({ ["announcements/" + k]: { name: "Hosts", text, t: TS, by: deviceId } });
      } else if (kind === "wishes") {
        if (!await postWish($("#in-wishes-to").value, text)) return;
      } else {
        const name = requireName(); if (!name) return;
        const k = fb.push(r(kind)).key;
        await fb.set(r(kind + "/" + k), { name, text, t: TS, by: deviceId });
      }
      input.value = "";
    } catch (err) {
      console.error(err);
      if (kind === "announcements") hostFail(); else toast("Couldn’t send. Try again.");
    } finally { btn.disabled = false; }
  }));

  /* ----- party chat: messages, song lines, reactions, replies, pins, typing ----- */
  const REACT = { cake: "🎂", party: "🎉", fire: "🔥", lol: "😂", heart: "❤️", clap: "👏" }; // taste-skill-ignore: reactions are the emoji themselves
  const REACT_NAME = { cake: "cake", party: "party popper", fire: "fire", lol: "laughing", heart: "heart", clap: "clapping" };
  const MIC = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/></svg>';
  let reactions = {}, pin = null, typing = {}, timeOffset = 0, chatLoaded = false;
  const RSVP_LINE = { going: "is going", maybe: "might come", no: "can’t make it" };
  const RSVP_MARK = {
    going: '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    maybe: '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 9a3 3 0 1 1 4.2 2.8c-.8.4-1.2 1-1.2 1.9V14M12 18h.01"/></svg>',
    no: '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M7 7l10 10M17 7L7 17"/></svg>'
  };
  fb.onValue(r(".info/serverTimeOffset"), snap => { timeOffset = snap.val() || 0; });
  const serverNow = () => Date.now() + timeOffset;
  const snippet = v => (v.st ? "Sticker: " + (STICKERS[v.st]?.label || "") : v.text || "").slice(0, 80);

  async function toggleReact(k, id, mine) {
    try { await fb.update(fb.ref(db), { ["rsvpKeys/" + deviceId]: { s: deviceSecret, t: TS }, [`reactions/${k}/${id}/${deviceId}`]: mine ? null : true }); }
    catch (err) { console.error(err); toast("Couldn’t react. Try again."); }
  }

  function renderChat() {
    if (!chatLoaded) return;
    const list = chatFeedBox;
    const near = list.scrollHeight - list.scrollTop - list.clientHeight < 120;
    const prev = new Set($$("li[data-k]", list).map(li => li.dataset.k));
    const msgs = Object.entries(chatItems)
      .filter(([k, v]) => isKey(k) && v && typeof v.name === "string" && (typeof v.text === "string" || STICKERS[v.st]))
      .map(([k, v]) => ({ k, v, t: v.t || 0 }));
    const songs = Object.entries(lastData.songs || {})
      .filter(([k, v]) => isKey(k) && v && typeof v.text === "string")
      .map(([k, v]) => ({ k: "song-" + k, v, t: v.t || 0, song: true }));
    const answers = Object.entries(lastRsvps || {})
      .filter(([k, v]) => isKey(k) && v && typeof v.name === "string" && RSVP_LINE[v.status])
      .map(([k, v]) => ({ k: "rsvp-" + k, v, t: v.t || 0, rsvp: true }));
    const items = [...msgs, ...songs, ...answers].sort((a, b) => a.t - b.t);
    list.replaceChildren();
    for (const it of items) {
      const { k, v } = it, fresh = prev.size && !prev.has(k);
      if (it.rsvp) {
        const li = el("li", "item item--sys item--rsvp is-" + v.status + (fresh ? " new" : "")); li.dataset.k = k;
        const mark = el("span", "sys__mark"); mark.innerHTML = RSVP_MARK[v.status];
        const body = el("p", "sys__text"); body.append(el("b", null, v.name), " ", RSVP_LINE[v.status]);
        li.append(mark, body, el("time", "when", fmtTime(v.t)));
        list.append(li); continue;
      }
      if (it.song) {
        const li = el("li", "item item--sys" + (fresh ? " new" : "")); li.dataset.k = k;
        const mark = el("span", "sys__mark"); mark.innerHTML = MIC;
        const body = el("p", "sys__text"); body.append(el("b", null, v.name || "Someone"), " queued ", el("i", null, v.text));
        li.append(mark, body, el("time", "when", fmtTime(v.t)));
        list.append(li); continue;
      }
      const li = el("li", "item" + (v.by === deviceId ? " mine" : "") + (v.by !== deviceId && mentionsMe(v.text) ? " is-mention" : "") + (pin?.k === k ? " is-pinned" : "") + (fresh ? " new" : ""));
      li.dataset.k = k;
      li.append(avatar(v.name));
      const body = el("div", "item-body"), head = el("div", "item-head");
      head.append(el("span", "who", v.name), el("time", "when", fmtTime(v.t)));
      body.append(head);
      if (v.re && isKey(v.re.k) && typeof v.re.n === "string" && typeof v.re.x === "string") {
        const q = el("button", "quote"); q.type = "button";
        q.append(el("span", "quote__who", v.re.n), el("span", "quote__text", v.re.x));
        q.setAttribute("aria-label", `Reply to ${v.re.n}: ${v.re.x}. Show that message`);
        q.addEventListener("click", () => jumpTo(v.re.k));
        body.append(q);
      }
      body.append(v.st && STICKERS[v.st] ? stickerNode(v.st) : richText(v.text));
      const rx = reactions[k] && typeof reactions[k] === "object" ? reactions[k] : {};
      const row = el("div", "reacts");
      for (const [id, emo] of Object.entries(REACT)) {
        const who = rx[id] && typeof rx[id] === "object" ? Object.keys(rx[id]).filter(x => rx[id][x] === true) : [];
        if (!who.length) continue;
        const mine = who.includes(deviceId);
        const b = el("button", "react-chip"); b.type = "button";
        b.setAttribute("aria-pressed", String(mine));
        b.setAttribute("aria-label", `${REACT_NAME[id]}, ${who.length}${mine ? ", including you. Tap to remove yours" : ". Tap to add yours"}`);
        b.append(el("span", null, emo), el("span", "react-chip__n", String(who.length)));
        b.addEventListener("click", () => toggleReact(k, id, mine));
        row.append(b);
      }
      const acts = el("div", "item-acts");
      const rb = el("button", "act", "Reply"); rb.type = "button";
      rb.addEventListener("click", () => setReply({ k, n: v.name.slice(0, 30), x: snippet(v) }));
      const pick = el("div", "react-pick"); pick.hidden = true;
      pick.setAttribute("role", "group"); pick.setAttribute("aria-label", "React to this message");
      const ab = el("button", "act", "React"); ab.type = "button"; ab.setAttribute("aria-expanded", "false");
      for (const [id, emo] of Object.entries(REACT)) {
        const mine = !!rx[id]?.[deviceId];
        const b = el("button", "react-pick__b", emo); b.type = "button";
        b.setAttribute("aria-label", (mine ? "Remove " : "React with ") + REACT_NAME[id]);
        b.addEventListener("click", () => { pick.hidden = true; ab.setAttribute("aria-expanded", "false"); toggleReact(k, id, mine); });
        pick.append(b);
      }
      ab.addEventListener("click", () => { pick.hidden = !pick.hidden; ab.setAttribute("aria-expanded", String(!pick.hidden)); });
      acts.append(rb, ab);
      if (isHost()) {
        const pinned = pin?.k === k;
        const pb = el("button", "act", pinned ? "Unpin" : "Pin"); pb.type = "button";
        pb.addEventListener("click", () => hostUpdate({ "info/pin": pinned ? null : { k, name: v.name.slice(0, 30), text: snippet(v) || "Sticker" } }).catch(hostFail));
        const xb = el("button", "act", "Delete"); xb.type = "button";
        xb.addEventListener("click", () => hostUpdate({ ["chat/" + k]: null, ["reactions/" + k]: null, ...(pinned ? { "info/pin": null } : {}) }).catch(hostFail));
        acts.append(pb, xb);
      }
      if (row.children.length) body.append(row);
      body.append(acts, pick);
      li.append(body);
      list.append(li);
    }
    $("#cnt-chat").textContent = msgs.length ? String(msgs.length) : "";
    $('[data-meta="live"]').textContent = `${msgs.length} messages · ${songs.length} songs`;
    if (near || !prev.size) list.scrollTop = list.scrollHeight;
  }

  fb.onValue(fb.query(r("chat"), fb.limitToLast(150)), snap => {
    const v = snap.val() || {};
    const before = chatLoaded ? new Set(Object.keys(chatItems)) : null;
    chatItems = v; chatLoaded = true;
    if (before) for (const [k, x] of Object.entries(v)) {
      if (before.has(k) || !x || x.by === deviceId) continue;
      const line = (x.name ? x.name + ": " : "") + (x.st ? "sent a sticker" : x.text);
      if (mentionsMe(x.text)) { notify("You were mentioned", line); if (!chatOpen) toast(`${x.name} mentioned you in the chat`); }
      else notify("New chat message", line);
    }
    renderChat();
    if (chatOpen) markChatSeen(); else paintBadge();
  }, err => console.error("chat", err));
  fb.onValue(r("reactions"), snap => { reactions = snap.val() || {}; renderChat(); }, err => console.error("reactions", err));

  /* pinned message */
  const pinBar = $("#chatPin");
  function paintPin() {
    pinBar.replaceChildren();
    if (!pin || !isKey(pin.k) || typeof pin.text !== "string") { pinBar.hidden = true; return; }
    pinBar.hidden = false;
    const b = el("button", "chatpin__body"); b.type = "button";
    b.append(el("span", "cap", "Pinned by the hosts"), el("span", "chatpin__text", `${pin.name || "Hosts"}: ${pin.text}`));
    b.addEventListener("click", () => jumpTo(pin.k));
    pinBar.append(b);
    if (isHost()) {
      const u = el("button", "pill pill--sm", "Unpin"); u.type = "button";
      u.addEventListener("click", () => hostUpdate({ "info/pin": null }).catch(hostFail));
      pinBar.append(u);
    }
  }
  fb.onValue(r("info/pin"), snap => { pin = snap.val(); paintPin(); renderChat(); });

  /* someone is typing… */
  const meTyping = r("typing/" + deviceId), typingEl = $("#chatTyping");
  fb.onDisconnect(meTyping).remove().catch(() => {});
  let typingAt = 0, typingOn = false;
  function sendTyping() {
    const n = nameEl.value.trim();
    if (!n || Date.now() - typingAt < 2500) return;
    typingAt = Date.now(); typingOn = true;
    fb.set(meTyping, { n: n.slice(0, 30), t: TS }).catch(() => {});
  }
  function stopTyping() { if (!typingOn) return; typingOn = false; typingAt = 0; fb.remove(meTyping).catch(() => {}); }
  chatIn.addEventListener("input", () => (chatIn.value.trim() ? sendTyping() : stopTyping()));
  chatIn.addEventListener("blur", stopTyping);
  function paintTyping() {
    const names = Object.entries(typing)
      .filter(([id, v]) => id !== deviceId && v && typeof v.n === "string" && serverNow() - (v.t || 0) < 7000)
      .map(([, v]) => v.n);
    typingEl.textContent = !names.length ? "" : names.length === 1 ? `${names[0]} is typing…`
      : names.length === 2 ? `${names[0]} and ${names[1]} are typing…` : "Several people are typing…";
  }
  fb.onValue(r("typing"), snap => { typing = snap.val() || {}; paintTyping(); });
  setInterval(paintTyping, 2000);

  /* sending: text or sticker, optionally as a reply */
  async function sendChat(extra) {
    const name = nameEl.value.trim();
    if (!name) { chatNameRow.hidden = false; chatName.placeholder = "Type your name to chat"; chatName.focus(); return false; }
    const k = fb.push(r("chat")).key;
    const msg = { name, t: TS, by: deviceId, ...extra };
    if (replyTo) msg.re = replyTo;
    await fb.set(r("chat/" + k), msg);
    setReply(null); stopTyping(); chatNameRow.hidden = true;
    chatFeedBox.scrollTop = chatFeedBox.scrollHeight;
    return true;
  }
  $("#chatboxForm").addEventListener("submit", async e => {
    e.preventDefault();
    const text = chatIn.value.trim();
    if (!text && nameEl.value.trim()) { chatIn.focus(); return; }
    const btn = e.currentTarget.querySelector("button[type=submit]"); btn.disabled = true;
    try { if (await sendChat({ text: text || "👋" })) { chatIn.value = ""; mentionList.hidden = true; chatIn.focus({ preventScroll: true }); } } // taste-skill-ignore: a wave is the message when the box is empty
    catch (err) { console.error(err); toast("Couldn’t send. Try again."); }
    finally { btn.disabled = false; }
  });
  stickerTray.addEventListener("click", async e => {
    const b = e.target.closest(".sticker-pick"); if (!b) return;
    try { if (await sendChat({ st: b.dataset.st })) setStickers(false); }
    catch (err) { console.error(err); toast("Couldn’t send the sticker. Try again."); }
  });

  /* ----- sign the card ----- */
  const cardForm = $("#cardForm"), cardText = $("#cardText"), cardMsg = $("#msg"), cta = $("#cta");
  cardText.addEventListener("keydown", e => {
    if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); cardForm.requestSubmit(); }
  });
  cardForm.addEventListener("submit", async e => {
    e.preventDefault();
    const text = cardText.value.trim();
    if (!text) { cardMsg.textContent = "Write a few words first."; cardText.focus(); return; }
    const p = PEOPLE[active];
    cta.disabled = true; cardMsg.textContent = "";
    try {
      if (await postWish(p.id, text)) { cardText.value = ""; toast(`Wish added to ${p.name}’s card.`); lines.scrollTop = 0; }
    } catch (err) {
      console.error(err); cardMsg.textContent = "Couldn’t sign the card. Check your connection and try again.";
    } finally { cta.disabled = false; }
  });

  /* ----- door code (host-set) ----- */
  const door = $("#doorCode");
  const doorBtns = $$('[data-target="doorCode"], [data-target="giDoor"]');
  fb.onValue(r("info/door"), s => {
    const v = s.val();
    if (typeof v === "string" && v) store.set("l7.door", v); else store.del("l7.door");
    for (const d of [door, $("#giDoor")]) {
      if (typeof v === "string" && v) { d.dataset.value = v; d.classList.remove("is-shown"); d.textContent = "•".repeat(v.length); }
      else { d.dataset.value = ""; d.textContent = "Posted by the hosts before check-in"; }
    }
    doorBtns.forEach(b => { b.hidden = !(typeof v === "string" && v); if (b.dataset.action === "reveal") b.textContent = "Show"; });
  });
  $("#doorForm").addEventListener("submit", e => {
    e.preventDefault();
    const v = $("#doorInput").value.trim();
    hostUpdate({ "info/door": v || null }).then(() => { $("#doorInput").value = ""; toast("Door code saved."); }).catch(hostFail);
  });

  /* ----- host dialog ----- */
  const dlg = $("#hostDialog"), hostStatus = $("#hostStatus");
  function hostFail() {
    alert("Host key was not accepted. Turn host mode on again from the footer.");
    hostKey = null; store.del("l7.hostKey"); paintHost(); rerenderAll();
  }
  function rerenderAll() {
    if (lastRsvps) renderRsvps(lastRsvps);
    for (const k of Object.keys(FEEDS)) if (lastData[k]) renderFeed(k, lastData[k]);
    renderChat(); paintPin(); if (lastRsvps) renderPayTrack(lastRsvps);
  }
  $("#hostBtn").addEventListener("click", () => {
    if (isHost()) {
      if (confirm("Leave host mode on this device?")) { hostKey = null; store.del("l7.hostKey"); paintHost(); rerenderAll(); }
      return;
    }
    hostStatus.textContent = ""; $("#hostKey").value = ""; dlg.showModal();
  });
  $("#hostSubmit").addEventListener("click", async e => {
    e.preventDefault();
    const k = $("#hostKey").value.trim();
    if (!k) { hostStatus.textContent = "Enter the host key."; return; }
    hostStatus.textContent = "Checking…";
    try {
      await fb.set(r("hostAuth"), { k, t: TS });
      hostKey = k; store.set("l7.hostKey", k); paintHost(); rerenderAll();
      dlg.close("ok"); toast("Host mode on.");
    } catch {
      hostStatus.textContent = "That key didn’t work.";
    }
  });
  $("#hostCancel").addEventListener("click", () => dlg.close());
  dlg.addEventListener("close", () => { dlg.returnValue = ""; });
}
