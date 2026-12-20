// Presentation-only controls don't advance lesson steps.
const ui = (key, label, css = "", extra = "") =>
  `<button type="button" class="${css}" data-ui="${key}" ${extra}>${label}</button>`;
const line = (name, size = 18) =>
  `<span aria-hidden="true" class="lineIcon" style="--size:${size}px;--icon:url(assets/line/${name}.svg)"></span>`;
const closeUI = (key, label) =>
  ui(key, ico("X", 18), "x", `aria-label="${label}"`);
const codes = [
  "ENG07A",
  "SCI07B",
  "MAT07D",
  "HUM07C",
  "DIG07A",
  "HPE07B",
  "Rivergum SHS",
  "School Library",
  "Sandbox 01",
];
const tints = [
  "#d62000",
  "#3c5037",
  "#657389",
  "#e55f8e",
  "#56a756",
  "#ba861d",
  "#62516a",
  "#605564",
  "#d62000",
];
function instructorCourses() {
  const names = [
    "Essential Mathematics",
    "Essential Mathematics",
    "Mathematics",
    "Mathematics Foundation",
    "Mathematics Foundation",
    "RISE",
    "Rivergum SHS",
    "Rivergum SHS Staff Library",
    "Sandbox 01",
  ];
  return names.map((name, i) => {
    const source = [2, 2, 2, 2, 2, 5, 3, 0, 4][i];
    const math =
      i === 2
        ? {
            lesson: "Wk 01 - L01 - Sets",
            prompt: "Identify elements in sets of data.",
            file: "sets",
            resource: "4.1 - Sets",
            topic: "Probability",
          }
        : i < 2
          ? {
              prompt: "Plan a trip using a budget and a timetable.",
              file: "trip-plan",
            }
          : {};
    return {
      ...courses[source],
      ...math,
      source,
      i,
      name,
      task: [
        "[Submission] Planning a Trip (11A)",
        "[DRAFT] Year 11 FIA2 MAE11A",
        "Sets",
        "Numeracy portfolio",
        "Number patterns",
        "Career Investigation",
        "Community map",
        "Book review",
        "Practice task",
      ][i],
      code: [
        "Essential Mathematics Yr 11-12 2025",
        "Essential Mathematics Yr 11-12 2026",
        "MAT07D_2026",
        "MAF10A_2026",
        "MAF10C_2026",
        "RSE10A_2026",
        ...codes.slice(6),
      ][i],
    };
  });
}
const courseCode = (c) => c.code || codes[c.i] + "_2026";
const year = (c) =>
  c.code && c.i < 2 ? ["2025-26", "2026-27"][c.i] : c.i >= 6 ? "" : "2026";
const instructor = () => sim.instructor && !sim.preview;
const avatar = '<span class="avatar"></span>';
const finder = (type, label) =>
  `<label class="finder"><input type="search" data-search="${type}" aria-label="${label}" placeholder="${label}">${line("search", 14)}${ico("ChevronDown", 12)}</label>`;
