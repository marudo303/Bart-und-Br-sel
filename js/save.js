// The browser and the online scoreboard use these same validation and pricing rules.
const Ledger=(()=>{
  const base=[0,0,0,-1,-1,0,-1,-1,-1,-1,-1,-1,-1];
  const gates=[[1,2,14],[1,4,19],[1,8,24],[6,16,30],[11,22,36],[1,5,27],[21,33,45],[41,71],[61,78],[31,43,56],[46,58,68],[51,65,85],[81,91]];
  const fees=[[0,2,4],[0,3,5],[0,4,6],[4,5,6],[5,6,7],[0,3,5],[4,5,7],[10,17],[12,19],[6,7,8],[7,7,8],[6,7,9],[14,22]];
  const fee=(k,r)=>fees[k]?.[r],gate=(k,r=0)=>gates[k]?.[r];
  const perfect=s=>s.story.records.filter(r=>r===3).length;
  const need=(k,r)=>isHero(k)?Math.ceil((gate(k,r)-1)*2/3):0;
  const eligible=(s,k,r)=>ahead(s)>=gate(k,r)&&perfect(s)>=need(k,r);
  const oldBase=[1,1,1,-1,-1,1,-1,-1,-1,-1,-1,-1],oldGate=[1,1,1,6,11,1,16,36,41,21,26,31];
  const oldFee=(k,r)=>isHero(k)?8:oldBase[k]===1?r===1?0:2:[3,2,3][r];
  const score=s=>s.story.records.reduce((a,b)=>a+b,0);
  const ahead=s=>{const i=s.story.records.indexOf(0);return i<0?101:i+1};
  const credits=s=>s.caps.reduce((a,r,k)=>{
    for(let i=base[k]+1;i<=r;i++)a-=s.legacyCaps?.[k]>=i?oldFee(k,i):fee(k,i);return a
  },score(s));
  const blank=()=>({records:Array(100).fill(0),save:null});
  const fresh=()=>({story:{...blank(),difficulty:0,begun:false},caps:base.slice(),
    free:{difficulty:0,slots:[blank(),blank(),blank()]},endless:{difficulty:1,records:{},saves:[null,null,null]}});
  const num=(n,a,b)=>Number.isInteger(n)&&n>=a&&n<=b;
  const name=v=>typeof v==='string'?v.normalize('NFC').trim().replace(/ +/g,' ').slice(0,22):'';
  const named=v=>v&&/^[\p{L}\p{M}\p{N} _.'’\-]{1,22}$/u.test(v);
  function check(s){
    if(!s||!Array.isArray(s.caps)||![12,13].includes(s.caps.length))return false;
    const valid=(r,n,b)=>Array.isArray(r)&&r.length===n&&r.every(x=>num(x,0,b));
    if(!valid(s.story?.records,100,3)||s.story.records.slice(ahead(s)).some(Boolean))return false;
    // Grandfather only valid old purchases at their original prices.
    if(s.caps.length===12){
      s.legacyCaps=s.caps.slice();s.caps.push(-1)
    }
    const l=s.legacyCaps;
    if(l!==undefined&&(!Array.isArray(l)||l.length!==12||!l.every((r,k)=>num(r,oldBase[k],isHero(k)?0:2)&&s.caps[k]>=r&&(r===oldBase[k]||ahead(s)>=oldGate[k]))))return false;
    if(!s.caps.every((r,k)=>num(r,base[k],isHero(k)?1:2)&&(r===base[k]||l?.[k]>=r||eligible(s,k,r)))||credits(s)<0)return false;
    function snap(v,d,mode){
      if(v===null)return true;
      if(v?.edition!==3&&Array.isArray(v?.called)&&v.called.length===2)v.called.push(false);
      if(v?.edition===3&&!num(v.seed,0,4294967295))return false;
      if(!v||!num(v.id,0,99)||v.difficulty!==d||!!v.endless!==(mode===2)||!num(v.wave,0,mode===2?99999:waveTotal(v.id)-1)||
        !num(v.hearts,1,5)||!num(v.kills,0,10000000)||!num(v.gold,0,1000000000)||!Array.isArray(v.towers)||
        !num(v.towers.length,8,24)||!Array.isArray(v.called)||v.called.length!==3||!v.called.every(b=>typeof b==='boolean')||
        (mode===0&&v.id>=ahead(s)))return false;
      const used=new Set();
      for(const row of v.towers){
        if(row===null)continue;
        if(!Array.isArray(row)||row.length!==4)return false;
        const [k,r,age,paid]=row,hero=isHero(k);
        if(!num(k,0,12)||!num(r,0,hero?1:2)||!num(age,0,100000)||!num(paid,0,5000)||(!mode&&s.caps[k]<r))return false;
        if(hero){if(used.has(k)||!v.called[heroKinds.indexOf(k)])return false;used.add(k)}
      }
      return true
    }
    const {story:a,free:b,endless:c}=s;
    return [a,b,c].every(x=>num(x?.difficulty,0,2))&&typeof a.begun==='boolean'&&snap(a.save,a.difficulty,0)&&
      Array.isArray(b.slots)&&b.slots.length===3&&b.slots.every((x,j)=>valid(x?.records,100,3)&&snap(x.save,j,1))&&
      !!c.records&&typeof c.records==='object'&&!Array.isArray(c.records)&&Object.entries(c.records).every(([k,n])=>/^(0|[1-9]\d?)_[012]$/.test(k)&&num(n,0,99999))&&
      Array.isArray(c.saves)&&c.saves.length===3&&c.saves.every((v,j)=>snap(v,j,2))
  }
  return {fresh,check,credits,score,ahead,base,gate,fee,perfect,need,eligible,name,named}
})();
