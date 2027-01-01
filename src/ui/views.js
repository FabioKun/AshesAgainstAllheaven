// Screen rendering and screen registry.

const baseCultivationView=()=>goal()+card('Cultivation',`<small>${fmt(rate())} Qi per second${S.fq?`, ${S.fq} Foundation ×${S.fm}`:''}</small>${btn('med','Circulate Qi')}${btn('tip:qi','?')}${S.r<32?btn('brk',TRIB.includes(S.r+1)?'Face tribulation':'Break through',S.q<cost()):(S.won?btn('sky','Fly to the next sky'):btn('defy','Defy Allheaven'))}${btn('useqi',`Swallow Qi Pill (${S.pills.qi})`,!S.pills.qi)}${S.bl>1?btn('surge','Flame Surge'):''}`)+blood();

const gatheringView=()=>Object.entries(ACT).map(([k,a])=>{const w=S.work[k];if(cleared()<LOCK[k])return card(a[0],`<small>Opens after Chapter ${LOCK[k]}.</small>`);return card(a[0],`<small>${MAT[a[1]]} ${m(a[1])}, ${MAT[a[2]]} ${m(a[2])}. Worker: ${w?w=='me'?'you':PET[w][0]:'none'}</small><div class="bar"><i id="p_${k}"></i></div>${btn('me:'+k,'Go yourself',w=='me')}${btn('send:'+k,'Send a pet',!Object.keys(S.pets).some(p=>!Object.values(S.work).includes(p)))}${w?btn('stop:'+k,'Stop'):''}`)}).join('')+`<h2>Alchemy</h2>`+Object.entries(PILL).map(([k,p])=>card(`${p[0]} (${S.pills[k]})`,`<small>${p[2]}. Needs ${list(p[1])}</small>${btn('ref:'+k,'Refine',!has(p[1]))}${S.gf.mirror?btn('dup:'+k,'Mirror +1'):''}`)).join('')+(S.gf.mirror?card('Mirror herbs',`<small>${jf(200*jmul())} per use, +5</small>${btn('dup:grass','Spirit Grass')}${btn('dup:lotus','Blood Lotus')}`):'');

const viewPet=()=>`<h2>Golden Fingers</h2>`+(Object.keys(S.gf).map(k=>card(GF[k][0],GF[k][1])).join('')||'<small>None yet. Fate may find you while gathering, or in the Ancient Trial.</small>')+card('Ancient Trial',S.r<19?'<small>Opens at Nascent Soul.</small>':`<small>A brutal 20 second tribulation. Entry: 1K Spirit Jade.</small>${btn('trial','Enter trial',S.j<1000||Object.keys(S.gf).length>2)}`)+`<h2>Spirit Pets (${Object.keys(S.pets).length}/7)</h2><small>Two can be equipped. Find them by hunting, fishing, trading and friendship.</small>`+Object.entries(PET).map(([k,p])=>{const o=S.pets[k];return o?card(`${p[0]}, level ${o.l}${'★'.repeat(o.e)}`,`${petIcon(k)}<small>Boosts ${p[1]} by ${Math.round(p[2]*o.l*(1+.5*o.e)*100)}% when equipped. Evolve: ${o.e<2?list({core:10*(o.e+1),pelt:4*(o.e+1)}):'complete'}</small>${btn('equip:'+k,S.on.includes(k)?'Unequip':'Equip')}${btn('feed:'+k,`Feed (${S.pills.treat})`,!S.pills.treat||o.l>=5*(o.e+1))}${o.e<2?btn('evo:'+k,'Evolve',!has({core:10*(o.e+1),pelt:4*(o.e+1)})):''}`):card('Unknown spirit',`<small>${p[3]}</small>`)}).join('');

const nirvanaAndSavesView=()=>btn('intro','Replay introduction')+card('Nirvana',`<small>${S.r<13?'Requires Foundation Establishment.':'Your current realm is ready to burn.'}</small>${btn('nirv','Enter Nirvana',S.r<13)}`)+'<h2>Dao Talents</h2>'+Object.entries(TAL).map(([k,t])=>card(`${t[0]}, rank ${tal(k)}`,`<small>${t[1]} per rank</small>${btn('tal:'+k,`${3*(tal(k)+1)} Flames`,S.f<3*(tal(k)+1))}`)).join('')+'<h2>Allheaven</h2>'+STORY.slice(0,S.story+1).map(s=>card(s[1],s[2])).join('')+card('Save',`<textarea id="save" aria-label="Save string"></textarea>${btn('exp','Export')}${btn('imp','Import')}${btn('wipe','Erase save')}`);

