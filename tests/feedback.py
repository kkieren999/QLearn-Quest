"""Verify visual and Web Audio feedback for student actions in Chromium."""
import shutil
import sys

from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which("chromium"))
    page = browser.new_page(viewport={"width": 390, "height": 844})
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.add_init_script("""{
      const start = OscillatorNode.prototype.start;
      window.notes = [];
      OscillatorNode.prototype.start = function(...args) {
        notes.push(this.frequency.value);
        return start.apply(this, args);
      };
    }""")
    page.goto(sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8173/")
    page.set_default_timeout(4000)
    popup = page.locator("#success span")

    def click(key):
        page.locator(f'[data-a="{key}"],[data-s="{key}"]').first.click()

    click("start1")
    click("course1")
    click("undo")
    click("demo")
    click("advance")
    click("stage1")
    click("show")
    assert not popup.count() and page.evaluate("notes.length") == 0
    click("dash")
    assert popup.inner_text() == "Correct!"
    assert page.evaluate("notes") == [523, 659, 784, 1047]
    page.wait_for_function('ctx.state === "running"')
    assert popup.evaluate("el=>getComputedStyle(el).pointerEvents") == "none"
    assert popup.evaluate("el=>getComputedStyle(el).animationName") == "correct-step"
    popup.wait_for(state="detached")
    click("sound")
    page.emulate_media(reduced_motion="reduce")
    click("todo")
    assert popup.evaluate("el=>getComputedStyle(el).animationName") == "none"
    assert page.evaluate("notes.length") == 4
    click("stage2")
    click("sound")
    click("course1")
    assert popup.count() and page.evaluate("notes.length") == 9
    click("dash")  # The demo also showed this second step.
    assert popup.count() and page.evaluate("notes.length") == 13
    click("stage3")
    click("answer0")
    assert not popup.count() and page.evaluate("notes.length") == 13
    click("answer2")
    assert popup.count() and page.evaluate("notes.length") == 17

    # Exercise the real buttons for every step, including fast successive clicks.
    # Record audio scheduling without playing hundreds of overlapping chimes.
    count = page.evaluate("""()=>{
      const schedule = OscillatorNode.prototype.start;
      OscillatorNode.prototype.start = function(...args){ this.disconnect(); schedule.apply(this,args) };
      profile=blank();
      let count=0;
      function correct(button){
        const before=notes.length, previous=document.querySelector('#success span');
        button.click();
        const cue=document.querySelector('#success span');
        if(!cue || cue===previous || !cue.textContent.includes('Correct!') ||
           notes.slice(before).join(',') !== '523,659,784,1047')
          throw Error(JSON.stringify([cue?.textContent,previous===cue,notes.slice(before)])+' Missing or duplicate feedback in skill '+lab.id+' step '+lab.step);
        count++;
      }
      for(let id=1;id<=30;id++){
        for(const stage of [1,2]){
          start(id,stage);
          for(const step of skill().steps){
            Object.assign(sim.draft,step.value||{});
            correct(currentButton());
          }
        }
        handle('stage3');
        correct(document.querySelector('[data-a="answer'+((id*7+1)%3)+'"]'));
      }
      start(12,2);
      correct(document.querySelector('[data-s="todo1"]'));
      return count;
    }""")
    assert not errors, errors
    print("Passed", count, "correct actions across 30 skills, plus retries, mute and reduced motion")
