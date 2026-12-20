// The simulator has no network or school account. Each exercise gets a fresh school.
function school(id = 0, variant = 0, instructor = false) {
  const catalog = instructor ? instructorCourses() : courses;
  const favourites = (
    instructor ? [5, 0, 1, 3, 4, 2, 6, 7, 8] : [5, 0, 1, 3, 4, 2]
  ).filter(
    (i) =>
      !(id === 3 || id === 4 ? i === variant + 3 : id === 29 && i === variant),
  );
  return {
    page: "dash",
    c: 0,
    favourites,
    catalog,
    instructor,
    history: [],
    dismissed: [],
    colours: {},
    events: [],
    notify: [2, 2, 2],
    draft: {},
    sent: [],
    records: catalog.map((c) => ({
      done: false,
      files: [],
      posts: [],
      peer: [],
      shared: "",
      word: "",
      text: "",
      attempts: [],
      marked: (id >= 22 && id <= 24) || (!id && c.i === 0),
      quiz: [],
      status: "",
      ...((id >= 22 && id <= 24) || (!id && c.i === 0)
        ? { attempts: [fileName(c, 0)] }
        : {}),
    })),
  };
}
let sim;
const sc = () => sim.catalog[sim.c],
  record = () => sim.records[sim.c];
const ctl = (key, label, css = "", extra = "") =>
  `<button type="button" data-s="${key}" class="${css}" ${extra}>${label}</button>`;
const field = (name, label, multi = false, initial = "") =>
  `<label class="field">${label}<${multi ? "textarea" : "input"} maxlength="500" data-field="${name}" ${multi ? 'rows="3"' : `value="${esc(sim.draft[name] ?? initial)}"`}>${multi ? esc(sim.draft[name] ?? initial) + "</textarea>" : ""}</label>`;
const row = (key, icon, name, desc = "") =>
  ctl(
    key,
    `${ico(icon, 21)}<span><b>${name}</b>${desc ? `<small>${desc}</small>` : ""}</span>${ico("ChevronRight", 16)}`,
    "srow",
  );
const primary = (k, label) => ctl(k, label, "sprimary");
const soft = (k, label) => ctl(k, label, "soft");
const note = (message, css = "") => `<div class="note ${css}">${message}</div>`;
const localNav = {
  home: "Home",
  announcements: "Announcements",
  modules: "Modules",
  assignments: "Assignments",
  discussions: "Discussions",
  quizzes: "Quizzes",
  grades: "Marks",
  notebook: "Notebook",
  microsoft: "Microsoft Education",
  collabs: "Collaborations",
};
const sections = {
  account: "notifications",
  courses: "all",
  dash: "todo",
  inbox: "compose sent",
  modules: "lesson resources reader preview external",
  announcements: "news",
  assignments: "task editor submission receipt",
  grades: "result",
  discussions: "thread",
  quizzes: "quiz taking score",
  collabs: "shared",
};
const deadline = (c) => "Due " + c.day + " Jun at 3:00 pm";
const ordered = () => sim.catalog.slice().sort((a, b) => a.day - b.day);
const todoItems = () =>
  ordered()
    .filter((c) => !sim.records[c.i].attempts.length)
    .map((c) =>
      row("todo" + c.i, "FilePenLine", c.task, c.name + " 7 · " + deadline(c)),
    )
    .join("") || note("All assignments submitted.", "positive");
const intro = (c) =>
  c.i === 2 && !lab.id
    ? "A set is a collection of distinct elements. Write the elements between braces. For example, the set of even numbers from 1 to 6 is {2, 4, 6}."
    : [
        "A persuasive speech starts with a clear opinion. Explain why the issue matters to your audience. Include examples that support your view.",
        "A habitat supplies food, water and shelter. Mangrove roots provide a nursery for young fish. Notice how living things depend on their surroundings.",
        "Fractions can name equal amounts. Multiply the top and bottom by the same number. Try doubling both parts of a half.",
        "Use the legend to read a map. The scale tells us the distance between points. North is often at the top.",
        "A good app solves a problem. Ask who will use it and why. Draw a screen that meets that need.",
        "Warm up before exercise. Start slowly and increase your effort gradually. Choose a safe space.",
      ][c.source ?? c.i];
