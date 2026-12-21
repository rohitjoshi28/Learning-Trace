// Lightweight navigation metadata. Existing loop IDs remain permanent.
const topic = (id,title) => ({id,title});
export const modules = [
  {id:"fundamentals",title:"Python Fundamentals",description:"Build the foundations for reading and writing Python.",topics:[
    topic("fund-print","Printing and Displaying Output"),topic("fund-comments","Comments in Python"),
    topic("fund-variables","Variables and Assignment"),topic("fund-types","Basic Data Types"),
    topic("fund-input","Taking User Input"),topic("fund-operators","Operators"),
    topic("fund-conditionals","Conditional Statements")]},
  {id:"loops",title:"Python Loops",description:"Repeat actions, trace iterations and diagnose loop bugs.",topics:[
    topic("range","Repetition, for & range()"),topic("variable","Loop Variable & Iteration"),
    topic("accumulator","Accumulators"),topic("while","while Loops & Stopping Conditions"),
    topic("control","break & continue"),topic("nested","Nested Loops"),topic("bugs","Common Loop Bugs")]},
  {id:"strings",title:"Python Strings",description:"Work with text, positions, slices and string methods.",topics:[
    topic("str-basics","Creating and Working with Strings"),topic("str-index","String Indexing and Slicing"),
    topic("str-methods","String Methods and Immutability"),topic("str-iteration","Iterating Through Strings")]},
  {id:"lists",title:"Python Lists",description:"Create, update and process ordered collections.",topics:[
    topic("list-basics","Creating and Accessing Lists"),topic("list-mutation","Changing Lists"),
    topic("list-methods","Adding and Removing Items"),topic("list-iteration","Iterating and Working with Lists")]}
];
export const allTopics = modules.flatMap(m=>m.topics.map(t=>({...t,module:m.id})));
export const topics = modules.find(m=>m.id==="loops").topics;
export const topicById = id => allTopics.find(t=>t.id===id);
export const moduleById = id => modules.find(m=>m.id===id);
export const lessonRoute = id => {
  const t=topicById(id);
  return t ? "learn/"+t.module+"/"+id : "learn";
};
