// The browser and the online scoreboard use these same validation and pricing rules.
const Ledger=(()=>{
  const base=[1,1,1,-1,-1,1,-1,-1,-1,-1,-1,-1],gate=[1,1,1,6,11,1,16,36,41,21,26,31];
  const fee=(kind,r)=>kind===7||kind===8?8:base[kind]===1?2:[3,2,3][r];
  const score=s=>s.story.records.reduce((a,b)=>a+b,0);
  const ahead=s=>{const i=s.story.records.indexOf(0);return i<0?101:i+1};
  const credits=s=>s.caps.reduce((a,r,k)=>{
    for(let i=base[k]+1;i<=r;i++)a-=fee(k,i);return a
  },score(s));
  const blank=()=>({records:Array(100).fill(0),save:null});
  const fresh=()=>({story:{...blank(),difficulty:0,begun:false},caps:base.slice(),
    free:{difficulty:0,slots:[blank(),blank(),blank()]},endless:{difficulty:1,records:{},saves:[null,null,null]}});
  const num=(n,a,b)=>Number.isInteger(n)&&n>=a&&n<=b;
  const name=v=>typeof v==='string'?v.normalize('NFC').trim().replace(/ +/g,' ').slice(0,22):'';
  const named=v=>v&&/^[\p{L}\p{M}\p{N} _.'’\-]{1,22}$/u.test(v);
  function check(s){
    if(!s||!Array.isArray(s.caps)||s.caps.length!==12)return false;
    const valid=(r,n,b)=>Array.isArray(r)&&r.length===n&&r.every(x=>num(x,0,b));
    if(!valid(s.story?.records,100,3)||s.story.records.slice(ahead(s)).some(Boolean))return false;
    if(!s.caps.every((r,k)=>num(r,base[k],k===7||k===8?0:2)&&(r===base[k]||ahead(s)>=gate[k]))||credits(s)<0)return false;
    function snap(v,d,mode){
      if(v===null)return true;
      if(!v||!num(v.id,0,99)||v.difficulty!==d||!!v.endless!==(mode===2)||!num(v.wave,0,mode===2?99999:[4,5,6,7,9][v.id%5])||
        !num(v.hearts,1,5)||!num(v.kills,0,10000000)||!num(v.gold,0,1000000000)||!Array.isArray(v.towers)||
        !num(v.towers.length,8,16)||!Array.isArray(v.called)||v.called.length!==2||!v.called.every(b=>typeof b==='boolean')||
        (mode===0&&v.id>=ahead(s)))return false;
      const used=new Set();
      for(const row of v.towers){
        if(row===null)continue;
        if(!Array.isArray(row)||row.length!==4)return false;
        const [k,r,age,paid]=row,hero=k===7||k===8;
        if(!num(k,0,11)||!num(r,0,hero?0:2)||!num(age,0,100000)||!num(paid,0,5000)||(!mode&&s.caps[k]<r))return false;
        if(hero){if(used.has(k)||!v.called[k-7])return false;used.add(k)}
      }
      return true
    }
    const {story:a,free:b,endless:c}=s;
    return [a,b,c].every(x=>num(x?.difficulty,0,2))&&typeof a.begun==='boolean'&&snap(a.save,a.difficulty,0)&&
      Array.isArray(b.slots)&&b.slots.length===3&&b.slots.every((x,j)=>valid(x?.records,100,3)&&snap(x.save,j,1))&&
      !!c.records&&typeof c.records==='object'&&!Array.isArray(c.records)&&Object.entries(c.records).every(([k,n])=>/^(0|[1-9]\d?)_[012]$/.test(k)&&num(n,0,99999))&&
      Array.isArray(c.saves)&&c.saves.length===3&&c.saves.every((v,j)=>snap(v,j,2))
  }
  return {fresh,check,credits,score,ahead,base,gate,fee,name,named}
})();
