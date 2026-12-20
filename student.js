// Student-only views. Use the existing lesson keys for assessed actions.
const control = (key, label, css = "", attrs = "") =>
  ui("student:" + key, label, css, attrs);
const tool = (key, icon, label, disabled = false) =>
  control(
    key,
    ico(icon, 18),
    "soft",
    `aria-label="${label}" title="${label}" ${disabled ? "disabled" : ""}`,
  );
function studentScreen(p, c, r) {
  switch (p) {
    case "courses":
      return `<div class="courseTray"><h2>Courses</h2><hr>${ctl("all", "All Courses")}<hr>
 ${sim.favourites
   .map((i) => sim.catalog[i])
   .sort((a, b) => a.name.localeCompare(b.name))
   .map((a) =>
     ctl(
       "course" + a.i,
       `<span>${a.name} ${year(a)}<small>${courseCode(a)}<br>Term: ${year(a) || "Default Term"}</small></span>`,
     ),
   )
   .join("")}
 <p>Welcome to your courses! To customise the list of courses, click on the "All Courses" link and star the courses to display.</p></div>`;
    case "calendar":
      return calendarPage();
    case "inbox":
      return inboxPage();
    case "announcements":
      return announcements(c);
    case "resources":
      return studentFiles(c);
    case "collabs":
      return `<div class="collabLayout"><div><h2>Current Collaborations</h2><p><b>What do we mean by collaborations?</b> Work with classmates in a shared document to take notes or plan a group project.</p><p>Choose a collaboration below to open your group’s work.</p>${row("shared", "Users", c.topic + " · Group ideas", "Microsoft Education · Shared Word document")}</div><aside>Use this space to keep track of shared work for your class. Only use fictional details. Unfinished lesson work saves in this browser.</aside></div>`;
    case "quizzes":
      return `<div class="unit"><div class="groupHead">▾ Quizzes</div>${ctl("quiz", line("quiz") + quizTitle(c) + " · " + (mathsQuiz(c) ? "3 questions · 8 points" : "2 questions · 1 attempt"), "moduleItem")}</div>`;
    case "quiz":
    case "taking":
    case "score":
      return quizPage(p, c, r);
  }
}

function studentFiles(c) {
  const rows = [
    ["sheet", "document", c.file + "-worksheet.txt", "Preview worksheet"],
    ["external", "folder", c.resource, "Practice resource link"],
  ];
  return `<div class="courseFiles"><h2>Files</h2>
 <label>Search files<input type="search" placeholder="Search files..." data-files></label>
 <h3>${courseCode(c)} · Lesson resources</h3>
 <table><thead><tr><th>Name</th><th>Last Modified</th><th>Type</th></tr></thead><tbody>${rows.map(([key, icon, name, kind]) => `<tr><td>${ctl(key, line(icon, 22) + name)}</td><td>8 Jun 2026</td><td>${kind}</td></tr>`).join("")}</tbody></table><p hidden>No matching files</p>
 <div class="fileNav">${soft("prev", ico("ChevronLeft") + " Previous")}${soft("task", "Next " + ico("ChevronRight"))}</div></div>`;
}

// Days are offsets from Monday 8 June, matching the practice activities.
const dayDate = (i) => new Date(Date.UTC(2026, 5, 8 + i));
const dateLabel = (i, options) =>
  dayDate(i).toLocaleDateString("en-AU", { ...options, timeZone: "UTC" });
const fullDate = (i) =>
  dateLabel(i, { day: "numeric", month: "long", year: "numeric" });
