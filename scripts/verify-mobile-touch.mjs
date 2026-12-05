// Touch-based browser acceptance, including WebKit (Safari engine).
import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";
import { previewLessons } from "../app/lib/preview-library.mjs";

const { webkit, chromium } = await import(pathToFileURL(process.env.PLAYWRIGHT_MODULE).href);
const base = process.env.BASE || "http://localhost:3000";
const viewport = { width: 320, height: 568 };
const screenshotDir = process.env.MOBILE_SCREENSHOT_DIR || "/tmp";

async function tap(locator) {
  await locator.waitFor({ state: "visible" });
  await locator.scrollIntoViewIfNeeded();
  await locator.tap({ timeout: 8000 });
}
async function open(page,path) {
  const response = await page.goto(base+path,{ waitUntil:"domcontentloaded" });
  assert.equal(response.status(),200,path);
}

const engines = [["webkit",webkit],["chromium",chromium]];
const selected = process.env.TOUCH_ENGINE ? engines.filter(([name]) => name === process.env.TOUCH_ENGINE) : engines;
assert.ok(selected.length, "Unknown TOUCH_ENGINE");
for (const [name,engine] of selected) {
  const browser = await engine.launch();
  try {
    const context = await browser.newContext({ viewport, screen: viewport, deviceScaleFactor: 2, hasTouch:true, isMobile:true, serviceWorkers:"block" });
    const page = await context.newPage();
    page.setDefaultTimeout(8000);
    const errors = [];
    page.on("pageerror",error=>errors.push({url:page.url(),message:error.message,stack:error.stack}));
    // Public school routes: verify narrow phone and wider layouts, then admissions navigation.
    for (const width of [320,360,390,768,1440]) {
      await page.setViewportSize({width,height:800});
      await open(page,"/school-life");
      const life=page.locator(".life-showcase");
      assert.equal(await life.locator("h1").count(),1);
      assert.equal(await life.locator(".life-activity").count(),6);
      assert.match(await life.locator(".life-activities").innerText(),/proposed activities, not a confirmed list/);
      assert.equal(await life.locator(".life-campus img").getAttribute("src"),"/media/campus/courtyard-v1.webp");
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),"school life overflow at "+width);
      for(const action of await life.locator(".life-action, .life-quiet").all()) assert.ok((await action.boundingBox()).height>=48,"school life touch target");
      if(width===360||width===1440) await page.screenshot({path:screenshotDir+"/mobile-"+name+"-school-life-"+width+".png"});
      await tap(life.getByRole("link",{name:"Ask about a school visit"}));
      await page.waitForURL(url=>url.pathname==="/admissions");
      await page.locator('.admission-enquiry[data-ready="true"]').waitFor();
      for (const level of ["primary","secondary"]) {
        await open(page,"/"+level);
        const school=page.locator(".school-showcase");
        assert.equal(await school.locator("h1").count(),1);
        assert.equal(await school.locator(".school-theme").count(),3);
        assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),level+" overflow at "+width);
        assert.ok((await school.locator(".school-apply").first().boundingBox()).height>=48);
        if(width===360||width===1440) await page.screenshot({path:(process.env.MOBILE_SCREENSHOT_DIR||"/tmp")+"/mobile-"+name+"-"+level+"-"+width+".png"});
        await tap(school.locator(".school-apply").first());
        await page.waitForURL(url=>url.pathname==="/admissions"&&url.searchParams.get("level")===level);
        const enquiry=page.locator('.admission-enquiry[data-ready="true"]');
        await enquiry.waitFor();
        assert.equal(await enquiry.locator('input[name="level"][value="'+level+'"]').isChecked(),true);
        await tap(enquiry.getByText("School fees",{exact:true}));
        const message=enquiry.getByRole("textbox",{name:"Your enquiry message"});
        assert.match(await message.inputValue(),/current school fees/);
        assert.match(await message.inputValue(),new RegExp(level+" school admissions"));
        await tap(enquiry.getByText("Arrange a school visit",{exact:true}));
        assert.match(await message.inputValue(),/arrange a visit/);
        await enquiry.locator(".admission-note textarea").fill("Are there available classes?");
        assert.match(await message.inputValue(),/Are there available classes/);
        assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),"admissions overflow at "+width);
        if(width===360||width===1440) await page.screenshot({path:(process.env.MOBILE_SCREENSHOT_DIR||"/tmp")+"/mobile-"+name+"-admissions-"+level+"-"+width+".png"});
        if(await enquiry.getByRole("button",{name:"Copy enquiry message"}).count()){
          await tap(enquiry.getByRole("button",{name:"Copy enquiry message"}));
          await enquiry.getByRole("status").filter({hasText:/No enquiry has been sent/}).waitFor();
        }
      }
    }
    await page.setViewportSize(viewport);
    let practised = 0;
    for (const lesson of previewLessons) {
      // The renderer draws practice from a practice block, not from the legacy questions array.
      const hasPractice = (lesson.content?.blocks ?? []).some((b) => b.type === "practice" && (b.questions?.length ?? 0) > 0);
      await open(page,"/learn/lesson/"+lesson.slug);
      if (!hasPractice) {
        // A lesson with no questions has no practice section by definition. Waiting for one
        // would hang forever; asserting its absence is the honest check.
        assert.equal(await page.locator(".lx-practice").count(), 0, lesson.slug + " has no questions but rendered a practice block");
        continue;
      }
      await page.locator('.lx-practice[data-interactive-ready="true"]').waitFor({ timeout: 20000 });
      practised += 1;
      if (lesson.slug === "laws-of-indices") {
        const lab=page.locator('.indices-lab[data-interactive-ready="true"]');
        await lab.waitFor();
        const initial=await lab.locator(".indices-expression").innerText();
        await tap(lab.getByRole("button",{name:"Increase Base",exact:true}));
        assert.notEqual(await lab.locator(".indices-expression").innerText(),initial);
        for (const [label,index] of [["Multiply",0],["Divide",1],["Power of a power",2],["Zero index",1],["Negative index",2]]) {
          const button=lab.getByRole("button",{name:label,exact:true});
          await tap(button);
          assert.equal(await button.getAttribute("aria-pressed"),"true");
          await tap(lab.locator(".indices-options button").nth((index+1)%3));
          assert.match(await lab.locator('[role="status"]').innerText(),/Not quite/);
          await tap(lab.locator(".indices-options button").nth(index));
          assert.match(await lab.locator('[role="status"]').innerText(),/Correct/);
        }
        assert.match(await lab.locator("small").innerText(),/5 of 5/);
        await page.screenshot({path:screenshotDir+"/mobile-"+name+"-indices-touch.png"});
      }
      if (lesson.slug==="biology-cell-structure") {
        await page.locator('.cell-explorer[data-interactive-ready="true"]').waitFor();
        const cell = page.locator(".cell-explorer");
        const animal = cell.getByRole("button",{name:"Animal cell",exact:true});
        await tap(animal);
        assert.equal(await animal.getAttribute("aria-pressed"),"true");
        assert.equal(await cell.getByRole("button",{name:"Cell wall",exact:true}).count(),0);
        const plant = cell.getByRole("button",{name:"Plant cell",exact:true});
        await tap(plant);
        assert.equal(await plant.getAttribute("aria-pressed"),"true");
        const controls = cell.getByRole("group",{name:"Select cell structure"}).getByRole("button");
        assert.equal(await controls.count(),8);
        for (const button of await controls.all()) {
          const label = (await button.innerText()).trim();
          await tap(button);
          assert.equal(await button.getAttribute("aria-pressed"),"true",label);
          assert.equal(await cell.locator(".cell-detail h3").innerText(),label);
        }
        assert.match(await cell.locator(".cell-progress").innerText(),/8 of 8/);
        await tap(cell.getByRole("group",{name:"Quick check answers"}).getByRole("button",{name:"Ribosomes",exact:true}));
        assert.match(await cell.locator(".cell-check [role=status]").innerText(),/Correct/);
        await page.screenshot({path:screenshotDir+"/mobile-"+name+"-cell-touch.png"});
      }
      const practice = page.locator(".lx-practice");
      const count = Number((await practice.locator(".lx-count").innerText()).split("/")[1]);
      assert.ok(count>0,lesson.slug);
      for(let n=0;n<count;n++) {
        const next=practice.locator(".quiz-actions .lx-next");
        assert.equal(await next.isEnabled(),false);
        await tap(practice.locator(".lx-option").first());
        await practice.locator(".lx-feedback").waitFor();
        assert.equal(await next.isEnabled(),true);
        await tap(next);
        if(n+1<count) assert.match(await practice.locator(".lx-count").innerText(),new RegExp("^"+(n+2)+" /"));
      }
      await practice.locator(".lx-done-score").waitFor();
      await tap(practice.getByRole("button",{name:"Practise again"}));
      assert.match(await practice.locator(".lx-count").innerText(),/^1 \/ /);
      console.log("PASS",name,lesson.slug,count+" questions");
    }
    // The same browser must also operate exam navigation, not just lessons.
    await open(page,"/learn/exam?subject=mathematics&n=3&minutes=10");
    await tap(page.getByRole("button",{name:"Start timed paper"}));
    await tap(page.locator(".cbt-option").first());
    assert.equal(await page.locator(".cbt-option").first().getAttribute("aria-pressed"),"true");
    await tap(page.getByRole("button",{name:"Next question"}));
    assert.match(await page.locator(".cbt-question .cbt-kicker").innerText(),/Question 2 of 3/i);
    await tap(page.getByRole("button",{name:"Flag for later"}));
    await tap(page.getByRole("button",{name:"Previous"}));
    await tap(page.getByRole("button",{name:"Next question"}));
    await tap(page.getByRole("button",{name:"Next question"}));
    await tap(page.getByRole("button",{name:"Submit paper"}));
    await page.locator(".cbt-result-head").waitFor();
    await open(page,"/learn/exam?subject=english");
    await page.getByRole("button",{name:"Start timed paper"}).waitFor();
    // The paper can only be as long as the approved bank allows. Assert the page states the
    // real count, and refuse anything under 5 so a shrinking bank cannot quietly ship a toy exam.
    const shell = await page.locator(".cbt-shell").innerText();
    const shown = Number((shell.match(/(\d+)\s+questions/i) ?? [])[1] ?? 0);
    assert.ok(shown >= 5, `exam advertises ${shown} questions — too few to be a mock paper`);
    assert.match(shell, new RegExp(shown + " questions · " + "\\d+ minutes|" + shown + " questions", "i"));
    await tap(page.getByRole("button",{name:"Start timed paper"}));
    await tap(page.locator(".cbt-option").first());
    await tap(page.getByRole("button",{name:"Next question"}));
    await page.reload();
    await tap(page.getByRole("button",{name:"Continue where I stopped"}));
    const kicker = await page.locator(".cbt-question .cbt-kicker").innerText();
    assert.match(kicker, new RegExp("Question 2 of " + shown, "i"), "resume did not return to question 2 of the paper");
    await tap(page.getByRole("button",{name:"Previous"}));
    assert.equal(await page.locator(".cbt-option").first().getAttribute("aria-pressed"),"true");
    await tap(page.getByRole("button",{name:"Submit",exact:true}));
    await page.locator(".cbt-result-head").waitFor();
    assert.equal(await page.locator(".cbt-review .cbt-q").count(), shown, "review list must cover every question in the paper");
    await open(page,"/learn/exam?subject=biology");
    assert.match(await page.locator(".cbt-shell").innerText(),/5 questions · 5 minutes/i);
    assert.match(await page.locator(".preview-notice").innerText(),/awaiting independent academic review/i);
    await page.screenshot({path:screenshotDir+"/mobile-"+name+"-mock.png"});
    await open(page,"/learn/mock");
    await tap(page.getByRole("button",{name:"Start the mock"}));
    await tap(page.locator(".mock-option").first());
    assert.equal(await page.locator(".mock-option input").first().isChecked(),true);
    await tap(page.getByRole("button",{name:"Next",exact:true}));
    assert.match(await page.locator(".mock-bar").innerText(),/Question 2 of/i);
    await open(page,"/learn/revision?topics=laws-of-indices");
    await tap(page.locator(".mock-option").first());
    await page.locator(".rev-feedback").waitFor();
    await tap(page.getByRole("button",{name:"Next",exact:true}));
    assert.match(await page.locator(".mock-bar").innerText(),/2 of/i);
    await open(page,"/learn/diagnostic");
    const firstQuestion = page.locator(".diag-questions > li").first();
    await tap(firstQuestion.locator(".mock-option").first());
    assert.equal(await firstQuestion.locator("input").first().isChecked(),true);
    assert.match(await page.locator(".mock-bar").innerText(),/1 of/i);
    assert.deepEqual(errors,[],name+" uncaught client errors");
    await context.close();
    // A browser unable to run application JS must still have native learning controls.
    const basic = await browser.newContext({viewport,hasTouch:true,isMobile:true,javaScriptEnabled:false,serviceWorkers:"block"});
    const fallback = await basic.newPage();
    await open(fallback,"/learn/lesson/biology-cell-structure");
    await tap(fallback.locator(".cell-fallback > details").nth(1).locator(":scope > summary"));
    assert.equal(await fallback.locator(".cell-fallback > details").nth(1).getAttribute("open"),"");
    await tap(fallback.locator(".quiz-fallback summary").first());
    assert.equal(await fallback.locator(".quiz-fallback details").first().getAttribute("open"),"");
    await basic.close();
  } finally {
    await browser.close();
  }
}
