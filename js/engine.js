// Fixed timestep simulation in table coordinates. Screen orientation never changes hit tests.
const SQ=Math.sqrt, sin=Math.sin, cos=Math.cos, PI=Math.PI, TAU=2*PI;
const min=Math.min,max=Math.max,clamp=(v,lo,hi)=>max(lo,min(hi,v));
const dist=(a,b)=>SQ((a.x-b.x)**2+(a.y-b.y)**2);
const types=[
  {name:'Imperial',weapon:'Zwirbelkanone',role:'Doppelschuss', cost:65, range:239, dmg:18, reload:.84, prices:[65,108],ups:['Zweifach gezwirbelt','Doppelt hält besser!'], info:'Zwei Wachskugeln treffen den vordersten Gegner.'},
  {name:'Walross',weapon:'Salvengeschütz',role:'Bremst Gruppen',cost:85,range:205,dmg:17,reload:1.28,prices:[72,115],ups:['Breitseite','Volle Ladung'],info:'Trifft einen ganzen Pulk und bremst ihn für kurze Zeit.'},
  {name:'Bleistift',weapon:'Karabiner',role:'Durchschuss',cost:110,range:320,dmg:41,reload:1.81,prices:[95,135],ups:['Aufs Haar genau!','Adlerauge!'],info:'Ein Karabinerschuss trifft alle Brösel in einer Linie.'},
  {name:'Hufeisen Hank',short:'Hank',weapon:'Revolverpaar',role:'Rodeo',cost:95,range:211,dmg:27,reload:1.12,prices:[74,115],ups:['Langes Lasso','Großes Rodeo'],info:'Jeder dritte Treffer zieht den Brösel zurück. Höhere Stufen ziehen weiter.'},
  {name:'Bjarne Vollbart',short:'Bjarne',weapon:'Moosmörser',role:'Wildwuchs',cost:125,range:280,dmg:30,reload:2.24,prices:[95,138],ups:['Dichter Pelz','Urwald'],info:'Wirft Moosbomben. Stoppeln wachsen auf dem Weg und setzen Gruppen zu.'},
  {name:'General Ziegenbart',short:'General',weapon:'Schnellfeuer',role:'Bockig',cost:100,range:224,dmg:16,reload:.72,prices:[82,130],ups:['Dauerfeuer','Sturkopf'],info:'Gegen dasselbe Ziel feuert er immer schneller. Ideal für die dicken Brocken.'},
  {name:'Rekrut Stoppel',short:'Stoppel',weapon:'Stoppelbüchse',role:'Drei-Tage-Bart',cost:45,range:195,dmg:12,reload:.93,prices:[54,90],ups:['Erster Flaum','Bürstenbart'],info:'Wächst nach je drei überstandenen Wellen kostenlos um eine Stufe.'}
];
// Keep hero IDs stable across releases. Existing saves keep their IDs.
types[9]={name:'Bruno Balkenbart',short:'Bruno',weapon:'Kammbarriere',role:'Blockiert',cost:106,range:260,dmg:0,reload:6,prices:[94,154],ups:['Doppelzinken','Bollwerk'],info:'Hält Gruppen 1,4 bis 2 Sekunden am Kamm fest. Kein Schaden. Bosse bremsen nur ab.'};
types[10]={name:'Harald Harzbart',short:'Harald',weapon:'Death Grip',role:'Klebeharz',cost:98,range:240,dmg:0,reload:4,prices:[92,142],ups:['Extra klebrig','Bombenfest'],info:'Harz nimmt Gegnern je nach Stufe 70 bis 80 % ihres Tempos. Kein Schaden. Bosse und Eiswürfel sind widerstandsfähig.'};
types[11]={name:'Spiral-Sigi',short:'Sigi',weapon:'Rasierkreisel',role:'Abpraller',cost:112,range:235,dmg:25,reload:1.26,prices:[83,143],ups:['Extrarunde','Wirbelwind'],info:'Sein Kreisel springt auf bis zu drei, vier oder fünf Ziele. Jeder Sprung kostet etwas Kraft.'};
const regularKinds=[0,1,2,5,3,4,6,9,10,11];
const heroKinds=[7,8,12],isHero=k=>heroKinds.includes(k);
const food={
  c:{name:'Brösel',hp:50,speed:83,money:10,hurt:1,hint:'Ein einzelner Brösel ist harmlos. Viele zusammen bilden eine lange Schlange.'},
  b:{name:'Rollbutter',hp:52,speed:147,money:11,hurt:1,hint:'Flitzt auf Rollen an langsamen Trägern vorbei. An Kurven lässt sie sich gut abfangen.'},
  f:{name:'Blumenträger',hp:117,speed:81,money:14,hurt:1,hint:'Sein Blumentopf macht ihn robuster als einen einfachen Brösel.'},
  a:{name:'Möbelpacker',hp:250,speed:69,money:21,hurt:2,hint:'Schleppt einen Sessel und schluckt viele Treffer. An der Tür kostet er zwei Herzen.'},
  s:{name:'Blitzbrezel',hp:61,speed:122,money:12,hurt:1,hint:'Sprintet alle paar Schritte auf fast doppeltes Tempo. Kamm und Klebeharz stoppen den Ansturm.'},
  e:{name:'Schwester Sahne',hp:99,speed:78,money:16,hurt:1,hint:'Heilt alle 2,4 Sekunden verletzte Nachbarn um 6 % ihrer Lebenspunkte. Bosse sind ausgenommen.'},
  u:{name:'Trommler Toast',hp:106,speed:97,money:15,hurt:1,hint:'Gibt Nachbarn für kurze Zeit 20 % mehr Tempo. Mehrere Trommler verstärken einander nicht.'},
  w:{name:'Waffelritter',hp:160,speed:71,money:20,hurt:2,hint:'Sein Schild halbiert die ersten drei Treffer. Schnellfeuer bricht ihn auf. Kostet zwei Herzen.'},
  i:{name:'Eiswürfel',hp:89,speed:104,money:14,hurt:1,hint:'Rutscht trotz Bremsen schnell weiter. Eine feste Barriere hält ihn trotzdem auf.'},
  k:{name:'König Kruste',speed:65,hp:5918,money:125,hurt:5,boss:true,hint:'Eine goldene Krone schützt ihn vor dem ersten Ansturm.'},
  j:{name:'Baron Butter',speed:83,hp:8393,money:125,hurt:5,boss:true,hint:'Auf Rollschuhen ist er besonders schnell.'},
  g:{name:'Grillmeister Glut',speed:67,hp:7450,money:125,hurt:5,boss:true,hint:'Auf halber Strecke legt er einen Feuerspurt ein.'},
  p:{name:'Pianissimo',speed:56,hp:9440,money:125,hurt:5,boss:true,hint:'Sein Flügel ist schwer und hält besonders viel aus.'},
  n:{name:'Schaffner Schrippe',speed:70,hp:9194,money:125,hurt:5,boss:true,hint:'Der Express beschleunigt auf der letzten Geraden.'},
  h:{name:'Käpt’n Keks',speed:63,hp:8909,money:125,hurt:5,boss:true,hint:'Sein Anker schützt ihn vor Rückstoß.'},
  r:{name:'Sheriff Streusel',speed:74,hp:11210,money:125,hurt:5,boss:true,hint:'Seine Sporen lassen ihn immer wieder sprinten.'},
  z:{name:'Madame Baiser',speed:61,hp:9856,money:125,hurt:5,boss:true,hint:'Ihr Zuckermantel dämpft die ersten Treffer.'},
  l:{name:'Flieger Franz',speed:80,hp:10650,money:125,hurt:5,boss:true,hint:'Im Sturzflug lässt er sich kaum bremsen.'},
  d:{name:'Maestro Mürbe',speed:68,hp:12357,money:125,hurt:5,boss:true,hint:'Mit dem letzten Takt wird er immer schneller.'},
  m:{name:'Regisseur Mokka',speed:69,hp:12130,money:135,hurt:5,boss:true,hint:'Ruft zweimal zum schnellen Szenenwechsel und beschleunigt zwischen den Markierungen.'},
  o:{name:'Eiskönigin Olga',speed:74,hp:10400,money:135,hurt:5,boss:true,hint:'Gleitet auf Eis und lässt sich kaum bremsen.'},
  t:{name:'Admiral Törtchen',speed:63,hp:13480,money:135,hurt:5,boss:true,hint:'Sein Bugpanzer dämpft Treffer im ersten Viertel des Weges.'},
  y:{name:'Zirkusdirektor Zimt',speed:73,hp:11950,money:135,hurt:5,boss:true,hint:'Ein Trommelwirbel treibt die Artisten um ihn herum zu Höchsttempo.'},
  v:{name:'Graf Vanille',speed:68,hp:13400,money:140,hurt:5,boss:true,hint:'Stärkt verbündete Brösel mit einem Heilzauber.'},
  x:{name:'DJ Dinkel',speed:68,hp:12540,money:140,hurt:5,boss:true,hint:'Beschleunigt zum Refrain und hält den Takt bis zum Ende.'},
  q:{name:'Baronin Brioche',speed:61,hp:15300,money:140,hurt:5,boss:true,hint:'Mit dem Raddampfer ist sie schwer und immun gegen Rückstoß.'},
  A:{name:'Captain Croissant',speed:83,hp:11670,money:140,hurt:5,boss:true,hint:'Zündet alle paar Sekunden die Düse für einen kurzen Geschwindigkeitsschub.'},
  B:{name:'Uhrmacher Udo',speed:74,hp:13020,money:145,hurt:5,boss:true,hint:'Wird mit jedem Viertel des Weges schneller.'},
  C:{name:'Diva Dacquoise',speed:68,hp:14500,money:150,hurt:5,boss:true,hint:'Heilt ihr Ensemble und beschleunigt beim Schlussakkord.'}
};
const heroCost=1000,heroBoost=1200;
const legends=[
  {name:'Marcel',weapon:'Imperialspule',role:'Kettenblitz',range:365,dmg:176,reload:.90,ups:['Gewitterfront'],boost:'Acht Ziele pro Blitz und stärkere Entladungen.',
   info:'Blitze springen auf bis zu sechs Gegner und bremsen sie. Jeder vierte Blitz trifft doppelt so hart.'},
  {name:'Linus',weapon:'Vierlingsflak',role:'Sperrfeuer',range:422,dmg:144,reload:.61,ups:['Flakbatterie'],boost:'Größere Sprengzone und schnelleres Sperrfeuer.',
   info:'Vier Sprenggeschosse treffen Gruppen und zielen bevorzugt auf Bosse. Jede dritte Salve verdoppelt den Schaden im Zentrum.'},
  {name:'Hedi und Heidi',short:'Flugstaffel',weapon:'Raketenstaffel',role:'Zielsuchende Salve',range:310,dmg:123,reload:1.55,ups:['Himmelssturm'],boost:'Fünf Raketen pro Salve und größere Explosionen.',
   info:'Hedi deckt den Nahbereich. Heidi jagt mit Lenkraketen zufällige Ziele auf der ganzen Karte. Jede der drei Raketen trifft auch Nachbarn.'}
];
// A hero replaces a regular unit on its pad.
const unitFor=k=>isHero(k)?legends[heroKinds.indexOf(k)]:types[k];
function route(knots){
  const pts=[],lens=[];let total=0;
  function push(x,y){const p={x,y};if(pts.length)total+=dist(p,pts[pts.length-1]);pts.push(p);lens.push(total)}
  push(...knots[0]);
  for(let i=1;i<knots.length-1;i++){
    const [x,y]=knots[i],adj=d=>{
      let [nx,ny]=knots[i+d],l=Math.hypot(nx-x,ny-y),r=min(.47*l,105);
      return [x+(nx-x)*r/l,y+(ny-y)*r/l]
    };
    const [x0,y0]=adj(-1),[x1,y1]=adj(1);
    for(let n=0;n<=22;n++){const t=n/22,u=1-t;push(u*u*x0+2*u*t*x+t*t*x1,u*u*y0+2*u*t*y+t*t*y1)}
  }
  push(...knots.at(-1));
  function at(d){
    let lo=1,hi=pts.length-1;d=clamp(d,0,total);
    while(lo<hi){const mid=(lo+hi)>>1;if(lens[mid]<d)lo=mid+1;else hi=mid}
    const a=pts[lo-1],b=pts[lo],t=(d-lens[lo-1])/(lens[lo]-lens[lo-1]||1);
    return {x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t}
  }
  return {pts,at,total};
}


