// The same props and actors play the interludes, the gallery and the game.
function tinTarget(x,y,s,i,time,t,kind){
  const impact=t>=0&&t<.96,pulse=impact?Math.exp(-4.45*t)*sin(t*16):0;
  const jump=impact?max(0,sin(t*6.8))*max(0,1-t*1.95):0;
  const alarm=impact?clamp((.55-t)*4,0,1):0,ice=(kind===1||kind===7)&&impact;
  save(x,y,s);spot(1,81,49);
  rect(-44,66,88,17,6,'#673528',ink,3);rect(-44,62,88,13,5,ice?'#4cafa8':'#be6429',ink,3)
  line('#ffe19d',2.4,-37,66,-16,66);
  for(let f of [-1,1])circ(f*33,69,2.6,2.6,brass,ink,1.3);
  save(0,70,1,1,(i===2?.37:.69)*pulse+.021*sin(time*4+i*2))
  rect(-8,-72,16,75,4,'#613c31',ink,2.7);
  for(let j=1;j<=4;j++){
    line(ink,7,-10,-7*j-3,10,-7*j-10);line('#b1b8a5',3,-10,-7*j-4,9,-7*j-11)
  }
  save(0,-70)
  for(const z of [-1,1])curve(ink,7,z*14,-65,z*63,-44,z*41,-2);
  save(-2,-69+sin(time*4+i)*2-14*jump,-1.28,1.28,-.06+.09*sin(time*4+i)+.35*pulse)
  bread(i%2,time*3+i*8,false,alarm);
  bowler(-4,-25-31*jump,.86,.18+.07*sin(time*6+i)-1.4*jump,i===1?'#523229':black);back()
  if(ice){
    save();g.globalAlpha*=1-t;circ(0,0,65+t*15,60+t*11,'#57d6dc34','#aaefee',3)
    for(let n=0;n<4;n++)shine(64*cos(PI/2*n+t*3),65*sin(PI/2*n+t*3),14,t*3);back()
  }
  save(0,0,1+.12*pulse,1-.16*pulse)
  circ(2,5,46,46,'#823922',ink,3);circ(0,0,46,46,ice?'#209d98':'#d13b28',ink,3.8)
  for(let j=0;j<4;j++)circ(0,0,36-j*9,36-j*9,j%2?(ice?'#128280':'#c93023'):cream,null)
  curve('#fff5b4',2.5,-39,-9,-34,-31,-12,-39);circ(-3,-3,3,2,'#ffb662',null)
  for(let f of [-1,1])glove(f*42,-5+f*2,.99,-f,f*.22);
  back();back();back()
  circ(0,70,10,10,brass,ink,2.4);line(ink,2.2,-4,73,4,67);back()
  if(impact){
    if(t<.23)burst(x,y,s*1.28*sin(PI*t/.23),t*3)
    if(t<.65){
      save(x,y,s);g.globalAlpha*=min(1,(.65-t)*4)
      for(let j=0;j<4;j++){
        const a=-PI*.91+j*.89+.12*sin(j+i),l=43+t*(98+52*(j%2));
        save(cos(a)*l,sin(a)*l+85*t*t,1,1,t*9+j);star(0,0,10*(1-t),j%2?brass:cream);back()
      }
      back()
    }
  }
}
function drawRange(v,t,kind,rank,age,count){
  ambient(v,t);
  if(kind===12){airShow(t,rank,age,count);filmDust(960,480,t);return}
  const x=isHero(kind)?212:230,y=333,s=isHero(kind)?1.98:2.19,py=y+pivotY*s;
  const ready=age<0?clamp(1+age/.19,0,1):0,kick=age>=0?max(0,.28-age):0,a=-.041;
  const targets=kind===7?[[535,313,1.05],[686,216,1.1],[836,320,1.04]]:
    kind===8?[[692,222,1.09],[541,311,1.02],[843,311,1.02]]:kind===2?[546,695,844].map(x1=>[x1,py+(x1-x)*Math.tan(a),1.24]):
    (kind===1||kind===4||kind===11)?[[711,227,1.21],[557,290,1.23],[843,290,1.23]]:[[707,270,1.61]];
  const [tx,ty]=targets[0],delay=kind===7?.008:kind===8?.145:shotDuration(kind,count)*.61;
  for(let i=0;i<targets.length;i++)tinTarget(...targets[i],i,t,age-(kind===2?.034+.033*i:delay+(kind===7?.026:.013)*i),kind);
  const points=isHero(kind)?targets.map(([X,Y])=>({x:(X-x)/s,y:(Y-y)/s})):null;
  const target=points&&age<.49?points[0]:null;
  save(x,y,s);gun(kind,t,kick,rank,1,ready,0,{angle:a,age,count,target});
  if(points)heroVolley(kind,points,age,count)
  else shootArt(kind,rank,count,age,(tx-x)/s,(ty-py)/s,327,kind===11?targets.map(([X,Y])=>({x:(X-x)/s,y:(Y-y)/s})):null);
  back()
  if(age>delay&&age<delay+.55){
    const p=(age-delay)/.55,k=min(1,p*5)*(1+.12*sin(p*9));
    save(kind===1||kind===2||kind===4?415:489,130-40*p,k,k,-.21+.08*p);
    g.globalAlpha*=clamp((1-p)*3.7,0,1);
    label(['Poff!','Ratatat!','Zing!',count%3?'Peng!':'Rodeo!','Wumm!','Brrrt!','Piff!',count%4?'Bzzzt!':'Blitz!',count%3?'Bamm!':'RUMMS!','Klack!','Platsch!','Sirr!'][kind],0,0,[1,4].includes(kind)?48:62,'#ffce48');
    d('M-25-47L-34-69 -20-57 -14-74 -9-46M-4-48L13-64 4-43Z',cream,ink,3);back()
  }
  filmDust(960,480,t)
}
function storyProp(id,t){
  save(0,0,1,1,.14*sin(t*4));
  if(id>=20){
    const w=levels[id].world;
    if(w>=10)stageProp(w,t);else if(w===4){
      rect(-56,-32,112,64,5,brass,ink,4);rect(-47,-24,94,48,3,null,'#8e3b24',2);
      for(let j=0;j<6;j++)circ(20,-22+j*9,2,2,ink,null);star(-14,0,20,red);line(ink,3,33,-16,33,16)
    }else if(w===5){
      circ(0,0,40,40,red,ink,4);circ(0,0,23,23,'#429499',ink,3);
      for(let j=0;j<4;j++){save(0,0,1,1,j*PI/2);rect(-10,-40,20,18,3,cream,ink,2);back()}
    }else if(w===6){star(0,0,55,brass);circ(0,0,14,14,red,ink);shine(-9,-12,12,t)}
    else if(w===7){
      for(const f of [-1,1]){save(0,0,f,1);d('M18 0L57-28 55 27Z','#70d6d3');back()}
      circ(0,0,29,29,'#fd8ba1',ink,3);circ(0,0,20,20,null,cream,6);circ(0,0,8,8,cream,null)
    }else if(w===8){
      d('M-65-7L65-40 7 42-11 13-27 21-24 2Z',cream,ink,4);
      line(ink,3,-24,3,65,-40,-10,13,-24,19)
    }else{
      line(ink,8,-20,17,-20,-35,31,-44,31,9);line(brass,5,-20,17,-20,-35,31,-44,31,9);
      for(const i of [0,1])circ(-35+51*i,22-i*10,17,12,brass,ink,3,-.4)
    }
  }else if(id===6){
    for(let i=0;i<5;i++){
      const x=-34+17*i;
      curve('#854520',9,x,-32,x+31*sin(t*4+i),11,x,61);
      curve('#ffdf56',5,x,-32,x+31*sin(t*4+i),11,x,61)
    }
    circ(0,-29,55,14,cream,ink,3)
  }else if(id===7){
    const c=chroma(-10,-50,0,50,'#ed803c','#ffc64a');
    circ(0,0,52,52,'#ae5124',ink,3);circ(0,0,45,45,c,'#8a361a',3);
    for(let i=0;i<6;i++)circ(cos(i*PI/3)*30,sin(i*PI/3)*30,9,9,red,'#792114',2)
    for(let i=0;i<3;i++){save(0,0,1,1,i*PI/3);line('#813313',2.4,-45,0,45,0);back()}
  }else if(id===12){
    save(0,0,1,1,.6);rect(-20,-48,40,89,18,brass,ink,3);
    for(let j=0;j<7;j++)for(let f of [-1,0,1])circ(f*11,-36+j*11,5,6,'#ffe178','#a35f20',1.2);
    d('M0 56Q-36 33-34 4L0 33 32 7Q33 40 0 56Z','#599749');back()
  }else if(id===14){
    d('M-54-4C-51-82 49-82 54-4Q40-17 26-4Q7-19-9-5Q-32-16-54-4Z',cream,ink,3)
    d('M-30-10Q-34-46-5-59Q-15-39-5-8M24-7Q32-37 5-59Q16-33 10-10',red,null)
    line(ink,3,-54,-4,0,49,54,-4);line(ink,3,-7,-4,0,49,24,-4);suitcase(0,54,.22)
  }else if(id===19){
    circ(0,0,42,42,red,ink,4);circ(0,0,34,34,cream,ink,3)
    line(ink,4,0,-22,0,0,21,0)
    for(let f of [-1,1]){circ(30*f,-35,19,10,brass,ink,3,.6*f);line(ink,7,17*f,37,22*f,49)}
  }else if([3,4,5].includes(id)){
    d('M-50-54L39-48 53 51-38 49Z',cream,ink,4)
    for(let j=0;j<4;j++)line(ink,3,-30,-34+15*j,24,-30+15*j)
    circ(19,29,14,14,red,ink,2);star(19,29,10)
  }else if(id>=8&&id<=14){
    save(0,0,1,1,.3);circ(-31,0,23,23,brass,ink,4);circ(-31,0,12,12,ink,ink,1);
    d('M-10-9H53V16H42V9H31V19H20V7H-10Z',brass,ink,4);shine(-47,-11,11,t);back()
  }else if(id>14){
    for(let j=-1;j<2;j++){const x=27*j,y=sin(j*3+t*4)*20-j*28;circ(x,y,25,25,'#88dfed85',cream,3);shine(x-9,y-12,9,t)}
  }else if(id===1){shoe(0,0,.1,true,t*2)}
  else if(id===2){label('♫',0,0,91,cream)}
  else{suitcase(0,0,.1)}
  back()
}
function interlude(v,t,id,final){
  const lv=levels[id],h=tipAt(id)??[0,1,2,6,0,2,1,3,5,2,3,3,3,4,5,6,4,0,5,2][id]??[id%7,(id+3)%7,8,7,id%2?7:8][lv.step];
  const k=lv.step===4?worlds[lv.world].boss:['c','j','p','k','k','f','b','a','p','j','j','b','c','k','a','f','c','j','k','p'][id]??['c','s','e','u','w','i','f','b','a'][(id+lv.step)%9];
  ambient(v,t);
  const slide=clamp(t/2.5,0,1),p=1-(1-slide)**2;
  const sign=final?1:-1;
  save(final?670-910*slide:72+p*252,380,sign*-1.94,1.94);showFood(k,min(t,2.5)*7.8+.06*sin(t*5),final?.51:0);back()
  if(!final){
    const flight=clamp((t-1.6)/1.44,0,1),travel=id%3===0?1-flight:flight;
    if(id===3||id===8||id===11||id===13){
      const theta=travel*PI;
      curve('#87482b',6,642,271,518,79+49*sin(theta),237+travel*361,185-87*sin(theta))
    }
    save(237+travel*361,185-(id===14?30:87)*sin(travel*PI)+8*sin(t*4),1.13,1.13,travel*TAU);storyProp(id,t);back();
    save(722,318-absBounce(t-.44)*32,1.93,1.93);gun(h,t,0,tipAt(id)===h?tipStage(id,h):isHero(h)?0:lv.world>1?2:lv.world,-1,clamp((t-2.22)/1.4,0,1));back()
    if(t>2.6&&t<4.4){save(393,171+sin(11*t)*4,1,1,-.12);label(id%2?'?!':'!',0,0,68,'#ffcb41');back()}
  }else{
    save(750,320,1.31);house(t,false);back();label('Z',558,157+10*sin(t*2),40,cream)
    save(191,366,1.47);gun(12,t,0,1);back();save(459,358,1.46);gun(7,t);back();save(740,373,1.42);gun(8,t,0,0,-1);back()
  }
  if(t<.33)iris(449,227,t*2100,960,480)
  filmDust(960,480,t)
}
function absBounce(z){return z>0?Math.abs(sin(z*9))*Math.exp(-z*2.7):0}
let stageShow=null;
function setupShow(kind=7,rank=0){
  stageShow={kind,rank,age:10,time:0,count:0,stamp:0,drawn:-1};
  if(scene==='range')selectGun()
}
function rangeMarkup(){
  const choice=(act,i,name)=>btn(act+'-'+i,name,'pick','aria-pressed="false"');
  return '<div class="rangeTop">'+btn('sound','','round audio','aria-label="Ton"')+
    '<h2 id="modalName">Schießstand</h2>'+btn('back',svg('close'),'round','aria-label="Schießstand schließen"')+'</div>'+
    '<div class="barbers" role="group" aria-label="Geschütz wählen">'+[...heroKinds,...regularKinds].map(i=>{const d=unitFor(i);return choice('test',i,(isHero(i)?'<span aria-hidden="true">★ </span>':'')+(i===12?'Hedi & Heidi':d.short||d.name))}).join('')+'</div>'+
    '<button class="rangeStage" data-act="fire" aria-label="Probeschuss abgeben"><canvas id="sample" width="1152" height="576"></canvas></button>'+
    '<div class="rangeInfo"><div id="brief" aria-live="polite"></div>'+
    '<div class="steps" role="group" aria-label="Ausbaustufe"><span>Stufe</span>'+roman.map((n,i)=>choice('step',i,n)).join('')+'</div>'+
    btn('fire','Feuer!','cta','id="fire"')+'</div>'
}
function selectGun(){
  const r=stageShow,{kind,rank}=r,d=unitFor(kind),s=stats(r);
  modal.querySelector('[data-act="step-2"]').hidden=isHero(kind);
  r.age=10;r.count=0;r.drawn=-1;
  $('brief').innerHTML='<strong>'+d.name+' · '+d.weapon+'</strong><span>'+(isHero(kind)&&rank?d.boost:d.info)+'</span><b>'+(kind===9?(1.4+rank*.3).toFixed(1).replace('.',',')+' s Halt':kind===10?(70+rank*5)+' % langsamer':s.hit+(kind===12?' pro Rakete':' Schaden'))+' &nbsp;·&nbsp; '+s.cd.toFixed(2).replace('.',',')+' s'+(kind===5?' zum Start':kind===8||kind===12?' pro Salve':kind===7?' pro Blitz':kind===9||kind===10?' Abklingzeit':' pro Schuss')+'</b>';
  for(const b of modal.querySelectorAll('.pick'))b.setAttribute('aria-pressed',String(b.dataset.act==='test-'+kind||b.dataset.act==='step-'+rank))
  chargeRange()
}
function chargeRange(){
  const r=stageShow,{kind,age}=r;
  const wait=age<stats(r).cd/(kind===5?1+min(6,max(0,r.count-1))*(.13+r.rank*.025):1)-.19;
  const fire=$('fire');
  if(fire.getAttribute('aria-disabled')===String(wait))return;
  fire.setAttribute('aria-disabled',String(wait));modal.querySelector('.rangeStage').setAttribute('aria-disabled',String(wait));
  fire.textContent=wait?(kind===2?'Lädt nach …':'Lädt …'):'Feuer!'
}
function rangeHandle(k,n){
  if(k==='fire'){
    if($('fire').getAttribute('aria-disabled')==='false'){
      stageShow.age=-.19;stageShow.count++;stageShow.drawn=-1;chargeRange()
    }
  }else if(k==='test'||k==='step'){
    if(k==='test'&&unitFor(n)){stageShow.kind=n;if(isHero(n))stageShow.rank=0}else if(k==='step'&&n>=0&&n<=(isHero(stageShow.kind)?1:2))stageShow.rank=n;else return;
    selectGun()
  }
}
function advanceShow(now){
  const r=stageShow,isRange=scene==='range',id=isRange?0:requested;
  const intro=scene==='story'&&id===0,world=levels[id].world;
  if(!r.scenery){
    if(!locationsArt[world].complete)return;
    const cvs=document.createElement('canvas');
    cvs.width=1152;cvs.height=intro?720:576;
    setPen(cvs.getContext('2d'));g.scale(1.2,1.2);
    r.v=intro?shortPlate():{w:960,h:480,u:.89,flip:false};
    if(!intro){r.v.wideStory=!isRange;stage(r.v,world)}
    r.scenery=cvs
  }
  const elapsed=r.stamp?min(.065,(now-r.stamp)/1000):0;
  r.stamp=now;r.time+=elapsed;
  const was=r.age;r.age+=elapsed;
  if(isRange){
    if(was<0&&r.age>=0)popSound(r.kind,.075);
    if(r.kind===12&&was<.56&&r.age>=.56)rocketThump();
    
    
    chargeRange()
  }
  const cel=quiet&&r.age>1.8&&isRange?0:Math.floor(r.time*(r.age<.33?60:24));
  if(cel===r.drawn||r.drawn===Infinity)return;
  r.drawn=cel;
  const ctx=$('sample').getContext('2d');setPen(ctx);g.setTransform(1.2,0,0,1.2,0,0);
  g.drawImage(r.scenery,0,0,960,intro?600:480);
  if(isRange)drawRange(r.v,quiet?0:r.time,r.kind,r.rank,r.age,r.count)
  else if(intro){
    shortScene(min(reelLength-.98,r.time),r.v)
    if(r.time>=reelLength-.98)r.drawn=Infinity
  }else interlude(r.v,quiet?3.5:r.time,id,scene==='ending')
}
