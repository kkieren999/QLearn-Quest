"""Alternate student workflows, guided retries and mastery dashboard."""
import shutil
import sys
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which("chromium"))
    page = browser.new_page(viewport={"width": 1280, "height": 800})
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8173/")
    page.locator('[data-a="mastery"]').click()
    assert page.locator(".masteryRow").count() == 30
    assert page.locator(".masteryRow:disabled").count() == 29
    page.locator('[data-a="level4"]').click()
    assert page.get_by_text("No skills at this level", exact=False).is_visible()
    page.evaluate("""() => {
      profile.motion=true;
      profile.sound=false;
      for(let i=1;i<=30;i++) profile.progress[i]=[1,2,3];
      function click(k) {
        const el=document.querySelector('[data-s="'+k+'"],[data-ui="'+k+'"]');
        if(!el || el.disabled) throw Error('Missing '+k+' in '+lab.id+' on '+sim.page);
        el.click();
        if(lab.wrong) throw Error([lab.id,lab.step,k,lab.wrong].join(' '));
      }
      for(const stage of [1,2]){
        const v=stage-1;
        for(const id of [5,6,7,8,9,12,13,14,15,16,17,18,19,21,22,23,24,27,28,30]){
          start(id,stage);
          const course=target().key;
          click('search');click(course);
          if(sim.page!=='home' || sim.c!==+course.slice(6)) throw Error('Course '+id);
        }
        for(const id of [6,7,8,21]){
          start(id,stage);
          click(target().key);
          const input=document.querySelector('[data-search=course]');
          input.value=sc().lesson;
          input.dispatchEvent(new Event('input',{bubbles:true}));
          click('lesson');
          if(lab.step!==4 || sim.page!=='lesson') throw Error('Search '+id);
        }
        for(const id of [22,23,24]){
          start(id,stage);
          click('marks'); click('markCourse:'+v);
          if(lab.step!==2 || sim.c!==v || sim.page!=='grades') throw Error('Marks '+id);
        }
        start(12,stage);
        click('shortcut:'+v+':assignments'); click('task');
        if(lab.step!==3) throw Error('Assignment shortcut');
        start(29,stage);
        ['courses','all','course'+v,'modules','week2','task'].forEach(click);
        if(lab.step!==5) throw Error('Hidden course');
        const permutations={
          2:[2,1,0,3],4:[0,1,2,3,4,6,5],5:[0,3,2,1,4],
          15:[0,1,2,3,4,5,8,7,6,9,10],17:[0,1,2,3,4,7,6,5,8,9,10],
          20:[0,1,2,4,5,3,6],21:[0,1,2,3,4,6,5,7],22:[0,1,3,2,4],
          23:[0,1,2,5,3,4],26:[0,1,4,3,2]
        };
        for(const [n,order] of Object.entries(permutations)){
          start(+n,stage);
          const original=skill().steps;
          for(const index of order){
            const item=original[index];
            Object.assign(sim.draft,item.value || {});
            click(item.key);
          }
          if(!lab.finished) throw Error('Incomplete '+n);
        }
      }
      delete profile.progress[17];
      start(17);
      const steps=skill().steps;
      for(const i of [0,1,2,3,4,7,6,5,8,9,10]){
        if(i===7) handle('hint');
        Object.assign(sim.draft,steps[i].value || {});
        click(steps[i].key);
      }
      if(pending(17)[0].index!==5) throw Error('Incorrect retry');
      profile.mastered[1]=true;
      save();
    }""")
    page.reload()
    page.locator('[data-a="mastery"]').click()
    for width in [1280, 768, 390, 320]:
        page.set_viewport_size({"width": width, "height": 800})
        assert page.evaluate("document.body.scrollWidth <= innerWidth")
    for level, count in enumerate([30, 0, 1, 28, 1]):
        page.locator(f'[data-a="level{level}"]').click()
        assert page.locator(".masteryRow").count() == count
    page.locator(".suggestion button").click()
    assert page.evaluate("lab.review && target().key==='bold'")
    assert not errors, errors
    print("Alternate navigation, action orders, retries and dashboard passed")