// Waves use the same seed after a restart. No random difficulty changes on reload.
const marchMotifs=['ccfb','bbcc','fcfc','bccf','ffcc','bcbf','cfbb','fcfb','bbfc','ffbc',
  'fccs','bicc','bfbb','fsbc','cwfc','bucb','afce','cbsf','icfb','cwbf'];
const marchPatterns=['cccbcc','ccfbccb','cffbcbcf','cfbcafbc','bbcaffbc','fbabfcafc','ccfabfabbf','afbbffacbf','babafafafb','affabbbfaa'];
function makeWave(id,world,step,n,endless){
  const turn=min(n,9),late=max(0,n-9),boss=endless?(n+1)%10===0:step===4&&n+1===waveTotal(id);
  let band=marchPatterns[n<10?n:6+n%4]+marchMotifs[world];
  const off=(id*7+n*3)%band.length;
  band=band.slice(off)+band.slice(0,off);
  const total=min(72,8+Math.floor(min(world,12)*.39)+Math.floor(step/2)+2*turn+late);
  let seq=band.repeat(Math.ceil(total/band.length)).slice(0,total);
  if(n===0&&id<3)seq=id===0?'cccccccc':'cccbccbc';
  if(id===0&&n===1)seq='ccfccfccfc';
  // Replace a few ordinary walkers rather than multiplying the entire horde.
  const extras=['s','e','u','w','i'];
  const unlocked=endless&&n>=5?5:min(5,Math.floor((id+2)/4));
  if(unlocked&&n>0){
    const freq=n<3?10:7;
    for(let i=3+(n+id)%4;i<seq.length;i+=freq){
      const k=extras[(id*3+n+Math.floor(i/freq))%unlocked];
      seq=seq.slice(0,i)+k+seq.slice(i+1)
    }
  }
  if(boss)seq=seq.slice(0,6)+worlds[world].boss+seq.slice(6);
  let gap=max(.42,1.02-turn*.048-min(12,world)*.015-.011*late)+(id===0&&n<2?.21:0);
  if(boss)gap=max(.42,.66-late*.011);
  return [seq,gap]
}
function makeWaves(id,world,step){
  const count=waveTotal(id),theme=worlds[world];
  const waves=[],captions=[];
  const clues=['Die Vorhut rollt an!','Blumenträger halten mehr aus.','Butter auf Rollen!','Sessel kosten zwei Herzen.','Dichtes Gedränge!','Bahn frei für die Möbelpacker!','Zeit für den Besen.','Vorsicht, Eiltransport!','Die letzte Vorhut.'];
  for(let n=0;n<count;n++){
    waves.push(makeWave(id,world,step,n,false));
    captions.push(step===4&&n===count-1?'Endboss · '+food[theme.boss].name:n===count-1?'Letzte Welle!':id===0&&n===0?'Koffer gepackt!':clues[n%clues.length]);
  }
  return {waves,captions}
}
// Few places to upgrade before the first bosses. Long late boards have
// much less shared fire time even though the path itself is longer.
const bossCoefficients=[.32,.15,.213,.38,.45,.65,.64,.53,.78,.70,.69,.88,.90,.82,1,1.04,.95,1.15,1.16,1.18];
const challenges={3:.67,5:.87,10:.50,14:.79,15:.57,20:.80,25:.88,38:.93,39:.80,40:.81,50:.87,54:.82,55:.95,59:.80,70:.9,77:.93,79:.91,82:.91,85:.69,89:.94,90:.88,92:.97,95:.89,97:.94,99:.92,100:.89};
const levels=chapters.map(([name,intro],id)=>{
  const world=Math.floor(id/5),step=id%5,{path,branches=[],width=boardWidth,height=boardHeight,pads}=tables[id];
  const roads=[path,...branches].map(route),road=roads[0],ports=[];
  for(const r of roads){
    let port=ports.find(a=>a[0].pts[0].y===r.pts[0].y);
    if(!port)ports.push(port=[]);
    port.push(r)
  }
  const gold=185+5*step+world*16;
  const lengthFactor=clamp(roads.reduce((a,b)=>a+b.total,0)/roads.length/2800,.74,1.3);
  const traffic=world<5?1:world<10?.86:world<15?.79:.72;
  const factor=lengthFactor*traffic;
  return {id,name,intro,world,step,path,pads,road,roads,ports,width,height,gold,...makeWaves(id,world,step),
    hp:(1+world*.122+step*.059)*factor*(challenges[id+1]||1),armor:factor*bossCoefficients[world]}
});
function stats(t){
  const d=unitFor(t.kind), i=t.rank;
  if(isHero(t.kind))return {r:d.range+45*i,hit:Math.round(d.dmg*(1+.4*i)),cd:d.reload*(1-.15*i),cost:i?undefined:heroBoost,sell:Math.round((t.paid??heroCost)*.7)};
  return {r:d.range+15*i,hit:Math.round(d.dmg*[1,1.7,2.7][i]),cd:d.reload*[1,.88,.79][i],cost:d.prices[i],sell:Math.round((t.paid??(d.cost+d.prices.slice(0,i).reduce((a,b)=>a+b,0)))*.7)};
}
function waveStrength(lv,n){
  const w=min(9,n);
  const hardness=(1+.09*w+.029*w*w)*(1-.017*lv.world*max(0,1-w/5));
  return lv.hp*hardness*(1+.025*max(0,w-3));
}
function speedBoost(m,road){
  const p=m.d/road.total;
  switch(m.kind){
    case 'g':return p>.46&&p<.69?1.8:1;
    case 'n':return p>.66?1.55:1;
    case 'r':return m.d%610>446?1.65:1;
    case 'l':return p>.54&&p<.81?1.47:1;
    case 'd':return 1+max(0,p-.48)*1.6;
    case 's':return m.d%490>359?1.88:1;
    case 'm':return p>.24&&p<.35||p>.61&&p<.72?1.58:1;
    case 'x':return p>.53?1.42:1;
    case 'A':return m.d%648>530?1.54:1;
    case 'B':return 1+.115*Math.floor(p*4);
    case 'C':return p>.73?1.64:1;
    default:return 1
  }
}

