function EditSchoolModal({c,onUpdate,onClose}){
  const [f,setF]=useState({
    school:c.school||'',
    type:c.type||'High School',
    cls:c.cls||'',
    district:c.district||'',
    city:c.city||'',
    state:c.state||'',
    priority:c.priority||5,
    contact:c.contact||'',
    role:c.role||'Activities Director',
    phone:c.phone||'',
    email:c.email||'',
    principal:c.principal||'',
    pPhone:c.pPhone||'',
    sca:c.sca||'',
    scaPhone:c.scaPhone||'',
    contactConfidence:c.contactConfidence||'',
    contactSource:c.contactSource||'',
    lastVerified:c.lastVerified||'',
    manualScore:c.manualScore||'',
    lat:c.lat||'',
    lon:c.lon||c.lng||'',
    notes:c.notes||''
  });
  const u=(k,v)=>setF(p=>({...p,[k]:v}));
  function save(){
    if(!f.school.trim()){alert('Organization name is required.');return;}
    const updated={
      ...c,
      ...f,
      cls:cleanClassification(f.cls,f.state),
      priority:Number(f.priority)||5,
      lat:f.lat===''?null:f.lat,
      lon:f.lon===''?null:f.lon,
      lng:f.lon===''?null:f.lon
    };

    // Close the modal immediately so Save behaves like a normal form save.
    // Then update the record. This avoids React keeping the modal visible
    // during the parent state refresh.
    if(typeof onClose==='function') onClose();
    onUpdate(updated);
    showToast('School updated','ti-edit');
  }
  return (
    <div className="modal-overlay" onClick={e=>e.target===e.currentTarget&&onClose()}>
      <div className="modal" style={{width:620}}>
        <div className="modal-head">
          <h3>Edit School</h3>
          <button className="btn sm" onClick={onClose}><i className="ti ti-x"/></button>
        </div>
        <div className="form-grid">
          <div className="form-field full"><label>Organization Name *</label><input value={f.school} onChange={e=>u('school',e.target.value)} /></div>
          <div className="form-field"><label>Type</label><select value={f.type} onChange={e=>u('type',e.target.value)}>{['High School','Middle/Jr High','Elementary','K-12','Business','Church','Conference','Partner / Sponsor','Referral','Other'].map(t=><option key={t}>{t}</option>)}</select></div>
          <div className="form-field"><label>Classification / Size</label><input value={f.cls} onChange={e=>u('cls',e.target.value)} placeholder="6A, 5A, 6-8..."/></div>
          <div className="form-field"><label>District</label><input value={f.district} onChange={e=>u('district',e.target.value)} /></div>
          <div className="form-field"><label>City</label><input value={f.city} onChange={e=>u('city',e.target.value)} /></div>
          <div className="form-field"><label>State</label><input value={f.state} onChange={e=>u('state',e.target.value)} /></div>
          <div className="form-field"><label>Priority</label><select value={f.priority} onChange={e=>u('priority',e.target.value)}>{[1,2,3,4,5].map(n=><option key={n} value={n}>{n}</option>)}</select></div>
          <div className="form-field"><label>Manual Score</label><input value={f.manualScore} onChange={e=>u('manualScore',e.target.value)} placeholder="Optional 0-10"/></div>

          <div className="form-field full"><label>Primary Contact</label><input value={f.contact} onChange={e=>u('contact',e.target.value)} placeholder="Full name"/></div>
          <div className="form-field"><label>Role / Title</label><input value={f.role} onChange={e=>u('role',e.target.value)} /></div>
          <div className="form-field"><label>Phone</label><input value={f.phone} onChange={e=>u('phone',e.target.value)} /></div>
          <div className="form-field full"><label>Email</label><input value={f.email} onChange={e=>u('email',e.target.value)} /></div>

          <div className="form-field"><label>Principal</label><input value={f.principal} onChange={e=>u('principal',e.target.value)} /></div>
          <div className="form-field"><label>Principal Phone</label><input value={f.pPhone} onChange={e=>u('pPhone',e.target.value)} /></div>
          <div className="form-field"><label>SCA / Counselor</label><input value={f.sca} onChange={e=>u('sca',e.target.value)} /></div>
          <div className="form-field"><label>SCA Phone</label><input value={f.scaPhone} onChange={e=>u('scaPhone',e.target.value)} /></div>

          <div className="form-field"><label>Contact Confidence</label><select value={f.contactConfidence} onChange={e=>u('contactConfidence',e.target.value)}><option value="">Blank</option><option value="VERIFIED">VERIFIED</option><option value="LIKELY">LIKELY</option><option value="FALLBACK">FALLBACK</option></select></div>
          <div className="form-field"><label>Last Verified</label><input type="date" value={f.lastVerified} onChange={e=>u('lastVerified',e.target.value)} /></div>
          <div className="form-field full"><label>Contact Source</label><input value={f.contactSource} onChange={e=>u('contactSource',e.target.value)} placeholder="Website, staff directory, IHSAA, etc."/></div>

          <div className="form-field"><label>Latitude</label><input value={f.lat} onChange={e=>u('lat',e.target.value)} placeholder="43.615"/></div>
          <div className="form-field"><label>Longitude</label><input value={f.lon} onChange={e=>u('lon',e.target.value)} placeholder="-116.202"/></div>
          <div className="form-field full"><label>Notes</label><textarea value={f.notes} onChange={e=>u('notes',e.target.value)} /></div>
        </div>
        <div className="modal-footer">
          <button className="btn" onClick={onClose}>Cancel</button>
          <button className="btn primary" onClick={save}><i className="ti ti-device-floppy"/> Save Changes</button>
        </div>
      </div>
    </div>
  );
}

