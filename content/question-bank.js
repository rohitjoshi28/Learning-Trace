import {lessons} from "./loops.js";
import {coreQuestions} from "./core-questions.js";
import {repairs} from "./repairs.js";

// IDs are permanent. Records are shared by quizzes, revision and practice.
const specs = [
  ["range",[
    ["PY-LOOP-001","Easy","output","Enter the printed values in order, separated by spaces.","for n in range(1, 6, 2):\n    print(n)","1 3 5","The values start at 1 and increase by 2 while below 6.","range-bounds",["off-by-one"]],
    ["PY-LOOP-002","Medium","value","How many times does the body run?","for n in range(5, 1):\n    print(n)","0","The default step is positive, so this range is empty.","iteration-count",["range-bounds"]],
    ["PY-LOOP-003","Medium","choice","Which range contains 5, 3 and 1 in that order?","", "b","A step of -2 moves down from 5 and the stop 0 is excluded.","range-bounds",["off-by-one"],["range(5, 0, 2)","range(5, 0, -2)","range(5, 1, -2)"]],
  ]],
  ["variable",[
    ["PY-LOOP-005","Easy","value","What is the final value of x?","x = 9\nfor x in [4, 8]:\n    pass","8","The final item assigned to x is 8.","loop-variable",["iteration-count"]],
    ["PY-LOOP-006","Medium","output","Enter the printed values in order, separated by spaces.","for x in [2, 4, 6]:\n    x += 1\n    print(x)","3 5 7","Each pass assigns a fresh item before adding one.","loop-variable",[]],
    ["PY-LOOP-007","Medium","value","What is printed?","x = 7\nfor x in range(0):\n    pass\nprint(x)","7","An empty range makes no assignment to x.","loop-variable",["iteration-count"]],
  ]],
  ["accumulator",[
    ["PY-LOOP-009","Easy","value","What is printed?","total = 0\nfor n in [2, 3, 4]:\n    total += n\nprint(total)","9","The running total becomes 2, 5 and 9.","accumulator-update",["accumulator-init"]],
    ["PY-LOOP-010","Medium","value","What is printed?","count = 0\nfor n in [0, 2, -1, 3]:\n    if n > 0:\n        count += 1\nprint(count)","2","Only the two positive values increment count.","accumulator-update",["indentation-scope"]],
    ["PY-LOOP-011","Hard","value","What is printed?","total = 0\nfor n in [1, 2, 3]:\n    total += n\n    if total > 3:\n        break\nprint(total)","6","The total reaches 6 before the condition triggers break.","accumulator-update",["break-continue"]],
  ]],
  ["while",[
    ["PY-LOOP-013","Easy","value","How many times does the body run?","n = 0\nwhile n < 3:\n    n += 1","3","The condition is true for 0, 1 and 2.","while-condition",["iteration-count"]],
    ["PY-LOOP-014","Medium","value","What is printed?","n = 10\nwhile n > 3:\n    n -= 3\nprint(n)","1","The values after subtraction are 7, 4 and 1.","loop-termination",["while-condition"]],
    ["PY-LOOP-015","Hard","choice","Which update should replace break so the loop stops after eight passes?","n = 8\nwhile n > 0:\n    break  # replace this line with an update","b","Subtracting one moves n toward the stopping boundary.","loop-termination",["while-condition"],["n += 1","n -= 1","n = 8"]],
  ]],
  ["control",[
    ["PY-LOOP-017","Easy","output","Enter the printed values in order, separated by spaces.","for n in range(4):\n    if n == 2:\n        break\n    print(n)","0 1","break exits before the value 2 is printed.","break-continue",[]],
    ["PY-LOOP-018","Medium","output","Enter the printed values in order, separated by spaces.","for n in range(5):\n    if n % 2 == 0:\n        continue\n    print(n)","1 3","Even values skip the print statement.","break-continue",["indentation-scope"]],
    ["PY-LOOP-019","Hard","value","What is printed?","count = 0\nfor a in range(3):\n    for b in range(3):\n        if b == 1:\n            break\n        count += 1\nprint(count)","3","Each outer pass enters the inner body once before breaking.","break-continue",["nested-order"]],
  ]],
  ["nested",[
    ["PY-LOOP-021","Easy","value","How many lines are printed?","for a in range(3):\n    for b in range(2):\n        print(a, b)","6","Three outer passes each produce two inner passes.","nested-order",["iteration-count"]],
    ["PY-LOOP-022","Medium","value","How many lines are printed?","for a in range(1, 5):\n    for b in range(a):\n        print(b)","10","The inner loops run 1 + 2 + 3 + 4 times.","nested-order",["range-bounds"]],
    ["PY-LOOP-023","Hard","value","What is printed?","total = 0\nfor a in range(3):\n    for b in range(2):\n        total += a\nprint(total)","6","Each outer value contributes twice, giving 0 + 0 + 1 + 1 + 2 + 2.","nested-order",["accumulator-update"]],
  ]],
  ["bugs",[
    ["PY-LOOP-025","Easy","value","What does the program print?","total = 0\nfor n in [2, 3, 4]:\n    total = 0\n    total += n\nprint(total)","4","The reset inside the loop discards earlier contributions.","accumulator-init",["indentation-scope"]],
    ["PY-LOOP-026","Medium","value","What is printed?","n = 7\ncount = 0\nwhile n > 0:\n    n -= 2\n    count += 1\nprint(count)","4","The updates produce 5, 3, 1 and -1.","off-by-one",["loop-termination"]],
    ["PY-LOOP-027","Hard","choice","Which change counts every positive value?","count = 0\nfor n in [1, -1, 3]:\n    if n > 0:\n        pass","c","Increment inside the condition, once for each positive value.","indentation-scope",["accumulator-update"],["Set count = 0 inside the if","Add count += 1 after the loop","Replace pass with count += 1"]],
  ]]
];
const loopQuestions = specs.flatMap(([topic, rows]) => {
  const lesson=lessons.find(l=>l.id===topic);
  const entries=rows.map(([id,difficulty,type,prompt,code,answer,explanation,primary,secondary,options])=>({
    id,module:"python-loops",topic,subtopic:topic,difficulty,type,prompt,code,answer,explanation,
    primary,secondary,tags:[primary,...secondary],options:options?.map((text,i)=>({id:String.fromCharCode(97+i),text})),
    starter:"",visibleCases:[],cases:[],requiredConcepts:[primary],hints:["Trace the values and condition checks one pass at a time."],
    reference:answer,evaluation:{kind:type},verification:"provisionally-rated"
  }));
  const id={"range":"PY-LOOP-004","variable":"PY-LOOP-008","accumulator":"PY-LOOP-012","while":"PY-LOOP-016","control":"PY-LOOP-020","nested":"PY-LOOP-024","bugs":"PY-LOOP-028"}[topic];
  const t=lesson.task;
  entries.push({id,module:"python-loops",topic,subtopic:topic,difficulty:topic==="range"||topic==="variable"?"Easy":topic==="nested"?"Hard":"Medium",
    type:"program",prompt:t.problem,code:"",starter:t.starter,visibleCases:t.cases.slice(0,1),cases:t.cases,
    requiredConcepts:lesson.tags,primary:lesson.tags[0],secondary:lesson.tags.slice(1),tags:lesson.tags,
    hints:[t.hint],explanation:"The program must produce the required output for every supplied input, including edge cases.",
    reference:t.reference,evaluation:{kind:"output-cases",requiredConstruct:topic==="while"?"while":topic==="nested"?"nested-for":null},verification:"provisionally-rated"});
  const repair=repairs.find(r=>r[1]===topic);
  const [rid,,level,style,prompt,starter,reference,cases,primary,explanation,hint]=repair;
  const testCases=cases.map(([input,expected])=>({input,expected}));
  entries.push({id:rid,module:"python-loops",topic,subtopic:topic,difficulty:level,type:"program",
    exerciseStyle:style,prompt,code:"",starter,reference,cases:testCases,visibleCases:testCases.slice(0,1),
    primary,secondary:[],tags:[primary],requiredConcepts:[primary],hints:[hint],explanation,
    evaluation:{kind:"output-cases"},verification:"provisionally-rated"});
  return entries;
});
export const questionBank = [...loopQuestions,...coreQuestions];
export const byId = id => questionBank.find(q=>q.id===id);
export const forTopic = id => questionBank.filter(q=>q.topic===id);
export function matches(q, answer) {
  const text=String(answer).trim();
  if (!text) return false;
  if (q.type==="value") return /^[+-]?\d+$/.test(text) && Number(text)===Number(q.answer);
  if (q.type==="output") return text.split(/\s+/).join(" ")===q.answer;
  if (q.type==="choice") return text===q.answer;
  return false;
}

