// Two sets of fictional classes for the walkthrough and the independent challenge.
// The calendar in the practice school stays on Monday 8 June.
const courses = [
  [
    "English",
    "BookOpen",
    "#165995",
    "Persuasive speech",
    "Ms Patel",
    "A longer lunch",
    "speech",
    "Plan a convincing opening",
    "State your opinion and give one reason.",
    "English anthology",
    "Bring your speech notes on Wednesday.",
    12,
  ],
  [
    "Science",
    "Atom",
    "#12705f",
    "Habitat report",
    "Mr Chen",
    "Local ecosystems",
    "habitat",
    "Investigate a local habitat",
    "Name a habitat and one animal that lives there.",
    "Field guide",
    "Bring a field notebook on Thursday.",
    10,
  ],
  [
    "Mathematics",
    "Calculator",
    "#b13e51",
    "Fraction problems",
    "Ms Singh",
    "Comparing fractions",
    "fractions",
    "Compare fractions",
    "Describe a pair of equivalent fractions.",
    "Fraction wall",
    "Bring your ruler on Tuesday.",
    9,
  ],
  [
    "Humanities",
    "Globe",
    "#a65315",
    "Map study",
    "Mr Riley",
    "Reading maps",
    "map",
    "Use a map scale",
    "Describe a landmark on the map.",
    "Atlas",
    "Bring your map on Friday.",
    11,
  ],
  [
    "Digital Technologies",
    "CodeXml",
    "#7040a6",
    "App design",
    "Ms Taylor",
    "Design thinking",
    "design",
    "Design a useful app",
    "Describe the problem your app will solve.",
    "Design library",
    "Bring headphones on Wednesday.",
    15,
  ],
  [
    "HPE",
    "HeartPulse",
    "#097487",
    "Fitness journal",
    "Mr Lewis",
    "Movement",
    "fitness",
    "Plan a warm-up",
    "Name a safe warm-up activity.",
    "Activity guide",
    "Bring sports shoes on Friday.",
    16,
  ],
].map(
  (
    [
      name,
      icon,
      colour,
      task,
      teacher,
      topic,
      file,
      lesson,
      prompt,
      resource,
      notice,
      day,
    ],
    i,
  ) => ({
    i,
    name,
    icon,
    colour,
    task,
    teacher,
    topic,
    file,
    lesson,
    prompt,
    resource,
    notice,
    day,
  }),
);
const paths = [
  [
    "Essentials",
    "Navigation and learning basics",
    "Find your classes, work through lessons and submit your first worksheet.",
    "QLearn Explorer",
  ],
  [
    "Proficiency",
    "Activities and assessments",
    "Complete everyday schoolwork, communicate and use feedback.",
    "QLearn Specialist",
  ],
  [
    "Mastery",
    "Independent learning",
    "Plan your week, solve problems and bring your skills together.",
    "QLearn Master",
  ],
];
const pathOf = (id) => (id <= 12 ? 0 : id <= 24 ? 1 : 2);
const fileName = (c, n) =>
  c.file + ["-draft.docx", "-final.docx", "-notes.pdf", "-revised.docx"][n];
