function buildEmailTemplate(c,tplType){
  const isRolePlaceholder=/office|attendance|secretary|front desk|main office/i.test(c.contact||'');
  const nameParts=isRolePlaceholder?[]:(c.contact||'').split(' ').filter(Boolean);
  const firstName=(nameParts.length&&!/^(mr|mrs|ms|dr|miss|mx)\.?$/i.test(nameParts[0]))?nameParts[0]:(nameParts[1]||'there');
  const school=c.school;
  const templates={
    initial:{
      subject:`Guest Speaker Inquiry  -  ${school}`,
      body:`Hi ${firstName},

Quick question: are you the right person for booking student assemblies at ${school}, or could you point me to who is?

I'm Gabe Murfitt, an experienced speaker based in Idaho. My CLEAR program helps students think about how they respond to setbacks and how their choices affect other people. CLEAR stands for Courage, Leadership, Endurance, Attitude, and Respect, and I'd love to send over more details if that's helpful.

Would you have 5 minutes this week for a quick call to see how it'd work for your students?

Thanks!`
    },
    followup:{
      subject:'Re: quick question',
      body:`Hi ${firstName},

Just wanted to follow up on my email below. Are you the right person to connect with about bringing a guest speaker to ${school}?

Thanks,
Gabe Murfitt
gabemurfitt.com`
    },
    booked:{
      subject:`Confirmed  -  Gabe Murfitt Speaking at ${school}`,
      body:`Hi ${firstName},

I'm so excited to be coming to ${school}! I wanted to confirm the details and make sure we're all set.

Here's what I need from you to prepare:
- Confirmed date, time, and location
- Approximate number of students attending
- Your goals for the audience and which CLEAR principles best fit them
- Accessible entrance, presentation area, and restroom arrangements
- AV setup available (microphone, projector/screen?)
- Point of contact on the day of the event

Please feel free to reach out with any questions  --  I want to make this the best possible experience for your students.

See you soon!
Gabe Murfitt
gabemurfitt.com`
    },
  };
  return templates[tplType]||templates.initial;
}

var _gmailTokenClient=null;
var _gmailAccessToken=null;
var _gmailOnConnectChange=null;

function getGmailTokenClient(){
  if(_gmailTokenClient)return _gmailTokenClient;
  _gmailTokenClient=google.accounts.oauth2.initTokenClient({
    client_id:GOOGLE_CLIENT_ID,
    scope:GMAIL_SEND_SCOPE,
    callback:function(resp){
      if(resp&&resp.access_token){
        _gmailAccessToken=resp.access_token;
        if(_gmailOnConnectChange)_gmailOnConnectChange(true);
      }
    },
    error_callback:function(){
      if(_gmailOnConnectChange)_gmailOnConnectChange(false);
    }
  });
  return _gmailTokenClient;
}

function connectGmail(){
  getGmailTokenClient().requestAccessToken({prompt:_gmailAccessToken?'':'consent'});
}

function isGmailConnected(){return !!_gmailAccessToken;}

function base64UrlEncode(str){
  var bytes=new TextEncoder().encode(str);
  var bin='';
  bytes.forEach(function(b){bin+=String.fromCharCode(b);});
  return btoa(bin).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
}

function sendGmailMessage(to,subject,body){
  return new Promise(function(resolve,reject){
    function doSend(){
      var mime='To: '+to+'\r\nSubject: '+subject+'\r\nContent-Type: text/plain; charset=UTF-8\r\n\r\n'+body;
      fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send',{
        method:'POST',
        headers:{'Authorization':'Bearer '+_gmailAccessToken,'Content-Type':'application/json'},
        body:JSON.stringify({raw:base64UrlEncode(mime)})
      }).then(function(res){
        if(res.status===401){
          _gmailAccessToken=null;
          if(_gmailOnConnectChange)_gmailOnConnectChange(false);
          reject(new Error('Gmail connection expired. Click Connect Gmail and try again.'));
          return;
        }
        if(!res.ok){
          res.json().then(function(err){reject(new Error((err&&err.error&&err.error.message)||('Gmail API error '+res.status)));}).catch(function(){reject(new Error('Gmail API error '+res.status));});
          return;
        }
        res.json().then(resolve).catch(reject);
      }).catch(reject);
    }
    if(!_gmailAccessToken){reject(new Error('Not connected to Gmail yet.'));return;}
    doSend();
  });
}
