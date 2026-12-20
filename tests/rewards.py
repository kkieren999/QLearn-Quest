"""Check the shop, including a profile from before the introduction of gear."""
import shutil
import sys
from playwright.sync_api import sync_playwright

url = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8173/"
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which("chromium"))
    page = browser.new_page(viewport={"width": 1280, "height": 800})
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.set_default_timeout(5500)
    page.set_default_navigation_timeout(45000)
    page.add_init_script("""{
      const start = OscillatorNode.prototype.start;
      window.notes = [];
      OscillatorNode.prototype.start = function(...args) {
        notes.push(this.frequency.value);
        return start.apply(this, args);
      };
    }""")
    page.goto(url, timeout=45000)

    def shop(*actions):
        for name in actions:
            page.locator(f'#rewardStore [data-action="{name}"]:visible').first.click()
            if name == "exit":
                page.locator("#rewardStore").wait_for(state="detached")

    def quest(*actions):
        for name in actions:
            page.locator(f'[data-a="{name}"],[data-s="{name}"]').first.click()

    def balance():
        return page.evaluate("coins()")

    quest("rewards")
    assert page.locator("[data-item]").count() == 77
    shop("afford")
    assert page.locator(".rsEmpty").is_visible()
    shop("afford", "tab:Buddies", "open:inky")
    assert page.locator('[data-action="buy"]').is_disabled()
    shop("wish", "back", "tab:Accessories", "open:shades", "wish", "goal", "exit")
    assert "10 coins to go" in page.inner_text(".rpGoal")
    assert balance() == 0
    quest("start1", "course0", "dash", "todo", "stage3", "answer2")
    assert "Welcome star" in page.inner_text(".rpUnlock")
    quest("home")
    assert "Ready to buy" in page.inner_text(".rpGoal")
    quest("goal")
    shop("buy", "equip", "exit")
    assert balance() == 10 and page.evaluate("xp()") == 100
    assert "Inky" in page.inner_text(".rpGoal")
    assert page.locator(".trail .pal svg").count() == 1
    quest("rewards")
    shop("afford")
    assert page.evaluate("""[...document.querySelectorAll('[data-item]')].every(b=>{
      const x=rewardBook.get(b.dataset.item);
      return !rewardBook.owns(x) && x.price && x.price<=coins();
    })""")
    shop("owned", "open:shades", "remove", "exit")
    assert balance() == 10 and page.locator(".trail .pal svg").count() == 0

    # Older themes retain their original cost. Reject duplicate purchases,
    # unknown entries, unpaid gear and unearned bonuses.
    page.evaluate("""()=>{
      localStorage.setItem(key,JSON.stringify({
        progress:Object.fromEntries(Array.from({length:30},(_,i)=>[i+1,[1,2,3]])),
        bought:[2,2,90],theme:2, gear:{Assistant:'orbit',Accessory:'missing'},
        owned:['missing','theme2','pin'],wishes:['inky','inky',null],
        setups:['orbitSky','missing']
      }))
    }""")
    page.reload()
    assert page.evaluate("[coins(),profile.theme,profile.gear,profile.wishes]") == [560, 2, {}, ["inky"]]
    quest("rewards")
    shop("owned")
    assert page.locator('[data-item="award2"]').is_visible()
    assert page.locator('[data-item="theme2"].wearing').count() == 1
    shop("sets")
    for name in ["orbit", "helmet", "shoot", "orbitSky"]:
        shop("open:" + name, "buy")
        assert not page.locator('[data-action="buy"]').count()
        if name != "orbitSky":
            shop("equip", "back")
    assert "Cosmic Explorer" in page.inner_text(".rsGood")
    assert balance() == 365
    for _ in range(2):
        shop("setup", "slot:Accent")
        assert page.locator('[data-action="apply"]').is_disabled()
        shop("slot:Wallpaper")
        page.select_option("#rsPick", "theme2")
        shop("apply")
        assert "Choose Orbit" in page.inner_text(".rsOptions")
        page.select_option("#rsPick", "orbitSky")
        shop("apply")
        assert balance() == 370
    shop("back", "open:set0", "equip", "owned", "edit")
    page.fill("#rsName", "Quest <Pilot>")
    page.click('input[value="inky"] + span')
    page.click(".rsEditor .rsPrimary")
    shop("shop", "open:chimes", "preview")
    assert page.evaluate("notes.slice(-3)") == [659, 988, 1318]
    shop("buy", "equip", "exit")
    page.reload()
    assert page.evaluate("[coins(),xp(),profile.setups]") == [320, 3000, ["orbitSky"]]
    assert page.locator('.hero[data-wall="orbitSky"] .pet[alt="Orbit"]').count() == 1
    assert page.inner_text(".rpBanner b") == "Quest <Pilot>"
    assert page.locator('.rpFace .portrait[alt="Inky"]').count() == 1

    # The simulator and its in-memory draft stay mounted under the shop.
    quest("tab1", "start16", "course0", "assignments", "task", "editor")
    field = page.locator('[data-field="word"]')
    field.fill("Unfinished practice draft")
    assert page.evaluate("notes.slice(-3)") == [659, 988, 1318]
    assert page.locator('#success [data-effect="shoot"]').count() > 0
    step = page.evaluate("lab.step")
    quest("rewards")
    shop("tab:Buddies", "open:inky", "buy", "equip")
    page.keyboard.press("Escape")
    assert page.locator('[data-item="inky"]:focus').count() == 1
    shop("exit")
    assert page.evaluate("lab.step") == step and field.input_value() == "Unfinished practice draft"
    assert page.inner_text(".labWallet") == "280"
    assert page.locator('.coach .pet[alt="Inky"]').count() == 1
    # Only the active lesson checkpoint should contain the unfinished draft.
    assert page.evaluate("JSON.parse(localStorage.getItem(key)).tasks[16].sim.draft.word") == "Unfinished practice draft"
    assert "Unfinished practice draft" not in page.evaluate("()=>{const {tasks,...rest}=profile;return JSON.stringify(rest)}")

    quest("home", "settings")
    page.uncheck('[data-setting="sound"]')
    page.check('[data-setting="motion"]')
    quest("close", "rewards")
    page.evaluate("notes.length=0")
    shop("open:arcade")
    assert page.locator('[data-action="preview"]').is_disabled()
    shop("back", "open:pop", "buy")
    assert not page.locator(".rpSpark").count()
    assert page.evaluate("notes.length") == 0
    shop("exit")
    for width in (320, 390, 768, 1024, 1366):
        page.set_viewport_size({"width": width, "height": 800})
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"), width
        quest("rewards")
        for action in (None, "owned", "sets", "open:orbitSky"):
            if action:
                shop(action)
            assert page.evaluate("modal.scrollWidth <= modal.clientWidth + 1"), (width, action)
        shop("exit")
    quest("settings", "reset", "erase")
    page.reload()
    assert page.evaluate("[coins(),profile.owned,profile.gear,profile.nickname]") == [0, [], {}, ""]
    assert not errors, errors
    print("Rewards, setup bonuses, goals, themed sets, profile, lesson drafts, feedback and reset passed.")
    browser.close()
