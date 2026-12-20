"""Check supported practice, targeted retries, full awards and existing saves."""
import shutil
import sys

from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'))
    page = browser.new_page(viewport={'width': 390, 'height': 844})
    page.set_default_timeout(3000)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.goto(sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8173/')

    def click(*keys):
        for key in keys:
            page.locator(f'[data-a="{key}"],[data-s="{key}"]').first.click()

    def scores(skills, points, balance):
        assert page.evaluate('[total(),xp(),coins()]') == [skills,points,balance]

    click('start1', 'hint', 'hint', 'course0', 'dash', 'show')
    scores(0,25,5)
    assert '+25 XP' in page.locator('.payout').inner_text()
    assert page.evaluate('pending(1).map(t=>t.index)') == [0,2]
    click('stage2', 'hint', 'course1')
    assert page.evaluate('pending(1).map(t=>t.index)') == [2,0]
    click('todo')
    page.reload()
    click('achievements')
    assert 'With support' in page.locator('.passport').inner_text()
    click('skills','start1')
    assert page.evaluate('lab.review && lab.step===0 && lab.variant===0')
    click('course0','stage3','answer0')
    scores(0,25,5)
    click('answer2')
    scores(1,125,25)
    assert '+100 XP' in page.locator('.payout').inner_text()
    click('skills','start1','course0','dash','todo','stage3','answer2')
    scores(1,125,25)
    assert not page.locator('.payout').count()
    click('skills','start2','courses','calendar','inbox','dash','stage3','answer0')
    scores(2,225,45)

    # Existing students retain completions, partial credit and purchases.
    page.evaluate("""localStorage.setItem(key, JSON.stringify({
        progress:{1:[0,1,2,3],2:[0,1,2,3],3:[0,1]},bought:[1],theme:1
    }))""")
    page.reload()
    scores(2,230,26)
    assert page.evaluate('profile.theme') == 1
    click('skills','start3','stage3','answer1')
    scores(3,300,40)
    page.reload()
    scores(3,300,40)

    # Recreate each checkpoint from example data. No saved text or skipped tasks.
    checked=page.evaluate("""()=>{
      profile=blank()
      let n=0
      for(let id=1;id<=30;id++){
        start(id)
        const steps=skill().steps.length
        for(let i=0;i<steps;i++) handle('show')
        if(!lab.finished || pending(id).length!==steps) throw Error('Queue '+id)
        handle('stage2')
        for(let i=0;i<steps;i++){
          if(lab.step!==i||!currentButton()) throw Error('Missing action '+id+' '+i)
          const t=target()
          if(t.value) Object.assign(sim.draft,t.value)
          currentButton().click()
          n++
        }
        if(!lab.finished || pending(id).length) throw Error('Stuck '+id)
        handle('stage3')
        handle('answer'+((id*7+1)%3))
      }
      return n
    }""")
    scores(30,3750,750)
    assert not errors, errors
    print('Scoring checks passed',checked,'retry steps')