const weekStart = (i) => i - ((dayDate(i).getUTCDay() + 6) % 7);
function changeMonth(i, delta) {
  const date = dayDate(i);
  date.setUTCMonth(date.getUTCMonth() + delta, 1);
  return (date - dayDate(0)) / 86400000;
}
function monthDays(i) {
  const first = i - dayDate(i).getUTCDate() + 1;
  const start = weekStart(first);
  const next = changeMonth(first, 1);
  return Array.from(
    { length: weekStart(next + 6) - start },
    (_, j) => start + j,
  );
}
function calendarPage() {
  const cursor = sim.calDate ?? 0,
    mode = sim.calMode || "Month",
    dates = monthDays(cursor);
  const label = dateLabel(cursor, { month: "long", year: "numeric" });
  const week = mode === "Week",
    agenda = mode === "Agenda";
  const range = week
    ? Array.from({ length: 7 }, (_, i) => weekStart(cursor) + i)
    : dates;
  const outside = (i) =>
    dayDate(i).getUTCMonth() !== dayDate(cursor).getUTCMonth();
  const arrow = (delta) =>
    tool(
      "move:" + delta,
      delta < 0 ? "ArrowLeft" : "ArrowRight",
      delta < 0 ? "Previous " + mode : "Next " + mode,
    );
  const items = (i) =>
    sim.catalog
      .filter(
        (c) => c.day === 8 + i && (sim.filter == null || sim.filter === c.i),
      )
      .map((c) =>
        ctl(
          "event" + c.i,
          c.task,
          "deadline",
          `data-date="${fullDate(i)}" style="--event:${sim.colours[c.i] || tints[c.i]}" title="${c.task} · 3 pm"`,
        ),
      )
      .join("") +
    (sim.filter == null
      ? sim.events
          .filter((e) => e.day === i)
          .map(
            (e) =>
              `<span class="personal" data-date="${fullDate(i)}">${esc(e.title)}</span>`,
          )
          .join("")
      : "");
  const grid = agenda
    ? range
        .filter((i) => !outside(i) && items(i))
        .map(
          (i) =>
            `<div class="agendaDay"><b>${fullDate(i)}</b>${items(i)}</div>`,
        )
        .join("") || "<p>No events this month</p>"
    : `<div class="monthGrid">${["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => "<b>" + d + "</b>").join("")}${range.map((i) => `<div class="${i === 0 ? "today" : outside(i) ? "muted" : ""}">${control("date:" + i, dayDate(i).getUTCDate(), "date", `aria-label="Add event on ${fullDate(i)}"`)}${items(i)}</div>`).join("")}</div>`;
  const event = sim.catalog[sim.event];
  const details = event
    ? `<div class="eventDetails">${control("cancelEvent", ico("X"), "", "aria-label='Close event'")}<b>${event.task}</b><p>${event.name} · ${deadline(event)}</p>${soft("openTask", "Open assignment")}</div>`
    : "";
  const editor = sim.newEvent
    ? `<section class="eventDetails">${control("cancelEvent", ico("X"), "", "aria-label='Cancel event'")}<b>Personal event · ${label}</b><div class="dayChoices">${dates
        .filter((i) => !outside(i))
        .map((i) =>
          ctl(
            "day" + (i < 0 ? "Neg" + -i : i),
            dayDate(i).getUTCDate(),
            sim.day === i ? "picked" : "",
          ),
        )
        .join(
          "",
        )}</div>${field("event", "Event title")}${primary("saveEvent", "Save event")}</section>`
    : "";
  return `<div class="calendarLayout"><div><div class="calendarTools">${control("today", "Today", "soft")}<div>${arrow(-1)}${arrow(1)}</div>${control("mode:Month", label, "monthTitle")}<div class="modes">${["Week", "Month", "Agenda"].map((m) => control("mode:" + m, m, mode === m ? "soft active" : "soft")).join("")}</div>${ctl("newEvent", ico("Plus"), "soft", "aria-label='Create personal event'")}</div>${editor || details}${grid}</div>
 <aside><div class="miniMonth"><header>${tool("mini:-1", "ChevronLeft", "Previous month")}<b>${label}</b>${tool("mini:1", "ChevronRight", "Next month")}</header>${dates.map((i) => control("miniDay:" + i, dayDate(i).getUTCDate(), i === cursor ? "current" : outside(i) ? "muted" : "", `aria-label="${fullDate(i)}"`)).join("")}</div>
 <details open><summary>Calendars</summary><div class="courseFilters">${ctl("filterAll", "<i></i>Alex Morgan", "", `title="All calendars" aria-pressed="${sim.filter == null}"`)}${sim.catalog.map((c) => ctl("filter" + c.i, `<i style="background:${sim.colours[c.i] || tints[c.i]}"></i>${c.name} ${year(c)}`, "", `aria-pressed="${sim.filter === c.i}"`)).join("")}</div></details>
 <details open><summary>Other calendars</summary><small>No other calendars</small></details><details><summary>Undated</summary><small>No undated assignments</small></details>${control("feed", line("calendar-month", 15) + " Calendar Feed")}</aside></div>`;
}
function inboxPage() {
  const folder = sim.folderView || "Inbox";
  const messages = sim.sent
    .map((m, i) => ({ ...m, i }))
    .filter(
      (m) =>
        (m.folder || "Sent") === folder &&
        (!sim.mailFilter || m.course === Number(sim.mailFilter)),
    );
  const message = messages.find((m) => m.i === sim.openMessage);
  const action = (key, icon, label, off) =>
    control(
      key,
      line(icon, 20),
      "soft",
      `aria-label="${label}" title="${label}" ${off ? "disabled" : ""}`,
    );
  return `<div class="inboxBar"><select data-mail="mailFilter" aria-label="Filter courses"><option value="">All Courses</option>${sim.catalog.map((c) => `<option value="${c.i}" ${sim.mailFilter === String(c.i) ? "selected" : ""}>${c.name}</option>`).join("")}</select><select data-mail="folderView" aria-label="Mailbox">${["Inbox", "Sent", "Archived", "Trash"].map((t) => `<option ${t === folder ? "selected" : ""}>${t}</option>`).join("")}</select>
 <label>${line("search", 16)}<input type="search" data-list-filter="mail" aria-label="Search messages" placeholder="Search..." value="${esc(sim.mailSearch || "")}"></label>${action("address", "address-book", "Address book")}${ctl("compose", line("compose", 20), "soft", "title='Compose a new message' aria-label='Compose a new message'")}
 <div>${action("reply", "reply", "Reply", !message)}${action("reply", "reply-all-2", "Reply all", !message)}${action("archive", "archive", folder === "Sent" ? "Archive" : "Restore", !message)}${action("trash", "trash", "Move to Trash", !message || folder === "Trash")}${action("messageInfo", "more", "Message details", !message)}</div></div>
 <div class="mailEmpty" ${messages.length ? "hidden" : ""}><img src="assets/inbox-empty.svg" alt="">No Conversations to Show</div>
 <div class="mailList">${messages.map((m) => control("message:" + m.i, `<b>${esc(m.subject)}</b><small>To ${m.to}</small>`, "mailItem")).join("")}</div>
 ${message ? `<div class="mailBody"><h2>${esc(message.subject)}</h2><b>To ${message.to}</b><p>${esc(message.body)}</p>${message.file ? ico("Paperclip") + esc(message.file) : ""}</div>` : ""}`;
}
function announcements(c) {
  const entries = [
    ["news", "Week 2 update · What to bring", "8 June"],
    ["oldNews", "Welcome to " + c.name, "1 June"],
  ];
  return `<div class="noticeTools"><select aria-label="Filter announcements" data-notices><option>All</option><option ${sim.unread ? "selected" : ""}>Unread</option></select><input type="search" placeholder="Search..." aria-label="Search announcements" data-list-filter="news">${control("markRead", line("mark-as-read", 17) + " Mark All as Read", "soft")}</div>
 ${entries
   .filter(([k]) => !sim.unread || !record()[k + "Read"])
   .map(([k, t, date]) => row(k, "Megaphone", t, c.teacher + " · " + date))
   .join("")}
 <div class="noticeEmpty" ${!sim.unread || !record().newsRead || !record().oldNewsRead ? "hidden" : ""}>${line("announcement", 110)}<h2>No announcements</h2></div>${sim.detail === "oldNews" ? note("Start with Modules for your weekly learning.") : ""}`;
}

