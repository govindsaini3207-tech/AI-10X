import { requireUser } from "../_shared/auth.js";
const MODELS = {
  standard: "gemini-3.1-flash-lite-image",
  premium: "gemini-nano-banana-3"
};
const json = (body,status=200)=>Response.json(body,{status,headers:{"Cache-Control":"no-store"}});
export async function onRequestPost({request,env}) {
  try {
    const auth=await requireUser(request,env);
    if(!auth.ok)return json({error:auth.error},auth.status);
    if(!env.GEMINI_API_KEY) return json({error:"Server secret GEMINI_API_KEY सेट नहीं है।"},503);
    const body=await request.json();
    const prompt=String(body.prompt||"").trim();
    if(!prompt||prompt.length>3000) return json({error:"Prompt 1–3000 characters का होना चाहिए।"},400);
    const model=MODELS[body.quality]||MODELS.standard;
    const input=[{type:"text",text:`Create a high-quality image. Aspect ratio: ${["1:1","4:5","9:16","16:9","3:2"].includes(body.aspectRatio)?body.aspectRatio:"1:1"}. ${prompt}`}];
    if(body.image){
      const mime=String(body.image.mimeType||"");
      const data=String(body.image.data||"");
      if(!["image/png","image/jpeg","image/webp"].includes(mime)||!data||data.length>11_200_000)
        return json({error:"Reference image invalid है या 8 MB से बड़ी है।"},400);
      input.push({type:"image",mime_type:mime,data});
      input[0].text=`Edit the provided reference image according to this instruction. Preserve details not mentioned for change. Aspect ratio: ${body.aspectRatio||"1:1"}. ${prompt}`;
    }
    const response=await fetch("https://generativelanguage.googleapis.com/v1beta/interactions",{
      method:"POST",
      headers:{"Content-Type":"application/json","x-goog-api-key":env.GEMINI_API_KEY,"Api-Revision":"2026-05-20"},
      body:JSON.stringify({model,input})
    });
    const data=await response.json();
    if(!response.ok) return json({error:data.error?.message||"Gemini image provider error."},502);
    let image=data.output_image;
    if(!image?.data){
      for(const step of (data.steps||[])){
        for(const part of (step.content||[])){
          if(part.type==="image"&&part.data) image=part;
        }
      }
    }
    if(!image?.data) return json({error:"Image output नहीं मिला। Provider response format/model availability जाँचें।"},502);
    return json({image:{data:image.data,mimeType:image.mime_type||"image/png"},model});
  } catch(err) {
    return json({error:err.message||"Image service error."},500);
  }
}
