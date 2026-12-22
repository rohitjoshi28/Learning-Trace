import {lessonById,lessonPath,moduleForLesson} from "../content/curriculum.js";
import {moduleById} from "../content/topics.js";
import {byId,forTopic,matches} from "../content/question-bank.js";
import {recordAnswer,recordSection} from "./progress.js";
import * as view from "./learning-views.js";
import {mountWorkspace} from "./workspace.js";
import {stages} from "../content/learning.js";

const practiceFilterState=new Map();

export function resolveLearning(parts) {
  if(parts[0]==="practice") {
    if(!parts[1]) return {kind:"library"};
    if(parts[1]==="module") {
      const module=moduleById(parts[2]);
      if(!module) return null;
      if(parts.length===3) return {kind:"practiceModule",module:module.id,topic:null};
      const topic=lessonById(parts[3]);
      return parts.length===4 && topic && moduleForLesson(topic.id)?.id===module.id
        ? {kind:"practiceModule",module:module.id,topic:topic.id}:null;
      }
    const q=byId(parts[1]);
    return q && parts.length===2?{kind:"question",q,context:"practice",index:0,total:1}:null;
  }
  if(parts[0]!=="learn") return null;
  if(parts.length===1) return {kind:"index"};
  const module=moduleById(parts[1]);
  if(!module) return null;
  if(parts.length===2) return {kind:"module",module:module.id};
  if(stages.some(s=>s.id===parts[2])) return {redirect:"learn/"+module.id+"/"+module.topics[0].id+"/"+parts[2]};
  const lesson=lessonById(parts[2]), stage=parts[3];
  if(!lesson || moduleForLesson(lesson.id)?.id!==module.id || !stages.some(s=>s.id===stage) || parts.length>5) return null;
  const raw=parts[4]||"0";
  if(!/^\d+$/.test(raw)) return null;
  const index=Number(raw), all=forTopic(lesson.id);
  if(stage==="teach" && index>=lesson.steps.length) return null;
  if(stage==="quiz" && index>=all.length) return null;
  if(stage==="revision" && index>all.length+1) return null;
  if(stage==="implementation" && parts[4]) return null;
  return {kind:"lesson",lesson,stage,index};
}
export function mountLearning(main,route,{store,client,render}) {
  const cleanups=[];
  const mount=(options)=>cleanups.push(mountWorkspace(main.querySelector("#workspace"),{...options,client,store}));
  const question=(q,context,index,total)=>{
    main.insertAdjacentHTML("beforeend",view.questionView(q,context,index,total,store));
    if(q.type==="program") mount({key:context+"-"+q.id,code:q.starter,cases:q.cases,rules:q.evaluation,recordAttempt:false,checkLabel:"Submit program",title:"Program workspace",
      onAttempt:result=>{
        recordAnswer(store,q,result,context);
        if(main.isConnected) queueMicrotask(render);
      }});
  };
  if(route.kind==="index") main.innerHTML=view.library(store);
  if(route.kind==="module") main.innerHTML=view.moduleView(route.module,store);
  if(route.kind==="library") main.innerHTML=view.practiceLibrary(store);
  if(route.kind==="practiceModule") main.innerHTML=view.practiceModule(route.module,route.topic,store);
  if(route.kind==="library" || route.kind==="practiceModule") {
    const filters=main.querySelector(".practice-filters");
    if(filters) {
      const moduleId=filters.dataset.practiceScope, topicId=filters.dataset.practiceTopic||null;
      const stateKey=moduleId+":"+(topicId||"");
      const saved=practiceFilterState.get(stateKey);
      if(saved) {
        for(const [id,val] of Object.entries(saved)) {
          const el=main.querySelector("#practice-"+id);
          if(el) el.value=val;
        }
      }
      const resultsEl=main.querySelector("#practice-results");
      const suggestionsEl=main.querySelector("#practice-suggestions");
      const value=id=>main.querySelector("#practice-"+id)?.value||"";
      const update=()=>{
        const search=value("search");
        const current={search,difficulty:value("difficulty"),type:value("type"),status:value("status")};
        practiceFilterState.set(stateKey,current);
        if(suggestionsEl) {
          suggestionsEl.innerHTML=view.practiceSuggestions(store,moduleId,topicId,search);
          suggestionsEl.hidden=!suggestionsEl.innerHTML || !search.trim();
        }
        if(resultsEl) {
          resultsEl.innerHTML=view.practiceResults(store,{moduleId,topic:topicId,...current});
        }
      };
      filters.addEventListener("input",update);
      // The search box already updates on "input". Its "change" fires on blur and would replace a suggestion mid-click.
      filters.addEventListener("change",e=>{ if(e.target.id!=="practice-search") update(); });
      filters.addEventListener("focusin",e=>{ if(e.target.id==="practice-search") update(); });
      filters.querySelector("[data-practice-reset]")?.addEventListener("click",()=>{
        filters.querySelectorAll("input,select").forEach(x=>x.value="");
        practiceFilterState.delete(stateKey);
        update();
      });
      update();
    }
  }
  if(route.kind==="question") { main.innerHTML=""; question(route.q,route.context,0,1); }
  if(route.kind==="lesson") {
    const {lesson:l,stage,index}=route;
    main.innerHTML=view.header(l.id,stage,store);
    if(stage==="teach") {
      main.insertAdjacentHTML("beforeend",view.teaching(l.id,index,store));
      mount({key:"teach-"+l.id+"-"+index,code:l.steps[index].code,input:l.steps[index].input||"",title:"Trace the example",readOnly:true});
    }
    if(stage==="implementation") {
      const q=forTopic(l.id).find(q=>q.type==="program");
      main.insertAdjacentHTML("beforeend",view.implementation(l.id));
      mount({key:"implementation-"+q.id,code:q.starter,cases:q.cases,rules:q.evaluation,title:l.task.title,recordAttempt:false,
        checkLabel:"Check behaviour",onAttempt:correct=>{
          recordAnswer(store,q,correct,"implementation");
          if(correct) recordSection(store,l.id,"implementation");
          const nav=main.querySelector(".stage-nav");
          if(nav) { const t=document.createElement("template"); t.innerHTML=view.header(l.id,"implementation",store); nav.replaceWith(t.content.querySelector(".stage-nav")); }
        }});
    }
    if(stage==="quiz") {
      const qs=forTopic(l.id);
      question(qs[index],"quiz",index,qs.length);
    }
    if(stage==="revision") {
      const qs=forTopic(l.id);
      if(index===0) main.insertAdjacentHTML("beforeend",view.revisionIntro(l.id,store)+
        '<a class="btn primary" href="'+lessonPath(l.id)+'/revision/1">Start final assessment →</a>'+
        '<a class="btn secondary" href="'+lessonPath(l.id)+'/revision/'+(qs.length+1)+'">View summary</a>');
      else if(index>qs.length) main.insertAdjacentHTML("beforeend",view.assessmentSummary(l.id,store));
      else {
        // Revision uses one-based URLs to keep the overview at index zero.
        question(qs[index-1],"revision",index-1,qs.length);
      }
    }
  }
  main.querySelector("[data-step-done]")?.addEventListener("click",()=>store.teachStep(route.lesson.id,route.index));
  const submit=async e=>{
    const f=e.target;
    if(f.id==="implementation-predict" && route.kind==="lesson" && route.stage==="implementation") {
      e.preventDefault();
      const l=route.lesson, i=Number(main.querySelector("#implementation-example").value), step=l.steps[i];
      const answer=f.querySelector("input").value.trim().split(/\s+/).join(" ");
      const expected=step.answer;
      const correct=/^[+-]?\d+$/.test(expected)?(/^[+-]?\d+$/.test(answer)&&Number(answer)===Number(expected)):answer===expected;
      const status=f.querySelector("[data-predict-feedback]");
      status.textContent="Running Python…";
      try {
        const result=await client.run(step.code,step.input||"");
        if(result.status!=="completed") throw Error(result.error?.message||"Example did not finish.");
        store.state.implementationPredictions=store.state.implementationPredictions||[];
        store.state.implementationPredictions.push({topic:l.id,step:i,correct}); store.save();
        status.textContent=(correct?"Correct. ":"Incorrect. ")+step.explanation+" Python output: "+(result.final.output.trim()||"(none)");
        status.className=correct?"good":"form-error";
      } catch(error) {status.textContent=error.message;}
    }
    if(f.dataset.bankQuestion) {
      e.preventDefault();
      const q=byId(f.dataset.bankQuestion), answer=new FormData(f).get("answer");
      if(!q || answer===null || !String(answer).trim()) return;
      recordAnswer(store,q,matches(q,answer),f.dataset.context,String(answer));
      render();
    }
  };
  const click=e=>{
    const b=e.target.closest("[data-action]"); if(!b) return;
    if(b.dataset.action==="complete-teach") {
      const l=lessonById(b.dataset.topic);
      if(l) {
        store.teachStep(l.id,l.steps.length-1);
        const missing=l.steps.findIndex((_,i)=>!store.state.teachSteps[l.id].includes(i));
        if(missing<0) { recordSection(store,l.id,"teach"); render(); }
        else location.hash="/"+lessonPath(l.id).replace("#/","")+"/teach/"+missing;
      }
    }
    if(b.dataset.action==="retry-question") {
      main.querySelector("[data-question-body]").hidden=false;
      b.hidden=true; main.querySelector("[data-bank-feedback]").textContent="";
    }
  };
  const change=e=>{
    if(e.target.id==="implementation-example" && route.kind==="lesson" && route.stage==="implementation") {
      const step=route.lesson.steps[Number(e.target.value)];
      main.querySelector("#implementation-prediction").innerHTML=view.predictionExample(step);
    }
  };
  main.addEventListener("change",change);
  main.addEventListener("submit",submit); main.addEventListener("click",click);
  return ()=>{main.removeEventListener("change",change);main.removeEventListener("submit",submit);main.removeEventListener("click",click);cleanups.forEach(fn=>fn());};
}

