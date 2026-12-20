"""Close Chromium, reopen the same profile, and exercise checkpoint boundaries."""
import shutil
import sys
import tempfile
from playwright.sync_api import sync_playwright

url = sys.argv[1] if len(sys.argv)>1 else "http://127.0.0.1:8173/"
with tempfile.TemporaryDirectory() as directory, sync_playwright() as pw:
    errors = []
    context = None

    def reopen():
        global context, page
        if context:
            context.close()
        context = pw.chromium.launch_persistent_context(directory, executable_path=shutil.which("chromium"), reduced_motion="reduce")
        page = context.pages[0]
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.goto(url)
        page.set_default_timeout(4000)

    def click(*keys):
        for k in keys:
            page.locator(f'[data-a="{k}"],[data-s="{k}"],[data-ui="{k}"],[data-ui="student:{k}"]').first.click()

    reopen()
    click("start1","hint","course0")
    reopen()
    click("resume1")
    assert page.evaluate("lab.step===1 && sim.page==='home' && lab.helped.has(0)")
    click("dash","todo","stage2")
    reopen()
    click("resume1")
    assert page.evaluate("lab.review && lab.variant===1 && lab.step===0")
    click("course1","stage3","answer0")
    reopen()
    click("resume1")
    assert page.locator(".miss").count()==1
    click("answer2")
    assert page.evaluate("xp()===125 && !profile.tasks[1]")
    page.evaluate("""() => {
      for(let i=1;i<=18;i++) profile.progress[i]=[1,2,3];
      start(16);
    }""")
    click("course0","assignments","task","editor")
    draft = "Example <fictional> response & notes"
    page.locator('[data-field="word"]').fill(draft)
    reopen()
    click("resume16")
    assert page.locator('[data-field="word"]').input_value()==draft
    click("saveWord","home","skills","tab1","start18","course2","quizzes","quiz","take","answer0","nextQ")
    reopen()
    click("resume18")
    assert page.evaluate("sim.q===1 && record().quiz[0]===0 && target().key==='true'")
    click("true","finishQuiz","stage3")
    reopen()
    click("resume18","answer1")
    assert page.evaluate("profile.mastered[18]===true && !profile.tasks[18]")
    click("home","resume16")
    assert page.evaluate("record().word") == draft
    click("home","discard16","forget16")
    assert draft not in page.evaluate("localStorage.getItem(key)")
    click("free","course2","modules","week2","quiz","take","flag:1","clock")
    page.locator('[data-quiz="0"]').fill("56")
    started = page.evaluate("record().started")
    reopen()
    click("resume102")
    assert page.evaluate("record().started") == started
    assert page.evaluate("record().flags[1] && sim.hideClock")
    assert page.locator('[data-quiz="0"]').input_value()=="56"
    page.evaluate("record().started -= 901000; saveTask()")
    reopen()
    click("resume102")
    assert page.evaluate("sim.page==='score' && record().expired && record().ended-record().started===900000")
    assert "2 out of 8" in page.locator(".review aside").inner_text()
    click("home","skills","tab1","start15","course0","assignments","task","begin","upload","choose","file2","addFile")
    reopen()
    click("resume15")
    assert page.evaluate("sim.picker && target().key==='file1' && record().files.length===1")
    click("file1","submit","receipt","stage3","answer1","home")
    assert page.evaluate("!profile.tasks[15]")
    page.evaluate("start(6)")
    click("course0","modules","week2","home","settings","reset","erase")
    reopen()
    assert page.evaluate("!Object.keys(profile.tasks).length && total()===0")
    assert not errors, errors
    context.close()
    print("Browser restart, retry, draft, mastery, quiz deadline, files and reset passed")
