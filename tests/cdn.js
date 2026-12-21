const frame=document.querySelector("#app"), status=document.querySelector("#status");
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function until(fn,limit){
  const start=Date.now();
  while(Date.now()-start<limit){try{if(fn())return;}catch{}await wait(100);}
  throw Error("Runtime check timed out");
}
let result;
try {
  frame.src="../index.html#/playground";
  const q=s=>frame.contentDocument.querySelector(s);
  await until(()=>q('[data-work="run"]'),15000);
  q('[data-work="run"]').click();
  status.textContent="Loading Pyodide from the default source…";
  await until(()=>q("[data-work-status]")?.textContent==="Run complete" ||
    (q('[data-work="run"]') && !q('[data-work="run"]').disabled),100000);
  result={passed:q("[data-work-status]").textContent==="Run complete",status:q("[data-work-status]").textContent};
} catch(e){result={passed:false,status:e.message};}
status.textContent=JSON.stringify(result,null,2);
try{await fetch("/__cdn_results",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(result)});}catch{}
