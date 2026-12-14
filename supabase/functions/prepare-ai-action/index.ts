import { createClient } from "npm:@supabase/supabase-js@2.95.0";
const cors={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"authorization, x-client-info, apikey, content-type","Content-Type":"application/json"};
const json=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:cors});
const SYSTEM=`You prepare work for Gabe Murfitt's professional speaking CRM. CLEAR means Courage, Leadership, Endurance, Attitude, Respect. Produce concise, human, professional material. Never claim an email was sent, a price was approved, research was verified, or a CRM field was changed. Do not invent facts. Return JSON only with keys: summary, draft, subject, classification, recommended_next_step, missing_information. draft and subject may be empty when not relevant.`;
Deno.serve(async(req)=>{
 if(req.method==="OPTIONS")return new Response("ok",{headers:cors});
 if(req.method!=="POST")return json({error:"Method not allowed"},405);
 const auth=req.headers.get("Authorization"); if(!auth)return json({error:"Unauthorized"},401);
 const client=createClient(Deno.env.get("SUPABASE_URL")??"",Deno.env.get("SUPABASE_ANON_KEY")??"",{global:{headers:{Authorization:auth}}});
 const token=auth.replace("Bearer ",""); const {data:{user},error:ue}=await client.auth.getUser(token); if(ue||!user)return json({error:"Unauthorized"},401);
 const {action_id}=await req.json().catch(()=>({})); if(!action_id)return json({error:"action_id required"},400);
 const {data:a,error:ae}=await client.from("ai_actions").select("*").eq("id",action_id).eq("user_id",user.id).single(); if(ae||!a)return json({error:"Action not found"},404);
 let record:any=null;
 if(a.record_kind==="progress"){const q=await client.from("progress").select("*").eq("school_id",a.record_id).eq("user_id",user.id).single();record=q.data;}
 else if(a.record_kind==="website_inquiries"){const q=await client.from("website_inquiries").select("*").eq("id",a.record_id).eq("user_id",user.id).single();record=q.data;}
 else if(a.record_kind==="leads"){const q=await client.from("leads").select("*").eq("id",a.record_id).eq("user_id",user.id).single();record=q.data;}
 if(!record)return json({error:"Source record not found"},404);
 const key=Deno.env.get("OPENAI_API_KEY"); if(!key)return json({error:"AI_NOT_CONFIGURED",message:"OPENAI_API_KEY is not configured in Supabase Edge Function secrets."},503);
 await client.from("ai_actions").update({ai_status:"working"}).eq("id",a.id).eq("user_id",user.id);
 const rr:any=(record.record&&typeof record.record==="object"&&!Array.isArray(record.record))?record.record:{};
 const pick=(...v:any[])=>{for(const x of v){if(x!==undefined&&x!==null&&x!=="")return x;}return "";};
 const sid=String(record.school_id||"");
 const segment=a.record_kind==="progress"?(sid.startsWith("biz-")?"business":sid.startsWith("church-")?"church":"school"):a.record_kind;
 const safeRecord={crm_id:pick(record.school_id,record.id),segment,type:pick(record.type,rr.type,record.organization_type),category:pick(record.category,rr.category),name:pick(record.school,record.name,record.organization_name,record.organization,rr.school,rr.name,rr.organization_name,rr.organization,rr.org,a.payload?.school,a.payload?.name),contact_name:pick(record.contact_name,record.contact,rr.contact_name,rr.contact),contact_title:pick(record.title,record.role,rr.title,rr.role),email:pick(record.email,rr.email),status:pick(record.status,rr.status),city:pick(record.city,rr.city),state:pick(record.state,rr.state),district:pick(record.district,rr.district),spoken_before:record.spoken_before??rr.spokenBefore??null,hook:pick(rr.hookLine,rr.hook),notes:pick(record.notes,rr.notes),command:record.command||rr.command||{},gig_date:pick(record.gigDate,record.gig_date,record.booking_date,rr.gigDate),fee:pick(record.fee,rr.fee)};
 const input=`Action: ${a.action_type}\nTitle: ${a.title}\nReason: ${a.rationale}\nCRM record: ${JSON.stringify(safeRecord)}\nPrepare the work product for human review and return a valid JSON object. If this is outreach/follow-up/pricing-related, draft the email but do not invent a price. If information is missing, state it explicitly.`;
 try{
  const res=await fetch("https://api.openai.com/v1/responses",{method:"POST",headers:{"Authorization":`Bearer ${key}`,"Content-Type":"application/json"},body:JSON.stringify({model:Deno.env.get("OPENAI_MODEL")||"gpt-5.4-mini",instructions:SYSTEM,input,max_output_tokens:900,text:{format:{type:"json_object"}}})});
  const body=await res.json(); if(!res.ok)throw Error(body?.error?.message||"OpenAI request failed");
  const raw=body.output_text||body.output?.flatMap((o:any)=>o.content||[]).find((c:any)=>c.type==="output_text")?.text||"{}";
  let output;try{output=JSON.parse(raw);}catch{output={summary:raw,draft:"",subject:"",classification:"",recommended_next_step:"Review output",missing_information:[]};}
  const {data:updated,error:up}=await client.from("ai_actions").update({ai_status:"ready",ai_output:output,ai_model:body.model||"gpt-5.4-mini",ai_prepared_at:new Date().toISOString()}).eq("id",a.id).eq("user_id",user.id).select("*").single(); if(up)throw up;
  return json({action:updated});
 }catch(e){await client.from("ai_actions").update({ai_status:"failed",ai_output:{error:e instanceof Error?e.message:String(e)}}).eq("id",a.id).eq("user_id",user.id);return json({error:"AI_PREPARATION_FAILED",message:e instanceof Error?e.message:String(e)},502);}
});