const fateDetails=()=>{const c=S.ch;if(!c)return'';const n=5*(S.temper+1),tc={pelt:n,iron:n},ec={[EL[c.el][3]]:8*(S.elv+1)};
return card(esc(c.name),`<small>${c.g}, ${ORIGIN[c.o][0]}. Age ${S.age|0} of ${life()} lifespan${S.age>life()?'. Lifespan exhausted: Qi halved until you break through or enter Nirvana':''}.</small>${sheet(c)}${btn('reforge','Reforge fate, 10 Flames',S.f<10)}`)+
card(`Body tempering ${S.temper}/10`,`<small>+2% Qi, +3% defense each. ${S.temper<10?list(tc):'Complete'}</small>${btn('temper','Temper',S.temper>9||!has(tc))}`)+
card(`${EL[c.el][0]} attunement ${S.elv}/10`,`<small>Strengthens your element. Takes 25% less from ${EL[BEAT[c.el]][0]} tribulations. ${S.elv<10?list(ec):'Complete'}</small>${btn('attune','Attune',S.elv>9||!has(ec))}`)+
card(`${currencyIcon('seals')}Phoenix Altar, ${S.seals} Fate Seals`,`<small>SSR 2%, SR 13%. SSR odds rise after 50 pulls, guaranteed at 70 (now ${S.pity}). Ten pulls include SR or better. Seals come from breakthroughs, Nirvana and secret realms.</small>${btn('p1','Pull 1',S.seals<1)}${btn('p10','Pull 10',S.seals<10)}${btn('buyseal','Seal for '+fmt(500*jmul())+' Jade',S.j<500*jmul())}<small>${Object.entries(S.relics).map(([k,v])=>RELIC[k][0]+' '+'★'.repeat(v)+' (+'+Math.round(RELIC[k][2]*v*100)+'% '+RELIC[k][1]+')').join('<br>')}</small>`)+
'<h2>Secret realms</h2>'+Object.entries(SECRET).map(([k,s])=>{if(!S.found[k])return card('Undiscovered',`<small>${s[3]} Hold ${list(s[2])} when you break through.</small>`);const w=Math.ceil(((S.cd[k]||0)-Date.now())/6e4);return card(s[0],`<small>${w>0?`Reopens in ${w} min`:'Safe path, or a 50% chance of triple rewards'}</small>${btn('safe:'+k,'Safe path',w>0)}${btn('risk:'+k,'Risky path',w>0)}`)}).join('')};

const viewStats=()=>{const p=st();return card('Stats',`<p>Vitality ${fmt(p.hp)}<br>Attack ${fmt(p.atk)}<br>Defense ×${p.def.toFixed(2)}<br>Speed ×${p.spd.toFixed(2)}<br>Critical ${Math.round(p.crit*100)}%<br>Qi per second ${fmt(rate())}<br>Jade bonus ×${jmul().toFixed(1)}<br>Deaths ${S.deaths||0}</p>`)};

const fateWithAppearance=()=>fateDetails()+card('Appearance',btn('look','Change look'));

const viewFate=()=>card(`${currencyIcon('crystals')}Roll Crystals: ${S.crystals}`,`<small>Unused reroll points become crystals. Spend them to reroll, or add them to a Flame reforge.</small>${btn('crystal','Reroll with crystals',!S.crystals)}`)+fateWithAppearance();

