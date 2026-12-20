// Derive award eligibility from the same independent passes as the skill cards.
function certificateButton(t, label = "Get certificate") {
  if (t > 1 || !complete(t)) return "";
  return btn(
    "certificate" + t,
    label + ico("Download", 17),
    "primary",
    `aria-label="${label} for QLearn ${paths[t][0]}"`,
  );
}
function awardDate(time) {
  return new Date(time).toLocaleDateString("en-AU", { dateStyle: "long" });
}
function pathwayAward([name, , , award], t) {
  const earned = complete(t);
  const date = profile.awards[t];
  const description = earned
    ? date
      ? "Earned · " + awardDate(date)
      : "Earned · " + award
    : t === 2
      ? award + " badge"
      : "Certificate of achievement";
  const action = earned ? "Review badge" : "View skills";
  return `<section class="card pathwayAward t${t}${earned ? " awarded" : ""}">
    ${badge(t)}<h2>QLearn ${name}</h2><p>${description}</p>
    ${meter(count(t), ids(t).length)}
    ${certificateButton(t) || btn("tab" + t, action + nextArrow, "pale", `aria-label="${action} for QLearn ${name}"`)}
  </section>`;
}

function passportRecord(id) {
  const passed = done(id),
    points = skillXP(id);
  const statusClass = passed ? "passed" : pending(id).length ? "supported" : "";
  return `<div class="record">
    <span>${lessons[0][id - 1].title}</span>
    <small class="${statusClass}">${passed ? ico("CircleCheck", 16) : ""}${statusLabel(id)}
      ${points ? `<span>${points} XP</span>` : ""}
    </small>
  </div>`;
}
function achievementsPage() {
  const shortcut = (key, art, title, note) =>
    btn(
      key,
      `${art}<span><b>${title}</b><span class="sub">${note}</span></span>${ico("ChevronRight", 18)}`,
      "card pathHead",
    );
  return `<div class="grid awards">${paths.map(pathwayAward).join("")}</div>
    <div class="grid duo awardLinks">
      ${shortcut("rewards", mascot("zap"), "Rewards shop", coins() + " coins to spend")}
      ${shortcut("profile", rewardArt.identity(), "Nickname and avatar", esc(profile.nickname || "Choose an avatar"))}
    </div>
    ${rewardSummary()}
    <div class="passportHeading">
      <h2>My skills passport</h2>
      <p>Earn 100 XP for demonstrating a skill independently and passing its knowledge check. If you use help, earn 25 XP for practice and retry just those steps. Each reward is paid once.</p>
    </div>
    <div class="grid passport">${paths
      .map(
        ([name], t) =>
          `<section class="card t${t}"><h3>${badge(t)} QLearn ${name}</h3>${ids(t).map(passportRecord).join("")}</section>`,
      )
      .join("")}</div>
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
          `<div class="card pathHead"><span aria-label="${earned ? "Earned" : "Locked"}" role="img" class="milestone ${earned ? "earned" : ""}">${ico(icon, 30)}</span><span><b>${title}</b><span class="sub">${text}</span></span>${ico(earned ? "CircleCheck" : "Lock")}</div>`,
      )
      .join("")}</div>`;
}

// Keep the name in the form and preview only. It never enters the saved profile.
function requestCertificate(t, currentName = "") {
  if (![0, 1].includes(t) || !complete(t)) return;
  if (lab?.returning) handle("stay");
  const title = "QLearn " + paths[t][0];
  const date = awardDate(profile.awards[t] || Date.now());
  popup(
    "Your certificate",
    `<form id="certificateName" autocomplete="off">
    <p>${title} · ${date}</p>
    <label for="recipient">Certificate name</label>
    <input id="recipient" autocomplete="off" required maxlength="48" autofocus placeholder="Your name" aria-describedby="namePrivacy">
    <p id="namePrivacy">This name appears only on your certificate. It won’t be saved with your progress.</p>
    <button type="submit" class="primary">Preview certificate ${nextArrow}</button>
  </form>`,
  );
  const form = $("#certificateName"),
    input = $("#recipient");
  input.value = currentName;
  input.focus();
  input.select();
  input.oninput = () => input.setCustomValidity("");
  modal.addEventListener("close", () => form.remove(), { once: true });
  form.onsubmit = (e) => {
    e.preventDefault();
    const name = input.value.trim();
    if (!name) {
      input.setCustomValidity("Enter a name for your certificate.");
      input.reportValidity();
      return;
    }
    modal.close();
    if (lab) navigate("achievements");
    previewCertificate(t, name, title, date);
  };
}