function Pill({status}){
  const s=STATUS_CFG[status]||STATUS_CFG['Not Started'];
  return <span className="pill" style={{background:s.bg,color:s.color,borderColor:s.border}}>{status}</span>;
}
function InfoSentBadge(){
  return <span className="pill" style={{background:'#eff6ff',color:'#1e40af',borderColor:'#bfdbfe'}}>Info sent</span>;
}
function PriBadge({p}){
  const cls=['pri-1','pri-2','pri-3','pri-4','pri-5'][(p||1)-1]||'pri-5';
  const lbl=['6A','5A','4A','3A','2A'][p-1]||'';
  return <span className={'pill '+cls} style={{fontSize:'10px'}}>{lbl}</span>;
}

function schoolContactKey(ct){
  return [(ct.name||'').trim().toLowerCase(),(ct.email||'').trim().toLowerCase()].join('|');
}
function schoolContacts(c,extras=c.extraContacts||[]){
  const primary=(c.contact||c.email)?{name:c.contact||'',role:c.role||'',phone:c.phone||'',email:c.email||'',contactConfidence:c.contactConfidence||'',contactSource:c.contactSource||'',lastVerified:c.lastVerified||'',kind:'main'}:null;
  const all=[primary,c.principal?{name:c.principal,role:'Principal',phone:c.pPhone||'',email:c.principalEmail||'',kind:'principal'}:null,c.sca?{name:c.sca,role:'SCA Advisor',phone:c.scaPhone||'',email:c.scaEmail||'',kind:'sca'}:null,...extras.map((ct,index)=>({...ct,kind:'extra',extraIndex:index}))].filter(Boolean);
  const seen=new Set();
  return all.filter(ct=>{const key=schoolContactKey(ct);if(seen.has(key))return false;seen.add(key);return true;});
}
function promoteSchoolContact(c,ct,extras=c.extraContacts||[]){
  if(ct.kind==='main')return c;
  const old=schoolContacts(c,extras).find(x=>x.kind==='main');
  const remaining=extras.filter((x,i)=>!(ct.kind==='extra'&&i===ct.extraIndex));
  const others=schoolContacts({...c,contact:'',email:''},remaining);
  if(old&&!others.some(x=>schoolContactKey(x)===schoolContactKey(old))){
    const {kind,extraIndex,...saved}=old;remaining.push(saved);
  }
  return {...c,contact:ct.name||'',role:ct.role||'',phone:ct.phone||'',email:ct.email||'',
    contactConfidence:ct.contactConfidence||ct.confidence||(ct.verified===true?'VERIFIED':''),
    contactSource:ct.contactSource||ct.source||'',lastVerified:ct.lastVerified||ct.verifiedAt||'',extraContacts:remaining};
}