const viewFeats=()=>'<h2>Feats</h2>'+SAGA.map((c,i)=>i<(S.chap||0)?'':card('Limited: '+c[5],`<small>${c[2]}: ${c[6]} on the winning battle. Lost if you clear the chapter without it.</small>`)).slice(S.chap||0,(S.chap||0)+1).join('')+['Dao','Combat','Life'].map(c=>btn('cat:'+c,c,cat==c)).join('')+shown().filter(f=>f[0]==cat).map(f=>{const ts=tiers(f),k=+S.claimed[f[1]]||0,done=k>=ts.length,t=ts[Math.min(k,ts.length-1)],v=f[4]();return card(f[2]+(ts.length>1?`, tier ${Math.min(k+1,ts.length)} of ${ts.length}`:''),`<small>${ts.length>1?f[3].replace(/[\d,]+/,t):f[3]} (${Math.min(v,t)}/${t}). ${HINT[f[1]]||''}</small>${done?'<b>Complete</b>':`<small>Reward: ${f[6]*(k+1)} Seals, ${f[7]*(k+1)} Crystals</small>`+btn('claim:'+f[1],'Claim',v<t)}`)}).join('');

const characterInfoView=()=>{const c=S.ch,o=ORIGIN[c.o];return card(esc(c.name),`<small>${c.g}. ${o[0]}: +${o[1]}, -${o[3]}. ${o[5]}</small>${sheetF(c)}<p>${NAMES[S.r]}${S.fq?', '+S.fq+' Foundation':''}<br>${BL[S.bl]} bloodline<br>Age ${S.age|0} of ${life()}<br>${S.sect==null?'No sect':SECT[S.sect][0]+', '+RANK[rank()]}<br>${S.demon?'Marked by the demonic path<br>':''}Deaths ${S.deaths||0}<br>Pets: ${S.on.map(p=>PET[p][0]).join(', ')||'none equipped'}</p>`)+card('What each realm gives','<small>Every level: +22% base Qi, +20% combat Vitality and Attack, more Jade from work.<br><br>Foundation: Nirvana, permanent-this-life quality bonus.<br>Core Formation: longer lifespan (500).<br>Nascent Soul: Ancient Trial, Heaven-Grade Cores.<br>First Severing: Roc boss, fourth technique slot.<br>Each Severing: your chosen +20% Qi, Jade or defense.<br>Transcendence: Defy Allheaven.</small>')+card('What each bloodline gives','<small>Every stage: +50% Qi, +20% defense, +15% Vitality, +25% Attack and a larger phoenix.<br><br>Mortal Ash: the first stage bonus.<br>Crimson Feather: Flame Surge.<br>Nine-Heavens Vermilion: Phoenix Hatchling, Void plumage.<br>Primordial Phoenix: the final form.</small>')};

const mainStoryView=()=>'<h2>Main story</h2>'+card('Chapter 1: Breakfast',btn('intro','Play scene'))+BOOK.map((c,i)=>{const k=i+2,d=cleared();if(k>d+1)return card('Chapter '+k,'<small>Finish the chapter before it.</small>');const bl=c.bl||0,shut=k>d&&(S.r<c.r||S.bl<bl);return card(`Chapter ${k}: ${c.t}`,`<small>${k<=d?'Cleared.':'Needs '+NAMES[c.r]+(bl?' and the '+BL[bl]+' bloodline':'')+'.'}</small>${btn('play:'+k,k<=d?'Replay':'Play',shut)}`)}).join('')+card('The Revenge Feast',`<small>${S.r<13?'Return at Foundation Establishment.':S.clue?'You know its weak wing.':'Time to eat.'}</small>${btn('feast','Go back to the nest',S.r<13)}`);

const viewLore=()=>nirvanaAndSavesView()+card('Admin mode',S.admin?`<small>On. Testing changes are saved. Restore returns to your save from before admin mode.</small>${btn('all','Unlock everything')}${btn('up','Realm +1')}${btn('down','Realm −1')}${btn('fill','Fill Qi')}${btn('rich','Add resources')}${btn('restore','Restore normal save')}`:btn('admin','Turn on admin mode'));

const viewAct=()=>card('Play, stage '+stg()+' of 7',Object.entries(ACT).map(([k,a])=>{const wt=Math.ceil(((S.cd['g_'+k]||0)-Date.now())/1000),shut=cleared()<LOCK[k],cool=wt>0&&!S.admin;return btn('mini:'+k,shut?`${a[0]}: Ch. ${LOCK[k]}`:cool?`${a[0]}: ${wt}s`:a[0],shut||cool)}).join(''))+card('Combat',`${btn('hunt','Hunt a beast')}${S.r>=22?btn('roc','Challenge the Roc'):''}`)+card('Sealed Island',cleared()>=3?`<small>Explore tile by tile.</small>${btn('tab:isle','Set foot on the island')}`:'<small>Opens after Chapter 3.</small>')+gatheringView();

