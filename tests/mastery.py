"""Exercise real route controls and verify mastery survives a refresh."""
import shutil
import sys
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which("chromium"))
    page = browser.new_page()
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8173/")
    page.evaluate("""() => {
      profile.motion = true;
      profile.sound = false;
      for(let i=1;i<=16;i++) profile.progress[i]=[1,2,3];
      save();
    }""")
    page.reload()
    assert page.evaluate("statusLabel(1)") == "★★ Proficient"
    page.evaluate("""() => {
      function click(k) {
        const button=document.querySelector('[data-s="'+k+'"],[data-a="'+k+'"]');
        if(!button || button.disabled) throw Error('Missing '+k+' on '+sim.page);
        button.click();
      }
      for(let id=12;id<=17;id++) for(let v=0;v<=1;v++) {
        const course='course'+v;
        for(const route of [['todo'+v],['todo','todo'+v],
             ['calendar','event'+v,'openTask'],[course,'modules','week2','task'],
             ['courses',course,'assignments','task'],[course,'assignments','task']]) {
          start(id,v+1);
          route.forEach(click);
          if(lab.step!==3 || sim.c!==v || sim.page!=='task' || lab.finished || lab.detour)
            throw Error([id,v,route,lab.step,sim.c,sim.page].join(' '));
        }
      }
      start(12);
      click('todo1');
      if(lab.step!==0 || !lab.wrong) throw Error('Wrong assignment accepted');
      if(lab.detour) click('undo');
      click('calendar');
      click('hint');
      if(!currentButton() || !lab.helped.has(0)) throw Error('Hint recovery failed');
      click('todo0');
      click('begin');
      click('upload');
      click('submit');
      if(lab.finished || !lab.wrong) throw Error('Skipped attachment');
      for(const help of [true,false]) {
        start(1);
        if(help) click('hint');
        ['course0','dash','todo','stage3','answer2'].forEach(click);
        if(!lab.passed || Boolean(profile.mastered[1])===help || xp()!==1600)
          throw Error('Unexpected replay reward or mastery');
      }
    }""")
    page.reload()
    assert page.evaluate("statusLabel(1)") == "★★★ Mastered"
    assert page.evaluate("total()") == 16
    assert not errors, errors
    print("72 assignment paths, guardrails, mastery and persistence passed")
