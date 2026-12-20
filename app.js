const $ = (selector) => document.querySelector(selector),
  app = $("#app"),
  modal = $("#modal");
const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const ico = (name, size = 19) =>
  `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${icons[name] || icons.Star}</svg>`;
const btn = (key, label, css = "", attrs = "") =>
  `<button type="button" data-a="${key}" class="${css}" ${attrs}>${label}</button>`;
const iconBtn = (key, icon, label) =>
  btn(key, ico(icon, 21), "square", `aria-label="${label}" title="${label}"`);
const art = (name = "pip") =>
  `<img class="art" src="assets/${name}.svg" alt="">`;
const badge = (
  t,
) => `<span class="badge t${t}"><svg viewBox="0 0 64 64" aria-hidden="true">
${['<path fill="#6547ed" d="M32 5l22 9v14q0 20-22 31Q10 48 10 28V14z"/><path fill="#462cc0" d="M32 5l22 9v14q0 20-22 31z"/><path fill="#fff" d="M32 16l4 9 11 1-8 7 2 10-9-5-9 5 2-10-8-7 11-1z"/>', '<path fill="#10dabc" d="M4 25l12-13h32l12 13-28 31z"/><path fill="#079886" d="M4 25h56L32 56z"/><path fill="#27e8c4" d="M19 25h26L32 56z"/><path fill="#acfff2" d="M19 25l13-13 13 13M4 25l12-13 3 13m26 0 3-13 12 13"/>', '<path fill="#ee4789" d="M5 20l15 8L32 9l12 19 15-8-7 32H12z"/><path fill="#bc215a" d="M32 9l12 19 15-8-7 23H32z"/><path fill="white" d="M32 23l7 9-7 9-7-9z"/><g fill="#ffbf47"><circle cx="6" cy="19" r="4"/><circle cx="58" cy="19" r="4"/><circle cx="32" cy="9" r="4"/></g>'][t]}
<path fill="#ffbf47" d="M51 1l2 4 4 2-4 2-2 4-2-4-4-2 4-2zM6 38l2 4 4 2-4 2-2 4-2-4-4-2 4-2z"/><path fill="currentColor" d="M55 45l2 5 4 1-4 2-2 5-1-5-5-2 5-1zM7 6l1 4 4 1-4 1-1 5-1-5-4-1 4-1z"/></svg></span>`;
const key = "qlearn-quest-v1";
function blank() {
  return {
    progress: {},
    tasks: {},
    awards: {},
    supported: {},
    mastered: {},
    pending: {},
    ready: {},
    advance: {},
    last: 1,
    reveal: 0,
    sound: true,
    mistakeSounds: true,
    contrast: false,
    motion: false,
    owned: [],
    gear: {},
    wishes: [],
    setups: [],
    nickname: "",
    portrait: "pip",
    bought: [],
    theme: 0,
  };
}
let profile = blank(),
  saved = true,
  lastSave = null,
  saveBlocked = false;

// Accept known fields only. A stale retry or missing theme must not break
// otherwise valid achievements from an older course version.
function restoreProfile(prior) {
  const result = blank();
  for (const name of ["sound", "mistakeSounds", "motion", "contrast"]) {
    if (typeof prior[name] === "boolean") result[name] = prior[name];
  }
  const validId = (n) =>
    Number.isInteger(n) && n >= 1 && n <= lessons[0].length;
  for (const name of ["last", "reveal"])
    if (validId(prior[name])) result[name] = prior[name];
  if (Array.isArray(prior.bought)) {
    result.bought = [
      ...new Set(
        prior.bought.filter(
          (i) => Number.isInteger(i) && i > 0 && i < homeThemes.length,
        ),
      ),
    ];
  }
  if (result.bought.includes(prior.theme)) result.theme = prior.theme;
  for (let id = 1; id <= lessons[0].length; id++) {
    const raw = prior.progress?.[id];
    const parts = Array.isArray(raw)
      ? [...new Set(raw.filter((i) => [0, 1, 2, 3].includes(i)))]
      : [];
    if (parts.length) result.progress[id] = parts;
    if (prior.supported?.[id] === true) result.supported[id] = true;
    if (parts.includes(3)) {
      if (prior.mastered?.[id] === true) result.mastered[id] = true;
      continue;
    }
    const queue = prior.pending?.[id];
    if (Array.isArray(queue)) {
      const valid = queue.filter(
        (item) =>
          [0, 1].includes(item?.variant) &&
          Number.isInteger(item.index) &&
          item.index >= 0 &&
          item.index < lessons[item.variant][id - 1].steps.length,
      );
      if (valid.length)
        result.pending[id] = valid.map(({ index, variant }) => ({
          index,
          variant,
        }));
    }
    const ready = prior.ready?.[id];
    if ([0, 1].includes(ready)) result.ready[id] = ready;
    // Preserve partial XP from the original 70-point scale as an advance.
    if (!prior.advance && parts.length) {
      result.advance[id] = parts.reduce((n, i) => n + [10, 20, 30, 10][i], 0);
      if (parts.includes(2)) result.ready[id] = 1;
      else if (parts.includes(1)) result.ready[id] = 0;
    } else {
      const advance = prior.advance?.[id];
      if (Number.isInteger(advance) && advance > 0 && advance <= 60)
        result.advance[id] = advance;
    }
  }
  result.tasks = checkpointList(prior.tasks);
  return result;
}
function storageNotice(message, canReload = false) {
  saved = false;
  const bar = $("#storageNotice");
  bar.hidden = false;
  bar.textContent = message + " ";
  if (canReload) {
    const reload = document.createElement("button");
    reload.textContent = "Load saved progress";
    reload.onclick = () => location.reload();
    bar.append(reload);
  }
}
function loadProfile() {
  try {
    lastSave = localStorage.getItem(key);
  } catch {
    storageNotice("Storage unavailable. This session is temporary.");
    return;
  }
  if (lastSave === null) return;
  try {
    const data = JSON.parse(lastSave);
    if (!data || typeof data !== "object" || Array.isArray(data))
      throw Error("Invalid save");
    profile = restoreProfile(data);
    // A date is optional on older saves. Only completed skills grant an award.
    paths.forEach((_, t) => {
      const date = data.awards?.[t];
      if (
        complete(t) &&
        Number.isInteger(date) &&
        date > 0 &&
        date <= 8640000000000000
      )
        profile.awards[t] = date;
    });
    rewardBook.restore(data);
    if (!data.advance) save();
  } catch {
    saveBlocked = true;
    storageNotice(
      "Unreadable save. Progress is temporary until you reset it in Settings.",
    );
  }
}
let route = "home",
  tab = 0,
  lab = null,
  autoTimer,
  returnTimer,
  toastTimer,
  speechTimer,
  ctx;
function save() {
  if (saveBlocked) return;
  try {
    // A second tab may have completed a skill or reset the profile.
    if (localStorage.getItem(key) !== lastSave) {
      saveBlocked = true;
      storageNotice(
        "Progress changed in another tab. This tab has stopped saving. Reloading discards this tab’s temporary work.",
        true,
      );
      return;
    }
    const data = JSON.stringify(profile);
    localStorage.setItem(key, data);
    lastSave = data;
    saved = true;
    $("#storageNotice").hidden = true;
  } catch {
    storageNotice("Storage unavailable. Changes in this tab are temporary.");
  }
}
const stages = ["Demonstration", "Let me try", "Challenge", "Knowledge check"];
const practiceXP = 25,
  independentXP = 100;
const progress = (id) => profile.progress[id] || [];
const done = (id) => progress(id).includes(3);
const ids = (t) =>
  lessons[0].map((_, i) => i + 1).filter((i) => pathOf(i) === t);
const count = (t) => ids(t).filter(done).length;
const complete = (t) => count(t) === ids(t).length;
const unlocked = (t) => !t || (complete(t - 1) && unlocked(t - 1));
const total = () => count(0) + count(1) + count(2);
const skillXP = (id) =>
  (done(id) ? independentXP : profile.advance[id] || 0) +
  (profile.supported[id] ? practiceXP : 0);
