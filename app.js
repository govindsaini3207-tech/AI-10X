import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
// Fill these from Supabase Project Settings -> API. Never put service_role key here.
const SUPABASE_URL = "";
const SUPABASE_ANON_KEY = "";
const $=s=>document.querySelector(s);
const T={
hi:{intro:"AI चैट, क्रिएटिविटी और बिजनेस टूल्स — एक ही जगह।",ready:"● तैयार",thinking:"● सोच रहा हूँ…",placeholder:"अपना सवाल लिखें…",send:"भेजें ➜",welcome:"नमस्ते! मैं AI 10X Assistant हूँ। आज मैं आपकी क्या मदद कर सकता हूँ?",noKey:"AI सेवा सेट नहीं है। README में दिए गए setup steps पूरे करें।",recent:"इस ब्राउजर की हाल की चैट"},
en:{intro:"AI chat, creativity and business tools — all in one place.",ready:"● Ready",thinking:"● Thinking…",placeholder:"Type your question…",send:"Send ➜",welcome:"Hello! I am AI 10X Assistant. How can I help today?",noKey:"AI service is not configured. Complete the setup steps in README.",recent:"Recent chats on this browser"}
};
let lang=localStorage.getItem("ai10x-lang")||"hi", history=JSON.parse(localStorage.getItem("ai10x-history")||"[]"), messages=[], chatId=crypto.randomUUID(), sb=null, session=null;
function bubble(text,who){const d=document.createElement("div");d.className="bubble "+who;d.textContent=text;$("#msgs").append(d);$("#msgs").scrollTop=$("#msgs").scrollHeight;return d}
function saveHistory(){
 const item={id:chatId,title:messages.find(x=>x.role==="user")?.content.slice(0,48)||"Chat",messages};
 history=history.filter(x=>x.id!==chatId);history.push(item);history=history.slice(-25);
 localStorage.setItem("ai10x-history",JSON.stringify(history));renderHistory();
 if(sb&&session) void syncCloud(item);
}
function renderHistory(){const el=$("#history");el.replaceChildren();history.slice().reverse().forEach(c=>{const b=document.createElement("button");b.className="btn";b.textContent=c.title;b.onclick=()=>{chatId=c.id;messages=c.messages;$("#msgs").replaceChildren();messages.forEach(m=>bubble(m.content,m.role==="user"?"me":"ai"))};el.append(b)})}
function applyLang(){const t=T[lang];document.documentElement.lang=lang;$("#lang").textContent=lang==="hi"?"English":"हिंदी";$("#intro").textContent=t.intro;$("#status").textContent=t.ready;$("#prompt").placeholder=t.placeholder;$("#send").textContent=t.send;$("#welcome").textContent=t.welcome;document.querySelectorAll("[data-hi]").forEach(e=>e.textContent=e.dataset[lang]);renderHistory()}
$("#lang").onclick=()=>{lang=lang==="hi"?"en":"hi";localStorage.setItem("ai10x-lang",lang);applyLang()};
document.querySelectorAll("[data-tab]").forEach(b=>b.onclick=()=>{
 const tab=b.dataset.tab;
 document.querySelectorAll("[data-tab]").forEach(x=>x.classList.toggle("active",x===b));
 $("#home").classList.toggle("hidden",tab!=="home");
 $("#chatPanel").classList.toggle("hidden",tab!=="home"&&tab!=="chat");
 $("#imageStudio").classList.toggle("hidden",tab!=="image");
 $("#videoStudio").classList.toggle("hidden",tab!=="video");
 $("#feature").classList.toggle("hidden",!["business","agents"].includes(tab));
 $("#account").classList.toggle("hidden",tab!=="account");
 if(["business","agents"].includes(tab)){
   $("#featureTitle").textContent=b.textContent;
   $("#featureText").textContent=lang==="hi"?"यह मॉड्यूल V1.4/V1.5 में जोड़ा जाएगा।":"This module is planned for V1.4/V1.5.";
 }
});
$("#new").onclick=()=>{messages=[];chatId=crypto.randomUUID();$("#msgs").replaceChildren();bubble(T[lang].welcome,"ai")};
$("#form").onsubmit=async e=>{e.preventDefault();const q=$("#prompt").value.trim();if(!q)return;messages.push({role:"user",content:q});bubble(q,"me");$("#prompt").value="";$("#send").disabled=true;$("#status").textContent=T[lang].thinking;const w=bubble("…","ai");try{const r=await fetch("/api/chat",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({message:q,language:lang})});const d=await r.json();if(!r.ok)throw new Error(d.error||"Request failed");w.textContent=d.reply;messages.push({role:"assistant",content:d.reply})}catch(err){w.textContent=T[lang].noKey+" "+err.message;messages.push({role:"assistant",content:w.textContent})}finally{saveHistory();$("#send").disabled=false;$("#status").textContent=T[lang].ready}};
async function setupAuth(){
 if(!SUPABASE_URL||!SUPABASE_ANON_KEY){updateAccount();return}
 try{
  sb=createClient(SUPABASE_URL,SUPABASE_ANON_KEY);
  const {data,error}=await sb.auth.getSession();
  if(error)throw error;
  session=data.session;updateAccount();
  if(session)await loadCloudHistory();
  sb.auth.onAuthStateChange((_event,nextSession)=>{
   session=nextSession;updateAccount();
   if(session) setTimeout(()=>loadCloudHistory(),0);
  });
 }catch(err){$("#authMsg").textContent="Auth setup error: "+err.message}
}
function updateAccount(){
 const configured=!!sb;
 $("#accountState").textContent=session?`Signed in: ${session.user.email}`:(configured?"Guest mode · Local chats":"Supabase setup required · Local chats");
 $("#login").disabled=!configured;$("#signup").disabled=!configured;$("#logout").disabled=!session;
}
async function loadCloudHistory(){
 if(!sb||!session)return;
 const {data,error}=await sb.from("chats").select("id,title,messages,updated_at").order("updated_at",{ascending:false}).limit(25);
 if(error){$("#authMsg").textContent="Cloud history: "+error.message;return}
 const cloud=(data||[]).map(x=>({id:x.id,title:x.title,messages:x.messages||[]}));
 const cloudIds=new Set(cloud.map(x=>x.id));
 const localOnly=history.filter(x=>!cloudIds.has(x.id));
 history=[...cloud,...localOnly].slice(0,25);
 localStorage.setItem("ai10x-history",JSON.stringify(history));renderHistory();
 $("#authMsg").textContent=lang==="hi"?"क्लाउड चैट लोड हो गई।":"Cloud chats loaded.";
}
async function syncCloud(item=null){
 if(!sb||!session||!messages.length)return;
 const current=item||{id:chatId,title:messages.find(x=>x.role==="user")?.content.slice(0,48)||"Chat",messages};
 const row={id:current.id,user_id:session.user.id,title:current.title,messages:current.messages};
 const {error}=await sb.from("chats").upsert(row,{onConflict:"id"});
 if(error){$("#authMsg").textContent="Cloud sync error: "+error.message;return}
 $("#authMsg").textContent=lang==="hi"?"चैट क्लाउड में सेव हो गई।":"Chat saved to cloud.";
}
$("#signup").onclick=async()=>{if(!sb){$("#authMsg").textContent="Supabase setup is missing. See README.";return}const {error}=await sb.auth.signUp({email:$("#email").value,password:$("#password").value});$("#authMsg").textContent=error?error.message:"Check your email if confirmation is enabled."};
$("#login").onclick=async()=>{if(!sb){$("#authMsg").textContent="Supabase setup is missing. See README.";return}const {error}=await sb.auth.signInWithPassword({email:$("#email").value,password:$("#password").value});$("#authMsg").textContent=error?error.message:"Login successful."};
$("#logout").onclick=async()=>{if(sb)await sb.auth.signOut();session=null;updateAccount()};
let deferred=null;window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferred=e;$("#install").hidden=false});$("#install").onclick=async()=>{if(deferred){deferred.prompt();await deferred.userChoice;deferred=null;$("#install").hidden=true}};
$("#year").textContent=new Date().getFullYear();applyLang();renderHistory();setupAuth();
if("serviceWorker"in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("/sw.js").catch(()=>{}));


