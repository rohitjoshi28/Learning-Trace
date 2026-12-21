import {spawn} from "node:child_process";
import {mkdtemp,rm} from "node:fs/promises";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {createServer} from "node:net";
import {allLessons} from "../content/curriculum.js";
import {lessonRoute,modules} from "../content/topics.js";
import {forTopic} from "../content/question-bank.js";

const chrome=process.env.CHROME_BIN || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const port=await new Promise(resolve=>{const s=createServer();s.listen(0,"127.0.0.1",()=>{const p=s.address().port;s.close(()=>resolve(p));});});
const profile=await mkdtemp(join(tmpdir(),"learning-trace-browser-"));
let server,browser,ws; const errors=[]; let checks=0;
function check(value,message){if(!value)throw Error(message);checks++;}
async function until(fn,name,limit=45000){
  const start=Date.now(); let last;
  while(Date.now()-start<limit){try{const v=await fn();if(v)return v;}catch(e){last=e;}await sleep(100);}
  throw Error("Timeout: "+name+(last?" · "+last.message:""));
}
try {
  server=spawn("python3",["-m","http.server",String(port),"--bind","127.0.0.1"],{stdio:"ignore"});
  await until(async()=>{const r=await fetch("http://127.0.0.1:"+port+"/");return r.ok;},"server");
  browser=spawn(chrome,["--headless","--disable-gpu","--no-first-run","--no-default-browser-check",
    "--remote-debugging-port=0","--user-data-dir="+profile,"--ignore-certificate-errors","about:blank"],{stdio:["ignore","ignore","pipe"]});
  let debug=0, startup="";
  browser.stderr.on("data",b=>{startup+=b;const m=startup.match(/DevTools listening on ws:\/\/127\.0\.0\.1:(\d+)/);if(m)debug=Number(m[1]);});
  browser.on("error",e=>errors.push(e.message));
  await until(()=>debug,"Chrome debugging endpoint");
  const targets=await (await fetch("http://127.0.0.1:"+debug+"/json/list")).json();
  ws=new WebSocket(targets.find(t=>t.type==="page").webSocketDebuggerUrl);
  await new Promise((resolve,reject)=>{ws.onopen=resolve;ws.onerror=reject;});
  let seq=0;const pending=new Map();
  ws.onmessage=({data})=>{
    const m=JSON.parse(data);
    if(m.id){const p=pending.get(m.id);if(p){pending.delete(m.id);m.error?p.reject(Error(m.error.message)):p.resolve(m.result);}}
    if(m.method==="Runtime.exceptionThrown")errors.push(m.params.exceptionDetails.text+" "+(m.params.exceptionDetails.exception?.description||""));
  };
  const send=(method,params={})=>new Promise((resolve,reject)=>{const id=++seq;pending.set(id,{resolve,reject});ws.send(JSON.stringify({id,method,params}));});
  await send("Runtime.enable");await send("Page.enable");
  async function ev(expression){
    const r=await send("Runtime.evaluate",{expression,returnByValue:true,awaitPromise:true});
    if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);
    return r.result.value;
  }
  const quoted=JSON.stringify;
  const query=s=>"document.querySelector("+quoted(s)+")";
  const exists=s=>ev("Boolean("+query(s)+")");
  const click=s=>ev(query(s)+".click()");
  async function route(path){
    await ev("location.hash="+quoted("/"+path));
    await until(()=>ev("document.querySelector('#main')?.dataset.route==="+quoted(path)),path);
  }
  async function fill(selector,value){
    await ev("(()=>{const el="+query(selector)+";el.value="+quoted(value)+";el.dispatchEvent(new Event('input',{bubbles:true}));})()");
  }
  await send("Page.navigate",{url:"http://127.0.0.1:"+port+"/#/home"});
  await until(()=>exists(".home-hero"),"home");
  check(await exists(".home-hero"),"Home");
  await click('a[href="#/learn"]');
  await until(()=>exists(".lesson-list"),"library");
  check(await ev("document.querySelectorAll('.lesson-list .module-row').length===4"),"Four modules");
  for(const m of modules){
    await route("learn/"+m.id);
    check(await ev("document.querySelectorAll('.lesson-list .module-row').length==="+m.topics.length),"Module "+m.id);
  }
  for(const l of allLessons){
    const path=lessonRoute(l.id);
    for(let i=0;i<l.steps.length;i++){
      await route(path+"/teach/"+i);
      check(await ev("Boolean(document.querySelector('.teaching-example')) && !document.querySelector('#implementation-predict, [data-bank-question]')"),"Teach "+l.id+" "+i);
    }
    await route(path+"/quiz");
    const q=forTopic(l.id)[0];
    if(q.type==="choice") await click('input[value="'+q.answer+'"]');
    else await fill("#bank-answer",q.answer);
    await click('[data-bank-question] button');
    await until(()=>ev("document.querySelector('[data-bank-feedback]')?.textContent.includes('Correct')"),"quiz "+l.id);
    check(true,"Quiz "+l.id);
  }
  for(const m of modules){
    const l=allLessons.find(l=>l.id===m.topics[0].id), q=forTopic(l.id).find(q=>q.type==="program");
    await route(lessonRoute(l.id)+"/implementation");
    await fill(".editor-input",q.reference);
    await click('[data-work="check"]');
    await until(()=>exists(".check-results"),"Python checks "+m.id,120000);
    check(!(await ev("document.querySelector('.check-results').textContent.includes('Failed')")),"Python program "+m.id);
  }
  for(const slug of ["loops","strings","lists"]){
    await route("notes/note-"+slug);
    check(await exists(".note-reader"),"Notes "+slug);
  }
  await send("Emulation.setDeviceMetricsOverride",{width:390,height:844,deviceScaleFactor:1,mobile:true});
  await route("learn/fundamentals");
  check(await ev("document.documentElement.scrollWidth<=window.innerWidth"),"Mobile module width");
  await route("learn/strings/str-index/teach");
  check(await ev("document.documentElement.scrollWidth<=window.innerWidth"),"Mobile teaching width");
  await send("Emulation.clearDeviceMetricsOverride");
  check(errors.length===0,"Browser exceptions: "+errors.join("; "));
  console.log(JSON.stringify({checks,errors,result:"passed"}));
} finally {
  ws?.close(); browser?.kill(); server?.kill();
  await sleep(400); await rm(profile,{recursive:true,force:true,maxRetries:4}).catch(()=>{});
}
