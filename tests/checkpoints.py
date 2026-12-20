"""Round-trip each real task state through the saved profile before every action."""
import shutil
import sys
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which("chromium"))
    page=browser.new_page(reduced_motion="reduce")
    errors=[]
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(sys.argv[1] if len(sys.argv)>1 else "http://127.0.0.1:8173/")
    count=page.evaluate("""() => {
      let checked=0;
      profile.sound=false;
      for(let id=1;id<=30;id++){
        for(const stage of [1,2]){
          start(id,stage);
          for(const [n,item] of skill().steps.entries()){
            lab=sim=null;
            loadProfile();
            if (!profile.tasks[id]) throw Error('Save missing '+[id,stage,n]);
            resumeTask(id);
            if(!lab || lab.step!==n || lab.stage!==stage || target().key!==item.key || !currentButton())
              throw Error('Resume failed '+[id,stage,n,item.key,sim?.page]);
            Object.assign(sim.draft,item.value || {});
            currentButton().click();
            checked++;
          }
          if(!lab.finished) throw Error('Incomplete '+id);
        }
        handle('stage3');
        handle('answer'+((id*7+1)%3));
        if(profile.tasks[id]) throw Error('Stale checkpoint '+id);
      }
      if(total()!==30 || xp()!==3000) throw Error('Incorrect score');
      return checked;
    }""")
    # A skills check and normal practice can be paused on the same skill.
    page.evaluate("""()=>{
      profile=blank();
      start(1); act('course0'); navigate('home');
      diagnostic(); handle('test0'); act('course1'); navigate('home');
    }""")
    page.reload()
    assert page.locator('.savedTasks .record').count()==2
    page.locator('[data-a=resume51]').click()
    assert page.evaluate("lab.test===0 && lab.variant===1 && lab.step===1")
    # A damaged checkpoint must not hide the other task or reset rewards.
    page.evaluate("""()=>{
      profile.tasks[51].sim.records=null;
      profile.tasks[100]={time:Date.now(),quiz:{}};
      save();
    }""")
    page.reload()
    assert page.locator('.savedTasks .record').count()==1
    page.locator('[data-a=resume1]').click()
    assert page.evaluate("lab.test===null && lab.variant===0 && lab.step===1")
    assert not errors, errors
    print(count,"checkpoints passed across both variants of all 30 skills")
