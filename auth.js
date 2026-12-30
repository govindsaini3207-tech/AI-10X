export async function requireUser(request,env){
  const auth=request.headers.get("Authorization")||"";
  const token=auth.startsWith("Bearer ")?auth.slice(7):"";
  if(!token)return {ok:false,status:401,error:"Login required. Please sign in to AI 10X."};
  if(!env.SUPABASE_URL||!env.SUPABASE_ANON_KEY)
    return {ok:false,status:503,error:"Server Supabase settings missing: SUPABASE_URL and SUPABASE_ANON_KEY."};
  try{
    const r=await fetch(`${env.SUPABASE_URL.replace(/\/$/,"")}/auth/v1/user`,{
      headers:{"apikey":env.SUPABASE_ANON_KEY,"Authorization":`Bearer ${token}`}
    });
    if(!r.ok)return {ok:false,status:401,error:"Session expired. Please login again."};
    const user=await r.json();
    if(!user?.id)return {ok:false,status:401,error:"Invalid user session."};
    return {ok:true,user};
  }catch{
    return {ok:false,status:503,error:"Could not verify Supabase session."};
  }
}