function ContactCard({c,isActive,onClick,queueStatus,onToggleQueue,queueBusy}){
  const today=new Date().toISOString().slice(0,10);
  const overdue=c.followUp&&c.followUp<=today&&!['Booked!','Not Interested'].includes(c.status);
  return (
    <div id={'card-'+c.id} className={'c-card'+(isActive?' active':'')} onClick={onClick}>
      <div className="c-card-top">
        <h4>{c.school}{c.spokenBefore&&<span style={{marginLeft:6,fontSize:9,background:'#fef3c7',color:'#92400e',border:'1px solid #fcd34d',borderRadius:3,padding:'1px 5px',fontWeight:700,verticalAlign:'middle'}}>[STAR] SPOKEN</span>}</h4>
        <div style={{display:'flex',alignItems:'center',gap:6,flexWrap:'wrap',justifyContent:'flex-end'}}>
          <Pill status={c.status}/>
          {c.infoSent===true&&<InfoSentBadge/>}
        </div>
      </div>
      <div className="c-card-meta">
        <span className="badge">{c.type}</span>
        <span className="badge">{c.city}{c.state?`, ${c.state}`:''}</span>
        <PriBadge p={c.priority}/>
        {overdue&&<span className="fup-tag"><i className="ti ti-bell" style={{fontSize:10}}/> Follow-up due</span>}
      </div>
      {(c.contact||c.email)&&<div className="c-card-contact" style={{flexWrap:'wrap'}}><i className="ti ti-user" style={{fontSize:13,color:'var(--text-light)'}}/><strong>{c.contact||c.email}</strong> · {c.role} <span className="badge">Main contact</span>{c.contactConfidence==='VERIFIED'&&<span className="badge" style={{color:'var(--accent)',fontWeight:700}}>Verified</span>}</div>}
      {(c.email||c.phone)&&<div style={{fontSize:12,color:'var(--text-muted)',marginTop:5,overflowWrap:'anywhere'}}>{[c.email,c.phone].filter(Boolean).join(' · ')}</div>}
      <label onClick={e=>e.stopPropagation()} style={{display:'flex',alignItems:'center',gap:7,marginTop:9,fontSize:12,fontWeight:600,cursor:'pointer'}} title="Approves the reviewed email for the sending schedule.">
        <input type="checkbox" checked={['ready','scheduled'].includes(queueStatus)} disabled={queueBusy||queueStatus==='sending'||queueStatus==='sent'} onChange={e=>onToggleQueue(c,e.target.checked)}/>
        Ready to Send {queueStatus==='scheduled'?'(scheduled)':queueStatus==='held'?'(held)':queueStatus==='sending'?'(sending)':queueStatus==='sent'?'(sent)':''}
      </label>
    </div>
  );
}

function ProspectNotes({value,onChange}){
  const ref=useRef(null);
  React.useLayoutEffect(()=>{
    const el=ref.current;
    if(!el)return;
    function resize(){
      el.style.height='auto';
      el.style.height=el.scrollHeight+el.offsetHeight-el.clientHeight+'px';
    }
    resize();
    let width=el.getBoundingClientRect().width;
    const observer=new ResizeObserver(()=>{
      const nextWidth=el.getBoundingClientRect().width;
      if(nextWidth!==width){width=nextWidth;resize();}
    });
    observer.observe(el);
    return ()=>observer.disconnect();
  },[value]);
  return <textarea ref={ref} className="field-ta" style={{overflow:'hidden',resize:'none'}} value={value||''} onChange={onChange} placeholder="Add notes..."/>;
}