const xp = () => lessons[0].reduce((sum, _, i) => sum + skillXP(i + 1), 0);
const pending = (id) => profile.pending[id] || [];
const statusLabel = (id) =>
  done(id)
    ? profile.mastered[id] ? "★★★ Mastered" : "★★ Proficient"
    : pending(id).length
      ? "★ With support"
      : profile.ready[id] != null
        ? "Check ready"
        : progress(id).length
          ? "In progress"
          : "Still to try";
const scoringText =
  "Earn 100 XP and 20 coins for demonstrating a skill independently and passing its knowledge check. If you use help, finish practice for 25 XP and 5 coins, then retry just those steps on your own. Each reward is paid once.";
function payout(amount) {
  return amount
    ? `<div class="payout" role="status"><span>${ico("Zap", 20)} +${amount} XP</span><span><i>★</i> +${amount / 5} coins</span></div>`
    : "";
}
const nextId = () => lessons[0].findIndex((_, i) => !done(i + 1)) + 1;
// Old saves can have gaps from the previous diagnostic. Preserve completed
// skills, but require every earlier skill before starting a new one.
const canOpen = (id) => done(id) || id === nextId();
const skillNumber = (id) => String(id).padStart(2, "0");
const reducedMotion = () =>
  profile.motion || matchMedia("(prefers-reduced-motion: reduce)").matches;
const brand = () =>
  btn(
    "home",
    '<span class="keycap">QLearn</span> Quest',
    "brand",
    'aria-label="QLearn Quest home"',
  );
const stats = () =>
  `<div class="stats">
  ${btn("achievements", ico("Zap", 21) + ` ${xp()} XP`, "", 'title="See achievements"')}
  ${btn("achievements", ico("CircleCheck", 20) + ` ${total()} skill${total() === 1 ? "" : "s"}`, "", 'title="Skills completed"')}
  ${btn("rewards", `<i aria-hidden="true">★</i> ${coins()} coins`, "", 'title="Spend coins"')}
  </div>`;
const meter = (n, max) =>
  `<div class="meter"><div style="width:${(n / max) * 100}%"></div></div><div class="between tiny"><span>${n} / ${max} skills</span>${Math.round((n / max) * 100)}%</div>`;
const nextArrow = ico("ArrowRight", 17);
function toast(msg) {
  clearTimeout(toastTimer);
  $("#toast").textContent = msg;
  toastTimer = setTimeout(() => ($("#toast").textContent = ""), 3200);
}
function chime(
  notes = [740],
  { wave = "sine", interval = 0.085, duration = 0.35, volume = 0.075 } = {},
) {
  if (!profile.sound) return;
  try {
    ctx ??= new AudioContext();
    if (ctx.state === "suspended") ctx.resume().catch(() => {});
    const now = ctx.currentTime;
    for (const [index, frequency] of notes.entries()) {
      const start = now + index * interval;
      const tone = ctx.createOscillator();
      const level = ctx.createGain();
      tone.type = wave;
      tone.frequency.value = frequency;
      level.gain.setValueAtTime(0.0001, start);
      level.gain.exponentialRampToValueAtTime(volume, start + 0.012);
      level.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      tone.connect(level).connect(ctx.destination);
      tone.start(start);
      tone.stop(start + duration + 0.01);
    }
  } catch {
    // Visual feedback still works when Web Audio is unavailable.
  }
}

let feedbackTimer;
function clearFeedback() {
  clearTimeout(feedbackTimer);
  $("#success").replaceChildren();
  $("#mistake").replaceChildren();
}
function correctAction() {
  // A fresh child restarts the animation even on rapid consecutive clicks.
  $("#success").innerHTML = `<span>${ico("Check", 21)} Correct!</span>`;
  feedbackTimer = setTimeout(clearFeedback, 1500);
  playRewardSound(profile.gear.Sound);
  if (profile.gear.Effect && profile.gear.Effect !== "classic")
    playEffect($("#success"), profile.gear.Effect, 10);
}

function wrongAction() {
  $("#mistake").innerHTML = `<span>${ico("X", 21)} Try again!</span>`;
  feedbackTimer = setTimeout(clearFeedback, 1500);
  if (profile.mistakeSounds)
    chime([330, 247], { wave: "triangle", interval: 0.13, duration: 0.21 });
}

