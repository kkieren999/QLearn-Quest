"""Browser regressions for interrupted practice, storage and timed attempts."""
import shutil
import sys

from playwright.sync_api import sync_playwright

url = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8173/"
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which("chromium"))
    context = browser.new_context(reduced_motion="reduce")
    errors = []

    def open_tab():
        tab = context.new_page()
        tab.on("pageerror", lambda e: errors.append(str(e)))
        tab.set_default_timeout(3500)
        tab.goto(url)
        return tab

    page, other = open_tab(), open_tab()

    def click(*steps):
        for k in steps:
            page.locator(f'[data-a="{k}"],[data-s="{k}"],[data-ui="{k}"]').first.click()

    # Starting an old tab used to erase the first tab's independent reward.
    click("start1", "course0", "dash", "todo", "stage3", "answer2")
    other.locator('[data-a="start1"]').click()
    assert other.locator("#storageNotice").is_visible()
    assert page.evaluate("JSON.parse(localStorage.getItem(key)).progress[1].includes(3)")
    other.reload()
    assert other.evaluate("total()===1 && xp()===100")
    other.close()

    page.evaluate("""localStorage.setItem(key, JSON.stringify({
        progress:{1:[1,2,3],2:null,3:'invalid'},theme:99,bought:[99,null],
        ready:{2:9},pending:{2:[null,{index:99,variant:1}]},
    }))""")
    page.reload()
    assert page.evaluate("[total(),xp(),coins(),profile.theme,pending(2).length]")==[1,100,20,0,0]
    page.evaluate("localStorage.setItem(key,'not JSON')")
    page.reload()
    click("start1")
    assert page.evaluate("localStorage.getItem(key)")=="not JSON"
    click("home","settings","reset","erase")
    assert page.locator("#storageNotice").is_hidden()

    click("free","course1","notebook")
    page.locator("[data-field=notes]").fill("Fictional class notes")
    click("saveNotes","modules","notebook","saveNotes")
    assert page.locator("[data-field=notes]").input_value()=="Fictional class notes"
    click("assignments","task","editor")
    page.locator("[data-field=word]").fill("Draft for class")
    click("saveWord","editor","saveWord")
    assert page.evaluate("sim.page")=="task"
    click("begin","text")
    page.locator("[data-field=text]").fill("My fictional answer")
    click("saveText","task","begin","text","saveText")
    assert "Enter your answer" not in page.locator("#toast").inner_text()
    click("inbox","compose","selectCourse1","teacher")
    page.locator("[data-field=subject]").fill("Science")
    page.locator("[data-field=body]").fill("Where is the class resource?")
    click("send")
    page.locator("[data-list-filter=mail]").fill("unmatched")
    assert page.locator('[data-ui="student:trash"]').is_disabled()
    click("calendar","inbox")
    assert page.locator(".mailEmpty").is_visible()
    assert not page.locator(".mailBody").is_visible()
    page.locator("[data-list-filter=mail]").fill("")
    assert page.locator(".mailBody").is_visible()

    # Expiry must hold both after leaving the page and between clock ticks.
    click("dash","course2","modules","week2","quiz","take")
    page.locator("[data-quiz='0']").fill("56")
    click("dash")
    page.evaluate("sim.records[2].started-=901000")
    click("course2","modules","quiz")
    assert page.locator('[data-s="take"]').count()==0
    click("score")
    assert "2 out of 8" in page.locator(".review aside").inner_text()
    assert page.evaluate("record().ended-record().started")==900000
    click("resetSchool","course2","modules","week2","quiz","take")
    page.evaluate("""()=>{
        record().started-=901000;
        const el=document.querySelector('[data-quiz="0"]');
        el.value='56';el.dispatchEvent(new Event('input',{bubbles:true}));
    }""")
    assert "0 out of 8" in page.locator(".review aside").inner_text()
    assert "Fictional class notes" not in page.evaluate("JSON.stringify(localStorage)")
    assert page.evaluate("[total(),xp(),coins()]")==[0,0,0]

    # A hint restores a dismissed menu without giving credit for that action.
    page.evaluate("""()=>{
        profile=blank();
        for(let n=1;n<=3;n++)profile.progress[n]=[1,2,3];
        start(4)
    }""")
    click("courses","all","star3","dash","options3")
    page.keyboard.press("Escape")
    click("hint")
    assert page.locator(".spot[data-s=colour0]").is_visible()
    click("colour0")
    page.keyboard.press("Escape")
    click("options3","first")
    assert page.evaluate("lab.finished && sim.favourites[0]===3")
    assert not errors,errors
    print("Save recovery, stale tabs, drafts, mail, quiz deadlines and menu recovery passed")