const mathsQuiz = (c) => c.i === 2 && !lab.id;
const quizTitle = (c) =>
  mathsQuiz(c) ? "Week 3 See Plan Do Check Quiz 1" : "Quick quiz";
const quizTime = (t) =>
  new Date(t).toLocaleTimeString("en-AU", {
    hour: "numeric",
    minute: "2-digit",
  });
function questions(c) {
  const [q, options, correct, tf] = quizData(c);
  if (!mathsQuiz(c))
    return [
      { prompt: q, choices: options, answer: correct, points: 1 },
      { prompt: tf, choices: ["True", "False"], answer: 0, points: 1 },
    ];
  return [
    {
      prompt:
        "Liam is buying ski pants for his holiday. Stores A and B both sell them for $80.<p>Store A offers 30% off today.</p><p>Store B offers 20% off, then takes another 10% off the discounted price.</p><p>a) How much will Liam pay at Store A?</p>",
      answer: 56,
      points: 2,
    },
    { prompt: "b) Calculate the price at Store B.", answer: 57.6, points: 2 },
    {
      prompt: "c) Which store should Liam buy the pants from?",
      answer: "A",
      points: 4,
    },
  ];
}
// The deadline belongs to the attempt, even when the quiz is not visible.
const quizSeconds = 15 * 60;
function expireMaths(c, r) {
  if (!mathsQuiz(c) || r.finished || r.started == null) return false;
  const deadline = r.started + quizSeconds * 1000;
  if (Date.now() < deadline) return false;
  r.expired = true;
  r.finished = true;
  r.ended = deadline;
  return true;
}
function checkQuizDeadline() {
  if (!sim || !lab || lab.id || instructor()) return;
  const r = sim.records[2];
  if (
    expireMaths(sim.catalog[2], r) &&
    sim.c === 2 &&
    ["taking", "quiz"].includes(sim.page)
  ) {
    simulate("score");
    updateFrame(false);
    return true;
  }
  return false;
}
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) checkQuizDeadline();
});
function quizPage(p, c, r) {
  if (p === "quiz") expireMaths(c, r);
  const timed = mathsQuiz(c),
    title = quizTitle(c),
    list = questions(c),
    total = list.reduce((n, q) => n + q.points, 0);
  const intro = `<h2>${title}</h2><div class="quizMeta"><span><b>Due</b> No due date</span><span><b>Points</b> ${total}</span><span><b>Questions</b> ${list.length}</span><span><b>Time Limit</b> ${timed ? "15 Minutes" : "None"}</span>${timed ? "" : "<span><b>Attempts</b> 1</span>"}</div><h3>Instructions</h3><p>Read the information and answer the questions as best you can.</p>`;
  if (p === "quiz")
    return `<div class="quizLayout"><article>${intro}<div class="takeQuiz">${r.finished ? primary("score", "View results") : primary("take", r.started ? "Resume Quiz" : "Take the Quiz")}</div></article></div>`;
  const review = p === "score";
  const input = (i, label) =>
    `<input type="text" maxlength="60" aria-label="${label}" data-quiz="${i}" value="${esc(r.quiz[i] ?? "")}" ${review ? "readonly" : ""}>`;
  const number = (i) =>
    Number(
      String(r.quiz[i] ?? "")
        .replace(/[$,]/g, "")
        .replace(/dollars/i, "")
        .trim(),
    );
  let score = 0;
  const cards = list
    .map((q, i) => {
      const earned = q.choices
        ? Number(r.quiz[i] === q.answer)
        : i === 2
          ? (/^\s*(store\s*)?a\s*$/i.test(r.quiz[i]) ? 2 : 0) +
            (number(3) === 1.6 ? 2 : 0)
          : number(i) === q.answer
            ? 2
            : 0;
      score += earned;
      const good = earned === q.points;
      const answer = q.choices
        ? q.choices[q.answer]
        : i === 2
          ? "Store A · $1.60"
          : "$" + q.answer.toFixed(2);
      const fields = q.choices
        ? q.choices
            .map((a, j) =>
              review
                ? `<div class="reviewChoice">${ico(r.quiz[i] === j ? "CircleDot" : "Circle", 16)} ${a}</div>`
                : ctl(
                    i ? a.toLowerCase() : "answer" + j,
                    ico(r.quiz[i] === j ? "CircleDot" : "Circle", 16) + a,
                    "quizChoice",
                    `aria-pressed="${r.quiz[i] === j}"`,
                  ),
            )
            .join("")
        : input(i, ["Store A price", "Store B price", "Store name"][i]) +
          (i === 2 ? " How much will he save? " + input(3, "Saving") : "");
      return `<section id="question${i}" class="question ${review ? (good ? "right" : "wrong") : ""}">${review ? `<b class="verdict">${good ? "Correct answer" : earned ? "Partial credit" : "Wrong answer"}</b>` : control("flag:" + i, ico("Flag", 18), r.flags?.[i] ? "flag flagged" : "flag", `aria-label="Flag question ${i + 1}" aria-pressed="${!!r.flags?.[i]}"`)}
 <header>Question ${i + 1}<span>${review ? earned + " / " : ""}${q.points} ${q.points === 1 ? "pt" : "pts"}</span></header><div>${q.prompt}<div class="answers">${fields}</div>${review && !good ? `<p>Correct answer: ${answer}</p>` : ""}</div></section>`;
    })
    .join("");
  const elapsed = Math.min(
    timed ? quizSeconds : Infinity,
    Math.floor(((r.ended || Date.now()) - r.started) / 1000),
  );
  const duration =
    elapsed < 60
      ? "less than 1 minute"
      : Math.floor(elapsed / 60) + " min " + (elapsed % 60) + " sec";
  const mark = score + " out of " + total;
  if (review)
    return `<div class="quizLayout review"><article><div class="submitted" role="status" ${r.confirmationClosed ? "hidden" : ""}>✓　 ${r.expired ? "Time’s up. Saved answers submitted." : "Quiz submitted"}${control("dismissQuiz", ico("X", 15), "", "aria-label='Dismiss confirmation'")}</div>${intro}<h4>Attempt History</h4><table><thead><tr><th></th><th>Attempt</th><th>Time</th><th>Score</th></tr></thead><tbody><tr><td>LATEST</td><td>${control("jump:0", "Attempt 1")}</td><td>${duration}</td><td>${mark}</td></tr></tbody></table><p>Score for this quiz: <b>${mark}</b><br>Submitted at ${quizTime(r.ended)}<br>This attempt took ${duration}.</p>${cards}</article><aside><strong>Submission Details:</strong><p>Time: ${duration}</p><p>Current Score: ${mark}</p><p>Kept Score: ${mark}</p></aside></div>`;
  return `<div class="quizLayout"><article><h2>${title}</h2>Started at ${quizTime(r.started)}<h3>Quiz Instructions</h3><p>Read the information and answer the questions as best you can.</p><hr>${cards}
 <div class="quizSubmit">${!timed ? (sim.q ? soft("backQ", "Previous") : soft("nextQ", "Next")) : ""}<span class="savedAt">${r.quiz.length ? "Saved at " + quizTime(r.savedAt || Date.now()) : ""}</span>${soft("finishQuiz", "Submit Quiz")}</div></article>
 <aside><h4>Questions</h4>${list.map((q, i) => control("jump:" + i, ico(r.flags?.[i] ? "Flag" : r.quiz[i] != null ? "CircleCheck" : "CircleHelp", 15) + " Question " + (i + 1))).join("")}<p>Time Running: ${control("clock", sim.hideClock ? "Show Time" : "Hide Time", "soft")}</p><span class="quizClock" ${sim.hideClock ? "hidden" : ""}>${timeString(timed ? quizSeconds - elapsed : elapsed)}</span></aside></div>`;
}
const timeString = (s) =>
  Math.floor(s / 60) + " Minutes, " + (s % 60) + " Seconds";