const islandLabels=['Open path','Treasure chest','Island Fiend','Chained spirit cage','Jade and crystal deposit','Impassable rock','Island Dragon','Cage key','Healing hot spring','Soul-Unbinding Talon scroll'];
function islandSprite(k){
  if(!Number.isInteger(k)||!islandLabels[k])return '';
  return `<img class="island-sprite" src="assets/island/tiles/tile_0${k}.webp" width="36" height="36" alt="${islandLabels[k]}" title="${islandLabels[k]}" draggable="false">`;
}

function islandTile(I,k,i){
  const here=i===I.pos,claimed=I.c[i],boss=k===6&&!claimed,entrance=i===50;
  const label=entrance?'Entrance':claimed?'Cleared':islandLabels[k];
  const state=here?'here':claimed?'cleared':k!==5&&adj(i,I.pos)?'reachable':'';
  const marker=here?`<svg class="${hopped?'hop':''}" viewBox="-90 -80 180 190" width="38" height="38">${bird(dl(),S.bl,0)}</svg>`:claimed?'':islandSprite(k);
  return `<button data-a="step:${i}" class="${state}${boss?' boss':''}" aria-label="${here?'Phoenix · ':''}${boss?'Boss · ':''}${label}">${marker}${boss?'<b>BOSS</b>':entrance&&!here?'<b>START</b>':''}</button>`;
}

const viewIsle=()=>{
  const I=isle();
  return `<h2>Sealed Island ${I.n}</h2>
  <p>Moves <b>${I.moves}</b> · Vitality ${Math.round(I.hp*100)}% · Keys ${I.keys}${S.unbind?' · Soul-Unbinding learned':''}</p>
  <div class="island-grid">${I.t.map((k,i)=>islandTile(I,k,i)).join('')}</div>
  <div class="island-controls"><span>↑ Island Dragon · top row</span>${btn('quit','Return to entrance')}</div>
  ${S.r<=11&&!S.door&&!S.pill?'<small><b>Rumour:</b> a dragon felled swiftly, by a bird still mostly unhurt, gives up its marrow. (9 turns, half Vitality.)</small>':''}<small>Move to a neighbouring tile. New tiles cost one move. Empty paths give no loot. Defeat a fiend for four moves. Cages need a key or a hidden art.</small>`;
};


const viewInv=()=>{const own=Object.keys(ICO).filter(k=>qty(k)>0);return'<h2>Bag</h2><div style="display:grid;grid-template-columns:repeat(5,1fr);gap:5px">'+Array.from({length:Math.max(25,Math.ceil(own.length/5)*5)},(_,i)=>{const k=own[i];return k?`<button data-a="item:${k}" aria-label="${iname(k)}" style="margin:0;padding:0;height:66px;font-size:28px;background:var(--c);color:var(--i);border:2px solid #8886">${itemIcon(k)}<span style="position:absolute;right:3px;bottom:1px;font-size:13px">${fmt(qty(k))}</span></button>`:'<div style="height:66px;border:2px dashed #8885"></div>'}).join('')+'</div>'};

const infoWithFinger=()=>{const f=FINGER[S.finger];return card('Golden Finger',f?`<b>${f[0]}</b><small>${f[3]}</small>`:'<small>Something sleeps inside you. Clear Chapter 3.</small>')+characterInfoView()};

const relationshipsView=()=>'<h2>People</h2>'+Object.entries(LINE).map(([id,L])=>{const a=S.aff[id];if(a===undefined)return card('???',`<small>Someone you have not met (${L.role.toLowerCase()}).</small>`);const i=(S.ql||{})[id]||0,h=Math.max(0,Math.min(5,Math.floor(a/10)));return card(`${NPC[id][0]} ${S.fav==id?'★':''}`,`<small>${L.role}. ${'♥'.repeat(h)}${'♡'.repeat(5-h)} ${a<0?'Hostile':['Stranger','Acquaintance','Friendly','Trusted','Close','Family'][h]} (${a})</small><p>${L.desc}</p><small>Tip: ${L.hint} Finished quest line: +15% ${L.perk}, doubled for your favourite.</small>${L.steps.map((s,k)=>`<small>${k<i?'✔':k==i?'▶':'🔒'} ${k<=i?s[0]:'???'}</small>`).join('')}${i<3?btn('line:'+id,'Complete step',!L.steps[i][1]()):''}${S.fav==id?btn('visit:'+id,'Visit (hourly gift)',Date.now()<(S.cd.visit||0)):btn('fav:'+id,'Make favourite')}`)}).join('')+OTHERS.filter(o=>cleared()>=o[1]).map(o=>card(o[0],`<p>${o[2]}</p><small>Status: ${o[0]=='The Enormous Bird'&&S.feast?'Eaten. Delicious.':o[0]=='One-Eared Fox'?(S.ally?'Your ally':'No friend of yours'):o[3]}<br>Tip: ${o[4]}</small>`)).join('');

