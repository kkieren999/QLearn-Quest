"""Run with Playwright for Python and Chromium. Start the static HTTP server first."""
import sys
from playwright.sync_api import sync_playwright
import shutil

def click(action):
    page.locator(f'[data-a="{action}"]').first.click()

def do_task():
    steps=page.evaluate("skill().steps")
    for index,step in enumerate(steps):
        button=page.locator(f'[data-s="{step["key"]}"]').first
        for key,value in (step.get('value') or {}).items():
            page.locator(f'[data-field="{key}"]').fill(value)
        button.click()
        assert page.evaluate('lab.step')==index+1,step
    assert page.evaluate('lab.finished')

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which('chromium'))
    page=browser.new_page(viewport={'width':1366,'height':768})
    page.set_default_timeout(2200)
    errors=[]
    page.on('pageerror',lambda error:errors.append(str(error)))
    page.goto(sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:8173/')
    click('tab1')
    assert page.locator('[data-a=start13]').is_disabled()
    page.evaluate('start(13)')
    assert page.locator('dialog').is_visible()
    click('close')
    click('tab0')
    for num in range(1,31):
        print('Skill',num,flush=True)
        click('tab'+str(0 if num<=12 else 1 if num<=24 else 2))
        click('start'+str(num))
        assert 'Let me try' in page.locator('.stageRow .now').inner_text()
        assert page.locator('.coach [data-a=demo]').is_visible()
        assert not page.locator('.spot').count()
        do_task()
        assert page.evaluate('xp()') == (num-1)*100
        click('stage2')
        do_task()
        click('stage3')
        page.locator('.option').filter(has_text=page.evaluate('skill().answers[0]')).first.click()
        assert page.evaluate('lab.passed')
        click('skills')
        if num < 30:
            card = page.locator('[data-a=start'+str(num+1)+']')
            assert card.is_enabled() and 'Unlocked!' in card.inner_text()
            assert card.locator('.unlockVeil').count() == 1
            assert page.locator('.currentSkill').count() == 1
        else:
            assert page.locator('.currentSkill, .locked, .unlockVeil').count() == 0
        if num in (12,24):
            click('tab'+str(0 if num==12 else 1))
        click('start'+str(num))
        assert page.evaluate('lab.stage') == 1
        click('skills')
    page.reload()
    assert page.evaluate('[total(),xp(),coins()]')==[30,3000,600]
    click('rewards')
    page.click('[data-item="theme2"]')
    page.click('[data-action="buy"]')
    assert page.evaluate('[profile.theme,coins()]')==[0,560]
    page.click('[data-action="equip"]')
    page.reload()
    assert page.evaluate('[profile.theme,coins()]')==[2,560]
    assert not errors,errors
    print('Journey passed')
