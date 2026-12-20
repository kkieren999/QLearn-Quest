"""Exercise pathway awards, certificate downloads and the skills passport."""
import re
import shutil
import sys
from playwright.sync_api import sync_playwright

url = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8173/"

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which("chromium"))
    page = browser.new_page(viewport={"width": 1366, "height": 850})
    page.set_default_timeout(5500)
    page.set_default_navigation_timeout(45000)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(url)

    def click(*actions):
        for key in actions:
            page.locator(f'[data-a="{key}"]').first.click()

    def previous_save(n):
        page.evaluate("""n => localStorage.setItem(key, JSON.stringify({
            progress:Object.fromEntries(Array.from({length:n},(_,i)=>[i+1,[1,2,3]])),
            advance:{},bought:[1],theme:1,
            ready:{[n+1]:0},awards:n===11 ? {0:'invalid',1:Date.now()} : undefined
        }))""", n)
        page.reload()

    def check_pdf(data):
        assert data.startswith(b"%PDF-")
        assert len(re.findall(rb"/Type\s*/Page\b", data)) == 1
        assert re.search(rb"/MediaBox\s*\[0 0 84[12][.\d]* 59[45][.\d]*\]", data)

    page.click(".stats button:first-child")
    assert page.inner_text("h1") == "Achievements"
    assert page.locator(".awards .pathwayAward").count() == 3
    assert page.locator(".passport .record").count() == 30
    assert not page.locator(".awarded, .milestone.earned").count()
    page.evaluate("requestCertificate(0)")
    assert not page.locator("dialog[open]").count()
    click("tab1")
    assert page.locator("[data-a=start13]").is_disabled()

    # Resume the final knowledge check. Even a saved date cannot unlock a card.
    previous_save(11)
    click("achievements")
    assert "92%" in page.inner_text(".awards .t0")
    assert not page.locator(".awarded").count()
    assert page.evaluate("profile.awards") == {}
    click("tab0", "start12", "stage3", "answer1")
    assert page.evaluate("lab.passed && lab.returning")
    earned = page.evaluate("profile.awards[0]")
    assert earned and page.evaluate("[xp(),coins(),profile.theme]") == [1200, 220, 1]
    click("certificate0")
    assert page.evaluate("!lab.returning")
    page.fill("#recipient", "    ")
    page.keyboard.press("Enter")
    assert page.locator("#recipient:invalid").is_visible()
    page.fill("#recipient", "Taylor <Lee>")
    page.keyboard.press("Enter")
    page.wait_for_selector("#certDownload:enabled")
    assert "Taylor <Lee>" in page.get_attribute("#certCanvas", "aria-label")
    page.click("#certEdit")
    assert page.input_value("#recipient") == "Taylor <Lee>"
    page.fill("#recipient", "Taylor Ross")
    page.click("#certificateName button")
    page.wait_for_selector("#certDownload:enabled")
    page.evaluate("window.print = () => window.didPrint = true")
    page.click("#certPrint")
    assert page.evaluate("window.didPrint")
    check_pdf(page.pdf(prefer_css_page_size=True))
    with page.expect_download() as download:
        page.click("#certDownload")
    assert "QLearn Essentials" in download.value.suggested_filename
    check_pdf(download.value.path().read_bytes())
    click("achievements")
    assert not page.locator("#certCanvas, #recipient").count()
    assert page.locator(".awarded").count() == 1
    assert page.locator(".passport .passed").count() == 12
    assert "★★ Proficient" in page.inner_text(".passport .t0")
    assert page.locator(".awards .t0 p").inner_text() == page.evaluate(
        "'Earned · ' + awardDate(profile.awards[0])")
    assert "Taylor" not in page.evaluate("JSON.stringify(localStorage)")

    # The certificate must not consume the one-off unlock or change replay credit.
    click("skills")
    assert page.locator("[data-a=start13]").is_enabled()
    assert "Unlocked!" in page.inner_text("[data-a=start13]")
    click("tab0", "start12")
    for step in page.evaluate("skill().steps"):
        for field, text in (step.get("value") or {}).items():
            page.fill(f'[data-field="{field}"]', text)
        page.locator(f'[data-s="{step["key"]}"]').first.click()
    click("stage3", "answer1")
    assert page.evaluate("lab.passed && lab.repeat")
    page.reload()
    assert page.evaluate("[profile.awards[0],xp(),coins()]") == [earned, 1200, 220]
    click("achievements")
    assert "★★★ Mastered" in page.inner_text(".passport .t0")

    # Older completions have no reliable date. Both certificates are available.
    previous_save(30)
    click("achievements")
    assert page.locator(".awards .awarded").count() == 3
    assert page.locator(".awards [data-a^=certificate]").count() == 2
    assert page.locator(".milestone.earned").count() == 6
    assert "QLearn Explorer" in page.inner_text(".awards .t0")
    page.evaluate("requestCertificate(2)")
    assert not page.locator("dialog[open]").count()
    click("tab2")
    assert page.locator(".skill.mastered").count() == 6
    click("achievements")
    page.click(".awardLinks [data-a=rewards]")
    page.click('[data-action="exit"]')
    page.wait_for_selector("#rewardStore", state="detached")
    click("profile")
    page.fill("#rsName", "Quest Pilot")
    page.click(".rsEditor .rsPrimary")
    page.click('[data-action="exit"]')
    page.wait_for_selector("#rewardStore", state="detached")
    assert "Quest Pilot" in page.inner_text(".awardLinks")
    for width in (320, 390, 741, 768, 1024, 1366):
        page.set_viewport_size({"width": width, "height": 800})
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"), width
    click("certificate1")
    page.fill("#recipient", "Sam Li")
    page.click("#certificateName button")
    assert "QLearn Proficiency" in page.get_attribute("#certCanvas", "aria-label")
    assert page.evaluate("""ids(1).every(i => document.querySelector('#certCanvas')
        .getAttribute('aria-label').includes(lessons[0][i-1].title))""")
    click("achievements", "settings", "reset", "erase", "achievements")
    assert not page.locator(".awarded").count()
    assert page.evaluate("profile.awards") == {}
    assert not errors, errors
    print("Awards, skills passport, certificates, privacy, shortcuts and reset passed.")
    browser.close()
