// Hank, Bjarne, the General and Stoppel share the same rubber-hose rig.
// Hats, beards, hands and gun parts live on separate moving layers.
function specialHat(k,r,t,q){
  save(-3,-22-7*q,1,1,-.12-.19*q);
  if(k===3){
    d('M-29 1L-22-27Q-20-36-5-27C9-21 17-38 23-25L29-1Z','#b96428')
    d('M-21-19Q-2-9 20-21Q16-9-17-10Z','#f1a348',null)
    rect(-27,-9,54,10,3,r?'#d53e26':'#483228',ink,2)
    d('M-49-7Q-12 5 46-10Q50 11 9 10Q-42 14-49-7Z','#f3ac4b')
    curve('#fff2ad',2.4,-38,-2,-9,6,30,-3)
    if(r)star(5,-4,r===2?11:7)
    if(r===2)d('M-17-10Q-37-22-33-36Q-19-33-17-10Z',red,ink,2)
  }else if(k===4){
    d('M-33 3Q-37-27-9-32Q21-33 31-4Z','#a92524');
    for(let i=0;i<4;i++)curve('#db5641',3,-11,-29,-26+i*13,-24,-27+i*15,-2)
    circ(-12,-32,10,9,cream,ink,2.4)
    rect(-34,-9,67,16,6,'#e74b2c',ink,3)
    for(let i=0;i<8;i++)line('#8e261d',1.8,-28+i*8,2,-26+i*8,-5)
    if(r)for(let f of [-1,1]){
      save(f*27,0,f,1);d('M-2-6Q14-5 18-21Q21-1 6 6Z',r===2?brass:cream,ink,2.4);back()
    }
  }else if(k===5){
    d('M-27 4L-38-20Q-6-39 38-25L25-2Z','#653258')
    d('M-28-10Q-2-19 31-10L29 0H-26Z',brass,ink,2)
    d('M-10 1Q20-4 42-1Q34 10 5 8Z','#322530',ink,2.6)
    star(4,-14,10,cream)
    if(r)for(let i=0;i<r;i++){save(-19+i*12,-21,1,1,i*.58);d('M-3 5Q-16-13-7-22Q4-20-3 5Z',i?cream:red,ink,2);back()}
  }else{
    d('M-27 7Q-50-20-19-30Q12-39 34-13Q34 1 11-2Z','#518399');
    d('M-24-20Q-12-29 3-27M-30-13Q-31-22-22-25',null,'#95c9d2',2)
    d('M-14-1Q16-14 40-6Q40 7 11 4Z','#194157');
    circ(-13,-30,6,4,brass,ink,2)
    for(let i=0;i<r;i++)star(-18+i*13,-13,6,cream)
  }
  back()
}
function specialist(k,t,q,r,ready,count){
  const skin=['#ed9255','#ffc18c','#b96c45','#ffd099'][k-3];
  const coat=['#965024','#275748','#6e2d55','#386a7e'][k-3];
  const bx=(k===4?-18:k===5?-14:-4)-q*8+3*ready,by=-71+2.6*sin(t*5+k)-7*q+4*ready;
  save(bx,by,1,1,.038*sin(t*4)-q*.14)
  d('M-33 70L-30 34Q-27 18-6 14Q23 19 30 33L33 69Z',coat,ink,3.8)
  for(const z of [-1,1]){
    save(0,0,z,1)
    curve(ink,16,24,34,44,30,43,59-q*17);curve(cream,11,24,34,44,30,43,59-q*17)
    if(k===5){rect(20,25,18,8,2,brass,ink,2);for(let n=0;n<3;n++)line(brass,2,24+n*4,33,24+n*4,38)}
    back()
  }
  if(k===3)d('M-27 19Q-13 30 26 20L3 49Z',red,ink,2.6)
  if(k===4)for(const z of [-1,1])line('#b98843',6,z*23,33,z*15,66)
  circ(0,0,k===4?33:29,k===5?34:30,chroma(-6,-19,10,36,'#ffce99',skin,'#b45432'),ink,3.2)
  circ(-27,4,8,9,skin,ink,2.4)
  curve('#843f29',1.9,-31,4,-28,-1,-24,5)
  specialHat(k,r,t,q)
  eyes(8,-5,1.05,(t+k)%3.23<.11||q>.75);
  curve(ink,3.2,-8,-21,-4,-14,6,-14);curve(ink,2.8,13,-15,21,-24,25,-20)
  if(k===3){
    d('M4 10Q-16 5-18 17L-18 40-8 32-6 19Q-5 17 7 18Q18 15 19 20L22 33 31 37 29 18Q26 6 4 10Z','#43231b',ink,2.6)
    d('M0 13Q-15 9-14 28M15 12Q25 12 25 24',null,'#975634',2)
    curve(ink,2,1,21,4,25,12,20)
  }else if(k===4){
    save(0,4,.93+r*.055,1+sin(t*5)*.045+q*.14)
    d('M-30-8Q-21 11-4 5L13 3Q28 9 31-6Q42 18 30 29L35 39 22 37Q14 55 5 50L0 61-12 53-18 55-28 39-39 43-34 28Q-43 7-30-8Z',chroma(-10,6,0,49,'#cc5e25','#9e3616','#642017'),ink,3)
    d('M-22 11Q-26 23-16 32M-7 29L-1 43M15 21Q19 27 9 39M-15 36L-12 41',null,'#ef8636',2.3)
    circ(5,16,10,7,ink,ink,1);curve('#ff9873',2.8,0,18,6,16,9,19)
    for(let f of [-1,1]){save(6,5,f,1);d('M0 1Q11-4 22 6L29 12Q13 17 0 7Z','#fc9d3e',ink,2);back()}
    if(r)rect(-10,44,19,6,2,brass,ink,2);back()
  }else if(k===5){
    d('M-11 20Q7 30 22 18Q23 40 14 53L8 46 3 55Q-7 36-11 20Z',black,ink,2.6)
    d('M-23 5Q-6 11 5 9Q14 8 34 1Q24 15 6 14Q-14 18-23 5Z',black,ink,2)
    line('#925234',2,0,29,5,39);curve(ink,2.1,0,18,6,16,15,18)
  }else{
    d('M-21 2Q-8 17 26 5Q26 29 13 32Q-16 38-21 2Z',r===2?'#704537':r?'#b16f48':'#e89b63',ink,1.5)
    for(let i=0;i<16+6*r;i++){
      const a=i/18*PI*2;line(ink,1.6,4+19*cos(a),17+10*sin(a),3+20*cos(a),14-r*2+10*sin(a))
    }
    curve(ink,2.6,-2,18,6,24,14,16)
  }
  circ(12,5,11,7.7,'#eb744a',ink,2.3);circ(15,2,3,1.7,cream,null)
  back()
  if(k===5||k===4){
    curve(ink,15,bx-43,by+56,bx-40,by+72,-23+bx,-11);curve(cream,10,bx-43,by+56,bx-40,by+72,-23+bx,-11)
  }
  const metal=chroma(0,-14,0,11,'#817779','#34313a','#1d1b25');
  if(k===3){
    for(let f of [-1,1]){
      save(f*51,-21,f,1,f*(-.47-(count%2===(f===1?1:0)?.54:.09)*q+.09*sin(t*5+f)))
      d('M-12-3L6 0-5 24-19 21Z','#9a411c')
      rect(-14,-14,42+r*4,12,3,metal,ink,2.6);rect(-10,-17,20,20,6,r?brass:'#94816a',ink,2.5);
      line(ink,2,-5,-11,5,-11);line(ink,2,-5,-4,5,-4)
      circ(28+r*4,-8,4,8,brass,ink,2);circ(28+r*4,-8,2,5,black,null);
      if(r===2)star(0,-7,7,cream);glove(-9,12,.91,f,.2);back()
    }
    d('M-23-15C-28 21 29 22 24-14L14-12C16 9-17 9-14-14Z',brass,ink,2.5)
  }else if(k===4){
    save(24,-7,1,1,-.94-.12*ready+.35*q);
    d('M-21-12Q-25-34 27-32L55-29V15L11 19Q-24 20-21-12Z',chroma(0,-31,0,15,'#58896f','#223b33'))
    rect(37,-34,19,52,5,r?brass:'#9c7042');circ(55,-8,14,27,'#ed9840',ink,3);
    circ(56,-8,9,20,black,ink,2);curve('#67504a',2,59,-22,65,-10,61,-4)
    if(r)rect(17,-32,7,48,2,'#eeaa47',ink,2.3);
    if(r===2)for(let i=0;i<3;i++){save(38+i*8,-31,1,1,.2*i);d('M0 2Q-11-8 0-19Q11-8 0 2Z','#9abb52',ink,1.9);back()}
    back();circ(24,-7,13,13,'#aa5827',ink,2.8);star(24,-7,8)
    glove(-47,-16,.95,-1,-.38);glove(48,-6+q*7,1,1,.16)
  }else if(k===5){
    save(7-13*q,-14,1,1,-.05-.14*q)
    d('M-53-4L-19-12V5L-54 15Z','#8d421e')
    for(let i of [-1,0,1]){
      const offset=sin(t*10+i)*1.3;
      rect(10,-11+i*7+offset,60+r*5,7,2,metal,ink,1.9)
    }
    for(let i=0;i<r+1;i++)rect(26+i*14,-21,6,33,1,brass,ink,2.2);
    rect(-26,-20,42,26,6,metal);circ(-4,1,16,16,'#97532d',ink,3);circ(-4,1,11,11,brass,ink,2)
    save(-4,1,.93,.93,t*2+q*4);star(0,0,9,cream);back()
    rect(59+r*5,-20,12,33,3,metal)
    for(let n=-1;n<=1;n++)circ(71+r*5,-5+n*10,3.4,5,'#0e1013',ink,1)
    glove(-29,4,.95,-1);glove(31,9,.86,1);back()
  }else{
    save(0,-14,1,1,.04*sin(t*5)-q*.17)
    rect(-40,-9,74,20,5,'#a34121')
    for(let i=0;i<3+r*2;i++){
      const x=(i-(1+r))*13;save(x,1+q*8,1,1,x*.008)
      rect(-6,-18,12,22,3,metal,ink,2.3);circ(0,-16,6.6,5.6,brass,ink,1.8);circ(0,-16,4,3.2,black,null);back()
    }
    rect(-40,-2,80,10,3,'#e69a36',ink,2.8);glove(-41,1,.86,-1);glove(41,1,.86,1);back()
  }
}
