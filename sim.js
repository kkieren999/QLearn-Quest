// The simulator has no network or school account. Each exercise gets a fresh school.
function school(id = 0, variant = 0) {
  const favourites = [0, 1, 2, 3, 4, 5].filter(
    (i) =>
      !(id === 3 || id === 4 ? i === variant + 3 : id === 29 && i === variant),
  );
  return {
    page: "dash",
    c: 0,
    favourites,
    colours: {},
    events: [],
    notify: [2, 2, 2],
    draft: {},
    sent: [],
    records: courses.map((c) => ({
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
const sc = () => courses[sim.c],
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
const globals = [
  ["account", "CircleUserRound", "Account"],
  ["dash", "LayoutDashboard", "Dashboard"],
  ["courses", "BookOpen", "Courses"],
  ["calendar", "CalendarDays", "Calendar"],
  ["inbox", "Inbox", "Inbox"],
];
const localNav = {
  home: "Home",
  announcements: "Announcements",
  modules: "Modules",
  assignments: "Assignments",
  discussions: "Discussions",
  quizzes: "Quizzes",
  grades: "Grades",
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
function simHTML() {
  const { page, c } = sim,
    course = sc();
  const parent =
    Object.keys(sections).find((k) => sections[k].split(" ").includes(page)) ||
    page;
  const inside = !!localNav[parent];
  const global = inside ? "courses" : parent;
  return `<nav class="global" aria-label="Simulated global navigation"><strong>Q<span>Learn</span></strong>${globals.map(([key, icon, title]) => ctl(key, ico(icon, 25) + title, global === key ? "current" : "")).join("")}</nav>
 <div class="viewport">
 ${inside ? `<div class="crumb">${ico("Menu")}${ctl("home", course.name + " 7")}${ico("ChevronRight", 16)} ${localNav[parent]}</div>` : ""}
 <div class="inner">${
   inside
     ? `<nav class="subject" aria-label="Course navigation"><small>Year 7 · Term 2</small>${Object.entries(
         localNav,
       )
         .map(([key, name]) => ctl(key, name, parent === key ? "active" : ""))
         .join("")}</nav>`
     : ""
 }
 <section class="sheet" aria-label="Simulated QLearn content">${screenContent(page, course, record())}</section></div></div>`;
}
const deadline = (c) => "Due " + c.day + " Jun at 3:00 pm";
const ordered = () => courses.slice().sort((a, b) => a.day - b.day);
const todoItems = () =>
  ordered()
    .filter((c) => !sim.records[c.i].attempts.length)
    .map((c) =>
      row("todo" + c.i, "FilePenLine", c.task, c.name + " 7 · " + deadline(c)),
    )
    .join("") || note("All assignments submitted.", "positive");
const intro = (c) =>
  [
    "A persuasive speech starts with a clear opinion. Explain why the issue matters to your audience. Include examples that support your view.",
    "A habitat supplies food, water and shelter. Mangrove roots provide a nursery for young fish. Notice how living things depend on their surroundings.",
    "Fractions can name equal amounts. Multiply the top and bottom by the same number. Try doubling both parts of a half.",
    "Use the legend to read a map. The scale tells us the distance between points. North is often at the top.",
    "A good app solves a problem. Ask who will use it and why. Draw a screen that meets that need.",
    "Warm up before exercise. Start slowly and increase your effort gradually. Choose a safe space.",
  ][c.i];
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
  ][c.i];
function filePicker(c, r) {
  return `<div class="picker"><h3>${ico("Folder")} Practice laptop · Documents</h3>${[0, 2, 1, 3].map((n) => row("file" + n, "FileText", fileName(c, n), n === 2 ? "PDF document" : "Word document")).join("")}${soft("cancelFile", "Cancel")}</div>`;
}
function screenContent(p, c, r) {
  const { name, task, lesson, topic, teacher, prompt, resource, day } = c;
  const head = (t) => `<h2>${t}</h2>`;
  const banner = `<div class="subjectBanner" style="--course:${c.colour}">${ico(c.icon, 42)}<div>Year 7 · Term 2<h2>${name}</h2></div></div>`;
  const assignmentRow = row("task", "FilePenLine", task, deadline(c));
  const selected = sim.detail;
  const format = lab?.id === 29 ? "DOCX" : "DOCX, PDF";
  const types =
    soft("formats", ico("Info") + " Accepted file types") +
    (r.types ? note("Allowed formats for this upload · " + format) : "");
  const n = r.attempts.length;
  const details = `<h3>${task}</h3><p>${deadline(c)} · 20 points</p><p>${prompt} Include two examples and explain each one.</p>`;
  const feedback = () =>
    `<div class="feedback">${soft("comments", "Comments")}${soft("annotation", "View feedback")}${soft("rated", "Rubric results")}</div>${selected === "comments" ? note("<b>" + teacher + "</b><br>Good start. Add a second example and explain how it supports your answer.") : selected === "annotation" ? `<div class="doc"><b>${task}</b><p><mark>${esc(r.word || example[c.i] || samIdea(c))}</mark></p>${note(teacher + " · Explain this example in more detail.")}</div>` : selected === "rated" ? rubricHTML(true) : ""}`;
  switch (p) {
    case "dash":
      return `${head("Dashboard")}<div class="dashgrid"><div class="classes">${
        sim.favourites
          .map((i) => {
            const a = courses[i];
            return `<div class="classcard" style="--course:${sim.colours[i] || a.colour}">
  ${ctl("course" + i, `<span class="cover">${ico(a.icon, 44)}</span><span class="clabel"><b>${a.name} 7</b><small>Year 7 · ${a.teacher}</small></span>`, "cardclick")}
  ${ctl("options" + i, "•••", "dots", `aria-label="${a.name} card options"`)}
  ${sim.options === i ? `<div class="pop"><b>Card colour</b>${ctl("colour0", "Teal", sim.colours[i] === "#12705f" ? "picked" : "")}${ctl("colour1", "Coral", sim.colours[i] === "#b13e51" ? "picked" : "")}${ctl("first", ico("ArrowUp", 15) + " Move to top")}${ctl("closeCard", "Close")}</div>` : ""}</div>`;
          })
          .join("") ||
        note("Star a subject under Courses → All Courses to show it here.")
      }</div><aside class="tasks">${ctl("todo", "To Do " + ico("ChevronRight", 16), "tdtitle")}${todoItems()}</aside></div>`;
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
    case "account":
      return (
        head("Account") +
        "<h3>Alex · Year 7</h3>" +
        row(
          "notifications",
          "Bell",
          "Notifications",
          "Manage your practice email preferences",
        )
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
      return (
        banner +
        `<h3>Welcome to ${name}!</h3><p>${teacher} · Check announcements before starting your weekly activities.</p>` +
        row("modules", "Folders", "Weekly modules", topic) +
        row("announcements", "Megaphone", "Announcements", "Week 2 update") +
        row("assignments", "FilePenLine", "Assignments", task)
      );
    case "modules":
      return (
        head("Modules") +
        row(
          "week1",
          sim.week1 ? "ChevronDown" : "ChevronRight",
          "Week 1 · Getting started",
          "Complete",
        ) +
        (sim.week1
          ? note("You finished your introduction to " + name + ".")
          : "") +
        row(
          "week2",
          sim.week2 ? "ChevronDown" : "ChevronRight",
          "Week 2 · " + topic,
          r.done ? "Complete" : "1 requirement",
        ) +
        soft("requirements", ico("ListChecks") + " Week 2 requirements") +
        (sim.requirements
          ? note(
              lesson +
                " · " +
                (r.done ? "Completed" : "Mark as done to unlock Week 3."),
            )
          : "") +
        (sim.week2
          ? `<div class="indent">${row("lesson", r.done ? "CircleCheck" : "BookOpen", lesson, r.done ? "Done" : "Mark as done")}${row("resources", "Files", "Lesson resources")}${assignmentRow}</div>`
          : "") +
        row(
          "week3",
          r.done ? "ChevronDown" : "Lock",
          "Week 3 · Extension",
          r.done ? "Unlocked" : "Locked",
        ) +
        (sim.week3
          ? r.done
            ? note(
                "Extension · Compare two examples of " +
                  topic.toLowerCase() +
                  " and explain the differences.",
                "positive",
              )
            : note(
                "Week 3 is locked. Complete the Week 2 requirements first.",
                "warn",
              )
          : "")
      );
    case "lesson":
      return (
        head(lesson) +
        soft("reader", ico("BookOpen") + " Immersive Reader") +
        `<p class="prose">${intro(c)}</p><h3>Your task</h3><p>${prompt}</p>` +
        primary(
          "mark",
          ico(r.done ? "Check" : "Square") +
            (r.done ? " Done" : " Mark as done"),
        ) +
        "<hr>" +
        soft("next", "Next " + ico("ChevronRight"))
      );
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
      return head("Assignments") + assignmentRow;
    case "task":
      return (
        head("Assignment") +
        details +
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
        head(task) +
        `<p>${prompt}</p><div class="filter">${[
          ["upload", "File Upload"],
          ["text", "Text Entry"],
          ["cloud", "Microsoft 365"],
        ]
          .map(([k, l]) => ctl(k, l, r.mode === k ? "picked" : ""))
          .join("")}</div>` +
        (r.mode === "upload"
          ? types +
            (r.rejected
              ? note(
                  "Upload rejected · PDF is not accepted. Check the file types and choose a replacement.",
                  "warn",
                )
              : "") +
            r.files
              .map(
                (f, i) =>
                  `<div class="listLine">${ico("FileText")}${f}${ctl("remove" + i, "Remove")}</div>`,
              )
              .join("") +
            (sim.picker
              ? filePicker(c, r)
              : soft(
                  r.files.length ? "addFile" : "choose",
                  ico("Folder") +
                    (r.files.length ? " Add another file" : " Choose file"),
                ))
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
              : note("Choose how you would like to submit.")) +
        (r.mode && !sim.picker ? primary("submit", "Submit Assignment") : "")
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
        head("Grades") +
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
    Object.assign(sim, {
      page,
      detail: "",
      picker: false,
      options: null,
      event: null,
      newEvent: false,
      week1: false,
      week2: false,
      week3: false,
      requirements: false,
      criterion: "",
      draft: {},
    });
  };
  const has = (key) => d[key]?.trim().length >= 3;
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
  } else if (/^day/.test(k)) sim.day = a;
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
      case "paperclip":
      case "choose":
      case "addFile":
        sim.picker = true;
        break;
      case "cancelFile":
        sim.picker = false;
        break;
      case "send":
        if (!sim.teacher || !has("subject") || !has("body"))
          return "Choose a recipient and enter a subject and a message of at least 3 characters each.";
        sim.sent.push({
          subject: d.subject,
          body: d.body,
          to: c.teacher,
          file: sim.attachment,
        });
        go("inbox");
        break;
      case "prev":
        go("lesson");
        break;
      case "next":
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
        if (!has("word")) return "Write a short answer before saving.";
        r.word = d.word;
        go("task");
        break;
      case "begin":
      case "retry":
        r.files = [];
        r.types = false;
        r.mode = "";
        r.attached = false;
        go("submission");
        break;
      case "formats":
        r.types = true;
        break;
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
        if (r.quiz[1] == null) return "Answer the second question first.";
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
