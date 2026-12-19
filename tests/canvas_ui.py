"""Check QLearn screen states and controls on desktop and mobile."""
import shutil
import sys

from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which("chromium"))
    page = browser.new_page(viewport={"width": 2560, "height": 1320})
    page.set_default_timeout(3500)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8173/")

    def click(*keys):
        for key in keys:
            page.locator(f'[data-ui="{key}"], [data-s="{key}"], [data-a="{key}"]').first.click()

    def fits():
        assert page.evaluate('''()=>{
          const header=document.querySelector(".crumb");
          return !header || header.getBoundingClientRect().bottom <=
            document.querySelector(".inner").getBoundingClientRect().top+1;
        }'''), "Course toolbar overlaps the menu"
        assert page.evaluate("""['.viewport','body'].every(s=>{
          const el=document.querySelector(s);return el.scrollWidth<=el.clientWidth+1
        })"""), page.evaluate("sim.page")

    click("free")
    assert page.locator(".classcard").count() == 6
    click("role")
    cards = page.locator(".classcard")
    assert cards.count() == 9
    first = cards.first.bounding_box()
    assert first["width"] == 262 and first["height"] == 270
    assert cards.nth(5).bounding_box()["y"] == first["y"]
    assert cards.nth(6).bounding_box()["y"] == first["y"] + 306
    assert page.locator(".global").bounding_box()["width"] == 84
    click("account")
    assert page.locator(".tray").bounding_box()["width"] == 364
    assert cards.first.bounding_box() == first
    click("contrast", "dyslexia")
    assert page.locator(".contrast.readable").count() == 1
    click("contrast", "dyslexia")
    page.keyboard.press("Escape")
    assert page.evaluate('document.activeElement.dataset.s') == "account"
    page.locator("[data-search=dash]").fill("MAT07D")
    assert page.locator(".classcard:visible").count() == 1
    click("course2", "student", "modules")
    assert not page.locator(".moduleItem").count()
    click("expand", "lesson")
    assert "Sets" in page.locator(".lessonBody h2").inner_text()
    click("modules")
    assert page.locator(".moduleItem").count() > 5
    click("expand", "dash", "course1", "assignments", "sort:1", "group:past")
    assert page.locator(".unit .srow:visible").count() == 1
    click("task", "begin", "choose")
    page.keyboard.press("Escape")
    assert not page.locator(".picker").count()
    page.locator(".sample").drag_to(page.locator(".dropzone"))
    assert page.evaluate("record().files.length===1 && !record().attempts.length")
    click("remove0", "choose", "file1", "submit", "receipt")
    assert "trip-plan-final.docx" in page.locator(".sheet").inner_text()
    click("resetStudent")
    assert page.evaluate("!record().attempts.length")
    click("leave")
    assert page.evaluate("sim.instructor && !sim.preview && sim.c===2")
    click("role")
    assert page.locator(".classcard").count() == 6
    for width in (1366, 768, 390):
        click("resetSchool")
        page.set_viewport_size({"width": width, "height": 844})
        fits()
        for key in ("course1", "modules", "week2", "lesson", "assignments",
                    "task", "begin", "choose", "cancel", "dash"):
            click(key)
            fits()
    click("home", "start1", "coach")
    assert not page.locator(".coach").is_visible()
    click("coach")
    assert page.locator(".coach").is_visible()
    assert not errors, errors
    print("Canvas UI checks passed")
