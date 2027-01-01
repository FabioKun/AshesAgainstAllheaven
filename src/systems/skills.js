// Skill IDs stay compatible with the original TECH catalog. S.tech is the loadout only.
const MASTERY_XP=[0,30,90,210,450];
const IMPRINT={
  buffet:[24,['bird','duck'],['core']], mend:[28,['deer','hare'],['core']],
  screech:[36,['wolf','boar'],['core']], shroud:[48,['snake','boar'],['rcore']],
  chirp:[60,['heaven_peacock'],['rcore','marrow']], dive:[80,['storm_dragon'],['hcore','pflame']],
  art9:[40,['bird','wolf'],['core']], art15:[64,['boar','nine_stripe_tiger'],['rcore']],
  art17:[75,['nine_stripe_tiger'],['marrow']], art18:[80,['snake','heaven_peacock'],['rcore','hcore']],
  art20:[90,['heaven_peacock'],['hcore']], art23:[100,['storm_dragon'],['pflame']]
};
const CATALYST={core:3,rcore:10,hcore:25,marrow:15,pflame:30};
const TEMPERED_ART=[25,26,27,30,31];
const instinctTier=r=>r>=32?4:r>=29?3:r>=22?2:r>=13?1:0;
const PASSIVE=[
  ['pas_bl0_ember','+5% base Attack'],
  ['pas_bl1_ash','+15% Wild Hunt Imprint'],
  ['pas_bl2_crimson','+10% Mastery XP'],
  ['pas_bl3_vermilion','+8% Defense and +3% critical chance'],
  ['pas_bl4_primordial','Survive one lethal hit per fight with 15% Vitality']
];
const activeBlood=i=>S.bl>=i&&S.passives?.includes(PASSIVE[i][0]);
const skillSlots=r=>r>=28?5:r>=22?4:3;
const skillRank=id=>MASTERY_XP.filter(x=>x<=(S.skillXp[id]||0)).length;
const skillPower=id=>(1+.05*(skillRank(id)-1))*(S.skillEvo[id]?1.1:1);
const scalesWithMastery=id=>TECH[id][2]>0||TECH[id][4]==='heal';
const readyToEvolve=id=>scalesWithMastery(id)&&S.learned[id]&&skillRank(id)===5&&!S.skillEvo[id];