const example = [
  "We need a longer lunch so everyone has time to play.",
  "A mangrove forest provides shelter for young fish.",
];
function curriculum(v) {
  const c = courses[v],
    { name, task, lesson, teacher, topic, resource } = c,
    other = courses[1 - v];
  const h = courses[v + 3],
    colour = v ? "Coral" : "Teal",
    when = v ? "Wednesday" : "Friday";
  const step = (key, hint, value) => ({ key, hint, value });
  const course = step("course" + v, "Open " + name + " from the Dashboard.");
  const modules = step("modules", "Open Modules in the course menu.");
  const expand = step("week2", "Expand the unit to see the Week 2 activities.");
  const page = step("lesson", "Open “" + lesson + "”.");
  const work = step("assignments", "Choose Assignments in the course menu.");
  const assignment = step("task", "Open “" + task + "”.");
  const begin = step(
    "begin",
    "Choose Start Assignment to see the submission options.",
  );
  const upload = step("upload", "Select Upload.");
  const choose = step("choose", "Choose a file from your practice laptop.");
  const file = (n) =>
    step(
      "file" + n,
      "Select " + fileName(c, n) + ". Check the ending carefully.",
    );
  const submit = step(
    "submit",
    "Select Submit Assignment. Attaching a file alone does not send it.",
  );
  const confirm = step(
    "receipt",
    "Open Submission Details to check the submitted work.",
  );
  const sendFile = (n) => [upload, choose, file(n), submit, confirm];
  const grades = step("grades", "Open Marks in the course menu.");
  const result = step(
    "result",
    "Open “" + task + "” to view the submission and teacher feedback.",
  );
  const comments = step("comments", "Read the teacher’s comment.");
  const ann = step("announcements", "Choose Announcements in the course menu.");
  const news = step("news", "Open the latest announcement about Week 2.");
  const dash = step("dash", "Return to Dashboard using the main navigation.");
  const cal = step("calendar", "Open the Calendar in the main navigation.");
  const filter = step(
    "filter" + v,
    "Select " + name + " under Calendars.",
  );
  const event = step(
    "event" + v,
    "Select “" + task + "” on " + c.day + " June.",
  );
  const openTask = step("openTask", "Follow the assignment link in the event.");
  const checkReq = step("requirements", "Open the requirements for Week 2.");
  const mark = step(
    "mark",
    "Choose Mark as done after reading the instructions.",
  );
  const read = step("reader", "Open Immersive Reader on this lesson.");
  const edit = step("editor", "Open the Word document to edit your answer.");
  const write = step(
    "saveWord",
    "Write a short answer in the document, then save it to OneDrive.",
    { word: example[v] },
  );
  const cloud = step(
    "cloud",
    "Select Microsoft Education to attach a saved document.",
  );
  const attach = step("attach", "Choose your saved " + c.file + " document.");
  const rubric = step(
    "rubric",
    "Open the assessment rubric to check the success criteria.",
  );
  const latest = step(
    "retry",
    "Start a new attempt. An earlier attempt stays on record.",
  );
  const tasks = [course, work, assignment],
    lessonPath = [course, modules, expand, page],
    review = [course, grades, result];
  const sheet = step("sheet", "Open the worksheet preview.");
  const input = step("text", "Select Text Entry to type inside QLearn.");
  const quizCourse = courses[v ? 1 : 2];
  const quizPrompt = v
    ? "Which part absorbs water?"
    : "Which fraction equals one half?";
  const answers = v ? ["Flower", "Roots", "Leaf"] : ["2/4", "1/4", "3/4"];
  const check = (
    title,
    icon,
    description,
    goal,
    steps,
    question,
    right,
    wrong1,
    wrong2,
    reason,
  ) => ({
    title,
    icon,
    description,
    goal,
    steps,
    question,
    answers: [right, wrong1, wrong2],
    reason,
  });
  return [
    check(
      "Welcome to QLearn",
      "LayoutDashboard",
      "Explore the dashboard, course cards and upcoming work.",
      "Find " +
        name +
        " on the Dashboard, return home and open your To Do list.",
      [
        course,
        dash,
        step(
          "todo",
          "Open the To Do heading beside your courses to view upcoming tasks.",
        ),
      ],
      "Where can you see course cards and upcoming work together?",
      "Dashboard",
      "Account",
      "Inbox",
      "The Dashboard gives you an overview of your courses and upcoming tasks.",
    ),
    check(
      "Global navigation",
      "Compass",
      "Move between tools that work across your subjects.",
      "Use the main menu to visit Courses, Calendar and Inbox, then return to the Dashboard.",
      [
        step(
          "courses",
          "Select Courses in the main navigation. It stays available across subjects.",
        ),
        cal,
        step("inbox", "Open Inbox to find messages about your classes."),
        dash,
      ],
      "Which menu stays available when you change subjects?",
      "Global navigation",
      "A course’s Modules",
      "The assignment rubric",
      "Global navigation connects the Dashboard, Courses, Calendar and Inbox.",
    ),
    check(
      "Finding your courses",
      "Library",
      "Locate a class that is missing from your dashboard.",
      "Find " +
        h.name +
        " through All Courses and open it. It is missing from your Dashboard.",
      [
        step("courses", "Open Courses in the main navigation."),
        step(
          "all",
          "Open All Courses to see enrolled classes, including ones without a star.",
        ),
        step(
          "course" + h.i,
          "Choose " + h.name + " from the complete course list.",
        ),
      ],
      "A class is missing from the Dashboard. Where should you look first?",
      "All Courses",
      "Marks",
      "Submission Details",
      "A course can be available even when its card is hidden. Ask your teacher if it is still missing.",
    ),
    check(
      "Customising your dashboard",
      "Palette",
      "Favourite a class, move a card and choose its colour.",
      "Add " +
        h.name +
        " to your favourites. On the Dashboard, change its card to " +
        colour +
        " and move it to the top.",
      [
        step("courses", "Open Courses."),
        step("all", "Open All Courses."),
        step(
          "star" + h.i,
          "Select the empty star beside " + h.name + " to favourite it.",
        ),
        dash,
        step("options" + h.i, "Open the card options on " + h.name + "."),
        step("colour" + v, "Select " + colour + " for this card."),
        step("first", "Choose Move to top to reorder your favourites."),
      ],
      "What does removing a favourite star do?",
      "Hides a card from your favourites",
      "Deletes that subject",
      "Withdraws you from class",
      "Favourites change your personal view. They do not change your enrolment.",
    ),
    check(
      "Exploring a course",
      "House",
      "Learn where to find subject news, work and lessons.",
      "Explore " +
        name +
        ". Visit Announcements, Assignments and Modules, then go back to the course Home.",
      [
        course,
        ann,
        work,
        modules,
        step(
          "home",
          "Choose Home in the subject menu. This takes you to the course homepage.",
        ),
      ],
      "What does Home in the course menu open?",
      "This subject’s homepage",
      "All your classes",
      "Your account settings",
      "Course navigation only changes the open subject.",
    ),
    check(
      "Navigating modules",
      "Folders",
      "Find the right week and open a lesson.",
      "Open the Week 2 lesson “" + lesson + "” in " + name + ".",
      lessonPath,
      "How do teachers often organise learning activities?",
      "In modules by topic or week",
      "As Inbox folders",
      "In account preferences",
      "Modules collect related pages, resources and tasks into a sequence.",
    ),
    check(
      "Working through lessons",
      "BookOpenCheck",
      "Follow lesson pages and mark required reading as done.",
      "In " +
        name +
        " Week 2, mark “" +
        lesson +
        "” as done. Go to the next page, then return to the lesson.",
      [
        ...lessonPath,
        mark,
        step("next", "Use Next to open the following resource."),
        step("prev", "Use Previous to return and check the completed lesson."),
      ],
      "A page says Mark as done. What completes this requirement?",
      "Read it and choose Mark as done",
      "Close the page",
      "Download any file",
      "Some pages require you to mark them as done. Others record a view automatically.",
    ),
    check(
      "Accessing resources",
      "Download",
      "Preview a worksheet, save a copy and follow a resource link.",
      "From " +
        name +
        " Week 2, preview and download the worksheet, then visit the " +
        resource +
        " link.",
      [
        ...lessonPath,
        step("next", "Select Next to see lesson resources."),
        sheet,
        step("download", "Download a practice copy of this worksheet."),
        step("closePreview", "Close the preview and return to the resources."),
        step(
          "external",
          "Open " + resource + ". This practice link stays inside Quest.",
        ),
      ],
      "Where should you look for a downloaded file on a school laptop?",
      "Your browser’s downloads or chosen folder",
      "The Canvas Inbox",
      "Marks",
      "A download creates a local copy. Opening a preview alone does not save one.",
    ),
    check(
      "Reading announcements",
      "Megaphone",
      "Read a teacher update and identify what to bring.",
      "Check the latest " +
        name +
        " announcement and open the attached equipment list.",
      [
        course,
        ann,
        news,
        step(
          "equipment",
          "Open the attached equipment list and check what you need.",
        ),
      ],
      "What did your teacher ask you to bring?",
      v ? "A field notebook" : "Speech notes",
      "A calculator",
      "Sports shoes",
      "Read the whole update, including any attachments. " + c.notice,
    ),
    check(
      "Using the calendar",
      "CalendarDays",
      "Filter by subject and open a due date.",
      "Filter the Calendar to " +
        name +
        ", check “" +
        task +
        "” and open its assignment page.",
      [cal, filter, event, openTask],
      "When is " + task + " due in this practice class?",
      when + " " + c.day + " June",
      "Monday 8 June",
      "Tuesday 9 June",
      "Read the due date on the assignment. The closing date can be later.",
    ),
    check(
      "Using your To Do list",
      "ListTodo",
      "Spot outstanding tasks and go straight to your work.",
      "Open your full To Do list, find “" +
        task +
        "” and choose Start Assignment to see submission options.",
      [
        step("todo", "Open To Do on the Dashboard."),
        step("todo" + v, "Choose " + task + " from the upcoming work."),
        begin,
      ],
      "Does removing a task from a list prove you submitted it?",
      "No, check for a submission receipt",
      "Yes, the teacher received it",
      "Only on the due date",
      "Check the assignment for confirmation. A list is a reminder, not a receipt.",
    ),
    check(
      "Your first submission",
      "FileUp",
      "Upload a worksheet, submit it and check the receipt.",
      "Hand in " +
        fileName(c, 0) +
        " for " +
        name +
        " → " +
        task +
        " and open the submission receipt.",
      [...tasks, begin, ...sendFile(0)],
      "You have chosen a file. What still needs to happen?",
      "Submit and check the receipt",
      "Close the browser",
      "Remove the reminder",
      "A file ready to upload is not yet a confirmed submission.",
    ),
    check(
      "Understanding assignments",
      "ClipboardList",
      "Check due dates, availability and accepted formats.",
      "Find “" +
        task +
        "” in " +
        name +
        ". Check its dates, start the assignment and inspect the allowed file types.",
      [
        ...tasks,
        step("dates", "Open Availability details. Compare Due with Until."),
        begin,
        upload,
        step("formats", "Check Accepted file types before choosing a file."),
      ],
      "What does the Until date mean?",
      "The last time submissions are accepted",
      "The suggested start time",
      "The day marks are released",
      "Work may be late after the due date. An Until date closes submissions.",
    ),
    check(
      "Reading assessment rubrics",
      "ListChecks",
      "Use assessment criteria to check your work.",
      "Read the rubric for " +
        name +
        " → " +
        task +
        " and select the highest standard for Evidence.",
      [
        ...tasks,
        rubric,
        step("criterion", "Choose the Strong rating in the Evidence row."),
      ],
      "Which detail meets the strongest Evidence standard?",
      "Two relevant examples with explanations",
      "A colourful heading",
      "One unexplained example",
      "Look across a criterion to see what changes between performance levels.",
    ),
    check(
      "Submitting files",
      "Files",
      "Choose the final version and include supporting notes.",
      "Submit both " +
        fileName(c, 1) +
        " and " +
        fileName(c, 2) +
        " to " +
        name +
        " → " +
        task +
        ". Check the receipt.",
      [
        ...tasks,
        begin,
        upload,
        choose,
        file(1),
        step("addFile", "Choose Add another file to include the notes."),
        file(2),
        submit,
        confirm,
      ],
      "How can you check both files arrived?",
      "Check both filenames on the receipt",
      "Count your downloads",
      "Open the Calendar",
      "Review every filename in Submission Details before moving on.",
    ),
    check(
      "Microsoft 365",
      "Cloud",
      "Edit a Word document and hand in the saved copy.",
      "Edit the Word template for " +
        name +
        " → " +
        task +
        ". Save a short answer to OneDrive, then submit it through Microsoft 365 and verify it.",
      [...tasks, edit, write, begin, cloud, attach, submit, confirm],
      "Is saving your work in OneDrive the same as submitting it?",
      "No, attach and submit the saved copy",
      "Yes, the teacher receives it",
      "Yes, if you rename it",
      "Cloud storage keeps your work. The assignment still needs a confirmed submission.",
    ),
    check(
      "Rich Content Editor",
      "Bold",
      "Format a response with a heading, list and link.",
      "Use Text Entry for " +
        name +
        " → " +
        task +
        ". Make the heading bold, add a bulleted answer and a class resource link. Save your draft, submit and check.",
      [
        ...tasks,
        begin,
        input,
        step("bold", "Use Bold on the selected heading."),
        step("list", "Choose Bulleted list for the answer below the heading."),
        step("link", "Insert the class resource link."),
        step("saveText", "Write a short answer and choose Save draft.", {
          text: example[v],
        }),
        submit,
        confirm,
      ],
      "Which tool organises ideas into bullet points?",
      "Bulleted list",
      "Insert link",
      "Bold",
      "Lists make separate points easier to scan. Always check your text before submitting.",
    ),
    check(
      "Online quizzes",
      "Timer",
      "Read quiz rules, answer questions and submit an attempt.",
      "Complete the " +
        quizCourse.name +
        " quick quiz. Review the attempt limit, answer both questions, then submit.",
      [
        step("course" + quizCourse.i, "Open " + quizCourse.name + "."),
        step("quizzes", "Open Quizzes."),
        step("quiz", "Open Quick quiz. Check the time and attempts allowed."),
        step("take", "Start the practice quiz."),
        step("answer" + v, quizPrompt + " Select “" + answers[v] + "”."),
        step("nextQ", "Choose Next to move to Question 2."),
        step("true", "Choose True for the second statement."),
        step(
          "finishQuiz",
          "Submit the quiz once both questions have been answered.",
        ),
      ],
      "You have one attempt. What should you do before starting?",
      "Read the instructions and time limit",
      "Start and close the tab",
      "Assume you can restart",
      "Check the time, number of attempts and navigation rules before starting.",
    ),
    check(
      "Participating in discussions",
      "MessagesSquare",
      "Contribute an idea and respond respectfully to a classmate.",
      "Post an idea about " +
        topic +
        " in " +
        name +
        " Discussions, then reply to Sam with a helpful comment.",
      [
        course,
        step("discussions", "Choose Discussions."),
        step("thread", "Open the class topic “" + topic + "”."),
        step("reply", "Choose Reply under the topic."),
        step("post", "Write your idea, then post it for the class.", {
          post: example[v],
        }),
        step("peer", "Choose Reply under Sam’s post."),
        step(
          "postPeer",
          "Write a respectful response to Sam and post your reply.",
          { peer: "Thanks Sam, that example helps me understand." },
        ),
      ],
      "What belongs in a class discussion?",
      "A respectful idea about the topic",
      "Your phone number",
      "Someone else’s marks",
      "Other students may see your words. Keep personal details private.",
    ),
    check(
      "Using the Inbox",
      "Inbox",
      "Choose a teacher, write a clear question and add a file.",
      "Send " +
        teacher +
        " a practice message about " +
        task +
        " in " +
        name +
        ". Include a subject, a polite question and your draft.",
      [
        step("inbox", "Open Inbox."),
        step("compose", "Select the pencil icon to compose a new message."),
        step("selectCourse" + v, "Choose " + name + " to find its teacher."),
        step("teacher", "Select " + teacher + " as the recipient."),
        step("paperclip", "Choose Attach to include a document."),
        file(0),
        step(
          "send",
          "Add a subject and a polite question, then send the simulated message.",
          {
            subject: task,
            body: "Hi " + teacher + ", could you check my draft please?",
          },
        ),
      ],
      "Which message helps your teacher respond?",
      "A named task and a specific question",
      "“Help” with no details",
      "A blank subject and no message",
      "Include the subject, task and what you have already tried.",
    ),
    check(
      "Accessibility tools",
      "Accessibility",
      "Listen to a lesson and adjust its readability.",
      "Use Immersive Reader on the " +
        name +
        " Week 2 lesson. Increase spacing, use line focus and try Read aloud.",
      [
        ...lessonPath,
        read,
        step("spacing", "Open up the text with Increase spacing."),
        step("focus", "Choose Line focus to highlight the first sentence."),
        step("speak", "Choose Read aloud. Follow the highlighted words."),
      ],
      "What can Immersive Reader help you do?",
      "Adjust how you read and listen to text",
      "Change an assignment deadline",
      "Edit the teacher’s lesson",
      "Reading tools change your own view and can support concentration.",
    ),
    check(
      "Marks and results",
      "GraduationCap",
      "Tell a released grade from a missing or unmarked task.",
      "In " +
        name +
        " Marks, inspect the missing reflection and the ungraded journal. Then open your result for " +
        task +
        ".",
      [
        course,
        grades,
        step("missing", "Inspect the row marked Missing."),
        step("pending", "Inspect the submitted journal awaiting a grade."),
        result,
      ],
      "What does Submitted, awaiting grade tell you?",
      "Work was sent but no grade is visible yet",
      "The result is zero",
      "The work is missing",
      "A teacher may still be marking the work or waiting to release grades.",
    ),
    check(
      "Teacher feedback",
      "MessageCircle",
      "Read comments, document annotations and rubric results.",
      "Open your " +
        name +
        " result for " +
        task +
        ". Find the teacher comment, document annotation and rubric results.",
      [
        ...review,
        comments,
        step(
          "annotation",
          "Open View feedback to find the note on the document.",
        ),
        step(
          "rated",
          "Open Rubric results to see how each criterion was assessed.",
        ),
      ],
      "Where might a comment on a particular sentence appear?",
      "Inside View feedback on the submitted document",
      "The Calendar",
      "Your dashboard settings",
      "Feedback can be attached directly to your work as well as in comments and rubrics.",
    ),
    check(
      "Resubmitting work",
      "RefreshCcw",
      "Act on feedback and confirm your second attempt.",
      "Check feedback on " +
        name +
        " → " +
        task +
        ". Submit " +
        fileName(c, 3) +
        " as a new attempt and verify the updated receipt.",
      [...review, comments, latest, ...sendFile(3)],
      "No new attempt is available. What should you do?",
      "Check the rules and ask your teacher",
      "Delete the first submission",
      "Keep refreshing until it opens",
      "Teachers can limit attempts and set closing dates. Ask for guidance before sending work another way.",
    ),
    check(
      "Managing your school week",
      "CalendarClock",
      "Prioritise deadlines and schedule a study reminder.",
      "Compare " +
        name +
        " and " +
        other.name +
        " in the Calendar, earliest first. Add a personal study reminder on " +
        (v ? "Tuesday 9" : "Monday 8") +
        " June for the earlier task.",
      [
        cal,
        step("event1", "Check Habitat report, due Wednesday 10 June."),
        step("event0", "Now check Persuasive speech, due Friday 12 June."),
        step("newEvent", "Use the plus button to create a personal event."),
        step(
          "day" + v,
          "Choose " +
            (v ? "Tuesday 9" : "Monday 8") +
            " June, before the Science deadline.",
        ),
        step("saveEvent", "Give the event a study title and save it.", {
          event: "Prepare habitat report",
        }),
      ],
      "Which task should you plan for first if both need equal time?",
      "Science, due Wednesday",
      "English, due Friday",
      "Either, because both appear this week",
      "Compare dates across courses and plan time to do the work before it is due.",
    ),
    check(
      "Managing notifications",
      "Bell",
      "Choose how often to hear about changes and feedback.",
      "In Account, set announcements to immediate, due dates to daily and grading to " +
        (v ? "daily" : "immediate") +
        ".",
      [
        step("account", "Open Account in global navigation."),
        step("notifications", "Choose Notifications."),
        step("notify00", "Select Notify immediately for announcements."),
        step("notify11", "Select Daily summary for due dates."),
        step(
          "notify2" + v,
          "Select " +
            (v ? "Daily summary" : "Notify immediately") +
            " for grading.",
        ),
      ],
      "What does a daily summary do?",
      "Groups updates into a daily message",
      "Changes your due dates",
      "Removes course announcements",
      "Settings affect when you receive messages. Check your courses regularly too.",
    ),
    check(
      "Unlocking learning content",
      "KeyRound",
      "Investigate a locked module and meet its prerequisite.",
      "Unlock " +
        name +
        " Week 3. Inspect the lock, check Week 2 requirements, complete the reading and open Week 3.",
      [
        course,
        modules,
        step(
          "week3",
          "Select the locked Week 3 heading to see what is required.",
        ),
        checkReq,
        expand,
        page,
        mark,
        modules,
        step("week3", "Week 2 is complete. Open Week 3 to continue."),
      ],
      "Why might a module be locked?",
      "A prerequisite is incomplete or the release date has not arrived",
      "Your dashboard colour is wrong",
      "You have too many favourites",
      "Read the lock message. Complete earlier requirements or check the release date.",
    ),
    check(
      "Collaborative learning",
      "Users",
      "Work in a shared document without overwriting others.",
      "Open the " +
        name +
        " Microsoft 365 collaboration. Read Sam’s idea, add a different idea in your own section and check the shared version.",
      [
        course,
        step("collabs", "Choose Collaborations in the course menu."),
        step("shared", "Open the shared Word document."),
        step("mine", "Select your own section below Sam’s contribution."),
        step(
          "saveShared",
          "Write a different idea, then save your contribution.",
          { shared: example[v] },
        ),
        step("versions", "Open Version history to confirm your change."),
      ],
      "How do you respect a classmate’s work in a shared file?",
      "Add your idea without deleting theirs",
      "Replace their section",
      "Send the link to strangers",
      "Shared edits affect the whole group. Use your own section and agree on changes.",
    ),
    check(
      "Troubleshooting QLearn",
      "Lightbulb",
      "Recover a hidden course and fix a rejected upload.",
      "Find the hidden " +
        name +
        " course. Try the notes PDF on " +
        task +
        ", inspect the rejection, replace it with the final Word file and verify submission.",
      [
        step("courses", "Open Courses to look beyond the Dashboard."),
        step("all", "Open All Courses."),
        course,
        work,
        assignment,
        begin,
        upload,
        choose,
        file(2),
        step("formats", "Read Accepted file types. This task only takes DOCX."),
        step("choose", "Choose a replacement file."),
        file(1),
        submit,
        confirm,
      ],
      "A task only accepts DOCX. What should you do with a PDF?",
      "Use or export a real Word document",
      "Rename .pdf to .docx",
      "Submit it repeatedly",
      "Renaming a file extension does not convert a document. Use the correct saved format.",
    ),
    check(
      "The ultimate QLearn challenge",
      "Trophy",
      "Complete a school assignment from announcement to feedback.",
      "Read the latest " +
        name +
        " announcement. Follow its assignment link, inspect the rubric, complete the Word template and submit via Microsoft 365. Verify it, then find the teacher comment in Marks.",
      [
        course,
        ann,
        news,
        step("annTask", "Follow the assignment link in the announcement."),
        rubric,
        edit,
        write,
        begin,
        cloud,
        attach,
        submit,
        confirm,
        grades,
        result,
        comments,
      ],
      "What completes the learning cycle after submitting?",
      "Read feedback and use it next time",
      "Hide the course",
      "Delete the saved document",
      "Keep a copy, verify the receipt and use your feedback to improve your next assignment.",
    ),
  ];
}
const lessons = [curriculum(0), curriculum(1)];
