export async function onRequestPost({request,env}) {
 try {
  if(!env.GEMINI_API_KEY)return Response.json({error:"Missing server secret GEMINI_API_KEY."},{status:503});
  const body=await request.json(), message=String(body.message||"").trim(), language=body.language==="en"?"English":"Hindi";
  if(!message||message.length>4000)return Response.json({error:"Message must be 1–4000 characters."},{status:400});
  const r=await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",{method:"POST",headers:{"Content-Type":"application/json","x-goog-api-key":env.GEMINI_API_KEY},body:JSON.stringify({system_instruction:{parts:[{text:`You are AI 10X Assistant. Be safe, accurate and helpful. Reply in ${language} unless user asks otherwise. Do not claim to perform actions you cannot perform.`}]},contents:[{role:"user",parts:[{text:message}]}],generationConfig:{temperature:.7,maxOutputTokens:1500}})});
  const data=await r.json();if(!r.ok)return Response.json({error:data.error?.message||"AI provider error"},{status:502});
  return Response.json({reply:data.candidates?.[0]?.content?.parts?.map(p=>p.text||"").join("").trim()||"No response returned."});
 }catch{return Response.json({error:"Server error."},{status:500})}
}