function simHTML() {
  const { page, drawer } = sim,
    c = sc(),
    r = record();
  const parent =
    Object.keys(sections).find((k) => sections[k].split(" ").includes(page)) ||
    page;
  const inside = !!localNav[parent],
    active = drawer || (inside ? "courses" : parent);
  const rail = [
    ["account", "", "Account"],
    ...(instructor() ? [["admin", "admin", "Admin"]] : []),
    ["dash", "dashboard", "Dashboard"],
    ["courses", "courses", "Courses"],
    ["calendar", "calendar-month", "Calendar"],
    ["inbox", "inbox", "Inbox"],
    ["history", "clock", "History"],
    ["search", "search", "Search"],
    ...(!instructor() ? [["studioTray", "studio", "Studio"]] : []),
    ["help", "question", "Help"],
  ];
  const menu =
    c.i === 2 && !lab.id
      ? ["home", "modules", "notebook"]
      : c.code && c.i < 2
        ? ["home", "assignments", "grades", "modules", "microsoft", "notebook"]
        : [
            "home",
            "announcements",
            "assignments",
            "grades",
            "modules",
            "discussions",
            ...(!instructor() && !lab.id ? ["resources"] : []),
            "quizzes",
            "microsoft",
            "notebook",
            "collabs",
          ];
  const trail =
    !instructor() && page === "resources"
      ? ["Files"]
      : !instructor() && ["quiz", "taking", "score"].includes(page)
        ? ["Quizzes", quizTitle(c)]
        : page === "lesson"
          ? ["Pages", sim.reading || lessonTitle(c)]
          : ["task", "submission", "receipt"].includes(page)
            ? ["Assignments", c.task]
            : page === "home"
              ? []
              : [localNav[parent]];
  const crumb = `<div class="crumb">${ui("menu", line("hamburger", 23), "", 'aria-label="Toggle course navigation"')}${ctl("home", c.name)}${trail.map((t, i) => ico("ChevronRight", 14) + (i === trail.length - 1 ? t : ctl(parent, t))).join("")}<span class="push"></span>${["lesson", "submission", "task"].includes(page) ? ctl("notebook", ico("NotebookPen"), "soft", 'aria-label="Notebook"') : ""}${["lesson", "home", "submission", "task"].includes(page) ? soft("reader", ico("BookOpen", 17) + " Immersive Reader") : ""}${finder("course", "Search this course")}</div>`;
  return `<div class="school ${sim.compact ? "compact" : ""} ${sim.preview ? "previewMode" : ""} ${sim.contrast ? "contrast" : ""} ${sim.dyslexia ? "readable" : ""}">
 <nav class="global" aria-label="Global navigation"><strong><em>Q</em><span>Learn</span></strong>${rail.map(([key, icon, title]) => ctl(key, (icon ? line(icon, 26) : avatar) + "<span>" + title + "</span>", active === key ? "current" : "", `aria-label="${title}" title="${title}"`)).join("")}${ui("compact", line(sim.compact ? "toggle-right" : "toggle-left", 25), "collapseRail", 'aria-label="Toggle global navigation"')}</nav>
 ${drawer ? tray(drawer) : ""}<div class="viewport" ${drawer ? "inert" : ""}>${inside ? crumb : ""}<div class="inner ${inside ? "inCourse" : ""}">
 ${inside && !sim.hideMenu ? `<nav class="subject" aria-label="Course navigation"><small>${year(c)}</small>${menu.map((k) => ctl(k, k === "resources" ? "Files" : localNav[k], (menu.includes(page) ? page : parent) === k && page !== "lesson" ? "active" : "")).join("")}</nav>` : ""}
 <section class="sheet page-${page}" aria-label="Simulated QLearn content">${screenContent(page, c, r)}</section></div>
 ${page === "dash" ? "<footer>" + ["Conditions of Use", "Privacy", "Copyright"].map((x) => ui("info:" + x, x)).join(" | ") + "</footer>" : ""}</div>
 ${sim.preview ? `<div class="studentBar"><b>You are currently logged into Student View</b><i>Resetting the test student will clear all history for this student, allowing you to view the course as a brand new student.</i>${ui("resetStudent", "Reset Student", "soft")}${ui("leave", "Leave Student View", "soft")}</div>` : ""}</div>`;
}
function tray(key) {
  let body = "";
  if (key === "account")
    body = `<center>${avatar}<h2>Alex MORGAN</h2>${ui("logout", "Logout", "soft")}</center><hr>${ctl("notifications", "Notifications")}${["Files", "Settings", "Shared Content", "Global Announcements"].map((t) => ui("info:" + t, t)).join("")}<hr><h2>Accessibility Settings</h2>${[
      ["contrast", "Use High Contrast UI"],
      ["dyslexia", "Use a Dyslexia Friendly Font"],
    ]
      .map(([k, t]) =>
        ui(
          k,
          `<span class="a11ySwitch">${sim[k] ? "✓" : "×"}</span>${t}${ico("Info", 16)}`,
          "toggle",
          `role="switch" aria-checked="${!!sim[k]}"`,
        ),
      )
      .join("")}`;
  else if (key === "courses") body = screenContent("courses", sc(), record());
  else if (key === "history" || key === "search")
    body = `<h2>${key === "search" ? "Search" : "History"}</h2>${key === "search" ? finder("tray", "Search my courses") : ""}${(key === "search" ? sim.catalog.map((c) => c.i) : sim.history).map((i) => ctl("course" + i, sim.catalog[i].name, "trayCourse")).join("") || "No recent courses."}<p class="empty" hidden>No matching courses</p>`;
  else if (key === "admin")
    body =
      "<h2>Admin</h2>" +
      ui("student", "Enter Student View") +
      ctl("all", "All Courses");
  else if (key === "help")
    body =
      "<h2>Help</h2><p>Choose Courses to see all your classes. Open Modules to find lessons. To hand in work, open Assignments, select an activity and choose Start Assignment.</p>" +
      ctl("inbox", "Inbox");
  else
    body =
      "<h2>Studio</h2>" +
      ui("info:Practice recording", ico("CirclePlay") + " Practice recording");
  return `<div class="shade" data-dismiss></div><aside class="tray" role="dialog" aria-label="${key}">${closeUI("closeTray", "Close panel")}${body}</aside>`;
}
function courseCard(i) {
  const c = sim.catalog[i],
    colour = sim.colours[i] || tints[i];
  const links = [
    ["assignments", "assignment"],
    ["discussions", "discussion"],
    ["resources", "folder"],
    ["announcements", "announcement"],
  ];
  return `<article class="classcard" style="--course:${colour}">${ctl("course" + i, `<span class="cover cover${i}">${coverArt(c)}</span><span class="clabel"><b>${courseCode(c)}</b><span>${c.name}</span><small>${year(c)}</small></span>`, "cardclick")}${ctl("options" + i, line("more", 22), "dots", `aria-label="${c.name} card options"`)}
 <div class="quick">${[[0, 1, 2], [0], [], [], [], [1], [1], [3], [1]][i].map((n) => ui("shortcut:" + i + ":" + links[n][0], line(links[n][1]), "", `aria-label="${links[n][1]}"`)).join("")}</div>
 ${sim.options === i ? `<div class="pop"><b>Card colour</b>${ctl("colour0", "Teal", colour === "#12705f" ? "picked" : "")}${ctl("colour1", "Coral", colour === "#b13e51" ? "picked" : "")}${ctl("first", ico("ArrowUp", 15) + " Move to top")}${ctl("closeCard", "Close")}</div>` : ""}</article>`;
}
function dashboard() {
  const items = ordered().filter(
    (c) =>
      !sim.dismissed.includes(c.i) &&
      (instructor() || !sim.records[c.i].attempts.length),
  );
  return `<div class="dashgrid"><div class="mainDash"><header><h1>Dashboard</h1>${finder("dash", "Search my courses")}${ui("dashMenu", line("more"), "", 'aria-label="Dashboard options"')}${sim.dashMenu ? `<div class="pop">${ui("overlay", sim.plain ? "Show colour overlay" : "Remove colour overlay")}${ctl("all", "All Courses")}</div>` : ""}</header>
 <div class="published"><h2>${instructor() ? "Published Courses" : "My Courses"} (${sim.favourites.length})</h2>
 <div class="classes ${sim.plain ? "plain" : ""}">${sim.favourites.map(courseCard).join("")}</div><p class="empty" ${sim.favourites.length ? "hidden" : ""}>No courses to display</p>
 ${instructor() ? "<h2>Unpublished Courses (0)</h2><p>No courses to display</p>" : ""}</div></div>
 <aside class="tasks">${ctl("todo", "To Do", "tdtitle")}${
   items
     .slice(0, sim.more ? items.length : 5)
     .map(
       (c, i) =>
         `<div class="todoLine"><b>${instructor() ? [1, 12, 2, 1, 7, 4, 3, 1, 2][i] : 1}</b><div>${ctl("todo" + c.i, (instructor() ? "Mark " : "") + c.task)}<small>${c.name}<br>20 points • Jun ${c.day} at 15:00</small></div>${closeUI("dismiss:" + c.i, "Dismiss " + c.task)}</div>`,
     )
     .join("") || "Nothing for now"
 }${items.length > 5 ? ui("more", sim.more ? "Show fewer" : items.length - 5 + " more…") : ""}
 <h4>Coming Up ${ctl("calendar", line("calendar-month", 14) + " View Calendar")}</h4><small>${sim.events.map((e) => esc(e.title)).join(", ") || "Nothing for the next week"}</small>${ui("marks", "View Marks", "soft")}</aside></div>`;
}
function coverArt(c) {
  switch (c.i) {
    case 2:
      return '<span class="chalk">△   ∑   x² + y²   ÷   π<strong>YEAR 7<br>MATHEMATICS</strong>◔　 ∿　 60°　 √4</span>';
    case 3:
    case 4:
      return (
        '<span class="pillArt">' +
        (c.code ? "Short Course<br>Numeracy" : c.name) +
        "</span>"
      );
    case 5:
      return '<svg viewBox="0 0 262 146"><path fill="#de733a" d="M92 128L28 60C-5 2 68 -24 92 9C128 -28 189 10 155 61Z"/><path d="M0 49H64L71 60L86 15L99 95L115 26L128 49H200" fill="none" stroke="#fff5bb" stroke-width="7"/><g fill="#a5b164" stroke="#364d31" stroke-width="3"><path d="M10 99Q65 100 76 156Q17 160 10 99M80 160Q99 100 157 105Q137 146 80 160M178 146Q160 75 249 41Q246 125 178 146"/></g><circle cx="224" cy="20" r="21" fill="#f1e9bd"/><circle cx="224" cy="20" r="13" fill="#806732"/></svg>';
    case 6:
      return ico("School", 96);
    case 7:
      return ico("BookOpen", 82) + "<strong>LIBRARY</strong>";
    default:
      return "";
  }
}
function bannerArt(c) {
  return `<div class="courseArt" style="--banner:${c.i === 2 || c.code ? "#d68400" : c.colour}"><div class="supplies">${["Calculator", "Plus", "PenLine", "Clock", "BookOpen", "Atom", "X", "GraduationCap", "Globe", "ListChecks", "School", "Paperclip"].map((n) => ico(n, 90)).join("")}</div><div><strong>${c.name}</strong><span>Grade 7</span></div><b>${ico("School", 58)}Rivergum<br>High School</b></div>`;
}
function courseHome(c) {
  const people = [
    c.teacher,
    "Ms Taylor",
    "Mr Wilson",
    "Ms Parker",
    "Mr Lewis",
    "Ms Morgan",
  ];
  return `<div class="courseGrid"><div class="courseBody"><h2>${courseCode(c)}</h2>${bannerArt(c)}
 <table><caption>Important Information</caption><thead><tr><th>Year 7 ${c.name} Teachers</th><th>Where can you find your teacher?</th><th>Email address</th></tr></thead><tbody>${people.map((t, i) => `<tr><td>7${"ABCDEF"[i]} - ${t}</td><td>${i === 5 ? "N" : "G"}-Block Staffroom</td><td>${ui("contact", "teacher" + (i + 1) + "@school.example")}</td></tr>`).join("")}</tbody></table>
 <b>Classroom expectations:</b><ul><li>Arrive to class on time</li><li>Bring your materials and charged device</li><li>Listen actively, participate and follow instructions</li></ul>
 <div class="terms">${[1, 2, 3, 4].map((t) => ui("term:" + t, `<svg viewBox="0 0 320 220"><defs><path id="arc${t}" d="M40 165 A124 124 0 0 1 280 165"/></defs><circle cx="160" cy="185" r="98"/><text><textPath href="#arc${t}" startOffset="50%" text-anchor="middle">Term ${t} ${c.i === 2 ? "Maths" : c.name.slice(0, 7)}</textPath></text><text x="160" y="203" text-anchor="middle">${t}</text></svg>`, "", `aria-label="Term ${t} ${c.i === 2 ? "Maths" : c.name}"`)).join("")}</div></div>
 <aside class="tasks">${instructor() ? ui("student", "Student View", "soft") : ""}${soft("announcements", ico("ListChecks", 16) + " View Course Stream")}${soft("calendar", line("calendar-month", 16) + " View Course Calendar")}${soft("notifications", ico("Bell", 16) + " View Course Notifications")}<h4>To Do</h4>${c.i === 2 || record().attempts.length ? "Nothing for now" : ctl("task", c.task)}</aside></div>`;
}
function moduleList(c, r) {
  const maths = c.i === 2,
    term = sim.term || (maths ? 4 : 2);
  const unit =
    maths && term === 4
      ? "MAT07 Core Unit 4 - Geometry, Probability, Statistics and Algebra"
      : courseCode(c).split("_")[0] + " Core Unit " + term + " - " + c.topic;
  const item = (k, t) => ctl(k, line("document", 16) + t, "moduleItem");
  const week = (t) => '<div class="week">' + t + "</div>";
  const extra = (t) => ui("read:" + t, line("document", 16) + t, "moduleItem");
  return `<div class="toolRow">${ui("expand", sim.week2 ? "Collapse All" : "Expand All", "soft")}${ui("export", line("document", 15) + " Export Course Content", "soft")}</div>
 <div class="unit">${ctl("week2", (sim.week2 ? "▾ " : "▸ ") + unit, "groupHead", `aria-expanded="${!!sim.week2}"`)}
 ${sim.week2 ? week("Core Week 01 - " + (maths ? "Probability" : "Getting started")) + (maths ? item("lesson", "Wk 01 - L01 - Sets") + extra("Wk 01 - L02 - Probability: Experiments and Outcomes") : item("week1", "Introduction to " + c.name) + (sim.week1 ? note("Introduction completed.") : "")) + week("Core Week 02 - " + (maths ? "Transformations *PSMT Handout*" : c.topic)) + (maths ? ["Horizontal and Vertical Translations", "Reflections", "Problem Solving and Modelling Task"].map((t, i) => extra("Wk 02 - L0" + (i + 1) + " - " + t)).join("") : item("lesson", c.lesson + (r.done ? " ✓" : ""))) + item("resources", maths ? "Week 2 Homework Sheet" : "Lesson resources") + (maths ? "" : item("task", c.task)) : ""}
 ${
   maths
     ? sim.week2
       ? week("Core Week 03 - Problem Solving and Modelling Task") +
         [
           "Rotations",
           "Problem Solving and Modelling Task (Lesson 2)",
           "Problem Solving and Modelling Task (Lesson 3)",
           "Week 3 Homework Sheet",
         ]
           .map(extra)
           .join("") +
         (instructor() ? "" : item("quiz", quizTitle(c))) +
         week("Core Week 04 - Statistics")
       : ""
     : ctl(
         "requirements",
         ico("ListChecks", 16) + " Week 2 requirements",
         "moduleItem",
       ) +
       (sim.requirements
         ? note(
             c.lesson +
               " · " +
               (r.done ? "Completed" : "Mark as done to unlock Week 3."),
           )
         : "") +
       ctl(
         "week3",
         ico(r.done ? "ChevronDown" : "Lock", 16) +
           " Week 3 · Extension · " +
           (r.done ? "Unlocked" : "Locked"),
         "groupHead",
       ) +
       (sim.week3
         ? note(
             r.done
               ? "Extension · Compare two examples of " +
                   c.topic.toLowerCase() +
                   " and explain the differences."
               : "Week 3 is locked. Complete the Week 2 requirements first.",
             r.done ? "positive" : "warn",
           )
         : "")
 }</div>`;
}
const lessonTitle = (c) => (c.i === 2 ? "Wk 01 - L01 - Sets" : c.lesson);
function lessonPage(c, r) {
  const maths = c.i === 2;
  const title = (icon, t) => `<h3>${ico(icon, 33)}${t}:</h3>`;
  return `<div class="lessonBody"><h2>${sim.reading || lessonTitle(c)}</h2>
 ${title("Target", "Learning Intention")}Today I Will:<ul><li>${sim.reading || (maths ? "Identify elements in sets of data" : c.prompt)}</li></ul>
 ${title("SquareCheckBig", "Success Criteria")}Now I Can:<ul><li>${maths && !sim.reading ? "Represent elements using set notation" : "Explain my answer with examples"}</li></ul>
 ${title("Accessibility", "Warm Up")}${maths ? "‘Quick Questions’ can be accessed through the lesson PowerPoint for today’s lesson." : intro(c)}
 ${title("Lightbulb", "Must Do")}${ctl("sheet", maths ? "4.1 - Sets.pdf" : c.resource + ".pdf")}${ui("worksheet", ico("Download", 16), "", 'aria-label="Download worksheet"')}
 ${title("Plus", "Give Me More")}Extension work can be accessed at the end of the lesson PowerPoint.
 ${title("MessagesSquare", "Check for Understanding")}Your teacher will check for understanding throughout the lesson.
 ${maths ? "" : "<p>" + primary("mark", ico(r.done ? "Check" : "Square") + (r.done ? " Done" : " Mark as done")) + "</p>"}
 <hr>${soft("next", "Next ▸")}</div>`;
}
function assignmentList(c, r) {
  const group = (key, label, rows) =>
    `<div class="unit">${ui("group:" + key, (sim.hiddenGroups?.[key] ? "▸ " : "▾ ") + label, "groupHead", `aria-expanded="${!sim.hiddenGroups?.[key]}"`)}${sim.hiddenGroups?.[key] ? "" : rows}</div>`;
  return `<div class="toolRow"><input type="search" aria-label="Search assignments" placeholder="⚲   Search..." data-search="assignments"><span class="push"></span>${["Date", "Type"].map((t, i) => ui("sort:" + i, "Show by " + t, Number(!!sim.groupType) === i ? "sort chosen" : "sort")).join("")}</div>
 ${group("active", sim.groupType ? "Assignments" : r.attempts.length ? "Submitted Assignments" : c.code ? "Overdue Assignments" : "Upcoming Assignments", row("task", "FilePenLine", c.task, deadline(c)))}
 ${group("past", sim.groupType ? "Practice tasks" : "Past Assignments", ["A", "B", "C", "D"].map((k) => ui("info:Closed", line("assignment", 17) + "<span><b>" + (c.code ? "[Submission] - Term 3 PSMT: Planning a Trip (MAE11" + k + ")" : c.name + " · Practice " + k) + "</b><small>Closed　|　Due May 14 at 17:05</small></span>", "srow")).join(""))}<p hidden class="empty">No matching assignments</p>`;
}
function assignmentHeader(c, r) {
  const submitting = sim.page === "submission",
    attempt = r.attempts.length + 1;
  return `<div class="assignmentTitle">${c.code && !r.attempts.length ? '<span class="missing">Missing</span>' : ""}<h2>${c.task}</h2><b>${deadline(c)}</b></div>
 ${submitting ? `<div class="attempt"><select aria-label="Attempt" data-attempt>${Array.from({ length: attempt }, (_, i) => `<option ${i === attempt - 1 ? "selected" : ""}>Attempt ${i + 1}</option>`).join("")}</select><span class="ring"></span><span>In Progress<br><b>NEXT UP: Submit Assignment</b></span><span class="push"></span>${ui("comment", line("discussion") + " Add Comment", "soft")}</div>${sim.showComments ? field("comment", "Comment", true, r.comment) + ui("saveComment", "Save comment", "soft") : ""}${r.comment ? note(esc(r.comment)) : ""}<b>2 Attempts Allowed</b>` : ""}
 <div>${ui("details", ico(sim.collapsedDetails ? "ChevronRight" : "ChevronDown", 16) + " Details", "details")}${sim.collapsedDetails ? "" : "<p>" + c.prompt + " Include two examples and explain each one.</p>"}</div>`;
}
function submissionTabs(r) {
  return `<b>Choose a submission type.</b><div class="submissionTypes">${[
    ["upload", "Upload", line("upload", 32)],
    ["studio", "Canvas Studio", line("studio", 32)],
    ["cloud", "Microsoft Education", '<span class="office"></span>'],
    ["text", "Text Entry", ico("TextCursorInput", 30)],
  ]
    .filter(([k]) => k !== "text" || !sim.instructor)
    .map(([k, t, icon]) =>
      ctl(
        k,
        icon + t,
        r.mode === k ? "selected" : "",
        "aria-pressed=" + (r.mode === k),
      ),
    )
    .join("")}</div>`;
}
function studioPanel(r) {
  return ui(
    "recording",
    ico("CirclePlay") +
      (r.video ? " Practice recording attached" : " Attach practice recording"),
    "soft",
  );
}
function uploadPanel(c, r, types) {
  return `<div class="uploadPanel">${r.rejected ? note("Upload rejected · PDF is not accepted. Check the file types and choose a replacement.", "warn") : ""}
 ${r.files.map((f, i) => `<div class="listLine">${ico("FileText")}${f} ✓ ${ctl("remove" + i, "Remove")}</div>`).join("")}
 <div class="uploadFlex">${ctl(r.files.length ? "addFile" : "choose", '<img src="assets/rocket.svg" alt="">Drag a file here, or<small>' + (r.files.length ? "Add another file" : "Choose a file to upload") + "</small>", "dropzone")}<span>or</span><div>${ui("photo", ico("Monitor") + " Webcam Photo", "soft")}${ctl("choose", line("folder") + " Canvas Files", "soft")}</div></div>${types}${!lab.id ? ui("sample", line("document", 15) + fileName(c, 1), "sample", 'draggable="true" title="Drag this practice file into the upload area or select it to attach"') : ""}</div>${sim.picker ? filePicker(c, r) : ""}`;
}
function filePicker(c) {
  return `<div class="fileBackdrop"><div class="picker" role="dialog" aria-label="Practice files"><header>${ico("Folder")} Practice laptop wants to open ${closeUI("cancel", "Cancel")}</header><div class="path">${ico("ArrowLeft")} ${ico("Folder")} Alex　›　${sim.folder}</div><div class="browser"><aside>Quick access${["Desktop", "Downloads", "Documents", "Pictures"].map((t) => ui("folder:" + t, ico(t === "Desktop" ? "Monitor" : "Folder", 14) + t, sim.folder === t ? "highlight" : "")).join("")}</aside><div>Name <span>Date modified</span>${sim.folder === "Documents" ? [0, 2, 1, 3].map((n) => ctl("file" + n, ico("FileText", 15) + fileName(c, n) + "<small>08/06/2026</small>", sim.fileSelection === n ? "highlight" : "")).join("") : ui("folder:Documents", ico("Folder", 14) + " Documents")}</div></div><footer>File name: <input aria-label="File name" readonly value="${sim.fileSelection == null ? "" : fileName(c, sim.fileSelection)}"><span>All Files</span>${ui("open", "Open", "soft")}${ui("cancel", "Cancel", "soft")}</footer></div></div>`;
}
function focusPanel() {
  if ($(".inboxBar")) filterStudentList("mail", sim.mailSearch || "");
  const panel = $(".picker") || $(".tray");
  if (panel) panel.querySelector("button")?.focus({ preventScroll: true });
}
function uiAction(key) {
  if (key.startsWith("student:")) return studentAction(key.slice(8));
  const [k, arg, destination] = key.split(":"),
    r = record(),
    previous = sim.drawer;
  switch (k) {
    case "coach":
      lab.folded = !lab.folded;
      return renderLab();
    case "role":
      stopReading();
      if (sim.preview) sim = lab.teacher;
      lab.schools ??= {};
      lab.schools[sim.instructor ? "teacher" : "student"] = sim;
      sim =
        lab.schools[sim.instructor ? "student" : "teacher"] ||
        school(0, 0, !sim.instructor);
      return renderLab();
    case "resetSchool":
      stopReading();
      if (sim.preview) return uiAction("resetStudent");
      if (!sim.instructor) clearQuizzes();
      sim = school(0, 0, sim.instructor);
      return renderLab();
    case "student":
      lab.teacher = sim;
    // Enter and reset both start an isolated practice session.
    case "resetStudent": {
      const index = sim.c;
      sim = school(0, 0, true);
      sim.preview = true;
      simulate("course" + index);
      return renderLab();
    }
    case "leave":
      stopReading();
      sim = lab.teacher;
      sim.drawer = null;
      return renderLab();
    case "closeTray":
      sim.drawer = null;
      break;
    case "logout":
      return handle(lab.id ? "skills" : "home");
    case "contrast":
    case "dyslexia":
    case "compact":
    case "dashMenu":
    case "more":
      sim[k] = !sim[k];
      break;
    case "overlay":
      sim.plain = !sim.plain;
      sim.dashMenu = false;
      break;
    case "menu":
      sim.hideMenu = !sim.hideMenu;
      break;
    case "expand":
      return act("week2");
    case "dismiss":
      sim.dismissed.push(+arg);
      break;
    case "shortcut":
      if (lab.id) return courseShortcut(arg, destination);
      simulate("course" + arg);
      return act(destination);
    case "contact":
      return act("compose");
    case "term":
      sim.term = +arg;
      return act("modules");
    case "read":
      sim.reading = key.slice(5);
      return act("lesson");
    case "worksheet":
      return simulate("localCopy");
    case "export": {
      const a = document.createElement("a");
      a.download = "course-outline.txt";
      a.href =
        "data:text/plain;charset=utf-8," +
        encodeURIComponent(
          $(".unit").innerText + "\n" + sc().lesson + "\n" + intro(sc()),
        );
      a.click();
      return;
    }
    case "group":
      sim.hiddenGroups ??= {};
      sim.hiddenGroups[arg] = !sim.hiddenGroups[arg];
      break;
    case "sort":
      sim.groupType = !!Number(arg);
      sim.hiddenGroups = {};
      break;
    case "details":
      sim.collapsedDetails = !sim.collapsedDetails;
      break;
    case "comment":
      sim.showComments = !sim.showComments;
      break;
    case "saveComment":
      r.comment = sim.draft.comment ?? r.comment ?? "";
      sim.showComments = false;
      break;
    case "sample":
      return act("file1");
    case "photo":
      if (!r.files.includes("practice-photo.jpg"))
        r.files.push("practice-photo.jpg");
      break;
    case "recording":
      r.video = "Practice recording.mp4";
      break;
    case "cancel":
      if (lab.id && target()?.key.startsWith("file")) {
        sim.picker = false;
        sim.reopen = true;
      } else sim.picker = false;
      break;
    case "folder":
      sim.folder = arg;
      sim.fileSelection = null;
      break;
    case "open":
      if (sim.fileSelection == null)
        return toast("Select a practice document first.");
      return act("file" + sim.fileSelection);
    case "marks":
      return popup(
        "Marks",
        sim.catalog
          .map((c) =>
            ui(
              "markCourse:" + c.i,
              c.name +
                " · " +
                (sim.records[c.i].marked
                  ? "15 / 20"
                  : sim.records[c.i].attempts.length
                    ? "Submitted"
                    : "Not submitted"),
              "srow",
            ),
          )
          .join(""),
        btn("close", "Close", "secondary"),
      );
    case "markCourse":
      modal.close();
      if (lab.id) return courseShortcut(arg, "grades");
      sim.c = Number(arg);
      return act("grades");
    case "info":
      return popup(
        arg,
        "<p>" +
          ({
            Closed:
              "This assignment has closed and is no longer accepting submissions.",
            Files:
              "Available class files include " +
              sc().resource +
              " and " +
              sc().file +
              ".docx.",
            Privacy:
              "Unfinished lessons and quiz answers save in this browser. Use made-up details only. Discard a saved task on Home to remove its answers.",
            Copyright: "Fictional classroom materials for QLearn Quest.",
            "Conditions of Use":
              "Use made-up details only. Nothing is sent to a school.",
            Settings: "Alex Morgan · Year 7 · English (Australia)",
            "Shared Content": "No shared items yet.",
            "Global Announcements":
              "Welcome to Rivergum High School. Check your course modules each week.",
            "Practice recording": "Sample video · Introduction to Year 7",
          }[arg] || "Practice school") +
          "</p>",
        btn("close", "Close", "secondary"),
      );
  }
  updateFrame(true);
  if (k === "closeTray")
    document.querySelector('.global [data-s="' + previous + '"]')?.focus();
  else if (k === "cancel") $(".dropzone,[data-s=paperclip]")?.focus();
  else
    document
      .querySelector('[data-ui="' + key + '"]')
      ?.focus({ preventScroll: true });
}
document.addEventListener("keydown", (e) => {
  if (!lab || modal.open || !$("#simulation")) return;
  if (e.key === "Escape") {
    if (sim.picker) uiAction("cancel");
    else if (sim.drawer) uiAction("closeTray");
    else if (sim.options != null) {
      sim.options = null;
      updateFrame(true);
    } else if (sim.dashMenu) uiAction("dashMenu");
    else $(".searchHits")?.remove();
  }
  if (e.key === "Tab" && $(".picker")) {
    const tabs = [...$(".picker").querySelectorAll("button,input")];
    if (e.target === tabs.at(e.shiftKey ? 0 : -1)) {
      e.preventDefault();
      tabs.at(e.shiftKey ? -1 : 0).focus();
    }
  }
});
document.addEventListener("click", (e) => {
  if (e.target.matches("[data-dismiss]")) uiAction("closeTray");
  if (e.target.matches(".fileBackdrop")) uiAction("cancel");
});
document.addEventListener("change", (e) => {
  if (e.target.matches("[data-attempt]")) {
    const attempt = record().attempts[e.target.selectedIndex];
    if (attempt) toast(String(attempt));
    e.target.selectedIndex = record().attempts.length;
  }
});
document.addEventListener("focusin", (e) => {
  if (e.target.matches(".picker [data-s^=file]")) {
    sim.fileSelection = Number(e.target.dataset.s.slice(4));
    $(".picker input").value = fileName(sc(), sim.fileSelection);
  }
});
document.addEventListener("input", (e) => {
  const type = e.target.dataset.search;
  if (!type) return;
  const query = e.target.value.toLowerCase().trim();
  if (type === "course") {
    $(".searchHits")?.remove();
    if (!query) return;
    const hits = [
      ["lesson", sc().lesson],
      ["task", sc().task],
      ["resources", sc().resource],
      ...Object.entries(localNav),
    ].filter(([, t]) => t.toLowerCase().includes(query));
    $(".crumb").insertAdjacentHTML(
      "beforeend",
      '<div class="pop searchHits">' +
        (hits.map(([k, t]) => ctl(k, t)).join("") || "No results") +
        "</div>",
    );
    return;
  }
  const nodes = [
    ...document.querySelectorAll(
      { tray: ".trayCourse", dash: ".classcard", assignments: ".unit .srow" }[
        type
      ],
    ),
  ];
  nodes.forEach(
    (el) => (el.hidden = !el.textContent.toLowerCase().includes(query)),
  );
  const empty = $(type === "tray" ? ".tray .empty" : ".sheet .empty");
  if (empty) empty.hidden = nodes.some((el) => !el.hidden);
});
// Only the supplied practice document is draggable. Never read local files.
document.addEventListener("dragstart", (e) => {
  if (e.target.matches(".sample"))
    e.dataTransfer.setData("application/x-quest-sample", "final");
});
for (const event of ["dragover", "drop"])
  document.addEventListener(event, (e) => {
    const zone = e.target.closest(".uploadPanel");
    if (!zone) return;
    e.preventDefault();
    if (event === "drop") {
      if (
        !lab.id &&
        e.dataTransfer.getData("application/x-quest-sample") === "final"
      )
        act("file1");
      else
        toast("Use a practice document. Personal files stay on your device.");
    }
  });

// A shortcut counts only for its own course and destination.
function courseShortcut(index, destination) {
  const course = "course" + index;
  if (flexibleRun() && !lab.finished && !lab.detour && lab.step === 0 &&
      target().key === course && (skill().steps[1]?.key === destination ||
      (lab.id === 5 && flexibleGroups[5].includes(destination)))) {
    simulate(course);
    lab.step++;
    return act(destination);
  }
  if (destination === "grades" && target()?.key === "grades" && sim.c !== +index)
    return toast("Choose the course named in your task.");
  return act(destination === "grades" ? "grades" : course);
}