function stopReading() {
  clearInterval(speechTimer);
  window.speechSynthesis?.cancel();
}
function startReading(text) {
  stopReading();
  if ("speechSynthesis" in window) {
    const voice = new SpeechSynthesisUtterance(text);
    voice.lang = "en-AU";
    voice.rate = 0.92;
    voice.onerror = (e) => {
      if (!["interrupted", "canceled"].includes(e.error))
        toast(
          "Voice unavailable on this device. Follow the highlighted words.",
        );
    };
    speechSynthesis.speak(voice);
  } else toast("Voice unavailable. Follow the highlighted words.");
  let n = 0;
  const words = text.split(" ");
  speechTimer = setInterval(() => {
    const line = $(".reading");
    if (!line || n >= words.length) {
      clearInterval(speechTimer);
      return;
    }
    line.innerHTML = words
      .map((w, i) => (n === i ? "<mark>" + w + "</mark>" : w))
      .join(" ");
    n++;
  }, 420);
}
function popup(title, body, buttons = "") {
  modal.innerHTML = `<div class="between"><h2 id="dialogTitle">${title}</h2>${iconBtn("close", "X", "Close")}</div>${body}<div class="actions">${buttons}</div>`;
  if (!modal.open) modal.showModal();
}
function style() {
  document.body.classList.toggle("contrast", profile.contrast);
  document.body.classList.toggle("still", profile.motion);
  document.body.style.setProperty("--hero", homeThemes[profile.theme][2]);
  document.body.style.setProperty("--halo", homeThemes[profile.theme][3]);
  const gear = profile.gear;
  app.style.setProperty("--accent", rewardBook.get(gear.Accent)?.colour || "");
  app.style.setProperty("--pointer", rewardArt.pointerStyle(gear.Cursor));
  app.classList.toggle("customPointer", !!gear.Cursor);
  app.classList.toggle("night", !!gear.Theme);
  document.body.classList.toggle(
    "customEffect",
    !!gear.Effect && gear.Effect !== "classic",
  );
}
function render() {
  style();
  if (lab) {
    renderLab();
    return;
  }
  const nav = [
    ["home", "House", "Home"],
    ["skills", "BookOpen", "Skills"],
    ["mastery", "Target", "Mastery"],
    ["achievements", "Trophy", "Achievements"],
    ["free", "Monitor", "Practice QLearn"],
  ];
  const title = {
    home:
      total() === 30
        ? "You’re a QLearn Legend!"
        : xp()
          ? "Welcome back to QLearn Quest!"
          : "Welcome to QLearn Quest!",
    skills: "Your skills",
    mastery: "My mastery",
    achievements: "Achievements",
  }[route];
  document.title = "QLearn Quest · " + title;
  app.innerHTML = `<header><div class="wrap bar">${brand()}<nav class="top">${nav.map(([k, i, n]) => btn(k, ico(i) + n, k === route ? "active" : "", k === route ? 'aria-current="page"' : "")).join("")}</nav><div class="actions">${btn("rewards", ico("Gift") + "Rewards", "reward")}${iconBtn("settings", "Settings", "Settings")}</div></div></header>
 <main class="wrap hub"><div class="between title"><h1>${title}</h1>${stats()}</div>
 ${{ home: homePage, skills: skillPage, mastery: masteryPage, achievements: achievementsPage }[route]()}
 <footer class="between"><span>${ico("Monitor", 16)} ${saved ? "Unfinished answers save in this browser. Use fictional details and your own browser profile." : "Storage unavailable. Progress is temporary."}</span>${btn("help", "How it works " + ico("CircleHelp", 16), "link")}</footer></main>`;
}
function rewardSummary() {
  const goal = rewardBook.wishes()[0];
  const left = goal && Math.max(0, goal.price - coins());
  const personalised =
    route === "home" &&
    (profile.nickname ||
      profile.portrait !== "pip" ||
      rewardBook.items.some(
        (x) => x.category === "Profile" && rewardBook.active(x),
      ));
  if (!goal && !personalised) return "";
  const identity = personalised
    ? btn(
        "profile",
        rewardArt.identity() + ico("Pencil", 16),
        "rpEdit",
        `aria-label="Edit profile for ${esc(profile.nickname || "Learner")}"`,
      )
    : "";
  const saving = goal
    ? btn(
        "goal",
        `${ico("Target", 22)}<b>${left ? "Saving for" : "Ready to buy"} · ${goal.name}</b>
    <progress aria-label="Coins saved" max="${goal.price}" value="${coins()}"></progress>
    ${left ? left + " coins to go" : "View reward"} ${ico("ChevronRight", 18)}`,
        "rpGoal",
      )
    : "";
  return `<div class="rpSummary">${identity}${saving}</div>`;
}
function homePage() {
  const next = nextId();
  const resume = (profile.tasks[next] || xp() || progress(next).length) && next;
  const wall = profile.gear.Wallpaper;
  return `<section class="hero ${wall ? "rpScenic" : ""}" ${wall ? `data-wall="${wall}"` : ""}><div><h2>QLearn <em>Quest.</em></h2><h3>Explore. Practise. Master.</h3>
 <p>${resume ? "Up next · " + lessons[0][next - 1].title + ". Pick up where you left off in your practice school." : total() === 30 ? "You’ve completed all 30 skills. Revisit a lesson or explore the practice school." : "Start with your first QLearn skill. Complete each skill to unlock the next one."}</p>
 <div class="actions">${resume ? btn(profile.reveal === next ? "skills" : "start" + next, "Continue learning " + nextArrow, "primary") + btn("skills", "View skills " + ico("BookOpen", 17), "secondary") : total() === 30 ? btn("achievements", "View achievements " + nextArrow, "primary") + btn("free", "Practice QLearn", "secondary") : btn("start1", "Start learning " + nextArrow, "primary") + btn("diagnostic", "Try the skills check " + ico("Target", 17), "secondary")}</div></div>
 <div class="trail">${rewardArt.buddy()}</div></section>
 ${savedTasks()}
 ${rewardSummary()}
 <div class="between heading"><h2>Your pathways</h2>${btn("skills", "View all skills " + nextArrow, "link")}</div>
 <div class="grid">${paths.map(([name, desc], i) => btn("tab" + i, `<span class="pathHead">${badge(i)}<span><b>QLearn ${name}</b><span class="sub">${unlocked(i) ? desc : ico("Lock", 14) + " Unlock with " + paths[i - 1][0]}</span></span>${ico("ChevronRight")}</span>${meter(count(i), ids(i).length)}`, "card path t" + i)).join("")}</div>
 <h2 class="heading">Explore</h2><div class="grid duo">${btn("intro", art() + '<span><b>Meet Pip</b><span class="sub">New to QLearn? Start here</span></span>' + ico("ChevronRight"), "card pathHead")}${btn("free", art("map") + '<span><b>Practice QLearn</b><span class="sub">Explore freely in a simulated school</span></span>' + ico("ChevronRight"), "card pathHead")}</div>`;
}
function skillCard(id) {
  const l = lessons[0][id - 1],
    number = skillNumber(id);
  const locked = !canOpen(id),
    completed = done(id);
  const prior = skillNumber(id - 1);
  const status = locked
    ? ico("Lock", 14) + " Locked"
    : completed
      ? statusLabel(id)
      : pending(id).length
        ? "★ " + pending(id).length + " to retry"
        : profile.ready[id] != null
          ? "Check ready"
          : "Up next";
  const action = profile.tasks[id] ? "Resume" : completed
    ? "Practise again"
    : progress(id).length
      ? "Continue"
      : "Open skill";
  const attrs = locked ? "disabled" : "";
  return btn(
    "start" + id,
    `
    <span class="between">
      <span class="skillArt">${art(id % 3 === 0 ? "map" : "pip")}<i>${ico(l.icon, 17)}</i></span>
      <small class="skillState">${status}</small>
    </span>
    <b><span class="number">${number}</span> ${l.title}</b>
    <span class="sub">${l.description}</span>
    <span class="skillFoot">${locked ? ico("Lock", 16) + " Complete skill " + prior : `<span class="link">${action} ${nextArrow}</span><span>${Math.ceil(l.steps.length * 0.48 + 1)} min</span>`}</span>
    `,
    `card skill t${pathOf(id)} ${locked ? "locked" : completed ? "mastered" : "currentSkill"}`,
    attrs,
  );
}
function skillPage() {
  const open = unlocked(tab),
    next = nextId();
  const hint = complete(tab)
    ? "All skills complete. Choose any card to practise again."
    : open
      ? "Complete each skill and its knowledge check to unlock the next card."
      : "Finish QLearn " + paths[tab - 1][0] + " to unlock this pathway.";
  return `<nav class="tabs" aria-label="Pathways">${paths.map(([name], i) => btn("tab" + i, badge(i) + "QLearn " + name + (!unlocked(i) ? ico("Lock", 14) : ""), "t" + i + (i === tab ? " selected" : ""), `aria-pressed="${i === tab}"`)).join("")}</nav>
 <div class="between heading"><div><h2>QLearn ${paths[tab][0]} · ${count(tab)} / ${ids(tab).length}</h2><p>${hint}</p>
 <p>★ With support · ★★ Proficient after the check · ★★★ Mastered after a full replay without help and another passed check.</p></div>
 ${!open ? btn("tab" + pathOf(next), "Go to " + paths[pathOf(next)][0] + nextArrow, "primary") : tab === 0 && !complete(0) ? btn("diagnostic", "Skills check " + ico("Target"), "pale") : certificateButton(tab)}</div>
 <div class="grid skillGrid">${ids(tab).map(skillCard).join("")}</div>`;
}
function celebrateUnlock(card) {
  if (!card.isConnected) return;
  chime([659, 831, 988, 1319, 1661], { interval: 0.09, duration: 0.47 });
  if (reducedMotion()) return;

  // Scatter small paper pieces in mirrored arcs inside the new card.
  const burst = document.createElement("span");
  burst.className = "unlockBurst";
  burst.setAttribute("aria-hidden", "true");
  const colours = ["#6246ea", "#13c9a9", "#ffb129", "#ee4789", "#399bf5"];
  for (let i = 0; i < 18; i++) {
    const piece = document.createElement("i");
    const side = i % 2 ? 1 : -1;
    const distance = side * (38 + ((i * 43) % 122));
    const height = 28 + ((i * 31) % 77);
    piece.style.backgroundColor = colours[i % colours.length];
    piece.style.setProperty("--dx", distance + "px");
    piece.style.setProperty("--dy", -height + "px");
    piece.style.setProperty("--spin", side * (200 + i * 19) + "deg");
    piece.style.animationDelay = (i % 4) * 22 + "ms";
    burst.append(piece);
  }
  card.append(burst);
  setTimeout(() => burst.remove(), 1000);
}

