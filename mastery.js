// Derived from the same local evidence as the pathway and skills passport.
let masteryFilter = 0;
function masteryLevel(id) {
  if (done(id)) return profile.mastered[id] ? 3 : 2;
  return pending(id).length ? 1 : 0;
}
function masteryAction(id) {
  if (!canOpen(id)) return ico("Lock", 16) + " Locked";
  if (profile.tasks[id]?.lab.finished && pending(id).length) return "Retry steps";
  if (profile.tasks[id]) return "Resume";
  if (done(id))
    return profile.mastered[id] ? "Practise again" : "Try for mastery";
  if (pending(id).length) return "Retry steps";
  return profile.ready[id] != null ? "Take check" : "Start skill";
}
function masteryPage() {
  const all = lessons[0].map((_, i) => i + 1);
  const levels = ["Still to finish", "With support", "Proficient", "Mastered"];
  const counts = levels.map(
    (_, i) => all.filter((id) => masteryLevel(id) === i).length,
  );
  const next = nextId() || all.find((id) => masteryLevel(id) === 2);
  const remaining = next && pending(next).length;
  const advice = !next
    ? "You’ve mastered every skill. You can still practise any of them."
    : remaining
      ? `Retry ${remaining} ${remaining === 1 ? "step" : "steps"} without help, then pass the knowledge check.`
      : done(next)
        ? "Replay the full task without help and pass the check again to earn your third star."
        : profile.ready[next] != null
          ? "Your practice is complete. Pass the knowledge check to unlock the next skill."
          : "Complete the task and its knowledge check. You can retry any steps you need help with.";
  const matches = (id) =>
    !masteryFilter || masteryLevel(id) === masteryFilter - 1;
  const sections = paths
    .map(([name], t) => {
      const group = ids(t);
      const shown = group.filter(matches);
      if (!shown.length) return "";
      return `<section class="card masteryGroup t${t}">
      <div class="between"><h3>${badge(t)} ${name}</h3><small>${count(t)} of ${group.length} complete</small></div>
      ${shown
        .map(
          (
            id,
          ) => `<button class="masteryRow" data-a="learn${id}" ${canOpen(id) ? "" : "disabled"}>
        <span class="tiny">${skillNumber(id)}</span><strong>${lessons[0][id - 1].title}</strong>
        <span class="level level${masteryLevel(id)}">${statusLabel(id)}</span>
        <span class="rowAction">${masteryAction(id)} ${canOpen(id) ? nextArrow : ""}</span></button>`,
        )
        .join("")}
    </section>`;
    })
    .join("");
  return `<div class="overview">
    <section class="card masteryTotal"><div class="donut" style="--score:${(100 * total()) / all.length}%"><strong>${total()}/${all.length}</strong></div>
      <div><h2>Skills complete</h2><p>${counts[3]} mastered · ${counts[2]} proficient</p></div></section>
    <section class="card suggestion"><div><small>${!next ? "All done" : done(next) ? "Recommended replay" : "Up next"}</small>
      <h2>${next ? lessons[0][next - 1].title : "QLearn Legend!"}</h2><p>${advice}</p></div>
      ${next ? btn("learn" + next, masteryAction(next) + nextArrow, "primary") : btn("achievements", "Achievements", "primary")}</section>
    </div>
    <h2 class="heading">My progress</h2>
    <div class="masteryFilters" role="group" aria-label="Filter skills by progress">
      ${["All skills", ...levels].map((label, i) => btn("level" + i, label + " <b>" + (i ? counts[i - 1] : all.length) + "</b>", "", 'aria-pressed="' + (i === masteryFilter) + '"')).join("")}
    </div>
    <p class="masteryGuide">★ Finish with help · ★★ Pass the required steps and check · ★★★ Replay without help and pass again</p>
    <div aria-live="polite">${sections || '<p class="card">No skills at this level yet. Select All skills to see your pathway.</p>'}</div>`;
}
