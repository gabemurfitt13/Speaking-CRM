// Signing key is supplied by private deployment configuration, never by the browser.
import { SIGNING_KEY } from './private-config.ts';
const encoder = new TextEncoder();
const owner = '344e07b9-d80c-4960-aa61-2732e73cbe59';
const reply = (status: number, body: object) => Response.json(body, {status});
Deno.serve(async (req: Request) => {
  if (req.method !== 'POST') return reply(405, {error:'POST required'});
  const timestamp = req.headers.get('x-clear-timestamp') || '';
  const signature = req.headers.get('x-clear-signature') || '';
  if (!/^\d{10}$/.test(timestamp) || Math.abs(Date.now()/1000-Number(timestamp))>300 || !/^[a-f0-9]{64}$/.test(signature)) return reply(401,{error:'Unauthorized'});
  if (Number(req.headers.get('content-length') || 0)>32768) return reply(413,{error:'Too large'});
  const body = await req.text();
  if (encoder.encode(body).length>32768) return reply(413,{error:'Too large'});
  const key = await crypto.subtle.importKey('raw',encoder.encode(SIGNING_KEY),{name:'HMAC',hash:'SHA-256'},false,['verify']);
  const bytes = Uint8Array.from(signature.match(/../g)!,v=>parseInt(v,16));
  if (!await crypto.subtle.verify('HMAC',key,bytes,encoder.encode(timestamp+'.'+body))) return reply(401,{error:'Unauthorized'});
  let p;
  try { p=JSON.parse(body); } catch { return reply(400,{error:'Invalid JSON'}); }
  const fields=['name','email','phone','organization','organization_type','event_type','preferred_date','location','audience_size','details'];
  if (p.form_id!==238 || !/^[a-f0-9-]{36}$/.test(p.submission_id || '') || !p.fields || fields.some(f=>typeof p.fields[f]!=='string' || p.fields[f].length>(f==='details'?8000:500))) return reply(400,{error:'Invalid submission'});
  if (!p.fields.name.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(p.fields.email) || !p.fields.location.trim() || !p.fields.details.trim() || !['School','Organization','Unspecified'].includes(p.fields.organization_type)) return reply(400,{error:'Required fields missing'});
  const trackingKeys=['landing_page','submission_page','referrer','utm_source','utm_medium','utm_campaign','utm_term','utm_content','source'];
  const tracking: Record<string,string>={};
  for (const k of trackingKeys) tracking[k]=typeof p.tracking?.[k]==='string'?p.tracking[k].slice(0,1000):'';
  const normalized={...p.fields,email:p.fields.email.trim().toLowerCase()};
  const canonical=fields.map(f=>String(normalized[f]).trim()).join('\n');
  const fingerprint=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',encoder.encode(canonical))),x=>x.toString(16).padStart(2,'0')).join('');
  const url=Deno.env.get('SUPABASE_URL')!;
  const service=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
  const response=await fetch(url+'/rest/v1/rpc/receive_website_inquiry',{method:'POST',headers:{apikey:service,Authorization:'Bearer '+service,'Content-Type':'application/json'},body:JSON.stringify({p_owner:owner,p_submission:p.submission_id,p_fingerprint:fingerprint,p_fields:normalized,p_tracking:tracking,p_mail_status:p.mail_status==='mail_sent'?'mail_sent':'mail_failed'})});
  if (!response.ok) { console.error('Inquiry persistence failed',response.status); return reply(503,{error:'Please retry delivery'}); }
  return reply(200,{ok:true,...await response.json()});
});