function revealSkill(id) {
  const card = $('.skill[data-a="start' + id + '"]');
  if (!card || card.disabled || done(id)) return;
  profile.reveal = 0;
  save();
  const label = card.querySelector(".skillState");
  label.innerHTML = ico("Sparkles", 15) + " Unlocked!";
  card.scrollIntoView({ block: "center", behavior: "instant" });
  card.focus({ preventScroll: true });
  if (reducedMotion()) return celebrateUnlock(card);
  // The shackle swings open between 288 ms and 516 ms.
  setTimeout(() => celebrateUnlock(card), 440);
  // Keep the real button active throughout the reveal. Only the decorative
  // layer blurs, so keyboard and pointer users can start immediately.
  const veil = document.createElement("span");
  veil.className = "unlockVeil";
  veil.setAttribute("aria-hidden", "true");
  veil.innerHTML = `<svg viewBox="0 0 64 64" width="64" height="64" fill="none">
  <path class="shackle" d="M20 31V20a12 12 0 0124 0v11" stroke="currentColor" stroke-width="6" stroke-linecap="round"/>
  <rect x="11" y="26" width="42" height="32" rx="8" fill="currentColor"/>
  <path d="M32 41v6" stroke="white" stroke-width="4" stroke-linecap="round"/><circle cx="32" cy="40" r="4" fill="white"/>
 </svg>`;
  card.append(veil);
  card.classList.add("revealing");
  const clearVeil = (event) => {
    if (event.target === veil) veil.remove();
  };
  veil.addEventListener("animationend", clearVeil);
  veil.addEventListener("animationcancel", clearVeil);
}
function navigate(to, explicitTab = false) {
  if (to === "mastery") masteryFilter = 0;
  if (to === "rewards") return openRewards();
  clearTimeout(returnTimer);
  const reveal =
    to === "skills" && profile.reveal === nextId() ? profile.reveal : 0;
  if (to === "skills" && !explicitTab && reveal) tab = pathOf(reveal);
  else if (to === "skills" && !explicitTab && !lab && nextId())
    tab = pathOf(nextId());
  clearTimeout(autoTimer);
  stopReading();
  lab = null;
  sim = null;
  route = to;
  render();
  window.scrollTo(0, 0);
  if (reveal && tab === pathOf(reveal)) revealSkill(reveal);
}
function settings() {
  popup(
    "Settings",
    `<p>Changes apply on this browser.</p>${[
      ["sound", "Sound effects"],
      ["mistakeSounds", "Play a tone for mistakes"],
      ["contrast", "High contrast"],
      ["motion", "Reduce motion"],
    ]
      .map(
        ([k, l]) =>
          `<label class="switch">${l}<input type="checkbox" data-setting="${k}" ${profile[k] ? "checked" : ""}></label>`,
      )
      .join(
        "",
      )}<p class="sub">Your XP and rewards stay on this device. Unfinished lessons and quiz answers save here automatically. Use fictional details only. Discard saved tasks on Home, especially on a shared computer.</p>`,
    btn("reset", "Reset progress", "danger") + btn("close", "Done", "primary"),
  );
}
let tests = [];
function diagnostic() {
  tests = ids(0)
    .filter((id) => !done(id))
    .slice(0, 4);
  if (!tests.length) return navigate("skills");
  popup(
    "Quick skills check",
    `<p>Try your next Essentials skills in order, without the walkthrough. Pass each task and its knowledge check to unlock the next. You can stop and practise at any time.</p>${tests.map((id) => `<div class="record">${ico("Target")}${lessons[1][id - 1].title}</div>`).join("")}`,
    btn("close", "Maybe later", "secondary") +
      btn("test0", "Begin check " + nextArrow, "primary"),
  );
}
const skill = () => {
  const original = lessons[lab.variant][lab.id - 1];
  return lab.order
    ? { ...original, steps: lab.order.map(i => original.steps[i]) }
    : original;
};
const target = () => skill().steps[lab.step];
function start(id, stage = 1, test = null, practice = null) {
  clearTimeout(autoTimer);
  stopReading();
  clearTimeout(returnTimer);
  if (id && !canOpen(id)) {
    const next = nextId();
    popup(
      "Skill locked",
      `<p>Complete skill ${skillNumber(next)} · ${lessons[0][next - 1].title} to keep moving through the pathway.</p>`,
      btn("tab" + pathOf(next), "View pathway", "primary"),
    );
    return;
  }
  if (id) {
    if (profile.reveal === id) profile.reveal = 0;
    tab = pathOf(id);
    profile.last = id;
    save();
  }
  const review = stage === 2 && test === null && pending(id).length > 0;
  const variant =
    stage === 3
      ? test === null
        ? (profile.ready[id] ?? 0)
        : 1
      : stage === 2
        ? 1
        : 0;
  lab = {
    id,
    stage,
    test,
    variant,
    helped: new Set(),
    review,
    reviewCount: review ? pending(id).length : 0,
    step: 0,
    practice,
    playing: !!practice,
    hint: false,
    finished: false,
    wrong: "",
    passed: false,
  };
  sim = school(id, variant);
  if (!id) restoreQuizzes();
  if (review) prepareCheck();
  document.title = (id ? skill().title : "Practice QLearn") + " · QLearn Quest";
  renderLab();
  window.scrollTo(0, 0);
}
function markStage(i) {
  const list = (profile.progress[lab.id] ??= []);
  if (!list.includes(i)) list.push(i);
}
// Rebuild a task from fictional examples. No typed student work enters storage.
function prepareCheck() {
  const { index, variant } = pending(lab.id)[0];
  lab.variant = variant;
  lab.step = index;
  lab.hint = false;
  lab.wrong = "";
  lab.detour = null;
  lab.helped.clear();
  sim = school(lab.id, variant);
  for (const step of skill().steps.slice(0, index)) {
    if (step.value) Object.assign(sim.draft, step.value);
    simulate(step.key);
  }
}
function checkStep() {
  const queue = pending(lab.id);
  const item = queue.shift();
  if (lab.helped.has(lab.step)) {
    queue.push({ index: item.index, variant: 1 - item.variant });
    toast("Good practice! Try that step again on your own.");
  }
  if (queue.length) {
    prepareCheck();
    save();
  } else {
    delete profile.pending[lab.id];
    lab.step = skill().steps.length;
    finish();
  }
}
function finish() {
  lab.finished = true;
  lab.playing = false;
  lab.reward = 0;
  if (lab.test === null && lab.stage > 0) {
    const id = lab.id,
      before = xp();
    markStage(lab.stage);
    if (lab.helped.size && !lab.review && !done(id)) {
      profile.supported[id] = true;
      profile.pending[id] = [...lab.helped]
        .sort((a, b) => a - b)
        .map((index) => ({ index: lab.order?.[index] ?? index, variant: 1 - lab.variant }));
      // Questions about the original announcement or deadline must still
      // match the full example even if a retry uses the other subject.
      profile.ready[id] = lab.variant;
    } else {
      delete profile.pending[id];
      if (!lab.review) profile.ready[id] = lab.variant;
    }
    lab.reward = xp() - before;
    save();
  }
}
function stageBar() {
  const { id, stage, test } = lab;
  if (test !== null) return `Skills check · ${test + 1} of ${tests.length}`;
  if (!stage) return '<span class="now">Optional demo</span>';
  const order = stage === 2 || pending(id).length ? [1, 2, 3] : [1, 3];
  return order
    .map(
      (n, i) =>
        `<span class="${stage === n ? "now" : ""}">${n === stage ? i + 1 : progress(id).includes(n) ? ico("Check", 14) : i + 1} ${n === 2 && (lab.review || pending(id).length) ? "Retry steps" : stages[n]}</span>`,
    )
    .join("");
}
function currentButton() {
  return document.querySelector('[data-s="' + target()?.key + '"]');
}
function frame() {
  return `<div class="window"><div id="simulation">${simHTML()}</div></div>`;
}
function renderLab() {
  saveTask();
  clearTimeout(autoTimer);
  const { id, test, stage, step, finished, hint, playing } = lab;
  const free = !id;
  const wallet =
    stage === 0 || stage === 3
      ? ""
      : btn(
          "rewards",
          ico("Gift", 17) + `<span class="labWallet">${coins()}</span>`,
          "reward wallet",
          `aria-label="Rewards shop, ${coins()} coins" title="Rewards shop"`,
        );
  if (finished || lab.wrong) lab.folded = false;
  app.innerHTML = free
    ? `<main class="lab free"><div class="practiceBar">${btn("home", ico("ArrowLeft", 16) + " Quest")}<strong>Practice QLearn</strong><small>Fictional school · Quiz answers save here</small>${ui("role", sim.instructor ? "Student dashboard" : "Instructor dashboard")}${ui("resetSchool", "Reset school")}</div><div class="workspace">${frame()}</div></main>`
    : `<header class="labBar"><div class="bar">${brand()}${btn("skills", ico("ArrowLeft", 16) + "Skills", "back")}<div class="actions"><small>${saved ? "Task saved here" : "Temporary session"}</small>${iconBtn("sound", profile.sound ? "Volume2" : "VolumeX", "Toggle sound")}${btn("achievements", ico("Zap", 16) + xp() + " XP", "reward", `title="Achievements" aria-label="Achievements, ${xp()} XP"`)}${wallet}${iconBtn("fullscreen", document.fullscreenElement ? "Minimize" : "Maximize", "Toggle full screen")}</div></div></header>
 <main class="lab"><div class="labTitle"><h1>${skill().title}</h1><div class="stageRow">${stageBar()}</div>${stage === 3 ? "" : ui("coach", lab.folded ? "Show coach" : "Hide coach", "secondary")}</div>
 ${stage === 3 ? knowledge() : `<div class="workspace ${lab.folded ? "folded" : ""}">${frame()}${coach()}</div>`}</main>`;
  focusPanel();
  if (free || stage === 3) return;
  if (finished) {
    const area = $(".viewport");
    const result = $(".sheet .positive") || $(".sheet .note:last-child");
    if (
      result &&
      result.getBoundingClientRect().bottom >
        area.getBoundingClientRect().bottom
    )
      area.scrollTop +=
        result.getBoundingClientRect().top -
        area.getBoundingClientRect().top -
        80;
  }
  if (!finished) {
    const button = currentButton();
    if (button) {
      if (stage === 0) {
        if (target().value)
          for (const [name, value] of Object.entries(target().value)) {
            const field = $('[data-field="' + name + '"]');
            if (field) {
              field.value = value;
              field.readOnly = true;
            }
          }
        const cursor = document.createElement("span");
        cursor.className = "pointer";
        cursor.setAttribute("aria-hidden", "true");
        cursor.innerHTML = ico("MousePointer2", 27);
        button.append(cursor);
      }
      if ((stage === 0 || hint) && !lab.detour) button.classList.add("spot");
      if (target().value && !lab.detour && stage !== 0) {
        for (const name of Object.keys(target().value)) {
          const field = $('[data-field="' + name + '"]');
          if (field) field.classList.add("needs-input");
        }
      }
      const area = $(".viewport");
      const row = button.getBoundingClientRect(),
        box = area.getBoundingClientRect();
      const footer = $(".submitBar");
      const bottom =
        footer && !footer.contains(button)
          ? footer.getBoundingClientRect().top
          : box.bottom;
      if (
        area.contains(button) &&
        !button.closest(".picker") &&
        (row.bottom > bottom || row.top < box.top)
      )
        area.scrollTop += (row.top + row.bottom - box.top - bottom) / 2;
      if (target().value && $("[data-field]")) {
        const field = $("[data-field]");
        if (field.getBoundingClientRect().top < box.top)
          area.scrollTop += field.getBoundingClientRect().top - box.top - 40;
      }
    }
    if (playing)
      autoTimer = setTimeout(() => demoNext(), profile.motion ? 3500 : 2600);
  }
}
function coachEnd() {
  const { id, stage, test, review, reward } = lab;
  const demo = stage === 0,
    remaining = test === null && !demo ? pending(id).length : 0;
  const heading = demo
    ? "Demo complete"
    : remaining
      ? "Practice complete!"
      : review
        ? "Steps passed!"
        : stage === 1
          ? "Great work!"
          : "Challenge complete!";
  const message = demo
    ? "Return to your task right where you left off."
    : remaining
      ? `You used help on ${remaining} ${remaining === 1 ? "step" : "steps"}. Retry just ${remaining === 1 ? "that step" : "those steps"} on your own to earn the independent reward.`
      : "Answer one final question to finish this skill.";
  const next = demo ? 1 : remaining ? 2 : 3;
  return `<div class="end">${rewardArt.buddy()}<h2>${heading}</h2>${payout(reward)}
 <p>${message}</p>
 ${btn("stage" + next, (remaining ? "Retry " + remaining + (remaining === 1 ? " step" : " steps") : stages[next]) + nextArrow, "primary")}
 ${stage === 1 && !remaining ? btn("stage2", "Optional challenge", "pale") : ""}
 ${!review && !remaining ? btn("restart", "Replay " + ico("RotateCcw", 16), "link") : ""}</div>`;
}
function coach() {
  const {
    id,
    stage,
    step,
    finished,
    playing,
    hint,
    wrong,
    test,
    review,
    helped,
  } = lab;
  const l = skill(),
    demo = stage === 0,
    guide = stage === 1;
  const left = pending(id).length;
  const length = review ? lab.reviewCount : l.steps.length;
  const position = review ? length - left : step;
  const resume =
    guide &&
    !done(id) &&
    !step &&
    !helped.size &&
    (left || profile.ready[id] != null);
  const label =
    test !== null ? "Skills check" : review ? "Your turn" : stages[stage];
  const info = demo
    ? "Optional"
    : done(id)
      ? "Replay"
      : review
        ? "Retry"
        : stage === 2
          ? "Challenge"
          : "100 XP goal";
  const explanation = helped.has(step)
    ? "You’ll try this step again on your own."
    : review
      ? "Complete this step without help to tick it off."
      : "If you use help, you’ll retry just those steps.";
  const instruction = finished
    ? ""
    : review
      ? reviewPrompt()
      : lab.route && !findingAssignment() && !hint
        ? "Open " + courses[Number(target().key.slice(6))].name + " from the course list."
      : findingAssignment() && !hint
        ? "Open “" + courses[lab.variant].task + "” in " + courses[lab.variant].name +
          ". Try To Do, Calendar, Modules or Assignments."
      : demo || guide
        ? target().hint
        : l.goal;
  return `<aside class="coach t${pathOf(id)}"><div class="between"><strong>${label}</strong><small>${info}</small></div>
 <div class="meter"><div style="width:${(100 * position) / length}%"></div></div>
 ${
   finished
     ? coachEnd()
     : `
 <div class="coachText" aria-live="polite"><div class="coachBuddy">${rewardArt.buddy()}</div><small>${review ? "Check" : "Step"} ${position + 1} of ${length}</small>
 <h3>${demo ? "Watch " + rewardBook.voices[rewardArt.companion()][0] : review ? "On your own" : guide ? "Your turn" : "Your mission"}</h3>
 <p>${instruction}</p>
 ${demo && target().value ? note("Example · " + Object.values(target().value).map(esc).join(" / ")) : ""}
 ${hint ? note((guide ? "Look for the highlighted control. " : target().hint + " ") + (target().value ? "Try “" + Object.values(target().value).join(" / ") + "”" : "")) : ""}
 ${wrong ? note(wrong, "mistakeNote") : ""}</div>
 <div class="coachButtons">${demo ? `${btn("play", ico(playing ? "Pause" : "Play") + (playing ? "Pause" : "Resume demo"), "primary")}${btn("advance", "Next step " + nextArrow, "pale")}${btn("stage1", "Let me try " + ico("MousePointer2", 16), "link")}` : lab.detour ? btn("undo", ico("Undo2") + "Back to task", "primary") : `${test === null ? btn("hint", ico("Lightbulb") + (hint ? "Hide hint" : "Show hint"), "pale") : btn("skills", "Stop and practise", "pale")}${guide || review ? btn("show", ico("Eye") + "Show me", "secondary") : ""}${guide ? btn("demo", ico("Play") + "Watch demo", "secondary") : ""}`}
 ${resume ? btn("stage" + (left ? 2 : 3), left ? "Retry " + left + (left === 1 ? " step" : " steps") : "Resume knowledge check", "primary") : ""}
 ${btn("restart", ico("RotateCcw", 15) + (demo ? "Restart demo" : review ? "Reset step" : "Reset lab"), "link")}</div>
 ${!demo && test === null && !done(id) ? `<div class="helpNote">${explanation}</div>` : ""}`
 }</aside>`;
}
function reviewPrompt() {
  const s = target();
  if (s.key.startsWith("answer") || s.key === "true")
    return "Answer the current quiz question.";
  if (s.key === "course" + lab.variant && lab.id === 29)
    return "Find " + courses[lab.variant].name + " in All Courses.";
  const goal = {
    dash: "Return to the overview of all your subjects.",
    todo: "Find your full list of upcoming tasks.",
    courses: "Find your list of subjects using the main menu.",
    all: "Find enrolments that aren’t on your Dashboard.",
    calendar: "Find deadlines across subjects by date.",
    inbox: "Open your school messages.",
    first: "Put this card before the other courses.",
    announcements: "Find your teacher’s class updates.",
    assignments: "Find this subject’s assessment tasks.",
    modules: "Find the weekly learning sequence.",
    home: "Return to this subject’s starting page.",
    mark: "Record that you have completed this reading.",
    next: "Move to the following resource.",
    prev: "Go back one page in the lesson.",
    sheet: "Preview the worksheet.",
    download: "Save a copy of this worksheet.",
    closePreview: "Return to the list of resources.",
    news: "Read the most recent class update.",
    openTask: "Open this event’s assignment.",
    begin: "Find the submission options.",
    upload: "Use a file stored on the practice laptop.",
    choose: "Browse the laptop’s documents.",
    submit: "Hand in the work you prepared.",
    receipt: "Verify that the teacher received your work.",
    dates: "Find when this task opens and closes.",
    formats: "Check which types of file are accepted.",
    rubric: "Find the criteria your teacher will use to assess this work.",
    criterion: "Find the highest rating for Evidence.",
    addFile: "Include the supporting notes as a second attachment.",
    editor: "Open the provided Word template.",
    cloud: "Choose the submission method for a document saved to OneDrive.",
    attach: "Attach your edited document.",
    text: "Choose a way to type your response directly in QLearn.",
    bold: "Emphasise the heading with heavier text.",
    list: "Format the answer as bullet points.",
    link: "Include a clickable class resource.",
    quizzes: "Find this subject’s online tests.",
    take: "Begin your attempt.",
    nextQ: "Move on to the second question.",
    finishQuiz: "Hand in your quiz answers.",
    discussions: "Find where the class shares ideas.",
    reply: "Start a response to the class topic.",
    peer: "Respond directly to Sam’s contribution.",
    compose: "Start a new message.",
    paperclip: "Include a document in your message.",
    reader: "Find reading support for the lesson.",
    spacing: "Put more space between the words.",
    focus: "Emphasise one line at a time.",
    speak: "Listen to the lesson.",
    grades: "Find your results in this course.",
    missing: "Check the activity with no submission.",
    pending: "Find work that is waiting to be marked.",
    comments: "Read your teacher’s written comment.",
    annotation: "Find a note attached directly to your work.",
    rated: "Check your result against each assessment criterion.",
    retry: "Start a second attempt.",
    newEvent: "Create a personal study reminder.",
    account: "Open your personal settings.",
    notifications: "Find the settings for course updates.",
    requirements: "Find what you need to finish in Week 2.",
    collabs: "Find the documents your class can edit together.",
    mine: "Find where Alex should contribute.",
    versions: "Check who edited the shared document.",
    annTask: "Follow the assignment link from this announcement.",
  };
  return goal[s.key] || s.hint;
}
function knowledge() {
  const l = skill(),
    correct = (lab.id * 7 + 1) % 3;
  if (lab.passed) {
    const next = nextId(),
      award = complete(pathOf(lab.id));
    return `<div class="card check done">${badge(pathOf(lab.id))}<h2>${total() === 30 ? "QLearn Legend!" : award ? paths[pathOf(lab.id)][3] + "!" : "Skill demonstrated!"}</h2><h3>${l.title}</h3>
 ${rewardArt.reaction(5) ? `<b>${rewardArt.reaction(5)}</b>` : ""}
 <p>${l.reason}</p>${lab.repeat ? '<p class="gain">Revision complete · XP unchanged</p>' : payout(lab.reward)}
 ${(lab.unlockedRewards || []).map((x) => `<p class="rpUnlock">${ico("Gift", 17)} Unlocked · ${x.name}</p>`).join("")}
 <p class="resultSummary">${ico("CircleCheck", 17)} ${statusLabel(lab.id)} · ${skillXP(lab.id)} XP for this skill</p>
 ${award && tab < 2 ? note("QLearn " + paths[tab + 1][0] + " unlocked!", "positive") : ""}
 <div class="actions">${award && !lab.repeat ? certificateButton(tab, "Get my certificate") : ""}${lab.test !== null && lab.test + 1 < tests.length ? btn("skills", "View skills", "secondary") + btn("test" + (lab.test + 1), "Continue check " + nextArrow, "primary") : next ? btn("skills", lab.repeat ? "View skills" : "See next skill " + nextArrow, "primary") : btn("skills", "View skills", "secondary") + btn("achievements", "View achievements " + nextArrow, "primary")}</div>
 ${lab.returning ? `<div id="stayResult">Returning to skills… ${btn("stay", "Stay here", "link")}</div>` : ""}</div>`;
  }
  return `<div class="card check">${rewardArt.buddy()}<strong>Knowledge check</strong><h2>${l.question}</h2>
 ${[0, 1, 2].map((i) => btn("answer" + i, ico(lab.failed === i ? "CircleAlert" : "Circle") + l.answers[(i - correct + 3) % 3], "option" + (lab.failed === i ? " miss" : ""))).join("")}
 ${lab.failed != null ? note("Try again. " + l.reason, "mistakeNote") : ""}</div>`;
}
// Restore the context of a lesson step after a panel was dismissed.
// This never performs the assessed action or rewrites the student's work.
function showStepContext() {
  if (lab.route) {
    sim = lab.route;
    lab.route = null;
  }
  const k = target()?.key;
  if (!k) return;
  if (k === "notifications") sim.drawer = "account";
  if (k === "all") sim.drawer = "courses";
  if (k.startsWith("file")) {
    sim.picker = true;
    sim.folder = "Documents";
    sim.reopen = false;
  }
  if (k === "first" || k.startsWith("colour")) {
    const option = skill()
      .steps.slice(0, lab.step)
      .findLast((s) => s.key.startsWith("options"));
    if (option) sim.options = Number(option.key.slice(7));
  }
  if (k === "task") sim.hiddenGroups = {};
  if (k === "news") sim.unread = false;
  if (k === "saveEvent" || k.startsWith("day")) sim.newEvent = true;
  if (k.startsWith("event") || k.startsWith("day") || k === "saveEvent") {
    sim.calDate = 0;
    sim.calMode = "Month";
  }
  if (k === "openTask" && sim.event == null) sim.event = lab.variant;
  if (localNav[k]) sim.hideMenu = false;
}
function demoNext() {
  if (!lab || lab.finished) return;
  showStepContext();
  const step = target();
  if (step.value) Object.assign(sim.draft, step.value);
  act(step.key, true);
}
// Keep the catalogue in its original order for demos and targeted retries.
// Each group lists interchangeable actions. Dependencies outside it stay fixed.
const flexibleGroups = {
  2: ["courses", "calendar", "inbox"],
  4: ["colour", "first"],
  5: ["announcements", "assignments", "modules"],
  15: ["file1", "file2"],
  17: ["bold", "list", "link"],
  20: ["teacher", "paperclip", "file0"],
  21: ["spacing", "focus", "speak"],
  22: ["missing", "pending"],
  23: ["comments", "annotation", "rated"],
  26: ["notify"],
};
function flexibleRun() {
  return lab.id && !lab.review && [1, 2].includes(lab.stage);
}
function reorderAction(k) {
  const group = flexibleGroups[lab.id];
  if (!group || !flexibleRun() || k === target().key) return;
  const member = key => group.includes(key) ||
    (group.includes("notify") && key.startsWith("notify")) ||
    (group.includes("colour") && key.startsWith("colour"));
  if (!member(k) || !member(target().key)) return;
  const { steps } = skill();
  const pos = steps.findIndex((step, i) => i > lab.step && step.key === k);
  if (pos < 0) return;
  const order = lab.order ??= steps.map((_, i) => i);
  if (lab.id === 20) {
    // Keep the file picker and file together when attaching before addressing.
    if (k !== "paperclip" || target().key !== "teacher") return;
    order.splice(pos + 1, 0, order.splice(lab.step, 1)[0]);
  } else {
    [order[pos], order[lab.step]] = [order[lab.step], order[pos]];
  }
  // Help requested on the original prompt still belongs to that action.
  if (lab.helped.delete(lab.step)) lab.helped.add(lab.id === 20 ? pos + 1 : pos);
}
function findingAssignment() {
  if (!flexibleRun()) return false;
  const first = lab.id === 29 ? 2 : 0;
  const steps = skill().steps;
  return lab.step >= first && lab.step < first + 3 &&
    steps[first].key === "course" + lab.variant &&
    steps[first + 1]?.key === "assignments" && steps[first + 2]?.key === "task" &&
    (lab.id !== 29 || lab.step > first);
}
function alternateNavigation(k) {
  if (!flexibleRun()) return false;
  if (findingAssignment() && assignmentRoute(k)) return true;
  // A course may be located through the drawer, All Courses or global search.
  if (lab.step === 0 && lab.id !== 1 && /^course\d+$/.test(target().key) &&
      ["courses", "search", "all", "dash"].includes(k)) {
    lab.route ??= structuredClone(sim);
    simulate(k);
    lab.wrong = "";
    lab.hint = false;
    renderLab();
    return true;
  }
  // Course search can open the named lesson directly. Skill 27 still
  // requires the student to inspect and unlock the module.
  if ([6, 7, 8, 21].includes(lab.id) && k === "lesson" &&
      [1, 2].includes(lab.step) && sim.c === lab.variant) {
    lab.step = 3;
  }
  return false;
}
function assignmentRoute(k) {
  if (!findingAssignment()) return false;
  const course = lab.variant;
  const direct = k === "todo" + course ||
    (k === "openTask" && sim.event === course) ||
    (["task", "annTask"].includes(k) && sim.c === course);
  const exploring = ["dash", "courses", "search", "all", "todo", "calendar",
    "course" + course, "filterAll", "filter" + course, "event" + course].includes(k) ||
    (sim.c === course && ["home", "modules", "week2", "announcements",
      "news", "assignments"].includes(k));
  if (!direct && !exploring) return false;
  if (!lab.route && k === target().key) return false;
  // Remember the last standard location for hints and demonstrations.
  lab.route ??= structuredClone(sim);
  simulate(k);
  lab.wrong = "";
  lab.hint = false;
  if (direct && sim.page === "task" && sim.c === course) {
    lab.route = null;
    lab.step = lab.id === 29 ? 5 : 3;
    if (lab.step === skill().steps.length) finish();
    renderLab();
    correctAction();
  } else {
    renderLab();
  }
  return true;
}
function act(k, auto = false) {
  clearFeedback();
  if (modal.open) modal.close();
  // Returning to a dismissed panel must not consume a lesson step.
  if (
    lab.id &&
    !lab.finished &&
    !lab.detour &&
    lab.stage !== 0 &&
    lab.stage !== 3
  ) {
    if (
      sim.options == null &&
      k.startsWith("options") &&
      (target().key === "first" || target().key.startsWith("colour"))
    ) {
      showStepContext();
      if (k === "options" + sim.options) return renderLab();
      sim.options = null;
    }
    if (sim.reopen && ["choose", "paperclip", "addFile"].includes(k)) {
      sim.reopen = false;
      simulate(k);
      return renderLab();
    }
    if (
      !sim.drawer &&
      ((k === "account" && target()?.key === "notifications") ||
        (k === "courses" && target()?.key === "all"))
    ) {
      simulate(k);
      return renderLab();
    }
  }
  if (!lab.id) {
    const before = sim.page;
    const msg = simulate(k);
    if (msg) toast(msg);
    else {
      updateFrame(before === sim.page);
      if (k === "nextQ" || k === "backQ") jumpToQuestion(sim.q);
      if (sim.page === "calendar" && (k === "newEvent" || /^event\d/.test(k)))
        $(".eventDetails")?.scrollIntoView({ block: "nearest" });
    }
    return;
  }
  if (lab.finished || lab.stage === 3) {
    if (k === "localCopy" || k === "speak") simulate(k);
    else toast("Use the coach to continue or replay this activity.");
    return;
  }
  if (lab.stage === 0 && !auto) {
    toast("Choose Let me try to return to your task.");
    return;
  }
  if (lab.detour) {
    toast("Choose Back to task to try again.");
    return;
  }
  if (alternateNavigation(k)) return;
  if (flexibleRun() && k === "choose" && target().key === "addFile") k = "addFile";
  reorderAction(k);
  if (k !== target().key) {
    lab.wrong =
      "That’s a different action. Try again" +
      (lab.test === null ? " or use a hint." : ".");
    if (k.startsWith("file"))
      lab.wrong = "Check the filename and version requested. Try another file.";
    else if (k.startsWith("answer") || k === "false")
      lab.wrong = "Have another look at the question and try again.";
    else if (k === "submit")
      lab.wrong =
        target().key === "saveText"
          ? "Save your formatted draft before submitting."
          : "Check the required files or response before submitting.";
    else if (k === "teacher" && target().key === "paperclip")
      lab.wrong = "The teacher is already selected. Attach your file next.";
    else if (k === "send")
      lab.wrong = "Check the recipient and attach your draft first.";
    else if (
      k === "criterion" ||
      k === "develop" ||
      k === "clear" ||
      k === "simple"
    )
      lab.wrong =
        target().key === "criterion"
          ? "Find the Strong rating in the Evidence row."
          : "Check the next instruction. You can read the rubric without selecting a cell.";
    else if (k === "begin" && lab.id === 30)
      lab.wrong = "Inspect the rubric and edit your Word template first.";
    else if (
      ![
        "send",
        "submit",
        "post",
        "postPeer",
        "saveShared",
        "saveWord",
        "saveText",
        "saveEvent",
        "speak",
        "download",
        "localCopy",
        "finishQuiz",
      ].includes(k)
    ) {
      const old = structuredClone(sim);
      simulate(k);
      lab.detour = old;
      lab.wrong =
        "This takes you away from the current step. Go back to your task to try another action.";
    }
    renderLab();
    if (!auto) wrongAction();
    return;
  }
  const err = simulate(k);
  if (err) {
    lab.wrong = err;
    renderLab();
    if (!auto) wrongAction();
    return;
  }
  lab.wrong = "";
  lab.hint = false;
  lab.route = null;
  if (lab.review) checkStep();
  else {
    lab.step++;
    if (lab.id === 4 && k === "first" && target()?.key.startsWith("colour"))
      showStepContext();
    if (lab.step === skill().steps.length) finish();
  }
  renderLab();
  if (!auto) correctAction();
}
function updateFrame(keepScroll) {
  saveTask();
  const old = $(".viewport").scrollTop;
  $("#simulation").innerHTML = simHTML();
  $(".viewport").scrollTop = keepScroll ? old : 0;
  focusPanel();
}
function handle(k) {
  clearFeedback();
  const i = Number(k.match(/\d+$/)?.[0]);
  if (k === "close") {
    modal.close();
    return;
  }
  if (modal.open) modal.close();
  if (/^resume\d+$/.test(k)) return resumeTask(i);
  if (/^discard\d+$/.test(k)) {
    return popup("Discard this saved task?",
      "<p>This removes the unfinished attempt and its answers. Earned skills and rewards stay on this device.</p>",
      btn("close","Keep working","secondary") + btn("forget"+i,"Discard task","danger"));
  }
  if (/^forget\d+$/.test(k)) {
    delete profile.tasks[i];
    save();
    return render();
  }
  if (k.startsWith("learn") && profile.tasks[i]?.lab.finished && pending(i).length)
    return start(i, 2);
  if (/^(start|learn)\d+$/.test(k) && profile.tasks[i] && canOpen(i))
    return resumeTask(i);
  if (k.startsWith("level")) {
    masteryFilter = i;
    render();
    $('[data-a="' + k + '"]').focus({preventScroll:true});
    return;
  }
  if (k.startsWith("learn")) {
    const stage = done(i) ? 1 : pending(i).length ? 2 : profile.ready[i] != null ? 3 : 1;
    return start(i, stage);
  }
  if (k.startsWith("certificate")) return requestCertificate(i);
  if (k.startsWith("tab")) {
    tab = i;
    navigate("skills", true);
    return;
  }
  if (k.startsWith("start")) return start(i);
  if (k.startsWith("test")) {
    if (i < tests.length) return start(tests[i], 2, i);
    navigate("skills");
    return;
  }
  if (k === "stay") {
    clearTimeout(returnTimer);
    lab.returning = false;
    $("#stayResult")?.remove();
    return;
  }
  if (k.startsWith("stage")) {
    if (i === 1 && lab.practice) {
      stopReading();
      const watched = lab.finished ? lab.step : lab.step + 1;
      ({ lab, sim } = lab.practice);
      for (let n = lab.step; n < watched; n++) lab.helped.add(n);
      renderLab();
    } else {
      // Carry evidence only from this finished run into its own check.
      const independentReplay = i === 3 && done(lab.id) && lab.finished &&
        [1, 2].includes(lab.stage) && !lab.review && !lab.helped.size;
      start(lab.id, i, lab.test);
      lab.independentReplay = independentReplay;
      if (independentReplay) saveTask();
    }
    return;
  }
  if (k.startsWith("answer")) {
    if (lab.passed) return;
    if (i === (lab.id * 7 + 1) % 3) {
      if (lab.independentReplay) profile.mastered[lab.id] = true;
      lab.repeat = done(lab.id);
      lab.passed = true;
      delete profile.tasks[lab.id];
      delete profile.tasks[diagnosticSlot + lab.id];
      const before = xp();
      const lockedRewards = rewardBook.items.filter(
        (x) => x.unlock && !rewardBook.owns(x),
      );
      [1, 2, 3].forEach(markStage);
      if (!lab.repeat && complete(tab)) profile.awards[tab] = Date.now();
      lab.unlockedRewards = lockedRewards.filter(rewardBook.owns);
      delete profile.pending[lab.id];
      delete profile.ready[lab.id];
      delete profile.advance[lab.id];
      lab.reward = xp() - before;
      if (!lab.repeat) profile.reveal = nextId();
      if (
        !lab.repeat &&
        profile.reveal &&
        lab.test === null &&
        !reducedMotion()
      ) {
        lab.returning = true;
        returnTimer = setTimeout(() => navigate("skills"), 4200);
      }
      save();
    } else lab.failed = i;
    renderLab();
    if (lab.passed) correctAction();
    else wrongAction();
    return;
  }
  switch (k) {
    case "home":
    case "skills":
    case "mastery":
    case "achievements":
    case "rewards":
      navigate(k);
      break;
    case "profile":
      openRewards("profile");
      break;
    case "goal":
      openRewards(rewardBook.wishes()[0]?.id);
      break;
    case "settings":
      settings();
      break;
    case "reset":
      popup(
        "Reset this browser?",
        "<p>This removes all saved tasks, answers, QLearn Quest progress, earned certificates, settings and purchases from this browser.</p>",
        btn("close", "Cancel", "secondary") +
          btn("erase", "Reset everything", "danger"),
      );
      break;
    case "erase":
      // A confirmed reset can replace an unreadable save, but never a newer one.
      saveBlocked = false;
      profile = blank();
      tab = 0;
      save();
      navigate("home");
      break;
    case "intro":
      popup(
        "Meet Pip",
        art() +
          "<p>I’m Pip, your QLearn guide! Start with the Dashboard. I’ll show you how to find a class, hand in work and check feedback.</p><p>Try things safely here. There’s no real school login. Use fictional details and practice files only.</p>",
        btn("free", "Explore freely", "secondary") +
          btn("start1", "First skill " + nextArrow, "primary"),
      );
      break;
    case "help":
      popup(
        "How it works",
        "<p>Start with the first unlocked skill in Let me try. Use the side panel for a hint, help with one step or an optional demo. Then complete the knowledge check. </p><p>" +
          scoringText +
          " Replays never spend or duplicate XP.</p><p>Complete each pathway to unlock the next. The quick check follows the same order. Completed skills stay open for practice.</p><p>Practice QLearn is a fictional school. Your school’s menus and available tools may differ. Use Resume on Home to reopen a lesson or quiz. Unfinished lesson drafts and quiz answers are saved in this browser. Use made-up details only. Timed quizzes keep counting down while you are away.</p>",
        btn("close", "Got it", "primary"),
      );
      break;
    case "diagnostic":
      diagnostic();
      break;
    case "free":
      start(0, 0);
      break;
    case "demo":
      // The walkthrough has its own simulator so it cannot overwrite student work.
      start(lab.id, 0, null, { lab, sim });
      break;
    case "restart":
      if (lab.review && !lab.finished) {
        const used = lab.helped.has(lab.step);
        prepareCheck();
        if (used) lab.helped.add(lab.step);
        renderLab();
      } else start(lab.id, lab.stage, lab.test, lab.practice);
      break;
    case "play":
      lab.playing = !lab.playing;
      renderLab();
      break;
    case "advance":
      lab.playing = false;
      demoNext();
      break;
    case "show":
      lab.helped.add(lab.step);
      demoNext();
      break;
    case "undo":
      sim = lab.detour;
      lab.detour = null;
      lab.wrong = "";
      renderLab();
      break;
    case "hint":
      lab.helped.add(lab.step);
      lab.hint = !lab.hint;
      if (lab.hint) showStepContext();
      lab.wrong = "";
      renderLab();
      break;
    case "sound":
      profile.sound = !profile.sound;
      save();
      chime();
      renderLab();
      break;
    case "fullscreen":
      if (!document.fullscreenEnabled)
        return toast("Full screen is unavailable in this browser.");
      (document.fullscreenElement
        ? document.exitFullscreen()
        : document.documentElement.requestFullscreen()
      ).catch(() => toast("Full screen is unavailable in this browser."));
      break;
  }
}
// Return keyboard focus to the activity after a full view change.
document.addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b || b.disabled) return;
  if (b.dataset.ui) return uiAction(b.dataset.ui);
  if (b.dataset.a) handle(b.dataset.a);
  else if (b.dataset.s) act(b.dataset.s);
  if (e.detail === 0 && !b.isConnected && !modal.open && !$(".tray,.picker")) {
    const anchor =
      $(".currentSkill:focus") ||
      $(".needs-input") ||
      $(".spot") ||
      $(".end button") ||
      $(".check button") ||
      $(".labTitle h1") ||
      $("main h1") ||
      $("main");
    if (anchor) {
      if (!anchor.matches("button,input,textarea")) anchor.tabIndex = -1;
      anchor.focus({ preventScroll: true });
    }
  }
});
document.addEventListener("input", (e) => {
  const { field, setting } = e.target.dataset;
  if (field && sim) sim.draft[field] = e.target.value;
  if (sim && (field || e.target.dataset.quiz != null)) saveTask();
  if (setting) {
    profile[setting] = e.target.checked;
    save();
    style();
  }
});
document.addEventListener("fullscreenchange", () => {
  if (lab) renderLab();
});
loadProfile();
render();
