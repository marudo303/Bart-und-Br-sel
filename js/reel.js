// The short and the game share the same vector character drawings.
const reelLength=8.45;
function iris(x,y,r,w,h){
  save();
  g.beginPath();g.rect(0,0,w,h);g.moveTo(x+r,y);g.arc(x,y,max(.01,r),0,TAU,true);
  g.fillStyle='#1b130f';g.fill('evenodd');back()
}
function filmDust(w,h,t){
  save()
  // Light projection dust. No full-frame flashing.
  const tick=Math.floor(t*13);
  let seed=tick*2913+34;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for(let i=0;i<13;i++){
    const x=rand()*w,y=rand()*h;
    circ(x,y,.4+rand()*1.5,.6+rand(),rand()>.45?'#fff9c964':'#47272033',null)
  }
  if(tick%69<5){
    const x=w*(.04+Math.abs(sin(Math.floor(tick/69)*7.317))*.92);
    line('#fff0d02d',1,x+rand()*2,0,x+rand()*2,h);
  }
  back()
}
function vacancy(t){
  save(332,115,1,1,-.06);
  spot(0,164,45);
  rect(-7,-12,14,177,6,'#a55b2b',ink,3);line('#d79353',3,-3,-5,-3,151)
  save(0,7,1,1,.065*sin(2*t))
  d('M-108-4H99L132 38 99 81H-108L-112 57-106 29-112 18Z','#6a291c',ink,5);
  d('M-110-7H100L132 32 99 75H-110L-107 53-112 44-109 13Z','#1d5549',ink,4)
  d('M-101 0H98L122 33 96 68H-102Z',null,'#f5ba61',2);
  label('Zimmer frei!',3,34,32,cream,ink);circ(0,4,4,4,brass,ink,1.8);
  back();back()
}
function shortPlate(){
  const v={w:960,h:600,u:1,flip:false};
  stage(v,0);
  d('M-28 408C122 380 282 390 407 413C489 430 552 408 516 376C479 340 541 315 599 302Q712 295 727 254L776 258C781 331 569 335 612 380C686 476 574 530 417 508Q159 490-21 531Z','#ffedc5','#a65f37',2.4)
  for(const [x,y,a] of [[48,542,19],[68,554,11],[540,345,14],[555,329,5],[386,387,17],[361,388,6],[588,501,13]])circ(x,y,a,.46*a,cream,'#a65f37',1.8,-.25)
  curve('#fff9dc',6,-4,431,125,388,233,411);curve('#fff9dc',4,462,495,546,502,572,471);
  return v
}
function starling(t){
  const p=Math.floor(t*24)/24;
  save(742,257,1.08);house(p,false);back()
  for(let i=0;i<3;i++){
    const a=(i/3+p*.23)%1
    save(586-60*a,163-114*a);g.globalAlpha*=sin(a*PI);label('Z',0,0,26+19*a);back()
  }
  vacancy(p)
}
function shortScene(time,v){
  const t=Math.floor(time*24+.0001)/24;
  const stop=clamp((t-3.48)/.25,0,1),x=-138+min(t,3.48)*136;
  const jump=clamp((t-3.13)/.72,0,1);
  const approach=clamp((t-4)/.94,0,1);
  const shot=4.96,impact=5.17,arrival=6.26;
  const flight=clamp((t-impact)/(arrival-impact),0,1);
  const surprise=clamp((t-5)/.22,0,1);
  const shock=clamp((t-arrival)/.11,0,1);
  ambient(v,t);starling(t);
  // One furniture-less tenant and his friend are on their way to the door.
  const follow=min(1,max(0,t/3.98));
  save(-380+follow*497,414,1.56)
  showFood('f',min(3.98,t)*8.2+.22+clamp((t-3.98)/.2,0,1)*.81,stop*.25+surprise*.29);back()
  const bob=sin(t*3)*1.5;
  save(x,471+bob,2.1);
  showFood('c',min(t,3.48)*8.95+.25+stop*2.28+sin(t*4.11)*stop*.09,(stop*.25+surprise*.43)*clamp((6.82-t)/.41,0,1),t>=impact);back()
  if(jump>0){
    const height=jump<.58?836-455*(1-(1-jump/.58)**2):381+49*(1-cos((jump-.58)/.42*PI))*.5;
    const kick=t>=shot?max(0,.28-t+shot):0;
    const clang=shock?Math.exp(-(t-arrival)*4)*sin((t-arrival)*14)*11:0;
    save(750,height+clang,1.85);
    gun(0,t,kick,0,-1,t<shot?approach:0,shock)
    back()
    if(jump>.38&&jump<1)for(let i=-1;i<=1;i+=2){
      smoke(750+i*(76+jump*73),486-jump*47,2.4*(1-jump),i*jump*3)
    }
  }
  if(t>3.64&&t<4.64){
    save(x+87,269,1,1,.13);label('?!',0,0,60,'#ffec93');back()
  }
  if(t>=shot&&t<shot+.35){
    save(750,408,1.91);volley((x-781)/1.91,-56,0,(t-shot)/.35,-1);back()
  }
  if(t>=impact){
    const ax=x-42,ay=307;
    if(flight<1){
      bowler(ax+(764-ax)*flight,ay+(286-ay)*flight-197*sin(PI*flight),1.96+.44*flight,TAU*flight-.2)
      if(flight<.46)smoke(x-11,267-39*flight,1.8-3.8*flight,flight*4)
    }else{
      const k=t-arrival;
      bowler(764,286-46*clamp((k-.22)/.33,0,1)+5*sin(5.2*t)-9*Math.exp(-k*5)*sin(k*17),2.52,-.14+.27*sin(k*11)*Math.exp(-k*3))
      for(let j=0;j<3;j++){
        const a=t*3.1+j*TAU/3;
        star(771+99*cos(a),176+18*sin(a),14+4*sin(2*a),'#ffdf5a')
      }
    }
  }
  if(t>6.49){
    save(x+3,262,1,1,-.1+.024*sin(t*4));
    d('M-112-47Q-94-60-6-58C74-60 123-51 109-7Q108 27 15 23L-6 44-13 22Q-136 27-112-47Z',cream,ink,4);
    label('Hut ab!',-3,-14,44,'#a72f1e',null);back()
  }
  filmDust(960,600,t);
  if(t<.74)iris(697,202,920*(1-(1-t/.74)**2),960,600)
  if(t>7.55)iris(766,276,906*max(0,1-(t-7.55)/.83),960,600)
}
