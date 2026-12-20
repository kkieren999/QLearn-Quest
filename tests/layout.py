"""Check coach targets at three sizes. Set AXE_JS to a local axe.min.js for WCAG checks."""
import os
import shutil
import sys

from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which("chromium"))
    page = browser.new_page(reduced_motion="reduce")
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(sys.argv[1] if len(sys.argv)>1 else "http://127.0.0.1:8173/")
    page.evaluate("document.fonts.ready")
    if os.getenv("AXE_JS"):
        page.add_script_tag(path=os.environ["AXE_JS"])
        states, issues = page.evaluate("""async()=>{
          const states=new Set(), issues=[];
          async function scan(label){
            if(states.has(label))return;
            states.add(label);
            await document.fonts.ready;
            const report=await axe.run(document,{
              runOnly:{type:"tag",values:["wcag2a","wcag2aa","wcag21a","wcag21aa"]}
            });
            for(const v of report.violations)
              issues.push([label,v.id,v.nodes[0].target,v.nodes[0].failureSummary]);
          }
          await scan("Home");
          navigate("skills");
          await scan("Skills");
          start(0,0);
          await scan("Practice dashboard");
          act("course2");act("quiz");act("take");
          await scan("Timed maths quiz");
          profile=blank();profile.sound=false;
          for(let n=1;n<=30;n++)profile.progress[n]=[1,2,3];
          for(let id=1;id<=30;id++){
            start(id);
            for(const step of skill().steps){
              await scan([sim.page,sim.drawer,sim.picker,sim.page==="submission"?record().mode:""].join("/"));
              demoNext();
            }
          }
          return [states.size,issues]
        }""")
        print("WCAG A/AA scan across",states,"states")
        assert not issues,issues

    for width in [390, 768, 1366]:
        page.set_viewport_size({"width":width,"height":800})
        count, failures = page.evaluate("""()=>{
          profile=blank();profile.sound=false;
          for(let id=1;id<=30;id++)profile.progress[id]=[1,2,3];
          const failures=[];
          let count=0;
          for(let id=1;id<=30;id++){
            start(id);
            for(const step of skill().steps){
              const b=currentButton(),v=$(".viewport"),box=v.getBoundingClientRect();
              if(!b)throw Error("Missing target "+id+" "+step.key);
              const rect=b.getBoundingClientRect();
              if(v.scrollWidth>v.clientWidth+1 || rect.height===0 ||
                 rect.bottom>box.bottom+1 || rect.top<box.top-1 ||
                 rect.left<-1 || rect.right>innerWidth+1)
                 failures.push([id,sim.page,step.key]);
              demoNext();
              count++;
            }
            if(!lab.finished)throw Error("Incomplete skill "+id);
          }
          return [count,failures]
        }""")
        assert not failures,(width,failures)
        print(width,"px:",count,"targets checked",flush=True)
    assert not errors,errors
