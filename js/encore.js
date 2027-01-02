// Three workshop inventions. Every grip stays attached to the moving tool.
function barberWheel(t,r){
  save(0,0,1,1,t);
  for(let i=0;i<8;i++){g.rotate(PI/4);d('M-8-15Q3-27 13-21L6-12Z','#f5ede1',ink,2)}
  circ(0,0,17,17,'#90bcc4',ink,2.4);circ(0,0,11,11,r?brass:cream,ink,2.1);
  d('M-1 0C0-7 9-4 7 2S-7 10-7-2C-7-8 2-11 9-7',null,ink,2.6);back()
}
function combGate(rank){
  for(let i=-3;i<=3;i++){
    save(i*11,0,1,1,.028*i);
    d('M-4 5L-4-16 0-22 4-16 4 5Z',rank===2?brass:cream,ink,2.1);back()
  }
  rect(-42,-2,84,12,4,red,ink,2.6);
  for(let i=-3;i<=3;i++)line('#ffeb99',3,i*11-3,6,i*11+2,1);
  for(let a of [-1,1]){rect(a*41-6,-12,12,30,3,'#905128',ink,2.6);circ(41*a,3,3,3,brass,ink,1.4)}
}
function glob(x,y,r){
  save(x,y,r);d('M0-1.6C-.2-.75-1-.44-1 .16Q-1 1 0 1Q1 1 1 .18C1-.5 .3-.75 0-1.6Z','#ffad25','#5a2c19',.17);
  circ(-.44,-.16,.22,.38,'#fff5b1',null,0,.4);back()
}
function workshop(k,t,kick,r,dir,ready,aim){
  const wall=k===9,resin=k===10,b=sin(t*5+k),rc=recoilAt(kick),phase=aim?.age??10;
  const metal=wall?'#ce4930':resin?'#338658':'#4575aa',hair=wall?'#53241b':resin?'#b24a1f':'#31334a';
  baseTin(wall?3:resin?4:2,r);
  save(0,0,dir,1);
  save(-8-rc*8,-62+3*b+4*ready,1,1,-.05+.054*b-.13*rc);
  d('M-28 25Q-45 33-37 63Q0 77 30 65Q35 36 21 24Z',metal,ink,3.8);
  d('M-20 27L-8 61 12 30Z',cream);line(ink,3,-7,44,-6,57);
  circ(-33,0,9,13,peach,ink,3);
  rect(-32,-32,65,58,wall?14:27,peach,ink,3.5);
  circ(23,7,9,6,'#ed7951',null);
  if(wall){
    d('M-38-16Q-39-45-8-47Q24-48 29-24L38-19 38-14Z','#ffb627',ink,3.5);
    rect(-37,-24,83,9,4,brass,ink,2.6);rect(-9,-49,14,24,4,'#ffcb5b',ink,2.7);
    line('#fff0b8',3,-26,-30,-21,-37);
  }else if(resin){
    d('M-31-8Q-45-16-40-29Q-49-33-46-45Q-37-37-25-47C-6-61-4-39 16-44Q42-49 32-27Q29-17 11-22L-18-20Z',hair);
    d('M-31-32Q-16-52-4-37Q11-26 24-35',null,'#f68c2c',4);
    rect(-38,-22,69,7,2,teal);for(let f of [-1,1]){circ(14*f,-24,13,11,brass,ink,2.3);circ(14*f,-24,9,7,'#88ddd7',ink,2);line(cream,3,14*f-4,-23,14*f,-28)}
  }else{
    d('M-33-6L-48-34Q-37-32-34-37L-44-44C-28-42-10-60 11-51Q45-45 29-23Q20-13 12-24C6-41 31-37 18-30Q-3-26-16-24Z',hair,ink,3.7);
    curve('#979aba',3,-28,-35,-5,-54,16,-42)
  }
  eyes(6,-6,wall?1.06:.93,(t+k)%3.3<.099||rc>.52,.9);
  for(let f of [-1,1])line(ink,3,5+f*16,-19-rc*4,5+f*4,-16);
  circ(8,21,11,7,rc>.36?ink:cream,ink,2.4);
  save(5,11+.9*sin(t*7),1,1,.1*rc);
  if(wall){rect(-35,-5,72,16+2*r,3,hair,ink,3);line('#b76d42',2.4,-30,-1,-11,-1)}
  else if(resin){
    d('M-30-8Q-7-6 2-2Q23-6 29-6L27 16 17 12Q11 38-2 38Q-20 33-22 16L-30 20Z',hair);
    d('M-19 5Q-3 15 14 4Q1 28-19 5',cream,ink,2.4);glob(-24,22+b*2,5)
  }else for(const f of [-1,1]){
    save(0,3,f,1);d('M0-4C18-16 38 16 42-7Q42-21 27-16Q34-25 46-16C65 8 34 24 11 8Q1 5 0-4Z',hair,ink,3);back()
  }
  back();circ(8,3,10,7,'#fa9363',ink,2.4);back();
  const x=34-11*rc+4*ready,y=-16+2*b-4*ready;
  for(const f of [-1,1]){
    const ax=f<0?-29:10,hx=x+(f<0?-42:10);
    for(const [color,w] of [[ink,17],[metal,11]])curve(color,w,ax,-33,ax+f*36,9+4*rc,hx,y);
  }
  save(x,y,1,1,-.04-.08*ready+.09*rc);
  if(wall){
    rect(-54,-8,95,21,6,'#8e3b1b',ink,3.2);rect(-20,-14,44,32,8,brass);
    const lift=phase<.33?max(0,sin(phase*9))*28:0;
    line(ink,8,32,-4,32,-16-lift);save(34,-18-lift,.74);combGate(r);back();star(1,2,10,red)
  }else if(resin){
    rect(-54,-13,75,29,9,'#436158',ink,3.4);rect(-32,-12,36,26,4,'#ed9220');
    for(let i=0;i<3;i++)circ(-14+sin(t*3+i*2)*10,6-((t*10+i*7)%13),3,3,'#ffe392',null);
    d('M17-6L47-13 47 7 17 5Z',brass,ink,3.1);rect(42,-15,11,25,4,teal);glob(49,12+2*b,4)
  }else{
    rect(-56,-10,94,23,6,metal);rect(-39,-6,33,13,2,brass);
    save(28,-5);barberWheel(-t*(r+1)*1.8-rc*5,r);back();if(r===2)shine(39,-20,7,t)
  }
  glove(-42,2,1.16,1,.23);glove(8,9,1,-1,.21);back();back()
}
function supportArt(k,r,progress,dx,dy,points=null){
  const dir=dx<0?-1:1;
  if(k===11){
    const chain=[{x:60*dir,y:-20},...(points?.length?points:[{x:dx,y:dy+pivotY}])];
    const pos=progress*(chain.length-1),index=min(chain.length-2,Math.floor(pos)),p=pos-index;
    const a=chain[index],b=chain[index+1],x=a.x+(b.x-a.x)*p,y=a.y+(b.y-a.y)*p-sin(PI*p)*21;
    line('#fff9a7',4,a.x,a.y,x,y);
    save(x,y,.88);barberWheel(progress*28,r);back();if(index&&p<.42)shine(a.x,a.y,21,progress*6);
    return
  }
  const p=min(1,progress*1.85),x=(k===9?69:82)*dir*(1-p)+dx*p,y=(-32+8*(k-9))*(1-p)+(dy+pivotY)*p-50*sin(PI*p);
  save(x,y);
  if(p<1){
    if(k===9){save(0,0,.68,.68,PI*p*2);combGate(r);back()}else glob(0,0,14)
  }else if(k===9){
    if(scene==='range')combGate(r);
    for(const f of [-1,1])shine(f*37,-16,11,progress*7)
  }else{
    for(let i=-3;i<=3;i++)circ(i*14,cos(i*4)*6,21,10,'#ffa82195','#ffdd67',1.8);
    for(let i=-2;i<=2;i++)glob(i*23,-28*sin(PI*(progress-.52)*2)*(1+cos(i)),5)
  }
  back()
}
function layFields(v,m,t){
  for(const a of m.fields){
    const at=z=>v.point(a.road.at(z)),p=at(a.d),b=at(a.d+9),angle=Math.atan2(b.y-p.y,b.x-p.x);
    save();g.globalAlpha*=min(1,a.time*4);
    if(a.kind===9){
      save(p.x,p.y,v.u*1.14,v.u*1.14,angle+PI/2);combGate(a.rank);back()
    }else{
      for(let j=-4;j<=4;j++){
        const s=at(a.d+a.r*j/4);
        save(s.x,s.y,v.u);
        circ(0,1,36,24,'#ad501fc2','#6e2d1455',1.5,angle);
        circ(0,-2,31,20,'#ff9b0ee3',null,1,angle);
        circ(cos(j*5)*17,sin(j*2)*13,7+2*sin(4*t+j),4,'#fff186',null,1,angle);back()
      }
    }
    back()
  }
}
function mobMark(m,t){
  if(m.sticky)circ(0,5,39,11,'#ea920988','#f6d157',2);
  if(m.stuck){for(let i=-1;i<=1;i++)star(i*24,-93+sin(7*t+i)*5,8,brass)}
  if(m.healed>0){
    save(-30,-97-13*(.65-m.healed));rect(-6,-19,12,38,2,'#0c7046',cream,3);rect(-19,-6,38,12,2,'#0c7046',cream,3);back()
  }
  if(m.boost>0)for(let f of [-1,0])d(f?'M-64-69L-51-58-64-47H-54L-41-58-54-69Z':'M-75-69L-62-58-75-47H-65L-52-58-65-69Z','#fadb42',ink,2)
}
function stageProp(w,t){
  if(w===10||w===15){
    rect(-48,-24,96,60,8,w===10?black:'#a03d25');
    if(w===10){
      for(let n=0;n<3;n++)line(cream,3,-34,-9+14*n,34,-9+14*n);
      save(-45,-25,1,1,-.38+.23*sin(t*7));rect(0,-17,92,17,3,black);
      for(let j=0;j<4;j++)line(cream,8,7+21*j,-4,17+21*j,-13);back()
    }else{
      line(ink,4,-32,-22,5,-58);circ(6,-59,6,6,brass);
      circ(-17,5,21,21,brass);for(let n=0;n<3;n++)line(ink,3,-31,n*9-4,-3,n*9-4);
      rect(10,-10,28,12,2,cream);for(let n=0;n<2;n++)circ(17+15*n,18,6,6,teal)
    }
  }else if(w===11||w===18){
    if(w===11)for(let f=0;f<6;f++){g.rotate(PI/3);line('#b0ffff',7,0,0,0,-49);line(cream,5,-12,-36,0,-26,12,-36)}
    else{circ(0,0,44,44,brass);circ(0,0,37,37,cream);for(let j=0;j<12;j++){g.rotate(PI/6);line(ink,3,0,-27,0,-32)}line(ink,5,-16,0,0,0,sin(t*4)*25,-cos(t*4)*25)}
  }else if(w===12||w===16){
    d('M-54-4H54L34 24H-33Z',w===12?teal:red,ink,4);rect(-32,-26,67,22,4,cream,ink,3);
    for(let i=0;i<3;i++)circ(-19+i*19,-15,5,5,brass);rect(-17,-46,16,19,3,red);
    for(let j=1;j<4;j++)circ(-13-13*j,-38-12*j+3*sin(t*5+j),5*j,5*j,'#fff2dc75',cream,2)
  }else if(w===13||w===17){
    circ(0,0,39,39,w===13?red:'#edb646',ink,4);
    if(w===13){d('M-36 14Q0-6-5-38Q14-10 38 7Q5 6-7 38Q-17 18-36 14Z',cream)}else{
      circ(-12,-7,11,11,'#cc681c',null);circ(15,13,8,8,'#cc681c',null);
      d('M-39-5C-113-4-10 45 42 13Q75-8 39-5Q66 9 2 15Q-71 15-39-5Z',cream)
    }
  }else if(w===14){
    d('M-33 41Q-48-61 7-43Q40-35 33 0Q31 22 48 32L19 28 9 42-7 28Z',cream);eyes(0,-9,1.31,false,-1);circ(6,13,5,8,ink)
  }else{
    d('M-39 21Q-31-23 0-23Q31-23 39 21Z',red);circ(0,-26,9,10,brass);rect(-47,17,94,12,5,brass);star(0,1,15);shine(22,-11,11,t)
  }
}
function extraEnemy(k,t,hit,shield=true){
  const boss=food[k].boss,beat=t*.88,arm=sin(beat),y=bodyCycle(beat,false,hit);
  const c={m:'#522f24',o:'#73d5ff',t:'#318695',y:'#b62b36',v:'#883560',x:'#1c5357',q:'#e26986',A:'#ff8e27',B:'#a86631',C:'#ce2856'}[k];
  spot(0,11,boss?61:47);save(0,0,boss?1.13:1);
  stride(beat,false,hit);save(-2,y,1,1,.086*arm-.19*hit);
  if(boss){
    d('M-34-18Q-56 14-50 47L-13 30 9 42 45 37 30-10Z',c,ink,3.8);
    if(k==='v')d('M-28 15L-56-29-21-19 18-23 47-31 31 16Z','#6e2b61');
  }
  for(const f of [-1,1]){
    const x=f*(boss?53:43),z=5+arm*15*f;
    curve(ink,6,f*17,2,x,34,x,z);glove(x,z,.83,-f,-.5*f)
  }
  if(k==='s'){
    const path='M-14 16C-85 21-16-74 0-23Q11 20 38 8C61-7 14-58 1-27C-12-2-36 5-24 15Q-11 30 18 18';
    d(path,null,ink,21);d(path,null,'#b95621',15);d(path,null,'#ee9132',6);
    circ(2,-2,22,22,'#f59643',ink,2.4);face(0,t,hit,false);
    for(const [a,b] of [[-34,1],[-29,-21],[26,-20],[28,9],[-8,-31]])line(cream,3,a,b,a+2,b+3);
    d('M-26-30L-48-29 -40-21 -61-16 -42-11 -48-7 -26-10Z',brass,ink,2.5)
  }else if(k==='e'){
    d('M-28 27Q-49 14-29 3Q-42-9-19-21Q-27-35 4-40Q12-47 8-53Q36-44 21-27Q42-19 28-5Q44 1 32 19Q20 37-28 27Z','#fff2c9',ink,3.6);
    curve('#efae8b',5,-24,17,-13,28,19,19);face(1,t,hit,false);
    rect(-20,-43,39,21,5,cream,ink,2.6);line(teal,5,-7,-33,6,-33);line(teal,5,0,-40,0,-27);
    d('M-2 34C-33 12-6 10-2 20Q9 9 14 17Q18 24-2 34',red,ink,2)
  }else if(k==='u'||k==='w'||k==='i'){
    const ice=k==='i',waffle=k==='w';
    rect(-33,-29,66,59,ice?11:7,ice?'#69cddf':'#ae4f1b',ink,3.8);
    rect(-27,-24,56,48,7,ice?'#a1f2ef':waffle?'#ed9a2c':'#ffdf97',null);
    if(waffle){
      for(let i=-2;i<=2;i++){line('#b35c28',3,-28,i*11,26,i*11);line('#b35c28',3,i*11,-23,i*11,24)}
      d('M-34-5Q-46-46 1-45Q19-46 33-27L0-17-24-17-23-4Z','#abb6ba',ink,3);
      rect(-29,-28,67,8,3,'#cfdbcb');circ(-19,-24,3,3,brass);
      d('M-9-44Q-15-64-36-54Q-20-51-17-40Z',red,ink,2.4)
    }
    if(ice){d('M-24-13L-16-21H1L-23 4ZM10 19L25 1 25 13 20 20Z',cream,null);shine(-25,-22,8,t)}
    face(waffle?0:1,t,hit,waffle);
    if(waffle&&shield){
      save(29,13,1,1,.2*arm);
      d('M-16-15L0-20 17-15Q22 12 0 23Q-23 13-16-15Z','#287f86',ink,2.7);star(0,0,11);back()
    }
    if(k==='u'){
      rect(-16,-49,39,24,4,red);rect(-19,-33,48,7,3,brass);star(2,-41,7);
      rect(-8,23,48,20,6,red);circ(16,23,24,6,cream);
      for(const f of [-1,1]){line(brass,3,42*f,4+arm*15*f,16+f*10,8+14*arm*f);circ(16+f*10,8+14*arm*f,4,4,black)}
    }
  }else{
    if(k==='A'){for(const f of [-1,1]){save(0,0,f,1);d('M3-18Q33-33 49 14Q27 6 0 18Z','#e69539');line('#894924',3,29,-13,35,3);back()}}
    bread(k==='m'||k==='B'?0:1,t,false,hit);
    d('M-16 25L0 30 17 24 16 42 1 36-17 41Z',c,ink,2.5);circ(0,32,5,5,brass);
    if(k==='m'){bowler(-6,-27,1.08,-.09,c);rect(-24,-14,46,15,4,black);line(cream,2,-14,-11,-19,-5);line(cream,2,10,-10,6,-5)}
    if(k==='o'||k==='C'){save(-2,-30);crown(t);back();for(const f of [-1,1]){circ(f*33,8,6,9,c);shine(34*f,-24,9,t)}}
    if(k==='t'){d('M-34-22Q-42-58-9-50Q22-63 35-26Z',cream);rect(-29,-31,63,12,3,black);star(0,-39,8,brass)}
    if(k==='y'||k==='B'||k==='v'){
      save(-5,-33,1,1,-.12);rect(-24,-30,49,32,6,k==='y'?red:black);rect(-25,-14,51,13,3,c);rect(-37,-6,76,10,4,black);
      if(k==='B'){circ(0,-14,13,13,brass);line(ink,2,0,-22,0,-14,6,-12)}back();
      if(k==='v')d('M-4 5L0 18 5 7M14 5L18 17 21 4',cream,ink,1.2)
    }
    if(k==='x'){curve(ink,8,-35,-6,-5,-85,35,-7);for(let j of [-1,1])rect(33*j-9,-17,18,29,7,teal);rect(-13,-12,44,12,4,'#692b52');line(cream,2,14,-9,10,-5)}
    if(k==='q'){bowler(-4,-25,1.25,-.21,c);circ(-25,-42,10,11,cream);star(-24,-42,10,red)}
    if(k==='A'){circ(0,-3,44,42,'#abfffd20','#caeeff',4);curve(cream,5,-31,-19,-21,-35,-12,-34);rect(-33,23,63,10,5,'#b4d7da')}
    save(53,5+arm*15,.43);
    if(k==='y'){line(ink,7,0,-91,0,56);circ(0,-84,14,14,brass)}
    else if(k==='C'){line(ink,7,0,10,0,-35);rect(-17,-76,34,48,15,'#afc9c7');for(let j=0;j<4;j++)line(ink,4,-10,-66+j*9,10,-66+j*9)}
    else if(k==='v'){line(ink,8,0,50,0,-71);star(0,-66,21,'#bc99f8')}
    else if(k==='x'){circ(0,0,41,41,black);circ(0,0,15,15,brass);shine(-22,-17,11,t)}
    else stageProp(({m:10,o:11,t:12,q:16,A:17,B:18})[k],t);
    back()
  }
  back();back()
}
