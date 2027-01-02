let bookTab=0,foe='c',foeJump=0,lastFoe=0,boardId=-1,boardDiff=1,boardReturn='',settingsBack='',treeBack='',lexBack='',rangeBack='';
const escapeText=v=>String(v).replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[k]);
const tabBtn=(act,title,selected)=>btn(act,title,'pick','aria-pressed="'+selected+'"');
const tabs=(prefix,list,index)=>'<div class="modes">'+list.map((x,i)=>tabBtn(prefix+'-'+i,x,i===index)).join('')+'</div>';
const diffNames=difficulties.map(d=>d.name);
const closeBtn=()=>btn('back',svg('close'),'round','aria-label="Zurück"');
const bar=title=>'<div class="rangeTop"><h2 id="modalName">'+title+'</h2>'+closeBtn()+'</div>';
const noteText=t=>'<p class="footnote">'+t+'</p>';
const tipStage=(id,k)=>[0,1,2].find(r=>r>Ledger.base[k]&&Ledger.gate(k,r)===id+1);
const tipAt=id=>[...heroKinds,...regularKinds].find(k=>tipStage(id,k)!==undefined);
function newTalent(id){
  const k=tipAt(id);
  if(k===undefined||mode!=='story')return '';
  const r=tipStage(id,k),d=unitFor(k);
  if(allowed(k,r))return '';
  return btn('tree',icon(k)+'<span>Neu im Upgrade Shop · '+d.name+' '+roman[r]+'<small>'+(r?d.ups[r-1]:d.role)+' · '+Ledger.fee(k,r)+' ★</small></span>›','pill act unlock')
}
function profilePanel(){
  const local=!cloud&&!loading;
  const multi=profiles.map((p,i)=>btn('pick-'+i,'<b>'+(active===p?'✓':i+1)+'</b><span>'+escapeText(p.name)+'<small>Story · Level '+min(100,Ledger.ahead(p.data))+'</small></span><i>'+Ledger.score(p.data)+' ★</i>','pill act')).join('');
  return bar('Spielprofile')+'<p class="status" id="connection">'+statusText()+'</p>'+
    (loading?'':(anonymous?'<a class="pill" target="_top" href="/signin-with-chatgpt?return_to=/spiel.html">Für Gerätewechsel anmelden</a>':'')+
    noteText(local?'Lokale Profile und Ranglisten gelten für diesen Browser. Mit der Profildatei kannst du umziehen.':'Auf einem anderen Gerät mit demselben Konto anmelden und hier den Namen wählen. Mitspieler sehen Namen, Sterne und Rekorde.')+
    '<div class="stack">'+multi+'</div>'+
    '<div class="entry"><input type="text" autocomplete="off" id="playerName" aria-label="Neuer Profilname" placeholder="Neuer Name" maxlength="22">'+btn('create','Anlegen','pill','id="createProfile"')+'</div>'+
    '<div role="status" id="profileError">'+escapeText(lastError)+'</div>'+
    (active?.conflict?btn('resolve','Spielstand prüfen','pill hot'):'')+
    '<div class="duo">'+(active?btn('export','Export','pill light'):'')+btn('import','Import','pill light')+'<input id="profileFile" type="file" accept=".json,application/json" hidden></div>'+
    (onlineBuild?btn('reload',active?.failed?'Erneut speichern':'Online-Stand aktualisieren','link'):''))
}
function planPanel(){
  const story=mode==='story',endless=mode==='endless',cap=Ledger.ahead(player);
  return '<div class="rangeTop"><h2 id="modalName">'+(story?'Story':endless?'Endlos':'Freies Spiel')+'</h2>'+
    (story?'<span class="totalStars">★ '+Ledger.score(player)+' / 300</span>':btn('switchPlay',endless?'Freies Spiel':'∞ Endlos','pick'))+closeBtn()+'</div>'+
    (story?'<div class="modes">'+btn('resume','Weiter · '+(currentLevel()+1),'pick')+btn('tree','★ Upgrade Shop · '+Ledger.credits(player),'pick')+btn('settings',diffNames[prog.difficulty],'pick')+'</div>':tabs('mode',diffNames,prog.difficulty))+
    '<div class="postcard"><canvas width="930" height="180" id="panorama"></canvas>'+
    '<div class="city"><small>Kapitel '+(page+1)+' von 20'+(page>=10?' · '+(page>=15?3:2)+' Eingänge':page>=5?' · Weggabelungen':'')+'</small><strong>'+worlds[page].name+'</strong></div>'+
    btn('page-'+((page+19)%20),'‹','round prev','aria-label="Voriges Kapitel"')+btn('page-'+((page+1)%20),'›','round nextWorld','aria-label="Nächstes Kapitel"')+'</div>'+
    '<div class="worlds">'+worlds.map((w,i)=>btn('page-'+i,i+1,'pick','aria-label="Kapitel '+(i+1)+' · '+w.name+'" aria-pressed="'+(i===page)+'"')).join('')+'</div>'+
    '<div class="acts">'+levels.slice(page*5,page*5+5).map(v=>{
      const i=v.id,run=prog.save?.id===i,locked=story&&i>=cap,record=endless?prog.records[bestKey(i)]||0:prog.records[i];
      const sub=locked?'Nach Level '+i:run?'Weiter · Welle '+(prog.save.wave+1):endless?'Rekord · '+record+' Wellen':v.waves.length+' Wellen'+(v.step===4?' · '+food[worlds[v.world].boss].name:' · '+v.pads.length+' Plätze');
      const line=btn('act-'+i,'<b>'+(i+1)+'</b><span>'+v.name+'<small>'+sub+'</small></span><i>'+(endless?'∞':'★'.repeat(record))+'</i>','pill act'+(v.step===4?' headliner':''),locked?'disabled':'');
      return endless?'<div class="endRow">'+line+btn('board-'+i,svg('cup'),'pick','aria-label="Rangliste Level '+(i+1)+'"')+'</div>':line
    }).join('')+'</div>'
}
let upgradePage=0;
function talentPanel(){
  const n=Ledger.credits(player),lv=Ledger.ahead(player),perfect=Ledger.perfect(player);
  const rows=(upgradePage?heroKinds:regularKinds).map(k=>{
    const d=unitFor(k),r=player.caps[k],hero=isHero(k);
    const choices=roman.slice(0,hero?2:3).map((text,j)=>{
      const have=r>=j,open=Ledger.eligible(player,k,j)&&j===r+1,cost=Ledger.fee(k,j);
      const desc=have?'freigeschaltet':cost+' Sterne, ab Level '+Ledger.gate(k,j)+(hero?', '+Ledger.need(k,j)+' perfekte Level':'');
      return btn('skill-'+k+'-'+j,'<b>'+text+'</b><small>'+(have?'✓':cost+' ★')+'</small>'+(have?'':'<em>Lv. '+Ledger.gate(k,j)+(hero?'<i>'+Ledger.need(k,j)+' × 3★</i>':'')+'</em>'),
        'node '+(have?'got':open?'available':''),(!open||cost>n?'disabled ':'')+'aria-label="'+d.name+' '+text+', '+desc+'"')
    }).join('');
    const next=r+1,done=next>(hero?1:2),need=Ledger.need(k,next),charge=Ledger.fee(k,next);
    const name=next?d.ups[next-1]:d.role,missing=done?'':[
      lv<Ledger.gate(k,next)?'Level '+Ledger.gate(k,next):'',
      perfect<need?need+' perfekte Level':'',n<charge?'noch '+(charge-n)+' ★':''
    ].filter(Boolean);
    const status=done?'Alle Stufen aktiv':missing.length?missing.join(' · ').replace(/^noch/,'Noch'):'Bereit für Stufe '+roman[next];
    const hint=hero?(r<0?d.info:d.boost):'';
    return '<section class="shopRow'+(hero?' squad':'')+'"><div class="branch">'+icon(k)+
      '<span><b>'+d.name+'</b><small>'+(done?d.role:name)+'</small></span><div class="nodes">'+choices+'</div></div>'+
      (hero?'<div class="pilotInfo">'+hint+'</div>':'')+'<div class="lockText'+(done||!missing.length?' clear':'')+'">'+status+'</div></section>'
  });
  return bar('Upgrade Shop')+'<div class="wallet"><b>'+n+' ★ verfügbar</b><span>'+Ledger.score(player)+' ★ verdient<br>'+perfect+(perfect===1?' perfektes Level':' perfekte Level')+'</span></div>'+
    tabs('aisle',['Türme','★ Helden'],upgradePage)+
    noteText(upgradePage?'Mit fünf Herzen schaffst du ein perfektes Level. Jeder Held kostet im Spiel 1.000 Münzen, Stufe II weitere 1.200.':
    'Tippe auf eine goldene Stufe, um sie dauerhaft freizuschalten. Im Level zahlst du mit Münzen. Dein Rang bleibt erhalten.')+
    rows.join('')+btn('back','Zurück','pill')
}
function lexPanel(){
  const isEnemy=bookTab!==0,list=isEnemy?Object.keys(food).filter(k=>!!food[k].boss===(bookTab===2)):[...heroKinds,...regularKinds];
  return bar('Lexikon')+tabs('category',['Türme','Gegner','Bosse'],bookTab)+
    '<div class="catalogue">'+list.map(k=>{
      const d=isEnemy?food[k]:unitFor(k);
      return btn((isEnemy?'foe-':'demo-')+k,icon(k)+'<span>'+d.name+'<small>'+(isEnemy?d.hp.toLocaleString('de-DE')+' LP · Tempo '+d.speed:d.weapon)+'</small></span>','entryCard')
    }).join('')+'</div>'+(isEnemy?noteText('Basiswerte vor Kapitel- und Schwierigkeitsbonus.'):'')
}
function foePanel(){
  const d=food[foe];
  return bar(d.name)+'<button class="enemyStage" data-act="listen" aria-label="Geräusch abspielen"><canvas id="encounter" width="720" height="368"></canvas></button><p>'+d.hint+'</p>'+
    '<div class="stats">'+d.hp.toLocaleString('de-DE')+' LP · Tempo '+d.speed+' · '+d.hurt+(d.hurt===1?' Herz':' Herzen')+'</div>'+
    '<div class="duo">'+btn('back','Lexikon','pill light')+btn('listen',svg('music')+' Anhören','cta')+'</div>'
}
function foeFrame(now){
  if(now-lastFoe<34)return;
  lastFoe=now;const age=(now-foeJump)/1000,t=quiet?0:now/1000,bob=age<.55?sin(age*PI/.55):0;
  setPen($('encounter').getContext('2d'));g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,720,368);
  const x=360+42*sin(t*1.6);spot(x,311,106);
  save(x,301-36*bob,food[foe].boss?1.69:2.01);showFood(foe,t*7);back();
  if(bob>0)for(let f of [-1,1])shine(x+f*165,150-32*bob,25*bob,t)
}
function boardPanel(){
  const select=boardId<0?noteText('Die besten Story-Sterne je Level zählen. Ausgaben im Upgrade Shop ändern deinen Rang nicht.'):
    '<select aria-label="Level wählen" id="pickBoard">'+levels.map(v=>'<option value="'+v.id+'" '+(boardId===v.id?'selected':'')+'>'+(v.id+1)+' · '+v.name+'</option>').join('')+'</select>'+tabs('boardDiff',diffNames,boardDiff)+noteText('Vollständig überstandene Wellen');
  return bar('Rangliste')+'<div class="modes">'+tabBtn('starBoard','Story',boardId<0)+tabBtn('waveBoard','∞ Endlos',boardId>=0)+'</div>'+select+
    '<div id="leaders" aria-live="polite">Lade Rangliste …</div>'+noteText(cloud?'Gemeinsame Online-Rangliste':'Profile auf diesem Gerät')+btn('back','Zurück','pill light')
}
async function loadBoard(){
  const root=$('leaders'),key=boardId<0?'story':bestKey(boardId,boardDiff);
  try{
    let rows;
    if(cloud){
      rows=(await requestBook(null,'?board='+key)).list;
      for(const p of profiles)if(!p.conflict){
        const row=rows.find(x=>x.id===p.id);
        const score=key==='story'?Ledger.score(p.data):p.data.endless.records[key]||0;
        if(row)row.score=max(row.score,score);else if(score||key==='story')rows.push({id:p.id,name:p.name,score})
      }
    }else rows=profiles.map(p=>({id:p.id,name:p.name,score:key==='story'?Ledger.score(p.data):p.data.endless.records[key]||0})).filter(p=>p.score||key==='story');
    rows.sort((a,b)=>b.score-a.score||a.name.localeCompare(b.name,'de'));
    let rank=0;
    root.innerHTML=rows.map(({name,id,score},i)=>{
      if(!i||score!==rows[i-1].score)rank=i+1;
      return '<div class="standing '+(id===active?.id?'mine':'')+'"><b>'+rank+'.</b><span>'+escapeText(name)+'</span><b>'+score+(key==='story'?' / 300 ★':score===1?' Welle':' Wellen')+'</b></div>'
    }).join('')||'<p>Noch kein Eintrag. Wer legt vor?</p>'
  }catch{root.textContent='Rangliste derzeit nicht erreichbar.'}
}
document.addEventListener('change',e=>{if(e.target.id==='pickBoard'){boardId=+e.target.value;openScene('ranking')}});
document.addEventListener('input',e=>{
  const field=e.target.dataset.mix;if(!field)return;
  prog[field]=+e.target.value;storeLocal(field,prog[field]);e.target.nextElementSibling.textContent=prog[field]+' %';music();mixFX()
});
function extraScene(n,{heading,duo,foot,stacked,back}){
  if(n==='profiles')return profilePanel();
  if(n==='conflict')return bar('Zwei Spielstände')+'<p>Auf einem anderen Gerät wurde weitergespielt. Exportiere zuerst die lokale Kopie, falls du sie behalten möchtest. Beim Laden wird der lokale Stand ersetzt.</p>'+stacked(btn('export','Lokale Kopie exportieren','pill light')+btn('reload','Online-Stand laden','cta'));
  if(n==='difficulty')return heading('Story · 100 Level','Schwierigkeit')+stacked(difficulties.map((d,i)=>btn('playmode-'+i,icon([6,3,5][i])+'<span>'+d.name+'<small>'+d.help+'</small></span>'+(i===player.story.difficulty?'✓':'›'),'pill act')).join('')+back)+foot('Du kannst die Schwierigkeit in den Einstellungen ändern. Vier Türme begleiten dich von Anfang an.');
  if(n==='levels')return planPanel();
  if(n==='lex')return lexPanel();
  if(n==='foe')return foePanel();
  if(n==='talents')return talentPanel();
  if(n==='ranking')return boardPanel();
  if(n==='settings')return bar('Einstellungen')+'<p>Story · Schwierigkeit</p>'+tabs('storyDiff',diffNames,player.story.difficulty)+
    foot(game&&mode==='story'?'Gilt ab dem nächsten Wellenstart. Eine laufende Welle bleibt unverändert.':'Im freien Spiel und in Endlos wählst du den Schwierigkeitsgrad im Spielplan.')+
    '<div class="mixer">'+['music','shots','foes'].map((k,i)=>'<label>'+['Musik','Türme','Gegner'][i]+'<input data-mix="'+k+'" type="range" min="0" max="100" value="'+prog[k]+'"><output>'+prog[k]+' %</output></label>').join('')+'</div>'+
    duo(btn('sound',svg(prog.sound?'music':'mute')+(prog.sound?'Ton aus':'Ton an'),'pill light')+btn('back','Fertig','pill'))+
    (active&&!game?duo(btn('levelsStory','Story-Spielplan','pill light')+btn('profiles','Profile','pill light')):'');
  return ''
}
function sceneReady(n){
  if(n==='ranking')loadBoard();
  if(n==='foe'){lastFoe=0;foeFrame(performance.now())}
  if(n==='profiles'&&restoreData&&$('createProfile'))$('createProfile').textContent='Kopie anlegen'
}
function returnScene(n){
  if(n==='match'){dismiss();refresh();return}
  if(!n){if(!game)home();else openScene('pause');return}
  openScene(n)
}
function extraBack(){
  switch(scene){
    case 'profiles':case 'conflict':afterName='';restoreData=null;return home(),true;
    case 'ranking':return returnScene(boardReturn),true;
    case 'settings':return returnScene(settingsBack),true;
    case 'talents':return returnScene(treeBack),true;
    case 'lex':return returnScene(lexBack),true;
    case 'range':return returnScene(rangeBack),true;
    case 'foe':return openScene('lex'),true;
  }
  return false
}
function extraHandle(k,n,part,sub){
  if(k==='ranking'&&loading){afterName=k;openScene('profiles');return true}
  if(['free','infinite','go','talents','levelsStory','resume'].includes(k)&&(loading||!active||active.conflict)){
    afterName=k;openScene(active?.conflict?'conflict':'profiles');return true
  }
  switch(k){
    case 'profiles':afterName='';lastError='';restoreData=null;openScene(active?.conflict?'conflict':'profiles');break;
    case 'resolve':openScene('conflict');break;
    case 'reload':if(active?.failed&&!active.conflict){retryPending();profileNote('Erneuter Speicherversuch …');break}loadBook(scene==='conflict');break;
    case 'pick':if(loading||adding)break;if(profiles[n])launchChosen(profiles[n]);break;
    case 'create':newPlayer();break;
    case 'export':exportBook();break;
    case 'import':$('profileFile').click();break;
    case 'settings':settingsBack=scene;openScene('settings');break;
    case 'storyDiff':
      if(!active||active.conflict){afterName='settings';openScene(active?.conflict?'conflict':'profiles');break}
      player.story.difficulty=n;if(player.story.save)player.story.save.difficulty=n;
      if(game&&mode==='story'&&game.mode==='ready'){game.difficulty=n;game.rules=difficulties[n];game._waveIndex=-1}
      if(active)persist();openScene('settings');break;
    case 'levelsStory':mode='story';if(!player.story.begun)openScene('difficulty');else handle('levels');break;
    case 'resume':mode='story';resumeCampaign();break;
    case 'free':case 'infinite':mode=k==='free'?'free':'endless';page=levels[prog.save?.id||0].world;openScene('levels');break;
    case 'switchPlay':mode=mode==='free'?'endless':'free';openScene('levels');break;
    case 'talents':case 'tree':{
      const k0=scene==='story'?tipAt(requested):game?.towers[sel]?.kind;
      upgradePage=isHero(k0)?1:0;treeBack=scene||((game&&k==='tree')?'match':'');openScene('talents');break
    }
    case 'aisle':upgradePage=n===1?1:0;openScene('talents');break;
    case 'skill':{
      const rank=Number(sub),cost=Ledger.fee(n,rank),y=modal.scrollTop;
      if(active&&!active.conflict&&player.caps[n]===rank-1&&Ledger.eligible(player,n,rank)&&Ledger.credits(player)>=cost){
        player.caps[n]=rank;persist();foley(280,1020,.24,.065,'triangle');openScene('talents');modal.scrollTop=y
      }
      break}
    case 'ranking':case 'board':boardReturn=scene;boardId=k==='board'?n:-1;boardDiff=player.endless.difficulty;openScene('ranking');break;
    case 'starBoard':boardId=-1;openScene('ranking');break;
    case 'waveBoard':boardId=boardId<0?0:boardId;openScene('ranking');break;
    case 'boardDiff':boardDiff=n;openScene('ranking');break;
    case 'lex':lexBack=scene;bookTab=0;openScene('lex');break;
    case 'category':bookTab=n;openScene('lex');break;
    case 'foe':foe=part;openScene('foe');foeJump=performance.now();enemySound(foe,true);break;
    case 'listen':if(!prog.sound){prog.sound=true;storeLocal('sound',true);wake();soundButtons();mixFX();music()}foeJump=performance.now();enemySound(foe,true);break;
    case 'range':rangeBack=scene;openScene('range');break;
    case 'demo':rangeBack='lex';openScene('range');rangeHandle('test',n);rangeHandle('fire');break;
    default:return false
  }
  return true
}
