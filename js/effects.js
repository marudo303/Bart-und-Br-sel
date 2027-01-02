function smoke(x,y,s,angle=0){
  save(x,y,s,s,angle)
  d('M-16-2C-20-10-12-17-6-12C0-23 13-16 12-10C24-8 22 4 15 6C15 15 5 18 2 14C-8 21-16 15-15 10C-23 11-27 1-16-2Z','#ead0a1','#613b22',1.8);
  d('M-16 0C-18-10-11-14-6-9Q3-23 11-9Q25-5 12 3Q6 10-1 6Q-10 15-13 7Q-22 8-16 0Z',cream,null)
  curve('#ad7751',1.3,-4,-1,0,-8,6,-3);back()
}
function burst(x,y,s,a=0){
  if(s<.01)return;
  save(x,y,s,s,a)
  d('M-20 1L-10-7-28-30-4-18 17-44 14-14 40-28 25-2 48 10 18 11 22 32 2 15-21 26-11 9Z','#ffba2d',ink,2.4)
  d('M-16 0L-1-3-13-19 2-11 10-24 10-8 29-19 16-2 29 5 8 6 13 19-1 9-12 17-5 6Z','#fffbe1',null);back()
}
function waxBall(x,y,r,sz,kind){
  save(x,y,sz,sz,r)
  d('M-24 0Q-11-11 0-9C19-8 14 10 0 9Q-14 8-24 0Z',kind?'#59c9bd':'#ffb92c',ink,2.3)
  curve(cream,3,-11,-2,-2,-9,4,-4);line(cream,2.4,-38,-2,-27,-3);back()
}
function volley(x,y,kind,progress,dir=1,rank=0,len=330){
  const age=clamp(progress,0,1),p=min(1,age*1.6),flash=1-min(1,age*2.9);
  if(kind>=2)return;
  {
    const n=kind===1?5:2;
    for(let j=0;j<n;j++){
      const f=2*j/(n-1)-1;
      const ox=kind===1?45*f:62*f*(1+.052*rank),oy=kind===1?18:-29;
      const ax=ox+(x-ox)*.48+f*16,ay=min(y,oy)-(kind===1?24:57);
      const qx=kind===1?x+f*46:x,qy=kind===1?y+f*f*12:y;

      const bx=(1-p)**2*ox+2*(1-p)*p*ax+p*p*qx,by=(1-p)**2*oy+2*(1-p)*p*ay+p*p*qy;
      const a=Math.atan2((ay-oy)*(1-p)+(qy-ay)*p,(ax-ox)*(1-p)+(qx-ax)*p);
      if(flash>0)burst(ox,oy,flash*(kind===1?.59:.88),f*1.4);
      if(p<1){
        const trail=max(0,p-.29);
        const tx=(1-trail)**2*ox+2*(1-trail)*trail*ax+trail*trail*qx;
        const ty=(1-trail)**2*oy+2*(1-trail)*trail*ay+trail*trail*qy;
        line('#fff5b9c9',kind?2:4,tx,ty,bx,by);
        waxBall(bx,by,a,kind?.63:1.04,kind)
      }
      if(age>.18&&(!kind||j===2)){
        save();g.globalAlpha*=.68*(1-age);smoke(ox+f*age*10,oy-age*20,.25+age*.64,age*f);back()
      }
    }
  }
  if(age>.47){
    let u=(age-.47)/.53;
    if(kind===1)circ(x,y,20+u*77,19+u*58,'#6bf6e42f','#8effd9',3.3*(1-u))
    burst(x,y,sin(u*PI)*.74,u*.8)
  }
}
function flyProp(kind,x,y,a,scale,t){
  save(x,y,scale,scale,a)
  if(kind==='k'||kind==='j')crown(t)
  else if(kind==='f')flowerpot(t)
  else if(kind==='a')shoe(0,0,0,false,t)
  else bowler(0,0,.92)
  back()
}
function popCloud(m,p,showWord=true){
  if(p<.13){
    save(0,29,m.dir*.9,.9);showFood(m.kind,m.phase,p/.13);back();return
  }
  const r=(p-.13)/.87,big=food[m.kind].boss;
  const dust=1-min(1,r*1.9);
  if(r<.47){
    burst(0,-16,1.64*dust,r);
    for(let j=0;j<5;j++){
      const a=j*TAU/5;
      smoke(57*sin(a)*SQ(r),53*cos(a)*SQ(r)-19,1.14*dust,a+r)
    }
  }
  for(let i=0;i<10;i++){
    const a=i*2.4,range=33+(18+(i*29%43))*r;
    const x=cos(a)*range,y=sin(a)*range-37+66*r*r;
    if(i%3===0)star(x,y,(big?16:12)*(1-r)+1,i%2?brass:cream)
    else circ(x,y,5*(1-r),4*(1-r),'#ffb939',ink,1.4,a+3*r)
  }
  if(r<.89){
    const t=r/.89;
    flyProp(m.kind,12+t*54,-41-78*4*t*(1-t)+72*t*t,t*7.9-1,1-.67*t,t*8)
    if(m.kind==='c'){
      save(-69*t,-18-67*4*t*(1-t)+59*t*t,1-.69*t);suitcase(0,0,-t*5);back()
    }
  }
  if(showWord&&big&&r<.81){
    save(0,-21,1,1,-.12);label('PLOPP!',0,0,38,'#ffec9b');back()
  }
  if(r>.23){
    save(-19,-56-46*r)
    save(-15,0,max(.21,Math.abs(cos(9*r))),1);circ(0,0,12,13,brass,ink,2.5);
    star(0,0,8,'#fff09c',null);back();label('+'+m.value,24,1,29,'#ffe97f');back()
  }
}
function drawEffects(v,m,effects){
  const {point,u}=v;
  for(let z of effects){
    if(z.k==='salvo')continue;
    if(z.k==='blast'){const p=point(z.a);rocketBlast(p.x,p.y,u,z.age,z.radius);continue}
    if(z.k==='bolt'||z.k==='flak'){legendEffect(z,v);continue}
    const o=z.age/(z.k==='shot'?shotDuration(z.kind,z.count):z.life),fade=min(1,(1-o)*3.2);
    if(o>=1)continue;
    save();g.globalAlpha=fade;
    if(z.k==='shot'){
      const a=point(z.a),b=point(z.b);
      const len=z.len*dist(a,b)/((dist(z.a,z.b)||1)*u);
      const path=z.ricochet?.map(p=>{const v=point(p);return {x:(v.x-a.x)/(.95*u),y:(v.y-a.y-15*u)/(.95*u)}});
      save(a.x,a.y+15*u,.95*u);shootArt(z.kind,z.rank,z.count,z.age,(b.x-a.x)/(.95*u),(b.y-a.y)/(.95*u),len/.95,path);back()
    }else if(z.k==='broom'){
      for(const road of (m.lv.ports.map(port=>port[0])))for(let j=8;j>=0;j--){
        const s=point(road.at(road.total*(1-clamp(o*1.3-j*.033,0,1))));
        if(!j)broomArt(s.x,s.y,u);else smoke(s.x+(j%3)*u*6,s.y,u*(1.3-j*.12),j)
      }
    }else{
      const s=point(z.a);save(s.x,s.y,u);
      if(z.k==='leak')label('−'+z.hurt+' ♥',0,-32-o*90,44,'#ff7955');
      else if(z.k==='pop')popCloud(z,o);
      else{
        const r=88*SQ(o);
        for(let j=0;j<8;j++){
          const a=j*PI/4+o*.5,x=cos(a)*r,y=sin(a)*r-22;
          if(j%2)star(x,y,(1-o)*15+2,j%3?brass:cream);
          else smoke(x,y+21,.89*(1-o),a)
        }
      }
      back()
    }
    back()
  }
}
function shotDuration(k,n){return k===11?.4:k>8?.48:k===4?.42:k===3&&n%3===0?.37:.225}
function tuft(t){
  circ(0,2,17,7,'#30572580',null);
  save(0,0,1,.8+.11*sin(t*5),.1*sin(t*4));
  d('M-16 0Q-16-9-24-16Q-12-17-7-8Q-12-19-3-30Q2-26 5-11Q11-19 20-20L13 1Q3 6-16 0Z','#7fbc37','#284029',2.4)
  line('#c4dd69',2,-3,-5,-4,-18);back()
}
function shootArt(k,r,n,age,dx,dy,len=330,path=null){
  const progress=age/shotDuration(k,n);if(progress<0||progress>=1)return;
  if(k>8)return supportArt(k,r,progress,dx,dy,path);
  if(k<2){
    save(0,-15/.95,1/.95);volley(dx*.95,dy*.95+15,k,progress,1,r);back();return
  }
  const dir=dx<0?-1:1,angle=Math.atan2(dy,Math.abs(dx)),x=Math.abs(dx),y=dy+pivotY;
  save(0,0,dir,1);
  if(k===2){
    const p=riflePose(angle,age).along(barrelTip,0),end=max(len,Math.hypot(dx,dy));
    const sx=end*cos(angle)-p.x,sy=end*sin(angle)+pivotY-p.y,length=Math.hypot(sx,sy);
    save(p.x,p.y,1,1,Math.atan2(sy,sx));
    const head=min(1,progress*3.1)*length,tail=clamp((progress-.18)*1.48,0,1)*length;
    save();g.globalAlpha*=min(1,(1-progress)*2);
    line('#6c351d',6,tail,0,head,0);line('#ffe174',4,tail,0,head,0);line('#fffde4',2.2,tail,0,head,0);
    if(progress<.38)shine(head,0,15,progress*2);
    for(let i=0;i<5;i++){
      const c=(i+.35)*.179,sign=i%2?-1:1;
      if(c*length<head&&c*length>tail)line('#fff8bb',1.8,length*c,sign*6,length*c+21,sign*(6+4*progress))
    }
    back();
    if(progress<.41)burst(2,0,(1-progress/.41)*1.1,-.09);
    if(progress>.12){
      save();g.globalAlpha*=.78*(1-progress);smoke(12+progress*21,-20*progress,.32+progress*.93,progress);back()
    }
    back()
  }else{
    const mortar=k===4,rope=k===3&&n%3===0,p=min(1,progress*1.4),a=k===6?3+2*r:1;
    for(let j=0;j<a;j++){
      const off=j-(a-1)/2;
      const ox=k===3?(n%2?77:-77):mortar?51:k===5?78:13*off,oy=k===3?-42:mortar?-60:k===5?-19:-31;
      const tx=ox+(x-ox)*p,ty=oy+(y-oy)*p-sin(PI*p)*(mortar?118:k===6?35+off*10:13);
      if(progress<.37)burst(ox,oy,(1-progress/.37)*(k===6?.39:.89));
      if(rope){
        for(const [color,w] of [[ink,6],[brass,3]]){
          curve(color,w,ox,oy,(ox+tx)/2,ty-35*(1-p),tx,ty);circ(tx,ty,24+16*(1-p),23,null,color,w)
        }
      }else if(mortar){
        if(p<1){circ(tx,ty,16,16,'#446038',ink,2.4);save(tx,ty,1,1,p*8);tuft(p);back()}
        else for(let i=-1;i<=1;i++){save(x+i*39,y,1);tuft(age+i);back()}
      }else if(p<1){
        const ax=Math.atan2(ty-oy,tx-ox);
        waxBall(tx,ty,ax,k===6?.44:k===5?.58:.83,k===3?1:0)
      }
    }
    if(progress>.58)burst(x,y,sin(PI*(progress-.58)/.42)*(mortar?1.52:.84),progress)
  }
  back()
}
