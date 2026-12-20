// Separate checkpoints for practice, diagnostics and quizzes. Keep these in
// the same atomic profile write as XP, pending retries and unlocks.
const diagnosticSlot = 50,
  quizSlot = 100;
const skillForSlot = (slot) =>
  slot >= diagnosticSlot ? slot - diagnosticSlot : slot;
const lessonVersion = (id, v) =>
  lessons[v][id - 1].steps.map((s) => s.key).join("/");
// Rehydrate only a student school. Reject damaged navigation and filenames
// independently of the student's other saves. Draft text is escaped by field().
function validSchool(s) {
  const plain = (value) =>
    typeof value === "string" && !/[<>"\x00]/.test(value);
  return (
    s &&
    !s.instructor &&
    !s.preview &&
    Number.isInteger(s.c) &&
    courses[s.c] &&
    plain(s.page) &&
    s.draft &&
    typeof s.draft === "object" &&
    Object.values(s.draft).every((v) => typeof v === "string") &&
    [s.drawer, s.reading, s.folder, s.detail, s.attachment].every(
      (v) => v == null || plain(v),
    ) &&
    Array.isArray(s.favourites) &&
    s.favourites.every((i) => Number.isInteger(i) && courses[i]) &&
    Array.isArray(s.records) &&
    s.records.length === courses.length &&
    s.records.every(
      (r) =>
        Array.isArray(r?.files) &&
        r.files.every(plain) &&
        Array.isArray(r.quiz) &&
        Array.isArray(r.attempts),
    ) &&
    Object.values(s.colours || {}).every((v) => /^#[0-9a-f]{6}$/i.test(v))
  );
}
function checkpointList(data) {
  const valid = {};
  for (const [slot, item] of Object.entries(data || {})) {
    const id = Number(slot);
    if (
      !Number.isInteger(id) ||
      String(id) !== slot ||
      !Number.isFinite(item?.time)
    )
      continue;
    if (id >= quizSlot) {
      const q = item.quiz;
      if (
        courses[id - quizSlot] &&
        Number.isFinite(q?.started) &&
        q.started > 0 &&
        q.started <= Date.now() &&
        Array.isArray(q.quiz) &&
        q.quiz.length <= 4 &&
        q.quiz.every(
          (a) =>
            a == null ||
            (id === quizSlot + 2
              ? typeof a === "string" && a.length <= 60
              : [0, 1, 2].includes(a)),
        )
      )
        valid[slot] = item;
      continue;
    }
    const l = item.lab;
    const skillId = skillForSlot(id);
    if (id >= diagnosticSlot !== (l?.test != null)) continue;
    if (
      !l ||
      skillId !== l.id ||
      !lessons[0][skillId - 1] ||
      ![0, 1].includes(l.variant) ||
      ![1, 2, 3].includes(l.stage) ||
      item.version !== lessonVersion(skillId, l.variant)
    )
      continue;
    const steps = lessons[l.variant][skillId - 1].steps;
    const index = (n) => Number.isInteger(n) && n >= 0 && n < steps.length;
    if (
      !(index(l.step) || (l.finished && l.step === steps.length)) ||
      !Array.isArray(l.helped) ||
      !l.helped.every(index) ||
      (l.order &&
        (!Array.isArray(l.order) ||
          l.order.length !== steps.length ||
          new Set(l.order).size !== steps.length ||
          !l.order.every(index)))
    )
      continue;
    if (
      l.test !== null &&
      (!Array.isArray(item.tests) ||
        !item.tests.every((n) => Number.isInteger(n) && n >= 1 && n <= 12) ||
        item.tests[l.test] !== skillId)
    )
      continue;
    if (
      !validSchool(item.sim) ||
      (l.route && !validSchool(l.route)) ||
      !Number.isInteger(l.reviewCount) ||
      !Number.isFinite(l.reward ?? 0) ||
      l.passed ||
      l.practice ||
      l.detour ||
      l.playing
    )
      continue;
    valid[slot] = item;
  }
  return valid;
}
function snapshot(simulator) {
  if (!simulator) return null;
  const { catalog, ...state } = simulator;
  return state;
}
function saveTask() {
  if (!lab || !sim || saveBlocked || sim.instructor) return;
  if (!lab.id) {
    const r = record(),
      slot = quizSlot + sim.c;
    if (!r?.started) return;
    if (r.finished) {
      if (!profile.tasks[slot]) return;
      delete profile.tasks[slot];
    } else if (sim.page === "taking") {
      const { started, quiz, flags, savedAt } = r;
      profile.tasks[slot] = {
        time: Date.now(),
        quiz: { started, quiz: [...quiz], flags: { ...flags }, savedAt },
        q: sim.q,
        hideClock: sim.hideClock,
        focus: sim.quizFocus,
      };
    } else return;
  } else {
    // A demo is a separate school. Resume the student's own work and
    // remember which steps were shown, without replaying speech or timers.
    const current = lab.practice || { lab, sim };
    const l = current.lab;
    if (!l.stage || l.passed) return;
    const helped = new Set(l.helped);
    if (lab.practice) {
      for (let i = l.step; i < lab.step + (lab.finished ? 0 : 1); i++)
        helped.add(i);
    }
    const {
      id,
      stage,
      step,
      variant,
      test,
      order,
      review,
      reviewCount,
      hint,
      folded,
      finished,
      reward,
      failed,
      independentReplay,
    } = l;
    // A detour is a wrong turn. Return to the pre-error screen.
    const state = l.detour || current.sim;
    const item = {
      time: Date.now(),
      version: lessonVersion(id, variant),
      lab: {
        id,
        stage,
        step,
        variant,
        test,
        order,
        review,
        reviewCount,
        hint,
        folded,
        finished,
        reward,
        failed,
        independentReplay,
        helped: [...helped],
        route: snapshot(l.route),
      },
      tests: test === null ? undefined : tests,
      sim: snapshot(state),
    };
    profile.tasks[test === null ? id : diagnosticSlot + id] =
      structuredClone(item);
  }
  save();
}
function restoreQuizzes() {
  for (const c of courses) {
    const item = profile.tasks[quizSlot + c.i];
    if (!item) continue;
    const { started, quiz, flags, savedAt } = item.quiz;
    Object.assign(sim.records[c.i], {
      started,
      quiz: [...quiz],
      flags: { ...flags },
      savedAt,
    });
    expireMaths(c, sim.records[c.i]);
  }
}
function resumeTask(slot) {
  const item = profile.tasks[slot];
  if (!item || (slot < quizSlot && !canOpen(skillForSlot(slot)))) return;
  clearTimeout(autoTimer);
  clearTimeout(returnTimer);
  stopReading();
  if (slot >= quizSlot) {
    start(0, 0);
    sim.c = slot - quizSlot;
    sim.page = record().finished ? "score" : "taking";
    sim.q = item.q === 1 ? 1 : 0;
    sim.hideClock = !!item.hideClock;
    sim.quizFocus = item.focus;
    renderLab();
    if (Number.isInteger(item.focus) && sim.page === "taking")
      document.querySelector('[data-quiz="' + item.focus + '"]')?.focus();
    return;
  }
  try {
    const data = structuredClone(item);
    lab = {
      ...data.lab,
      helped: new Set(data.lab.helped),
      playing: false,
      wrong: "",
      passed: false,
    };
    sim = { ...data.sim, catalog: courses, instructor: false };
    if (lab.route) lab.route.catalog = courses;
    if (lab.test !== null) tests = data.tests;
    tab = pathOf(lab.id);
    document.title = skill().title + " · QLearn Quest";
    renderLab();
    window.scrollTo(0, 0);
  } catch {
    lab = sim = null;
    delete profile.tasks[slot];
    save();
    navigate("skills");
    toast("This task could not reopen. Your earned progress is safe.");
  }
}
function savedTasks() {
  const slots = Object.keys(profile.tasks)
    .map(Number)
    .filter((i) => i >= quizSlot || canOpen(skillForSlot(i)))
    .sort((a, b) => profile.tasks[b].time - profile.tasks[a].time);
  if (!slots.length) return "";
  return `<section class="card savedTasks"><h2>Pick up where you left off</h2>
    ${slots
      .map((i) => {
        const { lab: l, quiz: q } = profile.tasks[i];
        const timed = i === quizSlot + 2;
        const expired = timed && Date.now() >= q.started + quizSeconds * 1000;
        const title =
          i >= quizSlot
            ? courses[i - quizSlot].name + " · Practice quiz"
            : lessons[0][l.id - 1].title;
        const detail =
          i >= quizSlot
            ? expired
              ? "Time’s up"
              : timed
                ? "Ends " +
                  new Date(q.started + quizSeconds * 1000).toLocaleTimeString()
                : "Question " + (profile.tasks[i].q === 1 ? 2 : 1)
            : l.finished
              ? "Task complete"
              : l.stage === 3
                ? "Knowledge check"
                : l.review
                  ? "Retry steps"
                  : (l.test !== null ? "Skills check" : stages[l.stage]) +
                    " · Step " +
                    (l.step + 1) +
                    " of " +
                    lessons[l.variant][l.id - 1].steps.length;
        return `<div class="record"><span><b>${title}</b><small class="sub">${detail}</small></span>
        <div class="actions">${btn("resume" + i, expired ? "View result" : "Resume " + nextArrow, "primary")}
        ${iconBtn("discard" + i, "Trash2", "Discard saved task · " + title)}</div></div>`;
      })
      .join("")}
    <small>Saved in this browser, including unfinished answers. Use fictional details only.</small></section>`;
}
function clearQuizzes() {
  for (const c of courses) delete profile.tasks[quizSlot + c.i];
  save();
}
