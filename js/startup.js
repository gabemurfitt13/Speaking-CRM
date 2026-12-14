function normalizeSchool(raw){
  // Already an object
  if(!Array.isArray(raw)){
    return {
      ...raw,
      id: raw.id || '',
      school: raw.school || raw.name || raw.schoolName || '',
      type: raw.type || raw.schoolType || '',
      cls: raw.cls || raw.classification || raw.class || '',
      district: raw.district || raw.districtName || '',
      city: raw.city || '',
      state: raw.state || '',
      priority: raw.priority || 5,
      contact: raw.contact || raw.contactName || raw.ad || raw.activitiesDirector || '',
      role: raw.role || raw.title || raw.contactTitle || 'Activities Director',
      phone: raw.phone || raw.contactPhone || '',
      email: raw.email || raw.contactEmail || '',
      status: raw.status || 'Not Started',
      notes: raw.notes || '',
      lat: raw.lat || raw.latitude || null,
      lng: raw.lng || raw.longitude || null,
      spokenBefore: raw.spokenBefore || false,
      contactConfidence: raw.contactConfidence || '',
      contactSource: raw.contactSource || '',
      lastVerified: raw.lastVerified || '',
      manualScore: raw.manualScore || ''
    };
  }

  // Array format:
  // [id, school, type, cls, district, city, state, priority, contact, role, phone, email, status, notes, lat, lng]
  return {
    id: raw[0] || '',
    school: raw[1] || '',
    type: raw[2] || '',
    cls: raw[3] || '',
    district: raw[4] || '',
    city: raw[5] || '',
    state: raw[6] || '',
    priority: raw[7] || 5,
    contact: raw[8] || '',
    role: raw[9] || 'Activities Director',
    phone: raw[10] || '',
    email: raw[11] || '',
    status: raw[12] || 'Not Started',
    notes: raw[13] || '',
    lat: raw[14] || null,
    lng: raw[15] || null,
    spokenBefore: false,
    contactConfidence: '',
    contactSource: '',
    lastVerified: '',
    manualScore: ''
  };
}

function distanceFromMiddleton(c){
  const HOME_LAT=43.7068;
  const HOME_LNG=-116.6201;

  const lat=Number(c.lat);
  const lng=Number(c.lng);

  if(!lat || !lng || isNaN(lat) || isNaN(lng)) return 9999;

  const R=3958.8;
  const dLat=(lat-HOME_LAT)*Math.PI/180;
  const dLng=(lng-HOME_LNG)*Math.PI/180;

  const a=
    Math.sin(dLat/2)*Math.sin(dLat/2)+
    Math.cos(HOME_LAT*Math.PI/180)*
    Math.cos(lat*Math.PI/180)*
    Math.sin(dLng/2)*Math.sin(dLng/2);

  return R*2*Math.atan2(Math.sqrt(a),Math.sqrt(1-a));
}

function getOutreachScore(c){
  let score=0;
  const miles=distanceFromMiddleton(c);

  // Distance from Middleton, ID is the main driver.
  if(miles<=15)score+=20000;
  else if(miles<=30)score+=18000;
  else if(miles<=50)score+=16000;
  else if(miles<=75)score+=14000;
  else if(miles<=100)score+=12000;
  else if(miles<=150)score+=10000;
  else if(miles<=250)score+=7500;
  else if(miles<=400)score+=5000;
  else if(miles<=700)score+=2500;
  else score+=500;

  // Manual priority can override distance when needed.
  if(c.manualScore && !isNaN(Number(c.manualScore))) score+=Number(c.manualScore)*1000;

  // Contact quality.
  if(c.contact && c.contact.trim())score+=1200;
  if(c.email && c.email.trim())score+=1600;

  if(c.contactConfidence==='VERIFIED')score+=2000;
  else if(c.contactConfidence==='LIKELY')score+=900;
  else if(c.contactConfidence==='FALLBACK')score+=300;

  // Larger schools usually have more budget and assembly infrastructure.
  if(c.cls==='6A')score+=900;
  else if(c.cls==='5A')score+=750;
  else if(c.cls==='4A')score+=550;
  else if(c.cls==='3A')score+=350;

  if(c.spokenBefore)score+=4000;

  // Stable tie-breaker favoring closer schools.
  score += Math.max(0,100-Math.min(100,Math.round(miles)));

  return Math.round(score);
}

var SUPABASE_URL='https://hoyilsqwbdkbxismiatf.supabase.co';
var SUPABASE_ANON_KEY='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhveWlsc3F3YmRrYnhpc21pYXRmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzkxMTM4MjcsImV4cCI6MjA5NDY4OTgyN30.GaAjxWcfmdBCRkSkRuw3Ix1tDqoxNMCHOPWaY6VGg1c';
var supabase=window.supabase.createClient(SUPABASE_URL,SUPABASE_ANON_KEY);
var GOOGLE_CLIENT_ID='1049700318653-1obue381a9u2itjggddkhq6qq4g7ag9b.apps.googleusercontent.com';
var GMAIL_SEND_SCOPE='https://www.googleapis.com/auth/gmail.send https://www.googleapis.com/auth/gmail.readonly';
supabase.auth.onAuthStateChange(function(event){
  if(event==='PASSWORD_RECOVERY'&&typeof showResetPasswordUI==='function'){
    showResetPasswordUI();
  }
});
var SEED_RAW=[];
