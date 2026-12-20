"""Exercise the student views with fictional data only."""
import os
import shutil
import sys

from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which("chromium"))
    page = browser.new_page(viewport={"width": 1276, "height": 1260})
    errors = []
    page.on("pageerror", lambda err: errors.append(str(err)))
    page.set_default_timeout(5000)
    page.goto(sys.argv[1] if len(sys.argv)>1 else "http://127.0.0.1:8173/")

    def click(*keys):
        for key in keys:
            page.locator(f'[data-a="{key}"], [data-s="{key}"], [data-ui="{key}"], [data-ui="student:{key}"]').first.click()

    def check(name):
        assert not page.locator('[data-s="admin"]').count()
        assert page.evaluate("""['.viewport','body'].every(s=>{
          const el=document.querySelector(s);return el.scrollWidth<=el.clientWidth+1
        })"""),name
        if os.getenv("SHOTS"):
            page.mouse.move(0,0)
            page.screenshot(path=f"/tmp/student-{name}.png")

    click("free","courses")
    check("courses")
    assert page.locator(".courseTray small").count()==6
    click("calendar")
    check("calendar")
    assert page.locator(".monthGrid>div").count()==35
    click("move:1")
    assert "July" in page.locator(".monthTitle").inner_text()
    click("move:-1","today","mode:Week","filter1")
    assert page.locator(".deadline").count()==1
    click("event1")
    assert "Habitat report" in page.locator(".eventDetails").inner_text()
    click("newEvent","day1")
    page.locator('[data-field="event"]').fill("Practise fractions")
    click("saveEvent","mode:Agenda")
    assert "Practise fractions" in page.locator(".personal").inner_text()
    click("inbox")
    check("inbox")
    click("compose","selectCourse1","teacher")
    page.locator('[data-field=subject]').fill("Science")
    page.locator('[data-field=body]').fill("Hi, how do I find my work?")
    click("send")
    assert "Science" in page.locator(".mailBody").inner_text()
    click("archive")
    page.locator('[data-mail=folderView]').select_option("Archived")
    assert "Science" in page.locator(".mailItem").inner_text()
    click("dash","course1","resources")
    check("files")
    page.locator("[data-files]").fill("worksheet")
    assert page.locator(".courseFiles tbody tr:visible").count()==1
    click("sheet","closePreview","announcements","markRead")
    page.locator("[data-notices]").select_option("Unread")
    check("announcements")
    assert page.locator(".noticeEmpty").is_visible()
    click("collabs")
    check("collabs")
    click("dash","course2","modules","week2","quiz")
    check("intro")
    click("take","flag:1","clock")
    assert not page.locator(".quizClock").is_visible()
    click("clock")
    check("quiz")
    for i,v in enumerate(("$56","56","A","1.60")):
        page.locator(f'[data-quiz="{i}"]').fill(v)
    click("finishQuiz")
    check("score")
    assert "6 out of 8" in page.locator(".review aside").inner_text()
    assert page.locator(".question.wrong").count()==1
    page.set_viewport_size({"width":390,"height":844})
    check("mobile-score")
    click("calendar","mode:Month")
    check("mobile-calendar")
    click("inbox")
    check("mobile-inbox")
    assert not errors,errors
    print("Student UI checks passed")