async function previewCertificate(t, name, title, date) {
  const skills = ids(t).map((id) => lessons[0][id - 1].title);
  document.title = title + " certificate · QLearn Quest";
  app.innerHTML = `<main class="certificate">
    <h1 tabindex="-1">${title} certificate</h1>
    <canvas id="certCanvas" width="1684" height="1190" role="img"
      aria-label="${esc(title + " awarded to " + name + " · " + date + ". Skills demonstrated independently. " + skills.join(", "))}"></canvas>
    <div class="actions">
      ${btn("achievements", ico("ArrowLeft") + "Back to achievements", "secondary")}
      <button id="certEdit" class="secondary">${ico("Pencil")} Edit name</button>
      <button id="certPrint" class="secondary" disabled>${ico("Printer")} Print</button>
      <button id="certDownload" class="primary" disabled>${ico("Download")} Download PDF</button>
    </div>
  </main>`;
  const canvas = $("#certCanvas");
  $("#certEdit").onclick = () => requestCertificate(t, name);
  window.scrollTo(0, 0);
  $(".certificate h1").focus({ preventScroll: true });
  await document.fonts.ready;
  if (!canvas.isConnected) return;
  drawCertificate(canvas, t, name, title, date, skills);
  $("#certPrint").onclick = () => window.print();
  $("#certDownload").onclick = () => certificatePDF(canvas, title);
  $("#certPrint").disabled = $("#certDownload").disabled = false;
}

// Use the same artwork for print and download. Rendering the name in the
// browser supports installed fonts and keeps it out of the progress record.
function drawCertificate(cv, t, name, qualification, date, skills) {
  const ctx = cv.getContext("2d"),
    w = cv.width,
    h = cv.height;
  const palette = getComputedStyle(cv);
  const color = (key) => palette.getPropertyValue("--" + key).trim();
  const ink = color("ink"),
    purple = color("purple"),
    gold = "#ffbf47";
  const first = t === 0;
  const accent = first ? purple : "#066a60";
  const wash = first ? color("lav") : "#e2faf5";
  const text = (
    value,
    y,
    size,
    weight = 500,
    fill = ink,
    x = w / 2,
    width = w - 260,
    family = "Inter, Arial, sans-serif",
  ) => {
    ctx.fillStyle = fill;
    ctx.textAlign = "center";
    ctx.font = `${weight} ${size}px ${family}`;
    ctx.fillText(value, x, y, width);
  };
  const box = (x, y, width, height, r, fill) => {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.roundRect(x, y, width, height, r);
    ctx.fill();
  };
  box(0, 0, w, h, 0, accent);
  box(18, 18, w - 36, h - 36, 0, "#fff");
  // A mirrored pair of keycaps and sparkles in each corner.
  for (const x of [1, -1])
    for (const y of [1, -1]) {
      ctx.save();
      ctx.translate(x > 0 ? 0 : w, y > 0 ? 0 : h);
      ctx.scale(x, y);
      box(54, 54, 82, 82, 22, wash);
      box(154, 54, 46, 46, 12, first ? color("mint") : purple);
      box(54, 154, 46, 46, 12, gold);
      ctx.fillStyle = accent;
      ctx.fill(
        new Path2D(
          "M95 62 Q98 92 128 95 Q98 98 95 128 Q92 98 62 95 Q92 92 95 62",
        ),
      );
      ctx.restore();
    }
  box(649, 94, 212, 86, 22, color("deep"));
  box(649, 88, 212, 81, 22, purple);
  text("QLearn", 146, 51, 700, "#fff", 755, 185, color("head"));
  text("Quest", 149, 54, 700, ink, 957, 161, color("head"));
  text(
    "Y E A R   7     /     C E R T I F I C A T E   O F   A C H I E V E M E N T",
    259,
    25,
    700,
    accent,
  );
  text(qualification, 393, 104, 700, ink, w / 2, w - 250, color("head"));
  text("Awarded to", 480, 32, 500, color("muted"));
  text(name, 595, 84, 700, accent, w / 2, w - 270, color("head"));
  box(452, 638, 780, 7, 4, gold);
  text(
    "For demonstrating these skills independently in the practice simulator",
    723,
    31,
  );
  box(126, 765, w - 252, 232, 32, wash);
  skills.forEach((v, i) =>
    text(
      v,
      820 + Math.floor(i / 3) * 50,
      26,
      600,
      ink,
      376 + (i % 3) * 466,
      438,
    ),
  );
  text("Issued " + date, 1078, 29, 600, accent);
}
function certificatePDF(canvas, title) {
  const jpg = atob(canvas.toDataURL("image/jpeg", 0.96).split(",")[1]);
  const stream = "q 842 0 0 595 0 0 cm /PageImage Do Q";
  const objs = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 842 595] /Resources << /XObject << /PageImage 4 0 R >> >> /Contents 5 0 R >>",
    `<< /Type /XObject /Subtype /Image /Width 1684 /Height 1190 /BitsPerComponent 8 /ColorSpace /DeviceRGB /Filter /DCTDecode /Length ${jpg.length} >>\nstream\n${jpg}\nendstream`,
    `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`,
  ];
  let pdf = "%PDF-1.4\n",
    xref = "xref\n0 6\n0000000000 65535 f \n";
  objs.forEach((o, i) => {
    xref += String(pdf.length).padStart(10, "0") + " 00000 n \n";
    pdf += i + 1 + " 0 obj\n" + o + "\nendobj\n";
  });
  pdf +=
    xref +
    "trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n" +
    pdf.length +
    "\n%%EOF";
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([Uint8Array.from(pdf, (c) => c.charCodeAt(0))], {
      type: "application/pdf",
    }),
  );
  a.download = "QLearn Quest - " + title + ".pdf";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
