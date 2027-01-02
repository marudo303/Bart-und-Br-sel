// Tiny percussion synthesizer. Nothing is scheduled until a real game event or an audition.
let shotBus,foeBus,uiBus,noiseBuf,lastEnemy=-1,lastShot=-1,voices=0;
const cooldowns=new Map();
function initFX(){
  if(shotBus?.context===ac)return;
  cooldowns.clear();voices=0;lastEnemy=lastShot=-1;
  const bus=()=>{const v=ac.createGain();v.gain.value=0;v.connect(ac.destination);return v};
  shotBus=bus();foeBus=bus();uiBus=bus();
  noiseBuf=ac.createBuffer(1,Math.floor(ac.sampleRate*.5),ac.sampleRate);
  const a=noiseBuf.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;
  mixFX()
}
function mixFX(){
  if(!ac||!shotBus)return;
  for(const [b,v] of [[uiBus,.50*prog.shots/100],[shotBus,.82*prog.shots/100],[foeBus,.53*prog.foes/100]]){
    b.gain.setTargetAtTime(prog.sound?v:0,ac.currentTime,.01)
  }
}
// A single audio graph for the band and the effects. HTML media is a fallback only.
// Keep no more than two full PCM tracks (e.g. overture + chapter, chapter + boss).
const band=(()=>{
  let current=null,desired=null,level=0,tempo=1,fallback=null,retry=0,attempt=0;
  let loading=null,alerted=false,waiting=false;
  const samples=new Map(),positions=new WeakMap();
  function remember(el,buffer){
    samples.delete(el);samples.set(el,buffer);
    while(samples.size>2)samples.delete(samples.keys().next().value);
    return buffer
  }
  async function bytes(url,signal){
    if(url.startsWith('data:')){
      const bin=atob(url.slice(url.indexOf(',')+1)),data=new Uint8Array(bin.length);
      for(let i=0;i<bin.length;i++)data[i]=bin.charCodeAt(i);
      return data.buffer
    }
    const res=await fetch(url,{signal});
    if(!res.ok)throw Error('Musik '+res.status);
    return res.arrayBuffer()
  }
  function load(el){
    if(samples.has(el))return Promise.resolve(remember(el,samples.get(el)));
    if(loading?.el===el)return loading.promise;
    cancelLoad();
    const ctx=ac,ctl=new AbortController();
    const job=loading={el,ctl};
    const timeout=setTimeout(()=>ctl.abort(),10000);
    job.promise=bytes(el.dataset.src,ctl.signal)
      .then(data=>new Promise((ok,fail)=>{
        if(ctl.signal.aborted)return fail();
        ctx.decodeAudioData(data,ok,fail)?.catch(fail)
      }))
      .then(buf=>{if(loading===job)remember(el,buf);return buf})
      .finally(()=>{clearTimeout(timeout);if(loading===job)loading=null});
    return job.promise
  }
  function cancelLoad(){
    if(!loading)return;
    const job=loading;loading=null;job.ctl.abort()
  }
  function prepareBoss(){
    const next=$('bossJazz');
    if(current&&desired===current.el&&game?.mode==='ready'&&game.bossWave&&!loading&&!samples.has(next)){
      load(next).catch(()=>{}) // A missed preload is retried when the boss arrives.
    }
  }
  function offset(c,now){
    return (c.offset+Math.max(0,now-c.since)*c.rate)%c.duration
  }
  function adjust(c){
    const t=c.ctx.currentTime;
    if(c.level!==level){
      c.gain.gain.setTargetAtTime(level,t,.026);c.level=level
    }
    if(c.rate!==tempo){
      c.offset=offset(c,t);c.since=t;c.rate=tempo;
      c.src.playbackRate.setTargetAtTime(tempo,t,.18)
    }
  }
  function retire(){
    if(!current)return;
    const c=current,t=c.ctx.currentTime;current=null;
    positions.set(c.el,offset(c,t));
    if(c.ctx.state!=='running'){
      c.src.disconnect();c.gain.disconnect();
      try{c.src.stop()}catch{}
    }else{
      c.gain.gain.cancelScheduledValues(t);
      c.gain.gain.setTargetAtTime(0,t,.016);
      c.src.stop(t+.095)
    }
  }
  function stopMedia(){
    if(fallback){fallback.pause();fallback=null}
  }
  function start(el,buf){
    const ctx=ac,src=ctx.createBufferSource(),gain=ctx.createGain(),now=ctx.currentTime;
    const pos=(positions.get(el)||0)%buf.duration;
    src.buffer=buf;src.loop=true;src.playbackRate.value=tempo;
    gain.gain.value=0;src.connect(gain);gain.connect(ctx.destination);
    src.onended=()=>{src.disconnect();gain.disconnect()};
    src.start(now,pos);
    retire();stopMedia();
    current={el,ctx,src,gain,duration:buf.duration,offset:pos,since:now,rate:tempo};
    adjust(current);prepareBoss()
  }
  function direct(el){
    if(!el||desired!==el||document.hidden||!prog.sound)return;
    if(fallback!==el){
      stopMedia();fallback=el;
      if(!el.hasAttribute('src'))el.src=el.dataset.src;
      if(el.id==='bossJazz')el.currentTime=0
    }
    try{el.volume=level}catch{}
    if(!el.paused)return;
    if(el.error)el.load();
    const id=++attempt;
    const failed=()=>{
      if(attempt!==id||el!==desired||fallback!==el)return;
      if(!alerted){alerted=true;notice('Musik pausiert. Tippe zum Fortsetzen.',2800)}
    };
    try{
      Promise.resolve(el.play()).then(()=>{
        if(el!==fallback){el.pause();return}
        if(el===desired){retire();alerted=false}
      },failed)
    }catch{failed()}
  }
  function request(el){
    if(!ac?.decodeAudioData||!ac.createBufferSource||
      (location.protocol==='file:'&&!el.dataset.src.startsWith('data:')))return direct(el);
    waiting=true;
    const id=++attempt;
    const ready=buf=>{
      if(id!==attempt||el!==desired||document.hidden||!prog.sound)return;
      start(el,buf);waiting=false;alerted=false
    };
    // Keep an outgoing loop alive while the replacement is still on the network.
    load(el).then(ready).catch(()=>{
      if(id!==attempt||el!==desired)return;
      if(!retry){
        retry=setTimeout(()=>{if(el===desired&&id===attempt)request(el)},450);
      }else{waiting=false;direct(el)}
    })
  }
  function stop(){
    ++attempt;desired=null;
    clearTimeout(retry);retry=0;waiting=false;
    cancelLoad();retire();stopMedia()
  }
  function play(el,volume,pace){
    if(!volume)return stop();
    level=volume;tempo=pace;
    if(el!==desired){
      ++attempt;clearTimeout(retry);retry=0;waiting=false;
      if(loading?.el!==el)cancelLoad();
      if(el.id==='bossJazz'&&current?.el!==el)positions.delete(el);
      desired=el;alerted=false
    }
    if(current?.el===el){stopMedia();adjust(current);prepareBoss();return}
    if(fallback===el)return direct(el);
    if(!waiting)request(el)
  }
  function resumeMedia(){
    if(fallback?.paused&&fallback===desired)direct(fallback)
  }
  return {play,stop,resumeMedia}
})();
function chirp(bus,from,to,len,level,shape='sine',delay=0){
  if(!ac||!bus||!prog.sound||document.hidden||voices>=32||ac.state!=='running')return;
  if(!(bus===foeBus?prog.foes:prog.shots))return;
  const t=ac.currentTime+delay,filter=shape==='noise'?ac.createBiquadFilter():null;
  const src=filter?ac.createBufferSource():ac.createOscillator(),gain=ac.createGain();
  if(filter){
    src.buffer=noiseBuf;src.connect(filter);filter.type='lowpass';filter.Q.value=1.5;filter.connect(gain)
  }else{src.type=shape;src.connect(gain)}
  const freq=(filter||src).frequency;
  freq.setValueAtTime(from,t);freq.exponentialRampToValueAtTime(to,t+len);
  gain.gain.setValueAtTime(.00001,t);gain.gain.exponentialRampToValueAtTime(level,t+.003);
  gain.gain.exponentialRampToValueAtTime(max(.00001,level*.27),t+len*.35);gain.gain.exponentialRampToValueAtTime(.00001,t+len);
  gain.connect(bus);voices++;
  src.onended=()=>{
    if(src.context===ac)voices--;
    src.disconnect();filter?.disconnect();gain.disconnect()
  };
  src.start(t);src.stop(t+len+.01)
}
function foley(a,b,d,v=.05,w='sine',delay=0){chirp(uiBus,a,b,d,v,w,delay)}
function popSound(k,vol){
  if(!ac||!prog.sound)return;
  const now=ac.currentTime,solo=vol===.075;
  if(!solo&&(now-lastShot<.035||now-(cooldowns.get(k)??-1)<.114))return;
  lastShot=now;cooldowns.set(k,now);
  const tone=(a,b,d,v,w='triangle',l=0)=>chirp(shotBus,a,b,d,v*(solo?1.18:1),w,l);
  const tap=(f,l,v=.12)=>tone(f,f*.34,.047,v,'triangle',l);
  const puff=(a,b,d,v,l=0)=>tone(a,b,d,v,'noise',l);
  switch(k){
    case 0:for(const i of [0,.064]){tone(605-850*i,89,.103,.208,'triangle',i);puff(2270,430,.069,.17,i)}break;
    case 1:puff(6300,120,.29,.26);tone(215,39,.235,.224);tap(493,.183);tap(718,.247);break;
    case 2:puff(8400,240,.12,.34);tone(932,118,.084,.173);tone(1660,504,.24,.062,'sine',.065);tap(459,.255);tap(984,.297);break;
    case 3:tone(414,53,.15,.23);puff(4930,180,.155,.20);for(let i=0;i<6;i++)tap(1210-i*103,.098+i*.026+i*i*.002,.092-i*.007);break;
    case 4:tone(138,37,.32,.28);tone(203,633,.21,.128,'sine',.056);puff(1480,301,.21,.205,.168);break;
    case 5:for(const i of [0,.057,.114]){puff(3290,330,.068,.207,i);tone(248,56,.076,.14,'triangle',i)}break;
    case 6:tone(746,260,.09,.16);puff(4922,550,.137,.205);tap(1590,.116,.067);break;
    case 7:puff(5800,1800,.267,.16);tone(1237,63,.285,.092,'sawtooth');for(let i=0;i<5;i++){puff(6830,480,.053,.136,i*.038);tone(237+i*177,1450,.055,.064,'square',i*.047)}break;
    case 8:for(let i=0;i<4;i++){tone(221-i*13,43,.119,.172,'triangle',i*.043);puff(3910,200,.078,.152,i*.043)}tap(2332,.222,.056);break;
    case 9:tap(430,0,.26);tap(345,.101,.26);puff(2350,167,.15,.2,.1);tone(144,70,.18,.23,'triangle',.11);break;
    case 10:for(let i=0;i<5;i++)tone(148+i*35,550+i*75,.092,.183,'sine',i*.045);puff(1160,71,.265,.255);break;
    case 12:
      // Two short, differently pitched calls, a latch, and the rising rocket jets.
      for(const [f,l] of [[342,0],[490,.128]]){
        tone(f*.69,f*1.35,.043,.15,'triangle',l);tone(f*1.35,f*.56,.093,.119,'sawtooth',l+.036);
        puff(1170,410,.092,.088,l+.02)
      }
      tap(1360,.012);for(let i=0;i<3;i++){puff(535,5100,.242,.146,i*.095);tone(405+i*80,1643,.28,.05,'sine',i*.095)}break;
    case 11:tone(215,1420,.19,.106,'sawtooth');puff(3720,476,.268,.122);tap(2031,.16);tap(1640,.209);tap(1221,.257);break
  }
}
function rocketThump(){
  if(!ac||!prog.sound)return;
  chirp(shotBus,2860,120,.225,.173,'noise');chirp(shotBus,155,42,.225,.162,'triangle')
}
// Character calls, each with a separate attack, glissando and tail.
const calls={c:[702,937,.095],b:[320,1140,.176],f:[635,365,.125],a:[201,85,.21],s:[883,1722,.122],e:[595,1115,.236],u:[189,83,.107],w:[1374,803,.079],i:[1766,902,.165],
  k:[137,305,.27],j:[245,478,.26],g:[320,66,.31],p:[167,102,.38],n:[744,509,.24],h:[199,147,.42],r:[462,1209,.25],z:[542,936,.35],l:[215,607,.34],d:[231,354,.31],
  m:[139,72,.084],o:[1117,1559,.28],t:[319,94,.31],y:[414,681,.227],v:[257,135,.4],x:[778,123,.29],q:[159,202,.38],A:[380,1219,.33],B:[804,407,.108],C:[493,963,.4]};
