"use client";
import { useEffect, useState } from "react";
import { MathInline } from "./math";

const laws = [
  { id: "multiply", label: "Multiply", rule: "a^m\\times a^n=a^{m+n}", reason: "Put the two groups of factors together. Add their lengths." },
  { id: "divide", label: "Divide", rule: "a^m\\div a^n=a^{m-n}", reason: "Cancel matching factors above and below the fraction bar. Subtract the indices." },
  { id: "power", label: "Power of a power", rule: "(a^m)^n=a^{mn}", reason: "Repeat the first group n times. Multiply the indices." },
  { id: "zero", label: "Zero index", rule: "a^0=1", reason: "Every non-zero number divided by itself equals one." },
  { id: "negative", label: "Negative index", rule: "a^{-n}=\\frac{1}{a^n}", reason: "A negative index means reciprocal, not a negative value." },
] as const;
type Law = typeof laws[number]["id"];
const times = "\\times ";
const factors = (base: number, n: number) => Array.from({length:n},()=>String(base)).join(times) || "1";
const examples = [
  { prompt:"2^3\\times 2^2", choices:["2^5","2^6","4^5"], answer:0, reason:"Same base, so add 3 and 2." },
  { prompt:"3^5\\div 3^2", choices:["3^7","3^3","3^{10}"], answer:1, reason:"Division of powers with the same base subtracts the indices." },
  { prompt:"(2^3)^2", choices:["2^5","4^6","2^6"], answer:2, reason:"Repeat the group of three factors twice. Multiply the indices." },
  { prompt:"5^0", choices:["0","1","5"], answer:1, reason:"A non-zero base to the zero power equals one." },
  { prompt:"2^{-3}", choices:["-8","8","\\frac{1}{8}"], answer:2, reason:"Negative indices give reciprocals. 2 cubed is 8." },
];
export default function IndicesExplorer() {
  const [ready,setReady]=useState(false);
  useEffect(()=>setReady(true),[]);
  const [law,setLaw]=useState<Law>("multiply");
  const [base,setBase]=useState(2);
  const [m,setM]=useState(3);
  const [n,setN]=useState(2);
  const [answers,setAnswers]=useState<Record<string,number>>({});
  const current=laws.find(l=>l.id===law)!;
  const exponent=law==="multiply"?m+n:law==="divide"?m-n:law==="power"?m*n:law==="zero"?0:-m;
  const expression=law==="multiply"?base+"^{"+m+"}"+times+base+"^{"+n+"}":law==="divide"?base+"^{"+m+"}\\div "+base+"^{"+n+"}":law==="power"?"("+base+"^{"+m+"})^{"+n+"}":base+"^{"+exponent+"}";
  const result=exponent<0?"\\frac{1}{"+base+"^{"+(-exponent)+"}}":base+"^{"+exponent+"}";
  const value=exponent<0?"\\frac{1}{"+(base**(-exponent))+"}":String(base**exponent);
  const question=examples[laws.indexOf(current)];
  const chosen=answers[law];
  const groups=law==="multiply"?[m,n]:law==="power"?Array.from({length:n},()=>m):[m];
  const stepper=(label:string,value:number,min:number,max:number,set:(v:number)=>void)=><div className="indices-stepper"><span>{label}</span><div><button type="button" aria-label={"Decrease "+label} disabled={value<=min} onClick={()=>set(value-1)}>−</button><output>{value}</output><button type="button" aria-label={"Increase "+label} disabled={value>=max} onClick={()=>set(value+1)}>+</button></div></div>;
  return <section className="indices-lab" aria-labelledby="indices-lab-title" data-interactive-ready={ready?"true":"false"}>
    <p className="lx-eyebrow">INTERACTIVE MATHS LAB</p><h2 id="indices-lab-title">Explore the laws of indices</h2>
    <p>Change the numbers and see why each rule works. All bases in this lab are positive.</p>
    {!ready?<div className="indices-fallback">{laws.map((l,i)=><details key={l.id}><summary>{l.label}</summary><p><MathInline tex={l.rule}/></p><p>{l.reason}</p><p><MathInline tex={examples[i].prompt}/></p><details><summary>Show answer</summary><p><MathInline tex={examples[i].choices[examples[i].answer]}/></p></details></details>)}</div>:<>
      <div role="group" aria-label="Choose an index law" className="indices-tabs">{laws.map(l=><button type="button" key={l.id} aria-pressed={law===l.id} onClick={()=>setLaw(l.id)}>{l.label}</button>)}</div>
      <div className="indices-controls">{stepper("Base",base,2,5,setBase)}{law!=="zero"&&stepper("First index",m,1,4,setM)}{["multiply","divide","power"].includes(law)&&stepper("Second index",n,1,3,setN)}</div>
      <div className="indices-board" aria-live="polite"><p className="indices-rule"><MathInline tex={current.rule}/></p>
      <p className="indices-expression"><MathInline tex={expression+"="+result+"="+value}/></p>
      {law==="multiply"||law==="power"?<div className="indices-factors" aria-label="Groups of repeated factors">{groups.map((count,i)=><div className="indices-group" key={i}>{Array.from({length:count},(_,j)=><span key={j}>{base}</span>)}</div>)}</div>:law==="divide"?<div className="indices-fraction"><div>{Array.from({length:m},(_,i)=><span className={i<Math.min(m,n)?"cancelled":""} key={i}>{base}</span>)}</div><div>{Array.from({length:n},(_,i)=><span className={i<Math.min(m,n)?"cancelled":""} key={i}>{base}</span>)}</div></div>:<p><MathInline tex={law==="zero"?base+"^"+m+"\\div "+base+"^"+m+"=1":"\\frac{1}{"+factors(base,m)+"}"}/></p>}
      <p>{current.reason}</p></div>
      <div className="indices-check"><h3>Try it yourself</h3><p>Simplify or evaluate <MathInline tex={question.prompt}/>.</p><div className="indices-options">{question.choices.map((choice,i)=><button type="button" key={i} aria-pressed={chosen===i} onClick={()=>setAnswers(old=>({...old,[law]:i}))}><MathInline tex={choice}/></button>)}</div>{chosen!==undefined&&<p role="status">{chosen===question.answer?"Correct! "+question.reason:"Not quite. "+current.reason+" Try again."}</p>}<small>{laws.filter((l,i)=>answers[l.id]===examples[i].answer).length} of 5 laws mastered in this activity</small></div>
    </>}
  </section>;
}