// Media generation requires a signed-in Supabase user; never expose a public generation endpoint.
async function mediaAuthHeaders(){
 if(!sb||!session?.access_token) throw new Error("Image/Video बनाने के लिए पहले Account tab में Supabase account से Login करें।");
 return {"Content-Type":"application/json","Authorization":`Bearer ${session.access_token}`};
}

// ---------------- V1.3: AI Image + Video Studio ----------------
const fileToBase64 = file => new Promise((resolve,reject)=>{
 const reader=new FileReader();
 reader.onload=()=>resolve(String(reader.result).split(",")[1]||"");
 reader.onerror=()=>reject(new Error("File could not be read."));
 reader.readAsDataURL(file);
});
function setMediaStatus(target,message,isError=false){
 target.replaceChildren();
 const p=document.createElement("p");
 p.className="media-status";
 p.style.color=isError?"#fca5a5":"#c4b5fd";
 p.textContent=message;
 target.append(p);
}
function addDownload(target,blob,name,label){
 const url=URL.createObjectURL(blob);
 const a=document.createElement("a");
 a.className="download-link";
 a.href=url;a.download=name;a.textContent=label;
 target.append(a);
}
$("#imageForm").onsubmit=async e=>{
 e.preventDefault();
 const prompt=$("#imagePrompt").value.trim();
 if(!prompt)return;
 const result=$("#imageResult"),button=$("#imageGenerate");
 button.disabled=true;setMediaStatus(result,"इमेज बनाई जा रही है… कृपया प्रतीक्षा करें।");
 try{
   const payload={prompt,quality:$("#imageQuality").value,aspectRatio:$("#imageRatio").value};
   const file=$("#imageFile").files[0];
   if(file){
     if(file.size>8*1024*1024)throw new Error("Photo size 8 MB से कम रखें।");
     payload.image={mimeType:file.type,data:await fileToBase64(file)};
   }
   const authHeaders=await mediaAuthHeaders();
   const r=await fetch("/api/image",{method:"POST",headers:authHeaders,body:JSON.stringify(payload)});
   const d=await r.json();
   if(!r.ok)throw new Error(d.error||"Image generation failed.");
   if(!d.image?.data)throw new Error("Provider ने image data नहीं लौटाया।");
   result.replaceChildren();
   const img=document.createElement("img");
   img.alt="AI generated image";
   img.src=`data:${d.image.mimeType||"image/png"};base64,${d.image.data}`;
   result.append(img);
   const raw=atob(d.image.data),bytes=new Uint8Array(raw.length);
   for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);
   addDownload(result,new Blob([bytes],{type:d.image.mimeType||"image/png"}),"ai-10x-image.png","⬇ Download image");
   const note=document.createElement("p");note.className="note";note.textContent=`Model: ${d.model||"Gemini image"}`;result.append(note);
 }catch(err){setMediaStatus(result,err.message,true)}
 finally{button.disabled=false}
};
$("#videoForm").onsubmit=async e=>{
 e.preventDefault();
 const prompt=$("#videoPrompt").value.trim();
 if(!prompt)return;
 const result=$("#videoResult"),button=$("#videoGenerate");
 button.disabled=true;setMediaStatus(result,"वीडियो generation शुरू हो रही है… इसमें समय लग सकता है।");
 try{
   const payload={prompt,duration:$("#videoDuration").value,aspectRatio:$("#videoRatio").value};
   const file=$("#videoFile").files[0];
   if(file){
     if(file.size>8*1024*1024)throw new Error("Starting image 8 MB से कम रखें।");
     payload.image={mimeType:file.type,data:await fileToBase64(file)};
   }
   const authHeaders=await mediaAuthHeaders();
   const r=await fetch("/api/video",{method:"POST",headers:authHeaders,body:JSON.stringify(payload)});
   const d=await r.json();
   if(!r.ok)throw new Error(d.error||"Video generation request failed.");
   if(!d.fileId)throw new Error("Provider ने video file ID नहीं लौटाई।");
   setMediaStatus(result,"वीडियो तैयार हो रही है… status check किया जा रहा है।");
   let ready=false;
   for(let i=0;i<36;i++){
     await new Promise(resolve=>setTimeout(resolve,5000));
     const check=await fetch(`/api/video?fileId=${encodeURIComponent(d.fileId)}`,{headers:{"Authorization":`Bearer ${session?.access_token||""}`}});
     const type=check.headers.get("content-type")||"";
     if(check.ok&&type.includes("video/")){
       const blob=await check.blob();result.replaceChildren();
       const video=document.createElement("video");video.controls=true;video.playsInline=true;video.src=URL.createObjectURL(blob);result.append(video);
       addDownload(result,blob,"ai-10x-video.mp4","⬇ Download video");
       ready=true;break;
     }
     const status=await check.json().catch(()=>({}));
     if(check.status>=400)throw new Error(status.error||"Video processing failed.");
     setMediaStatus(result,`वीडियो तैयार हो रही है… (${Math.round((i+1)*5/60*10)/10} मिनट तक प्रतीक्षा)`);
   }
   if(!ready)throw new Error("Generation अभी पूरी नहीं हुई। कृपया बाद में फिर से status check करें; यह request provider पर process हो सकती है।");
 }catch(err){setMediaStatus(result,err.message,true)}
 finally{button.disabled=false}
};
