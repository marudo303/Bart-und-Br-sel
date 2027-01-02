// The contact foot travels back at walking speed. Its partner swings over the
// ground in an arc, with an independent toe and heel on the passing pose.
function shoe(x,y,angle,skate,phase){
  save(x,y,.93,.93,angle)
  d('M-10-12Q-2-9 5-12L7-7C19-16 30-7 26 3Q23 11-7 7Q-12 5-10-12Z','#fff2c9',ink,2.9);
  d('M-9-5C-3 5 15 8 25-2Q26 10-9 5Z','#d4a671',null);
  d('M-12-10Q-3-7 6-10Q10-13 6-16Q-5-13-10-16Q-15-16-12-10Z',cream,ink,2)
  d('M3-5L8-2M6-7L11-4',null,ink,1.8);
  if(skate){
    rect(-10,6,36,5,2,'#b53521',ink,1.9)
    for(let vis of [-4,19]){
      circ(vis,14,6,6,'#ad3c21',ink,2.3);circ(vis,14,2.8,2.8,brass,null);
      circ(vis+cos(phase*6)*4,14+sin(phase*6)*4,1.45,1.45,'#ffe7a4',null)
    }
  }else curve(ink,1.8,-7,4,10,7,23,3)
  back()
}
function stepLeg(t,skate,stagger=0){
  const step=(t%(2*PI)+TAU)%TAU,sw=sin(step),toe=cos(step);
  const x=skate?toe*29:(step<PI?23-step*14.64:23*toe);
  const bend=skate?max(0,-sw)*11:max(0,-sw)*19;
  const foot=x-5-(sw<0?sin(2*step)*7:0);
  const y=4-bend-(skate?11:0)-max(0,stagger*6);
  curve(black,6.8,8*toe,-33,x*.6+9+bend*.55,-16-bend*.86,foot,y-9)
  shoe(foot,y,skate?.07*sw:(sw<0?-toe*.72:toe*-.11),skate,t)
}
function stride(t,skate,hit){
  stepLeg(t+PI,skate,hit);stepLeg(t,skate,hit)
}
function suitcase(x,y,r){
  save(x,y,1,1,r);
  rect(-9,-12,17,13,4,'#e1b06b',ink,3)
  d('M-17-7L14-9Q21-9 21-4L21 18Q21 23 17 23L-17 23Q-23 23-22 17V-1Q-22-6-17-7Z','#854023',ink,2.8)
  rect(-14,-7,33,28,4,'#c07337',ink,1.8);
  d('M-11-3H14L0 15H-11Z','#db8a40',null);
  for(let f of [-8,12]){
    line('#68341b',4,f,-5,f,20);rect(f-3,-1,6,6,1,brass,ink,1.35)
  }
  save(1,11,1,1,-.38);rect(-5,-3,10,6,1,'#e7cb92',ink,1);
  line(red,1,-3,0,3,0);back();back()
}
function flowerpot(t){
  save(0,-13,1,1,-.13+.2*sin(t-.63));
  for(let f of [-1,1]){
    curve('#25381d',3.3,1,1,f*3,-38,f*15,-43+f*sin(t)*3);
    save(f*16,-41+f*sin(t)*3,f,1,.4*f);
    d('M-9 2Q-4-17 17-3Q21 4 25 6Q8 10-9 2Z','#80a338',ink,2.25)
    curve('#324124',1.8,-7,1,0,-3,11,0);back()
  }
  curve('#25381d',3,0,1,-1,-34,3,-54);
  circ(2,-56,8,14,'#43814f',ink,2.3,-.67);back()
  d('M-16-19L15-19 11 6Q0 10-11 5Z','#bd4526');
  d('M-11-15H-5L-3 4H-8Z','#ed8048',null)
  rect(-18,-24,36,9,3,'#ec8548',ink,2.5);
}
function face(s,t,hit,carry){
  const blink=(t+2.3*s)%26<.64;
  save(5,0,1,1,-.04+.04*sin(t))
  eyes(4,-9,1.15,blink||hit>.75,1,hit);
  if(hit>.12){
    circ(6,10,6,7+2*hit,ink,ink,1.4);circ(6,13,3,2,'#e27242',null);
    d('M-11-26L-4-31M12-28L19-25',null,ink,2.5)
  }else if(carry){
    d('M-12 13Q-3-3 15 8L15 17Q4 10-12 13Z',cream,ink,2.5);
    line(ink,1.5,4,5,4,14,-3,14,-3,6)
    d('M-10-23L-2-19M12-20L21-26',null,ink,2.5)
  }else if(s===0){
    d('M-16-2C-6 7 11 8 20-2C16 20-10 21-16-2Z',cream,ink,2.4)
    d('M-16 1Q-19-3-12-4M-6 5L-5 11M2 5L3 15M11 4L12 12',null,ink,1.8)
  }else{
    save(0,0,1,.86+.18*sin(2*t))
    d('M-14-1Q0 9 18 0C11 27-9 24-14-1Z',black,ink,2.2)
    d('M-5 13Q-2 8 3 12Q11 8 10 14Q2 22-5 13Z','#ef6742',null)
    back()
  }
  back()
}
function bread(s,t,carry=false,hit=0){
  d('M-31-12Q-35-23-23-24Q-19-34-11-30Q-3-38 4-31Q14-36 19-28Q30-30 29-19Q37-14 30-7Q38 3 31 8Q34 16 24 19Q23 32 14 29Q6 35 0 30Q-11 35-16 27Q-27 30-27 19Q-37 16-32 6Q-39-5-31-12Z',hit>.76?'#fff5cd':'#ed992c',ink,3.8)
  d('M-27-5Q-28-20-19-18Q-13-29-3-24Q9-31 16-23Q23-27 26-15Q33-10 25-5Q33 5 24 11Q29 19 18 17Q11 28 3 22Q-3 29-12 21Q-23 22-20 13Q-29 12-24 5Q-31 4-27-5Z','#ffde88',null)
  d('M-30-13Q-34-22-21-23Q-20-31-12-29Q-3-36 4-29Q-13-26-16-18Q-27-19-30-13Z','#fff2bb',null)
  for(const [x,y,z] of [[-25,-4,2],[-18,-9,1.3],[-13,-18,2.1],[-19,7,1.5],[-10,19,1.6],[0,24,1.3],[21,13,1.8],[-24,14,2.1],[12,-24,1]])circ(x,y,z,z*1.1,'#b95d20',null)
  face(s,t,hit,carry);
  if(carry)d('M-33-13Q-52 4-41 4Q-33 4-33-13Z','#bde3dc',ink,2)
}
function crown(t){
  save(0,0,1,1,.085*sin(t));
  d('M-21 3L-25-21-9-11 0-28 10-11 23-22 18 2Q-4 9-21 3Z',brass,ink,3)
  d('M-18 2Q4 6 16 1',null,'#ffe89e',2.4);circ(0,-6,5,5,red,ink,2)
  for(let i of [-1,0,1])circ(i*24,-28+7*Math.abs(i),3,3,'#ffe078',ink,1.6)
  back()
}
function bodyCycle(phase,skate=false,hit=0){
  const planted=sin(phase*2-.25);
  return -49-(skate?2.5*cos(phase):4.7*planted)-hit*8
}
function walker(s,t,hit=0,hatless=false){
  const skate=s==='b'||s==='j',king=s==='j'||s==='k',p=t*(skate?.61:.84);
  const wave=sin(p-.35),y=bodyCycle(p,skate,hit),travel=cos(p);
  const bob=sin(2*p),stretch=1+(skate?.03:.055)*bob+.075*hit;
  stride(p,skate,hit);
  // Far arm pumps to balance the legs, the near shoulder carries the luggage.
  const x=43+travel*9+hit*7,hy=y-3-wave*19-hit*17;
  curve(ink,6.5,21,y+5,45+travel*6,y+34-wave*12,x,hy)
  glove(x,hy,.98,-1,-.31+.47*travel)
  save(skate?3:0,y,1/stretch,stretch,-.085+.1*wave-.31*hit);
  if(skate){
    d('M-32-14L-17-27 33-27 33 16 18 28-32 27Z','#eba126',ink,3.5)
    d('M-31-16L-17-27 32-27 17-16Z','#fff3b6',ink,2)
    rect(-32,-17,50,45,4,'#ffde57',ink,2.9);line(cream,3,-26,-5,-26,-12,-12,-12)
    save(-7,4,.93);face(2,t,hit,false);back();
    if(king){save(-2,10,.5);moustache(0,1-.08*wave);back()}
  }else bread(s==='f'?1:0,t,false,hit)
  if(king){
    save(-5,-30-3*cos(2*p)-hit*14,1.17,1.17,-.1);crown(t);back()
    if(s==='k'){save(-21,-3,.5);circ(0,0,7,10,'#ee6d35',ink,2);back()}
  }else if(s!=='f'&&!hatless){
    const lift=max(0,cos(2*p+.52))**3;
    bowler(-7+3*sin(p-.5),-(skate?23:27)-7*lift-22*hit,.87,-.22+.14*sin(p-1)-hit*.51)
  }
  back()
  if(skate){
    const h=y+11+20*wave;
    curve(ink,6,-21,y+4,-36,y+23,-49,h);glove(-49,h,1,1,-.43*wave);
    for(let i=0;i<2;i++)line('#fffbdf',2.5,-50-i*7,-5-i*8,-77-13*i+travel*7,-7-i*8)
  }else if(s==='f'){
    save(-37+3*travel,y+16-wave*4,1,1,-.08+.08*cos(p));flowerpot(p);glove(7,-3,.9);back()
  }else{
    const bx=-36-12*cos(p+.3),by=y+14-5*wave;
    curve(ink,6.8,-20,y-2,-38+cos(p)*8,y-6,bx,by)
    suitcase(bx,by+9,.25*sin(p-1.6)+hit*.67);glove(bx,by,.9,1,.21*wave)
  }
}
function chair(t,hit){
  for(const f of [-1,1]){
    const p=t*.94+f*.23;
    save(f*58,-1,.78);
    stride(p,false,hit);
    save(0,bodyCycle(p,false,hit),1,1,f*.19);
    bread(1,p,f===-1,hit);if(f===-1)bowler(-7,-27-5*max(0,sin(p*2)),.77,-.18);back();back()
  }
  save(0,-32+3*sin(t*1.88)-7*hit,1,1,.071*sin(t)+hit*.15);
  for(const f of [-1,1]){
    save(28*f,15,f,1);d('M-4 0Q5 7 0 13Q13 16 6-3Z','#903518',ink,2.5);back()
  }
  d('M-28 4L-39-50Q-42-66-22-68Q-3-77 21-69Q40-68 37-49L29 4Z','#a42520',ink,4)
  d('M-31-49Q-31-63-8-63T31-49L26-15-29-15Z','#dd4b37','#712516',1.5)
  for(let j=0;j<2;j++)for(let i=-1;i<=1;i++){
    save(i*16+(j?6:0),-49+j*14);line('#b63821',1.6,-7,-7,6,7);line('#b63821',1.6,-6,6,7,-6);circ(0,0,2.7,3,'#992411',null);back()
  }
  rect(-38,-10,78,27,8,'#932e21',ink,3);rect(-34,-19,69,22,10,'#ec5133',ink,2.6);
  curve('#ff8c56',2.1,-19,-13,2,-16,19,-13)
  for(const f of [-1,1]){
    rect(f*35-10,-24,20,39,9,'#b7301e',ink,2.7)
    circ(f*35,-20,12,11,'#dd4b2b',ink,2.6)
    circ(f*35,-20,5,5,'#b53726','#702014',1.6)
    line(ink,6,54*f,-3,34*f,7);glove(f*34,7,.87,f)
  }
  back()
}
function piano(t,hit){
  for(let i of [-50,48]){
    line(ink,8,i,-31,i,-7);circ(i,0,10,10,'#6b3223',ink,3);circ(i,0,4,4,brass,null);
    circ(i+6*cos(t),6*sin(t),1.6,1.6,cream,null)
  }
  save(0,-12,1,1,.038*sin(t*1.6)+.11*hit)
  save(-7+6*sin(t),-89+5*sin(2*t),1.03,1.03,.12*sin(t));bread(1,t,false,hit);bowler(-8,-27,.88,-.25);back()
  d('M-67-58Q-54-67-34-60L59-60 70-52 60-7Q0 3-66-7Z','#362021',ink,4);
  rect(-69,-56,135,39,7,'#542c22',ink,3);
  line(brass,2,-61,-50,60,-50);
  rect(-71,-33,145,20,4,cream,ink,3)
  for(let i=0;i<14;i++){
    const x=-62+9.5*i;if(i===Math.round(6+5*sin(t)))rect(x,-32,10,17,1,'#c49b78',null);
    line(ink,1.7,x,-32,x,-14);if(i%3!==2)rect(x-3,-33,6,12,0,black,null)
  }
  for(const z of [-1,1]){
    const v=-38+12*sin(t*2+z),x=37*z+8*sin(t+z);
    curve(ink,6,18*z,-72,59*z,-68,x,v);glove(x,v,1.13,z,.44*cos(t+z))
  }
  star(-2,-44,7,'#ffda70',null)
  for(let i=0;i<2;i++){
    const n=(t*.21+i*.5)%1;save((i?-1:1)*(56+22*n),-65-n*71,.92,.92,.23*sin(t));g.globalAlpha*=sin(n*PI)
    circ(0,0,7,4.7,black,null,0,-.34);line(ink,3.8,6,0,6,-23,15,-16);back()
  }
  back()
}
function showFood(k,t,hit=0,hatless=false,shield=true){
  if('seuwimotyvxqABC'.includes(k))return extraEnemy(k,t,hit,shield);
  if('gnhrzld'.includes(k)){spot(0,13,57);headliner(k,t,hit);return}
  spot(0,13,k==='a'||k==='p'?81:45);
  if(k==='p')piano(t,hit);else if(k==='a')chair(t,hit);else walker(k,t,hit,hatless)
}

