"use client";

import "./enquiry.css";

import { useEffect, useRef, useState } from "react";
import { IconBook, IconDoc, IconClock, IconArrow } from "../components/icons";
import "../school-pages.css";

const levels = [{value:"primary",label:"Primary school"},{value:"secondary",label:"Secondary school"},{value:"unsure",label:"Not sure yet"}] as const;
const topics = [
  {value:"requirements",label:"Admission requirements",question:"What are the admission requirements and available classes?",Icon:IconDoc},
  {value:"fees",label:"School fees",question:"Could you share the current school fees and other costs?",Icon:IconBook},
  {value:"visit",label:"Arrange a school visit",question:"Could I arrange a visit to the school?",Icon:IconClock},
  {value:"other",label:"Other question",question:"I would like to know more about the school.",Icon:IconArrow},
] as const;

export default function EnquiryForm({whatsapp}:{whatsapp?:string}) {
  const [level,setLevel]=useState<string>("unsure");
  const [selected,setSelected]=useState<string[]>([]);
  const [note,setNote]=useState("");
  const [status,setStatus]=useState("");
  const [ready,setReady]=useState(false);
  const preview=useRef<HTMLTextAreaElement>(null);
  useEffect(()=>{
    const initial=new URLSearchParams(window.location.search).get("level");
    if(initial==="primary"||initial==="secondary")setLevel(initial);
    setReady(true);
  },[]);
  const message=["Hello Aunty Alice Schools,","I would like to enquire about "+(level==="unsure"?"admissions (school level not decided yet).":level+" school admissions."),...topics.filter(t=>selected.includes(t.value)).map(t=>t.question),note.trim()].filter(Boolean).join("\n\n");
  const number=whatsapp?.trim().replace(/^\+/,"").replace(/[\s()-]/g,"");
  const href=number&&/^[1-9]\d{7,14}$/.test(number)?"https://wa.me/"+number+"?text="+encodeURIComponent(message):undefined;
  function toggle(value:string){setSelected(old=>old.includes(value)?old.filter(v=>v!==value):[...old,value]);setStatus("");}
  async function copy(){
    try{await navigator.clipboard.writeText(message);setStatus("Message copied. No enquiry has been sent.");}
    catch{preview.current?.focus();preview.current?.select();setStatus("Select and copy the message manually. No enquiry has been sent.");}
  }
  return <form className="admission-enquiry" onSubmit={e=>e.preventDefault()} data-ready={ready}>
    <fieldset><legend><span>1</span> Which school?</legend><div className="admission-levels">
      {levels.map(l=><label className="admission-choice" key={l.value}><input type="radio" name="level" value={l.value} checked={level===l.value} onChange={()=>{setLevel(l.value);setStatus("");}}/><span>{l.label}</span></label>)}
    </div></fieldset>
    <fieldset><legend><span>2</span> How can we help?</legend><p className="admission-hint">Choose any that apply.</p><div className="admission-topics">
      {topics.map(({value,label,Icon})=><label className="admission-topic" key={value}><Icon/><span>{label}</span><input type="checkbox" checked={selected.includes(value)} onChange={()=>toggle(value)}/></label>)}
    </div></fieldset>
    <label className="admission-note">Anything else? <span>(optional)</span><textarea value={note} maxLength={400} rows={3} onChange={e=>{setNote(e.target.value);setStatus("");}} placeholder="For example, which classes have spaces?"/></label>
    <p className="admission-hint">Please leave out children's names, phone numbers and private documents. You can discuss details directly with the school later.</p>
    <fieldset className="admission-message"><legend><span>3</span> Review your message</legend><textarea ref={preview} aria-label="Your enquiry message" readOnly value={message} rows={Math.min(12,5+selected.length*2+(note?2:0))}/>
      {href?<a className="cta admission-send" href={href} target="_blank" rel="noopener noreferrer">Continue to WhatsApp <IconArrow/></a>:<button type="button" className="cta admission-send" onClick={copy}>Copy enquiry message <IconArrow/></button>}
      <p role="status" className="admission-hint">{status}</p>
      <p className="admission-hint">{href?"Review and send the message yourself in WhatsApp.":"The official admissions WhatsApp number is not yet confirmed. Copy the message to share with your existing school contact."} Nothing is submitted or stored by this form.</p>
    </fieldset>
  </form>;
}
