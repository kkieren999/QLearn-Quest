"""Additional UI checks against a local static server, or a supplied base URL."""
import shutil
import sys

from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'))
    page = browser.new_page(viewport={'width': 1040, 'height': 700})
    page.set_default_timeout(3000)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.goto(sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8173/')

    def actions(*keys):
        for key in keys:
            page.locator(f'[data-a="{key}"],[data-s="{key}"]').first.click()

    actions('start1', 'course0', 'demo')
    assert page.evaluate('lab.playing')
    page.wait_for_selector('[data-s="modules"]',timeout=5000)
    actions('play','stage1')
    assert page.evaluate('[lab.stage,lab.step,sim.page]') == [1,1,'home']
    actions('restart','demo','play','advance','advance','advance')
    assert page.evaluate('xp()') == 0
    actions('stage1','course1','undo')
    assert page.evaluate('lab.step')==0
    actions('hint')
    assert page.locator('[data-s="course0"].spot').count()==1
    actions('course0','dash','todo','home','start1')
    assert page.evaluate('lab.stage') == 1
    actions('stage2','course1','dash','todo','stage3','answer0')
    assert page.locator('.miss').is_visible()
    actions('answer2','skills','diagnostic','test0','courses','all','course4','stage3','answer1','test1','test2','test3','test4','close')
    assert page.evaluate('[total(),xp()]')==[2,225]
    actions('free','course1','assignments','task','begin','upload','submit')
    assert 'Choose a file' in page.locator('#toast').inner_text()
    actions('choose','file1','submit','receipt')
    assert 'habitat-final.docx' in page.locator('.sheet').inner_text()
    actions('modules','week3')
    assert 'locked' in page.locator('.note').inner_text()
    actions('week2','lesson','mark','modules','week3')
    assert 'Extension' in page.locator('.note').inner_text()
    actions('inbox','compose','selectCourse1','teacher')
    page.locator('[data-field="body"]').fill('Fictional message')
    actions('home')
    assert 'Fictional message' not in page.evaluate('JSON.stringify(localStorage)')
    assert page.evaluate('[total(),xp()]')==[2,225]
    actions('settings','reset','close')
    assert page.evaluate('total()')==2
    actions('settings','reset','erase')
    assert page.evaluate('[total(),xp(),coins()]')==[0,0,0]
    assert not errors, errors
    print('Recovery, diagnostic and free practice passed')
