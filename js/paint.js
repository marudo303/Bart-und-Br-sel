function viewFor(w,h,lv={}){
  const boardWidth=lv.width||1440,boardHeight=lv.height||810;
  const flip=h>w,sw=flip?boardHeight:boardWidth,sh=flip?boardWidth:boardHeight;
  const air=flip?156:74;
  const sx=min(w/sw,h/(sh+air)*1.69),sy=min(h/(sh+air),w/sw*1.67);
  const u=min(sx*1.12,sy*1.16,SQ(sx*sy)),ox=(w-sx*sw)/2,oy=(h-sy*(sh-air))/2;
  const point=({x,y})=>flip?{x:(boardHeight-y)*sx+ox,y:(boardWidth-x)*sy+oy}:{x:x*sx+ox,y:y*sy+oy};
  const pad=([x,y])=>point({x,y});
  return {w,h,u,sx,sy,flip,point,pad,ox,oy}
}
function setPen(ctx){
  g=ctx;g.lineCap='round';g.lineJoin='round'
}
function label(t,x,y,size,c=cream,border=ink){
  g.font="900 "+size+"px 'Fraunces', Georgia, serif";g.textAlign='center';g.textBaseline='middle';
  if(border){g.lineWidth=size*.165;g.strokeStyle=border;g.strokeText(t,x,y)}
  g.fillStyle=c;g.fillText(t,x,y)
}
function light(x,y,w,h,col){
  save(x,y,w,h);
  const z=g.createRadialGradient(0,0,0,0,0,1);
  z.addColorStop(0,col);z.addColorStop(1,col.slice(0,7)+'00');
  g.fillStyle=z;g.fillRect(-1,-1,2,2);back()
}
function stage(v,id){
  const {w,h,u,flip}=v;
  const background=typeof locationsArt==='undefined'?kitchen:locationsArt[id]||kitchen;
  v.world=id;
  const sw=flip?1040:1536,sh=flip?1004:v.wideStory?1010:clamp(1700*h/w,628,929),sy=flip?20:v.wideStory?3:255-sh*.172;
  const top=flip?min(h*.72,w*.94):h;
  g.fillStyle='#bd6b37';g.fillRect(0,0,w,h);
  if(background.width){
    if(flip){
      // A second expanse of wood below the window for a tall phone display.
      const end=Math.floor(top*.65),start=Math.floor(top*.53);
      g.drawImage(background,0,sy,sw,sh,0,0,w,top)
      const dh=h-start,src=740;
      save()
      for(let y=start;y<end;y+=2){
        g.globalAlpha=(y-start)/(end-start);
        g.drawImage(background,520,282+src*(y-start)/dh,860,src*2/dh,0,y,w,2.4)
      }
      back()
      g.drawImage(background,520,282+src*(end-start)/dh,860,src*(h-end)/dh,0,end,w,h-end)
    }else g.drawImage(background,0,sy,sw,sh,0,0,w,h)
  }
  v.coffee={x:w*53/sw,y:top*(263-sy)/sh};
  const sunX=flip?.47:.36;
  if(id===2){
    g.fillStyle='#ec5b1426';g.fillRect(0,0,w,h);
    light(w*sunX,0,.62*w,.91*h,'#fff78c59')
  }else if(id===1){
    g.fillStyle=chroma(0,0,w,h,'#4e22452a','#612d3615','#1d1d4640');g.fillRect(0,0,w,h);
    light(w*sunX,0,.47*w,.98*h,'#f8783686');
    light(.8*w,.61*h,.33*w,.62*h,'#eb702d42')
  }
  // Sunlight painted through the kitchen sash.
  save(w*sunX,0,w,h);
  d('M-.14 0L.014 0 .23 .72 .162 .81Z',chroma(0,0,0,.8,'#ffec9e49','#ffe38600'),null);
  d('M.045 0L.086 0 .31 .72 .26 .72Z',chroma(0,0,0,.7,'#fff7b229','#fffabc00'),null);
  back()
  const shade=g.createRadialGradient(w/2,h/2,min(w,h)*.26,w/2,h/2,Math.hypot(w,h)*.54);
  shade.addColorStop(0,'#47170800');shade.addColorStop(.79,'#5923000e');shade.addColorStop(1,'#29131970');
  g.fillStyle=shade;g.fillRect(0,0,w,h)
}
function ambient(v,time){
  const {w,h,u,coffee:p}=v;
  if(!p)return;
  if(v.world>=4){
    // Windows, spray, dust, sugar, the occasional cloud and the big band's notes.
    for(let i=0;i<9;i++){
      const q=(i*.397+time*(.095+.029*(i%4)))%1;
      const roof=h*(.024+.036*(i%4));
      save(w*(.07+(i*.113+.018*sin(time+i))%1),roof,u);
      g.globalAlpha*=.55*sin(q*PI)
      if(v.world>=10){
        save(28*sin(q*PI+i),q*(v.world===12?-58:64),1,1,time+i);
        if(v.world===12||v.world===16)circ(0,0,9,10,'#9bffff38',cream,1.3);
        else if(v.world===13||v.world===19)rect(-4,-9,8,18,3,[brass,cream,red][i%3],null);
        else shine(0,0,10,time);back()
      }else if(v.world===4){
        save(w*(.42-q)/u,0);line('#95edff',2,0,0,30+14*(i%4),0);back()
      }else if(v.world===5){
        save(0,-52*q);circ(0,0,4*q,6*q,'#d7faff',null);back()
      }else if(v.world===6){
        save(66*q,21*sin(q*PI));circ(0,0,4,2,'#ffb759',null);back()
      }else if(v.world===7){
        save(15*sin(time*2+i),q*117,1,1,time*2+i);
        rect(-3,-8,6,16,3,['#fa7f97','#98fcfc','#ffdd67'][i%3],null);back()
      }else if(v.world===8){
        save(99*q,0);line('#fff8d9',2,-17,0,26,0);
        line('#fff8d9',2,-4,-7,42,-7);back()
      }else{
        save(6,-50*q,1,1,.25+.35*sin(i+time*3));
        circ(0,0,6,4,'#ffd978',null,0,-.25);line('#ffd978',3,5,0,5,-21,14,-17);back()
      }
      back()
    }
  }else{
    save(p.x,p.y,u);
    if(v.world===3){
      for(let i=0;i<8;i++){
        const r=(i*.27+time*.16)%1;
        save(45+sin(i+time*2)*28,90-139*r);
        g.globalAlpha=sin(PI*r)*.72;
        circ(0,0,9+i*2,9+i*2,'#83fff33a','#fff3dc',1.8);circ(-4,-6,3,3,cream,null);back()
      }
    }else if(v.world===1){
      light(2,-28,96+sin(time*8)*11,130,'#ffa1268d')
    }else for(let j=0;j<3;j++){
      const cycle=(time*.42+j*.33)%1,dx=sin(cycle*6+j*2)*11;
      save((j-1)*23+dx,-6-58*cycle,1,1);
      g.globalAlpha*=.45*sin(cycle*PI);
      g.beginPath();g.moveTo(-2,0);
      g.bezierCurveTo(-31,-22,35+dx,-31,6+dx,-62);
      g.bezierCurveTo(53+dx,-28,-17,-25,-2,0);g.fillStyle='#fff9d8';g.fill();back()
    }
    back();
  }
  for(let i=0;i<24;i++){
    const r=(time*.18+i*.337)%1,x=w*(.12+(.019*i)) + 15*u*cos(i*63+time);
    const y=h*(.52-r*.54)+12*u*sin(i*84+time*2);
    save(x,y,u);g.globalAlpha*=sin(r*PI)*.64;
    if(i%6===0)shine(0,0,4.6*sin(r*PI),time)
    else circ(0,0,i%3+1,i%3+1,'#ffefb9',null)
    back()
  }
}
function drawTable(v,m){
  const {w,h,u,point,pad}=v;stage(v,m.lv.world);
  let seed=4443;
  const roll=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const [milk,edge,shadow,traces]=worlds[m.lv.world].trail;
  if(m.lv.roads.length>1){
    // Outline the union, so there is no seam where a lane rejoins.
    const roads=m.lv.roads,stroke=(c,width,dy)=>{
      save(0,dy*u);g.beginPath();
      for(const road of roads){
        const p=point(road.pts[0]);
        if(v.flip)g.moveTo(p.x,max(p.y,h+6));else g.moveTo(min(p.x,-6),p.y);
        for(const z of road.pts){const a=point(z);g.lineTo(a.x,a.y)}
      }
      g.strokeStyle=c;g.lineWidth=width*u;g.stroke();back()
    };
    stroke('#65281750',111,7);stroke(shadow,106,3);stroke(edge,101,2);stroke(milk,92,-1);
    const marks=[];
    for(const road of roads){
      for(let d=218;d<road.total-165;d+=185){
        const c=road.at(d);
        if(marks.some(p=>dist(p,c)<144))continue;
        marks.push(c);
        const a=point(c),b=point(road.at(d+15));
        save(a.x,a.y,u,u,Math.atan2(b.y-a.y,b.x-a.x));
        for(const x of [-10,5])line(traces+'88',6,x-5,-12,x+6,0,x-5,12);
        curve('#fffde4cc',3,-46,-32,-30,-38,-11,-35);
        for(let j=0;j<14;j++)circ(140*roll()-70,72*roll()-36,1+roll()*3,1.3,roll()>.5?traces+'50':'#fffde995',null);
        back()
      }
    }
    const colors=['#b43e23','#14756b','#594277'];
    m.lv.ports.forEach(([road],i)=>{
      const p=point(road.at(-road.pts[0].x+49));
      save(p.x,p.y,u);circ(0,3,36,36,ink,null);circ(0,0,35,35,brass);
      circ(0,0,29,29,colors[i],ink,2);label('ABC'[i],0,0,37,cream,null);back()
    });
    return
  }
  const road=m.road;
  const trailPos=i=>{
    const p=point(road.at(i)),a=point(road.at(i-3)),b=point(road.at(i+3));
    const angle=Math.atan2(b.y-a.y,b.x-a.x);
    return {...p,angle}
  }
  // Rounded joins and a variable-width outline make each track a single spill.
  const sides=[[],[]],spine=[];
  for(let i=0;i<=road.total;i+=9){
    const p=trailPos(i);spine.push(p);
    for(let n=0;n<2;n++){
      const radius=50+sin(.032*i+n*3)*3.2+sin(.068*i+4*n)*2+sin(i*.139)*1.5+cos(i*.013+n)*4;
      const r=u*(n?1:-1)*radius;
      sides[n].push([p.x-sin(p.angle)*r,p.y+cos(p.angle)*r])
    }
  }
  const cap=[],end=spine.at(-1);
  for(let i=1;i<12;i++){
    const a=end.angle-PI/2+i*PI/12;
    cap.push([end.x+49*u*cos(a),end.y+49*u*sin(a)])
  }
  if(v.flip&&spine[0].y<h)for(const side of sides)side.unshift([side[0][0],h+8]);
  if(!v.flip&&spine[0].x>0){
    for(const side of sides)side.unshift([-8,side[0][1]])
  }
  const bank=sides[0].concat(cap,sides[1].slice().reverse());
  function pour(off,c,st,linew){
    save(0,off*u);
    g.beginPath();g.moveTo(...bank[0]);
    for(let i=0;i<bank.length;i++){
      const [x,y]=bank[i],[bx,by]=bank[(i+1)%bank.length];
      g.quadraticCurveTo(x,y,(x+bx)/2,(y+by)/2)
    }
    g.closePath();g.fillStyle=c;g.fill();
    if(st){g.strokeStyle=st;g.lineWidth=u*linew;g.stroke()}
    back()
  }
  pour(6,'#73331363','#60211631',6);
  pour(3,edge,shadow,2.8);
  pour(-.4,chroma(0,h*.07,w*.6,h,milk,m.id===0?'#fff5d5':milk,milk),null)
  for(const side of sides){
    for(let i=10;i<side.length-7;i+=8+Math.floor(10*roll())){
      const [x,y]=side[i],[a,b]=side[i+2],[e,f]=side[i+4];
      const p=spine[i],k=.88;
      curve('#fffde4c8',u*(1.9+roll()*3),p.x+(x-p.x)*k,p.y+(y-p.y)*k,a*.88+spine[i+2].x*.12,b*.88+spine[i+2].y*.12,e*.88+spine[i+4].x*.12,f*.88+spine[i+4].y*.12)
    }
  }
  for(let i=98;i<road.total-55;i+=53+roll()*83){
    const {x,y,angle}=trailPos(i),r=(roll()>.5?1:-1)*(65+roll()*10);
    save(x,y,u,u,angle);
    const rx=4+roll()*12,ry=3+roll()*4;
    circ(0,r,rx+1,ry+1,edge,shadow,1.4);
    circ(0,r-1,rx,ry,milk,null);circ(-4,r-2,rx*.36,1.5,'#fffbe6',null)
    if(roll()>.4)circ(28,r+5,4,3,milk,shadow,1.4);back()
  }
  for(let i=0;i<480;i++){
    const p=point(road.at(roll()*road.total)),z=roll()*TAU,r=roll()*44*u;
    circ(p.x+cos(z)*r,p.y+sin(z)*r,(roll()*3+.6)*u,1.1*u,roll()>.5?'#fffde955':traces+'31',null)
  }
  for(let i=180;i<road.total-100;i+=226){
    const {x,y,angle}=trailPos(i);
    save(x,y,u,u,angle);
    for(let f of [-1,1]){
      save(f*10,f*8,1,1,.21*f);
      circ(0,0,8,4.8,traces+'57',null);circ(-11,0,2.2,3.8,traces+'57',null);back()
    }
    back()
  }
}
function buildRing(t,active,chosen,busy=false){
  const s=chosen?1.12:active?1+.03*sin(t*5):busy?.81:.95;
  save(0,0,s,s);
  spot(2,30,51)
  circ(0,6,47,38,'#9b4e23',ink,3.6)
  circ(0,0,48,38,chroma(-29,-35,32,21,'#fff5bc','#d98a22','#ffce63'),ink,3);
  circ(0,-1,40,31,chosen?'#ae321d':active?'#127968':'#894420',ink,2.6);
  circ(0,1,38,28,chosen?'#d3442e':active?'#1a8475':chroma(0,-23,0,23,'#f4af45','#ffdf89'),null)
  curve('#fff2b0',3,-39,-17,-30,-30,-12,-32)
  for(const f of [-1,1])circ(32*f,0,2.6,2.6,active||chosen?'#ffd566':'#9a5527',null)
  if(active&&!chosen)for(let f of [-1,1]){
    save(0,-5*sin(t*5),f,1);line(ink,6,34,-39,45,-54);line(cream,3,34,-39,45,-54);line(cream,3,47,-25,59,-33);back()
  }
  save(0,active?2*sin(t*5):0,1,1,.04);
  d('M-6-20Q0-22 6-20L6-6 21-6 20 5 6 6 6 20-6 20-6 6-21 6-20-5-6-6Z',chosen||active?cream:'#582718',active||chosen?'#3a211b':'#8c4a24',1.4);back()
  back()
}
function broomArt(x,y,s){
  save(x,y,s,s,-.57)
  rect(-6,-194,12,201,4,'#ae5726',ink,3);line('#efb070',2,-2,-181,-2,-13)
  d('M-31-23H30L57 62Q1 80-58 62Z','#f3ab33',ink,4);
  for(let n=-4;n<=4;n++)line('#8e421c',2.7,n*6,-11,n*11,59-(n%3)*7);
  rect(-34,-26,68,16,5,teal,ink);back()
}
function drawFrame(v,m,t,slot,effects){
  const {w,h,u,sx,sy,pad,point}=v;
  const end=point(m.road.pts.at(-1));
  ambient(v,t);
  const cel=Math.floor(t*18)/18;
  const leak=effects.find(z=>z.k==='leak'),shock=leak?1-leak.age/leak.life:0;
  const hs=min(.96,end.y/(245*u),(w-end.x)/(174*u),end.x/(174*u));
  save(end.x,end.y,u*hs);house(cel,m.mode==='lost',shock);
  if(m.mode!=='lost'&&shock<.05)for(let j=0;j<3;j++){
    const r=(j/3+t*.22)%1;
    g.globalAlpha=sin(PI*r);
    label('Z',-123-r*60,-87-102*r,19+r*24,cream)
  }
  back()
  if(slot!==null&&m.towers[slot]){
    const s=pad(m.lv.pads[slot]),tw=m.towers[slot],r=stats(tw).r;
    circ(s.x,s.y,sx*r,sy*r,'#00464232','#ffe9ac',3*u)
    g.setLineDash([10*u,6*u]);circ(s.x,s.y,sx*r,sy*r,null,teal,4*u);g.setLineDash([])
  }
  layFields(v,m,t);
  for(const a of m.growth){
    for(let n=-4;n<=4;n++){
      const p=point(a.road.at(a.d+n*a.r/4)),k=min(1,a.time*2);
      save(p.x,p.y,u*k);tuft(t+n);back()
    }
  }
  const first=!m.towers.some(Boolean);
  for(let i=0;i<m.towers.length;i++){
    const s=pad(m.lv.pads[i]),tw=m.towers[i];
    if(tw){
      if(slot===i)circ(s.x,s.y,78*u,72*u,'#ffe792a6',cream,4*u);
    }else{
      save(s.x,s.y,u);buildRing(t,first&&i===1,i===slot,m.mode==='active'&&slot===null);back()
    }
  }
  const objects=[];
  for(const tower of m.towers){
    if(tower)objects.push({s:point(tower),tower})
  }
  for(const mob of m.mobs)objects.push({s:point(mob),mob});
  objects.sort((a,b)=>a.s.y-b.s.y);
  for(const {s,tower:twr,mob} of objects){
    if(twr){
      const age=twr.recent?.age??10;
      const lock=age<(isHero(twr.kind)?.275:.25)||(!twr.target&&age<min(.6,twr.recent?.life??0));
      const mark=lock?twr.recent.b:twr.target,q=mark?point(mark):null;
      const dir=q?(q.x<s.x?-1:1):twr.face;
      const rest=-.12+.023*sin(cel*4+twr.i);
      let angle=q?Math.atan2(q.y-s.y,Math.abs(q.x-s.x)):rest;
      if(lock&&!twr.target)angle+=(rest-angle)*clamp((age-.25)/.35,0,1);
      twr.face=dir;
      const charge=twr.target?clamp(1-twr.heat/.29,0,1):0;
      const landing=effects.find(z=>z.k==='build'&&z.slot===twr.i);
      const p=landing?landing.age/landing.life:1;
      const hit=p<.41?-72*(1-(p/.41)**2):max(0,sin((p-.41)*14))*12*(1-p);
      const settle=p<.41?.97:1+.16*Math.exp(-(p-.41)*6)*cos((p-.41)*22)
      save(s.x,s.y+u*(15+hit),u*.95*settle,u*.95/settle);
      const target=q&&isHero(twr.kind)?heroLocal(s,q,u):null;
      gun(twr.kind,cel+twr.i*1.4,max(twr.kick,.28-age),twr.rank,dir,charge,0,{angle,age,count:twr.fire,target});back()
    }else{
      const k=mob.kind,dir=point(mob.road.at(mob.d+8)).x<s.x?-1:1;
      const ratio=(k==='a'?.78:k==='p'?.98:food[k].boss?1.04:.94);
      const reaction=mob.flash?sin(PI*clamp((.24-mob.flash-.07)/.17,0,1)):0;
      save(s.x,s.y+30*u,dir*ratio*u,ratio*u);
      if(mob.slow){
        circ(0,9,47,15,'#5bd9e095',cream,2.8);
        for(let j=0;j<3;j++)shine(-34+j*36,-13+11*sin(t*8+j),8,t*3+j)
      }
      mobMark(mob,t);showFood(k,Math.floor(mob.phase*2.45)/2.45,reaction,false,mob.shield>0);back();
      if(mob.hp<mob.max||food[k].boss){
        const wide=food[k].boss?104:62;
        save(s.x,s.y+50*u,u);
        rect(-wide/2,-5,wide,10,5,black,ink,2)
        rect(-wide/2+1,-4,max(2,(wide-2)*mob.hp/mob.max),8,4,mob.slow?'#79f8ff':mob.hp/mob.max<.31?'#fb6035':'#80cb56',null);back()
      }
    }
  }
  for(const r of m.rockets)if(r.age>=0)missileArt(v,r);
  drawEffects(v,m,effects)
}
