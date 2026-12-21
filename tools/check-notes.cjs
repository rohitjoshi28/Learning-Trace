const fs=require("node:fs"),path=require("node:path");
const root=path.resolve(__dirname,".."),pkg=process.env.PYODIDE_PACKAGE||path.join(root,".runtime/package");
const snapshot=JSON.parse(fs.readFileSync(path.join(root,"content/legacy-notes.json"),"utf8"));
(async()=>{
 const p=await require(pkg).loadPyodide({indexURL:pkg+"/"});
 await p.runPythonAsync(fs.readFileSync(path.join(root,"engine/trace.py"),"utf8"));
 const examples=[];
 for(const n of snapshot.NotesData.NOTES){
  examples.push({id:n.id,code:n.code,output:n.output});
  const guide=snapshot.NoteGuides[n.categorySlug];
  for(const e of [...(guide.basics||[]),...(guide.examples||[]),...(guide.topics||[]).flatMap(t=>t.sections.flatMap(s=>s.examples.map((e,i)=>({...e,title:t.id+" "+s.title+" "+i}))))])
   examples.push({id:n.id+"/"+e.title,code:e.code,input:e.input,output:e.output});
 }
 const failures=[];
 for(const example of examples){
  p.globals.set("_request",JSON.stringify({code:example.code,input:example.input||""}));
  const result=JSON.parse(p.runPython("run_request(_request)"));
  const actual=result.final.output.replace(/\n$/,"");
  if(result.status!=="completed"||actual!==example.output)failures.push({id:example.id,actual,expected:example.output,error:result.error});
 }
 const report={version:p.version,examples:examples.length,passed:examples.length-failures.length,failures};
 console.log(JSON.stringify(report,null,2));
 if(process.argv[2]==="--write"){
  fs.mkdirSync(path.join(root,".runtime"),{recursive:true});
  fs.writeFileSync(path.join(root,".runtime/notes-output-check.json"),JSON.stringify(report,null,2)+"\n");
 }
 if(failures.length)process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1;});

