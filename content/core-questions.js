import {coreLessons} from "./core-curriculum.js";
import {sequenceLessons} from "./sequence-curriculum.js";
import {topicById} from "./topics.js";

// Fixed numeric blocks keep IDs stable when other topics are added.
const specs=[
 ["fund-print","FUND",10,[
  ["output","What does this print?","print(\"Total:\", 3 + 4)","Total: 7","The comma inserts a space and the addition is evaluated first."],
  ["choice","Which expression prints the literal word hello?","","a","Quotes mark literal text.",["print(\"hello\")","print(hello)","hello = print"]]]],
 ["fund-comments","FUND",20,[
  ["output","What does this print?","value = 5  # change later\nprint(value)","5","The comment is ignored during execution."],
  ["choice","Which line displays a hash character?","","b","A hash inside quotes is part of the string.",["# print(\"#\")","print(\"#\")","print(1) # hash"]]]],
 ["fund-variables","FUND",30,[
  ["output","What does this print?","x = 4\ny = x\nx = x + 3\nprint(x, y)","7 4","Reassigning x does not change the integer bound to y."],
  ["choice","Which is a valid variable name?","","c","Names may contain underscores but cannot begin with a digit.",["2score","total-cost","total_cost"]]]],
 ["fund-types","FUND",40,[
  ["output","What does this print?","print(int(\"8\") + 2)\nprint(\"8\" + \"2\")","10 82","Conversion permits addition; string addition joins text."],
  ["choice","Which value has type bool?","","b","False is a Boolean literal.",["\"False\"","False","0.0"]]]],
 ["fund-input","FUND",50,[
  ["output","What does this print?","text = \"6\"\nprint(int(text) * 2)","12","int() converts the text before multiplication."],
  ["choice","What type does input() return?","","a","input() returns text even when the user types digits.",["str","int","float"]]]],
 ["fund-operators","FUND",60,[
  ["output","What does this print?","print(9 // 2, 9 % 2, 2 ** 3)","4 1 8","Floor division gives 4, the remainder is 1 and the power is 8."],
  ["choice","Which expression checks that n is at least 2 and below 8?","","c","Both comparisons must be true.",["n = 2","n > 2 or n < 8","n >= 2 and n < 8"]]]],
 ["fund-conditionals","FUND",70,[
  ["output","What does this print?","n = 0\nif n > 0:\n    print(\"up\")\nelif n == 0:\n    print(\"level\")\nelse:\n    print(\"down\")","level","The elif condition is the first true condition."],
  ["choice","When does an else block in an if/elif chain run?","","a","Else handles the case where every earlier condition is false.",["When all earlier conditions are false","Whenever the first condition is true","Before the if condition"]]]],
 ["str-basics","STR",10,[
  ["output","What does this print?","word = \"hi\"\nprint(word * 3, len(word))","hihihi 2","Repetition creates three copies; the original has length two."],
  ["choice","Which statement creates a string?","","b","Quotes create a string literal.",["text[0]","text = \"hello\"","text[-1]"]]]],
 ["str-index","STR",20,[
  ["output","What does this print?","text = \"planet\"\nprint(text[-2], text[1:4])","e lan","Index -2 selects e; the slice includes positions 1 through 3."],
  ["choice","What happens when an index is outside a string?","","a","Single-character indexing requires an existing position.",["IndexError","An empty string is always returned","The string grows"]]]],
 ["str-methods","STR",30,[
  ["output","What does this print?","text = \"  Blue  \"\nprint(text.strip().lower())\nprint(len(text))","blue 8","The methods return new strings; the original has eight characters."],
  ["choice","Which statement keeps the lowercase version?","","c","Assign the returned string to keep it.",["text[0] = \"a\"","text.lower() = text","text = text.lower()"]]]],
 ["str-iteration","STR",40,[
  ["output","What does this print?","count = 0\nfor ch in \"aba\":\n    if ch == \"a\":\n        count += 1\nprint(count)","2","Two characters match a."],
  ["choice","How many passes does a loop over an empty string make?","","b","There are no characters to visit.",["One","Zero","An infinite number"]]]],
 ["list-basics","LIST",10,[
  ["output","What does this print?","items = [4, 8, 12]\nprint(items[-1], len(items))","12 3","The final element is 12 and the list has three elements."],
  ["choice","Which expression creates an empty list?","","c","Square brackets with no items create an empty list.",["()","{}","[]"]]]],
 ["list-mutation","LIST",20,[
  ["output","What does this print?","a = [2, 4]\nb = a\nb[1] = 9\nprint(a)","[2, 9]","Both names refer to the same list."],
  ["choice","Which operation changes an existing element?","","b","Indexed assignment replaces an existing item.",["items[0] + 1","items[0] = 1","len(items)"]]]],
 ["list-methods","LIST",30,[
  ["output","What does this print?","items = [1]\nitems.append([2, 3])\nprint(len(items))","2","append adds the nested list as one element."],
  ["choice","Which method adds each item from another list?","","a","extend adds the elements of its argument.",["extend()","append()","remove()"]]]],
 ["list-iteration","LIST",40,[
  ["output","What does this print?","total = 0\nfor n in [2, 5, 4]:\n    if n % 2 == 0:\n        total += n\nprint(total)","6","Only 2 and 4 contribute to the total."],
  ["choice","How can you safely keep only selected items?","","c","Build a new list to avoid skipping items during mutation.",["Remove items while visiting the same list","Assign to an index beyond the end","Append matching items to a new list"]]]]
];
export const coreQuestions=specs.flatMap(([topic,prefix,block,rows])=>{
  const l=[...coreLessons,...sequenceLessons].find(x=>x.id===topic);
  const module="python-"+topicById(topic).module;
  const id=n=>"PY-"+prefix+"-"+String(block+n).padStart(3,"0");
  const base={module,topic,subtopic:topic,primary:l.tags[0],secondary:l.tags.slice(1),tags:l.tags,
    requiredConcepts:l.tags,verification:"provisionally-rated"};
  const questions=rows.map(([type,prompt,code,answer,explanation,options],i)=>({
    ...base,id:id(i+1),difficulty:i?"Medium":"Easy",type,prompt,code,answer,explanation,
    options:options?.map((text,j)=>({id:String.fromCharCode(97+j),text})),
    starter:"",cases:[],visibleCases:[],hints:[explanation],reference:answer,evaluation:{kind:type}
  }));
  const t=l.task;
  questions.push({...base,id:id(3),difficulty:"Medium",type:"program",prompt:t.problem,code:"",
    starter:t.starter,reference:t.reference,cases:t.cases,visibleCases:t.cases.slice(0,1),
    hints:[t.hint],explanation:"The program must produce the required output for each supplied case.",
    evaluation:{kind:"output-cases"}});
  return questions;
});

