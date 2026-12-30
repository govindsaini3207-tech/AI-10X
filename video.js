import { requireUser } from "../_shared/auth.js";
const json=(body,status=200)=>Response.json(body,{status,headers:{"Cache-Control":"no-store"}});
const API="https://generativelanguage.googleapis.com/v1beta";
export async function onRequestPost({request,env}) {
  try{
    const auth=await requireUser(request,env);
    if(!auth.ok)return json({error:auth.error},auth.status);
    if(!env.GEMINI_API_KEY)return json({error:"Server secret GEMINI_API_KEY सेट नहीं है।"},503);
    const body=await request.json(),prompt=String(body.prompt||"").trim();
    if(!prompt||prompt.length>2500)return json({error:"Prompt 1–2500 characters का होना चाहिए।"},400);
    const duration=["5s","8s","10s","15s"].includes(body.duration)?body.duration:"8s";
    const aspectRatio=["9:16","16:9"].includes(body.aspectRatio)?body.aspectRatio:"9:16";
    const input=[{type:"text",text:prompt}];
    if(body.image){
      const mime=String(body.image.mimeType||""),data=String(body.image.data||"");
      if(!["image/png","image/jpeg","image/webp"].includes(mime)||!data||data.length>11_200_000)
        return json({error:"Starting image invalid है या 8 MB से बड़ी है।"},400);
      input.unshift({type:"image",mime_type:mime,data});
    }
    const response=await fetch(`${API}/interactions`,{
      method:"POST",
      headers:{"Content-Type":"application/json","x-goog-api-key":env.GEMINI_API_KEY},
      body:JSON.stringify({
        model:"gemini-omni-1.2-flash",
        input,
        response_format:{type:"video",delivery:"uri",aspect_ratio:aspectRatio,duration}
      })
    });
    const data=await response.json();
    if(!response.ok)return json({error:data.error?.message||"Gemini video provider error."},502);
    const uri=data.output_video?.uri||(data.steps||[]).flatMap(s=>s.content||[]).find(p=>p.type==="video")?.uri;
    const match=String(uri||"").match(/\/files\/([A-Za-z0-9_-]+)/);
    if(!match)return json({error:"Video file reference नहीं मिला।"},502);
    return json({fileId:match[1],status:"processing",model:"gemini-omni-1.2-flash"});
  }catch(err){return json({error:err.message||"Video service error."},500)}
}
export async function onRequestGet({request,env}) {
  try{
    const auth=await requireUser(request,env);
    if(!auth.ok)return json({error:auth.error},auth.status);
    if(!env.GEMINI_API_KEY)return json({error:"Server secret GEMINI_API_KEY सेट नहीं है।"},503);
    const fileId=new URL(request.url).searchParams.get("fileId")||"";
    if(!/^[A-Za-z0-9_-]{1,160}$/.test(fileId))return json({error:"Invalid file ID."},400);
    const headers={"x-goog-api-key":env.GEMINI_API_KEY};
    const infoRes=await fetch(`${API}/files/${fileId}`,{headers});
    const info=await infoRes.json();
    if(!infoRes.ok)return json({error:info.error?.message||"File status lookup failed."},502);
    if(info.state==="FAILED")return json({error:"Provider video generation failed."},502);
    if(info.state!=="ACTIVE")return json({status:info.state||"PROCESSING"},{status:202});
    const downloadRes=await fetch(`${API}/files/${fileId}:download?alt=media`,{headers});
    if(!downloadRes.ok)return json({error:"Video download failed."},502);
    return new Response(downloadRes.body,{status:200,headers:{
      "Content-Type":"video/mp4",
      "Content-Disposition":'attachment; filename="ai-10x-video.mp4"',
      "Cache-Control":"no-store"
    }});
  }catch(err){return json({error:err.message||"Video status error."},500)}
}
