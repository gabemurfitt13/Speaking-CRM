function Dashboard({contacts,onSelectContact,setView,setStatusF,setTypeF,setStateF,setDistrictF,setSpokenFilter,setSearch}){
  const today=new Date().toISOString().slice(0,10);
  const stats={
    total:contacts.length,
    contacted:contacts.filter(isReachedOut).length,
    booked:contacts.filter(c=>c.status==='Booked!').length,
    fups:contacts.filter(c=>c.followUp&&c.followUp<=today&&!['Booked!','Not Interested'].includes(c.status)).length,
  };
  const fupList=contacts.filter(c=>c.followUp&&c.followUp<=today&&!['Booked!','Not Interested'].includes(c.status)).sort((a,b)=>a.followUp>b.followUp?1:-1);
  return (
    <div className="dash-wrap">
      <div className="stat-grid">
        <div className="stat-card"><div className="s-label">Total Schools</div><div className="s-num">{stats.total}</div><div className="s-sub">in prospect directory</div></div>
        <div className="stat-card" style={{cursor:'pointer'}} onClick={()=>{setSearch('');setTypeF('All');setStateF('All');setDistrictF('All');setSpokenFilter(false);setStatusF('Reached Out');setView('contacts');}} title="Click to filter reached-out schools"><div className="s-label">Reached Out</div><div className="s-num">{stats.contacted}</div><div className="s-sub">click to filter</div></div>
        <div className="stat-card booked"><div className="s-label">Booked</div><div className="s-num">{stats.booked}</div><div className="s-sub">speaking gigs</div></div>
        <div className="stat-card fup"><div className="s-label">Follow-ups Due</div><div className="s-num">{stats.fups}</div><div className="s-sub">need attention</div></div>
      </div>
      {fupList.length>0&&<div className="dash-section">
        <h3><i className="ti ti-bell"/>Follow-ups needed ({fupList.length})</h3>
        {fupList.slice(0,5).map(c=>(
          <div className="fup-row" key={c.id} onClick={()=>{setView('contacts');setTimeout(()=>onSelectContact(c),50)}}>
            <div className="fup-row-left"><h4>{c.school}{c.spokenBefore&&<span style={{marginLeft:6,fontSize:9,background:'#fef3c7',color:'#92400e',border:'1px solid #fcd34d',borderRadius:3,padding:'1px 5px',fontWeight:700,verticalAlign:'middle'}}>[STAR] SPOKEN</span>}</h4><p>{c.contact||'No AD on file'}  -  {c.city}{c.state?`, ${c.state}`:''}  -  Due: {c.followUp}</p></div>
            <Pill status={c.status}/>
          </div>
        ))}
      </div>}
      <div className="dash-section">
        <h3><i className="ti ti-chart-bar"/>Pipeline breakdown</h3>
        {STATUSES.map(s=>{
          const cnt=contacts.filter(c=>c.status===s).length;
          const pct=contacts.length?Math.round(cnt/contacts.length*100):0;
          return (
            <div className="pipeline-row" key={s}>
              <div className="p-label"><Pill status={s}/></div>
              <div className="p-bar-wrap"><div className="p-bar" style={{width:pct+'%',background:STATUS_CFG[s].bar}}/></div>
              <div className="p-count">{cnt}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}



function MapView({contacts, onSelect, onUpdate}){
  var mapRef=useRef(null);
  var leafletMap=useRef(null);
  var markersRef=useRef([]);
  var markerByIdRef=useRef({});
  var [stateF,setStateF]=useState('ID');
  var [statusF,setStatusF]=useState('All');
  var [mapSearch,setMapSearch]=useState('');
  var [info,setInfo]=useState(null);

  var STATUS_COLORS={
    'Not Started':'#9ca3af','Left Voicemail':'#f59e0b','Emailed':'#3b82f6',
    'In Discussion':'#8b5cf6','Booked!':'#10b981','Not Interested':'#ef4444','Try Next Year':'#f97316'
  };

  useEffect(function(){
    if(!window.L||!mapRef.current) return;
    if(leafletMap.current){leafletMap.current.remove();leafletMap.current=null;}
    var map=window.L.map(mapRef.current).setView([44.0,-114.7],6);
    window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{
      attribution:'&copy; OpenStreetMap contributors',maxZoom:18
    }).addTo(map);
    leafletMap.current=map;
    return function(){if(leafletMap.current){leafletMap.current.remove();leafletMap.current=null;}};
  },[]);

  useEffect(function(){
    if(!leafletMap.current||!window.L) return;
    if(info){
      var freshInfo=contacts.find(function(c){return c.id===info.id;});
      if(freshInfo&&freshInfo!==info) setInfo(freshInfo);
    }
    markersRef.current.forEach(function(m){m.remove();});
    markersRef.current=[];
    markerByIdRef.current={};

    var filtered=contacts.filter(function(c){
      if(!c.lat||!c.lon) return false;
      if(stateF!=='All'&&c.state!==stateF) return false;
      if(statusF==='Info sent'&&c.infoSent!==true) return false;
      if(statusF!=='All'&&statusF!=='Info sent'&&c.status!==statusF) return false;
      return true;
    });

    var bounds=[];
    filtered.forEach(function(c){
      bounds.push([c.lat,c.lon]);
      var color=c.spokenBefore?'#f59e0b':STATUS_COLORS[c.status]||'#9ca3af';
      var size=c.status==='Booked!'?14:c.spokenBefore?11:7;
      var border=c.status==='Booked!'?'3px solid #065f46':'2px solid #fff';
      var icon=window.L.divIcon({
        html:'<div style="width:'+size+'px;height:'+size+'px;background:'+color+';border-radius:50%;border:'+border+';box-shadow:0 1px 4px rgba(0,0,0,0.4);cursor:pointer;"></div>',
        className:'',iconSize:[size,size],iconAnchor:[size/2,size/2]
      });
      var marker=window.L.marker([c.lat,c.lon],{icon:icon}).addTo(leafletMap.current);
      marker.bindTooltip(c.school+'  -  '+c.city,{permanent:false,direction:'top',offset:[0,-6]});
      marker.on('click',function(){setInfo(c);});
      markersRef.current.push(marker);
      markerByIdRef.current[c.id]=marker;
    });

    if(bounds.length>0&&stateF!=='All'){
      try{leafletMap.current.fitBounds(bounds,{padding:[40,40],maxZoom:11});}catch(e){}
    }
  },[contacts,stateF,statusF]);

  var states=['All',...Array.from(new Set(contacts.filter(function(c){return c.lat;}).map(function(c){return c.state;}))).sort()];
  var mappedCount=contacts.filter(function(c){return c.lat&&(stateF==='All'||c.state===stateF)&&(statusF==='All'||(statusF==='Info sent'?c.infoSent===true:c.status===statusF));}).length;
  var normalizedMapSearch=mapSearch.trim().toLowerCase();
  var mapSearchMatches=normalizedMapSearch?contacts.filter(function(c){
    if(!c.lat||!c.lon) return false;
    var hay=[c.school,c.city,c.district,c.contact,c.email,c.phone,c.state,c.type].join(' ').toLowerCase();
    return hay.indexOf(normalizedMapSearch)!==-1;
  }).slice(0,12):[];
  function focusMapSchool(match){
    if(!match||!leafletMap.current) return;
    setStateF(match.state||'All');
    setStatusF('All');
    setInfo(match);
    setMapSearch(match.school);
    setTimeout(function(){
      if(!leafletMap.current) return;
      leafletMap.current.setView([match.lat,match.lon],12);
      var marker=markerByIdRef.current[match.id];
      if(marker&&marker.openTooltip) marker.openTooltip();
    },80);
  }
  function runMapSearch(){
    var q=mapSearch.trim().toLowerCase();
    if(!q) return;
    var match=contacts.find(function(c){return c.lat&&c.lon&&c.school.toLowerCase()===q;})||
      contacts.find(function(c){
        if(!c.lat||!c.lon) return false;
        var hay=[c.school,c.city,c.district,c.contact,c.email,c.phone,c.state,c.type].join(' ').toLowerCase();
        return hay.indexOf(q)!==-1;
      });
    if(match) focusMapSchool(match);
    else showToast('No mapped school found','ti-search');
  }

  return (
    <div style={{display:'flex',flexDirection:'column',height:'100%'}}>
      <div className="topbar" style={{flexShrink:0}}>
        <span className="topbar-title">Map View</span>
        <div className="srch-wrap" style={{maxWidth:300,position:'relative'}}>
          <i className="ti ti-search srch-icon"></i>
          <input className="srch" placeholder="Search map schools..." value={mapSearch} onChange={function(e){setMapSearch(e.target.value);}} onKeyDown={function(e){if(e.key==='Enter') runMapSearch();}} />
          {mapSearchMatches.length>0&&mapSearch!==mapSearchMatches[0].school&&(
            <div style={{position:'absolute',top:36,left:0,right:0,zIndex:5000,background:'var(--bg-card)',border:'1px solid var(--border)',borderRadius:'var(--radius)',boxShadow:'var(--shadow)',maxHeight:240,overflowY:'auto'}}>
              {mapSearchMatches.map(function(c){return (
                <button key={c.id} onMouseDown={function(e){e.preventDefault();focusMapSchool(c);}} style={{display:'block',width:'100%',textAlign:'left',padding:'8px 10px',border:'none',borderBottom:'1px solid var(--border)',background:'transparent',cursor:'pointer',fontFamily:'inherit'}}>
                  <div style={{fontSize:12,fontWeight:600,color:'var(--text)'}}>{c.school}</div>
                  <div style={{fontSize:10.5,color:'var(--text-muted)'}}>{c.city}, {c.state} • {c.status}</div>
                </button>
              );})}
            </div>
          )}
        </div>
        <button className="btn sm" onClick={runMapSearch}><i className="ti ti-map-search"/> Find</button>
        <select className="sel" value={stateF} onChange={function(e){setStateF(e.target.value);}}>
          {states.map(function(s){return <option key={s}>{({'Not Started':'Not contacted','Left Voicemail':'Contacted',Emailed:'Contacted (emailed)','In Discussion':'In conversation','Quote Sent':'Proposal sent','Booked!':'Booked'})[s]||s}</option>;})}
        </select>
        <select className="sel" value={statusF} onChange={function(e){setStatusF(e.target.value);}}>
          {['All','Info sent','Not Started','Left Voicemail','Emailed','In Discussion','Booked!','Not Interested','Try Next Year'].map(function(s){return <option key={s}>{({'Not Started':'Not contacted','Left Voicemail':'Contacted',Emailed:'Contacted (emailed)','In Discussion':'In conversation','Quote Sent':'Proposal sent','Booked!':'Booked'})[s]||s}</option>;})}
        </select>
        <span style={{fontSize:11,color:'var(--text-light)'}}>{mappedCount} schools</span>
      </div>
      <div style={{display:'flex',flex:1,overflow:'hidden'}}>
        <div ref={mapRef} style={{flex:1}}/>
        {info&&(
          <div style={{width:260,borderLeft:'1px solid var(--border)',background:'var(--bg-card)',overflowY:'auto',padding:16,flexShrink:0}}>
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:10}}>
              <div style={{fontWeight:700,fontSize:13,flex:1,paddingRight:8}}>{info.school}</div>
              <button onClick={function(){setInfo(null);}} style={{background:'none',border:'none',cursor:'pointer',color:'var(--text-muted)',fontSize:18,lineHeight:1,padding:0}}>x</button>
            </div>
            <div style={{fontSize:11,color:'var(--text-muted)',marginBottom:6}}>{info.type}  -  {info.city}, {info.state}</div>
            {info.contact&&<div style={{fontSize:12,fontWeight:600,marginBottom:2}}>{info.contact}</div>}
            {info.phone&&<div style={{marginBottom:2}}><a href={'tel:'+info.phone} style={{fontSize:12,color:'var(--accent)'}}>{info.phone}</a></div>}
            {info.spokenBefore&&<div style={{fontSize:11,background:'#fef3c7',color:'#92400e',padding:'2px 8px',borderRadius:4,marginBottom:6,display:'inline-block'}}>\u2b50 Spoken Here</div>}
            <div style={{marginBottom:10,display:'flex',alignItems:'center',gap:6,flexWrap:'wrap'}}>
              <span style={{fontSize:11,padding:'2px 8px',borderRadius:4,fontWeight:600,
                background:info.status==='Booked!'?'#f0fdf4':info.status==='Not Started'?'#f3f4f6':'#eff6ff',
                color:info.status==='Booked!'?'#166534':'#374151'}}>{info.status}</span>
              {info.infoSent===true&&<InfoSentBadge/>}
            </div>
            {info.notes&&<div style={{fontSize:11,color:'var(--text-muted)',marginBottom:10,fontStyle:'italic'}}>{info.notes.slice(0,80)}</div>}
            <div style={{borderTop:'1px solid var(--border)',paddingTop:10,marginTop:8,marginBottom:10}}>
              <label style={{display:'block',fontSize:10.5,color:'var(--text-muted)',fontWeight:600,textTransform:'uppercase',letterSpacing:0.4,marginBottom:4}}>Quick Status</label>
              <select className="status-sel" value={info.status} onChange={function(e){
                var updated={...info,status:e.target.value};
                setInfo(updated);
                onUpdate(updated);
                showToast('Status updated','ti-check');
              }}>
                {STATUSES.map(function(s){return <option key={s} value={s}>{({'Not Started':'Not contacted','Left Voicemail':'Contacted',Emailed:'Contacted (emailed)','In Discussion':'In conversation','Quote Sent':'Proposal sent','Booked!':'Booked'})[s]||s}</option>;})}
              </select>
              <button className="btn" style={{width:'100%',marginTop:8,justifyContent:'center',background:info.spokenBefore?'#fef3c7':'var(--bg-card)',borderColor:info.spokenBefore?'#fcd34d':'var(--border)',color:info.spokenBefore?'#92400e':'var(--text)'}} onClick={function(){
                var updated={...info,spokenBefore:!info.spokenBefore};
                setInfo(updated);
                onUpdate(updated);
                showToast(updated.spokenBefore?'Marked as spoken here':'Removed spoken marker','ti-star');
              }}>
                <i className="ti ti-star"/> {info.spokenBefore?'Spoken Here: Yes':'Mark Spoken Here'}
              </button>
            </div>
            <button className="btn primary" style={{width:'100%'}} onClick={function(){var s=info;setInfo(null);onSelect(s);}}>Open Full Detail</button>
          </div>
        )}
      </div>
      <div style={{flexShrink:0,padding:'4px 12px',background:'var(--bg-card)',borderTop:'1px solid var(--border)',display:'flex',gap:16,fontSize:11,color:'var(--text-muted)',flexWrap:'wrap'}}>
        <span><span style={{display:'inline-block',width:7,height:7,borderRadius:'50%',background:'#9ca3af',marginRight:4}}/>Not Started</span>
        <span><span style={{display:'inline-block',width:7,height:7,borderRadius:'50%',background:'#3b82f6',marginRight:4}}/>Contacted</span>
        <span><span style={{display:'inline-block',width:11,height:11,borderRadius:'50%',background:'#10b981',marginRight:4}}/>Booked</span>
        <span><span style={{display:'inline-block',width:9,height:9,borderRadius:'50%',background:'#f59e0b',marginRight:4}}/>Spoken Before</span>
      </div>
    </div>
  );
}

function FinanceDashboard({contacts}){
  var booked=contacts.filter(function(c){return (Number(c.fee)||0)+(Number(c.command?.workshopFee)||0)>0;});
  var totalRev=booked.reduce(function(s,c){return s+(parseFloat(c.fee||0)+(Number(c.command?.workshopFee)||0));},0);
  var totalExp=booked.reduce(function(s,c){return s+parseFloat(c.expenses||0);},0);
  var totalNet=totalRev-totalExp;
  var totalStudents=booked.reduce(function(s,c){return s+parseFloat(c.students||0);},0);
  var avgFee=booked.length?totalRev/booked.length:0;
  var byState={};
  booked.forEach(function(c){
    if(!byState[c.state]) byState[c.state]={rev:0,count:0};
    byState[c.state].rev+=(parseFloat(c.fee||0)+(Number(c.command?.workshopFee)||0));
    byState[c.state].count+=1;
  });
  var stateList=Object.entries(byState).sort(function(a,b){return b[1].rev-a[1].rev;});
  var overdue=contacts.filter(function(c){return c.payStatus==='Overdue';});
  var invoiced=contacts.filter(function(c){return c.payStatus==='Invoiced';});
  function fmt(n){return '$'+Math.round(n).toLocaleString();}
  var stats=[
    {label:'Payments Received',val:fmt(booked.filter(c=>c.payStatus==='Received').reduce((sum,c)=>sum+(parseFloat(c.fee||0)+(Number(c.command?.workshopFee)||0)),0)),color:'#166534',bg:'#f0fdf4'},
    {label:'Recorded Fees',val:fmt(totalRev),color:'#166534',bg:'#f0fdf4'},
    {label:'Total Expenses',val:fmt(totalExp),color:'#92400e',bg:'#fef3c7'},
    {label:'Fees Less Expenses',val:fmt(totalNet),color:'#1e40af',bg:'#eff6ff'},
    {label:'Gigs Logged',val:booked.length,color:'#374151',bg:'#f3f4f6'},
    {label:'Students Reached',val:Math.round(totalStudents).toLocaleString(),color:'#5b21b6',bg:'#f5f3ff'},
    {label:'Avg Fee',val:fmt(avgFee),color:'#374151',bg:'#f3f4f6'},
  ];
  return (
    <div style={{padding:16,overflowY:'auto',flex:1}}>
      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(150px,1fr))',gap:10,marginBottom:20}}>
        {stats.map(function(s){return (
          <div key={s.label} style={{background:s.bg,borderRadius:10,padding:'12px 14px'}}>
            <div style={{fontSize:11,color:'#6b7280',marginBottom:4}}>{s.label}</div>
            <div style={{fontSize:20,fontWeight:800,color:s.color}}>{s.val}</div>
          </div>
        );})}
      </div>
      {overdue.length>0&&(
        <div style={{background:'#fef2f2',border:'1px solid #fecaca',borderRadius:8,padding:'10px 14px',marginBottom:12}}>
          <div style={{fontWeight:700,color:'#dc2626',marginBottom:6}}>Overdue: {overdue.length} payment{overdue.length>1?'s':''}</div>
          {overdue.map(function(c){return <div key={c.id} style={{fontSize:12,color:'#374151',padding:'2px 0'}}>{c.school} -- {fmt((parseFloat(c.fee||0)+(Number(c.command?.workshopFee)||0)))}</div>;})}
        </div>
      )}
      {invoiced.length>0&&(
        <div style={{background:'#fffbeb',border:'1px solid #fcd34d',borderRadius:8,padding:'10px 14px',marginBottom:12}}>
          <div style={{fontWeight:700,color:'#92400e',marginBottom:6}}>Pending: {invoiced.length} invoice{invoiced.length>1?'s':''}</div>
          {invoiced.map(function(c){return <div key={c.id} style={{fontSize:12,color:'#374151',padding:'2px 0'}}>{c.school} -- {fmt((parseFloat(c.fee||0)+(Number(c.command?.workshopFee)||0)))}</div>;})}
        </div>
      )}
      {stateList.length>0&&(
        <div>
          <div style={{fontWeight:700,fontSize:13,marginBottom:10}}>Revenue by State</div>
          {stateList.map(function(item){
            var state=item[0]; var data=item[1];
            return (
              <div key={state} style={{display:'flex',alignItems:'center',gap:10,marginBottom:8,padding:'8px 12px',background:'#f9fafb',borderRadius:8}}>
                <div style={{width:30,fontWeight:700,fontSize:12}}>{state}</div>
                <div style={{flex:1,height:6,background:'#e5e7eb',borderRadius:3}}>
                  <div style={{height:'100%',width:(totalRev>0?data.rev/totalRev*100:0)+'%',background:'#2563eb',borderRadius:3}}/>
                </div>
                <div style={{fontSize:12,fontWeight:600,color:'#166534',width:65,textAlign:'right'}}>{fmt(data.rev)}</div>
                <div style={{fontSize:11,color:'#6b7280',width:55,textAlign:'right'}}>{data.count} gig{data.count>1?'s':''}</div>
              </div>
            );
          })}
        </div>
      )}
      {booked.length===0&&(
        <div style={{textAlign:'center',padding:40,color:'#6b7280'}}>
          <div style={{fontWeight:600,marginBottom:4}}>No financial data yet</div>
          <div style={{fontSize:13}}>Open a booked school, click the Finance tab, and log your fee.</div>
        </div>
      )}
    </div>
  );
}


function DistrictView({contacts,stateF,setStateF,setDistrictF,setView}){
  var districtMap={};
  contacts.filter(function(c){return stateF==='All'||c.state===stateF;}).forEach(function(c){
    var d=c.district||'Unknown District';
    if(!districtMap[d]) districtMap[d]={schools:[],state:c.state};
    districtMap[d].schools.push(c);
  });
  var districtList=Object.entries(districtMap).sort(function(x,y){return x[0]>y[0]?1:-1;});
  return (
    <>
      <div className="topbar">
        <span className="topbar-title">District View</span>
        <select className="sel" value={stateF} onChange={function(e){setStateF(e.target.value);setDistrictF('All');}}>
          {['All',...Array.from(new Set(contacts.map(function(c){return c.state;}).filter(Boolean))).sort()].map(function(s){return <option key={s}>{({'Not Started':'Not contacted','Left Voicemail':'Contacted',Emailed:'Contacted (emailed)','In Discussion':'In conversation','Quote Sent':'Proposal sent','Booked!':'Booked'})[s]||s}</option>;})}
        </select>
        <span style={{fontSize:11,color:'var(--text-light)',whiteSpace:'nowrap'}}>{districtList.length} districts</span>
      </div>
      <div className="content">
        <div className="list-area">
          {districtList.map(function(item){
            var dist=item[0];var schools=item[1].schools;var state=item[1].state;
            var total=schools.length;
            var contacted=schools.filter(isReachedOut).length;
            var booked=schools.filter(function(c){return c.status==='Booked!';}).length;
            var pct=Math.round(contacted/total*100);
            return (
              <div key={dist} className="card" style={{marginBottom:8,cursor:'pointer'}}
                onClick={function(){setStateF(state);setDistrictF(dist);setView('contacts');}}>
                <div style={{display:'flex',alignItems:'flex-start',justifyContent:'space-between',gap:8}}>
                  <div>
                    <div style={{fontWeight:600,fontSize:13,marginBottom:2}}>{dist}</div>
                    <div style={{fontSize:11,color:'var(--text-muted)'}}>{state}  -  {total} school{total!==1?'s':''}</div>
                  </div>
                  <div style={{display:'flex',gap:6,alignItems:'center',flexShrink:0}}>
                    {booked>0&&<span style={{background:'#d1fae5',color:'#065f46',borderRadius:4,padding:'2px 7px',fontSize:11,fontWeight:600}}>{booked} booked</span>}
                    <span style={{background:'var(--accent-bg)',color:'var(--accent)',borderRadius:4,padding:'2px 7px',fontSize:11,fontWeight:600}}>{contacted}/{total} contacted</span>
                  </div>
                </div>
                <div style={{marginTop:8,height:4,background:'var(--border)',borderRadius:2}}>
                  <div style={{height:'100%',width:pct+'%',background:booked>0?'#10b981':'var(--accent)',borderRadius:2}}/>
                </div>
                <div style={{marginTop:6,display:'flex',flexWrap:'wrap',gap:4}}>
                  {schools.slice(0,6).map(function(s){return (
                    <span key={s.id} style={{fontSize:10,padding:'1px 6px',borderRadius:3,
                      background:s.status==='Booked!'?'#d1fae5':s.status!=='Not Started'?'#dbeafe':'var(--border)',
                      color:s.status==='Booked!'?'#065f46':s.status!=='Not Started'?'var(--accent)':'var(--text-muted)'}}>
                      {s.school.replace(/ (High School|Middle School|Jr High|Elementary School|Elementary)$/,'')}
                    </span>
                  );})}
                  {total>6&&<span style={{fontSize:10,color:'var(--text-light)'}}>+{total-6} more</span>}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}


function QueueView({contacts,onOpenContact}) {
  const today = new Date().toISOString().slice(0,10);

  const followUps = contacts
    .filter(c => c.followUp && c.followUp <= today && !['Booked!','Not Interested'].includes(c.status))
    .sort((a,b) => a.followUp > b.followUp ? 1 : -1);

  const hotLeads = contacts
    .filter(c => c.status === 'In Discussion')
    .sort((a,b) => relationshipScore(b) - relationshipScore(a));

  const untouched = contacts
    .filter(c => c.status === 'Not Started')
    .map(c => ({...c, outreachScore: getOutreachScore(c)}))
    .sort((a,b) => b.outreachScore - a.outreachScore)
    .slice(0,50);

  return (
    <div className="dash-wrap">
      <div className="stat-grid">
        <div className="stat-card fup">
          <div className="s-label">Follow-ups Due</div>
          <div className="s-num">{followUps.length}</div>
          <div className="s-sub">need action</div>
        </div>
        <div className="stat-card booked">
          <div className="s-label">Hot Leads</div>
          <div className="s-num">{hotLeads.length}</div>
          <div className="s-sub">high-value targets</div>
        </div>
        <div className="stat-card">
          <div className="s-label">Untouched</div>
          <div className="s-num">{contacts.filter(c=>c.status==='Not Started').length}</div>
          <div className="s-sub">not contacted yet</div>
        </div>
        <div className="stat-card">
          <div className="s-label">Booked</div>
          <div className="s-num">{contacts.filter(c=>c.status==='Booked!').length}</div>
          <div className="s-sub">wins</div>
        </div>
      </div>

      <div className="dash-section">
        <h3><i className="ti ti-bell"/> Follow-ups Due</h3>
        {followUps.length===0 ? (
          <div className="empty-state" style={{height:100}}>
            <p>No follow-ups due. Suspiciously peaceful.</p>
          </div>
        ) : followUps.map(c => (
          <QueueRow key={c.id} c={c} label={`Due: ${c.followUp}`} onOpenContact={onOpenContact}/>
        ))}
      </div>

      <div className="dash-section">
        <h3><i className="ti ti-flame"/> Hot Leads</h3>
        {hotLeads.length===0 ? (
          <div className="empty-state" style={{height:100}}>
            <p>No hot leads yet.</p>
          </div>
        ) : hotLeads.slice(0,25).map(c => (
          <QueueRow key={c.id} c={c} label={`Score: ${relationshipScore(c)}`} onOpenContact={onOpenContact}/>
        ))}
      </div>

      <div className="dash-section">
        <h3><i className="ti ti-mail-plus"/> Suggested First Outreach</h3>
        {untouched.length===0 ? (
          <div className="empty-state" style={{height:100}}>
            <p>No untouched schools. Disturbingly productive.</p>
          </div>
        ) : untouched.map(c => (
          <QueueRow key={c.id} c={c} label={`Score: ${c.outreachScore || 0}`} onOpenContact={onOpenContact}/>
        ))}
      </div>
    </div>
  );
}

function QueueRow({c,label,onOpenContact}) {
  return (
    <div className="fup-row" onClick={()=>onOpenContact(c)}>
      <div className="fup-row-left">
        <h4>
          {c.school}
          {c.spokenBefore&&<span style={{marginLeft:6,fontSize:9,background:'#fef3c7',color:'#92400e',border:'1px solid #fcd34d',borderRadius:3,padding:'1px 5px',fontWeight:700,verticalAlign:'middle'}}>[STAR] SPOKEN</span>}
        </h4>
        <p>{c.contact||'No contact on file'} - {c.city}{c.state?`, ${c.state}`:''} - {c.status}</p>
      </div>
      <span className="badge">{label}</span>
    </div>
  );
}
