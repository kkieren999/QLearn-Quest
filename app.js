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
    last: 1,
    sound: true,
    contrast: false,
    motion: false,
    bought: [],
    theme: 0,
  };
}
let profile = blank(),
  saved = true;
try {
  Object.assign(profile, JSON.parse(localStorage.getItem(key)) || {});
} catch {
  saved = false;
}
let route = "home",
  tab = 0,
  lab = null,
  autoTimer,
  toastTimer,
  speechTimer,
  ctx;
function save() {
  try {
    localStorage.setItem(key, JSON.stringify(profile));
  } catch {
    saved = false;
    toast("Storage is unavailable. Progress will only last until you leave.");
  }
}
const stages = ["Demonstration", "Let me try", "Challenge", "Knowledge check"],
  points = [10, 20, 30, 10];
const progress = (id) => profile.progress[id] || [];
const done = (id) => progress(id).includes(3);
const ids = (t) =>
  lessons[0].map((_, i) => i + 1).filter((i) => pathOf(i) === t);
const count = (t) => ids(t).filter(done).length;
const complete = (t) => count(t) === ids(t).length;
const unlocked = (t) => !t || complete(t - 1);
const total = () => count(0) + count(1) + count(2);
const xp = () =>
  Object.values(profile.progress).reduce(
    (sum, a) => sum + a.reduce((s, i) => s + points[i], 0),
    0,
  );
const nextId = () => lessons[0].findIndex((_, i) => !done(i + 1)) + 1;
const shop = [
  ["Lilac trail", 0, "#efebff", "#d7cdff"],
  ["Ocean breeze", 20, "#dcf8ff", "#9fe4fb"],
  ["Mint meadow", 40, "#ddfaf0", "#95efd5"],
  ["Peach sunrise", 60, "#fff0df", "#ffd499"],
  ["Berry skies", 90, "#ffe7f4", "#ffbedd"],
  ["Golden hour", 90, "#fff5ce", "#ffe07f"],
];
const coins = () =>
  total() * 10 - profile.bought.reduce((sum, i) => sum + shop[i][1], 0);
const brand = () =>
  btn(
    "home",
    '<span class="keycap">QLearn</span> Quest',
    "brand",
    'aria-label="QLearn Quest home"',
  );
const stats = () =>
  `<div class="stats"><span>${ico("Zap", 21)} ${xp()} XP</span><span>${ico("CircleCheck", 20)} ${total()} skill${total() === 1 ? "" : "s"}</span><span><i>★</i> ${coins()} coins</span></div>`;
const meter = (n, max) =>
  `<div class="meter"><div style="width:${(n / max) * 100}%"></div></div><div class="between tiny"><span>${n} / ${max} skills</span>${Math.round((n / max) * 100)}%</div>`;
