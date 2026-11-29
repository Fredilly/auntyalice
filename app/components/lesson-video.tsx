"use client";
import {useState} from "react";
export default function LessonVideo({id}:{id?:string}){const [active,setActive]=useState(false);if(!id||!/^[A-Za-z0-9_-]{11}$/.test(id))return <p className="lx-video-pending">No video for this lesson yet — the written lesson works on its own.</p>;return <div className="lesson-video">{active?<iframe title="Teacher lesson video" src={"https://www.youtube-nocookie.com/embed/"+id} allowFullScreen referrerPolicy="strict-origin-when-cross-origin"/>:<button className="cta" onClick={()=>setActive(true)}>Load teacher video ▶</button>}</div>}
