import {lessons} from "../content/loops.js";
const frame=document.querySelector("#app"), out=document.querySelector("#results"), results=[];
const q=s=>frame.contentDocument?.querySelector(s), win=()=>frame.contentWindow;
const wait=ms=>new Promise(r=>setTimeout(r,ms));
function check(pass,name){results.push({name,passed:Boolean(pass)});if(!pass)throw Error(name);}
async function until(fn,name){const start=Date.now();while(Date.now()-start<100000){try{if(fn())return;}catch{}await wait(40);}throw Error("Timeout "+name);}
async function route(path){win().location.hash="/"+path;await until(()=>q("#main")?.dataset.route===path,path);}
try {
  frame.src="../index.html?local#/home";
  await until(()=>q(".home-hero"),"home");
  for(const l of lessons) {
    for(let i=0;i<l.steps.length;i++) {
      await route("learn/loops/"+l.id+"/teach/"+i);
      check(!q("#teach-predict, #teach-answer, #implementation-predict, [data-bank-question], [data-predict-feedback], form"),
        l.id+" step "+i+" has no assessment");
      check(q(".editor-input")?.readOnly && !!q(".teaching-reference") && !!q(".insight"),
        l.id+" step "+i+" has read-only example and explanations");
    }
    q('[data-work="run"]').click();
    await until(()=>q("[data-work-status]")?.textContent==="Run complete","trace "+l.id);
    check(!!q("[data-trace] .visits") || !!q("[data-trace] .trace-block"),l.id+" real trace");
    q('[data-action="complete-teach"]').click();
    await until(()=>q('[data-action="complete-teach"]')?.textContent==="Teach completed","finish "+l.id);
    check(true,l.id+" completes without assessment");
    await route("learn/loops/"+l.id+"/implementation");
    for(let i=0;i<l.steps.length;i++){
      const select=q("#implementation-example");select.value=String(i);select.dispatchEvent(new (win().Event)("change",{bubbles:true}));
      const input=q("#implementation-answer");input.value=l.steps[i].answer;
      q("#implementation-predict").requestSubmit();
      await until(()=>q("[data-predict-feedback]")?.textContent.includes("Correct."),"prediction "+l.id);
      check(true,l.id+" relocated prediction "+i);
    }
  }
} catch(e){results.push({name:e.message,passed:false});}
finally {
  const summary={passed:results.filter(r=>r.passed).length,failed:results.filter(r=>!r.passed).length,results};
  out.textContent=JSON.stringify(summary,null,2);
  try{await fetch("/__teach_results",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(summary)});}catch{}
}