// Arc fades out as the missile locks on. Render and impact share the same position.
function flightPoint(r,u){
  const a=r.from||r.source,b=r.target,p=clamp(u,0,1),side=r.i%2?1:-1;
  const arc=sin(p*PI),swerve=side*arc*(38+20*cos(2*PI*p));
  return {x:a.x+(b.x-a.x)*p+swerve,y:a.y+(b.y-a.y)*p-arc*(88+11*r.i)-(r.from?0:46*(1-p))}
}
class Match{
  constructor(id=0,snapshot=null,emit=()=>{},mode=0,options={}){
    this.endless=snapshot?.endless??!!options.endless;
    this.fields=[];this.rockets=[];this.seed=snapshot?.seed??options.seed??Math.floor(Math.random()*4294967296);
    this.rankCap=options.rankCap??Array(13).fill(2);
    this._waveIndex=-1;this._waveData=null;
    this.difficulty=snapshot?.difficulty??mode;this.rules=difficulties[this.difficulty];this.growth=[];
    this.id=id;this.lv=levels[id];this.road=this.lv.road;this.emit=emit;
    this.mode='ready';this.time=0;this.next=0;this.step=0;this.wave=0;this.gold=this.lv.gold;this.hearts=5;this.kills=0;this.sweep=0;
    this.called=heroKinds.map(()=>false);this.towers=this.lv.pads.map(()=>null);this.mobs=[];this.serial=0;
    if(snapshot){
      this.wave=snapshot.wave;this.gold=snapshot.gold;this.hearts=snapshot.hearts;this.kills=snapshot.kills;
      this.called=heroKinds.map((k,n)=>!!snapshot.called?.[n]);
      snapshot.towers.forEach((v,i)=>{
        if(!v)return;
        if(i>=this.towers.length){this.gold+=v[3]||0;return}
        const t=this.place(i,v[0],v[1]);
        t.age=v[2]||0;t.paid=v[3]??t.paid;
        if(isHero(t.kind))this.called[heroKinds.indexOf(t.kind)]=true;
      });
    }
  }
  pack(){return {edition:3,seed:this.seed,endless:this.endless,called:this.called.slice(),id:this.id,difficulty:this.difficulty,wave:this.wave,gold:this.gold,hearts:this.hearts,kills:this.kills,towers:this.towers.map(t=>t?[t.kind,t.rank,t.age,t.paid]:null)}}
  place(i,k,rank=0){
    const [x,y]=this.lv.pads[i];
    return this.towers[i]={i,x,y,kind:k,rank,heat:0,kick:0,face:1,fire:0,run:0,age:0,paid:isHero(k)?heroCost+rank*heroBoost:types[k].cost+types[k].prices.slice(0,rank).reduce((a,b)=>a+b,0)}
  }
  allowed(k,rank=0){return (this.rankCap[k]??-1)>=rank}
  buy(i,k){
    if(!this.lv.pads[i]||this.towers[i]||!types[k]||!this.allowed(k)||this.gold<types[k].cost)return false;
    this.gold-=types[k].cost;
    this.emit('build',this.place(i,k));return true
  }
  improve(i){
    const t=this.towers[i];if(!t||t.rank>=(isHero(t.kind)?1:2)||!this.allowed(t.kind,t.rank+1))return false;
    const cost=stats(t).cost;if(this.gold<cost)return false;
    this.gold-=cost;t.paid=(t.paid??unitFor(t.kind).cost)+cost;t.rank++;this.emit('build',t);return true
  }
  promote(i,which){
    const t=this.towers[i];
    if(!['ready','active'].includes(this.mode)||!t||isHero(t.kind)||!this.allowed(heroKinds[which])||
       ![0,1,2].includes(which)||this.called[which]||this.gold<heroCost)return false;
    this.called[which]=true;this.gold-=heroCost;
    const champion=this.place(i,heroKinds[which]);
    champion.paid=t.paid+heroCost;champion.face=t.face;
    this.emit('promote',champion);return true
  }
  sell(i){
    const t=this.towers[i];if(!t)return false;
    this.gold+=stats(t).sell;this.towers[i]=null;this.emit('sell',t);return true
  }
  start(){
    if(this.mode!=='ready'||!this.towers.some(Boolean))return false;
    this.mode='active';this.step=0;this.next=0;this.sweep=0;
    this.towers.forEach(t=>{if(t){t.heat=t.fire=t.run=0;t.focus=null}});
    this.emit('start',this.wave);return true
  }
  get bossWave(){return this.endless?(this.wave+1)%10===0:this.lv.step===4&&this.final}
  get caption(){
    if(!this.endless)return this.lv.captions[this.wave]||'';
    return this.bossWave?'Endboss · '+food[worlds[this.lv.world].boss].name:'Endlos · Welle '+(this.wave+1)
  }
  get schedule(){
    if(!this.endless)return this.lv.waves[this.wave];
    if(this._waveIndex!==this.wave){
      this._waveData=makeWave(this.id,this.lv.world,this.lv.step,this.wave,true);
      this._waveIndex=this.wave
    }
    return this._waveData
  }
  get queue(){return this.schedule?.[0]||''}
  get remaining(){return this.mobs.length+this.queue.length-this.step}
  get final(){return !this.endless&&this.wave+1>=this.lv.waves.length}
  random(){
    this.seed=(Math.imul(this.seed,1664525)+1013904223)>>>0;
    return this.seed/4294967296
  }
  spawn(k){
    const ports=this.lv.ports;
    if(!this.entryBag?.length)this.entryBag=ports.slice();
    const [port]=this.entryBag.splice(Math.floor(this.random()*this.entryBag.length),1);
    const road=port[Math.floor(this.random()*port.length)];
    const f=food[k],late=this.endless?max(0,this.wave-9):0;
    const scale=this.endless?1+late*.085+late*late*.006:1+max(0,this.wave-9)*(f.boss?.035:.078);
    // Even a no-hero build can defeat the later bosses on Easy.
    const bossArmor=this.lv.armor*(this.difficulty===0&&this.lv.world>=7?this.lv.world>=15?.34:.67:1);
    const early=max(0,1-this.lv.world/13),lateGame=1-early;
    const rush=this.lv.step===4?0:clamp((this.id-4)/16,0,1)*clamp((80-this.id)/24,0,1);
    const pressure=[1-.215*lateGame-.21*clamp((this.lv.world-13)/4,0,1),1+.20*early-.062*lateGame+.31*rush,
      1+.39*early+.02*lateGame+(.44+.18*max(0,1-Math.abs(this.id-25)/16))*rush+(this.lv.step!==4&&this.lv.world>=15?.065:0)][this.difficulty];
    const warmup=this.wave<4?1-.12*lateGame*(1-this.wave/4):1;
    const hp=Math.round(f.hp*(f.boss?bossArmor:waveStrength(this.lv,this.wave)*pressure*warmup)*this.rules.hp*scale);
    const mob={kind:k,id:++this.serial,hp,max:hp,d:0,slow:0,flash:0,phase:0,shield:k==='w'?3:0,
      pulse:k==='e'||k==='v'||k==='C'?1.25:k==='u'||k==='y'?.55:0,
      healed:0,boost:0,sticky:false,stuck:false,held:0,immune:0,road,...road.at(0)};
    this.mobs.push(mob);this.emit('spawn',mob);if(f.boss)this.emit('boss',mob)
  }
  hurt(m,amount){
    if(m.hp<=0)return;
    if(m.shield>0){m.shield--;amount=Math.ceil(amount*.5)}
    if(m.kind==='t'&&m.d<m.road.total*.25)amount=Math.ceil(amount*.70);
    if(m.kind==='z'&&m.hp>.69*m.max)amount=Math.ceil(amount*.65);
    if(m.kind==='k'&&m.hp>.85*m.max)amount=Math.ceil(amount*.78);
    m.hp-=amount;m.flash=.24;
    if(m.hp<=0){
      m.reward=max(3,Math.round(food[m.kind].money*max(.38,1-.047*max(0,this.wave-3))));this.gold+=m.reward;this.kills++;this.emit('pop',m)
    }
  }
  broom(){
    if(this.mode!=='active'||this.sweep>0||!this.mobs.length)return false;
    this.sweep=24;
    for(const m of this.mobs){
      const o=food[m.kind];m.d=max(0,m.d-(m.kind==='h'||m.kind==='q'?0:o.boss?75:165));Object.assign(m,m.road.at(m.d));
      this.hurt(m,25);m.slow=max(m.slow,.9)
    }
    this.mobs=this.mobs.filter(m=>m.hp>0);
    this.emit('broom');return true
  }
  launch(t,m,s){
    const pool=this.mobs.filter(e=>e.hp>0&&e!==m),near=pool.filter(e=>dist(t,e)<=s.r);
    const live=[m,...pool];
    // Hedi fires from the near pod, Heidi scans the other lanes.
    for(let i=0;i<3+t.rank*2;i++){
      const options=i===2&&near.length?near:pool.length?pool:live;
      const target=i?options[Math.floor(this.random()*options.length)]:m;
      for(const a of [pool,near])if(a.includes(target))a.splice(a.indexOf(target),1);
      const duration=.52+min(.64,dist(t,target)/2050);
      this.rockets.push({source:t,i,target,x:t.x,y:t.y,age:-.095*i,duration,hit:s.hit,rank:t.rank})
    }
    this.emit('salvo',t,m)
  }
  fly(dt){
    for(const r of this.rockets){
      r.age+=dt;if(r.age<0)continue;
      if(r.target.hp<=0){
        let near=Infinity,next=null;
        for(const z of this.mobs)if(z.hp>0&&dist(z,r)<near){near=dist(z,r);next=z}
        if(!next){r.done=true;continue}
        r.target=next;
        r.from={x:r.x,y:r.y};r.duration=max(.23,r.duration-r.age);r.age=0
      }
      Object.assign(r,flightPoint(r,r.age/r.duration));
      if(r.age>=r.duration){
        r.done=true;
        const radius=118+32*r.rank;
        this.emit('blast',r,radius);
        for(const z of this.mobs){
          const d=dist(z,r);
          if(d<=radius)this.hurt(z,Math.round(r.hit*(d<45?1:.64)))
        }
      }
    }
    this.rockets=this.rockets.filter(r=>!r.done)
  }
  fire(t,m,s){
    t.heat=s.cd;t.kick=.28;t.fire++;
    if(t.kind===12){this.launch(t,m,s);return}
    if(t.kind===9||t.kind===10){
      const wall=t.kind===9,life=wall?1.4+.3*t.rank:2.35+.3*t.rank;
      const d=min(m.road.total-4,m.d+(wall?6:42));
      const r=wall?0:112+18*t.rank;
      this.fields.push({kind:t.kind,d,r,road:m.road,...m.road.at(d),time:life,life,rank:t.rank});
      this.emit('shot',t,{kind:m.kind,d,...m.road.at(d)});return
    }
    if(t.kind===7||t.kind===11){
      // Chain to the closest live neighbour, never striking a target twice per bolt.
      const chain=[m],surge=t.fire%4===0;
      while(chain.length<(t.kind===7?6+2*t.rank:3+t.rank)){
        let near=null,limit=212;
        for(const z of this.mobs)if(z.hp>0&&!chain.includes(z)){
          const d=dist(chain.at(-1),z);
          if(d<limit){near=z;limit=d}
        }
        if(!near)break;
        chain.push(near)
      }
      if(t.kind===11){
        t.ricochet=chain.map(({x,y})=>({x,y}));
        this.emit('shot',t,m);
        chain.forEach((z,i)=>this.hurt(z,Math.round(s.hit*(1-.12*i))));
        return
      }
      this.emit('bolt',t,chain);
      chain.forEach((z,i)=>{
        z.slow=max(z.slow,surge?1.15:.57);
        this.hurt(z,Math.round(s.hit*(surge?2:1)*(1-i*.11)*(food[z.kind].boss?1.5:1)))
      });
      return
    }
    if(t.kind===8){
      // Four shells converge on the first enemy. Fragments hit nearby units.
      const salvo=t.fire%3===0;
      this.emit('flak',t,m);
      for(const z of this.mobs){
        const radius=dist(m,z);
        if(radius<=136+38*t.rank)this.hurt(z,Math.round(s.hit*(radius<=48?(salvo?2:1):.56)*(food[z.kind].boss?1.33:1)))
      }
      return
    }
    const dx=m.x-t.x,dy=m.y-t.y;const l=Math.hypot(dx,dy)||1;
    if(t.kind===5){
      t.run=t.focus===m?min(6,t.run+1):0;t.focus=m;
      t.heat/=1+t.run*(.13+t.rank*.025)
    }
    this.emit('shot',t,m);
    if(t.kind===6||t.kind===5||t.kind===3)this.hurt(m,s.hit);
    if(t.kind===3&&t.fire%3===0&&m.hp>0&&m.kind!=='h'&&m.kind!=='q'){
      m.d=max(0,m.d-(food[m.kind].boss?.48:1)*(91+t.rank*33));Object.assign(m,m.road.at(m.d))
    }
    if(t.kind===4){
      const size=85+12*t.rank;
      for(const e of this.mobs)if(dist(e,m)<=size)this.hurt(e,s.hit);
      this.growth.push({d:m.d,x:m.x,y:m.y,road:m.road,r:size,hit:Math.ceil(.14*s.hit),time:2+t.rank*.25,next:.4})
    }
    if(t.kind===0){this.hurt(m,s.hit)}
    if(t.kind===1)for(const e of this.mobs){
      if(dist(e,m)<=100+14*t.rank){e.slow=max(e.slow,.93+t.rank*.17);this.hurt(e,s.hit)}
    }
    if(t.kind===2)for(const e of this.mobs){
      const ax=e.x-t.x,ay=e.y-t.y;
      if(e===m||((dx*ax+dy*ay)>0&&Math.abs(ax*dy-ay*dx)/l<36+t.rank*9&&dist(t,e)<=s.r+50))this.hurt(e,s.hit)
    }
  }
  tick(dt){
    if(this.mode!=='active')return;
    this.time+=dt;this.next-=dt;this.sweep=max(0,this.sweep-dt);
    if(this.next<=0&&this.step<this.queue.length){
      this.spawn(this.queue[this.step++]);this.next+=this.schedule[1]*this.rules.gap
    }
    for(const field of this.fields)field.time-=dt;
    if(this.fields.length)this.fields=this.fields.filter(f=>f.time>0);
    for(const m of this.mobs){
      if(m.pulse>0&&(m.pulse-=dt)<=0){
        const heal=m.kind==='e'||m.kind==='v'||m.kind==='C';
        m.pulse=heal?2.4:1.25;
        for(const target of this.mobs){
          if(target===m||food[target.kind].boss||target.hp<=0||dist(m,target)>180)continue;
          if(heal){
            if(target.healed>0||target.hp>=target.max)continue;
            target.hp=min(target.max,target.hp+Math.ceil(target.max*.06));
            target.healed=.65
          }else if(target.kind!=='u')target.boost=1.35;
        }
      }
    }
    for(const m of this.mobs){
      m.flash=max(0,m.flash-dt);m.slow=max(0,m.slow-dt);
      m.healed=max(0,m.healed-dt);m.boost=max(0,m.boost-dt);m.immune=max(0,m.immune-dt);
      const f=food[m.kind],skate=m.kind==='i'||m.kind==='l'||m.kind==='o';
      let factor=m.slow>0?(skate?.92:f.boss?.8:.48):1;
      m.sticky=false;
      for(const field of this.fields)if(field.kind===10&&dist(field,m)<=field.r){
        m.sticky=true;factor=min(factor,skate?.8:f.boss?.61:.3-field.rank*.05)
      }
      const speed=f.speed*this.rules.pace*speedBoost(m,m.road)*(m.boost>0?1.2:1);
      const before=m.d,wasStopped=m.stuck;
      m.stuck=false;
      let next=m.d+dt*speed*factor;
      for(const field of this.fields)if(field.kind===9){
        if(f.boss){
          if(dist(m,field)<48)next=min(next,m.d+dt*speed*.42);
        }else if(m.immune<=0&&dist(m,field)<=next-m.d+2){
          next=m.d;m.stuck=true
        }
      }
      // Overlapping walls cannot keep a walker pinned indefinitely.
      m.held=m.stuck?m.held+dt:0;
      if(wasStopped&&!m.stuck||m.held>=2)m.immune=1.25;
      m.phase+=(next-before)*.106;m.d=next;
      const pos=m.road.at(m.d);m.x=pos.x;m.y=pos.y;
      if(m.d>=m.road.total){this.hearts=max(0,this.hearts-f.hurt);m.hp=0;this.emit('leak',m)}
    }
    this.mobs=this.mobs.filter(m=>m.hp>0).sort((a,b)=>(a.road.total-a.d)-(b.road.total-b.d));
    if(this.rockets.length)this.fly(dt);
    for(const area of this.growth){
      area.time-=dt;area.next-=dt;
      if(area.next<=0){
        area.next+=.46;
        for(const m of this.mobs)if(dist(m,area)<=area.r){this.hurt(m,area.hit);m.slow=max(m.slow,.12)}
      }
    }
    this.growth=this.growth.filter(a=>a.time>0);
    if(!this.hearts){this.mode='lost';this.emit('lost');return}
    for(const t of this.towers){
      if(!t)continue;
      t.heat-=dt;t.kick=max(0,t.kick-dt);
      const s=stats(t),inRange=e=>e.hp>0&&dist(t,e)<=s.r;
      const m=(t.kind===8&&this.mobs.find(e=>food[e.kind].boss&&inRange(e)))||this.mobs.find(inRange)||(t.kind===12&&this.mobs.find(e=>e.hp>0));
      if(!m){t.target=null;t.focus=null;t.run=0;continue}
      t.target=m;if(t.heat<=0)this.fire(t,m,s)
    }
    this.mobs=this.mobs.filter(m=>m.hp>0);
    if(!this.mobs.length&&this.step===this.queue.length){
      this.towers.forEach(t=>{if(t){t.kick=0;t.target=null}});
      this.wave++;this.entryBag=null;this.rockets=[];this.growth=[];this.fields=[];
      for(const t of this.towers)if(t?.kind===6&&t.rank<2&&this.allowed(6,t.rank+1)&&++t.age%3===0){
        t.rank++;this.emit('grow',t)
      }
      this.step=0;this.sweep=0;
      if(!this.endless&&this.wave>=this.lv.waves.length){this.mode='won';this.emit('won')}
      else{this.mode='ready';const bonus=max(76,158+min(5,this.wave)*16-18*max(0,this.wave-4));this.gold+=bonus;this.emit('clear',bonus)}
    }
  }
}
