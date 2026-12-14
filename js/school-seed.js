function cleanClassification(cls,state){
  var v=String(cls||'').trim();
  var st=String(state||'').trim().toUpperCase();
  var stateCodes={AL:1,AK:1,AZ:1,AR:1,CA:1,CO:1,CT:1,DE:1,FL:1,GA:1,HI:1,ID:1,IL:1,IN:1,IA:1,KS:1,KY:1,LA:1,ME:1,MD:1,MA:1,MI:1,MN:1,MS:1,MO:1,MT:1,NE:1,NV:1,NH:1,NJ:1,NM:1,NY:1,NC:1,ND:1,OH:1,OK:1,OR:1,PA:1,RI:1,SC:1,SD:1,TN:1,TX:1,UT:1,VT:1,VA:1,WA:1,WV:1,WI:1,WY:1,DC:1};
  if(!v) return '';
  if(stateCodes[v.toUpperCase()]) return '';
  return v;
}

var SEED=SEED_RAW.map(function(r){
  return {id:r[0],school:r[1],type:r[2],cls:cleanClassification(r[3],r[6]),district:r[4],city:r[5],state:r[6],priority:r[7],
    contact:r[8],role:r[9],phone:r[10],email:r[11],status:(r[12]==='Not Contacted'?'Not Started':(r[12]||'Not Started')),notes:r[13],
    lat:r[14]||null,lng:r[15]||null,lon:r[15]||null,
    principal:'',pPhone:'',sca:'',scaPhone:'',followUp:'',contacted:'',log:[],
    spokenBefore:false,fee:'',expenses:'',students:'',payStatus:'Not Invoiced',gigDate:''};
});