// Seven visiting headliners share the walking cycle and bring their own props.
function headliner(k,t,hit){
  const flight=k==='l',p=t*.84,y=bodyCycle(p,false,hit);
  save(0,flight?-13+6*sin(2*t):0,1.08,1.08)
  if(k==='d'){
    save(-1,y,1,1,-.12*sin(p));
    d('M-29 3Q-34 25-66 44L-33 41-25 50Q10 41 12 13Z','#962333',ink,3);back()
  }
  if(flight){
    save(0,-29,1,1,.08*sin(t))
    d('M-62-3L-78-42-57-40-45-14Q31-31 60-10L60 5Q15 20-62-3Z',red,ink,3.8)
    circ(64,-3,6,36,'#eee4c980',ink,2.4,.15*sin(t*4));circ(65,-3,9,9,brass);
    d('M-38 4L-10 27H30L16 0Z',red,ink,3.2);star(-53,-8,8);back()
  }else stride(p,false,hit);
  save(0,y-(flight?15:0),1,1,.103*sin(p)-.2*hit);
  for(let f of [-1,1]){
    save(0,0,f,1);
    const hand=5+16*sin(p)*f;
    curve(ink,7,18,4,50,24,51,hand);
    if(k==='d'&&f===1){line(ink,6,53,hand,81,hand-52);line(cream,3,53,hand,81,hand-52)}
    if(k==='h'&&f===-1){
      save(52,hand+6,.69,.69,.28*sin(p));
      circ(0,-21,8,8,brass,ink,3);line(ink,9,0,-12,0,35);line(brass,4,0,-12,0,35);
      line(ink,10,-16,-7,16,-7);curve(ink,9,-26,15,0,57,26,15);
      curve(brass,4,-26,15,0,57,26,15);back()
    }
    if(k==='g'&&f===1){
      save(50,hand,1,1,.38);rect(-4,-43,9,48,3,'#765136',ink,2);
      rect(-13,-64,27,34,6,'#a5bac1',ink,3);for(let n=-1;n<=1;n++)line(ink,2.7,n*6,-57,n*6,-37);back()
    }
    if(k==='z'&&f===1){
      line(ink,6,50,hand,67,hand-42);circ(67,hand-42,18,18,'#ff838a',ink,3);
      circ(67,hand-42,11,11,null,cream,4);circ(67,hand-42,4,4,cream,null)
    }
    if(k==='n'&&f===-1){save(53,hand-15,1,1,-.27);rect(-16,-9,32,28,2,brass);line(red,3,-10,-2,9,-2);line(ink,2,-10,5,0,5);back()}
    glove(51,hand,1.07,-1,.3);back()
  }
  save(0,0,1.21);bread(k==='z'?1:0,t,false,hit);back()
  save(-3,-34-4*hit,1,1,-.08);
  if(k==='g'){
    d('M-22 4L-27-15C-48-16-43-48-19-40Q-3-63 13-41C43-49 48-15 25-14L22 4Z',cream,ink,3.6)
    d('M-25-8H24V1H-25Z',red,ink,2);line(ink,2,-12,-13,-16,-26);line(ink,2,11,-13,15,-26)
  }else if(k==='h'||k==='n'){
    d('M-31-5Q-55-39 6-37Q55-37 30-7Z',k==='h'?cream:'#304669',ink,3.4)
    rect(-32,-13,63,15,6,'#282031',ink,2.4);
    d('M-4-3Q21 19 43 2L30-7Z',black,ink,2);star(4,-17,12,brass)
  }else if(k==='r'){
    d('M-31-4Q-32-53-13-41Q-5-35 7-41Q29-48 30-1Z','#bb6624',ink,3)
    rect(-32,-14,62,12,4,red);star(2,-14,12);
    d('M-49-14Q0 5 51-14C58 12-55 14-49-14Z','#ec9b36',ink,3)
  }else if(k==='z'){
    d('M-33 3Q-45-14-26-21Q-32-32-10-37Q2-38-3-51Q31-43 27-21Q44-14 32 3Z','#ffdeeb',ink,3)
    curve('#e7718c',5,-20,-20,19,-18,21,-30);curve('#e7718c',5,-18,-8,2,-4,30,-15);
    circ(2,-45,10,10,red);line(ink,3,2,-54,9,-66)
  }else if(k==='l'){
    d('M-37 24Q-43-31 0-28Q40-24 38 18L31 24Q24 1 4 2Q-19 0-28 26Z','#833a20',ink,3);
    for(let n of [-1,1]){circ(18*n,0,15,12,'#8fe0dc',ink,4);line(cream,3,18*n-7,1,18*n,-6)}
  }else{
    d('M-29 1L-36-51H30L26 1Z','#272134',ink,3);rect(-30,-18,58,14,2,'#b52f24',ink,2);
    rect(-43,-5,83,10,5,'#272134',ink,3);star(6,-15,11);line('#785672',4,-24,-44,-21,-25)
  }
  back();
  if(k==='r'||k==='d'||k==='n'){
    save(6,14,.62);moustache(0,1,.13*sin(t));back()
  }
  if(k==='d'||k==='z'||k==='r'){
    d('M0 35L-22 27-19 47 0 39 22 46 21 27Z',k==='z'?'#ff8aaa':red,ink,2.6);
    circ(0,37,6,6,brass,ink,2)
  }
  back();back()
}

