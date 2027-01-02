const onlineBuild=document.documentElement.dataset.cloud==='yes';
const storage='bb-ensemble-3-';
let durable=true,mode='story',profiles=[],active=null,cloud=false,anonymous=false,loading=onlineBuild;
let player=Ledger.fresh(),afterName='',lastError='',adding=false,restoreData=null;
const readLocal=(k,f=null)=>{try{return JSON.parse(localStorage.getItem(storage+k))??f}catch{durable=false;return f}};
function storeLocal(k,value){try{if(value==null)localStorage.removeItem(storage+k);else localStorage.setItem(storage+k,JSON.stringify(value))}catch{durable=false}}
const prog={
  sound:readLocal('sound',true),music:readLocal('music',76),shots:readLocal('shots',60),foes:readLocal('foes',48),
  get difficulty(){return player[mode].difficulty},
  set difficulty(n){player[mode].difficulty=n;if(mode==='story'&&player.story.save)player.story.save.difficulty=n},
  get records(){return mode==='story'?player.story.records:mode==='free'?player.free.slots[this.difficulty].records:player.endless.records},
  get save(){return mode==='story'?player.story.save:mode==='free'?player.free.slots[this.difficulty].save:player.endless.saves[this.difficulty]},
  set save(v){if(mode==='story')player.story.save=v;else if(mode==='free')player.free.slots[this.difficulty].save=v;else player.endless.saves[this.difficulty]=v}
};
const bestKey=(id,d=prog.difficulty)=>id+'_'+d;
const currentLevel=()=>player.story.save?.id??min(levels.length,Ledger.ahead(player))-1;
const allowed=(k,r=0)=>mode!=='story'||player.caps[k]>=r;
function legacy(){
  const data=Ledger.fresh();
  try{
    if(readLocal('migrated'))return data;
    const prev=JSON.parse(localStorage.getItem('bartbroesel_theater_v1'));
    if(!prev)return data;
    for(const [i,p] of (prev.slots||[prev]).slice(0,3).entries()){
      if(!Array.isArray(p?.records))continue;
      const slot=data.free.slots[i];
      p.records.slice(0,100).forEach((r,j)=>{if(Number.isInteger(r)&&r>0&&r<=3)slot.records[j]=r});
      const v=p.save,lv=levels[v?.id];
      if(!lv||!Array.isArray(v.towers)||v.towers.length>lv.pads.length)continue;
      if(v.edition!==2){
        v.gold=max(v.gold,lv.gold+v.wave*267-v.towers.reduce((a,t)=>a+(t?.[3]||0),0));
        v.wave=min(v.wave,lv.waves.length-1)
      }
      while(v.towers.length<lv.pads.length)v.towers.push(null);
      v.called=v.called||[false,false];v.difficulty=i;v.endless=false;v.edition=2;
      for(const row of v.towers)if(row){row[2]??=0;row[3]??=unitFor(row[0]).cost||heroCost}
      slot.save=v;if(!Ledger.check(data))slot.save=null
    }
    data.free.difficulty=[0,1,2].includes(prev.difficulty)?prev.difficulty:0
  }catch{}
  return data
}
async function requestBook(payload=null,query=''){
  const timeout=new AbortController(),timer=setTimeout(()=>timeout.abort(),10000);
  try{
    const r=await fetch('/api/profiles'+query,{cache:'no-store',signal:timeout.signal,credentials:'same-origin',...(payload?{method:'POST',headers:{'Content-Type':'application/json','X-Bart':'save'},body:JSON.stringify(payload),keepalive:true}:{})});
    if(!r.ok)throw Object.assign(new Error('Profilabruf'),{status:r.status});
    return await r.json()
  }finally{clearTimeout(timer)}
}
function chooseProfile(p){
  active=p||null;player=p?.data||Ledger.fresh();mode='story';restoreData=null;
  if(p)storeLocal(cloud?'chosenCloud':'chosenLocal',p.id);
  if(p?.dirty&&cloud)flush(p);
  menuState()
}
const statusText=()=>loading?'Lade Profile …':active?.conflict?'Anderer Spielstand online':active?.failed?'Synchronisierung ausstehend':cloud?(active?.dirty?'Speichere …':'Online'):(durable?'Dieses Gerät':'Nur diese Sitzung');
function menuState(){
  $('who').textContent=active?active.name+' · '+Ledger.score(player)+' ★':'Profil wählen';
  $('who').title=statusText();
  $('go').querySelector('span').textContent=player.story.begun?'Story · Level '+(currentLevel()+1):'Story starten';
  if($('connection'))$('connection').textContent=statusText();
  if($('onlineHint'))$('onlineHint').textContent=active?statusText():'';
  if($('sync')){$('sync').hidden=!active?.failed&&!active?.conflict;$('sync').textContent=active?.conflict?'Spielstand prüfen':'Speichern steht aus'}
}
async function loadBook(force=false){
  if((loading&&profiles.length)||adding)return;
  if(profiles.some(p=>p.sending)){profileNote('Speicherung läuft noch.');return}
  loading=true;lastError='';anonymous=false;
  const old=active?.id;
  if($('connection'))$('connection').textContent='Lade Profile …';
  if(onlineBuild)try{
    const res=await requestBook();
    cloud=true;
    profiles=res.profiles.filter(p=>Ledger.check(p.data));
    for(const p of profiles){
      const backup=readLocal('pending'+p.id);
      if(backup&&Ledger.check(backup.data)){
        if((force&&p.id===old)||JSON.stringify(backup.data)===JSON.stringify(p.data))storeLocal('pending'+p.id,null);
        else{p.conflict=p.rev!==backup.rev;p.dirty=true;p.data=backup.data}
      }
    }
  }catch(e){
    if(cloud&&e.status!==401&&profiles.length){
      loading=false;lastError='Online-Speicher nicht erreichbar. Deine Kopie bleibt hier erhalten.';
      menuState();profileNote(lastError);return
    }
    anonymous=e.status===401;
    lastError=anonymous?'':'Online-Speicher nicht erreichbar. Lokale Profile sind separat.';
    cloud=false
  }
  if(!cloud)profiles=readLocal('local',[]).filter(p=>Ledger.check(p.data)&&Ledger.named(p.name));
  loading=false;
  const id=readLocal(cloud?'chosenCloud':'chosenLocal');
  chooseProfile(profiles.find(p=>p.id===id)??(profiles.length===1?profiles[0]:null));
  if(scene==='profiles'&&afterName==='ranking'){afterName='';home();handle('ranking')}
  else if(scene==='profiles'||scene==='conflict')openScene('profiles')
}
function persist(){
  if(!active)return;
  active.data=player;
  if(!cloud)storeLocal('local',profiles);
  else{
    active.dirty=true;
    storeLocal('pending'+active.id,{rev:active.rev,data:player});
    flush(active)
  }
  menuState()
}
async function flush(p){
  if(!cloud||p.sending||p.conflict)return;
  p.sending=true;
  try{
    while(p.dirty){
      const stamp=JSON.stringify(p.data);
      const ack=await requestBook({action:'save',id:p.id,rev:p.rev,data:p.data});
      p.rev=ack.rev;p.dirty=JSON.stringify(p.data)!==stamp;
      if(p.failed&&scene==='profiles'&&active===p)profileNote('Online gespeichert.');
      p.failed=false;
      storeLocal('pending'+p.id,p.dirty?{rev:p.rev,data:p.data}:null)
    }
  }catch(e){if(e.status===409)p.conflict=true;else p.failed=true}
  finally{p.sending=false;menuState();if(scene==='profiles'&&active===p&&p.conflict)openScene('conflict');else if(scene==='profiles'&&active===p&&$('connection')&&p.failed)profileNote('Verbindung unterbrochen. Deine Kopie bleibt hier gespeichert.')}
}
function saveStage(){
  if(game?.mode!=='ready')return;
  const s=game.pack();if(JSON.stringify(prog.save)===JSON.stringify(s))return;
  prog.save=s;
  if(mode==='endless'&&game.wave>0){
    const key=bestKey(game.id);
    prog.records[key]=max(prog.records[key]||0,game.wave)
  }
  persist()
}
function profileNote(s){lastError=s;const err=$('profileError');if(err)err.textContent=s}
function launchChosen(p){
  chooseProfile(p);lastError='';const action=afterName;afterName='';home();
  if(p.conflict)return openScene('conflict');
  if(action)handle(action)
}
async function newPlayer(){
  if(adding||loading)return;
  const name=Ledger.name($('playerName').value);
  if(!Ledger.named(name))return profileNote('Bitte einen Namen mit bis zu 22 Zeichen eingeben.');
  if(profiles.some(p=>p.name.toLowerCase()===name.toLowerCase()))return profileNote('Den Namen gibt es schon. Wähle das Profil oben aus.');
  adding=true;
  const data=restoreData??legacy();
  profileNote(cloud?'Profil wird gespeichert …':'');
  try{
    const id=cloud?await requestBook({action:'create',name,data}):{id:'p'+Date.now()+Math.random(),rev:1};
    const p={name,data,...id};
    profiles.push(p);if(!cloud)storeLocal('local',profiles);
    if(!restoreData)storeLocal('migrated',true);
    if(scene==='profiles')launchChosen(p)
  }catch(e){profileNote(e.status===409?'Name bereits vergeben. Bitte die Liste aktualisieren.':e.status===422?'Maximal 24 Profile je Konto.':'Profil konnte nicht gespeichert werden. Bitte erneut versuchen.')}
  finally{adding=false}
}
function exportBook(){
  if(!active)return;
  const link=document.createElement('a');
  link.href=URL.createObjectURL(new Blob([JSON.stringify({name:active.name,data:player})],{type:'application/json'}));
  link.download='Bart-und-Broesel-'+active.name+'.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000)
}
async function importBook(file){
  if(!file)return;
  try{
    if(file.size>30000)throw Error();
    const doc=JSON.parse(await file.text());
    if(!Ledger.check(doc.data))throw Error();
    restoreData=doc.data;$('playerName').value=Ledger.name(doc.name);
    $('createProfile').textContent='Kopie anlegen';
    profileNote('Bereit zum Import · '+Ledger.score(doc.data)+' Sterne. Bitte einen freien Namen wählen.')
  }catch{profileNote('Diese Datei enthält keinen gültigen Spielstand.')}
}
function retryPending(){if(cloud&&navigator.onLine)profiles.filter(p=>p.dirty).forEach(p=>flush(p))}
window.addEventListener('online',retryPending);
window.addEventListener('pageshow',e=>{if(e.persisted&&!game&&!scene&&cloud)refreshBook()});
function refreshBook(){
  if(!cloud||loading||adding||game||scene||profiles.some(p=>p.dirty||p.sending||p.conflict))return;
  const current=active?.id;
  requestBook().then(res=>{
    if(loading||adding||game||scene||active?.id!==current||profiles.some(p=>p.dirty||p.sending||p.conflict))return;
    if(profiles.some(p=>p.rev>(res.profiles.find(r=>r.id===p.id)?.rev??0)))return;
    profiles=res.profiles.filter(p=>Ledger.check(p.data));
    chooseProfile(profiles.find(p=>p.id===current)??(profiles.length===1?profiles[0]:null))
  }).catch(()=>{})
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden){retryPending();refreshBook()}});
setInterval(()=>{if(!document.hidden&&!loading&&profiles.some(p=>p.failed&&!p.conflict))retryPending()},12000);
document.addEventListener('change',e=>{if(e.target.id==='profileFile')importBook(e.target.files[0])});
document.addEventListener('keydown',e=>{if(e.target.id==='playerName'&&e.key==='Enter'){e.preventDefault();newPlayer()}});


