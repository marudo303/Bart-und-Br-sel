// Both heroes use the same local units as the other barbers. Positive X is
// the firing direction. Only the complete assembly is mirrored on a turn.
const heroStyle=[
  {coat:'#914520',lapel:'#c76d37',shadow:'#562818',tie:'#147d76',hair:'#271817',lit:'#78432b',gloss:'#e2985c',skin:'#ffa667',blush:'#d96542',iris:'#6f3928'},
  {coat:'#424456',lapel:'#696d80',shadow:'#252433',tie:'#b22923',hair:'#5d301c',lit:'#ad6029',gloss:'#ffbe66',skin:'#ffc084',blush:'#e87f53',iris:'#176862'}
];
function heroEase(v){
  v=clamp(v,0,1);return v*v*(3-2*v)
}
function heroBeat(age,start,peak,finish){
  if(age<start||age>=finish)return 0;
  return age<peak?heroEase((age-start)/(peak-start)):heroEase((finish-age)/(finish-peak))
}
// Shared muzzle geometry for live fire, the shooting gallery and the operator's hands.
function heroMechanism(kind,angle,age,count,ready=0){
  const coil=kind===7, firing=age>=0&&age<.49,hot=age<.48&&count>0&&count%(coil?4:3)===0;
  const power=hot?1.18:1;
  const hit=heroBeat(age,0,.056,.204)*power;
  const rebound=heroBeat(age,.125,.23,.38);
  const jolt=hit-.28*rebound;
  if(coil){
    const press=clamp(ready+heroBeat(age,-.01,0,.31),0,1);
    const turn=.16+.25*clamp(angle,-.68,1.08)+.12*press-.12*jolt;
    const x=48-2*jolt,y=-13+3*press,l=64+6*press+3*rebound;
    const ball={x:x+l*sin(turn),y:y-l*cos(turn)};
    const handle={x:-46+24*press-6*jolt,y:-34+13*press+4*jolt};
    const carriage=26-15*press+2*rebound;
    const grip={x:x-20*cos(turn)+carriage*sin(turn),y:y-20*sin(turn)-carriage*cos(turn)};
    return {coil,hot,x,y,l,turn,ball,handle,grip,carriage,press,hit,jolt,rebound,
      light:firing?heroBeat(age,-.01,.021,.34):0}
  }
  const brake=heroBeat(age,.17,.28,.435),drive=heroBeat(age,-.01,.12,.43);
  const pull=clamp(ready+.98*heroBeat(age,-.017,.038,.245),0,1);
  const turn=clamp(angle,-1.16,.87)*.82-.107*jolt+.022*rebound;
  const x=21-jolt*7+3*pull,y=-19+2*pull-2*jolt;
  const along=(f,h)=>({x:x+f*cos(turn)-h*sin(turn),y:y+f*sin(turn)+h*cos(turn)});
  const phase=-.52+TAU*(firing?heroEase(age/.41):0);
  const handle={x:-43+9*pull-12*jolt,y:-20-10*pull+14*brake+6*jolt};
  const grip={x:x+14*cos(phase),y:y+14*sin(phase)};
  const tubes=[];
  for(let i=0;i<4;i++){
    const a=age-.031*i,r=heroBeat(a,-.004,.035,.157);
    const length=67+9*(i%2)-17*r,dy=(i-1.5)*12;
    tubes.push({a,r,length,dy,tip:along(length+5,dy)})
  }
  return {coil,hot,x,y,handle,grip,tubes,turn,phase,brake,drive,pull,hit,jolt,rebound}
}
function heroAim(kind,p){
  return Math.atan2(p.y+(kind===7?66:19),max(12,Math.abs(p.x)-(kind===7?45:21)))
}
function heroAct(kind,t,kick,ready,aim){
  const coil=kind===7,age=aim?.age??(kick>0?.28-kick:10);
  const target=aim?.target,angle=target?heroAim(kind,target):(aim?.angle??-.15);
  const count=aim?.count||0,w=heroMechanism(kind,angle,age,count,ready);
  const clock=t*(coil?4.7:5.4)+(coil?.4:1.75),breath=sin(clock);
  const snap=heroBeat(age,.004,.076,coil?.232:.28);
  const recover=heroBeat(age,.118,.24,.455),surprise=snap*(w.hot?1.24:1);
  const brace=min(1,ready+heroBeat(age,-.02,0,.111));
  const shoulder=coil?w.press:w.pull;
  const lift=2.1*breath+4.4*shoulder-8*surprise+3.1*recover;
  const bx=(coil?-10:-14)+5.7*shoulder-10.5*surprise+1.35*sin(.54*clock);
  const by=-51+lift;
  const hx=bx+(coil?1:-.7)+1.4*breath-3.4*surprise+1.7*recover;
  const hy=by-(coil?34:35)+1.15*sin(clock-.55)+1.75*brace-3.5*surprise;
  const gaze=target?Math.atan2(target.y-hy,Math.abs(target.x)-hx):.12*sin(.44*clock);
  const focus=!!target||age<.35||ready>.05;
  const tilt=(coil?-.052:-.089)+.043*sin(clock*.81)+.145*clamp(gaze,-1,1)+.086*brace-.23*surprise+.10*recover;
  const blinkPos=(t+(coil?1.16:2.24))%(coil?3.42:3.98);
  const blink=max(heroBeat(blinkPos,.0,.072,.155),heroBeat(age,.013,.067,.145));
  const brow=heroBeat(age,.10,.176,.43);
  const lookX=focus?cos(gaze)*.96:.36+.57*sin(.41*clock);
  const lookY=focus?sin(gaze)*.93:.23+.23*cos(.57*clock);
  const bob=sin(clock*1.35)+.5*sin(clock*2.7);
  return {kind,t,age,coil,C:heroStyle[kind-7],w,bx,by,hx,hy,tilt,blink,brow,breath,focus,
    bob,lookX,lookY,ready,brace,surprise,recover,shoulder}
}
// A compact waved slickback and a longer side part, with individual comb marks.
function heroHair(p){
  const {C,coil,surprise,recover}=p;
  save(0,-24,1,1+.065*surprise,-surprise*.033+recover*.022);
  if(coil){
    d('M-34 25Q-39 17-36 6Q-41-6-33-10Q-33-18-22-19Q-20-26-10-24Q-2-29 5-24Q16-29 21-20Q31-21 32-11Q38-5 30 9L25 7Q25-1 16-3Q9-1 1-4Q-9-6-16 0L-23 18L-25 28Z',C.hair,ink,3.8);
    d('M-34 22Q-38 4-25-3L-18 0Q-25 7-25 23Z','#77412a',null);
    d('M-32 5L-28 1M-34 11L-26 4M-33 16L-28 10M-31 20L-28 16',null,C.hair,1.8);
    d('M-33-2Q-34-10-27-12Q-28-18-20-18Q-13-25-6-20Q3-26 11-21Q22-24 23-15Q33-13 30-4Q26-11 20-11Q15-12 9-11Q-2-16-11-12Q-22-15-33-2Z',C.lit,null);
    d('M-20-4Q-35-16-18-20M-9-6Q-25-23-8-23M0-6Q-15-25-1-24M10-5Q-4-26 9-24M18-5Q9-24 17-22M25-3Q20-17 26-16',null,C.hair,2.7);
    d('M-27-13Q-26-17-23-17M-18-15L-15-18M-9-16L-7-19M0-16L2-18M9-15L11-17M19-14L20-15',null,C.gloss,2);
  }else{
    d('M-30 30Q-41 22-38 7Q-46-1-36-11Q-33-22-19-20Q-11-27-2-23C18-36 39-21 38-9Q45 1 32 14L27 13Q26-7 9-5Q-5-7-16 0Q-24 11-23 28Z',C.hair,ink,3.8)
    d('M-37 3Q-22-17-5-10Q-24-9-37 11ZM-31 14Q-31 3-17 1Q-20 1-26 12Z',C.lit,null);
    d('M-35-6Q-23-22-7-15C9-36 33-22 34-10Q22-23 9-12Q0-8-6-10Q-22-18-35-6Z',C.lit,null)
    d('M-6-6C7-30 40-24 34-4Q29-17 15-10L10-8Q3-9-6-6Z',C.lit,null);
    d('M-7-8Q-21-19-34-7M-9-5Q-30-6-34 12M-1-11Q9-28 25-23M12-6Q32-16 35 4M18-23Q35-22 38-10',null,'#3b2119',2.4)
    d('M-26-13Q-18-18-12-14M-32 2Q-28-3-23-4M2-16Q7-22 13-22M11-14Q18-19 23-17M26-16L29-14',null,C.gloss,2.1);
  }
  back()
}
function heroEyes(p){
  const {C,coil,blink,ready,brow,lookX,lookY,surprise,focus,breath}=p;
  for(const s of [-1,1]){
    const near=s<0;
    const squint=clamp(blink+.43*ready*(near&&!coil?1:.4),0,1);
    const tall=(near?12.3:11.2)*(1-.92*squint+.09*brow);
    save(9*s,near?.1:-.7,near?1:.92,1,-.05);
    if(squint>.81){
      line(ink,3.2,-6.8,-3.6,4,.2,-6.8,3.6)
    }else{
      circ(0,0,9.1,tall,cream,ink,2.1);
      const px=3.0*lookX-.5*s,py=tall*.31*lookY;
      save(0,0,1,1);
      g.beginPath();g.ellipse(0,0,8.1,tall-.88,0,0,TAU);g.clip();
      circ(px,py,5.75,8.1,C.iris,null);
      pupil(px+.5,py+.5,4.0);
      circ(px-1.6,py-3.1,1.32,1.63,'#fff7da',null);back()
    }
    save(1.3*s,-16.3+3.1*ready-4.3*brow+3*surprise+breath*.8+(near||focus?0:-2.1),
      -s*.84,1,s*(-.10-.21*ready+.065*breath+.125*brow));
    d('M-10 1Q-6-6 2-4L10-2Q12 4 7 3L-2 0Q-7-2-10 1Z',coil?C.hair:'#67321b',ink,1.5);
    back();back()
  }
}
function imperialLip(p){
  const {coil,bob,t,surprise,recover,shoulder,age}=p;
  const curl=heroBeat(age,.018,.128,.3)-.45*heroBeat(age,.20,.31,.445);
  const mid=coil?6:8;
  save(mid,11+bob*.73-2*surprise+recover,1,1,-.014+.026*bob);
  for(const s of [-1,1]){
    save(0,0,s*(s===1?.94:1.04)*(coil?1:.99),coil?1:.89,
      -s*(.035*sin(t*6+s)+.075*shoulder+.32*curl));
    const col=coil?'#2d1915':'#693619';
    d('M-1 0C11-14 23 4 35-2C42-5 41-15 35-14C32-14 31-10 33-9C28-10 28-17 35-19C47-22 52-5 43 4C35 13 19 10 11 7Q5 4-1 4Z',col,ink,2.5);
    d('M5 0Q11-5 21 0Q27 3 35 1M39 2Q47-4 42-12',null,coil?'#855035':'#c37a39',2.1);
    d('M11 3L17 5M33 5L37 4',null,coil?'#633c28':'#e7954c',1.45);
    back()
  }
  back()
}
function heroHead(p){
  const {coil,C,age,ready,surprise,recover,tilt,bob,lookX,lookY}=p;
  const jaw=heroBeat(age,.015,.152,.338),smile=.6+.4*sin(p.t*3.4);
  save(p.hx,p.hy,1+.03*surprise-.018*recover,1-.045*surprise+.04*jaw,tilt);
  const skin=chroma(-1,-33,0,36,'#ffda9d',C.skin,C.skin,C.blush);
  d(coil?'M-33-10Q-33-36 0-35Q31-36 34-10L35 11Q36 32 21 36Q5 41-15 34Q-30 30-32 19Z':
   'M-30-10Q-30-32 1-36Q31-32 31-9L31 13Q31 28 20 34Q7 42-7 36Q-25 29-29 12Z',skin,ink,3.6);
  heroHair(p)
  circ(-29,4,8.8,10.4,C.skin,ink,2.7,-.16)
  curve('#9a442c',2,-33,4,-29,-3,-26,6);
  circ(-25,7,3.5,4.1,C.skin,null)
  save(8+1.35*lookX,-5.7+1.4*lookY,1,1);
  for(const s of [-1,1])circ(s*17.7,10.4,6.1,3.8,coil?'#de613b9e':'#f1785089',null,0,.12*s)
  heroEyes(p);back()
  const mouthY=21.4+1.6*jaw+1.1*bob;
  save(7.5,mouthY,1+.12*recover,1,-.06);
  if(jaw>.3){
    save(.6,-.6,1,1+.22*jaw);
    circ(0,0,7.3,6.5*jaw,ink,ink,2);
    circ(-1,3.1*jaw,4.9,jaw*2.35,'#f5785e',null);back()
  }else if(ready>.48||surprise>.51){
    d('M-10 1Q-6-6 5-5Q11-4 11 2L8 4Q1 1-10 3Z',cream,ink,1.9);
    line(ink,1.4,2,-3,2,1);
  }else{
    d('M-11-3Q1 0 13-5Q10 7-1 6Q-8 5-11-3Z',ink,ink,1.5);
    d('M-9-3Q-1 0 11-4Q8 2 0 2Q-8 3-9-3Z',cream,null);
    curve('#a04629',1.55,-4,9,1,10+smile,5,8)
  }
  back()
  imperialLip(p);
  save(12+lookX*1.3,4+lookY*1.25+.5*bob,1+.08*surprise,1-.07*surprise,-.11);
  circ(0,0,coil?13:11.4,coil?8.3:7.9,chroma(0,-7,0,6,'#ffbf7f',coil?'#f68c50':'#ff9759','#db6638'),ink,2.5);
  circ(3,-2,3.8,2.15,'#ffe6b4',null);back();
  back()
}
function heroCoat(p){
  const {C,bx,by,breath,shoulder,surprise,coil}=p;
  save(bx,by,1,1,.04*breath-.085*surprise);
  d('M-31 50L-32 17Q-30 1-14-4L18-5Q32-3 34 15L33 52Q1 59-31 50Z',chroma(-25,0,36,0,C.shadow,C.coat,C.lapel),ink,3.4)
  d('M-13 0L-10-19L15-20L19 5L4 13Z',C.skin,ink,2.5)
  d('M-17 1L0 8L22 1L7 38Z',cream,ink,2.4)
  d('M-16 0L-28 9L-19 12L-25 17L4 40ZM21 1L29 10L24 13L30 17L7 40Z',C.lapel,ink,2.2);
  line(coil?'#ef9b52':'#a3abb3',1.5,-21,17,-3,32)
  save(3,10,1,1,.09*breath-.28*surprise+.12*shoulder);
  d('M-3-2L-15-6Q-18 2-12 8L2 4Q7 9 15 7L15-6L3-2Z',C.tie,ink,2)
  circ(0,1,4.4,4.4,coil?'#7ce6ce':'#ff7251',ink,1.7)
  back()
  for(let i=0;i<2;i++)circ(5,38+i*10,2.3,2.3,brass,ink,1.4);
  if(coil)line('#ffd273',1.3,-20,38,-11,48,0,43);
  else d('M-27 21L-20 15L-12 22Z','#ee5938',ink,1.4);
  back()
}
// A bent, two-piece sleeve follows its own control. The hand is painted
// after the hardware so the knuckles wrap over the lever or wheel.
function heroSleeve(p,side,hand){
  const {bx,by,C,breath,w}=p;
  const sx=bx+side*22,sy=by+10;
  const ex=side<0?sx-26+6*w.jolt:sx+22+3*w.jolt,ey=sy+27+3*breath+side*4;
  const bend=side<0?-1:1;
  for(const [color,weight] of [[ink,21],[C.coat,15]]){
    g.beginPath();g.moveTo(sx,sy);
    g.quadraticCurveTo(sx+22*bend,sy-2,ex,ey);
    g.quadraticCurveTo(ex-3*bend,ey+8,hand.x,hand.y);
    g.strokeStyle=color;g.lineWidth=weight;g.stroke()
  }
  curve(C.lapel,2.7,sx+3*side,sy-4,ex,sy-3,ex+3*bend,ey-6)
  const theta=Math.atan2(hand.y-ey-6,hand.x-ex+3*bend);
  save(hand.x,hand.y,1,1,theta);
  rect(-17,-9.6,11,19,3,cream,ink,2);
  circ(-12,-4,2.3,2.3,brass,ink,1.3);back()
}
// The forward elbow rises with the grip, in front of the side of the mount.
function heroForearm(p){
  const {C,bx,by,coil,w}=p;
  const {x,y}=w.grip;
  const sx=bx+22,sy=by+10;
  const ex=sx+10+(x-sx)*.21,ey=sy+20+(y-sy)*.39;
  const span=Math.hypot(x-ex,y-ey);
  for(const [color,width] of [[ink,17.4],[C.coat,12.4]]){
    g.beginPath();g.moveTo(sx,sy);
    g.quadraticCurveTo(sx+15,sy,ex,ey);
    g.quadraticCurveTo(ex-3,ey+7,x,y);
    g.strokeStyle=color;g.lineWidth=width;g.stroke()
  }
  curve(C.lapel,2.1,sx,sy-3,sx+11,sy-3,ex+3,ey-5)
  if(span>11){
    save(x,y,1,1,Math.atan2(y-ey-4,x-ex+2));
    rect(-min(17,span),-7.5,9,15,2.6,cream,ink,2)
    circ(-min(17,span)+4,-3.3,1.9,1.9,brass,ink,1);back()
  }
}
function operatingHand(point,angle,mirror,squeeze){
  save(point.x,point.y,1,1,angle);
  glove(0,0,1.15,mirror,0)
  save(0,0,mirror,1);
  circ(5-squeeze*1.9,-4+squeeze*2,5.9,4.4,cream,ink,1.9,.45);
  curve('#e0b481',1.5,1,-3+squeeze,4,1+squeeze,8,-1+squeeze)
  back();back()
}
function brassCap(x,y,r){
  circ(x,y,r,r,chroma(x-r,y-r,x+r,y+r,'#ffec92','#f5a733','#a24e16'),ink,2.1);
  line('#6c361d',1.8,x-.45*r,y+.45*r,x+.45*r,y-.45*r)
}
function sparkCoil(p){
  const {w,t,ready}=p;
  const {x,y,l,turn,press,handle,light,hot}=w;
  const cyan=hot?'#ffcd53':'#66fff0',shineColor=hot?'#fff5b4':'#c8ffff';
  // Hinged contactor and its copper lead.
  curve(ink,8,-43,-4,-55,19,45,7);curve('#dc753d',3,-43,-4,-55,19,45,7);
  rect(-60,-8,32,14,4,'#177671',ink,2.7)
  const key={x:handle.x+2*press,y:handle.y-11};
  line(ink,10,-46,-3,key.x,key.y);line(brass,5.1,-46,-3,key.x,key.y);
  circ(key.x,key.y,7.8,7.8,red,ink,2.4);circ(key.x-2,key.y-2,2.6,2.3,'#ffb355',null)
  brassCap(-46,-3,6.2)
  save(x,y,1,1,turn);
  const c=chroma(-16,0,15,0,'#1e404e','#b1e6d9','#3a6772','#1b2b35');
  const wire=chroma(-17,0,17,0,'#a04519','#ffbf67','#f57823','#7f3015');
  rect(-11,-l+6,22,l+1,4,c,ink,3)
  rect(-17,-l+11,34,10,3,brass,ink,2)
  for(let i=0;i<5;i++){
    save(0,-16-i*(l-39)/4,1,1,-.09);
    rect(-18,-3.9,36,7.8,3.8,wire,ink,1.9)
    line('#ffe996',1.5,-11,-1,-5,-1)
    if(i<Math.round(5*max(ready,light)))line(cyan,2.4,-12,2,12,2)
    back()
  }
  rect(-18,-12,36,19,5,'#1a6769',ink,2.7)
  rect(-20,-8,40,9,3,brass,ink,2)
  brassCap(10,-4,4);
  rect(-22,-34,6,26,3,'#385668',ink,2.1);
  rect(-27,-w.carriage-6,13,12,4,brass,ink,2);
  save(0,-l);
  const glow=.17+.52*press+.52*light;
  const r=17.4+press*2.7+light*3.4+.68*sin(t*9);
  const halo=g.createRadialGradient(0,0,r*.3,0,0,r*2.1);
  halo.addColorStop(0,cyan);halo.addColorStop(1,cyan+'00');
  save();g.globalAlpha*=min(1,glow);circ(0,0,r*2.1,r*2.1,halo,null);back()
  circ(0,0,r,r,chroma(-12,-19,8,19,'#fffde5',hot?'#ffd753':'#61fbea',hot?'#e26f1c':'#1683a4'),ink,3.3)
  curve(shineColor,2.1,-12,3,-7,15,10,10)
  circ(-6,-8,5.7,3.2,cream,null,0,-.55)
  save(1,2,.81+.2*light,1,.1*sin(t*5))
  d('M-3-13H6L0-2H8L-5 13L-2 3H-8Z',cream,hot?'#be4115':'#116974',1.6);back()
  for(let j=0;j<3+(light>.3?3:0);j++){
    save(0,0,1,1,j*2.295+t*3.6);
    const len=6+3*sin(t*13+j)+8*press+8*light
    line('#17343d',4.6,r+3,0,r+len,-4,r+len-1,2,r+len*1.68,-3);
    line(shineColor,2.5,r+3,0,r+len,-4,r+len-1,2,r+len*1.68,-3);back()
  }
  back();back()
  // The needle swings into the red zone as the lever closes.
  rect(-17,-14,44,25,6,'#115457',ink,3.2)
  circ(5,-3,14,13,brass,ink,2.4);circ(5,-3,10,9.5,cream,ink,1.6);
  curve(red,2.4,8,-10,12,-9,12,-6);
  save(5,0,1,1,-.86+1.94*max(press,light)+.12*sin(t*10));
  line(ink,2.3,0,0,0,-10);back();circ(5,1,2.3,2.3,red,ink,1)
  for(let i=0;i<2;i++)circ(-9,-7+8*i,2.2,2.2,press>.5?cyan:red,ink,1.2)
  heroForearm(p);
  operatingHand(handle,-.32+press*.82,1,press);
  operatingHand(w.grip,-.15+turn,-1,press)
}
function quadFlak(p){
  const {w,age}=p;
  const {x,y,turn,phase,handle,grip,pull,tubes,drive,hot}=w;
  // Breech and four individually timed springs, each on a separate guide.
  save(x,y,1,1,turn);
  const steel=chroma(0,-26,0,25,'#8199ab','#36455c','#19222d');
  for(const a of tubes){
    const {dy,length,r}=a;
    save(0,dy);
    rect(5,-5.7,length-3,11.4,4,chroma(0,-6,0,6,'#f1e4b7','#8d99a2','#324257','#172330'),ink,2.6)
    rect(9,-6.8,30-r*6,13.6,2,'#304155',ink,2.1)
    for(let i=0;i<4;i++)line('#c9d2c8',1.6,18+i*(4-r),-4,17+i*(4-r),3)
    rect(length-9,-6.3,12,12.6,2,hot?'#ff8b38':brass,ink,2.2)
    line('#ffefad',1.7,length-6,-4,length,-4)
    circ(length+3,0,4.7,6.2,'#ac5930',ink,2);
    circ(length+4,0,2.5,4.3,black,null)
    if(a.a>=0&&a.a<.1)burst(length+12,0,.49*(1-a.a/.1)*(hot?1.32:1),.2+dy*.044);
    if(a.a>.085&&a.a<.31){
      const o=(a.a-.085)/.225;
      save();g.globalAlpha*=(1-o)*.78;smoke(length+10+15*o,-o*16,.14+.38*o,o*2);back()
    }
    back()
  }
  rect(-18,-26,40,52,10,steel,ink,3.2)
  rect(12,-27,10,54,4,brass,ink,2.3)
  line('#ffe498',2,16,-24,16,17)
  for(const y of [-20,18])brassCap(17,y,3)
  back()
  // A ratcheting feed. The firing lever moves with the trailing fist.
  line(ink,14,-41,1,x,-8);line('#b34e28',8,-41,1,x,-8);
  line(ink,10,-41,2,handle.x,handle.y-8);line('#8c95a6',5,-41,2,handle.x,handle.y-8)
  rect(handle.x-6,handle.y-14,12,18,4,red,ink,2.45)
  brassCap(-41,1,6)
  curve(ink,16,-28,-5,-12,9,x,-10)
  curve('#904619',10,-28,-5,-12,9,x,-10)
  for(let i=0;i<6;i++){
    const u=(i+1-(p.age>=0&&p.age<.42?heroEase(p.age/.42):0))/7;
    save(-33+u*(x+33),-5+5*sin(PI*u)-u*6,1,1,-.45+u*.36);
    rect(-3.9,-8,7.8,17,2,'#eca339',ink,1.8)
    line('#fff0a0',1.3,-1.8,-5,-1.8,5);back()
  }
  // The crank pin and the forward glove share the same radius and angle.
  save(x,y,1,1,phase)
  circ(0,0,20,20,'#a43720',ink,2.9)
  circ(0,0,15,15,'#5d2222',brass,3)
  for(let j=0;j<4;j++)line(brass,3,0,0,14*cos(j*PI/2),14*sin(j*PI/2))
  brassCap(0,0,6.4);line(ink,6,0,0,14,0);line(cream,3,0,0,14,0);back()
  heroForearm(p);
  operatingHand(handle,-.38-.63*pull+.22*drive,1,pull)
  operatingHand(grip,.12+.46*sin(phase),-1,drive)
  if(age>.115&&age<.48){
    for(let j=0;j<4;j++){
      const u=(age-.115-j*.031)/.254;if(u<0||u>=1)continue;
      save(-45-u*(39+j*6),-20-(36+j*3)*sin(PI*u)+31*u*u,.92,.92,9*u+1.9*j)
      g.globalAlpha*=min(1,(1-u)*5);
      rect(-6,-3.5,14,7,2,brass,ink,1.8);line(cream,1.6,-4,-1.6,5,-1.6);line(ink,1.8,-4,-3.3,-4,3.3);back()
    }
  }
}
function legendGun(kind,t,kick,dir,ready,aim,rank=0){
  const p=heroAct(kind,t,kick,ready,aim),w=p.w;
  baseTin(p.coil?0:2,rank?2:1);
  if(rank)aceBadge(t,p.coil?teal:red);
  save(0,0,dir,1);
  heroCoat(p);
  heroSleeve(p,-1,w.handle);
  heroHead(p);
  if(p.coil)sparkCoil(p);else quadFlak(p)
  if(p.surprise>.58){
    save(p.hx-46,p.hy-26,1,1,-.39);
    line(ink,3,-11,-5,-1,4);line(ink,3,1,-9,5,0);back()
  }
  back()
}
function arcSegment(a,b,phase,over){
  const dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy);
  const pts=[0,0];
  save(a.x,a.y,1,1,Math.atan2(dy,dx));
  const n=Math.max(2,Math.ceil(len/24));
  for(let j=1;j<n;j++)pts.push(len*j/n,12*sin(2.1*j+phase)+6*cos(4.2*j-phase*.31));
  pts.push(len,0);
  line('#182942aa',over?14:10,...pts);line(over?'#ffbf3e':'#27e1ef',over?10:7,...pts);line('#fffde4',3.1,...pts);back();
}
function heroVolley(kind,points,age,n){
  if(age<0||age>.48||!points.length)return;
  const p=points[0],dir=p.x<0?-1:1;
  const w=heroMechanism(kind,heroAim(kind,p),age,n);
  if(kind===7){
    const over=n%4===0;
    let a={x:dir*w.ball.x,y:w.ball.y};
    for(let i=0;i<points.length;i++){
      const b=points[i],elapsed=age-i*.026;
      if(elapsed<0||elapsed>.265){a=b;continue}
      save();g.globalAlpha*=min(1,(.265-elapsed)*8);
      arcSegment(a,b,Math.floor(elapsed*29)+i,over);
      const pulse=sin(PI*elapsed/.265);
      circ(b.x,b.y,11+pulse*36,12+pulse*27,'#88fdf430','#b8fff6',3);
      if(over)burst(b.x,b.y,.86*pulse,elapsed);
      else shine(b.x,b.y,26*pulse,elapsed*4);
      back();a=b
    }
    return
  }
  save(0,0,dir,1)
  for(let j=0;j<4;j++){
    const f=j-1.5,a=w.tubes[j].a,t=clamp(a/.14,0,1);
    if(a<0||a>.31)continue;
    const {x:ox,y:oy}=w.tubes[j].tip;
    const x=Math.abs(p.x)+13*f,y=p.y+13*(j%2?1:-1);
    if(t<1){
      const tx=ox+(x-ox)*t,ty=oy+(y-oy)*t-sin(PI*t)*f*11;
      line('#fff0ad',3.6,tx-(x-ox)*.23,ty-(y-oy)*.23,tx,ty);
      waxBall(tx,ty,Math.atan2(y-oy,x-ox),.65,0)
    }else{
      const k=(a-.14)/.17;
      burst(x,y,sin(k*PI)*(n%3===0?1.54:1.04),j+k*.4);
      if(j===0){save();g.globalAlpha*=1-k;circ(x,y,18+115*k,14+91*k,'#ffb32a39','#fff1b1',4);back()}
    }
  }
  back()
}
function heroLocal(origin,point,unit){
  return {x:(point.x-origin.x)/(.95*unit),y:(point.y-origin.y-15*unit)/(.95*unit)}
}
function legendEffect(z,v){
  const a=v.point(z.a),u=.95*v.u;
  const ps=z.points.map(p=>heroLocal(a,v.point(p),v.u));
  save(a.x,a.y+15*v.u,u);heroVolley(z.kind,ps,z.age,z.count);back()
}