const nextArrow = ico("ArrowRight", 17);
function toast(msg) {
  clearTimeout(toastTimer);
  $("#toast").textContent = msg;
  toastTimer = setTimeout(() => ($("#toast").textContent = ""), 3200);
}
function chime() {
  if (!profile.sound) return;
  try {
    ctx ??= new AudioContext();
    const osc = ctx.createOscillator(),
      gain = ctx.createGain();
    osc.connect(gain).connect(ctx.destination);
    osc.frequency.value = 740;
    gain.gain.value = 0.06;
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.22);
    osc.start();
    osc.stop(ctx.currentTime + 0.24);
  } catch {}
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
  document.body.style.setProperty("--hero", shop[profile.theme][2]);
  document.body.style.setProperty("--halo", shop[profile.theme][3]);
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
    achievements: "Your achievements",
    rewards: "Rewards shop",
  }[route];
  document.title = "QLearn Quest · " + title;
  app.innerHTML = `<header><div class="wrap bar">${brand()}<nav class="top">${nav.map(([k, i, n]) => btn(k, ico(i) + n, k === route ? "active" : "", k === route ? 'aria-current="page"' : "")).join("")}</nav><div class="actions">${btn("rewards", ico("Gift") + "Rewards", "reward")}${iconBtn("settings", "Settings", "Settings")}</div></div></header>
 <main class="wrap hub"><div class="between title"><h1>${title}</h1>${stats()}</div>
 ${{ home: homePage, skills: skillPage, achievements: achievementsPage, rewards: shopPage }[route]()}
 <footer class="between"><span>${ico("Monitor", 16)} ${saved ? "Progress saves automatically. Use the same device and browser profile next time." : "Storage unavailable. Progress is temporary."}</span>${btn("help", "How it works " + ico("CircleHelp", 16), "link")}</footer></main>`;
}
function homePage() {
  const resume = xp() && nextId();
  const next =
    !done(profile.last) && unlocked(pathOf(profile.last))
      ? profile.last
      : nextId();
  return `<section class="hero"><div><h2>QLearn <em>Quest.</em></h2><h3>Explore. Practise. Master.</h3>
 <p>${resume ? "Up next · " + lessons[0][next - 1].title + ". Pick up where you left off in your practice school." : total() === 30 ? "You’ve mastered all 30 skills. Revisit a lesson or explore the practice school." : "Try a quick skills check or start with the basics in a simulated QLearn classroom."}</p>
 <div class="actions">${resume ? btn("start" + next, "Continue learning " + nextArrow, "primary") + btn("skills", "View skills " + ico("BookOpen", 17), "secondary") : total() === 30 ? btn("achievements", "View achievements " + nextArrow, "primary") + btn("free", "Practice QLearn", "secondary") : btn("diagnostic", "Try the skills check " + nextArrow, "primary") + btn("start1", "Start learning " + ico("BookOpen", 17), "secondary")}</div></div>
 <div class="trail">${art()}</div></section>
 <div class="between heading"><h2>Your pathways</h2>${btn("skills", "View all skills " + nextArrow, "link")}</div>
 <div class="grid">${paths.map(([name, desc], i) => btn("tab" + i, `<span class="pathHead">${badge(i)}<span><b>QLearn ${name}</b><span class="sub">${unlocked(i) ? desc : ico("Lock", 14) + " Unlock with " + paths[i - 1][0]}</span></span>${ico("ChevronRight")}</span>${meter(count(i), ids(i).length)}`, "card path t" + i)).join("")}</div>
 <h2 class="heading">Explore</h2><div class="grid duo">${btn("intro", art() + '<span><b>Meet Pip</b><span class="sub">New to QLearn? Start here</span></span>' + ico("ChevronRight"), "card pathHead")}${btn("free", art("map") + '<span><b>Practice QLearn</b><span class="sub">Explore freely in a simulated school</span></span>' + ico("ChevronRight"), "card pathHead")}</div>`;
}
function skillPage() {
  const open = unlocked(tab);
  return `<nav class="tabs">${paths.map(([name], i) => btn("tab" + i, badge(i) + "QLearn " + name, "t" + i + (i === tab ? " selected" : ""))).join("")}</nav>
 <div class="between heading"><div><h2>QLearn ${paths[tab][0]} · ${count(tab)} / ${ids(tab).length}</h2><p>${open ? paths[tab][2] : "Complete QLearn " + paths[tab - 1][0] + " to unlock this pathway. You can preview the skills below."}</p></div>
 ${!open ? btn("tab" + (tab - 1), "Go to " + paths[tab - 1][0] + nextArrow, "primary") : tab === 0 ? btn("diagnostic", "Skills check " + ico("Target"), "pale") : ""}</div>
 <div class="grid">${ids(tab)
   .map((id) => {
     const l = lessons[0][id - 1],
       locked = !open;
     return btn(
       "start" + id,
       `<span class="between"><span class="skillArt">${art(id % 3 === 0 ? "map" : "pip")}<i>${ico(l.icon, 17)}</i></span><small>${locked ? ico("Lock", 14) + " Locked" : done(id) ? ico("Check", 15) + " Complete" : Math.ceil(l.steps.length * 0.48 + 1) + " min"}</small></span>
 <b>${l.title}</b><span class="sub">${l.description}</span><span class="link">${locked ? "Preview" : done(id) ? "Practise again" : progress(id).length ? "Continue" : "Open skill"} ${nextArrow}</span>`,
       "card skill t" + tab,
     );
   })
   .join("")}</div>`;
}
function achievementsPage() {
  return `<div class="grid">${paths.map(([title, , , award], i) => `<section class="card path t${i}"><span class="pathHead">${badge(i)}<span><b>${award}</b><span class="sub">${complete(i) ? "Earned" : "Complete " + title}</span></span>${ico(complete(i) ? "Check" : "Lock")}</span>${meter(count(i), ids(i).length)}</section>`).join("")}</div>
 <h2 class="heading">Milestones</h2><div class="grid">${[
   ["Flag", "First steps", "Complete your first skill", total() > 0],
   ["FileCheck2", "Handed in", "Verify your first submission", done(12)],
   ["Users", "Team player", "Work in a shared file", done(28)],
   ["KeyRound", "Problem solver", "Troubleshoot an upload", done(29)],
   ["Award", "Top of the class", "Earn 1,400 XP", xp() >= 1400],
   ["Trophy", "QLearn Legend", "Complete all 30 skills", total() === 30],
 ]
   .map(
     ([icon, title, text, earned]) =>
       `<div class="card pathHead"><span class="milestone ${earned ? "earned" : ""}">${ico(icon, 30)}</span><span><b>${title}</b><span class="sub">${text}</span></span>${ico(earned ? "CircleCheck" : "Lock")}</div>`,
   )
   .join("")}</div>
 <h2 class="heading">Skill record</h2>${lessons[0].map((l, i) => `<div class="record">${ico(done(i + 1) ? "CircleCheck" : "Circle")} ${l.title}<small>${progress(i + 1).reduce((a, s) => a + points[s], 0)} / 70 XP</small></div>`).join("")}`;
}
function shopPage() {
  return `<h2>Home themes</h2><p>Earn 10 coins for each new skill you complete. Choose a background for Pip.</p><div class="grid">${shop.map(([n, cost, bg, halo], i) => `<section class="card theme"><div style="background:radial-gradient(circle,${halo} 0 56px,${bg} 57px)">${art()}</div><b>${n}</b>${btn("buy" + i, i === profile.theme ? "Equipped " + ico("Check") : !i || profile.bought.includes(i) ? "Equip" : "Buy · " + cost + " coins", "pale", i === profile.theme ? "disabled" : "")}</section>`).join("")}</div>`;
}
function navigate(to) {
  clearTimeout(autoTimer);
  stopReading();
  lab = null;
  sim = null;
  route = to;
  render();
  window.scrollTo(0, 0);
}
function settings() {
  popup(
    "Settings",
    `<p>Changes apply on this browser.</p>${[
      ["sound", "Sound effects"],
      ["contrast", "High contrast"],
      ["motion", "Reduce motion"],
    ]
      .map(
        ([k, l]) =>
          `<label class="switch">${l}<input type="checkbox" data-setting="${k}" ${profile[k] ? "checked" : ""}></label>`,
      )
      .join(
        "",
      )}<p class="sub">Your XP and rewards stay on this device. Practice messages and assignments are discarded when you leave a lab.</p>`,
    btn("reset", "Reset progress", "danger") + btn("close", "Done", "primary"),
  );
}
function diagnostic() {
  popup(
    "Quick skills check",
    `<p>Try four practical challenges without the walkthrough. Each finished challenge and knowledge check earns full credit for that skill. Skip a task to learn it later.</p>${tests.map((id) => `<div class="record">${ico(done(id) ? "Check" : "Target")}${lessons[1][id - 1].title}</div>`).join("")}`,
    btn("close", "Maybe later", "secondary") +
      btn("test0", "Begin check " + nextArrow, "primary"),
  );
}
const tests = [3, 6, 10, 12];
const skill = () => lessons[lab.variant][lab.id - 1];
const target = () => skill().steps[lab.step];
function start(id, stage = 1, test = null, practice = null) {
  clearTimeout(autoTimer);
  stopReading();
  if (id && !unlocked(pathOf(id))) {
    const l = lessons[0][id - 1];
    popup(
      l.title,
      `<p>${l.description}</p><p>Complete QLearn ${paths[pathOf(id) - 1][0]} to unlock this skill.</p>`,
      btn("tab" + (pathOf(id) - 1), "View previous pathway", "primary"),
    );
    return;
  }
  if (id) {
    tab = pathOf(id);
    profile.last = id;
    save();
  }
  const variant = stage >= 2 ? 1 : 0;
  lab = {
    id,
    stage,
    test,
    variant,
    step: 0,
    practice,
    playing: !!practice,
    hint: false,
    finished: false,
    wrong: "",
    passed: false,
  };
  sim = school(id, variant);
  document.title = (id ? skill().title : "Practice QLearn") + " · QLearn Quest";
  renderLab();
  window.scrollTo(0, 0);
}
function markStage(i) {
  const list = (profile.progress[lab.id] ??= []);
  if (!list.includes(i)) list.push(i);
}
function finish() {
  lab.finished = true;
  lab.playing = false;
  // Keep the original progress keys. The first 30 XP now come from practice alone.
  if (lab.test === null && lab.stage > 0) {
    for (let part = 0; part <= lab.stage; part++) markStage(part);
    save();
  }
  chime();
}
function currentButton() {
  return document.querySelector('[data-s="' + target()?.key + '"]');
}
function frame() {
  return `<div class="window"><div class="windowBar"><span><i></i><i></i><i></i></span>${ico("Lock", 13)} QLearn · Practice school <small>Alex · Year 7</small></div><div id="simulation">${simHTML()}</div></div>`;
}
function renderLab() {
  clearTimeout(autoTimer);
  const { id, test, stage, step, finished, hint, playing } = lab;
  const free = !id;
  app.innerHTML = `<header class="labBar"><div class="bar">${brand()}${btn(free ? "home" : "skills", ico("ArrowLeft", 16) + (free ? "Home" : "Skills"), "back")}<div class="actions"><small>${saved ? ico("CircleCheck", 15) + " Progress saved" : "Temporary session"}</small>${iconBtn("sound", profile.sound ? "Volume2" : "VolumeX", "Toggle sound")}${btn("achievements", ico("Zap", 16) + xp() + " XP", "reward")}${iconBtn("fullscreen", document.fullscreenElement ? "Minimize" : "Maximize", "Toggle full screen")}</div></div></header>
 <main class="lab ${free ? "free" : ""}">${free ? `<div class="between"><div><h2>Practice QLearn</h2><p>Explore a fictional school. Use made-up details. Nothing is sent or graded.</p></div>${btn("restart", ico("RotateCcw") + "Reset school", "secondary")}</div>` : `<div class="labTitle"><h1>${skill().title}</h1><div class="stageRow">${test !== null ? `Skills check · ${test + 1} of 4` : stage === 0 ? '<span class="now">Optional demo</span>' : [1, 2, 3].map((i) => `<span class="${stage === i ? "now" : ""}">${progress(id).includes(i) ? ico("Check", 14) : i} ${stages[i]}</span>`).join("")}</div></div>`}
 ${stage === 3 ? knowledge() : `<div class="workspace">${frame()}${free ? "" : coach()}</div>`}</main>`;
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
      if (row.bottom > box.bottom || row.top < box.top)
        area.scrollTop += row.top - box.top - box.height * 0.45;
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
function coach() {
  const { stage, step, finished, playing, hint, wrong, test } = lab;
  const l = skill(),
    demo = stage === 0,
    guide = stage === 1;
  const cta = stages[stage + 1];
  const earned = progress(lab.id);
  const resume =
    guide && !done(lab.id) && earned.includes(1)
      ? earned.includes(2)
        ? 3
        : 2
      : null;
  const credit = guide ? points[0] + points[1] : points[stage];
  return `<aside class="coach t${pathOf(lab.id)}"><div class="between"><strong>${test !== null ? "Skills check" : stages[stage]}</strong><small>${demo ? "Optional" : credit + " XP"}</small></div>
 <div class="meter"><div style="width:${(100 * step) / l.steps.length}%"></div></div>
 ${
   finished
     ? `<div class="end">${art()}<h2>${demo ? "Demo complete" : guide ? "Great practice!" : "Challenge complete!"}</h2><p>${demo ? "Return to your task right where you left off." : guide ? "Try a fresh example without the step-by-step instructions." : "One last question to finish this skill."}</p>${btn("stage" + (stage + 1), cta + nextArrow, "primary")}${btn("restart", "Replay " + ico("RotateCcw", 16), "link")}</div>`
     : `
 <div class="coachText" aria-live="polite"><small>Step ${step + 1} of ${l.steps.length}</small>
 <h3>${demo ? "Watch Pip" : guide ? "Your turn" : "Your mission"}</h3>
 <p>${demo || guide ? target().hint : l.goal}</p>
 ${demo && target().value ? note("Example · " + Object.values(target().value).map(esc).join(" / ")) : ""}
 ${hint ? note((guide ? "Look for the highlighted control. " : target().hint + " ") + (target().value ? "Try “" + Object.values(target().value).join(" / ") + "”" : "")) : ""}
 ${wrong ? note(wrong, "warn") : ""}</div>
 <div class="coachButtons">${demo ? `${btn("play", ico(playing ? "Pause" : "Play") + (playing ? "Pause" : "Resume demo"), "primary")}${btn("advance", "Next step " + nextArrow, "pale")}${btn("stage1", "Let me try " + ico("MousePointer2", 16), "link")}` : lab.detour ? btn("undo", ico("Undo2") + "Back to task", "primary") : `${test === null ? btn("hint", ico("Lightbulb") + (hint ? "Hide hint" : "Show hint"), "pale") : btn("test" + (test + 1), "Skip this task " + nextArrow, "pale")}${guide ? btn("show", ico("Eye") + "Show me", "secondary") + btn("demo", ico("Play") + "Watch demo", "secondary") : ""}`}
 ${resume ? btn("stage" + resume, "Resume " + stages[resume].toLowerCase() + nextArrow, "pale") : ""}
 ${btn("restart", ico("RotateCcw", 15) + (demo ? "Restart demo" : "Reset lab"), "link")}</div>`
 }</aside>`;
}
function knowledge() {
  const l = skill(),
    correct = (lab.id * 7 + 1) % 3;
  if (lab.passed) {
    const next = nextId(),
      award = complete(pathOf(lab.id));
    return `<div class="card check done">${badge(pathOf(lab.id))}<h2>${total() === 30 ? "QLearn Legend!" : award ? paths[pathOf(lab.id)][3] + "!" : "Skill complete!"}</h2><h3>${l.title}</h3>
 <p>${l.reason}</p><p class="gain">${lab.repeat ? "Already mastered · great revision!" : "70 XP total for this skill · +10 coins"}</p>
 ${award && tab < 2 ? note("QLearn " + paths[tab + 1][0] + " unlocked!", "positive") : ""}
 <div class="actions">${btn("skills", "View skills", "secondary")}${lab.test !== null ? btn("test" + (lab.test + 1), "Continue check " + nextArrow, "primary") : next ? btn("start" + next, "Next skill " + nextArrow, "primary") : btn("achievements", "View achievements " + nextArrow, "primary")}</div></div>`;
  }
  return `<div class="card check">${art()}<strong>Knowledge check · 10 XP</strong><h2>${l.question}</h2>
 ${[0, 1, 2].map((i) => btn("answer" + i, ico(lab.failed === i ? "CircleAlert" : "Circle") + l.answers[(i - correct + 3) % 3], "option" + (lab.failed === i ? " miss" : ""))).join("")}
 ${lab.failed != null ? note("Try again. " + l.reason, "warn") : ""}</div>`;
}
function demoNext() {
  if (!lab || lab.finished) return;
  const step = target();
  if (step.value) Object.assign(sim.draft, step.value);
  act(step.key, true);
}
function act(k, auto = false) {
  if (!lab.id) {
    const before = sim.page;
    const msg = simulate(k);
    if (msg) toast(msg);
    else updateFrame(before === sim.page);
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
  // Direct Dashboard links are also valid routes to an assignment.
  if (
    lab.stage === 2 &&
    target().key === "course1" &&
    sim.page === "dash" &&
    k === "todo1" &&
    skill().steps[lab.step + 1]?.key === "assignments" &&
    skill().steps[lab.step + 2]?.key === "task"
  ) {
    simulate(k);
    lab.step += 3;
    lab.hint = false;
    lab.wrong = "";
    renderLab();
    return;
  }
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
    return;
  }
  const err = simulate(k);
  if (err) {
    lab.wrong = err;
    renderLab();
    return;
  }
  lab.wrong = "";
  lab.hint = false;
  lab.step++;
  if (lab.step === skill().steps.length) finish();
  renderLab();
}
function updateFrame(keepScroll) {
  const old = $(".viewport").scrollTop;
  $("#simulation").innerHTML = simHTML();
  $(".viewport").scrollTop = keepScroll ? old : 0;
}
function handle(k) {
  const i = Number(k.match(/\d+$/)?.[0]);
  if (k === "close") {
    modal.close();
    return;
  }
  if (modal.open) modal.close();
  if (k.startsWith("tab")) {
    tab = i;
    navigate("skills");
    return;
  }
  if (k.startsWith("start")) return start(i);
  if (k.startsWith("test")) {
    if (i < tests.length) return start(tests[i], 2, i);
    navigate("skills");
    popup(
      "Skills check finished",
      `<p>You’ve mastered ${tests.filter(done).length} of the 4 check skills. Your progress is saved. Practise any remaining skills at your own pace.</p>`,
      btn("close", "View skills", "primary"),
    );
    return;
  }
  if (k.startsWith("stage")) {
    if (i === 1 && lab.practice) {
      stopReading();
      ({ lab, sim } = lab.practice);
      renderLab();
    } else start(lab.id, i, lab.test);
    return;
  }
  if (k.startsWith("answer")) {
    if (i === (lab.id * 7 + 1) % 3) {
      lab.repeat = done(lab.id);
      lab.passed = true;
      points.forEach((_, j) => markStage(j));
      save();
      chime();
    } else lab.failed = i;
    renderLab();
    return;
  }
  if (k.startsWith("buy")) {
    if (i && !profile.bought.includes(i)) {
      if (shop[i][1] > coins())
        return toast(
          "Complete more skills to earn " +
            (shop[i][1] - coins()) +
            " more coins.",
        );
      profile.bought.push(i);
    }
    profile.theme = i;
    save();
    render();
    toast("Home theme equipped.");
    return;
  }
  switch (k) {
    case "home":
    case "skills":
    case "achievements":
    case "rewards":
      navigate(k);
      break;
    case "settings":
      settings();
      break;
    case "reset":
      popup(
        "Reset this browser?",
        "<p>This removes all QLearn Quest progress, settings and purchases from this browser.</p>",
        btn("close", "Cancel", "secondary") +
          btn("erase", "Reset everything", "danger"),
      );
      break;
    case "erase":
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
        "<p>Choose an Essentials skill. Start in Let me try. Use the side panel for a hint, help with one step or an optional demo. Then complete the challenge and knowledge check. A full skill earns 70 XP and 10 coins. Replays never spend or duplicate XP.</p><p>Complete each pathway to unlock the next. The skills check lets you demonstrate four Essentials skills directly.</p><p>Practice QLearn is a fictional school. Your school’s menus and available tools may differ. Progress is saved on this browser at stage boundaries. Written responses stay in the current session.</p>",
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
      start(lab.id, lab.stage, lab.test, lab.practice);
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
      demoNext();
      break;
    case "undo":
      sim = lab.detour;
      lab.detour = null;
      lab.wrong = "";
      renderLab();
      break;
    case "hint":
      lab.hint = !lab.hint;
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
  if (b.dataset.a) handle(b.dataset.a);
  else if (b.dataset.s) act(b.dataset.s);
  if (e.detail === 0 && !b.isConnected && !modal.open) {
    const anchor =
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
  if (setting) {
    profile[setting] = e.target.checked;
    save();
    style();
  }
});
document.addEventListener("fullscreenchange", () => {
  if (lab) renderLab();
});
render();
