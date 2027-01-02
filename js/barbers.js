// Each barber has a wind-up, punch, overshoot, and a short spring return.
// The firing and ammunition calculations stay on the fixed simulation clock.
function hero(kind,time,recoil,rank,ready=0,stunned=0){
  const swing=sin(time*5.2)*2.6,k=kind===1?.9:1;
  save(-5-recoil*11+ready*5,-57+swing+ready*6-recoil*8,1,1,-.04-recoil*.15+ready*.08);
  d('M-28 37Q-27 4 0 3Q33 5 34 39L-32 40Z','#ebcda2');
  d('M-31 13L-19 10-1 35 16 10 29 16 31 48-31 48Z',kind===1?'#195754':black);
  for(const f of [-1,1]){
    save(0,0,f,1);
    const y=29-recoil*7+ready*6+f*swing,x=49+recoil*8*f;
    curve(ink,17,23,17,40,-2+recoil*6,x,y);
    curve(cream,12,23,17,40,-2+recoil*6,x,y);
    line(ink,3.8,37,y-6,50,y-13);
    line(ink,5,50,48,x+6,y-14);circ(x+6,y-14,6,6,red,ink,2);
    glove(x,y,.99,1,-.29+recoil*.35);back()
  }
  save(1,21,1,1,.18*sin(time*6)+recoil*.4);
  d('M0-1Q-19-12-13 6L1 3Q19 11 14-8Z',red,ink,2);
  circ(0,0,4,4,'#ff7545',ink,1.5);back()
  save(0,-14,1-ready*.04,1+recoil*.075,.05+sin(time*3.1)*.06+stunned*.19);
  circ(-1,-1,30,31,chroma(-20,-20,11,24,'#ffce94',peach,'#e98253'),ink,3.5);
  circ(-27,4,8,9,peach,ink,2);curve(ink,1.5,-30,4,-26,-1,-23,5)
  if(kind===0){
    d('M-26 0C-38-16-30-38-15-41C-23-43-22-50-19-52C-7-39 17-56 29-40Q44-20 15-24C-13-32-14-17-19 0L-21-3Z',black)
    d('M-25-24Q-24-36-8-36T14-41M0-32Q24-32 24-39M-26-18L-29-24',null,'#845849',2.2)
  }else if(kind===1){
    d('M-27 1Q-44-11-31-31Q-16-43 25-26L26-15Q3-20-18-9L-19 5Z','#b44c1f');
    save(-7,-27-8*recoil,.95,.95,-.2-recoil*.21);rect(-24,-24,49,22,6,'#edc879');rect(-24,-12,49,9,1,red,ink,2);circ(0,0,36,6,'#ffeabd',ink,2.5);
    line('#be8b44',1.7,-19,-19,18,-19);back()
  }else bowler(-3,-25-7*recoil,1.02,-.16-recoil*.36);
  const wince=(time+kind)%3.07<.095||recoil>.69;
  eyes(8,-5,1.14,wince,stunned>0?-.2:1,stunned)
  if(kind===2){
    circ(17,-4,12,13,'#fff5d329',ink,2);curve(ink,1.7,28,-1,42,19,30,27);
    line('#fff0cb',1.7,20,-13,25,-7)
  }
  if(recoil<.4&&stunned<.3){
    curve(ink,3.4,-7,-22,2,-20,8,-14-ready*2);curve(ink,3,13,-15,21,-24,25,-20)
  }else{curve(ink,2.6,-5,-22,0,-29,6,-23);circ(6,21,6,8,ink);circ(6,25,4,2,'#ee7351',null)}
  if(kind===2&&recoil<.4){curve(ink,3,-4,19,5,24,13,16)}
  save(0,11+sin(time*7)*1.3);moustache(kind,kind===1?.75:.74,recoil+sin(time*5)*.11+ready*.21);back()
  circ(12,5,12,8,'#f28a58',ink,2.5);circ(16,2,3.5,1.9,cream,null)
  if(rank===2)star(-21,-31,8);
  back();back()
}
function baseTin(kind,rank){
  const p=[['#14776b','#0a4142','#39a596'],['#c74425','#792616','#f1703f'],['#364763','#252742','#7279a5'],['#bc6d26','#6d301f','#ffa642'],['#559447','#173c27','#9dd372'],['#92476e','#461c42','#c879a3'],['#52798d','#214051','#76c5da']][kind]
  spot(1,45,68)
  d('M-63 7L-63 41C-58 61 53 62 63 41L63 7Z',chroma(-63,0,63,0,p[1],p[0],p[0],p[1]),ink,3.6)
  line(p[2],4,-34,22,-34,45);line(p[2],1.6,-39,22,-39,41);
  d('M-63 36C-48 54 48 53 63 36L64 43C56 60-50 63-64 44Z','#e59932',ink,2.5)
  curve('#fff2a1',2,-55,44,-45,50,-23,51)
  circ(0,7,65,16,rank?brass:'#e7a847',ink,3)
  circ(0,3,60,13,'#41231c',ink,2)
  for(let i=0;i<=rank;i++)star((i-rank*.5)*18,35,8.4,'#ffde82',null)
  for(let dir of [-1,1]){
    save(0,0,dir,1);d('M27 33Q43 19 49 30Q53 37 44 38Q38 38 41 33Q45 32 44 29Q39 28 27 33Z','#ffde82',null);
    if(rank===2)circ(55,28,4,4,'#ffe979',ink,1.3)
    back()
  }
}
function recoilAt(kick){
  if(kick<=0)return 0;
  let t=1-kick/.28;
  return cos(t*7.9)*Math.exp(-3.9*t)*(1-t)
}
function gun(kind,time=0,kick=0,rank=0,dir=1,ready=0,stunned=0,aim=null){
  if(kind===12)return pilots(time,kick,rank,dir,ready,aim);
  if(kind>8)return workshop(kind,time,kick,rank,dir,ready,aim);
  if(isHero(kind))return legendGun(kind,time,kick,dir,ready,aim,rank);
  const rc=recoilAt(kick);
  baseTin(kind,rank);
  save(0,0,dir,1);
  if(kind===2)marksman(time,rank,ready,aim?.angle??-.12,aim?.age??(kick?.28-kick:10));
  else if(kind>2)specialist(kind,time,rc,rank,ready,aim?.count||0);
  else hero(kind,time,rc,rank,ready,stunned);
  if(kind===0){
    for(const f of [-1,1]){
      save(0,-7+rc*7,f*(1+rank*.052),1,-f*(ready*.13-rc*.25));
      d('M-1-8C19-35 42 13 56-13L52-34L77-41C90-5 69 21 46 20C28 19 11 2-1 1Z','#bb5e1b',ink,3.7)
      d('M-1-8C22-33 42 14 59-16L57-25L74-28C79 3 58 16 46 14C28 11 15-5-1 0Z',chroma(53,-22,51,13,'#ffcc39','#ffad25','#e17e1b'),null);
      d('M6-10Q14-14 28-6M38 0Q60 10 65-19',null,'#fff3b7',3.3);
      circ(65,-36,19,14,'#984d1a',ink,3,-.24);circ(65,-39,18,13.4,'#ffc540',ink,2.4,-.24);circ(66,-39,11.6,8.8,'#171722',ink,1.8,-.24);curve('#504041',2.4,58,-35,65,-32,73,-39);if(rank===2){d('M49-50L41-59 50-60 55-70 62-55Z',brass,ink,2);star(16,-3,7)}
      curve('#ffe896',2.1,52,-41,57,-47,66,-47);
      if(rank){d('M56-21Q71-17 80-26L81-18Q72-11 58-14Z',rank===2?red:cream,ink,2)}
      if(f===1)shine(66,-47,11*max(0,sin(time*2.7+.61))**8,time*.5);
      back()
    }
  }else if(kind===1){
    save(0,-18+rc*10,1.55,1.1);moustache(1,1,rc);back()
    for(let i=-2;i<=2;i++){
      const plunger=kick>0?recoilAt(max(0,kick-.021*Math.abs(i)))*15:0;
      save(i*23-4,-12+plunger+ready*4+sin(time*6+i)*1.8,1,1,-i*.05);
      rect(-4,-15,17,30,5,chroma(-4,0,13,0,'#492d28','#eda739','#b05a1e','#513138'),ink,2.5);circ(7,10,11,11,'#685f56',ink,2.3);circ(7,15,11.4,11,brass,ink,2.5);
      circ(8,15,8.2,8.2,'#24202c',ink,1.4);line(cream,2,1,-6,1,3);
      if(rank)rect(-4,-12,17,5,1,rank>1?red:cream,ink,1)
      back()
    }
    if(rank)star(5,-26,9+rank*2);if(rank===2)for(let f of [-1,1])for(let i=0;i<3;i++)rect(61*f-7,-11+i*7,15,4,1,brass,ink,1.5)
  }else{
    /* extra weapons are rendered by the individual barbers */
  }
  if(rc>.55){d('M-39-85L-57-99M-37-93L-40-108',null,ink,3)}
  back()
}
const pivotY=-25,barrelTip=104;
function riflePose(angle,age){
  const swing=Math.abs(sin(angle)),kick=age>=0&&age<.28?recoilAt(.28-age):0;
  const pull=clamp((age-.19)/.17,0,1)-clamp((age-.47)/.16,0,1);
  const lever=clamp((age-.15)/.1,0,1)-clamp((age-.61)/.12,0,1);
  const length=1-.455*swing**2;
  const a=angle-.085*kick+.045*pull;
  const along=(x,y)=>({x:(x-16*kick)*length*cos(a)-y*sin(a),y:pivotY+(x-16*kick)*length*sin(a)+y*cos(a)});
  return {a,along,kick,swing,length,pull,lever}
}
function marksmanHead(t,rank,ready,pose){
  const {kick,lever,pull}=pose;
  const blink=(t+.1)%3.87<.093;
  save(0,0,1-.08*kick,1+.07*kick,-.045+.135*ready-.16*kick-.09*pull)
  d('M-29-8C-32-37 14-44 25-18Q31-6 28 11Q29 26 15 31Q-5 35-18 17C-30 10-35 2-29-8Z',chroma(-10,-29,12,30,'#ffd398','#ffb177','#d9734c'),ink,3.55)
  d('M-27 4C-46-27-15-41 19-25Q40-24 19-17Q-5-27-14-12L-17 5-24 9Z',black,ink,2.4)
  circ(-23,5,8,9,peach,ink,2.4);curve('#843f29',1.8,-28,3,-23,0,-21,7)
  save(-7,-23-9*kick+lever,1.18,1.18,-.165-.29*kick-.07*pull);
  bowler(0,0,1,.02,'#241e26');
  if(rank>0){
    d('M-17-10Q-27-18-27-29Q-18-26-17-10Z',rank===2?red:cream,ink,1.6)
    if(rank===2)star(-17,-8,6)
    else circ(-17,-8,3,3,brass,ink,1)
  }
  back()
  if(ready>.68||kick>.52){
    line(ink,3,-5,-9,4,-4,-5,0);
    if(kick>.52)line(ink,2.7,14,-4,23,-7,14,-11);
    else{circ(18,-6,7.3,11.6,cream,ink,1.9);pupil(21,-5,4.1)}
  }else eyes(10,-6,1.15,blink,1,0);
  d('M-9-16Q-2-24 7-14M13-16Q18-23 23-19',null,ink,2.8);
  circ(18,-6,12,14,'#b4d6c528',ink,2.8);circ(18,-6,11,13,null,'#f9c464',1.7)
  curve(ink,1.65,29,-1,50+kick*9,26,19,33);line('#fff0cb',2.2,21,-15,25,-10)
  if(ready>.48)shine(25,-14,9*ready,t)
  if(lever>.1)circ(9,24,5.4,4.5,ink,ink,1);
  else curve('#642a1c',2,-1,20,7,26,16,19);
  save(7,11+.79*sin(t*4.6)-kick*4,1+.07*ready,1,-.03+.03*sin(t*5));
  for(let f of [-1,1]){
    save(0,0,f,1);d('M.5 0Q12-4 22 .7Q29 3 35 1Q29 7 19 5Q8 3 1 4Z','#201715',ink,1.15);back()
  }
  back();circ(14,5,11,7.3,'#f48955',ink,2.4);circ(17,2,3.3,1.6,'#ffd79b',null);back()
}
function rifleBody(rank,p,t){
  const {pull,lever}=p,cold=chroma(0,-6,0,5,'#4e5560','#222630','#16171d');
  d('M-13 5Q-16 21 3 19Q15 19 13 5Z','#f3be6c',ink,2.4)
  d('M-1 6Q-8 13 2 15Q-2 11 4 7Z',black,black,1.5)
  rect(-26,-6,128,12,3,cold,ink,3);line('#9ba8a4',1.6,44,-3,94,-3);
  d('M80-6L87-16H91V-6Z','#383441',ink,2.4);
  circ(89,-16,2.7,2.7,'#ffc347',ink,1.25)
  rect(94,-8,9,16,2,'#61606a',ink,2.4)
  circ(103,0,4.1,8.4,'#937048',ink,2.2);circ(103.7,0,2.6,5.3,'#0e1114',null)
  d('M-78-1Q-66-1-52-5Q-40-7-31 0L-16-2 10 5 5 12-17 11Q-29 9-35 18L-40 23Q-42 26-47 20L-73 31Q-83 26-78-1Z',chroma(-73,-4,-62,26,'#d78445','#9f481f','#6c281a'),ink,3.5)
  d('M-71 6Q-47-6-35 5Q-52 2-70 15Z','#ed9b52',null)
  d('M-67 22Q-55 16-44 16M-61 13Q-41 6-37 11',null,'#652518',1.8)
  d('M-81-1L-74-1Q-76 17-70 30L-77 33Q-85 21-81-1Z','#37353b',ink,2.4);
  line('#878783',1.5,-79,6,-78,19)
  d('M7 3H73Q73 13 62 14Q46 18 23 14L7 12Z',chroma(0,3,0,14,'#e2944a','#984121'),ink,2.5);
  d('M-35-9H16L21 7 11 13-27 10-36 4Z','#353641',ink,3.1)
  d('M-23-8H13L16 0H-23Z','#727679',null);line('#bed7cd',1.6,-21,-5,10,-5)
  rect(15,-7,7,20,2,'#d49842',ink,2);rect(64,-8,7.5,21,2,'#33343c',ink,2.2)
  line('#898888',1.5,67,-5,67,7)
  for(let f of [-1,1]){
    save(-2,3,f,1)
    d('M0 0Q12-3 21 0Q37 6 54 3Q44 10 22 6Q9 3 0 5Z','#ffc859','#482015',1.15)
    back()
  }
  circ(-2,6,2.2,2.2,'#ffe392',ink,1.2)
  if(rank>0){
    rect(76,-7,5,13,1,'#e3a342',ink,1.9);rect(-67,-1,5,25,1,'#e7ab4e',ink,1.8);line('#fff5b3',1.2,-65,2,-65,15)
  }
  if(rank===2){
    line(ink,4,-10,-6,-10,-19);line(ink,4,19,-6,19,-19)
    rect(-20,-25,54,10,3,cold,ink,2.4);rect(-23,-27,8,14,2,'#ca8033',ink,2.1)
    d('M20-25L36-30H42V-10H36L20-15Z','#373744',ink,2.3)
    circ(42,-20,5.5,10.6,brass,ink,2);circ(43,-20,3.4,7.6,teal,ink,1);line('#faf7cd',1.4,42,-25,44,-21);line('#898888',1.6,-13,-22,14,-22);
    const flash=max(0,sin(t*4+.56))**9;if(flash>.08)shine(43,-24,flash*9,.3)
  }else{d('M-24-9L-19-16-10-14-7-9Z','#3b3b40',ink,2.1);line(brass,1.7,-18,-13,-14,-13)}
  save(-18*pull,0);rect(-32,-9,18,8,2,'#8e8d82',ink,2);
  line(ink,5.6,-24,-5,-30,4-lever*17);line('#a29a8c',2,-24,-6,-30,3-lever*17);
  circ(-30,5-lever*17,4.8,4.8,brass,ink,2);back()
}
function marksman(t,rank,ready,a,age){
  const p=riflePose(a,age),{a:rot,swing,kick,pull,lever,length}=p;
  const bx=-11-23*swing-9*kick+ready*3,by=-58+2.6*sin(t*5)+6*ready-6*kick-3*pull;
  const grip=p.along(-15-29*pull,12-19*lever),hold=p.along(36,10);
  save(bx,by,1,1,.035*sin(t*4)-.14*kick)
  d('M-33 38Q-34 11-9 5Q25 2 29 45L17 53-18 52Z','#42323b',ink,3)
  d('M-18 13L4 43 20 12Z',cream,ink,2);
  d('M-16 15L-29 26-18 27-22 31 1 43ZM18 13L26 27 19 29 22 33 4 44Z','#655050',ink,2)
  save(2,22,1,1,.12*sin(t*7)+kick*.58);
  d('M0 0L-13-6Q-16 2-11 7L0 3 13 7 14-7Z',red,ink,2)
  circ(0,0,4,4,red,ink,1.7);back();back()
  for(let [f,hand] of [[1,hold],[-1,grip]]){
    const xs=bx+f*20,ys=by+16,ux=xs+f*19,uy=ys+37;
    curve(ink,18,xs,ys,ux,uy,hand.x,hand.y);curve('#ffe7ba',12,xs,ys,ux,uy,hand.x,hand.y);
    line(ink,3,xs+f*3,ys+11,xs+f*13,ys+6)
  }
  save(bx+1,by-15);marksmanHead(t,rank,ready,p);back()
  save(0,pivotY,1,1,rot);g.scale(length,1);g.translate(-16*kick,0);
  rifleBody(rank,p,t);back()
  glove(hold.x,hold.y+2,1.02,1,rot-.18);glove(grip.x,grip.y,.98,-1,rot+.26)
  if(age>.29&&age<.73){
    const q=(age-.29)/.44,start=p.along(-21,-10);
    save(start.x-82*q,start.y-91*4*q*(1-q)+55*q*q,1,1,q*11)
    g.globalAlpha*=min(1,(1-q)*4);
    rect(-5,-3.3,12,6.6,1,'#ffb32a',ink,1.7);line(cream,1.4,-3,-1,5,-1);line(ink,2,-5,-4,-5,4);back()
  }
}
