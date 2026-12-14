function relationshipScore(c) {
  let score = 0;
  if (c.spokenBefore) score += 50;
  if (c.status === 'Booked!') score += 40;
  if (c.status === 'In Discussion') score += 25;
  if (c.status === 'Emailed') score += 10;
  if (c.status === 'Left Voicemail') score += 8;
  if (c.followUp) score += 10;
  if (c.notes && c.notes.trim()) score += 5;
  if (c.email) score += 3;
  if (c.contact) score += 3;
  if (c.status === 'Not Interested') score -= 50;
  return score;
}


function App(){
  const [contacts,setContacts]=useState([]);
  const [view,setView]=useState('dashboard');
  const [mobileMenu,setMobileMenu]=useState(false);
  const [selected,setSelected]=useState(null);
  const [showAdd,setShowAdd]=useState(false);
  const [search,setSearch]=useState('');
  const [statusF,setStatusF]=useState('All');
  const [typeF,setTypeF]=useState('All');
  const [stateF,setStateF]=useState('All');
  const [districtF,setDistrictF]=useState('All');
  const [spokenFilter,setSpokenFilter]=useState(false);
  const [loaded,setLoaded]=useState(false);
  const [gmailConnected,setGmailConnected]=useState(false);
  const [prospectPage,setProspectPage]=useState(0);
  const [schoolQueue,setSchoolQueue]=useState({});
  const [queueBusyIds,setQueueBusyIds]=useState({});
  const [followupQueue,setFollowupQueue]=useState({});
  useEffect(()=>{const synced=e=>{setSchoolQueue(current=>({...current,...Object.fromEntries((e.detail||[]).filter(r=>r.kind==='initial').map(r=>[String(r.school_id),r.status]))}));setFollowupQueue(current=>({...current,...Object.fromEntries((e.detail||[]).filter(r=>r.kind==='follow_up').map(r=>[String(r.school_id),r.status]))}));};window.addEventListener('crm-queue-synced',synced);return()=>window.removeEventListener('crm-queue-synced',synced);},[]);
  useEffect(()=>{
    if(!loaded||!window._supabaseUser?.id)return;
    let active=true;
    supabase.from('outreach_queue').select('school_id,status,kind').eq('user_id',window._supabaseUser.id).limit(2000).then(({data,error})=>{
      if(error){console.warn('Queue status unavailable:',error.message);return;}
      if(active){setSchoolQueue(Object.fromEntries((data||[]).filter(r=>r.kind==='initial').map(r=>[String(r.school_id),r.status])));setFollowupQueue(Object.fromEntries((data||[]).filter(r=>r.kind==='follow_up').map(r=>[String(r.school_id),r.status])));}
    });
    return ()=>{active=false;};
  },[loaded,view]);
  async function toggleSchoolQueue(c,checked,kind='initial'){
    const key=String(c.id);
    if(queueBusyIds[key])return;
    if(!window._supabaseUser?.id){alert('Sign in before updating the queue.');return;}
    setQueueBusyIds(v=>({...v,[key]:true}));
    try{
      const uid=window._supabaseUser.id;
      const {data:progress,error:progressError}=await supabase.from('progress').select('school_id,email,status,notes,last_verified,contact_confidence,contact_source,log').eq('user_id',uid).eq('school_id',key).maybeSingle();
      if(progressError)throw progressError;
      if(!progress)throw Error('This school has no saved CRM record. Save it before queueing.');
      const {data:existing,error:existingError}=await supabase.from('outreach_queue').select('*').eq('user_id',uid).eq('school_id',key).eq('kind',kind).maybeSingle();
      if(existingError)throw existingError;
      if(existing&&['sending','sent'].includes(existing.status))throw Error('This outreach is already sending or sent.');
      if(kind==='follow_up'&&!existing)throw Error('No prepared follow-up exists yet. Prepare and verify its original Gmail conversation in Command Center first.');
      if(checked&&kind==='initial'){
        if(!progress.email||!['high','verified'].includes(String(progress.contact_confidence||'').toLowerCase())||!progress.last_verified||!progress.contact_source)throw Error('Verify the main contact email and verification date before queueing.');
        if(String(progress.email).toLowerCase()!==String(c.email||'').toLowerCase())throw Error('The saved contact email differs from this card. Refresh before queueing.');
        if(/not interested|do not contact|booked|opt.?out|unsubscribe/i.test(String(progress.status||'')+' '+String(progress.notes||'')))throw Error('This prospect has a hold, opt-out or booking flag.');
        if(/contacted|emailed|follow.up|booked/i.test(String(progress.status||''))||(Array.isArray(progress.log)&&progress.log.some(x=>/sent|emailed/i.test(String(x.type||'')))))throw Error('Prior outreach is recorded. Initial outreach cannot be queued again.');
        if(!existing||!existing.approved_subject||!existing.approved_body){
          const firstName=String(c.contact||'').trim().split(' ')[0]||'there';
          const subject=existing?.approved_subject||'quick question';
          const body=existing?.approved_body||['Hi '+firstName+',','','Who is the best person to contact about booking a guest speaker at '+c.school+'?','','Thanks,','Gabe Murfitt','gabemurfitt.com'].join('\n');
          const payload={approved_subject:subject,approved_body:body,verified_email:progress.email,status:'held',hold_reason:'Review the draft before approval',updated_at:new Date().toISOString()};
          const request=existing?supabase.from('outreach_queue').update(payload).eq('id',existing.id).eq('user_id',uid).eq('status',existing.status):supabase.from('outreach_queue').insert({...payload,user_id:uid,school_id:key,kind:'initial'});
          const created=await request.select('*').maybeSingle();
          if(created.error)throw created.error;
          if(!created.data)throw Error('Queue item changed. Refresh and retry.');
          setSchoolQueue(v=>({...v,[key]:'held'}));
          window.crmQueueRequestedSchool=key;setView('dashboard');
          showToast('Review the draft, then save and mark ready.');
          return;
        }
        if(String(existing.verified_email||'').toLowerCase()!==String(progress.email).toLowerCase())throw Error('The approved draft recipient does not match the verified email.');
      }
      if(!existing)throw Error('Add this school to the Outreach Queue and review its draft first.');
      const {data:reviewed,error}=await supabase.rpc('review_outreach_queue',{queue_id:existing.id,expected_status:existing.status,reviewed_subject:existing.approved_subject,reviewed_body:existing.approved_body,reviewed_recipient:existing.verified_email,mark_ready:checked});
      const updated=Array.isArray(reviewed)?reviewed[0]:reviewed;
      if(error)throw error;
      if(!updated)throw Error('Queue item changed. Refresh and try again.');
      (kind==='follow_up'?setFollowupQueue:setSchoolQueue)(v=>({...v,[key]:updated.status}));showToast(checked?(updated.status==='scheduled'?'Approved for its scheduled date':'Approved and ready for the sending schedule'):'Outreach paused');
    }catch(e){alert('Queue update failed: '+(e.message||e));}
    finally{setQueueBusyIds(v=>({...v,[key]:false}));}
  }
  const [followupPage,setFollowupPage]=useState(0);
  useEffect(()=>{setProspectPage(0);},[search,statusF,typeF,stateF,districtF,spokenFilter]);
  const pageSize=50;
  function pageControls(total,page,setPage){
    if(total<=pageSize)return null;
    const last=Math.max(0,Math.ceil(total/pageSize)-1);
    const current=Math.min(page,last);
    return <div style={{display:'flex',alignItems:'center',justifyContent:'center',gap:12,padding:12}}>
      <button className="btn" disabled={current===0} onClick={()=>setPage(current-1)}>Previous</button>
      <span>{current*pageSize+1}–{Math.min((current+1)*pageSize,total)} of {total}</span>
      <button className="btn" disabled={current===last} onClick={()=>setPage(current+1)}>Next</button>
    </div>;
  }
  function pageRecords(records,page){
    const current=Math.min(page,Math.max(0,Math.ceil(records.length/pageSize)-1));
    return records.slice(current*pageSize,(current+1)*pageSize);
  }

  useEffect(()=>{
    _gmailOnConnectChange=setGmailConnected;
    return ()=>{_gmailOnConnectChange=null;};
  },[]);

  useEffect(()=>{
    function onSynced(e){
      const migrated=(e.detail||[]).map(c=>({...c,state:c.state||'ID',status:normalizeStatus(c.status),cls:cleanClassification(c.cls,c.state||'ID')}));
      setContacts(migrated);setLoaded(true);
    }
    if(window.crmInitialContacts)onSynced({detail:window.crmInitialContacts});
    window.addEventListener('crm-synced',onSynced);
    return ()=>window.removeEventListener('crm-synced',onSynced);
  },[]);

  useEffect(()=>{
    // Import file handler
    var _impEl=document.getElementById('import-file');if(_impEl)_impEl.addEventListener('change',function(e){
      const file=e.target.files[0];
      if(!file)return;
      const reader=new FileReader();
      reader.onload=function(ev){
        try{
          const parsed=JSON.parse(ev.target.result);
          const data=parsed.contacts||parsed;
          if(!Array.isArray(data)||data.some(c=>!c||typeof c!=='object'||!c.id||!c.school)||new Set(data.map(c=>String(c.id))).size!==data.length)throw new Error('Invalid or duplicate school records');
          if(window.confirm(`Import ${data.length} schools? Matching school records will be replaced. Other schools will be retained.`)){
            setContacts(current=>{const map=new Map(current.map(c=>[String(c.id),c]));data.forEach(c=>map.set(String(c.id),{...c,id:String(c.id),status:normalizeStatus(c.status)}));return [...map.values()];});
            showToast(`Imported ${data.length} schools`,'ti-upload');
          }
        }catch{showToast('Import failed  --  invalid file','ti-alert-circle');}
      };
      reader.readAsText(file);
      e.target.value='';
    });
  },[]);

  useEffect(()=>{
    if(!loaded)return;
    try{if(window.crmPersistence){window.crmPersistence.save(contacts);window.crmPersistence.flush();}}catch(e){console.error('Local save failed:',e.message);}
  },[contacts,loaded]);

  function updateContact(updated){const previous=contacts.find(c=>c.id===updated.id)||{};if(updated.infoSent===undefined&&previous.infoSent!==undefined)updated={...updated,infoSent:previous.infoSent};if(updated.status==='Try Next Year'&&(!updated.followUp||updated.followUp<=CRMCommand.day(new Date()))){const due=window.prompt('When should this school return to Activities? (YYYY-MM-DD)',(new Date().getFullYear()+1)+'-01-15');if(!due)return;if(!CRMCommand.validDate(due)){alert('Enter a valid date as YYYY-MM-DD');return;}updated={...updated,followUp:due};}updated=CRMSalesModel.reconcile(updated,previous);const next=window.CRMWorkflow?CRMWorkflow.transition(updated,previous):updated;setContacts(cs=>cs.map(c=>c.id===next.id?next:c));setSelected(next);}
  function addContact(c){setContacts(cs=>[...cs,c]);setShowAdd(false);}

  const spokenCount=contacts.filter(c=>c.spokenBefore).length;
  const today=new Date().toISOString().slice(0,10);
  const fupCount=contacts.filter(c=>c.followUp&&c.followUp<=today&&!['Booked!','Not Interested'].includes(c.status)).length;
  const fupContacts=contacts.filter(c=>c.followUp&&c.followUp<=today&&!['Booked!','Not Interested'].includes(c.status)).sort((a,b)=>a.followUp>b.followUp?1:-1);

  const filtered=useMemo(()=>contacts.filter(c=>{
    const q=search.toLowerCase();
    if(q&&![c.school,c.contact,c.city,c.state,c.district].some(v=>(v||'').toLowerCase().includes(q)))return false;
    if(statusF==='Info sent'&&c.infoSent!==true)return false;
    if(statusF==='Reached Out'&&!isReachedOut(c))return false;
    if(statusF!=='All'&&statusF!=='Reached Out'&&statusF!=='Info sent'&&c.status!==statusF)return false;
    if(typeF!=='All'&&c.type!==typeF)return false;
    if(stateF!=='All'&&c.state!==stateF)return false;
    if(districtF!=='All'&&c.district!==districtF)return false;
    if(spokenFilter&&!c.spokenBefore)return false;
    return true;
  }).sort((a,b)=>a.priority-b.priority||(a.school>b.school?1:-1)),[contacts,search,statusF,typeF,stateF,districtF,spokenFilter]);

  function openContactFromQueue(c){window.crmRequestedRecord='progress:'+c.id;setView('dashboard');window.dispatchEvent(new CustomEvent('crm-open-record',{detail:window.crmRequestedRecord}));}
  useEffect(()=>{const fn=e=>{window.crmRequestedRecord=e.detail;setView('dashboard');};window.addEventListener('crm-open-record',fn);return()=>window.removeEventListener('crm-open-record',fn);},[]);

  return (
    <div className="crm">
      <div className="mobile-nav"><strong>Gabe Murfitt · CLEAR</strong><button className="btn" aria-expanded={mobileMenu} aria-controls="crm-navigation" onClick={()=>setMobileMenu(v=>!v)}>{mobileMenu?'Close menu':'Menu'}</button></div>
      {showAdd&&<AddModal onSave={addContact} onClose={()=>setShowAdd(false)}/>}
      <div id="crm-navigation" className={"sidebar"+(mobileMenu?" is-open":"")}>
        <div className="sid-brand">
          <h1>Gabe Murfitt</h1>
          <p>Speaker Outreach CRM</p>
        </div>
        <div className="sid-nav">
          {[
            {v:'dashboard',icon:'ti-layout-kanban',label:'Pipeline'},
            {v:'leads',icon:'ti-inbox',label:'Leads inbox'},
            {v:'activities',icon:'ti-calendar-check',label:'Activities & approvals'},
            
            {v:'people',icon:'ti-users',label:'Contacts'},
            {v:'reports',icon:'ti-chart-bar',label:'Reports'},
          ].map(({v,icon,label})=>(
            <button key={v} className={'nav-btn'+(view===v?' active':'')} onClick={()=>{if((window.crmInquiryDirty||window.crmCommandDirty)&&!window.confirm('Discard unsaved inquiry changes?'))return;setMobileMenu(false);setView(v);if(v==='contacts'){setSearch('');setSelected(null);setStateF('All');setDistrictF('All');setTypeF('All');setStatusF('All');setSpokenFilter(false);}}}>
              <i className={'ti '+icon}/>{label}
            </button>
          ))}
          <details style={{marginTop:12}}><summary style={{padding:'8px 10px',cursor:'pointer',fontSize:12}}>More tools</summary>
            {[{v:'inquiries',label:'Website inquiries'},{v:'contacts',label:'All contact records'},{v:'districts',label:'Districts'},{v:'finance',label:'Finance'},{v:'map',label:'Map'}].map(({v,label})=><button key={v} className={'nav-btn'+(view===v?' active':'')} onClick={()=>{if((window.crmInquiryDirty||window.crmCommandDirty)&&!window.confirm('Discard unsaved changes?'))return;setMobileMenu(false);setView(v);}}>{label}</button>)}
          </details>
          <div className="nav-divider"/>
          <button className="nav-btn" onClick={()=>{setMobileMenu(false);setShowAdd(true);}}><i className="ti ti-plus"/>Add Prospect</button>
          <div className="nav-divider"/>
          <button className="nav-btn" onClick={()=>{try{const raw=localStorage.getItem('gabe-crm-v3');if(!raw){alert('No legacy backup exists on this browser.');return;}exportData(JSON.parse(raw));}catch(e){alert('Could not export the legacy backup.');}}}>Export Pre-update Backup</button>
          <button className="nav-btn" onClick={()=>exportData(contacts)}><i className="ti ti-download"/>Export Backup</button>
          <button className="nav-btn" onClick={()=>document.getElementById('import-file').click()}><i className="ti ti-upload"/>Import Backup</button>
          <div className="nav-divider"/>
          <button className="nav-btn" onClick={connectGmail}><i className={'ti '+(gmailConnected?'ti-circle-check':'ti-brand-gmail')}/>{gmailConnected?'Gmail Connected':'Connect Gmail'}</button>
          <div className="nav-divider"/>
          <div id="sync-status" role="status" style={{padding:12,fontSize:12,color:'white'}}>Loading cloud data...</div>
          <button className="nav-btn" onClick={()=>window.crmPersistence?.flush()}>Retry Cloud Save</button>
          <button className="nav-btn" onClick={async()=>{if((window.crmInquiryDirty||window.crmCommandDirty)&&!window.confirm('Discard unsaved inquiry changes?'))return;if(window.crmPersistence&&!(await window.crmPersistence.flush())){alert('Cloud save failed. Export a backup before signing out.');return;}if(window._syncInterval)clearInterval(window._syncInterval);if(window._pullInterval){clearInterval(window._pullInterval);window._pullInterval=null;}const result=await supabase.auth.signOut();if(result.error){alert('Sign out failed. Please retry.');return;}window.location.reload();}}><i className="ti ti-logout"/>Sign Out</button>
        </div>
        <div className="sid-stats">
          <div className="ss-card"><div className="num">{contacts.length}</div><div className="lbl">Schools</div></div>
          <div className="ss-card"><div className="num">{spokenCount}</div><div className="lbl">[STAR] Spoken</div></div><div className="ss-card"><div className="num">{contacts.filter(c=>c.status==='Booked!').length}</div><div className="lbl">Booked</div></div>
        </div>
      </div>

      <div className="main">
        {view==='inquiries'&&<WebsiteInquiries client={supabase} uid={window._supabaseUser?.id}/>}
        {['dashboard','leads','activities','people','mail','reports'].includes(view)&&<>
          <div className="topbar"><span className="topbar-title">Speaking CRM</span></div>
          <div className="content"><SpeakingCommandCenter renderContact={(record,close)=><div className="sales-full-contact"><DetailPanel key={record.id+':'+record.command?.sales?.revision} c={record} onUpdate={updateContact} onClose={close} unified/></div>} onNavigate={next=>{setView(next==='pipeline'?'dashboard':next==='contacts'?'people':next);setMobileMenu(false);}} initialTab={view==='dashboard'?'pipeline':view==='people'?'contacts':view} contacts={contacts} client={supabase} uid={window._supabaseUser?.id} onOpenContact={openContactFromQueue} onUpdateContact={updateContact} onInquiries={()=>setView('inquiries')}/></div>
        </>}

        {view==='queue'&&<>
          <div className="topbar"><span className="topbar-title">Outreach Queue</span></div>
          <div className="content"><QueueView contacts={contacts} onOpenContact={openContactFromQueue}/></div>
        </>}

        {view==='contacts'&&<>
          <div className="topbar">
            <div className="srch-wrap"><i className="ti ti-search srch-icon"/><input className="srch" placeholder="Search schools, contacts, cities..." value={search} onChange={e=>setSearch(e.target.value)}/></div>
            <select className="sel" value={statusF} onChange={e=>setStatusF(e.target.value)}>{['All','Reached Out','Info sent',...STATUSES].map(s=><option key={s}>{({'Not Started':'Not contacted','Left Voicemail':'Contacted',Emailed:'Contacted (emailed)','In Discussion':'In conversation','Quote Sent':'Proposal sent','Booked!':'Booked'})[s]||s}</option>)}</select>
            <select className="sel" value={typeF} onChange={e=>setTypeF(e.target.value)}>{['All','High School','Middle/Jr High','Elementary','Business','Church','Conference','Partner / Sponsor','Referral'].map(t=><option key={t}>{t}</option>)}</select>
            <select className="sel" value={stateF} onChange={e=>{setStateF(e.target.value);setDistrictF('All');}}>
              {['All',...Array.from(new Set(contacts.map(c=>c.state).filter(Boolean))).sort()].map(s=><option key={s}>{({'Not Started':'Not contacted','Left Voicemail':'Contacted',Emailed:'Contacted (emailed)','In Discussion':'In conversation','Quote Sent':'Proposal sent','Booked!':'Booked'})[s]||s}</option>)}
            </select>
            <select className="sel" value={districtF} onChange={e=>setDistrictF(e.target.value)}>
              {['All',...Array.from(new Set(contacts.filter(c=>stateF==='All'||c.state===stateF).map(c=>c.district).filter(Boolean))).sort()].map(d=><option key={d}>{d}</option>)}
            </select>
            <span style={{fontSize:11,color:'var(--text-light)',whiteSpace:'nowrap'}}>{filtered.length} schools</span>
            <button onClick={()=>setSpokenFilter(f=>!f)} style={{fontSize:11,padding:'3px 8px',borderRadius:4,border:'1px solid '+(spokenFilter?'#f59e0b':'var(--border)'),background:spokenFilter?'#fef3c7':'transparent',color:spokenFilter?'#92400e':'var(--text-muted)',cursor:'pointer',fontWeight:spokenFilter?600:400}}>[STAR] Spoken Here</button>
          </div>
          <div className="content">
            <div className="list-area">
              {filtered.length===0
                ?<div className="empty-state"><i className="ti ti-search"/><p>No schools match your filters.</p></div>
                :pageRecords(filtered,prospectPage).map(c=><React.Fragment key={c.id}>
                    {selected&&selected.id===c.id
                      ? <DetailPanel key={selected.id} c={selected} onUpdate={updateContact} onClose={()=>setSelected(null)}/>
                      : <ContactCard c={c} isActive={false} onClick={()=>openContactFromQueue(c)} queueStatus={schoolQueue[String(c.id)]||''} queueBusy={!!queueBusyIds[String(c.id)]} onToggleQueue={toggleSchoolQueue}/>}
                  </React.Fragment>)
              }
              {pageControls(filtered.length,prospectPage,setProspectPage)}
            </div>
          </div>
        </>}

        {view==='followups'&&<>
          <div className="topbar"><span className="topbar-title">Follow-ups</span><span style={{fontSize:11,color:'var(--text-light)'}}>{fupContacts.length} due</span></div>
          <div className="content">
            <div className="list-area">
              {fupContacts.length===0
                ?<div className="empty-state"><i className="ti ti-check"/><p>All clear  --  no follow-ups due!</p></div>
                :pageRecords(fupContacts,followupPage).map(c=><React.Fragment key={c.id}>
                    {selected&&selected.id===c.id
                      ? <DetailPanel key={selected.id} c={selected} onUpdate={updateContact} onClose={()=>setSelected(null)}/>
                      : <ContactCard c={c} isActive={false} onClick={()=>openContactFromQueue(c)} queueStatus={followupQueue[String(c.id)]||''} queueBusy={!!queueBusyIds[String(c.id)]} onToggleQueue={(contact,checked)=>toggleSchoolQueue(contact,checked,'follow_up')}/>}
                  </React.Fragment>)
              }
              {pageControls(fupContacts.length,followupPage,setFollowupPage)}
            </div>
          </div>
        </>}

        
        {view==='districts'&&<DistrictView contacts={contacts} stateF={stateF} setStateF={setStateF} setDistrictF={setDistrictF} setView={setView}/>}
        {view==='map'&&<MapView contacts={contacts} onUpdate={updateContact} onSelect={openContactFromQueue}/> }
        {view==='finance'&&(
          <>
            <div className="topbar"><span className="topbar-title">Finance</span></div>
            <div className="content"><FinanceDashboard contacts={contacts}/></div>
          </>
        )}
      </div>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App/>);