// Additional tracing problems vary the reasoning and difficulty by topic.
const additional=[
 ["fund-operators","PY-FUND-081","Hard","value","What integer is printed?",
  "n = 11\nn = n // 2\nprint(n)","5","Floor division rounds down before the value is assigned."],
 ["fund-conditionals","PY-FUND-082","Hard","output","What is printed?",
  'n = 6\nif n > 3:\n    if n < 5:\n        print("small")\n    else:\n        print("large")\nelse:\n    print("other")',"large","The outer condition is true and the inner condition is false."],
 ["str-index","PY-STR-051","Hard","output","What text is printed?",
  'word = "planet"\nprint(word[-4:-1])',"ane","The slice starts at a and stops before t."],
 ["list-mutation","PY-LIST-051","Hard","output","What is printed?",
  'a = [1, 2]\nb = a[:]\na[0] = 8\nprint(b)',"[1, 2]","The slice created a separate outer list."],
 ["list-iteration","PY-LIST-052","Hard","value","What integer is printed?",
  "count = 0\nfor n in [3, 1, 4, 2]:\n    if n > count:\n        count = n\nprint(count)","4","The running value changes to 3 and then 4."],
 ["str-iteration","PY-STR-052","Medium","value","What integer is printed?",
  'count = 0\nfor ch in "a b":\n    if ch != " ":\n        count += 1\nprint(count)',"2","The space is skipped and the other two characters count."]
];
for(const [topic,id,difficulty,type,prompt,code,answer,explanation] of additional) {
  const l=[...coreLessons,...sequenceLessons].find(x=>x.id===topic);
  coreQuestions.push({id,module:"python-"+topicById(topic).module,topic,subtopic:topic,difficulty,type,prompt,code,answer,
    explanation,primary:l.tags[0],secondary:l.tags.slice(1),tags:l.tags,requiredConcepts:l.tags,
    hints:["Trace the values in execution order."],starter:"",cases:[],visibleCases:[],
    reference:answer,evaluation:{kind:type},verification:"provisionally-rated"});
}