function DetailPanel({c,onUpdate,onClose,unified=false}){
  const [tab,setTab]=useState(unified?'contacts':'track');
  const [spokenBefore,setSpokenBefore]=useState(c.spokenBefore||false);
  const [extraContacts,setExtraContacts]=useState(c.extraContacts||[]);
  const [newContact,setNewContact]=useState({name:'',role:'AD',phone:'',email:''});
  const [showAddContact,setShowAddContact]=useState(false);
  const [showEditSchool,setShowEditSchool]=useState(false);
  const [status,setStatus]=useState(c.status);
  const [fee,setFee]=useState(c.fee||'');
  const [expenses,setExpenses]=useState(c.expenses||'');
  const [students,setStudents]=useState(c.students||'');
  const [payStatus,setPayStatus]=useState(c.payStatus||'Not Invoiced');
  const [gigDate,setGigDate]=useState(c.gigDate||'');
  const [notes,setNotes]=useState(c.notes);
  const [followUp,setFollowUp]=useState(c.followUp||'');
  const [contacted,setContacted]=useState(c.contacted||'');
  const [logNote,setLogNote]=useState('');
  const [logType,setLogType]=useState('Call');
  const [tplType,setTplType]=useState('initial');
  const [copied,setCopied]=useState(false);
  const [sending,setSending]=useState(false);
  const [sent,setSent]=useState(false);
  const [sendErr,setSendErr]=useState('');

  useEffect(()=>{
    setStatus(c.status);setNotes(c.notes);
    setFollowUp(c.followUp||'');setContacted(c.contacted||'');
    setTab(unified?'contacts':'track');setCopied(false);setShowEditSchool(false);
  },[c.id]);

  function save(){onUpdate({...c,status,notes,followUp,contacted,spokenBefore,fee,expenses,students,payStatus,gigDate,extraContacts});showToast('Changes recorded; check cloud save status');}
  function addLog(){
    if(!logNote.trim())return;
    const entry={date:CRMCommand.day(new Date()),type:logType,note:logNote.trim()};
    onUpdate({...c,status,notes,followUp,contacted,command:{...c.command,...({'Reply':{stage:'Replied'},'Sales conversation':{stage:'Conversation'},'Pricing request':{pricingRequested:true},'Proposal sent':{stage:'Pricing / Proposal',proposalSentOn:entry.date}}[logType]||{})},log:[entry,...(c.log||[])]});
    setLogNote('');showToast('Activity logged');
  }

  const [draft,setDraft]=useState(()=>buildEmailTemplate(c,'initial'));
  const tpl=draft;
  const st=STATUS_CFG[status]||STATUS_CFG['Not Started'];

  function copyEmail(){
    navigator.clipboard.writeText(`Subject: ${tpl.subject}\n\n${tpl.body}`).then(()=>{
      setCopied(true);showToast('Copied to clipboard','ti-clipboard-check');
      setTimeout(()=>setCopied(false),2000);
    });
  }
  function openMailto(){
    if(tplType==='followup'){setSendErr('Use Send via Gmail to preserve and verify the original conversation.');return;}
    const uri=`mailto:${c.email}?subject=${encodeURIComponent(tpl.subject)}&body=${encodeURIComponent(tpl.body)}`;
    window.open(uri);
  }
  function sendGmail(){
    if(!tpl.subject.trim()||!tpl.body.trim()){setSendErr('Enter a subject and message.');return;}
    if(/\[[^\]]*(?:here|insert|link)[^\]]*\]/i.test(tpl.body)){setSendErr('Replace the placeholder before sending.');return;}
    if(!window.confirm('Send this message to '+c.email+'?'))return;
    setSendErr('');setSending(true);
    if(tplType==='followup'){
      CRMThreadedFollowups.send({...c,status},tpl.body,_gmailAccessToken,supabase,window._supabaseUser?.id).then(async message=>{
        setSending(false);setSent(true);setFollowUp('');
        if(window.crmPersistence){const contacts=await window.crmPersistence.load();window.dispatchEvent(new CustomEvent('crm-synced',{detail:contacts}));}
        showToast('Follow-up sent in original Gmail conversation','ti-send');
      }).catch(err=>{setSending(false);setSendErr(err.message||'Follow-up held for review.');});
      return;
    }
    sendGmailMessage(c.email,tpl.subject,tpl.body).then((message)=>{
      setSending(false);setSent(true);
      const today=CRMCommand.day(new Date());
      const entry={date:today,type:'Email',activity:CRMCommand.emails(CRMCommand.normalize(c)).length?'follow_up':'first_contact',note:`Sent "${tpl.subject}" via Gmail`,gmailMessageId:message.id,gmailThreadId:message.threadId,timestamp:new Date().toISOString(),recipient:c.email};
      const advanceStatus=['Not Started','Left Voicemail'].includes(status);
      const newStatus=advanceStatus?'Emailed':status;
      const newFollowUp=(advanceStatus&&!followUp)?new Date(Date.now()+7*24*60*60*1000).toISOString().slice(0,10):followUp;
      if(advanceStatus)setStatus(newStatus);
      setContacted(today);
      setFollowUp(newFollowUp);
      onUpdate({...c,status:newStatus,notes,followUp:newFollowUp,contacted:today,log:[entry,...(c.log||[])]});
      showToast('Email sent via Gmail','ti-send');
      setTimeout(()=>setSent(false),2000);
    }).catch(err=>{
      setSending(false);setSendErr(err.message||'Failed to send.');
    });
  }

  return (
    <div className="detail-area">
      <div className="det-head">
        <div className="det-head-top">
          <h3>{c.school}</h3>
            <button className="btn sm" onClick={()=>setShowEditSchool(true)}><i className="ti ti-edit"/>Edit School</button>
          <label style={{display:'flex',alignItems:'center',gap:6,cursor:'pointer',fontSize:11,color:'#92400e',fontWeight:600,background:'#fef3c7',padding:'3px 8px',borderRadius:4,border:'1px solid #fcd34d'}}><input type="checkbox" checked={spokenBefore} onChange={e=>{const v=e.target.checked;setSpokenBefore(v);onUpdate({...c,status,notes,followUp,contacted,spokenBefore:v,fee,expenses,students,payStatus,gigDate});}}/> [STAR] Spoken Here Before</label>
          <button className="btn sm" onClick={onClose}><i className="ti ti-x"/></button>
        </div>
        <div className="det-head-meta">
          <span className="badge">{c.type}</span>
          <span className="badge">{c.city}{c.state?`, ${c.state}`:''}</span>
          <span className="badge">{c.cls}</span>
          <span className="badge">{c.district}</span>
          {c.infoSent===true&&<InfoSentBadge/>}
        </div>
      </div>
      <div className="det-tabs">
        {(unified?[['contacts','ti-users','Contacts']]:[['track','ti-chart-bar','Track'],['contacts','ti-users','Contacts'],['finance','ti-currency-dollar','Finance'],['email','ti-mail','Email']]).map(([v,ic,lb])=>(
          <button key={v} className={'det-tab'+(tab===v?' active':'')} onClick={()=>setTab(v)}>
            <i className={'ti '+ic} style={{marginRight:4,fontSize:13,verticalAlign:-2}}/>{lb}
          </button>
        ))}
      </div>
      {showEditSchool&&<EditSchoolModal c={c} onUpdate={onUpdate} onClose={()=>setShowEditSchool(false)}/>}
      <div className="detail-inner">
        {tab==='track'&&<>
          <div className="det-sect">
            <h5>Status & Tracking</h5>
            <div className="field-group">
              <label style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:8}}>Status{c.infoSent===true&&<InfoSentBadge/>}</label>
              <select className="status-sel" value={CRMSalesModel.stageOf(c)} onChange={e=>{const next=CRMSalesModel.withStage(c,e.target.value);setStatus(next.status);onUpdate(next);}} style={{background:st.bg,color:st.color,borderColor:st.border}}>
                {[...CRMSalesModel.stages,'Won','Lost','Deferred'].map(s=><option key={s} value={s}>{CRMSalesModel.labels[s]}</option>)}
              </select>
            </div>
            <div className="field-group">
              <label>Date Contacted</label>
              <input type="date" className="field-inp" value={contacted} onChange={e=>setContacted(e.target.value)}/>
            </div>
            <div className="field-group">
              <label>Follow-up Date</label>
              <input type="date" className="field-inp" value={followUp} onChange={e=>setFollowUp(e.target.value)}/>
            </div>
            <div className="field-group">
              <label>Notes</label>
              <ProspectNotes value={notes} onChange={e=>setNotes(e.target.value)}/>
            </div>
            <button className="btn primary" style={{width:'100%',justifyContent:'center'}} onClick={save}>
              <i className="ti ti-device-floppy"/> Save Changes
            </button>
          </div>
          <div className="det-sect">
            <h5>Activity Log</h5>
            <div className="log-input-row">
              <select className="log-type-sel" value={logType} onChange={e=>setLogType(e.target.value)}>
                {['Call','Email','Meeting','Note','Reply','Sales conversation','Pricing request','Proposal sent'].map(t=><option key={t}>{t}</option>)}
              </select>
              <input className="log-inp" placeholder="What happened?..." value={logNote} onChange={e=>setLogNote(e.target.value)} onKeyDown={e=>e.key==='Enter'&&addLog()}/>
              <button className="btn sm" onClick={addLog}>Add</button>
            </div>
            {(c.log||[]).map((l,i)=>(
              <div className="log-item" key={i}>
                <div className="log-date"><span className="log-type">{l.type}</span>{l.date}</div>
                <div className="log-note">{l.note}</div>
              </div>
            ))}
            {!(c.log||[]).length&&<p style={{fontSize:11,color:'var(--text-light)',fontStyle:'italic'}}>No activity logged yet.</p>}
          </div>
        </>}

        {tab==='contacts'&&<>
          <div className="det-sect">
            {unified&&<div style={{display:'flex',alignItems:'center',gap:6,marginBottom:10,flexWrap:'wrap'}}><Pill status={c.status}/>{c.infoSent===true&&<InfoSentBadge/>}</div>}
            <h5>Contacts</h5>
            {schoolContacts(c,extraContacts).map(function(ct,i){return (
              <div key={i} style={{background:'var(--bg)',borderRadius:8,padding:'10px 12px',marginBottom:8,border:'1px solid var(--border)'}}>
                <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start'}}>
                  <div style={{flex:1}}>
                    <div style={{fontWeight:600,fontSize:13}}>{ct.name}</div>
                    <div style={{fontSize:11,color:'var(--accent)',marginBottom:4}}>{ct.role}</div>
                    {ct.phone&&<div style={{fontSize:12,marginBottom:2}}><a href={'tel:'+ct.phone} style={{color:'var(--text)'}}>{ct.phone}</a></div>}
                    {ct.email&&<div style={{fontSize:12,wordBreak:'break-all'}}><a href={'mailto:'+ct.email} style={{color:'var(--accent)'}}>{ct.email}</a></div>}
                  </div>
                  <div style={{display:'flex',gap:6,flexWrap:'wrap',justifyContent:'flex-end'}}>
                    {(ct.contactConfidence||ct.confidence)==='VERIFIED'||ct.verified===true?<span className="badge" style={{color:'var(--accent)'}}>Verified</span>:null}
                    <label style={{display:'flex',alignItems:'center',gap:5,fontSize:12,cursor:'pointer'}}><input type="checkbox" checked={ct.kind==='main'} disabled={ct.kind==='main'} onChange={e=>{if(!e.target.checked)return;
                      const updated=promoteSchoolContact({...c,status,notes,followUp,contacted,spokenBefore,fee,expenses,students,payStatus,gigDate},ct,extraContacts);
                      setExtraContacts(updated.extraContacts);onUpdate(updated);showToast('Main contact updated; check cloud save status');
                    }}/> Main contact</label>
                    {ct.kind==='extra'&&<button aria-label={'Remove '+ct.name} onClick={()=>{const ec=extraContacts.filter((x,index)=>index!==ct.extraIndex);setExtraContacts(ec);onUpdate({...c,status,notes,followUp,contacted,spokenBefore,fee,expenses,students,payStatus,gigDate,extraContacts:ec});}} style={{background:'none',border:'none',cursor:'pointer',color:'#ef4444',fontSize:16,padding:'0 4px'}}>x</button>}
                  </div>
                </div>
              </div>
            );})}
            <button onClick={function(){setShowAddContact(function(v){return !v;});}} style={{width:'100%',padding:'8px',borderRadius:6,border:'1px dashed var(--border)',background:'transparent',color:'var(--accent)',cursor:'pointer',fontSize:12,fontWeight:600,marginTop:4}}>
              + Add Contact
            </button>
            {showAddContact&&<div style={{marginTop:10,padding:'12px',background:'var(--bg)',borderRadius:8,border:'1px solid var(--border)'}}>
              <div style={{fontSize:12,fontWeight:600,marginBottom:8,color:'var(--text)'}}>New Contact</div>
              <input className="inp" placeholder="Name" value={newContact.name} onChange={function(e){setNewContact(function(p){return {...p,name:e.target.value};});}} style={{marginBottom:6}}/>
              <select className="sel" style={{width:'100%',marginBottom:6}} value={newContact.role} onChange={function(e){setNewContact(function(p){return {...p,role:e.target.value};});}}>
                {['Activities Director','Principal','Vice Principal','Counselor','SCA Advisor','Athletic Director','Other'].map(function(r){return <option key={r}>{r}</option>;})}
              </select>
              <input className="inp" placeholder="Phone" value={newContact.phone} onChange={function(e){setNewContact(function(p){return {...p,phone:e.target.value};});}} style={{marginBottom:6}}/>
              <input className="inp" placeholder="Email" value={newContact.email} onChange={function(e){setNewContact(function(p){return {...p,email:e.target.value};});}} style={{marginBottom:8}}/>
              <div style={{display:'flex',gap:6}}>
                <button className="btn primary" style={{flex:1}} onClick={function(){if(!newContact.name.trim())return;var ec=[...extraContacts,{...newContact}];setExtraContacts(ec);setNewContact({name:'',role:'AD',phone:'',email:''});setShowAddContact(false);onUpdate({...c,status,notes,followUp,contacted,spokenBefore,fee,expenses,students,payStatus,gigDate,extraContacts:ec});}}>Save</button>
                <button className="btn" style={{flex:1}} onClick={function(){setShowAddContact(false);}}>Cancel</button>
              </div>
            </div>}
          </div>
        </>}

        {tab==='finance'&&<div className="det-sect"><h5>Booking Financials</h5><div className="field-group"><label>Gig Date</label><input type="date" className="inp" value={gigDate} onChange={e=>setGigDate(e.target.value)}/></div><div className="field-group"><label>Fee Charged ($)</label><input type="number" className="inp" placeholder="0.00" value={fee} onChange={e=>setFee(e.target.value)}/></div><div className="field-group"><label>Expenses ($)</label><input type="number" className="inp" placeholder="Travel, hotel, meals..." value={expenses} onChange={e=>setExpenses(e.target.value)}/></div><div className="field-group"><label>Fee Less Expenses</label><div style={{padding:'8px 12px',background:'var(--bg)',borderRadius:'var(--radius)',fontWeight:700,fontSize:15}}>${(parseFloat(fee||0)-parseFloat(expenses||0)).toFixed(2)}</div></div><div className="field-group"><label>Students in Room</label><input type="number" className="inp" placeholder="Attendance" value={students} onChange={e=>setStudents(e.target.value)}/></div>{fee&&students&&parseFloat(students)>0&&<div className="field-group"><label>Cost Per Student</label><div style={{padding:'8px 12px',background:'#f0fdf4',borderRadius:'var(--radius)',fontWeight:700,color:'#166534',fontSize:15}}>${(parseFloat(fee||0)/parseFloat(students||1)).toFixed(2)} per student</div></div>}<div className="field-group"><label>Payment Status</label><select className="sel" style={{width:'100%'}} value={payStatus} onChange={e=>setPayStatus(e.target.value)}>{['Not Invoiced','Invoiced','Received','Overdue'].map(function(s){return <option key={s}>{({'Not Started':'Not contacted','Left Voicemail':'Contacted',Emailed:'Contacted (emailed)','In Discussion':'In conversation','Quote Sent':'Proposal sent','Booked!':'Booked'})[s]||s}</option>;})}</select></div><button className="btn primary" style={{width:'100%',marginTop:8}} onClick={save}>Save Financials</button></div>}
        {tab==='email'&&<>
          <div className="tpl-picker">
            {[['initial','First Outreach'],['followup','Follow-up'],['booked','Booking Confirm']].map(([v,l])=>(
              <button key={v} className={'tpl-btn'+(tplType===v?' active':'')} onClick={()=>{setTplType(v);setDraft(buildEmailTemplate(c,v));setCopied(false);setSent(false);}}>{l}</button>
            ))}
          </div>
          <label>Subject<input className="inp" value={draft.subject} onChange={e=>setDraft({...draft,subject:e.target.value})}/></label>
          <label>Message<textarea className="inp" style={{minHeight:300}} value={draft.body} onChange={e=>setDraft({...draft,body:e.target.value})}/></label>
          <div className="email-actions">
            <button className="btn sm" style={{flex:1,justifyContent:'center'}} onClick={copyEmail}>
              <i className={'ti '+(copied?'ti-check':'ti-copy')}/>{copied?'Copied!':'Copy All'}
            </button>
            {c.email&&<button className="btn sm" style={{flex:1,justifyContent:'center'}} onClick={openMailto}>
              <i className="ti ti-mail"/> Open in Mail
            </button>}
            {c.email&&<button className="btn sm primary" style={{flex:1,justifyContent:'center'}} disabled={sending} onClick={isGmailConnected()?sendGmail:connectGmail}>
              <i className={'ti '+(sending?'ti-loader-2':sent?'ti-check':'ti-send')}/>{sending?'Sending...':sent?'Sent!':isGmailConnected()?'Send via Gmail':'Connect Gmail to Send'}
            </button>}
          </div>
          {!c.email&&<p style={{fontSize:11,color:'var(--text-muted)',marginTop:8,fontStyle:'italic'}}>Add email address in Contacts tab to enable sending.</p>}
          {sendErr&&<p style={{fontSize:11,color:'#dc2626',marginTop:8}}>{sendErr}</p>}
        </>}
      </div>
    </div>
  );
}