const quizData = (c) =>
  c.i === 1
    ? [
        "Which part absorbs water?",
        ["Flower", "Roots", "Leaf"],
        1,
        "Roots help anchor plants.",
      ]
    : [
        "Which fraction equals one half?",
        ["2/4", "1/4", "3/4"],
        0,
        "Two quarters equal one half.",
      ];
const samIdea = (c) =>
  [
    "Start with a question to engage the audience.",
    "A pond provides a home for frogs.",
    "Two quarters make one half.",
    "Look for parks on the map.",
    "My app helps me track homework.",
    "Try some gentle jogging.",
  ][c.source ?? c.i];
function screenContent(p, c, r) {
  const { name, task, lesson, topic, teacher, prompt, resource, day } = c;
  if (!instructor()) {
    const view = studentScreen(p, c, r);
    if (view != null) return view;
  }
  const courses = sim.catalog;
  const head = (t) => `<h2>${t}</h2>`;
  const selected = sim.detail;
  const format = lab?.id === 29 ? "DOCX" : "DOCX, PDF";
  const types =
    soft("formats", ico("Info") + " Accepted file types") +
    (r.types ? note("Allowed formats for this upload · " + format) : "");
  const n = r.attempts.length;

  const feedback = () =>
    `<div class="feedback">${soft("comments", "Comments")}${soft("annotation", "View feedback")}${soft("rated", "Rubric results")}</div>${selected === "comments" ? note("<b>" + teacher + "</b><br>Good start. Add a second example and explain how it supports your answer.") : selected === "annotation" ? `<div class="doc"><b>${task}</b><p><mark>${esc(r.word || example[c.i] || samIdea(c))}</mark></p>${note(teacher + " · Explain this example in more detail.")}</div>` : selected === "rated" ? rubricHTML(true) : ""}`;
  switch (p) {
    case "dash":
      return dashboard();
    case "notebook":
      return (
        head("Notebook") +
        field("notes", "Class notes", true, r.notes) +
        primary("saveNotes", "Save notes") +
        (r.notes ? note(esc(r.notes), "positive") : "")
      );
    case "microsoft":
      return (
        head("Microsoft Education") +
        row("editor", "FileText", task, "Open Word template") +
        row("collabs", "Users", "Collaborations")
      );
    case "todo":
      return head("To Do") + todoItems();
    case "courses":
      return (
        head("Courses") +
        row(
          "all",
          "Library",
          "All Courses",
          "View all enrolments and choose favourites",
        ) +
        sim.favourites
          .map((i) =>
            row(
              "course" + i,
              courses[i].icon,
              courses[i].name + " 7",
              courses[i].teacher,
            ),
          )
          .join("")
      );
    case "all":
      return (
        head("All Courses") +
        "<p>Star a course to show it on your Dashboard.</p>" +
        courses
          .map(
            (a) =>
              `<div class="listLine">${ctl("star" + a.i, ico("Star", 22), sim.favourites.includes(a.i) ? "gold" : "", `aria-label="Favourite ${a.name}" aria-pressed="${sim.favourites.includes(a.i)}"`)}${row("course" + a.i, a.icon, a.name + " 7", "Student · Term 2")}</div>`,
          )
          .join("")
      );
    case "calendar":
      return (
        head("Calendar") +
        `<div class="flex"><h3>June 2026</h3>${primary("newEvent", ico("Plus") + " Event")}</div>
 <div class="filter">Courses ${ctl("filterAll", "All", sim.filter == null ? "picked" : "")}${courses.map((a) => ctl("filter" + a.i, a.name, sim.filter === a.i ? "picked" : "")).join("")}</div>
 <div class="calgrid">${Array.from(
   { length: 14 },
   (_, i) =>
     `<div class="${i === 0 ? "today" : ""}"><b>${["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][i % 7]} ${8 + i}</b>${courses
       .filter(
         (a) => a.day === 8 + i && (sim.filter == null || sim.filter === a.i),
       )
       .map((a) =>
         ctl("event" + a.i, a.task, "tile", `style="background:${a.colour}"`),
       )
       .join("")}${sim.events
       .filter((e) => e.day === i)
       .map((e) => `<span class="tile">${esc(e.title)}</span>`)
       .join("")}</div>`,
 ).join("")}</div>
 ${sim.event != null ? note("<b>" + courses[sim.event].task + "</b> · " + courses[sim.event].name + " · " + deadline(courses[sim.event]) + " " + soft("openTask", "Open assignment")) : ""}
 ${sim.newEvent ? `<div class="picker"><h3>Personal event · June</h3><div class="filter">${Array.from({ length: 14 }, (_, i) => ctl("day" + i, String(8 + i), sim.day === i ? "picked" : "")).join("")}</div>${field("event", "Event title")}${primary("saveEvent", "Save event")}</div>` : ""}`
      );
    case "notifications":
      return (
        head("Notification settings") +
        "<p>Practice email · changes save automatically.</p>" +
        ["Announcements", "Due dates", "Grading"]
          .map(
            (item, i) =>
              `<h3>${item}</h3><div class="filter">${["Notify immediately", "Daily summary", "Off"].map((label, j) => ctl("notify" + i + j, label, sim.notify[i] === j ? "picked" : "", `aria-pressed="${sim.notify[i] === j}"`)).join("")}</div>`,
          )
          .join("")
      );
    case "inbox":
      return (
        head("Inbox") +
        primary("compose", ico("PenLine") + " Compose") +
        row("readMail", "Inbox", "Welcome to Year 7", "Student support") +
        (selected === "readMail"
          ? note(
              "Welcome, Alex. Check course announcements each week for important updates.",
            )
          : "") +
        "<h3>Sent</h3>" +
        sim.sent
          .map((m) =>
            note(
              "<b>" +
                esc(m.subject) +
                "</b> · " +
                m.to +
                "<p>" +
                esc(m.body) +
                "</p>" +
                m.file,
            ),
          )
          .join("")
      );
    case "compose":
      return (
        head("New message") +
        `<p>Course</p><div class="filter">${courses.map((a) => ctl("selectCourse" + a.i, a.name, sim.mail === a.i ? "picked" : "")).join("")}</div>` +
        (sim.mail == null
          ? ""
          : `<p>To ${ctl("teacher", ico("UserRound") + teacher, sim.teacher ? "picked" : "soft")}</p>${field("subject", "Subject")}${field("body", "Message", true)}${soft("paperclip", ico("Paperclip") + " Attach")} ${sim.attachment || ""}${sim.picker ? filePicker(c, r) : primary("send", ico("Send") + " Send")}`) +
        note("Only use made-up details. Messages stay in the practice school.")
      );
    case "home":
      return courseHome(c);
    case "modules":
      return moduleList(c, r);
    case "lesson":
      return lessonPage(c, r);
    case "reader":
      return (
        head("Immersive Reader") +
        soft("spacing", "Increase spacing " + (sim.spacing ? "✓" : "")) +
        soft("focus", "Line focus " + (sim.focus ? "✓" : "")) +
        primary("speak", ico("Volume2") + " Read aloud") +
        `<p class="reading ${sim.spacing ? "spaced" : ""} ${sim.focus ? "focused" : ""}">${intro(
          c,
        )
          .split(". ")
          .map(
            (sentence) => "<span>" + sentence.replace(/\.$/, "") + ". </span>",
          )
          .join("")}</p>` +
        soft("lesson", "Exit reader")
      );
    case "resources":
      return (
        head("Lesson resources") +
        row(
          "sheet",
          "FileText",
          c.file + "-worksheet.txt",
          "Preview worksheet",
        ) +
        row("external", "ExternalLink", resource, "Practice resource link") +
        soft("prev", ico("ChevronLeft") + " Previous") +
        soft("task", "Next " + ico("ChevronRight"))
      );
    case "preview":
      return (
        head("Worksheet preview") +
        `<div class="doc"><h3>${lesson}</h3><p>${prompt}</p><p>Example 1 ____________________</p><p>Example 2 ____________________</p></div>` +
        primary("download", ico("Download") + " Download") +
        soft("closePreview", "Close preview") +
        (sim.saved
          ? note(
              "Worksheet saved to practice Downloads. " +
                ctl("localCopy", "Save a copy on this device"),
            )
          : "")
      );
    case "external":
      return (
        head(resource) +
        note("Practice website · " + name) +
        `<p class="prose">${samIdea(c)} ${intro(c)}</p>` +
        soft("resources", "Return to QLearn")
      );
    case "announcements":
      return (
        head("Announcements") +
        row(
          "news",
          "Megaphone",
          "Week 2 update · What to bring",
          teacher + " · 8 June",
        ) +
        row(
          "oldNews",
          "Megaphone",
          "Welcome to " + name,
          teacher + " · 1 June",
        ) +
        (selected === "oldNews"
          ? note("Start with Modules for your weekly learning.")
          : "")
      );
    case "news":
      return (
        head("Week 2 update") +
        `<h3>${teacher} · 8 June</h3><p>${c.notice} Check the rubric for ${task} before starting.</p>` +
        row("equipment", "Paperclip", "Equipment list", "Attachment") +
        (selected === "equipment"
          ? note(
              "Equipment · Laptop, pencil case and " +
                c.notice.replace(/^Bring (a |your )?/, "").split(" on ")[0] +
                ".",
            )
          : "") +
        row("annTask", "FilePenLine", task, deadline(c))
      );
    case "assignments":
      return assignmentList(c, r);
    case "task":
      return (
        assignmentHeader(c, r) +
        soft("dates", "Availability details") +
        (selected === "dates"
          ? note(
              "Available from 1 June · Due " +
                day +
                " June at 3 pm · Until " +
                (day + 2) +
                " June at 3 pm",
            )
          : "") +
        soft("rubric", "View rubric") +
        (selected === "rubric" ? rubricHTML(false) : "") +
        row(
          "editor",
          "FileText",
          "Word template · " + c.file + ".docx",
          "Microsoft 365 · " + (r.word ? "Saved" : "Open to edit"),
        ) +
        (n
          ? note("✓ Submitted · Attempt " + n, "positive") +
            primary("receipt", "Submission Details") +
            (n < 2
              ? soft("retry", "New Attempt")
              : note("No more attempts available."))
          : primary("begin", "Start Assignment"))
      );
    case "editor":
      return (
        head("Word · " + c.file + ".docx") +
        `<div class="doc"><h3>${lesson}</h3>${field("word", prompt, true, r.word)}</div>` +
        primary("saveWord", ico("Cloud") + " Save to OneDrive")
      );
    case "submission":
      return (
        assignmentHeader(c, r) +
        submissionTabs(r) +
        (r.mode === "upload"
          ? uploadPanel(c, r, types)
          : r.mode === "cloud"
            ? r.word
              ? row(
                  "attach",
                  r.attached ? "CircleCheck" : "FileText",
                  c.file + ".docx",
                  r.attached ? "Attached" : "OneDrive · saved",
                ) + note(esc(r.word))
              : row(
                  "editor",
                  "FileText",
                  "Edit Word template",
                  "Save your document to OneDrive first",
                )
            : r.mode === "text"
              ? `<div class="doc"><div class="filter">${[
                  ["bold", "Bold"],
                  ["list", "Bulleted list"],
                  ["link", "Insert class link"],
                ]
                  .map(([k, l]) =>
                    ctl(
                      k,
                      ico(
                        k === "bold" ? "Bold" : k === "list" ? "List" : "Link",
                      ) + l,
                      r[k] ? "picked" : "",
                    ),
                  )
                  .join(
                    "",
                  )}</div><p>${r.bold ? "<b>" + task + "</b>" : "<mark>" + task + "</mark>"}</p><div class="listLine">${r.list ? "• " : ""}${field("text", prompt, true, r.text)}</div>${r.link ? ctl("external", resource) : ""}${soft("saveText", "Save draft")}${r.text ? note("Draft saved · ready to submit.", "positive") : ""}</div>`
              : r.mode === "studio"
                ? studioPanel(r)
                : note("Choose how you would like to submit.")) +
        (r.mode && !sim.picker
          ? '<div class="submitBar">' +
            soft("task", "‹ Previous") +
            primary("submit", "Submit Assignment") +
            soft("assignments", "Next ›") +
            "</div>"
          : "")
      );
    case "receipt":
    case "result":
      return (
        head("Submission Details") +
        `<h3>${task}</h3>` +
        r.attempts
          .map((a, i) =>
            note(
              "<b>✓ Submitted · Attempt " +
                (i + 1) +
                "</b><br>" +
                esc(a) +
                " · 8 June, " +
                (10 + i) +
                ":00 am",
              "positive",
            ),
          )
          .join("") +
        (r.marked
          ? "<h3>Result · 15 / 20</h3>" + feedback()
          : note("Submitted, awaiting grade.")) +
        (n < 2
          ? soft("retry", "New Attempt")
          : note("No more attempts available."))
      );
    case "grades":
      return (
        head("Marks") +
        '<div class="marksHeader">Assignment <span>Status / Mark</span></div>' +
        row("missing", "CircleAlert", "Reflection", "Missing") +
        (selected === "missing"
          ? note(
              "No submission received. Check the deadline and ask your teacher about late work.",
              "warn",
            )
          : "") +
        row(
          "pending",
          "Clock",
          "Learning journal",
          "Submitted, awaiting grade",
        ) +
        (selected === "pending"
          ? note("Submitted on 5 June. No result has been released.")
          : "") +
        row(
          n ? "result" : "task",
          "FileCheck2",
          task,
          r.marked
            ? "15 / 20 · Feedback available"
            : n
              ? "Submitted, awaiting grade"
              : "Not submitted",
        )
      );
    case "quizzes":
      return (
        head("Quizzes") +
        row("quiz", "Timer", "Quick quiz", "2 questions · 1 attempt")
      );
    case "quiz":
      return (
        head("Quick quiz") +
        "<p>2 questions · No time limit · 1 attempt</p>" +
        (r.finished
          ? primary("score", "View results")
          : primary("take", "Take the quiz"))
      );
    case "taking": {
      const [question, answers, , tf] = quizData(c),
        idx = sim.q;
      return (
        head("Question " + (idx + 1) + " of 2") +
        "<h3>" +
        (idx ? tf : question) +
        "</h3>" +
        (idx ? ["True", "False"] : answers)
          .map((a, i) =>
            ctl(
              idx ? a.toLowerCase() : "answer" + i,
              ico(r.quiz[idx] === i ? "CircleDot" : "Circle") + a,
              "srow",
            ),
          )
          .join("") +
        (idx
          ? soft("backQ", "Previous") + primary("finishQuiz", "Submit quiz")
          : primary("nextQ", "Next"))
      );
    }
    case "score":
      return (
        head("Quiz submitted") +
        note(
          "Score · " +
            ((r.quiz[0] === quizData(c)[2] ? 1 : 0) +
              (r.quiz[1] === 0 ? 1 : 0)) +
            " / 2 · Attempt 1 of 1",
          "positive",
        )
      );
    case "discussions":
      return (
        head("Discussions") +
        row("thread", "MessageCircle", topic, "Class discussion")
      );
    case "thread":
      return (
        head(topic) +
        "<p>" +
        prompt +
        "</p>" +
        soft("reply", "Reply") +
        (selected === "reply"
          ? field("post", "Your idea", true) + primary("post", "Post reply")
          : "") +
        r.posts.map((a) => note("Alex · " + esc(a))).join("") +
        "<hr><h3>Sam</h3><p>" +
        samIdea(c) +
        "</p>" +
        soft("peer", "Reply to Sam") +
        (selected === "peer"
          ? field("peer", "Your reply to Sam", true) +
            primary("postPeer", "Post reply")
          : "") +
        r.peer.map((a) => note("Alex to Sam · " + esc(a))).join("")
      );
    case "collabs":
      return (
        head("Collaborations") +
        row(
          "shared",
          "Users",
          topic + " · Group ideas",
          "Microsoft 365 · shared Word document",
        )
      );
    case "shared":
      return (
        head("Word · Group ideas") +
        `<div class="doc"><h3>Sam’s section</h3><p>${samIdea(c)}</p>${selected === "mine" ? field("shared", "Alex · Your section", true, r.shared) + primary("saveShared", "Save contribution") : row("mine", "PenLine", "Alex · Your section", esc(r.shared) || "Add an idea")}</div>` +
        soft("versions", "Version history") +
        (selected === "versions"
          ? note(
              (r.shared ? "10:15 am · Alex added an idea<br>" : "") +
                "9:00 am · Sam added an idea",
            )
          : "")
      );
  }
}
function rubricHTML(marked) {
  return (
    `<div class="rubric"><div>Criteria</div><div>Developing</div><div>Strong</div><b>Evidence</b>${ctl("develop", "One example", marked ? "picked" : "")}${ctl("criterion", "Two explained examples")}<b>Clarity</b>${ctl("simple", "Some clear ideas")}${ctl("clear", "Clear throughout", marked ? "picked" : "")}</div>` +
    (marked
      ? note("Evidence 5/10 · Clarity 10/10")
      : sim.criterion
        ? note(sim.criterion)
        : "")
  );
}

// Apply a real simulator action. A validation message leaves the current step open.
function simulate(k) {
  const a = +(k.match(/\d+$/)?.[0] || 0),
    r = record(),
    c = sc(),
    d = sim.draft;
  const go = (page) => {
    if (sim.page === "reader" && page !== "reader") stopReading();
    if (page === "home") {
      sim.term = null;
      sim.reading = null;
    }
    if (page === "modules") sim.reading = null;
    if (page === "home")
      sim.history = [sim.c, ...sim.history.filter((i) => i !== sim.c)].slice(
        0,
        8,
      );
    if (sim.page === "modules") r.expanded = sim.week2;
    Object.assign(sim, {
      drawer: null,
      dashMenu: false,
      hideMenu: false,
      collapsedDetails: false,
      showComments: false,
      groupType: false,
      hiddenGroups: {},
      page,
      detail: "",
      picker: false,
      options: null,
      event: null,
      newEvent: false,
      week1: false,
      week2: page === "modules" && !!r.expanded,
      week3: false,
      requirements: false,
      criterion: "",
      draft: {},
    });
  };
  if (k === "news" || k === "oldNews") r[k + "Read"] = true;
  const has = (key) => d[key]?.trim().length >= 3;
  if (
    [
      "account",
      "courses",
      "history",
      "search",
      "help",
      "studioTray",
      "admin",
    ].includes(k)
  ) {
    sim.drawer = sim.drawer === k ? null : k;
    return;
  }
  if (/^course\d/.test(k)) {
    sim.c = a;
    go("home");
  } else if (/^star/.test(k)) {
    sim.favourites = sim.favourites.includes(a)
      ? sim.favourites.filter((i) => i !== a)
      : sim.favourites.concat(a);
  } else if (/^options/.test(k)) sim.options = a;
  else if (/^colour/.test(k))
    sim.colours[sim.options] = ["#12705f", "#b13e51"][a];
  else if (/^filter/.test(k)) sim.filter = k === "filterAll" ? null : a;
  else if (/^event\d/.test(k)) {
    sim.event = a;
    sim.newEvent = false;
  } else if (/^day/.test(k)) sim.day = k.startsWith("dayNeg") ? -a : a;
  else if (/^notify/.test(k)) sim.notify[Math.floor(a / 10)] = a % 10;
  else if (/^todo\d/.test(k)) {
    sim.c = a;
    go("task");
  } else if (/^selectCourse/.test(k)) {
    sim.mail = sim.c = a;
    sim.teacher = false;
    sim.attachment = "";
  } else if (/^file\d/.test(k)) {
    const file = fileName(c, a);
    if (sim.page === "compose") sim.attachment = file;
    else if (a === 2 && lab?.id === 29) r.rejected = true;
    else {
      if (!r.files.includes(file)) r.files.push(file);
      r.rejected = false;
    }
    sim.picker = false;
    sim.reopen = false;
  } else if (/^remove/.test(k)) r.files.splice(a, 1);
  else if (/^answer/.test(k)) r.quiz[0] = a;
  else
    switch (k) {
      case "first":
        sim.favourites = [
          sim.options,
          ...sim.favourites.filter((i) => i !== sim.options),
        ];
        sim.options = null;
        break;
      case "closeCard":
        sim.options = null;
        break;
      case "newEvent":
        delete d.event;
        sim.newEvent = true;
        sim.day = null;
        sim.event = null;
        break;
      case "openTask":
        sim.c = sim.event;
        go("task");
        break;
      case "saveEvent":
        if (!has("event") || sim.day == null)
          return "Choose a date and enter an event title of at least 3 characters.";
        sim.events.push({ day: sim.day, title: d.event });
        if (!instructor()) {
          sim.calDate = sim.day;
          sim.filter = null;
        }
        go("calendar");
        break;
      case "compose":
        sim.teacher = false;
        sim.mail = null;
        sim.attachment = "";
        go(k);
        break;
      case "teacher":
        sim.teacher = true;
        break;
      case "saveNotes":
        r.notes = d.notes ?? r.notes ?? "";
        break;
      case "paperclip":
      case "choose":
      case "addFile":
        sim.fileSelection = null;
        sim.folder = "Documents";
        sim.picker = true;
        break;
      case "cancelFile":
        sim.picker = false;
        break;
      case "send":
        if (!sim.teacher || !has("subject") || !has("body"))
          return "Choose a recipient and enter a subject and a message of at least 3 characters each.";
        sim.sent.push({
          course: sim.c,
          subject: d.subject,
          body: d.body,
          to: c.teacher,
          file: sim.attachment,
        });
        if (!instructor()) {
          sim.folderView = "Sent";
          sim.mailFilter = "";
          sim.mailSearch = "";
          sim.openMessage = sim.sent.length - 1;
        }
        go("inbox");
        break;
      case "prev":
        go("lesson");
        break;
      case "next":
        if (c.i === 2 && !lab.id && !sim.reading) {
          sim.reading = "Wk 01 - L02 - Probability: Experiments and Outcomes";
          go("lesson");
          break;
        }
        go("resources");
        break;
      case "closePreview":
        go("resources");
        break;
      case "sheet":
        sim.saved = false;
        go("preview");
        break;
      case "download":
        sim.saved = true;
        break;
      case "localCopy": {
        const link = document.createElement("a");
        link.download = c.file + "-worksheet.txt";
        link.href =
          "data:text/plain;charset=utf-8," +
          encodeURIComponent(
            c.lesson + "\n" + c.prompt + "\nExample 1:\nExample 2:",
          );
        link.click();
        break;
      }
      case "mark":
        r.done = true;
        break;
      case "spacing":
      case "focus":
      case "week1":
      case "week2":
      case "week3":
      case "requirements":
        sim[k] = !sim[k];
        break;
      case "speak":
        startReading(intro(c));
        break;
      case "readMail":
      case "equipment":
      case "oldNews":
      case "dates":
      case "comments":
      case "annotation":
      case "rated":
      case "missing":
      case "pending":
      case "reply":
      case "peer":
      case "mine":
      case "versions":
        sim.detail = k;
        break;
      case "annTask":
        go("task");
        break;
      case "rubric":
        sim.detail = k;
        sim.criterion = "";
        break;
      case "criterion":
      case "develop":
      case "simple":
      case "clear":
        sim.criterion = {
          criterion:
            "Strong evidence · Include two relevant examples and explain how each supports your idea.",
          develop: "Developing evidence · Add a second example.",
          simple: "Developing clarity · Connect your ideas.",
          clear: "Strong clarity · Ideas are clearly connected.",
        }[k];
        break;
      case "saveWord":
        if (d.word == null && r.word) {
          go("task");
          break;
        }
        if (!has("word")) return "Write a short answer before saving.";
        r.word = d.word;
        go("task");
        break;
      case "begin":
      case "retry":
        r.files = [];
        r.types = false;
        r.video = "";
        r.mode = lab.id ? "" : "upload";
        r.attached = false;
        go("submission");
        break;
      case "formats":
        r.types = true;
        break;
      case "studio":
      case "upload":
      case "cloud":
      case "text":
        r.mode = k;
        sim.picker = false;
        break;
      case "bold":
      case "list":
      case "link":
        r[k] = !r[k];
        break;
      case "saveText":
        if (d.text == null && r.text) break;
        if (!has("text")) return "Enter your answer before saving the draft.";
        r.text = d.text;
        break;
      case "attach":
        r.attached = true;
        break;
      case "submit": {
        if (r.mode === "text" && has("text")) r.text = d.text;
        const submitted =
          r.mode === "upload"
            ? r.files.join(", ")
            : r.mode === "text"
              ? r.text
              : r.mode === "studio"
                ? r.video
                : r.attached && c.file + ".docx";
        if (r.mode === "text" && d.text != null && !has("text"))
          return "Enter a response of at least 3 characters.";
        if (!submitted)
          return "Choose a file, attach a document or enter a response before submitting.";
        r.attempts.push(submitted);
        r.marked = lab?.id === 30;
        go("task");
        break;
      }
      case "take":
        if (r.finished || (!instructor() && expireMaths(c, r))) {
          go("score");
          break;
        }
        r.started ??= Date.now();
        sim.q = 0;
        go("taking");
        break;
      case "backQ":
        sim.q = 0;
        break;
      case "nextQ":
        if (r.quiz[0] == null) return "Choose an answer first.";
        sim.q = 1;
        break;
      case "true":
      case "false":
        r.quiz[1] = k === "true" ? 0 : 1;
        break;
      case "finishQuiz":
        if (!instructor() && mathsQuiz(c)) {
          if (expireMaths(c, r)) {
            go("score");
            break;
          }
          if (![0, 1, 2, 3].every((i) => r.quiz[i]?.trim()))
            return "Complete all four answer fields before submitting.";
        } else if (r.quiz[1] == null || r.quiz[0] == null)
          return "Answer both questions first.";
        r.ended = Date.now();
        r.finished = true;
        go("score");
        break;
      case "post":
      case "postPeer": {
        const key = k === "post" ? "post" : "peer";
        if (!has(key)) return "Write a response before posting.";
        r[key === "post" ? "posts" : "peer"].push(d[key]);
        d[key] = "";
        sim.detail = "";
        break;
      }
      case "saveShared":
        if (!has("shared") || d.shared.trim() === samIdea(c))
          return "Write your own idea in your section.";
        r.shared = d.shared;
        sim.detail = "";
        break;
      default:
        go(k);
    }
}
