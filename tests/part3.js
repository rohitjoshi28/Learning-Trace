import {lessons} from "../content/loops.js";
import {forTopic} from "../content/question-bank.js";
const frame=document.querySelector("#app"), out=document.querySelector("#results"), results=[], errors=[];
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const check=(pass,name)=>{results.push({name,passed:Boolean(pass)});out.textContent=results.length+" checks";if(!pass) throw Error(name);};
const doc=()=>frame.contentDocument, win=()=>frame.contentWindow, q=s=>doc()?.querySelector(s);
async function until(fn,name,ms=100000) {
  const start=Date.now();
  while(Date.now()-start<ms){try{if(fn())return;}catch{}await wait(30);}
  throw Error("Timeout: "+name);
}
async function route(path) {
  win().location.hash="/"+path;
  await until(()=>q("#main")?.dataset.route===path,path);
}
function click(s){const el=q(s);if(!el)throw Error("Missing "+s);el.click();}
function fill(s,value){const el=q(s);if(!el)throw Error("Missing "+s);el.value=value;el.dispatchEvent(new (win().Event)("input",{bubbles:true}));}
function submitAnswer(question,answer) {
  const f=q("[data-bank-question]");
  if(!f) throw Error("No question form");
  if(question.type==="choice") f.querySelector('input[value="'+answer+'"]').checked=true;
  else fill("#bank-answer",answer);
  f.requestSubmit();
}
async function program(code) {
  fill(".editor-input",code);
  click('[data-work="check"]');
  await until(()=>q(".check-results"),"program checks");
  return !q(".check-results").textContent.includes("Failed");
}
try {
  frame.src="../index.html?local#/home";
  await until(()=>q(".home-hero"),"home");
  win().addEventListener("error",e=>errors.push(e.message||"resource error"));
  win().addEventListener("unhandledrejection",e=>errors.push(String(e.reason)));
  check(q(".home-hero").textContent.includes("Start Learning"),"Fresh home");
  await route("learn");
  check(q(".lesson-list").querySelectorAll("a").length===4,"Four modules in library");
  await route("learn/loops");
  check(q(".lesson-list").querySelectorAll("a").length===7,"Seven preserved Loops topics");
  for(const l of lessons) {
    for(let i=0;i<l.steps.length;i++) {
      await route("learn/loops/"+l.id+"/teach/"+i);
      check(!q("#teach-predict, #teach-answer, [data-predict-feedback], [data-bank-question]"),
        l.id+" teaching step has no assessment "+(i+1));
    }
    click('[data-action="complete-teach"]');
    await route("learn/loops/"+l.id+"/implementation");
    const programQ=forTopic(l.id).find(q=>q.type==="program");
    check(await program(programQ.reference),l.id+" implementation");
    const qs=forTopic(l.id);
    for(let i=0;i<qs.length;i++) {
      await route("learn/loops/"+l.id+"/quiz/"+i);
      if(qs[i].type==="program") {
        fill(".editor-input",qs[i].reference); click('[data-work="check"]');
        await until(()=>q("[data-bank-feedback]")?.textContent.includes("Correct"),"quiz program feedback");
        check(true,l.id+" quiz program "+(i+1));
        continue;
      }
      if(i===0) {
        submitAnswer(qs[i],qs[i].type==="choice"?"a":"99999");
        await until(()=>q("[data-bank-feedback]")?.textContent.includes("Incorrect"),"incorrect");
        click('[data-action="retry-question"]');
      }
      submitAnswer(qs[i],qs[i].answer);
      await until(()=>q("[data-bank-feedback]")?.textContent.includes("Correct"),"correct");
      check(true,l.id+" quiz "+(i+1));
    }
    const all=forTopic(l.id);
    for(let i=0;i<all.length;i++) {
      await route("learn/loops/"+l.id+"/revision/"+(i+1));
      if(all[i].type==="program") {
        fill(".editor-input",all[i].reference); click('[data-work="check"]');
        await until(()=>q("[data-bank-feedback]")?.textContent.includes("Correct"),"program feedback");
        check(true,l.id+" final program");
      } else {
        submitAnswer(all[i],all[i].answer);
        await until(()=>q("[data-bank-feedback]")?.textContent.includes("Correct"),"revision answer");
      }
    }
    await route("learn/loops/"+l.id+"/revision/6");
    check(q("#main").textContent.includes("5 of 5 questions attempted"),l.id+" evaluation");
  }
  await route("learn/loops");
  check(q(".lesson-list").textContent.includes("Completed"),"Completed Loops topics");
  await route("home");
  const loaded=new Promise(resolve=>frame.addEventListener("load",resolve,{once:true}));
  win().location.reload(); await loaded;
  await until(()=>q(".home-hero"),"refresh");
  await route("learn/loops");
  check(q(".lesson-list").textContent.includes("Completed"),"Progress survives refresh");
  await route("practice");
  check(doc().querySelectorAll(".practice-module-card").length===4,"Practice has four module cards");
  check(!q("#practice-results") && !q(".practice-question-row"),"Practice home does not display question list");
  fill("#practice-search","range-bounds");
  check(q("#practice-suggestions").textContent.includes("PY-LOOP"),"Global Practice search suggestions");
  await route("practice/module/loops");
  check(doc().querySelectorAll(".practice-topic-card").length===7,"Loops Practice has seven topic cards");
  check(!q("#practice-results") && !q(".practice-question-row"),"Module page does not display question list");
  await route("practice/module/loops/nested");
  fill("#practice-search","nested");
  check(q("#practice-results").textContent.includes("questions"),"Topic-scoped Practice search");
  await route("practice/PY-LOOP-001");
  check(!!q("[data-bank-question]"),"Practice opens shared question");
  await route("notes/note-loops");check(!!q(".note-reader"),"Existing notes preserved");
  for(const width of [820,390]) {
    frame.style.width=width+"px";await route("learn/loops/nested/teach");await wait(150);
    check(doc().documentElement.scrollWidth<=win().innerWidth,"Layout fits "+width);
    await route("practice");
    check(doc().documentElement.scrollWidth<=win().innerWidth,"Practice fits "+width);
  }
  check(errors.length===0,"No uncaught browser errors");
} catch(e){results.push({name:e.message,passed:false});}
finally {
  const summary={passed:results.filter(r=>r.passed).length,failed:results.filter(r=>!r.passed).length,results};
  out.textContent=JSON.stringify(summary,null,2);
  try{await fetch("/__part3_results",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(summary)});}catch{}
}