const viewGear=()=>{const eq=worn(),grid=c=>`<div style="display:grid;grid-template-columns:repeat(${c},1fr);gap:5px">`;return'<h2>Equipment</h2>'+grid(3)+SLOT.map((s,k)=>tile(eq.find(x=>GEAR[x.i].slot==k),s[0])).join('')+'</div><small>'+(SETS.map((s,n)=>setCount(n)>1?`${s[0]}: ${setCount(n)}/6`:'').filter(Boolean).join(' · ')||'Wear two pieces of one set for a bonus.')+'</small>'+btn('draw:1','Forge 1 (800 Jade)',S.j<800)+btn('draw:10','Forge 10 (8K)',S.j<8000)+btn('codex','Compendium')+`<h3>Stored ${(S.gear||[]).length}/60</h3>`+grid(5)+(S.gear||[]).filter(x=>!eq.includes(x)).sort((a,b)=>GEAR[b.i].g-GEAR[a.i].g||b.r-a.r).map(x=>tile(x)).join('')+'</div>'};

const peopleWithCompanions=()=>relationshipsView()+'<h2>Dao companions</h2>'+(!grown()?'<small>For grown phoenixes: age 18 and Foundation Establishment. Vows made before a Nirvana wait until you are grown again.</small>':MATE.map((c,i)=>{const b=bond(i);return card(`${c[2]} ${c[0]}`,`<small>${c[1]}. Perk: +${Math.round(c[4]*100)}% ${c[3]}. Bond ${'♥'.repeat(b)}${'♡'.repeat(3-b)}</small>${b?`<p>${c[5+b]}</p>`:''}${b<3?btn('court:'+i,b<2?`Offer ${need(i)} ${MAT[c[5]]} (${m(c[5])})`:`Swear the Dao vow (${fmt(need(i))} Jade)`,!ready(i)):''}`)}).join(''));

const viewBoard=()=>{if(S.sect==null)return V.npc();posts();return`<h2>Mission board</h2><small>Postings come and go. Check back.</small>`+(S.posts.map(x=>card(x.name,`<small>${MIS[x.t][1]}${x.t=='haul'?` Needs 10 ${MAT[x.k]} (${m(x.k)}).`:''} Gone in ${Math.ceil((x.until-Date.now())/MIN)} min.</small>${btn('take:'+x.id,'Accept')}`)).join('')||'<p>The board is bare.</p>')+btn('tab:npc','Back to the sect')};

const sectView=()=>{requests();let h=msg?card('News',msg):'';if(S.sect==null)h+='<h2>Sects</h2>'+SECT.map((s,i)=>{const no=S.demon&&s[1]=='righteous';return card(`${'★'.repeat(REQ[i][0])} ${s[0]}`,`<small>${s[1]}. ${Object.entries(s[2]).map(([k,v])=>(v>0?'+':'')+Math.round(v*100)+'% '+k).join(', ')}. Requires: ${REQ[i][1]}</small>${btn('join:'+i,no?'Refuses demons':'Join',no||!REQ[i][2]())}`)}).join('');else h+=`<h2>${SECT[S.sect][0]}</h2><small>${RANK[rank()]}, ${S.contrib} contribution</small>${btn('tab:board','Walk to the mission board')}${btn('defect','Defect')}`+who('s'+S.sect+'0')+who('s'+S.sect+'1');return h+'<h2>Acquaintances</h2>'+(['gu','wang','fat','xu'].filter(i=>S.aff[i]!==undefined).map(who).join('')||'<small>Nobody yet. Paths cross while you cultivate.</small>')};

