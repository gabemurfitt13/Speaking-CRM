
const {useState,useEffect,useRef,useCallback,useMemo}=React;
const STATUS_CFG={
  'Contacted':{bg:'#eff6ff',color:'#1e40af',border:'#bfdbfe',bar:'#3b82f6'},
  'Not Started':{bg:'#f3f4f6',color:'#374151',border:'#d1d5db',bar:'#9ca3af'},
  'Left Voicemail':{bg:'#fffbeb',color:'#92400e',border:'#fcd34d',bar:'#f59e0b'},
  'Emailed':{bg:'#eff6ff',color:'#1e40af',border:'#bfdbfe',bar:'#3b82f6'},
  'Quote Sent':{bg:'#eff7f2',color:'#006633',border:'#a7d3ba',bar:'#007a3d'},
  'In Discussion':{bg:'#f5f3ff',color:'#5b21b6',border:'#ddd6fe',bar:'#8b5cf6'},
  'Booked!':{bg:'#f0fdf4',color:'#166534',border:'#bbf7d0',bar:'#22c55e'},
  'Not Interested':{bg:'#fef2f2',color:'#991b1b',border:'#fecaca',bar:'#ef4444'},
  'Try Next Year':{bg:'#fff7ed',color:'#9a3412',border:'#fdba74',bar:'#f97316'},
};
const STATUSES=Object.keys(STATUS_CFG);

function normalizeStatus(status){
  if(!status || status==='Not Contacted') return 'Not Started';
  return STATUS_CFG[status] ? status : 'Not Started';
}

function cleanClassification(cls,state){
  const v=(cls||'').trim();
  const st=(state||'').trim().toUpperCase();
  const stateCodes=new Set(['AL','AK','AZ','AR','CA','CO','CT','DE','FL','GA','HI','ID','IL','IN','IA','KS','KY','LA','ME','MD','MA','MI','MN','MS','MO','MT','NE','NV','NH','NJ','NM','NY','NC','ND','OH','OK','OR','PA','RI','SC','SD','TN','TX','UT','VT','VA','WA','WV','WI','WY','DC']);
  if(stateCodes.has(v.toUpperCase()) || (st && v.toUpperCase()===st)) return '';
  return v;
}

function isReachedOut(c){
  return normalizeStatus(c.status) !== 'Not Started';
}

function showToast(msg,icon='ti-check'){
  const t=document.getElementById('toast');
  t.innerHTML=`<i class="ti ${icon}"></i>${msg}`;
  t.classList.add('show');
  setTimeout(()=>t.classList.remove('show'),2400);
}

function exportData(contacts){
  const payload={version:1,exported:new Date().toISOString(),contacts};
  const blob=new Blob([JSON.stringify(payload,null,2)],{type:'application/json'});
  const url=URL.createObjectURL(blob);
  const a=document.createElement('a');
  a.href=url;
  a.download=`gabe-crm-backup-${new Date().toISOString().slice(0,10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
  showToast('Backup downloaded','ti-download');
}