setInterval(() => {
  if (checkQuizDeadline()) return;
  const clock = $(".quizClock");
  if (!clock || !sim || sim.page !== "taking") return;
  const elapsed = Math.floor((Date.now() - record().started) / 1000);
  const left = mathsQuiz(sc()) ? quizSeconds - elapsed : elapsed;
  clock.textContent = timeString(Math.max(0, left));
}, 1000);
function jumpToQuestion(n) {
  const el = document.getElementById("question" + n);
  if (!el) return;
  el.scrollIntoView({ block: "nearest" });
  el.tabIndex = -1;
  el.focus({ preventScroll: true });
}
function studentAction(key) {
  const [action, value] = key.split(":"),
    n = Number(value),
    i = sim.calDate ?? 0;
  const mail = sim.sent[sim.openMessage];
  switch (action) {
    case "today":
      sim.calDate = 0;
      break;
    case "miniDay":
      sim.calDate = n;
      sim.calMode = "Week";
      break;
    case "mode":
      sim.calMode = value;
      break;
    case "move":
    case "mini":
      sim.calDate =
        action === "move" && sim.calMode === "Week"
          ? i + n * 7
          : changeMonth(i, n);
      break;
    case "date":
      sim.calDate = n;
      sim.day = n;
      sim.newEvent = true;
      sim.event = null;
      delete sim.draft.event;
      return updateFrame(false);
    case "cancelEvent":
      sim.event = null;
      sim.newEvent = false;
      break;
    case "feed":
      return popup(
        "Calendar Feed",
        "<p>This practice calendar stays in QLearn Quest. It has no external feed.</p>",
        btn("close", "Close", "secondary"),
      );
    case "address":
      return popup(
        "Address book",
        sim.catalog
          .map((c) => "<p>" + c.teacher + " · " + c.name + "</p>")
          .join(""),
        btn("close", "Close", "secondary"),
      );
    case "message":
      sim.openMessage = n;
      break;
    case "archive":
    case "trash":
      mail.folder =
        action === "trash" ? "Trash" : mail.folder ? "Sent" : "Archived";
      sim.openMessage = null;
      break;
    case "reply":
      if (lab.id) return act("compose");
      simulate("compose");
      simulate("selectCourse" + mail.course);
      simulate("teacher");
      sim.draft.subject = "Re: " + mail.subject;
      return updateFrame(false);
    case "messageInfo":
      return popup(
        "Message details",
        "<p>" +
          esc(mail.subject) +
          " · " +
          sim.catalog[mail.course].name +
          "</p>",
        btn("close", "Close", "secondary"),
      );
    case "markRead":
      record().newsRead = record().oldNewsRead = true;
      break;
    case "flag":
      record().flags ??= {};
      record().flags[n] = !record().flags[n];
      break;
    case "jump":
      if (!lab.id || sim.page === "score") {
        if (sim.page === "taking") {
          sim.quizFocus = n;
          saveTask();
        }
        return jumpToQuestion(n);
      }
      return act(n ? "nextQ" : "backQ");
    case "clock":
      sim.hideClock = !sim.hideClock;
      break;
    case "dismissQuiz":
      record().confirmationClosed = true;
      $(".submitted").remove();
      return;
  }
  if (sim.page === "calendar") {
    sim.newEvent = false;
    sim.event = null;
  }
  updateFrame(true);

  document
    .querySelector('[data-ui="student:' + key + '"]')
    ?.focus({ preventScroll: true });
}
function filterStudentList(type, value) {
  const mail = type === "mail",
    nodes = [
      ...document.querySelectorAll(
        mail ? ".mailItem" : ".page-announcements .srow",
      ),
    ];
  nodes.forEach(
    (el) =>
      (el.hidden = !el.textContent
        .toLowerCase()
        .includes(value.trim().toLowerCase())),
  );
  const empty = $(mail ? ".mailEmpty" : ".noticeEmpty");
  if (empty) empty.hidden = nodes.some((el) => !el.hidden);
  if (mail) {
    sim.mailSearch = value;
    const present = nodes.some(
      (el) =>
        !el.hidden && el.dataset.ui === "student:message:" + sim.openMessage,
    );
    document.querySelectorAll(".inboxBar>div button").forEach((b) => {
      b.disabled =
        !present ||
        (sim.folderView === "Trash" && b.dataset.ui === "student:trash");
    });
    if ($(".mailBody")) $(".mailBody").hidden = !present;
  }
}
document.addEventListener("change", ({ target: t }) => {
  if (t.dataset.mail) {
    sim[t.dataset.mail] = t.value;
    sim.openMessage = null;
    sim.mailSearch = "";
    updateFrame(false);
  }
  if (t.matches("[data-notices]")) {
    sim.unread = t.value === "Unread";
    updateFrame(false);
  }
});
document.addEventListener("input", ({ target: t }) => {
  if (t.matches("[data-files]")) {
    const rows = [...document.querySelectorAll(".courseFiles tbody tr")];
    rows.forEach(
      (row) =>
        (row.hidden = !row.cells[0].textContent
          .toLowerCase()
          .includes(t.value.trim().toLowerCase())),
    );
    $(".courseFiles p").hidden = rows.some((row) => !row.hidden);
  }
  if (t.dataset.listFilter) filterStudentList(t.dataset.listFilter, t.value);
  if (t.dataset.quiz != null) {
    if (checkQuizDeadline() || record().finished) return;
    sim.quizFocus = +t.dataset.quiz;
    record().quiz[sim.quizFocus] = t.value;
    record().savedAt = Date.now();
    const i = Math.min(2, +t.dataset.quiz);
    const complete =
      i === 2
        ? record().quiz[2]?.trim() && record().quiz[3]?.trim()
        : t.value.trim();
    const button = document.querySelector('[data-ui="student:jump:' + i + '"]');
    if (button && !record().flags?.[i])
      button.innerHTML =
        ico(complete ? "CircleCheck" : "CircleHelp", 15) +
        " Question " +
        (i + 1);
    $(".savedAt").textContent = "Saved at " + quizTime(record().savedAt);
  }
});