const viewCult=()=>baseCultivationView().replace(goal(),'');

const viewStory=()=>(S.thirteen?card('Secret Chapter: The Thirteenth Breath',btn('breath','Watch')):'')+mainStoryView();

let artFilter='All',artFocus='',fromSlot=false;
function actionArtFilter(key){
  if(['All','Learned','Available','Locked'].includes(key)){artFilter=key;artFocus=''}
}
function actionArtFocus(id){
  const slot=id.startsWith('slot-');
  if(slot)id=id.slice(5);
  if(!Object.hasOwn(TECH,id))return;
  artFocus=artFocus===id&&fromSlot===slot?'':id;
  fromSlot=slot;
}
function artGroup(id){
  if(S.learned[id])return 'Learned';
  const [,,items]=IMPRINT[id]||[];
  const cost=TECH[id][1];
  return (cost&&S.j>=cost)||(items?.some(k=>m(k)>0&&canImprint(id,k)&&
    (!['rcore','hcore'].includes(k)||Object.keys(IMPRINT).find(x=>canImprint(x,k))===id)))?'Available':'Locked';
}
function artRow(id){
  const [name,,,,,,r]=TECH[id],known=S.learned[id],rank=skillRank(id);
  const target=known?(MASTERY_XP[rank]||450):IMPRINT[id]?.[0];
  const points=(known?S.skillXp[id]:S.imprint[id])||0;
  const text=known?'Rank '+rank+(S.skillEvo[id]?' · Evolved':S.evolveNext===id?' · Selected':''):
    target?'Imprint '+Math.floor(100*points/target)+'%':TEMPERED_ART.includes(r)?'Tempering':'Bloodline';
  const bar=target?`<progress value="${points}" max="${target}" aria-label="${known?'Mastery':'Imprint'}"></progress>`:'';
  return `<button class="art-row" data-a="artFocus:${id}" aria-expanded="${artFocus===id&&!fromSlot}">
    <span class="art-mark" aria-hidden="true">${S.tech.includes(id)?'◆':(''+name.split(' ').map(w=>w[0]).slice(0,2).join(''))}</span>
    <span>${name}<small>${text}${S.tech.includes(id)?' · Equipped':''}</small>${bar}</span>
    <span aria-hidden="true">${artFocus===id&&!fromSlot?'−':'+'}</span></button>`;
}

