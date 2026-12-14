var IS_RECOVERY_URL=/type=recovery/.test(window.location.href);
function showResetPasswordUI(){
  window.__isPasswordRecovery=true;
  var wrap=document.getElementById('login-wrap');
  var loginFormBox=document.getElementById('login-form-box');
  var resetBox=document.getElementById('reset-pw-box');
  if(wrap)wrap.style.display='flex';
  if(loginFormBox)loginFormBox.style.display='none';
  if(resetBox)resetBox.style.display='block';
  if(window._syncInterval){clearInterval(window._syncInterval);window._syncInterval=null;}
  if(window._pullInterval){clearInterval(window._pullInterval);window._pullInterval=null;}
}
if(IS_RECOVERY_URL)showResetPasswordUI();
window.addEventListener('load',function(){
  supabase.auth.getSession().then(function(res){
    if(window.__isPasswordRecovery)return;
    if(res.data&&res.data.session&&res.data.session.user){
      loadAndMount(res.data.session.user);
    }
  }).catch(function(){});
  var btn=document.getElementById('login-btn');
  if(btn)btn.addEventListener('click',function(){
    var email=document.getElementById('login-email').value.trim();
    var pass=document.getElementById('login-pass').value;
    var err=document.getElementById('login-err');
    err.textContent='';btn.textContent='Signing in...';btn.disabled=true;
    supabase.auth.signInWithPassword({email:email,password:pass}).then(function(res){
      if(res.error){err.textContent=res.error.message;btn.textContent='Sign In';btn.disabled=false;return;}
      loadAndMount(res.data.user);
    }).catch(function(e){err.textContent='Error: '+(e.message||'Unknown');btn.textContent='Sign In';btn.disabled=false;});
  });
  var forgotBtn=document.getElementById('login-forgot');
  if(forgotBtn)forgotBtn.addEventListener('click',function(){
    var email=document.getElementById('login-email').value.trim();
    var err=document.getElementById('login-err');
    var msg=document.getElementById('login-msg');
    err.textContent='';msg.textContent='';
    if(!email){err.textContent='Enter your email above first.';return;}
    forgotBtn.disabled=true;forgotBtn.textContent='Sending...';
    supabase.auth.resetPasswordForEmail(email,{redirectTo:window.location.href}).then(function(res){
      forgotBtn.disabled=false;forgotBtn.textContent='Forgot password?';
      if(res.error){err.textContent=res.error.message;return;}
      msg.textContent='Password reset email sent to '+email;
    }).catch(function(e){
      forgotBtn.disabled=false;forgotBtn.textContent='Forgot password?';
      err.textContent='Error: '+(e.message||'Unknown');
    });
  });
  var resetPassBtn=document.getElementById('reset-pass-btn');
  if(resetPassBtn)resetPassBtn.addEventListener('click',function(){
    var p1=document.getElementById('reset-pass1').value;
    var p2=document.getElementById('reset-pass2').value;
    var err=document.getElementById('reset-pass-err');
    err.textContent='';
    if(!p1||p1.length<6){err.textContent='Password must be at least 6 characters.';return;}
    if(p1!==p2){err.textContent='Passwords do not match.';return;}
    resetPassBtn.disabled=true;resetPassBtn.textContent='Updating...';
    supabase.auth.updateUser({password:p1}).then(function(res){
      if(res.error){err.textContent=res.error.message;resetPassBtn.disabled=false;resetPassBtn.textContent='Update Password';return;}
      supabase.auth.getSession().then(function(sres){
        if(sres.data&&sres.data.session&&sres.data.session.user){
          loadAndMount(sres.data.session.user);
        }
      });
    }).catch(function(e){
      err.textContent='Error: '+(e.message||'Unknown');
      resetPassBtn.disabled=false;resetPassBtn.textContent='Update Password';
    });
  });
  async function loadAndMount(user){
    const notify=function(message){
      const el=document.getElementById('sync-status');
      if(el)el.textContent=message;
    };
    try{
      const persistence=CRMPersistence.create(supabase,localStorage,user.id,SEED,notify);
      const merged=await persistence.load();
      window._supabaseUser=user;
      window.crmPersistence=persistence;
      window.crmInitialContacts=merged;
      window.dispatchEvent(new CustomEvent('crm-synced',{detail:merged}));
      document.getElementById('login-wrap').style.display='none';
      if(window._syncInterval)clearInterval(window._syncInterval);
      window._syncInterval=setInterval(()=>persistence.flush(),30000);
      // Pull agent/background-driven updates (e.g. the scheduled email outreach
      // agent writing to Supabase directly) back into an already-open tab.
      const pullLatest=function(){
        persistence.load().then(function(c){window.dispatchEvent(new CustomEvent('crm-synced',{detail:c}));});
      };
      if(window._pullInterval)clearInterval(window._pullInterval);
      window._pullInterval=setInterval(pullLatest,45000);
      document.addEventListener('visibilitychange',function(){
        if(document.visibilityState==='visible')pullLatest();
      });
      window.addEventListener('beforeunload',function(e){
        if(persistence.hasPending()){e.preventDefault();e.returnValue='';}
      });
      window.addEventListener('online',()=>persistence.flush());
      persistence.flush();
    }catch(e){
      document.getElementById('login-err').textContent='Could not load cloud records. Your local data has not been replaced. Retry signing in. '+(e.message||'');
      const btn=document.getElementById('login-btn');btn.disabled=false;btn.textContent='Sign In';
    }
  }
});