function AddModal({onSave,onClose}){
  const [f,setF]=useState({school:'',type:'High School',cls:'6A',district:'',city:'',state:'ID',priority:1,contact:'',role:'Activities Director',phone:'',email:'',principal:'',pPhone:'',sca:'',scaPhone:'',status:'Not Started',notes:'',followUp:'',contacted:'',log:[]});
  const u=(k,v)=>setF(p=>({...p,[k]:v}));
  function save(){
    if(!f.school.trim()){alert('Organization name is required.');return;}
    onSave({...f,id:'c-'+Date.now(),command:{createdAt:new Date().toISOString(),market:({'Business':'Businesses / Organizations','Church':'Churches','Conference':'Conferences / Associations','Partner / Sponsor':'Partners / Sponsors','Referral':'Referrals'}[f.type]||'Schools')}});
    showToast('Prospect added!','ti-building-school');
  }
  return (
    <div className="modal-overlay" onClick={e=>e.target===e.currentTarget&&onClose()}>
      <div className="modal">
        <div className="modal-head">
          <h3>Add Prospect / Relationship</h3>
          <button className="btn sm" onClick={onClose}><i className="ti ti-x"/></button>
        </div>
        <div className="form-grid">
          <div className="form-field full"><label>Organization Name *</label><input value={f.school} onChange={e=>u('school',e.target.value)} placeholder="School name"/></div>
          <div className="form-field"><label>Type</label><select value={f.type} onChange={e=>u('type',e.target.value)}>{['High School','Middle/Jr High','Elementary','Business','Church','Conference','Partner / Sponsor','Referral'].map(t=><option key={t}>{t}</option>)}</select></div>
          <div className="form-field"><label>Classification</label><input value={f.cls} onChange={e=>u('cls',e.target.value)} placeholder="6A, 5A, 6-8..."/></div>
          <div className="form-field"><label>District</label><input value={f.district} onChange={e=>u('district',e.target.value)} placeholder="Boise SD"/></div>
          <div className="form-field"><label>City</label><input value={f.city} onChange={e=>u('city',e.target.value)} placeholder="Boise"/></div>
          <div className="form-field"><label>State</label><input value={f.state||''} onChange={e=>u('state',e.target.value)} placeholder="ID"/></div>
          <div className="form-field"><label>Priority</label><select value={f.priority} onChange={e=>u('priority',+e.target.value)}>{[1,2,3,4,5].map(n=><option key={n} value={n}>{n}  -  {['6A Top','5A High','4A Med','3A Lower','2A-1A'][n-1]}</option>)}</select></div>
          <div className="form-field"><label>Primary Contact</label><input value={f.contact} onChange={e=>u('contact',e.target.value)} placeholder="Full name"/></div>
          <div className="form-field"><label>Role</label><input value={f.role} onChange={e=>u('role',e.target.value)} placeholder="Activities Director"/></div>
          <div className="form-field"><label>Phone</label><input value={f.phone} onChange={e=>u('phone',e.target.value)} placeholder="208-000-0000"/></div>
          <div className="form-field"><label>Email</label><input value={f.email} onChange={e=>u('email',e.target.value)} placeholder="name@district.org"/></div>
          <div className="form-field"><label>Principal</label><input value={f.principal} onChange={e=>u('principal',e.target.value)} placeholder="Name"/></div>
          <div className="form-field"><label>Principal Phone</label><input value={f.pPhone} onChange={e=>u('pPhone',e.target.value)} placeholder="208-000-0000"/></div>
          <div className="form-field full"><label>Notes</label><textarea value={f.notes} onChange={e=>u('notes',e.target.value)} placeholder="Any notes..."/></div>
        </div>
        <div className="modal-footer">
          <button className="btn" onClick={onClose}>Cancel</button>
          <button className="btn primary" onClick={save}><i className="ti ti-plus"/> Add Prospect</button>
        </div>
      </div>
    </div>
  );
}
