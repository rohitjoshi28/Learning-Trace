// Writes ICON_MAPPING_REPORT.md from the live curriculum and content/icon-map.js.
import {writeFileSync} from "node:fs";
import {modules} from "../content/topics.js";
import {allLessons} from "../content/curriculum.js";
import {moduleIcons,topicIcons,subtopicIcons,subtopicKey} from "../content/icon-map.js";
let out="# Icon mapping report\n\nGenerated from the live curriculum. Module icon = Python mark; topics and subtopics use Lucide.\nSubtopics are lesson teaching steps, keyed `topicId:stepIndex`.\n\n",t=0,s=0,missing=[];
for (const m of modules){ out+="## "+m.title+" — `"+moduleIcons[m.id]+"`\n\n| Topic / subtopic | ID | Icon |\n|---|---|---|\n";
  for (const tp of m.topics){ const l=allLessons.find(x=>x.id===tp.id); t++;
    out+="| **"+l.title+"** | `"+tp.id+"` | `"+topicIcons[tp.id]+"` |\n";
    l.steps.forEach((st,i)=>{ s++; const k=subtopicKey(tp.id,i), n=subtopicIcons[k]; if(!n) missing.push(k);
      out+="| &nbsp;&nbsp;↳ "+st.title.trim()+" | `"+k+"` | `"+n+"` |\n"; }); }
  out+="\n"; }
const shared={}; for(const [k,n] of Object.entries(subtopicIcons)) (shared[n]??=[]).push(k);
out+="## Coverage\n\n- Modules: "+modules.length+" of "+modules.length+"\n- Topics: "+t+" of "+t+"\n- Subtopics: "+(s-missing.length)+" of "+s+"\n- Unmapped subtopics: "+(missing.join(", ")||"none")+"\n\n## Deliberately shared subtopic icons (same concept)\n\n"+
 Object.entries(shared).filter(([,v])=>v.length>1).map(([n,v])=>"- `"+n+"`: "+v.map(x=>"`"+x+"`").join(", ")).join("\n")+"\n";
writeFileSync(new URL("../ICON_MAPPING_REPORT.md",import.meta.url),out); console.log({t,s,missing});
