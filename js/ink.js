// The cel layers are drawn in local coordinates. Independent limbs, props, eyes,
// sleeves, moustaches and barrels can move without deforming a painted bitmap.
let g;
const ink='#291911', black='#221811', cream='#fff1cf',peach='#ffb078',red='#c64329',brass='#f8b539',teal='#087269';
const cache=new Map();
function d(code,fill,stroke=ink,w=3){
  let p=cache.get(code);
  if(!p){p=new Path2D(code);if(cache.size<400)cache.set(code,p)}
  if(fill){g.fillStyle=fill;g.fill(p)}
  if(stroke&&w){g.strokeStyle=stroke;g.lineWidth=w;g.stroke(p)}
}
function circ(x,y,rx,ry,c,st=ink,w=3,a=0){
  g.beginPath();g.ellipse(x,y,rx,ry,a,0,TAU);
  if(c){g.fillStyle=c;g.fill()}if(st&&w){g.strokeStyle=st;g.lineWidth=w;g.stroke()}
}
function rect(x,y,w,h,r,c,st=ink,b=3){
  g.beginPath();g.roundRect(x,y,w,h,r);
  if(c){g.fillStyle=c;g.fill()}if(st&&b){g.lineWidth=b;g.strokeStyle=st;g.stroke()}
}
function line(col,w,...pts){
  g.beginPath();g.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1]);
  g.strokeStyle=col;g.lineWidth=w;g.stroke()
}
function save(x=0,y=0,sx=1,sy=sx,rot=0){g.save();g.translate(x,y);if(rot)g.rotate(rot);g.scale(sx,sy)}
function back(){g.restore()}
function curve(c,w,x1,y1,x2,y2,x3,y3){
  g.beginPath();g.moveTo(x1,y1);g.quadraticCurveTo(x2,y2,x3,y3);g.lineWidth=w;g.strokeStyle=c;g.stroke()
}
function star(x,y,r,c=brass,st=ink){
  save(x,y,r/10);d('M0-10 3-3.5 10-3 5.2 2 6.2 9 0 5.8-6.2 9-5.2 2-10-3-3-3.5Z',c,st,1.3);back()
}
function chroma(x,y,a,b,...colors){
  const z=g.createLinearGradient(x,y,a,b)
  colors.forEach((v,i)=>z.addColorStop(i/(colors.length-1),v));return z
}
function spot(x,y,w){
  circ(x+5,y+1,w*1.14,w*.26,'#52211936',null,0,-.045);
  circ(x,y,w*.84,w*.174,'#40211969',null,0,-.04)
}
function bowler(x,y,s,r=0,col=black){
  save(x,y,s,s,r)
  d('M-22 0C-22-21-19-29-2-29C15-30 20-21 21 0Z',col)
  d('M-20-10C-18-36 14-30 15-14C13-19-12-22-12-8Z','#50332b',null)
  d('M-16-16Q-15-23-8-23M-4-24L-1-24',null,'#ae8264',2.2)
  d('M-21-11Q0-6 21-11L22-2Q1 2-22-2Z','#ad3c25',black,1.3)
  line('#ffa553',1.8,-18,-8,-7,-7);
  d('M-30-6Q-25 3 28-5Q35-7 32-1Q24 8-7 7Q-34 7-34-4Q-33-8-30-6Z',black)
  curve('#704d3e',1.65,-28,-2,-26,4,-7,4);back()
}
function pupil(x,y,s,blink=false){
  if(blink){curve(black,3,x-s,y,x,y+4,x+s,y);return}
  save(x,y,s/5);d('M5 0L-.3-2 4.1-5C1-13-5-8-5-.2C-5 10 5 11 5 0Z','#171310',null);back()
}
function eyes(x,y,s,blink=false,look=1,fear=0){
  save(x,y,s)
  for(const a of [-1,1]){
    save(6.6*a,-.8*a,1,1,-.11);
    if(blink){line(ink,2.7,-5,-4,4,0,-5,3)}
    else{
      circ(0,0,6.94,11.7+fear*2,'#fff4d8',ink,1.55)
      pupil(2.3*look,-.3,4-fear*1.28)
    }
    back()
  }
  back()
}
function glove(x,y,s=1,flip=1,r=0){
  save(x,y,s*flip,s,r)
  d('M-6 9Q-14 3-10-4Q-9-10-5-9Q-2-14 2-10Q8-13 9-6Q15-4 12 3Q10 10 1 11Z',cream,ink,2.3)
  d('M-7 4Q-3 9 10 3Q5 15-7 6Z','#d4a879',null)
  d('M-7 0Q-1-6 4-2Q7 0 4 3L1 4M-4-9L-4-6M3-9L3-6',null,ink,1.5);back()
}
function moustache(kind,sz,kick=0){
  for(const dir of [-1,1]){
    save(0,0,dir*sz,sz,-dir*kick*.25);
    if(kind===0){
      d('M-2-1C8-27 28 1 43-7C61-18 34-28 41-13C27-10 29-34 47-32C66-29 66 2 44 10C25 17 10 3-2 7Z','#201714',ink,1.4)
      d('M6-9Q12-16 30-7M41 6Q54 3 56-8',null,'#654633',2.1)
      d('M39-27Q49-32 54-23M13-6L23-4',null,'#946549',1.5)
    }else if(kind===1){
      d('M-2-3C13-13 30-9 37 8L44 25 33 19 34 27 23 19V28L14 22 9 28 0 24-4 27Z','#ac4017',ink,2.5)
      d('M0 0C14-13 31-4 36 11C24-4 12 12 0 17Z','#e47a28',null)
      d('M7-2Q15 1 16 15M21-1Q26 2 29 13M4 13L7 22',null,'#713315',1.7)
    }else d('M-1-1Q13-7 39 5Q15 2 0 4Z',black,ink,1.7)
    back()
  }
}
function shine(x,y,r,spin=0){
  save(x,y,r/12,r/12,spin);d('M0-15Q2-2 11 0Q2 2 0 15Q-2 2-11 0Q-2-2 0-15Z','#fffce4',null);back()
}
function snoozeHand(f,dy){
  save(123*f,-8,1.06*f,1,.05*f);
  d('M-25-10C-29-42-9-65 9-56C39-63 56-20 41-6Q38 3-9 1',peach,ink,3.8)
  for(let i=2;i>=0;i--){
    save(i*16,-1+dy*(i===0?1:.4),1-i*.09,1-i*.08);
    d('M-17-31C-22-10-19 6-7 7C10 10 12-9 7-26','#ffb778',ink,3.4)
    d('M-14-10Q-11 11 4-5Q-4 17-14-1Z','#d77c54',null)
    curve('#ffe5a7',3,-11,-26,-13,-23,-13,-17);back()
  }
  back()
}
function house(time,lost,startle=0){
  const sn=sin(time*2.35),eyesOpen=lost||startle>.57;
  const jolt=lost?1:startle;
  spot(2,0,143);
  snoozeHand(-1,-max(0,sin(time*3.1))*4-7*jolt);
  snoozeHand(1,-max(0,sin(time*3.1+1.5))*4-8*jolt);
  save(-7,-12+sn*3-jolt*11,1,1,-.065+sn*.018+jolt*.06);
  for(let f of [-1,1]){
    save(97*f,-69,f,1);circ(0,0,20,28,'#ee9160',ink,4)
    d('M0 8Q18-13 0-11',null,ink,3);back()
  }
  d('M-94-48Q-119-142-68-190Q-12-241 54-193Q107-159 91-50Q75 12 0 11Q-79 13-94-48Z',chroma(-91,-120,75,-19,'#ffcb8b','#ffaf73','#d26749'),ink,4)
  d('M-96-67Q-125-114-103-185Q-96-199-102-223Q-92-209-55-214Q35-246 73-205Q125-183 92-71L79-85Q85-163 53-148Q4-126-46-151Q-89-177-82-87Z',black,ink,4)
  d('M-96-154C-101-208-67-188-14-210Q-56-193-73-192M-84-182Q40-236 74-188M12-208Q57-212 75-192',null,'#624334',4)
  d('M-43-151Q1-166 26-154C54-143 22-121 28-139C51-119 60-173-13-165Z',black,null)
  for(let z of [-1,1]){
    save(0,0,z,1)
    circ(63,-53,21,11,'#eb7956aa',null)
    save(0,-jolt*17);d('M16-110Q37-139 64-124Q41-126 18-104Z',ink,ink,1.3);back()
    if(!eyesOpen){
      d('M13-84C27-56 58-62 68-93C48-66 31-67 13-84Z',black,ink,2.8);
      curve('#963c26',2,27,-92,42,-84,53,-94)
    }else{circ(42,-83,18,24,cream);pupil(39,-78,8)}
    back()
  }
  save(1,-30,2.39,1.65+.08*sn);moustache(0,1,.25*sn+jolt);back()
  const pulse=1+.07*sn;
  save(0,-66+sn*3,pulse,pulse);
  circ(0,0,31,26,chroma(-20,-18,12,24,'#ffb17a','#f47951','#d15939'),ink,4);
  circ(-12,-9,8,4.7,'#ffdc9b',null,0,-.3);back()
  back()
  d('M-64 0Q-44-44 0-48Q39-46 60 0Z',black,black,4);
  for(let z of [-41,41]){
    circ(z,-18,12,12,'#ffc450','#7a4922',2);
    circ(z,-18,10,10,'#fff6b8',null);line(ink,2.4,z,-29,z,-7);line(ink,2.4,z-11,-18,z+11,-18)
  }
  d('M-20 1V-27C-20-55 20-55 20-27V1Z','#ffd77b',ink,4);
  save(-20,0,1-jolt*.9,1);
  d('M0 1V-27C0-55 40-55 40-27V1Z',chroma(0,-34,36,0,'#e4452c','#ab2919'),ink,3);
  for(let z of [11,21,31])line('#872719',1.7,z,-34,z,0);
  circ(32,-15,4,4,brass,ink,2);back();
  rect(-26,1,52,9,3,'#e5a060',ink,2);line('#ffe6a1',3,-23,3,23,3)
}