function normalizeSkills(s){
  const legacy=s.skillsVersion==null;
  if(!legacy&&s.skillsVersion!==1)throw Error('Unknown skill format');
  for(const key of ['learned','imprint','skillXp','skillEvo']){
    const map=s[key]??{};
    if(typeof map!=='object'||Array.isArray(map))throw Error(key);
    for(const [id,v] of Object.entries(map)){
      if(!Object.hasOwn(TECH,id))throw Error(key);
      if(key==='learned'){
        if(!['Legacy','Jade','Bloodline','Imprint','Tempering'].includes(v))throw Error(key);
      }else if(!Number.isFinite(v)||v<0||v>(key==='skillXp'?450:key==='skillEvo'?1:IMPRINT[id]?.[0]??0))throw Error(key);
    }
    s[key]={...map};
  }
  s.passives??=PASSIVE.slice(0,Math.min(2,s.bl+1)).map(x=>x[0]);
  if(!Array.isArray(s.passives)||s.passives.some(id=>!PASSIVE.some(p=>p[0]===id)))throw Error('passives');
  s.passives=[...new Set(s.passives)].filter(id=>PASSIVE.findIndex(p=>p[0]===id)<=s.bl).slice(0,2);
  // Only legacy saves treated a realm reward as proof of skill ownership.
  for(const id of Object.keys(TECH)){
    if(s.tech.includes(id)||(legacy&&TECH[id][6]!=null&&s.got2?.[TECH[id][6]])){
      s.learned[id]??='Legacy';
      if(IMPRINT[id])s.imprint[id]=IMPRINT[id][0];
      s.skillXp[id]??=0;
    }
  }
  s.tech=[...new Set(s.tech)].slice(0,skillSlots(s.r));
  if(!readySelection(s))delete s.evolveNext;
  s.skillsVersion=1;
  return s;
}
function readySelection(s){
  const id=s.evolveNext;
  return typeof id==='string'&&Object.hasOwn(s.learned,id)&&scalesWithMastery(id)&&s.skillXp[id]===450&&!s.skillEvo[id];
}
function learnSkill(id,origin){
  if(S.learned[id])return;
  S.learned[id]=origin;
  S.skillXp[id]=0;
  if(IMPRINT[id])S.imprint[id]=IMPRINT[id][0];
  if(S.tech.length<slots())S.tech.push(id);
}
function refreshSkills(tempering=false){
  S.tech=S.tech.slice(0,slots());
  for(const [id,t] of Object.entries(TECH)){
    const r=t[6];
    if(S.learned[id]||(r!=null&&!S.got2?.[r]))continue;
    if(IMPRINT[id]){
      if(S.imprint[id]>=IMPRINT[id][0])learnSkill(id,'Imprint');
    }else if(TEMPERED_ART.includes(r)){
      if(tempering&&S.r>=r)learnSkill(id,'Tempering');
    }else if(S.bl>=instinctTier(r))learnSkill(id,'Bloodline');
  }
}
function temperSkills(){
  refreshSkills(true);
  if(readySelection(S)){
    S.skillEvo[S.evolveNext]=1;
    float(TECH[S.evolveNext][0]+' evolved!');
    delete S.evolveNext;
  }
}
function actionEvolve(id){
  if(!readyToEvolve(id))return;
  if(S.evolveNext===id)delete S.evolveNext;
  else S.evolveNext=id;
}
function actionPassive(id){
  if(!PASSIVE.some(([key],i)=>key===id&&i<=S.bl))return;
  if(S.passives.includes(id))S.passives=S.passives.filter(k=>k!==id);
  else if(S.passives.length<2)S.passives.push(id);
}
function canImprint(id,k){
  return IMPRINT[id]?.[2].includes(k)&&!S.learned[id]&&(S.imprint[id]||0)<IMPRINT[id][0];
}
function addImprint(id,points){
  if(!S.learned[id])S.imprint[id]=Math.min(IMPRINT[id][0],Math.round(((S.imprint[id]||0)+points)*100)/100);
}
function actionImprint(arg){
  const [id,k]=arg.split(',');
  if(!['core','marrow','pflame'].includes(k)||!canImprint(id,k)||m(k)<1)return;
  S.mats[k]--;
  addImprint(id,CATALYST[k]);
  refreshSkills();
}
function absorbImprint(k){
  if(!['rcore','hcore'].includes(k))return;
  const id=Object.keys(IMPRINT).find(id=>canImprint(id,k));
  if(id){
    addImprint(id,CATALYST[k]);
    refreshSkills();
    float('Imprint · '+TECH[id][0]);
  }
}
function huntImprints(){
  const kills=[];
  let done=false;
  return {
    kill(beast,superBeast){if(!done)kills.push([beast,superBeast?20:4])},
    finish(){
      if(done)return false;
      done=true;
      for(const [beast,points] of kills)for(const [id,[,targets]] of Object.entries(IMPRINT)){
        if(targets.includes(beast))addImprint(id,points*(activeBlood(1)?1.15:1));
      }
      refreshSkills();
      return true;
    }
  };
}

// A single encounter owns cooldowns, control immunity and uncommitted XP in both modes.
function skillEncounter(level,island=false){
  const cd={},uses={},pending={};
  let immunity=0,spent=false,finished=false,weak=1,enraged=false;
  return {
    cd,
    cast(id,t){
      if(finished||cd[id])return null;
      for(const k in cd)if(cd[k])cd[k]--;
      if(t)cd[id]=t[3];
      const effect=t?.[4],stun=effect==='stun'&&!immunity;
      immunity=stun?3:Math.max(0,immunity-1);
      if(effect==='weak')weak=island?.75:.7;
      const trained=Object.hasOwn(TECH,id)&&S.tech.includes(id);
      const power=trained?skillPower(id):1;
      const heal=effect==='heal'?Math.min(island?.45:.7,(island?.3:.5)*power):0;
      let counted=false;
      return {stun,power,heal,credit(quality=1){
        if(counted||finished||!trained||(!island&&level<Math.max(0,S.r-3)))return;
        counted=true;
        const limit=['heal','block'].includes(effect)?2:5;
        if((uses[id]||0)>=limit)return;
        uses[id]=(uses[id]||0)+1;
        const weight=island?[.5,1,1.5][quality]:1;
        pending[id]=(pending[id]||0)+Math.max(1,t[3])*weight*(activeBlood(2)?1.1:1);
      }};
    },
    enrage(){if(enraged)return false;enraged=true;return true},
    enemyPower(){return weak*(enraged?1.35:1)},
    survive(hp,full){
      if(hp<=0&&!spent&&activeBlood(4)){spent=true;return full*.15}
      return hp;
    },
    finish(won){
      if(finished)return;
      finished=true;
      if(won)for(const [id,xp] of Object.entries(pending))
        S.skillXp[id]=Math.min(450,Math.round(((S.skillXp[id]||0)+xp)*100)/100);
    }
  };
}
