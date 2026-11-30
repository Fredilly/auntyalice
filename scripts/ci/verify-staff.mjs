// Staff acceptance against the same disposable database and built app as the lesson gate.
// No preview login route, real staff credentials, or production identity bypass is introduced.
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { spawn, spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import pg from "pg";

const database = new URL(process.env.DATABASE_URL || "invalid:");
const base = new URL(process.env.BASE || "http://localhost:3000");
assert.equal(process.env.CI_FIXTURE, "1");
assert.equal(database.hostname, "localhost");
assert.equal(database.pathname, "/gate");
assert.equal(base.origin, "http://localhost:3000");
assert.ok(process.env.STAFF_SESSION_SECRET, "CI session secret required");
const client = new pg.Client({connectionString: database.href});
await client.connect();
let chrome, ws, profile;
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
const checklist = {accuracy:true, answerKeys:true, rights:true, safeguarding:true, accessibility:true};
const subjects = {teacher:"ci.synthetic.teacher", reviewer:"ci.synthetic.reviewer", other:"ci.synthetic.other"};
const marker = "Private staff acceptance";
const fixtureContent = title => ({
  title, notes: "Fixture only", examTracks:["waec"], videoId:null,
  questions:[{id:"q1", prompt:"Simplify $\\frac{2}{4}$.", options:["$\\frac{1}{2}$","2"], answer:0, explanation:"Divide both terms by 2."}],
  blocks:[{type:"objectives",items:["Simplify $\\frac{2}{4}$"]},
    {type:"figure",svg:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="20" height="20"/></svg>',caption:"Fixture diagram"}]
});
async function actor(subject) {
  const {rows} = await client.query("select id, auth_subject, role, active from academy.staff where auth_subject=$1",[subject]);
  assert.equal(rows.length,1);
  return rows[0];
}
async function fixture(owner, suffix, submit) {
  const id=randomUUID(), revision=randomUUID(), slug="ci-staff-"+suffix;
  await client.query("insert into academy.lessons(id,slug,owner_id) values($1,$2,$3)",[id,slug,owner.id]);
  await client.query("insert into academy.revisions(id,lesson_id,version,author_id,content) values($1,$2,1,$3,$4)",[revision,id,owner.id,JSON.stringify(fixtureContent(marker+" "+suffix))]);
  await client.query("insert into academy.syllabus_mappings(revision_id,exam,syllabus_edition,objective_reference,source_url) values($1,'waec','fixture','fixture','https://www.waecnigeria.org/')",[revision]);
  if(submit) await client.query("select academy.advance_review($1,$2,'submitted','',null)",[owner.auth_subject,revision]);
  return {id,revision,slug};
}
function session(subject) {
  // Issue a genuine signed session using the existing opt-in identity resolver in a
  // separate test-only process. The HTTP server remains a production build.
  const code = 'import {establishSession} from "./app/lib/staff-auth.mjs"; const r=await establishSession(new Request("http://localhost:3000/api/staff/session")); if(r.status!==200) throw Error("session fixture status "+r.status); console.log(r.headers.get("set-cookie").split(";")[0]); process.exit(0);';
  const child=spawnSync(process.execPath,["--input-type=module","-e",code],{env:{...process.env,NODE_ENV:"test",STAFF_DEV_IDENTITY:subject},encoding:"utf8",timeout:15000});
  assert.equal(child.status,0,child.stderr);
  const cookie=child.stdout.trim();
  assert.match(cookie,/^__Host-staff_session=[A-Za-z0-9_.-]+$/);
  return cookie;
}
async function request(path,cookie,body) {
  return fetch(base.origin+path,{redirect:"manual",headers:{...(cookie?{Cookie:cookie}:{}),...(body?{"Content-Type":"application/json"}:{})},...(body?{method:"POST",body:JSON.stringify(body)}:{})});
}
try {
  const teacher=await actor(subjects.teacher), reviewer=await actor(subjects.reviewer);
  assert.notEqual(teacher.id,reviewer.id);
  await client.query("insert into academy.staff(auth_subject,role) values($1,'teacher')",[subjects.other]);
  const own=await fixture(teacher,"own-draft",false);
  const privateOther=await fixture(await actor(subjects.other),"other-draft",false);
  const correction=await fixture(teacher,"correction",true);
  const approval=await fixture(teacher,"approval",true);
  const teacherCookie=session(subjects.teacher), reviewerCookie=session(subjects.reviewer);
  assert.equal((await request("/staff/curriculum")).status,307);
  assert.equal((await request("/api/staff/session")).status,401);
  assert.equal((await request("/staff/curriculum","__Host-staff_session=forged")).status,307);
  assert.equal((await request("/learn/lesson/"+own.slug)).status,404);
  let result=await request("/staff/curriculum",teacherCookie);
  assert.equal(result.status,200);
  let html=await result.text();
  assert.ok(html.includes(marker+" own-draft"));
  assert.ok(html.includes(marker+" correction"));
  assert.ok(!html.includes(marker+" other-draft"));
  result=await request("/staff/curriculum",reviewerCookie);
  assert.equal(result.status,200);
  assert.ok((await result.text()).includes(marker+" other-draft"));
  const reviewPath="/api/staff/review/"+approval.id;
  assert.equal((await request(reviewPath,teacherCookie,{action:"approve",revisionId:approval.revision,approval:checklist})).status,403);
  assert.equal((await request(reviewPath,reviewerCookie,{action:"approve",revisionId:randomUUID(),approval:checklist})).status,409);
  assert.equal((await request(reviewPath,reviewerCookie,{action:"publish",revisionId:approval.revision})).status,409);
  assert.equal((await request(reviewPath,reviewerCookie,{action:"approve",revisionId:approval.revision,approval:{}})).status,400);
  console.log("PASS identity, draft visibility, role and revision authorization");

  profile=mkdtempSync(join(tmpdir(),"alice-staff-"));
  chrome=spawn(process.env.CHROME_PATH || "/usr/bin/google-chrome",["--headless=new","--no-sandbox","--disable-dev-shm-usage","--remote-debugging-port=0","--user-data-dir="+profile,"about:blank"],{stdio:"ignore"});
  const {readFileSync}=await import("node:fs");
  let port;
  for(let i=0;i<60;i++){try{port=Number(readFileSync(join(profile,"DevToolsActivePort"),"utf8").split("\n")[0]);if(port)break;}catch{}await sleep(250);}
  assert.ok(port,"Chrome debugging port");
  const pages=await (await fetch("http://127.0.0.1:"+port+"/json/list")).json();
  ws=new WebSocket(pages.find(p=>p.type==="page").webSocketDebuggerUrl);
  await new Promise((resolve,reject)=>{ws.addEventListener("open",resolve,{once:true});ws.addEventListener("error",reject,{once:true});});
  let id=0;const pending=new Map();
  ws.addEventListener("message",event=>{const msg=JSON.parse(event.data);const p=pending.get(msg.id);if(p){pending.delete(msg.id);clearTimeout(p.timeout);msg.error?p.reject(Error(msg.error.message)):p.resolve(msg.result);}});
  const send=(method,params={})=>new Promise((resolve,reject)=>{const key=++id;const timeout=setTimeout(()=>{pending.delete(key);reject(Error("CDP timeout "+method));},15000);pending.set(key,{resolve,reject,timeout});ws.send(JSON.stringify({id:key,method,params}));});
  const evaluate=async expression=>{const value=await send("Runtime.evaluate",{expression,returnByValue:true,awaitPromise:true});assert.ok(!value.exceptionDetails,JSON.stringify(value.exceptionDetails));return value.result.value;};
  async function wait(expression){for(let i=0;i<60;i++){if(await evaluate(expression))return;await sleep(250);}throw Error("Browser condition timed out: "+expression);}
  await send("Page.enable");await send("Network.enable");
  await send("Network.setCacheDisabled",{cacheDisabled:true});
  await send("Network.setBypassServiceWorker",{bypass:true});
  for(const [role,cookie] of [["teacher",teacherCookie],["reviewer",reviewerCookie]]){
    await send("Network.clearBrowserCookies");
    const set=await send("Network.setCookie",{name:"__Host-staff_session",value:cookie.split("=")[1],url:base.origin+"/",path:"/",secure:true,httpOnly:true,sameSite:"Lax"});
    assert.ok(set.success,"Browser accepted staff session");
    for(const width of [360,1280]){
      await send("Emulation.setDeviceMetricsOverride",{width,height:800,deviceScaleFactor:1,mobile:width===360});
      await send("Page.navigate",{url:base.origin+"/staff/curriculum"});
      await wait("document.querySelector('h1')?.textContent === 'Curriculum' && document.body.innerText.includes('Private staff acceptance own-draft')");
      const inspected=await evaluate("(()=>{const s=[...document.querySelectorAll('section.staff-panel')].find(x=>x.querySelector('h2')?.textContent.includes('Private staff acceptance own-draft'));s.querySelector('details').open=true;return !!s.querySelector('mfrac') && s.innerText.includes('Correct answer') && !!s.querySelector('figure img');})()");
      assert.ok(inspected,"MathML, answer key and diagram present");
      await wait("[...document.querySelectorAll('figure img')].some(i=>i.complete && i.naturalWidth>0)");
      const shot=await send("Page.captureScreenshot",{format:"png"});
      writeFileSync("/tmp/staff-"+role+"-"+width+".png",Buffer.from(shot.data,"base64"));
      console.log("PASS browser curriculum",role,width);
    }
  }
  await send("Page.navigate",{url:base.origin+"/staff/review/"+correction.id});
  await wait("document.querySelector('#review-decision-title')?.textContent === 'Review decision'");
  assert.ok(await evaluate("document.body.innerText.includes('Approve lesson')"));
  const shot=await send("Page.captureScreenshot",{format:"png"});
  writeFileSync("/tmp/staff-review-decision.png",Buffer.from(shot.data,"base64"));
  // Actual HTTP decision endpoints, not a mocked repository.
  assert.equal((await request("/api/staff/review/"+correction.id,reviewerCookie,{action:"request_changes",revisionId:correction.revision,reason:"Fixture correction request"})).status,200);
  assert.equal((await request(reviewPath,reviewerCookie,{action:"approve",revisionId:approval.revision,approval:checklist})).status,200);
  assert.equal((await request("/learn/lesson/"+approval.slug)).status,404);
  assert.equal((await request(reviewPath,reviewerCookie,{action:"publish",revisionId:approval.revision})).status,200);
  assert.equal((await request("/learn/lesson/"+approval.slug)).status,200);
  await client.query("update academy.staff set active=false where id=$1",[reviewer.id]);
  assert.equal((await request("/staff/curriculum",reviewerCookie)).status,307);
  console.log("STAFF ACCEPTANCE PASSED: correction, independent approval, publication and revocation");
} finally {
  ws?.close();chrome?.kill("SIGKILL");if(profile)rmSync(profile,{recursive:true,force:true});
  await client.end();
}
