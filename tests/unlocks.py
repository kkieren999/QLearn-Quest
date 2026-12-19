"""Verify sequential locks, return to Skills, progress gaps and reduced motion."""
import shutil
import sys
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which("chromium"))
    page = browser.new_page(viewport={"width": 390, "height": 844})
    page.set_default_timeout(6500)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8173/")

    def click(*actions):
        for action in actions:
            page.locator(f'[data-a="{action}"], [data-s="{action}"]').first.click()

    def card(num):
        return page.locator(f'.skill[data-a="start{num}"]')

    click("skills")
    for t, locked in enumerate([11,12,6]):
        click(f"tab{t}")
        assert page.locator(".skill:disabled").count() == locked
    click("tab0")
    assert card(1).is_enabled() and card(2).is_disabled()
    assert "blur" in card(2).locator(".sub").evaluate("e=>getComputedStyle(e).filter")
    page.evaluate("start(2)")
    assert page.locator("dialog").is_visible()
    click("close", "diagnostic", "test0")
    assert page.evaluate("lab.id") == 1
    click("skills")
    assert card(2).is_disabled()
    click("start1","course0","dash","todo","stage3","answer0")
    assert page.evaluate("nextId()") == 1
    click("answer2")
    page.wait_for_selector(".currentSkill .unlockVeil")
    assert "Unlocked!" in card(2).inner_text()
    assert card(2).evaluate("e=>document.activeElement===e && e.getBoundingClientRect().bottom<innerHeight")
    page.wait_for_selector(".unlockVeil",state="detached")
    assert card(3).is_disabled()
    click("home","skills")
    assert not page.locator(".unlockVeil").count()
    click("start2","courses","calendar","inbox","dash","stage3","answer0","stay")
    page.wait_for_timeout(4400)
    assert page.locator(".check.done").is_visible()
    page.reload()
    click("skills")
    assert "Unlocked!" in card(3).inner_text()
    click("start1","course0","dash","todo","stage3","answer2","skills")
    assert not page.locator(".unlockVeil").count() and card(4).is_disabled()
    # Simulate an older account that already passed skill 3 before 2.
    page.evaluate("""()=>{
        profile=blank(); profile.progress={1:[1,2,3],3:[1,2,3]};
        profile.last=4; save(); navigate('home')
    }""")
    page.emulate_media(reduced_motion="reduce")
    click("start2","courses","calendar","inbox","dash","stage3","answer0")
    assert page.locator("#stayResult").count()==0
    click("skills")
    assert card(3).is_enabled() and "Unlocked!" in card(4).inner_text()
    assert card(5).is_disabled() and not page.locator(".unlockVeil").count()
    assert not errors, errors
    print("Sequential locks, automatic return, pause, one-time animation, old saves and reduced motion passed")