function enemySound(k,solo=false){
  if(!ac||!prog.sound||!calls[k])return;
  const boss=food[k].boss,now=ac.currentTime;
  if(!solo&&!boss&&(now-lastEnemy<.31||now-(cooldowns.get(k)??-2)<1.17))return;
  lastEnemy=now;cooldowns.set(k,now);
  const [a,b,d]=calls[k],v=solo?1.46:1;
  const say=(f,g,duration,amount,w='triangle',l=0)=>chirp(foeBus,f,g,duration,v*amount,w,l);
  say(a,b,d,.192,'isoeC'.includes(k)?'sine':'triangle');
  if('augmtB'.includes(k))say(a*1.6,b,d,.20,'triangle',d*.86);
  if('csfireyzC'.includes(k))say(b*.83,a,d*.75,.132,'sine',d*.8);
  if('bwiomBA'.includes(k))say(5000,1350,d,.157,'noise');
  if('wsB'.includes(k))say(a*1.22,a*1.4,.155,.102,'sine',.076);
  if('uap'.includes(k))say(106,45,.179,.257,'sine',.137);
  if(boss){say(a*.52,b*.46,d,.17,'sawtooth',.044);say(b,a*.73,d*.71,.17,'triangle',d*.69)}
}
function enemyPop(k){
  if(!ac||ac.currentTime-(cooldowns.get('pop')??-1)<.17)return;
  cooldowns.set('pop',ac.currentTime);
  chirp(foeBus,180,(calls[k]?.[0]||550)*.65,.093,.14,'triangle')
}
