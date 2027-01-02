const $=id=>document.getElementById(id);
const kitchen=$('kitchenArt');
const svg=name=>'<svg aria-hidden="true"><use href="#'+name+'"/></svg>';
const btn=(a,label,c='pill',extra='')=>'<button class="'+c+'" data-act="'+a+'" '+extra+'>'+label+'</button>';
const icon=(k,num=160,cls='')=>'<canvas aria-hidden="true" class="'+cls+'" width="'+num+'" height="'+num+'" data-sprite="'+k+'"></canvas>';
const price=n=>'<span class="price">'+svg('coin')+n.toLocaleString('de-DE')+'</span>';
const roman=['I','II','III'];
const locationsArt=worlds.map((_,i)=>i?$('art'+i):kitchen);
for(const [i,img] of locationsArt.entries())img.addEventListener('load',()=>{if(game?.lv.world===i)fitBoard()});
function loadSceneArt(i){
  const img=locationsArt[i];
  if(!img.hasAttribute('src'))img.src=img.dataset.src;
  return img
}
let page=0,requested=0;

const board=$('board'), surface=board.getContext('2d',{alpha:false}), still=document.createElement('canvas'), jazz=$('jazz'), modal=$('modal');
let game=null,view=null,sel=null,scene='',speed=1,clock=0,flow=0,last=0;
let effects=[],noticeTimer,annTimer,pending=0,dirty=true;
function makeGrain(){
  const grain=document.createElement('canvas');grain.width=grain.height=164;
  const c=grain.getContext('2d');const p=c.createImageData(164,164);
  for(let i=0;i<p.data.length;i+=4){p.data[i]=72;p.data[i+1]=34;p.data[i+2]=12;p.data[i+3]=(Math.random()**3)*29}
  c.putImageData(p,0,0);document.documentElement.style.setProperty('--texture','url('+grain.toDataURL()+')')
}
function portraits(){
  const old=g;
  drawHeroCards();
  document.querySelectorAll('canvas[data-sprite]').forEach(c=>{
    let k=c.dataset.sprite;setPen(c.getContext('2d'));g.clearRect(0,0,c.width,c.height)
    if(isHero(+k)){save(c.width*(+k===12?.49:.44),c.height*.686,c.width/221);gun(+k,1.3);back()}
    else if(+k>=0){save(c.width*(+k===2?.459:.49),c.height*.666,c.width/202);gun(+k,1.3);back()}
    else{
      save(c.width*.48,c.height*.83,c.width/(food[k]?.boss||k==='a'?188:163));
      showFood(k,2.1);back()
    }
  });
  g=old
}
function drawHeroCards(t=0,only=null){
  const old=g;
  for(const canvas of document.querySelectorAll('canvas[data-actor]')){
    const button=canvas.parentElement.id==='practice';
    if(only&&only!==(button?'menu':'heroes'))continue;
    const k=+canvas.dataset.actor,dir=k===7?1:-1;
    const w=canvas.width;
    setPen(canvas.getContext('2d'));g.clearRect(0,0,w,w);
    if(button){
      // A closer view of the same smiling actor on the small menu button.
      save(w*.5,w*.495,dir*w/105,w/105);
      const p=heroAct(k,t,0,0);
      g.translate(-p.hx,3-p.hy);
      heroCoat(p);heroHead(p)
    }else{
      save(w*(k===12?.5:dir===1?.44:.56),w*.68,w/216);
      gun(k,t,0,0,dir)
    }
    back()
  }
  g=old
}
function soundButtons(){
  for(const el of document.querySelectorAll('.audio')){
    el.innerHTML=svg(prog.sound?'music':'mute');el.setAttribute('aria-label',prog.sound?'Ton ausschalten':'Ton einschalten');
    el.setAttribute('aria-pressed',String(prog.sound))
  }
}
let touched=false,ac=null;
function wake(){
  touched=true;
  if(!prog.sound||document.hidden)return;
  try{
    if(!ac||ac.state==='closed'){
      const Ctx=window.AudioContext||window.webkitAudioContext;
      if(!Ctx)return;
      if(ac)band.stop();
      ac=new Ctx();
      initFX()
    }
    if(ac.state!=='running')ac.resume().catch(()=>{});
    band.resumeMedia()
  }catch{ /* The direct player also works on browsers without Web Audio. */ }
}
function music(){
  if(!touched||document.hidden||!prog.sound||!prog.music||['pause','restart','helpPause','leave'].includes(scene)){
    band.stop();return
  }
  const target=scene==='story'||scene==='ending'?levels[requested].world:game?.lv.world;
  const staged=['story','ending','range','levels','difficulty'].includes(scene);
  const finale=!staged&&game?.bossWave&&game.mode==='active';
  const song=finale?$('bossJazz'):target===undefined?jazz:$('music'+target);
  // Keep the entire first wave at normal speed. Later waves ease into a slightly
  // faster pulse on the same source, without switching the browser's media rate.
  const pace=game?.mode==='active'&&!staged&&!finale?1+min(.08,game.wave*.0125):1;
  band.play(song,(finale?.68:target===undefined?.54:.6)*prog.music/100,pace)
}
function notice(msg,ms=2000){
  clearTimeout(noticeTimer);$('notice').textContent=msg;$('notice').hidden=false;
  noticeTimer=setTimeout(()=>$('notice').hidden=true,ms)
}
function announce(msg){
  clearTimeout(annTimer);$('announcement').textContent=msg;$('announcement').hidden=false;
  annTimer=setTimeout(()=>$('announcement').hidden=true,1750)
}
function feedback(k,a,b){
  const pos=p=>({x:p.x,y:p.y});
  const fx=(life,data)=>effects.push({age:0,life,k,...data});
  if(k==='salvo'){
    fx(.74,{a:pos(a),b:pos(b),count:a.fire});
    a.recent=effects.at(-1);popSound(12);return
  }
  if(k==='blast'){
    fx(.44,{a:pos(a),radius:b});
    if(!a.i)rocketThump();
    dirty=true;return
  }
  if(k==='bolt'||k==='flak'){
    const points=(k==='bolt'?b:[b]).map(pos);
    fx(.49,{a:pos(a),b:points[0],points,kind:a.kind,count:a.fire});
    a.recent=effects.at(-1);popSound(a.kind,.04);dirty=true;return
  }
  if(k==='promote'){
    fx(.67,{a:pos(a),slot:a.i});
    announce(unitFor(a.kind).name+' · '+unitFor(a.kind).weapon+'!');
    foley(131,1150,.38,.09,'triangle');foley(360,1580,.26,.055,'sine',.16)
  }
  if(k==='start'||k==='clear'||k==='lost'||k==='won')music();
  if(k==='shot'){
    if(food[b.kind]?.boss)dirty=true;
    fx(.84,{a:pos(a),b:pos(b),kind:a.kind,rank:a.rank,count:a.fire,ricochet:a.ricochet?.map(pos),len:stats(a).r+50});
    a.recent=effects.at(-1);
    popSound(a.kind)
    return
  }
  if(k==='spawn'){enemySound(a.kind);return}
  if(k==='pop'){fx(.79,{a:pos(a),value:a.reward,kind:a.kind,phase:a.phase,dir:view.point(a.road.at(a.d+6)).x<view.point(a).x?-1:1});enemyPop(a.kind)}
  if(k==='leak'){fx(.7,{a:pos(a),hurt:food[a.kind].hurt});foley(280,40,.35,.1,'triangle')}
  if(k==='boss'){announce(food[a.kind].name+' ist da!');}
  if(k==='broom'){fx(.78,{});foley(95,1020,.36,.065,'triangle')}
  if(k==='grow'){notice('Stoppel wächst auf Stufe '+(a.rank+1)+'!');updateSpots()}
  if(k==='build'||k==='grow'){fx(.49,{a:pos(a),slot:a.i});foley(180,1030,.17,.07,'triangle')}
  if(k==='sell')foley(530,165,.13);
  if(k==='clear'){
    if(mode==='story'){game.difficulty=prog.difficulty;game.rules=difficulties[prog.difficulty];game._waveIndex=-1}saveStage();announce('Welle geschafft!  +'+a+' Münzen')
  }
  if(k==='lost'||k==='won'){
    if(mode==='endless'){prog.save=null;persist()}
    if(k==='won'){
      prog.records[game.id]=max(prog.records[game.id],rating());
      prog.save=null;persist()
    }
    pending=.91
  }
  dirty=true
}
function rating(){return game.hearts===5?3:game.hearts>=3?2:1}
function fitBoard(){
  if(!game)return;
  const w=$('field').clientWidth,h=$('field').clientHeight;
  if(!w||!h)return;
  view=viewFor(w,h,game.lv);
  const px=min(window.devicePixelRatio||1,2.5,SQ(3500000/(w*h)));
  board.width=still.width=Math.round(px*w);board.height=still.height=Math.round(px*h);
  setPen(still.getContext('2d',{alpha:false}));g.setTransform(px,0,0,px,0,0);drawTable(view,game);
  setPen(surface);g.setTransform(px,0,0,px,0,0);
  updateSpots();paint()
}
function paint(){
  if(!game||!view)return;
  setPen(surface);
  g.drawImage(still,0,0,view.w,view.h);
  drawFrame(view,game,clock,sel,effects);if(!quiet)filmDust(view.w,view.h,clock)
}
function updateSpots(){
  if(!view||!game)return;
  $('spots').innerHTML=game.lv.pads.map((p,i)=>{
    const t=game.towers[i],a=view.pad(p),size=max(43,(t?145:120)*view.u);
    const name=t?unitFor(t.kind).name+(isHero(t.kind)?' · Held':'')+' Stufe '+(t.rank+1):'Bauplatz '+(i+1);
    return btn('slot-'+i,'','pad','aria-label="'+name+'" aria-pressed="'+(sel===i)+'" style="left:'+a.x+'px;top:'+a.y+'px;width:'+size+'px;height:'+size+'px"')
  }).join('')
}
function caption(head,line){return '<div class="caption"><b>'+head+'</b><span>'+line+'</span></div>'}
function refresh(){
  if(!game)return;
  const m=game,lv=m.lv;
  $('life').textContent=m.hearts;$('gold').textContent=m.gold;
  $('waves').textContent=m.endless?(m.wave+1)+'/∞':min(lv.waves.length,1+m.wave)+'/'+lv.waves.length;
  $('levelLabel').textContent=(mode==='story'?'Story · ':m.endless?'∞ · ':'')+(m.id+1)+' · '+lv.name;
  $('speed').textContent=speed+'×';$('speed').classList.toggle('fast',speed>1);
  let html='',busy=m.mode==='active';
  const close=btn('cancel',svg('close'),'round close','aria-label="Auswahl schließen"');
  if(sel!==null){
    const t=m.towers[sel];
    if(!t){
      html=caption('Freier Bauplatz','Du hast '+m.gold+' Münzen.')+close
    }else{
      const s=stats(t),d=unitFor(t.kind);
      const hero=isHero(t.kind),canCall=m.called.some((x,i)=>!x&&allowed(heroKinds[i]));
      html=caption((d.short||d.name)+(hero?' ★ ':' · ')+roman[t.rank],d.role+' · '+(t.kind===9?((1.4+.3*t.rank).toFixed(1).replace('.',',')+' s Halt'):t.kind===10?((70+5*t.rank)+' % langsamer'):s.hit+' Schaden')+(t.kind===6&&t.rank<2&&allowed(6,t.rank+1)?' · wächst in '+(3-t.age%3)+' W.':''));
      if(t.rank<(hero?1:2)){
        if(!allowed(t.kind,t.rank+1))html+=btn('tree','★ Stufe '+roman[t.rank+1],'pill light');
        else html+=btn('upgrade','Aufrüsten '+price(s.cost),'pill','aria-disabled="'+(s.cost>m.gold)+'"')
      }
      if(!hero&&heroKinds.some(k=>allowed(k))){
        html+=btn('heroes','<span>★ Helden</span>'+(canCall?price(heroCost):'<small>vergeben</small>'),'pill heroBtn'+(m.gold>=heroCost&&canCall?' lit':''))
      }
      html+=btn('sell','Verkaufen '+price(s.sell),'pill light')+close
    }
  }else if(busy){
    const boss=m.mobs.find(z=>food[z.kind].boss);
    const head=boss?food[boss.kind].name+' · '+Math.ceil(100*boss.hp/boss.max)+' %':m.remaining+(m.remaining===1?' Gegner übrig':' Gegner übrig');
    html=caption(head,boss?food[boss.kind].hint:'Der Besen wirft die Brösel zurück.')
      +btn('broom',svg('sweep')+(m.sweep>0?Math.ceil(m.sweep)+' s':'Besen!'),'pill','aria-label="Besen einsetzen" '+(m.sweep>0||!m.mobs.length?'disabled':''))
  }else if(m.mode==='ready'){
    const built=m.towers.some(Boolean);
    let helper=built?(m.wave===0&&m.gold>=65?'Baue ein zweites Geschütz an einer Kurve.':'Tippe zum Aufrüsten auf ein Geschütz.'):(m.id===0?'Tippe auf das grüne + und wähle den Imperial.':'Tippe auf ein + und wähle ein Geschütz.');
    if(built&&m.gold>=heroCost&&m.called.some((x,i)=>!x&&allowed(heroKinds[i])))helper='Turm antippen und unter „Helden“ befördern.';
    if(m.bossWave)helper=food[worlds[m.lv.world].boss].hint;
    html=caption(built?m.caption:lv.name,helper)+btn('wave',svg('play')+'Welle starten','cta',built?'':'disabled')
  }else html=caption(m.mode==='won'?'Geschafft!':'Aufgewacht!',lv.name);
  $('actions').classList.toggle('selected',sel!==null&&!!m.towers[sel]);
  if(html!==lastPanel){$('actions').innerHTML=html;lastPanel=html;if(sel!==null)portraits()}
  dirty=false
}
let lastPanel='';
function choose(i){
  sel=i;$('notice').hidden=true;
  if(i!==null&&game.mode==='active')$('announcement').hidden=true;
  refresh();updateSpots();paint();
  if(i!==null&&!game.towers[i])openScene('shop')
}
function begin(i,snap=null){
  pending=0;speed=1;sel=null;effects=[];clock=0;flow=0;last=0;lastPanel='';view=null;
  loadSceneArt(levels[i].world);
  game=new Match(i,snap,feedback,prog.difficulty,{endless:mode==='endless',rankCap:mode==='story'?player.caps:undefined});
  $('notice').hidden=true;$('announcement').hidden=true;
  $('start').hidden=true;$('match').hidden=false;
  dismiss();saveStage();fitBoard();refresh();
  if(!snap&&!quiet)board.animate?.([{clipPath:"circle(4% at 50% 50%)"},{clipPath:"circle(73% at 50% 50%)"}],{duration:480,easing:"ease-out"});
  if(!durable&&!cloud)notice('Speichern ist in diesem Browser gesperrt.',3500)
}
function home(){
  game=null;sel=null;view=null;pending=0;
  $('match').hidden=true;$('start').hidden=false;
  menuState();
  dismiss()
}
function dismiss(){stageShow=null;scene='';if(modal.open)modal.close();music();last=0}
function openScene(name){
  stageShow=null;scene=name;modal.className=name;
  const stacked=s=>'<div class="stack">'+s+'</div>';
  const duo=s=>'<div class="duo">'+s+'</div>';
  const heading=(k,t)=>'<div class="kicker">★ '+k+' ★</div><h2 id="modalName">'+t+'</h2>';
  const back=btn('back','Zurück','pill light');
  const foot=txt=>'<p class="footnote">'+txt+'</p>';
  let html=extraScene(name,{heading,duo,foot,stacked,back});
  switch(name){
    case 'range':html=rangeMarkup();break;
    case 'heroes':{
      const unit=unitFor(game.towers[sel].kind);
      html='<div class="rangeTop">'+price(game.gold)+'<h2 id="modalName">Helden</h2>'+btn('back',svg('close'),'round','aria-label="Zurück zum Turm"')+'</div>'+
        '<p><b>'+unit.name+'</b> wird zum Helden. Jeder Held ist einmal pro Levelversuch verfügbar.</p>'+
        '<div class="heroCards">'+legends.map((d,i)=>{
          const used=game.called[i],missing=heroCost-game.gold;
          const note=!allowed(heroKinds[i])?'Im Upgrade Shop':used?(game.towers.some(v=>v?.kind===heroKinds[i])?'Im Einsatz':'Schon eingesetzt'):missing>0?'Noch '+missing+' Münzen':'Für '+price(heroCost)+' befördern';
          return '<section class="heroCard h'+i+'">'+
            '<div class="heroStage"><canvas data-actor="'+(heroKinds[i])+'" width="270" height="270"></canvas></div>'+
            '<strong>'+d.name+'</strong><em>'+d.weapon+'</em><span>'+d.info+'</span>'+
            btn('promote-'+i,note,'pill',!allowed(heroKinds[i])||used||missing>0?'disabled':'aria-label="'+d.name+' für 1.000 Münzen befördern"')+'</section>'
        }).join('')+'</div>'+foot('1.000 Münzen pro Held, weitere 1.200 für Stufe II. Auch nach dem Verkauf bleibt der Held für diese Runde gesperrt.');break}
    case 'retire':{
      const t=game.towers[sel],name=unitFor(t.kind).name;
      html=heading('Held im Einsatz',name+' verkaufen?')+
       '<p>Du bekommst '+stats(t).sell+' Münzen. '+name+' kann in dieser Runde nicht zurückkehren.</p>'+
       duo(back+btn('confirmSale','Verkaufen','pill hot'));break}
    case 'shop':
      html='<div class="rangeTop">'+price(game.gold)+'<h2 id="modalName">Verstärkung</h2>'+btn('back',svg('close'),'round','aria-label="Auswahl schließen"')+'</div>'+
        '<div class="shopGrid">'+regularKinds.filter(i=>allowed(i)).map(i=>{const d=unitFor(i);return btn('buy-'+i,icon(i)+'<span><strong>'+(d.short||d.name)+'</strong><em>'+d.role+'</em></span>'+price(d.cost),'unit','aria-label="'+d.name+', '+d.role+', '+d.cost+' Münzen" '+(d.cost>game.gold?'disabled':''))}).join('')+
        btn('helpShop','Fähigkeiten','unit readMore')+'</div>';break;
    case 'story':case 'ending':{
      const lv=levels[requested],w=worlds[lv.world],outro=name==='ending',intro=requested===0;
      html=heading(outro?'Abspann':('Level '+(requested+1)+' · '+w.name),outro?'Feierabend!':lv.name)+
        '<div class="storyPlate"><canvas id="sample" role="img" aria-label="Animierte Filmszene" width="1152" height="'+(intro?720:576)+'"></canvas></div>'+
        '<p>'+(outro?ending:lv.intro)+'</p>'+(outro?'':newTalent(requested))+
        '<div class="credits">♫ &nbsp;'+w.theme+' &nbsp;·&nbsp; '+difficulties[prog.difficulty].name+'</div>'+
        duo(btn('home','Hauptmenü','pill light')+(outro?btn('levels','Spielplan','cta'):btn('enter',svg('play')+' Spielen','cta')));break}
    case 'shopHelp':
    case 'help':case 'helpPause':
      html=heading('So geht’s','Rette den Bart!')
        +'<p>Im Story-Modus schaltest du mit Sternen Türme und Stufen unter „Upgrade Shop“ frei. Freies Spiel und Endlos bieten alle Geschütze. Die Brösel wollen einziehen. Erreichen sie die rote Tür, verlierst du Herzen. Bei null wacht der Herr auf!</p>'
        +'<p>Tippe auf ein <b>+</b> am Weg und kaufe ein Geschütz. Starte die Welle. Die Barbiere zielen und feuern selbst.</p>'
        +types.map((d,i)=>'<div class="explain">'+icon(i)+'<span><b>'+d.name+'</b> · '+d.info+'</span></div>').join('')
        +'<p>Tippe einen Turm an, um ihn aufzurüsten, zu verkaufen oder zum <b>Helden</b> zu machen. Die Brösel warten, bis du fertig bist.</p>'
        +'<p>Für je <b>1.000 Münzen</b> kann jeder Turm auf jeder Stufe zu Marcel, Linus oder der Flugstaffel Hedi und Heidi werden. Stufe II kostet weitere 1.200 Münzen. Jeder Held ist pro Versuch einmal verfügbar, auch wenn du ihn verkaufst.</p>'
        +legends.map((d,i)=>'<div class="explain">'+icon(heroKinds[i])+'<span><b>'+d.name+' · '+d.weapon+'</b> · '+d.info+'</span></div>').join('')
        +'<p>Jedes Kapitel hat fünf Level. Ab Kapitel 6 verzweigen sich die Wege, ab Kapitel 11 gibt es zwei Eingänge und ab Kapitel 16 drei. Der Endboss kommt in der letzten Welle des fünften Levels, im Finale in Welle 25. Er kostet alle fünf Herzen, wenn er durchkommt.</p>'
        +foot('Der Besen bremst den ganzen Pulk und lädt in 24 Sekunden nach. Für fünf Herzen gibt es drei Sterne, für drei oder vier Herzen zwei, sonst einen. In der Rangliste zählt deine beste Story-Wertung je Level.')
        +stacked(btn('back','Alles klar!','cta'));break;
    case 'pause':
      html=heading('Kurze Pause',game.lv.name)+'<p>'+difficulties[prog.difficulty].name+' · Level '+(game.id+1)+' · Welle '+(1+game.wave)+(game.endless?' · Endlos':' von '+game.lv.waves.length)+'</p>'
       +stacked(btn('back',svg('play')+' Weiter','cta'))
       +duo(btn('lex','Lexikon','pill light')+btn('settings','Einstellungen','pill light'))
       +duo(btn('help','Hilfe','pill light')+(mode==='story'?btn('tree','★ Upgrade Shop','pill light'):btn('range','Schießstand','pill light')))
       +duo(btn('restart','Neu starten','pill')+btn('home','Hauptmenü','pill'))
       +foot(durable?'Gespeichert wird am Wellenanfang · '+statusText()+'':'Der Spielstand bleibt nur in dieser Sitzung erhalten.');break;
    case 'restart':
      html=heading('Von vorn','Level neu starten?')+'<p>Du beginnst wieder bei der ersten Welle. Deine Sterne bleiben erhalten.</p>'
      +stacked(btn('again','Neu starten','pill hot')+back);break;
    case 'leave':
      html=heading('Level wechseln','Spielstand ersetzen?')+'<p>Du hast noch eine Runde in Level '+(prog.save.id+1)+'. Wenn du jetzt wechselst, bleiben deine gewonnenen Sterne erhalten.</p>'
      +stacked(btn('change','Level '+(requested+1)+' starten','cta')+back);break;
    case 'lost':
      if(game.endless){html=heading('Endlos · Level '+(game.id+1),'Vorhang zu!')+'<p>'+game.wave+' Wellen geschafft · '+game.kills+' Gegner gestoppt.</p>'+stacked(btn('board-'+game.id,'Rangliste','cta'))+duo(btn('again','Neu starten')+btn('home','Hauptmenü','pill light'));break}
      html=heading('Oje, aufgewacht!','Die Brösel ziehen ein.')+icon('a',260,'art')+'<p>Welle '+(game.wave+1)+' · '+game.kills+' Gegner gestoppt. Probier das Walross an einer engen Kurve.</p>'
        +stacked(btn('retry','Welle wiederholen','cta'))+duo(btn('again','Level neu starten')+btn('home','Hauptmenü','pill light'));break;
    case 'won':{
      const done=game.id+1===levels.length,r=rating();
      html=heading(done?'Ende des zwanzigsten Akts':'Level '+(game.id+1)+' geschafft',done?'Der Bart ist gerettet!':'Er schläft noch!')
       +'<div class="rate">'+'★'.repeat(r)+'<span class="dim">'+'★'.repeat(3-r)+'</span></div>'
       +'<p>'+game.kills+' Gegner gestoppt · '+game.hearts+' von 5 Herzen</p>'
       +foot(done?'Die Mieter packen ihre Koffer.':'Nächster Halt · '+levels[game.id+1].name)
       +stacked(done?btn('endcard','Abspann','cta'):btn('next',svg('play')+' Weiter zu Level '+(game.id+2),'cta'))
       +duo(btn('again','Nochmal')+btn('levels','Level wählen','pill light'))+(mode==='story'?duo(btn('tree','★ Upgrade Shop · '+Ledger.credits(player),'pill light')+btn('home','Hauptmenü','pill light')):'');break}
  }
  $('inner').innerHTML=html;portraits();sceneReady(name);
  if(name==='levels'){
    const art=loadSceneArt(page),pan=$('panorama');
    const fill=()=>{if(art.naturalWidth)pan.getContext('2d').drawImage(art,0,0,art.naturalWidth,art.naturalHeight*.29,0,0,pan.width,pan.height)};
    if(art.complete)fill();else art.addEventListener('load',fill,{once:true})
  }
  if(!modal.open)modal.showModal();
  if(['range','story','ending'].includes(name)){
    loadSceneArt(name==='range'?0:levels[requested].world);setupShow();soundButtons()
  }
  modal.scrollTop=0;music()
}
function goBack(){
  if(extraBack())return;
  if(scene==='heroes'||scene==='retire'){dismiss();refresh();return}
  if(scene==='shopHelp')return openScene('shop');
  if(scene==='shop'){dismiss();choose(null);return}
  if(scene==='range'&&game)return openScene('pause');
  if(scene==='levels'||scene==='story'||scene==='difficulty'||scene==='ending')return home()
  if(scene==='helpPause'||scene==='restart')return openScene('pause');
  if(scene==='leave')return openScene('levels');
  if(scene==='lost'||scene==='won')return home();
  dismiss()
}
function resumeCampaign(){
  if(prog.save)return begin(prog.save.id,prog.save);
  if(prog.records.every(Boolean))return handle('levels');
  requested=currentLevel();openScene('story')
}
function handle(act){
  const [k,part,sub]=act.split('-'),n=Number(part);
  if(k==='sound'){
    prog.sound=!prog.sound;storeLocal('sound',prog.sound);wake();soundButtons();mixFX();music();if(scene==='settings')openScene(scene);return
  }
  wake();music();foley(370,140,.061,.045,'triangle');
  if(k==='film'){toggleFilm();return}
  endFilm();
  if(extraHandle(k,n,part,sub))return;
  if(scene==='range'&&k!=='back')return rangeHandle(k,n);
  if(k==='go'){mode='story';return player.story.begun?resumeCampaign():openScene('difficulty')}
  if(k==='playmode'||k==='mode'){
    prog.difficulty=n;if(k==='playmode')player.story.begun=true;persist();
    if(k==='playmode')return resumeCampaign();
    return openScene('levels')
  }
  if(k==='levels'){
    page=levels[game?.id??prog.save?.id??(mode==='story'?currentLevel():0)].world;
    return openScene('levels')
  }
  if(k==='page'){page=n;return openScene('levels')}
  if(k==='act'){
    if(mode==='story'&&n>=Ledger.ahead(player))return;
    requested=n;
    if(prog.save&&prog.save.id!==n)return openScene('leave');
    if(prog.save)return begin(n,prog.save);
    return mode==='story'?openScene('story'):begin(n)
  }
  if(k==='endcard'){requested=levels.length-1;return openScene('ending')}
  if(k==='change')return mode==='story'?openScene('story'):begin(requested);
  if(k==='enter')return begin(requested);
  if(k==='helpShop')return openScene('shopHelp');
  if(k==='help')return openScene(game?'helpPause':'help');
  if(k==='back')return goBack();
  if(k==='home')return home();
  if(!game)return;
  const m=game;
  if(k==='again')return begin(m.id);
  if(k==='next'){requested=m.id+1;return mode==='story'?openScene('story'):begin(requested)}
  if(k==='retry')return begin(m.id,prog.save);
  if(pending||['won','lost'].includes(m.mode))return;
  if(k==='pause')return openScene('pause');
  if(k==='restart')return openScene('restart');
  if(k==='speed'){speed=3-speed;return refresh()}
  if(k==='cancel')return choose(null);
  if(k==='slot')return choose(n===sel?null:n);
  if(k==='wave'){if(mode==='story'){m.difficulty=prog.difficulty;m.rules=difficulties[prog.difficulty]}saveStage();m.start();return refresh()}
  if(k==='broom'){if(m.broom())refresh();return}
  if(sel===null)return;
  if(k==='heroes'&&m.towers[sel]&&!isHero(m.towers[sel].kind))return openScene('heroes');
  if(k==='promote'&&scene==='heroes'){
    if(!m.promote(sel,n))return;
    dismiss();saveStage();choose(null);return
  }
  if(k==='buy'){
    if(scene==='shop')dismiss();
    if(!m.buy(sel,n)){notice('Noch '+(types[n].cost-m.gold)+' Münzen nötig.');return}
  }else if(k==='upgrade'){
    const t=m.towers[sel],u=unitFor(t.kind).ups[t.rank];
    if(!m.improve(sel)){notice('Noch '+(stats(t).cost-m.gold)+' Münzen nötig.');return}
    announce(u)
  }else if(k==='sell'||k==='confirmSale'){
    if(k==='sell'&&isHero(m.towers[sel].kind))return openScene('retire');
    if(k==='confirmSale')dismiss();
    const val=stats(m.towers[sel]).sell;
    if(m.towers.filter(Boolean).length===1&&m.gold+val<45){notice('Du brauchst noch ein Geschütz.');return}
    m.sell(sel)
  }else return;
  saveStage();choose(null)
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(b&&!b.disabled)handle(b.dataset.act);
  else if(!modal.open&&game&&sel!==null&&e.target===$('spots'))choose(null)
});
modal.addEventListener('cancel',e=>{e.preventDefault();goBack()});
document.addEventListener('keydown',e=>{
  if(!modal.open&&e.key==='Escape'&&game){
    e.preventDefault();if(sel!==null)choose(null);else if(!pending)openScene('pause')
  }
});
function autoPause(){
  if(game?.mode==='active'&&!modal.open)openScene('pause');
  band.stop();last=0
}
function pageBack(){
  if(touched&&prog.sound&&!document.hidden){wake();music()}
}
function resumeOnTap(){
  if(document.hidden||!prog.sound)return;
  if(!touched||ac&&ac.state!=='running'){wake();music()}
  else band.resumeMedia()
}
document.addEventListener('visibilitychange',()=>document.hidden?autoPause():pageBack());
window.addEventListener('pagehide',autoPause);
window.addEventListener('pageshow',pageBack);
window.addEventListener('focus',pageBack);
document.addEventListener('pointerup',resumeOnTap,{passive:true});
if(typeof ResizeObserver==='function')new ResizeObserver(fitBoard).observe($('field'));
else window.addEventListener('resize',fitBoard);
let lastFrame=0,lastCardFrame=0;
function frame(now){
  requestAnimationFrame(frame);
  if(playingFilm)advanceFilm(now);
  if(!quiet&&!document.hidden&&now-lastCardFrame>=1000/18&&(scene==='heroes'||(!scene&&!game&&!playingFilm))){
    drawHeroCards(now/1000,scene==='heroes'?'heroes':'menu');lastCardFrame=now
  }
  if(stageShow&&!document.hidden)advanceShow(now);
  if(scene==='foe'&&!document.hidden)foeFrame(now);
  if(document.hidden||modal.open||!game||!view||(sel!==null&&game.mode==='active')){last=0;return}
  if(now-lastFrame<1000/(game.mode==='active'?62:25))return;
  const dt=last?min((now-last)/1000,.12):0;last=lastFrame=now;
  const advance=sel===null&&game.mode==='active'?dt*speed:dt;
  if(sel===null||game.mode!=='active')clock+=advance;
  if(sel===null){
    if(game.mode==='active'){
      const sweep=Math.ceil(game.sweep);
      flow+=advance;
      while(flow>=1/60){
        flow-=1/60;game.tick(1/60)
      }
      if(Math.ceil(game.sweep)!==sweep)dirty=true
    }else flow=0;
    for(const z of effects)z.age+=min(advance,z.k==='shot'?.07:.15);
    if(effects.length)effects=effects.filter(z=>z.age<z.life)
  }
  if(dirty)refresh();
  paint();
  if(pending>0){pending-=dt;if(pending<=0){pending=0;openScene(game.mode)}}
}
const quiet=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let playingFilm=false,filmTime=0,plateView=null,lastFilmTick=0,celIndex=-1;
const projector=$('reelCanvas'),scenery=document.createElement('canvas');
function endFilm(){
  if(!playingFilm)return;
  playingFilm=false;projector.hidden=true;
  $('watch').innerHTML=svg('play')+'<span>Vorspann ansehen</span>'
}
function toggleFilm(){
  if(playingFilm){endFilm();return}
  playingFilm=true;filmTime=0;lastFilmTick=0;celIndex=-1;projector.hidden=false;
  $('watch').innerHTML=svg('close')+'<span>Vorspann beenden</span>';
  plateView=null
}
function advanceFilm(now){
  if(document.hidden||!kitchen.naturalWidth){lastFilmTick=0;return}
  if(!plateView){
    scenery.width=projector.width;scenery.height=projector.height;
    setPen(scenery.getContext('2d'));g.scale(4/3,4/3);plateView=shortPlate()
  }
  let prev=filmTime;
  filmTime+=lastFilmTick?min(.095,(now-lastFilmTick)/1000):0;lastFilmTick=now;
  if(filmTime>=reelLength){endFilm();return}
  const index=Math.floor(filmTime*24);if(index===celIndex)return;
  celIndex=index;
  setPen(projector.getContext('2d'));g.setTransform(4/3,0,0,4/3,0,0);
  g.drawImage(scenery,0,0,960,600);
  shortScene(filmTime,plateView);
  for(let [cue,a,b,len] of [[3.39,130,570,.21],[4.96,460,51,.1],[5.19,196,1140,.28],[6.26,530,96,.19]]){
    if(prev<cue&&filmTime>=cue)foley(a,b,len,.062,'triangle')
  }
}
makeGrain();soundButtons();drawHeroCards();home();loadBook();
if(location.hash==='#flugstaffel'){openScene('range');rangeHandle('test',12);rangeHandle('fire')}
else if(location.hash==='#schiessstand'||location.hash==='#helden'){openScene('range');if(location.hash==='#helden')rangeHandle('test',7)}
else if(location.hash==='#level')handle('free');
requestAnimationFrame(frame);
