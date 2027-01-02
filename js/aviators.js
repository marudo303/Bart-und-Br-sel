// The flight crew share a gimballed launcher, but each pilot has her own
// breathing, gaze, blink, ears, scarf and firing lever.
function aceBadge(t,col){
  save(0,35);
  for(const f of [-1,1]){
    save(0,0,f,1);
    d('M8-7 Q26-6 44-15 Q43-8 36-5 L39-4 Q35 1 28 1 L30 4 Q22 10 8 7Z',brass,ink,2.4);
    line('#fff0a7',2,14,-3,34,-8);line('#b26e25',2,15,2,30,-2);back()
  }
  circ(0,0,15,15,brass,ink,2);circ(0,0,12,12,col,ink,1.4);
  star(0,0,10.5,cream,ink);shine(-9,-7,max(0,4*sin(4*t)),t);back()
}
function flyCap(apricot,t){
  const leather=apricot?'#6c3725':'#713913',light=apricot?'#9e5632':'#a45d31';
  // Bridle leather and a stitched centre strip.
  d('M-34 7Q-40-21-26-33C-13-46 17-44 27-29Q35-22 32-1L23-4C8-15-10-10-18 2L-21 12Z',leather,ink,3.8);
  d('M-28-14Q-23-40 1-37Q-15-33-14-13Z',light,null);
  d('M-5-41Q-1-44 9-41L17-12 5-12Z',light,ink,1.7);
  for(let n=0;n<4;n++)line('#ffd698',1.25,1+n,-39+n*4,1.5+n,-37+n*4);
  d('M-35-16L-13-23 23-25 34-20 34-13 22-16-30-8Z','#43231b',ink,2.5);
  rect(-31,-19,10,9,1,brass,ink,1.6);rect(-29,-17,6,5,1,leather,null);
  for(const [x,y,a] of [[-6,-20,-.13],[21,-21,.16]]){
    save(x,y,x>0?.89:1,1,a);
    rect(-14,-10.8,28,21.6,9,'#b96425',ink,2.9);
    rect(-14,-12.8,28,21.6,9,'#ffd56d',ink,2.1);
    rect(-10.5,-9.6,21,15.6,6,chroma(0,-10,0,6,'#183b43','#167d8c','#9adcca'),ink,1.9);
    line('#eaffec',3,-7,-1,-2,-6);line('#c9fff9',1,-3,2,4,-5);
    circ(7,2,1.4,1.4,cream,null);back()
  }
  circ(8,-20,2.4,3.2,brass,ink,1.2)
}
function pilotHead(p,t,blink,open,focus,turn){
  const fur=p?'#dc914f':'#fff9e8',ear=p?'#b96834':'#f0dfc7',shadow=p?'#a4562d':'#dac8b4';
  const face=p?'#edb36f':'#fffdf3';
  // Far ear, cheek and jaw. Heidi has a smooth piebald ear and a smaller skull.
  save(22,0,1,1,.13*sin(6*t)+.18*open);
  if(p)d('M-5-9Q14-16 17-5Q28-1 22 9Q29 19 18 23Q12 32 0 23Z',ear);
  else d('M-2-10Q9-13 21-4L13 13Q7 17-3 4Z',ear);
  back();
  d('M-24-9C-14-30 17-29 26-9C32-1 27 9 35 15C37 31 16 42-4 35Q-20 35-26 20Q-34 8-24-9Z',fur,ink,3.7);
  d('M-26 10Q-9 30 9 25L16 34Q-11 42-21 26Z',shadow,null);
  if(p){
    d('M-19-6Q-18-15-8-12Q-5-18 3-13Q11-18 18-11L21-3Z',face,null);
    d('M-22 22Q-26 31-15 30Q-15 37-6 34Q0 42 7 36L3 29Z',fur,ink,2);
  }
  for(const [i,x] of [-4,17].entries()){
    const k=1-.92*blink;
    save(x,i?1:2,i?.84:1,k);
    circ(0,0,8.2,11.1,'#fffae9',ink,2.1);
    circ(2.4+focus,1+turn,5.1,8.1,p?'#422014':'#1f1d22',ink,1.2);
    circ(4.6+focus,-2.8+turn,2.15,2.2,'#fff',null);
    if(k>.82)circ(2+focus,4+turn,1,1,cream,null);
    back()
  }
  const eyebrow=blink*2-open*3;
  curve(ink,2.65,-13,-7+eyebrow,-6,-15+eyebrow,1,-9);
  curve(ink,2.3,12,-10,19,-15+eyebrow,23,-9+eyebrow);
  // A swinging lower jaw, tongue and upper whisker pads.
  save(7,18,1,1,open*.3);
  d('M-11 2Q2 10 23 0Q28 21 9 20Q-6 19-11 2Z',fur,ink,2.5);
  d('M-10 2Q5 8 20 1Q20 15 8 16Q-5 14-10 2Z','#491822',ink,2);
  if(open>.075){
    save(5,8,1,.56+open*.68,.11*sin(t*9));
    d('M-6 2C-6-2 2-3 10 0Q15 16 3 16Q-6 16-6 2Z','#f27776',ink,1.85);
    curve('#aa3f46',1.4,3,1,4,4,3,8);line('#ffbbb0',1.7,-2,9,0,12);back()
  }
  back();
  d(p?'M-9 19Q-11 12-4 12Q-3 6 6 9Q9 5 17 10L32 10Q42 18 36 23Q35 30 27 27Q17 33 8 25Q-4 28-9 19Z':
    'M-8 18Q-1 12 8 12Q13 4 22 9L35 11Q43 17 34 25Q25 32 14 26Q3 30-8 18Z',face,ink,2.1);
  curve(ink,2.1,26,17,26,28,15,26);
  for(const [x,y] of [[7,18],[13,16],[15,21]])circ(x,y,1,1,'#6e462e',null);
  save(31,12+sin(7*t)*.65,1,1,-.11);
  d('M-8-4Q0-8 8-4Q13 2 3 8Q0 10-5 7Q-13 1-8-4Z',p?'#512c23':'#241f23',ink,2.4);
  circ(-3,-2,3.6,1.6,p?'#dda277':'#9b9091',null);back();
  flyCap(p,t);
  save(-23,-4,1,1,.12*sin(t*5)+.27*open);
  if(p){
    d('M2-4Q-10-12-17-2Q-26 0-23 10Q-31 16-24 23Q-26 33-16 34Q-10 44 0 35Q10 35 8 25Q14 19 8 12Q12 3 2-4Z',ear,ink,3.5);
    d('M-17 8Q-15-1-8 2M-22 19Q-24 12-16 11M-15 21Q-13 14-7 17M-9 28Q-4 31-1 24',null,'#ecab66',3);
    d('M-18 27Q-20 33-13 32M-3 8Q4 11 0 16',null,'#87401f',2)
  }else{
    d('M4-3C-6-8-13-9-24 0Q-25 8-13 23Q-7 27 0 17Q4 11 4-3Z',ear,ink,3.1);
    d('M-20 0L-15 3-11 0Q-7 5-10 9L-6 15-10 21Q-19 13-20 0Z','#ae7c58',null);
    circ(-7,1,2.9,2.2,'#95634c',null);circ(-4,9,1.7,2,shadow,null);
    curve('#fffdf3',2,-22,-1,-16,-7,-5,-5)
  }
  back();
  circ(-23,-6,9,10,'#854525',ink,2.5);circ(-23,-6,5.7,6.7,brass,ink,1.8);
  line('#ffeabc',1.9,-25,-7,-23,-10)
}
function cockpitPup(p,t,age,rank,ready,aim){
  const x=p?-36:31,y=(p?-90:-57)+2.25*sin(t*3);
  const local=age-(p?0:.095),snap=local>=0&&local<.27?Math.sin(local/.27*PI):0;
  const blink=max(0,1-Math.abs(t%3.78-1.6)*11);
  const fur=p?'#e4a160':'#fff8e4',coat=p?'#765037':'#24414c',scarf=p?'#c73c20':'#088073';
  save(x,y);
  d('M-24 75L-22 37Q-21 21-6 18Q17 14 22 39L25 75Z',coat,ink,3);
  d('M-12 43L3 65 15 40Z',fur,ink,2.2);
  line(brass,2.4,-12,47,-12,61);circ(4,59,3,3,brass,ink,1.5);
  if(p){
    save(-14,31,.85,.85,.14*sin(7*t));
    d('M0 0Q-14 3-27-4Q-37-10-48-2L-39 0-44 8Q-32 4-24 9Q-9 15 0 6Z',scarf,ink,2.6);
    line('#ff9163',2,-32,0,-22,4,-13,6);back()
  }
  curve(ink,14,-19,32,-1,42,18,31);curve(scarf,10,-19,32,-1,42,18,31);
  save(-snap*3,-3*snap,.84,.84,-.065+.055*sin(2.5*t)+.18*aim-.1*ready-.14*snap);
  pilotHead(p,t,blink,clamp(.46+.22*sin(t*8)+snap*.72,0,1),.6*sin(t*3),aim*1.6);back();back()
}
function missilePod(x,y,scale,age,rank,ready,tilt,side){
  save(x,y,scale,scale,tilt-.26-.05*ready);
  const count=rank?3:2;
  for(let i=0;i<count;i++){
    const f=i*2+side,z=age-.095*f,on=f<3+rank*2&&z>=0&&z<.145;
    save(-i*3,15*(i-(count-1)/2),1,1);
    if(on)g.translate(-10*Math.sin(z/.145*PI),0);
    rect(-30,-8,57,16,5,chroma(0,-9,0,9,'#82b2b1','#305867','#142834'),ink,2.8);
    line('#ffe8a3',2.2,-23,-4,21,-4);
    for(const n of [-24,13])rect(n,-9,6,18,1.8,brass,ink,1.65);
    circ(26,0,7,9,'#db8733',ink,2.3);circ(27,0,4.7,6.4,ink,null);
    if(on){
      save(30,0,.73,.68);d('M-1 0L9-16 8-6 34 0 8 5 12 12Z','#ffd653',ink,2.7);line(cream,3,3,0,14,0);back()
    }else if(z<0||z>.65||f>=3+rank*2){
      d('M26-5Q34-5 39 0Q33 6 26 5Z',red,ink,1.65);line(cream,1.45,28,-2,32,-1)
    }
    back()
  }
  rect(-6,-count*7.5-2,11,count*15+4,4,'#b3532d',ink,2);
  circ(0,0,7.6,7.6,brass,ink,1.8);line(ink,2.2,-2.5,2.5,2.5,-2.5);
  back()
}
function pilots(t,kick,rank,dir=1,ready=0,aim=null){
  const age=aim?.age??(kick?.28-kick:10),tilt=clamp(aim?.angle||0,-.8,.8);
  baseTin(6,rank?2:1);save(0,0,dir,1);
  // The brass wings fold slightly under thrust.
  for(let f of [-1,1]){
    save(0,0,f,1,.04*sin(t*4));
    d('M26 6L92-9Q104-7 92 3L60 23 34 22Z','#a22f1e',ink,3.5);
    d('M52 5L93-6 82 3 59 12Z','#ffc852',null);back()
  }
  save(0,1+sin(t*3)*1.3);
  cockpitPup(true,t,age,rank,ready,tilt);
  cockpitPup(false,t+1.1,age,rank,ready,tilt);
  d('M-60-22Q0-5 64-22L55 7Q0 34-53 6Z',chroma(-55,-7,54,0,'#1c3740','#448283','#174144'),ink,3.5);
  curve(ink,9,-59,-21,-1,-4,63,-21);curve('#e2a13f',5,-59,-21,-1,-4,63,-21);
  for(let n=-2;n<=2;n++)circ(n*12,6-.013*(n*12)**2,2,2,'#ffe095',ink,1.35);
  for(const f of [-1,1]){
    const z=age-(f===1?.095:0),pull=z<0||z>.48?0:Math.sin(z*PI/.48);
    const x=f===1?38:-10,y=f===1?-20:-28,dx=5*sin(3*t+f)-9*pull;
    line(ink,7,x-4,-6,x+dx,y);line(brass,3,x-4,-6,x+dx,y);
    circ(x+dx,y-4,5,5,red,ink,2.2);
    save(x+dx-4,y+2,1,1,.1*dx);
    circ(0,0,10,7.5,f===1?'#fff9e6':'#f7b76b',ink,2.6);
    for(let i=-1;i<2;i+=2)line('#825234',1.6,2*i,3,2*i,6);back()
  }
  missilePod(-58,-12,.89,age,rank,ready,tilt*.23,0);
  missilePod(65,-5,.86,age,rank,ready,tilt*.23,1);
  back();back();
  if(rank)aceBadge(t,red)
}
function missileArt(v,r){
  const u=v.u,p=clamp(r.age/r.duration,0,1);
  // Blend from the actual muzzle toward the simulated arc, also on portrait boards.
  const path=t=>{
    const a=v.point(flightPoint(r,t)),b=v.point(r.source);
    if(r.from)return a;
    const c=clamp(t/.25,0,1),dir=r.source.face||1;
    const x=(r.i%2?88:-25)*dir*u*(v.podScale||1),y=(-17+(Math.floor(r.i/2)-r.rank*.5)*11)*u*(v.podScale||1);
    return {x:a.x*c+(b.x+x+dir*u*116*t)*(1-c),y:a.y*c+(b.y+y-(v.podScale?110:470)*u*t)*(1-c)+(v.podScale?82*sin(t*PI)*max(0,1.08-t*1.65):0)}
  };
  const b=path(p),ahead=path(p+.01),tail=path(max(0,p-.02));
  for(let n=5;n>0;n--){
    if(p<n*.036)continue;
    const q=path(p-n*.036);
    save();g.globalAlpha*=.73-.11*n;smoke(q.x,q.y,(.31+.077*n)*u,n);back()
  }
  save(b.x,b.y,u,u,Math.atan2(ahead.y-tail.y,ahead.x-tail.x));
  d('M-16-5L-28-3-26 0-42 1-20 6-14 3Z','#ffc338','#ae3a15',1.8);
  line(cream,3,-17,0,-29,1);
  d('M-4-4L-18-14-19 14-4 4Z','#d74824',ink,2.4);
  rect(-16,-7,31,14,5,cream,ink,2.5);
  d('M10-7Q20-5 25 0Q20 5 10 7Z',red,ink,2.4);
  line(ink,3,-10,-6,-10,6);circ(2,0,4,4,teal,ink,1.35);
  line('#fff',1.9,-6,-4,4,-4);back()
}
function rocketBlast(x,y,u,age,radius){
  const p=clamp(age/.44,0,1);
  if(p>=1)return;
  save(x,y,u);g.globalAlpha*=1-p;
  const r=radius*(.21+.79*Math.sqrt(p));
  circ(0,0,r,r,'#ffd65152','#ffe895',4);
  burst(0,0,2.28*sin(p*PI),p*.93);
  for(let j=0;j<5;j++)smoke(r*cos(j*TAU/5),r*sin(j*TAU/5),.75*sin(p*PI),j);back()
}
function airShow(t,rank,age,count){
  const x=206,y=330,s=2.1,source={x,y,face:1};
  const targets=[{x:501,y:323},{x:804,y:309},{x:657,y:205}];
  const view={point:z=>z,u:1.04,podScale:1.98};
  const rockets=Array.from({length:3+rank*2},(_,i)=>({
    source,i,target:targets[(i===0?0:1+((count+i)%2))],rank,age:age-i*.095,duration:.56+i*.054
  }));
  for(const [j,z] of targets.entries()){
    const last=rockets.filter(r=>r.target===z&&r.age>=r.duration).at(-1);
    tinTarget(z.x,z.y,1.08,j,t,last?last.age-last.duration:-1,12)
  }
  save(x,y,s);pilots(t,0,rank,1,age<0?1:0,{age,angle:-.22});back();
  for(const r of rockets)if(r.age>=0){
    if(r.age<r.duration)missileArt(view,r);
    else rocketBlast(r.target.x,r.target.y,.75,r.age-r.duration,97)
  }
  if(age>.02&&age<.55){
    save(428,96+9*sin(age*12),1,1,-.15);
    g.globalAlpha=sin(age/.55*PI);label('Wuff!',0,0,55,'#ffcb41');back()
  }
}