function viewTech(){
  const full=S.tech.length>=slots();
  const header=card('Equipped techniques · '+S.tech.length+'/'+slots(),
    '<small>True Phoenix Flame is innate. Slots open at First Severing and False Immortal. Unequip freely. Jade purchases are permanent.</small>'+
    '<div class="art-slots">'+Array.from({length:slots()},(_,i)=>{
      const id=S.tech[i];
      return id?btn('artFocus:slot-'+id,TECH[id][0]+' · Rank '+skillRank(id)):'<span>Empty</span>';
    }).join('')+'</div>');
  const blood=card('Bloodline passives · '+S.passives.length+'/2',PASSIVE.map(([id,text],i)=>{
    const on=S.passives.includes(id);
    return '<p><b>'+BL[i]+'</b> · '+text+'</p>'+(S.bl<i?'<small>Requires '+BL[i]+'</small>':
      btn('passive:'+id,on?'Deactivate':'Activate',!on&&S.passives.length>=2));
  }).join(''));
  function technique(id){
    const [name,price,,cd,,desc,r]=TECH[id],known=S.learned[id],equipped=S.tech.includes(id);
    const gate=r!=null&&!S.got2?.[r]?' · Reach '+NAMES[r]:'';
    let body='<small>'+desc+' · Cooldown '+cd+'</small>';
    if(known){
      const rank=skillRank(id),xp=S.skillXp[id]||0;
      body+='<p>Origin · '+known+' · Rank '+rank+(S.skillEvo[id]?' · Evolved':'')+'</p>'+
        '<small>'+(rank<5?xp+' / '+MASTERY_XP[rank]+' XP · ':'')+(scalesWithMastery(id)?'+'+Math.round((skillPower(id)-1)*100)+'% damage or healing':'Block stays fixed · no evolution bonus')+'</small>';
      if(readyToEvolve(id))body+=btn('evolve:'+id,S.evolveNext===id?'Selected · Cancel evolution':'Select for next evolution');
      if(equipped)body+=btn('unlearn:'+id,'Unequip free');else body+=btn('learn:'+id,full?'All slots filled':'Equip',full);
    }else if(IMPRINT[id]){
      const [need,targets,items]=IMPRINT[id],points=S.imprint[id]||0;
      body+='<p>Imprint · '+points+' / '+need+gate+'</p><progress style="width:100%" value="'+points+'" max="'+need+'"></progress>'+
        '<small>Wild Hunt · '+targets.join(' or ').replaceAll('_',' ')+'</small>';
      if(points<need)for(const k of items){
        if(['rcore','hcore'].includes(k)){
          const next=Object.keys(IMPRINT).find(key=>canImprint(key,k));
          body+='<p><small>Absorb '+MAT[k]+' in Bag (+'+CATALYST[k]+'). Next · '+TECH[next][0]+'</small></p>';
        }else body+=btn('imprint:'+id+','+k,'Feed 1 '+MAT[k]+' (+'+CATALYST[k]+')',m(k)<1);
      }
      if(price)body+=btn('learn:'+id,'Buy for '+fmt(price)+' Jade',S.j<price);
    }else if(TEMPERED_ART.includes(r)){
      body+='<p>Tempering · Win a breakthrough tribulation or defeat the Island Dragon at '+NAMES[r]+' or higher.</p>';
    }else body+='<p>Bloodline instinct · '+BL[instinctTier(r)]+gate+'</p>';
    return card((equipped?'◆ ':'')+name,body);
  }
  const ids=Object.keys(TECH);
  const shown=ids.filter(id=>artFilter==='All'||artGroup(id)===artFilter);
  const filters=['All','Learned','Available','Locked'].map(key=>
    `<button data-a="artFilter:${key}" aria-pressed="${artFilter===key}">${key}</button>`).join('');
  const list=shown.map(id=>artRow(id)+(artFocus===id&&!fromSlot?technique(id):'')).join('');
  return '<section class="arts">'+header+(artFocus&&fromSlot?technique(artFocus):'')+
    '<details class="art-blood"><summary>Bloodline passives · '+S.passives.length+'/2</summary>'+blood+'</details>'+
    '<div class="art-filters">'+filters+'</div>'+
    (artFilter==='Available'?'<small>Affordable now or ready for a material you own. Some arts also require a realm milestone.</small>':'')+
    (list||'<p>No matching techniques. Try All.</p>')+
    '<details><summary>How to progress</summary><p>Finish Wild Hunt rounds for Imprint. Bag absorption advances the first unfinished matching art, even at full Qi. Use techniques and win to earn mastery. Select a Rank 5 attack or heal to evolve before a breakthrough tribulation or Island Dragon victory.</p></details></section>';
}

const viewInfo=()=>goal()+infoWithFinger();

const viewNpc=()=>{let h=sectView();for(const id in FOLK)if(NPC[id])h=h.replace(`<h3>${NPC[id][0]}</h3>`,`<div style="float:right;margin:0 0 4px 8px">${fig(portrait(id),72)}</div><h3>${NPC[id][0]}</h3>`);return h};

const viewPeople=()=>{let h=peopleWithCompanions();for(const id in LINE)h=h.replace(`<h3>${NPC[id][0]} `,`<div style="float:right;margin:0 0 4px 8px">${fig(portrait(id),72)}</div><h3>${NPC[id][0]} `);return h.replace('<h3>The Enormous Bird</h3>',`<div style="float:right">${fig(BEAST.Bird,72)}</div><h3>The Enormous Bird</h3>`).replace('<h3>One-Eared Fox</h3>',`<div style="float:right">${fig(BEAST.Fox,72)}</div><h3>One-Eared Fox</h3>`)};

const V={
  cult:viewCult,
  act:viewAct,
  npc:viewNpc,
  pet:viewPet,
  lore:viewLore,
  fate:viewFate,
  stats:viewStats,
  feats:viewFeats,
  inv:viewInv,
  story:viewStory,
  tech:viewTech,
  info:viewInfo,
  isle:viewIsle,
  people:viewPeople,
  gear:viewGear,
  board:viewBoard
};