var MERGED_DUPLICATE_CONTACTS = {
  "d1-hs-04": [
    {
      "name": "Matt Neff",
      "role": "AD - Lakeland Senior High School",
      "phone": "(208) 687-0181",
      "email": "mneff@lakeland272.org"
    }
  ],
  "d1-hs-11": [
    {
      "name": "Catey Walton",
      "role": "AD - Timberlake Senior High School",
      "phone": "(208) 623-6303",
      "email": "cwalton@lakeland272.org"
    }
  ],
  "d2-hs-01": [
    {
      "name": "Doug Henderson",
      "role": "AD - Lewiston Senior High School",
      "phone": "(208) 748-3100",
      "email": "drhenderson@lewistonschools.net"
    }
  ],
  "d2-hs-02": [
    {
      "name": "Patrick Laney",
      "role": "AD - Moscow Senior High School",
      "phone": "(208) 882-2591",
      "email": "laneyp@msd281.org"
    }
  ],
  "hs-01": [
    {
      "name": "Brian Barber",
      "role": "AD - Boise Senior High School",
      "phone": "(208) 854-4270",
      "email": "brian.barber@boiseschools.org"
    }
  ],
  "hs-02": [
    {
      "name": "Vince Mann",
      "role": "AD - Borah Senior High School",
      "phone": "(208) 854-4370",
      "email": "vince.mann@boiseschools.org"
    }
  ],
  "hs-03": [
    {
      "name": "Amy Ciaccio",
      "role": "AD - Capital Senior High School",
      "phone": "(208) 854-4490",
      "email": "amy.ciaccio@boiseschools.org"
    }
  ],
  "hs-13": [
    {
      "name": "Andrea Arnold",
      "role": "AD - Caldwell Senior High School",
      "phone": "(208) 455-3304",
      "email": "aarnold@caldwellschools.org"
    }
  ],
  "hs-18": [
    {
      "name": "Greg Carpenter",
      "role": "AD - Nampa Senior High School",
      "phone": "(208) 498-0551",
      "email": "gcarpenter@nsd131.org"
    }
  ],
  "d4-hs-02": [
    {
      "name": "Shaun Walker",
      "role": "AD - Twin Falls Senior High School",
      "phone": "(208) 733-6551",
      "email": "walkersh@tfsd.org"
    }
  ],
  "d4-hs-04": [
    {
      "name": "Randy Winn",
      "role": "AD - Burley Senior High School",
      "phone": "(208) 878-6606",
      "email": "winrandy@cassiaschools.org"
    }
  ],
  "d4-hs-05": [
    {
      "name": "Brady Trenkle",
      "role": "AD - Minico Senior High School",
      "phone": "(208) 436-4721",
      "email": "bratrenkle@minidokaschools.org"
    }
  ],
  "d4-hs-10": [
    {
      "name": "Jennifer Murdock",
      "role": "AD - Declo Senior High School",
      "phone": "(208) 654-2030",
      "email": "murjenni@cassiaschools.org"
    }
  ],
  "d5-hs-06": [
    {
      "name": "Pat Lloyd",
      "role": "AD - Idaho Falls Senior High School",
      "phone": "(208) 525-7740",
      "email": "lloypat@sd91.org"
    }
  ],
  "d5-hs-11": [
    {
      "name": "Josh Wells",
      "role": "AD - Shelley Senior High School",
      "phone": "(208) 357-7400",
      "email": "jwells@shelleyschools.org"
    }
  ],
  "d5-hs-20": [
    {
      "name": "Camille Yost",
      "role": "AD - North Gem Senior High School",
      "phone": "(208) 648-7848",
      "email": "ngad@sd149.com"
    }
  ],
  "d6-hs-01": [
    {
      "name": "Shayne Proctor",
      "role": "AD - Madison Senior High School",
      "phone": "(208) 359-3305",
      "email": "proctors@msd321.com"
    }
  ],
  "d6-hs-02": [
    {
      "name": "Justin Jones",
      "role": "AD - Rigby Senior High School",
      "phone": "(208) 745-7704",
      "email": "jujones@sd251.org"
    }
  ],
  "d6-hs-03": [
    {
      "name": "Gregg Baczuk",
      "role": "AD - Skyline Senior High School",
      "phone": "(208) 525-7770",
      "email": "baczgreg@sd91.org"
    }
  ],
  "wa-tc-01": [
    {
      "name": "Bobbi Buttars",
      "role": "AD - Chiawana Senior High School",
      "phone": "(509) 543-6786",
      "email": "bbuttars@PSD1.org"
    }
  ],
  "wa-tc-02": [
    {
      "name": "Dustin Lamb",
      "role": "AD - Pasco Senior High School",
      "phone": "(509) 547-5581",
      "email": "dlamb@psd1.org"
    }
  ],
  "wa-nc-02": [
    {
      "name": "Dane Gillin",
      "role": "AD - Eastmont Senior High School",
      "phone": "(509) 884-6665",
      "email": "gillind@eastmont206.org"
    }
  ],
  "or-099": [
    {
      "name": "Lake Oswego High School",
      "role": "Contact - Lake Oswego High School",
      "phone": "503-534-2313",
      "email": ""
    }
  ],
  "mt-001": [
    {
      "name": "Todd Kolesky",
      "role": "Principal - Anaconda Sr High School",
      "phone": "406-563-6361",
      "email": ""
    }
  ],
  "mt-041": [
    {
      "name": "Florence-Carlton HS",
      "role": "Contact - Florence-Carlton HS",
      "phone": "406-273-6301",
      "email": ""
    }
  ]
};
SEED = SEED.map(function(s){
  if(MERGED_DUPLICATE_CONTACTS[s.id]){
    s.extraContacts = (s.extraContacts||[]).concat(MERGED_DUPLICATE_CONTACTS[s.id]);
    const mergedNames = MERGED_DUPLICATE_CONTACTS[s.id].map(function(x){return x.role&&x.role.indexOf(' - ')>-1?x.role.split(' - ').slice(1).join(' - '):'';}).filter(Boolean);
    if(mergedNames.length){
      const mergeNote = 'Merged duplicate record(s): '+mergedNames.join('; ')+'.';
      s.notes = s.notes ? s.notes+'\n'+mergeNote : mergeNote;
    }
  }
  return s;
});
