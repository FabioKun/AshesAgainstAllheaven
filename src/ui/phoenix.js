// Phoenix rendering, scene backgrounds and portraits.

function lookForm(l){return`<svg id="pv" viewBox="-90 -80 180 190" width="100%" height="130">${bird(l,S.bl,S.r)}</svg>`+Object.entries(LOOK).map(([k,[n,list]])=>`<label>${n} <select id="l_${k}">${list.map((x,i)=>!x[x.length-1]?.call||x[x.length-1]()?`<option value="${i}" ${l[k]==i?'selected':''}>${x[0]}</option>`:'').join('')}</select></label> `).join('')}

function ico(k){const d={cult:'M12 3c3 4 5 7 5 10a5 5 0 01-10 0c0-2 1-3 2-4 0 2 1 3 2 3-1-3 0-6 1-9z',act:'M5 19L17 7M14 4l6 6M4 8l4-4 12 14-2 2z',npc:'M3 10l9-6 9 6M6 10v10M18 10v10M10 20v-6h4v6',pet:'M12 3l7 7-7 11-7-11zM5 10h14',lore:'M12 21c-5-2-8-6-8-11 3 1 5 2 6 4 0-5 1-8 2-11 1 3 2 6 2 11 1-2 3-3 6-4 0 5-3 9-8 11z',fate:'M12 3a9 9 0 100 18 9 9 0 000-18zm0 0c5 2 5 7 0 9s-5 7 0 9',info:'M6 3h12v18H6zM9 8h6M9 12h6M9 16h4',stats:'M5 20v-7M12 20V5M19 20v-11',tech:'M4 20L18 6l2-3-3 2L3 19zM6 14l4 4',inv:'M9 6h6l-1 3c4 2 6 5 6 8 0 5-16 5-16 0 0-3 2-6 6-8z',feats:'M7 4h10v5a5 5 0 01-10 0zM12 14v4M8 20h8M7 6H4c0 4 2 5 4 5M17 6h3c0 4-2 5-4 5',story:'M12 6C9 4 6 4 3 5v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zv14',people:'M9 11a3 3 0 100-6 3 3 0 000 6zM3 20c0-8 12-8 12 0M16 11a3 3 0 100-6M17 14c3 1 4 3 4 6',gear:'M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6zM12 8v8M8 12h8'}[k]||'';return`<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`}

function drawVectorPortrait(id){const[robe,trim,hair,skin,st,face]=FOLK[id],fat=st=='fat';let o='';
if(st=='long')o+=`<path d="M30 42Q22 100 34 112H86Q98 100 90 42Z" fill="${hair}" ${INK}/>`;
o+=`<path d="M${fat?2:18} 130Q${fat?4:24} 84 46 80H74Q${fat?116:96} 84 ${fat?118:102} 130Z" fill="${robe}" ${INK}/><path d="M46 80L60 108L74 80L68 78L60 94L52 78Z" fill="${trim}" ${INK}/><ellipse cx="60" cy="52" rx="${fat?30:24}" ry="28" fill="${skin}" ${INK}/>`;
o+=st=='hood'?`<path d="M28 62Q24 14 60 14T92 62Q84 30 60 30T28 62Z" fill="${robe}" ${INK}/>`:`<path d="M${fat?30:36} 45Q36 20 60 22T${fat?90:84} 45Q70 ${st=='elder'?30:36} 60 32Q50 ${st=='elder'?30:40} ${fat?30:36} 45Z" fill="${hair}" ${INK}/>`;
if(st=='bun'||st=='elder'||fat)o+=`<circle cx="60" cy="18" r="9" fill="${hair}" ${INK}/><path d="M46 18H74" stroke="${trim}" stroke-width="3"/>`;
if(st=='horns')o+=`<path d="M40 30Q26 22 28 6Q38 16 50 25ZM80 30Q94 22 92 6Q82 16 70 25Z" fill="${trim}" ${INK}/>`;
const brow={calm:'M43 45h11M66 45h11',stern:'M43 42l12 5M77 42l-12 5',smug:'M43 46l11 -2M66 40l11 3',grin:'M43 43q6 -4 11 0M66 43q6 -4 11 0'}[face];
o+=`<path d="${brow}" stroke="${st=='elder'?'#f4f2ec':'#1c1612'}" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="49" cy="52" r="2.6"/><circle cx="71" cy="52" r="2.6"/><path d="${{calm:'M53 68h14',stern:'M52 70q8 -5 16 0',smug:'M52 67q10 5 17 -3',grin:'M48 64q12 14 24 0Z'}[face]}" fill="${face=='grin'?'#7a2b22':'none'}" stroke="#1c1612" stroke-width="2"/>`;
if(st=='elder')o+=`<path d="M42 62Q60 72 78 62Q74 92 60 108Q46 92 42 62Z" fill="${hair}" ${INK}/>`;
return o}

function backdrop(n,who){const[u,d,k]=SCENE[n]||SCENE[1];let o=`<defs><linearGradient id="bd${n}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${u}"/><stop offset="1" stop-color="${d}"/></linearGradient></defs><rect width="320" height="150" fill="url(#bd${n})"/><circle cx="260" cy="34" r="17" fill="#f6e3a8" opacity=".85"/><path d="M0 110L50 52L80 82L130 40L185 104L235 70L320 118V150H0Z" fill="#1f2a28" opacity=".28"/>`;
if(k=='nest'){o+='<path d="M0 126Q120 108 210 130L190 150H0Z" fill="#4a3a30"/>';for(let i=0;i<22;i++)o+=`<path d="M${40+i*5} ${124+i%4*3}q22 ${i%3*5-5} 46 ${i%5-2}" stroke="${i%2?'#7a5530':'#a37a45'}" stroke-width="2.5" fill="none"/>`}
if(k=='sky')for(const[x,y]of[[40,60],[150,95],[250,75],[90,128]])o+=`<ellipse cx="${x}" cy="${y}" rx="48" ry="11" fill="#fff" opacity=".7"/>`;
if(k=='forest')for(let i=0;i<11;i++)o+=tree(i*32+8,58+(i*37)%50,i%2?'#1f3a30':'#2e5042');
if(k=='camp')o+=`${tree(20,90,'#1c1a24')}${tree(300,100,'#1c1a24')}<path d="M180 138L215 92L250 138Z" fill="#6b4a3a"/><path d="M262 138q-12 -18 2 -32q2 12 10 14q6 8 -2 18Z" fill="#ffb03a"/><rect y="137" width="320" height="13" fill="#2a1f1a"/>`;
if(k=='lake'){o+='<ellipse cx="160" cy="136" rx="175" ry="30" fill="#3fc7c0" opacity=".85"/>';for(let i=0;i<9;i++)o+=`<circle cx="${30+i*33}" cy="${118+i%3*9}" r="${1.5+i%2}" fill="#eafffb"/>`}
return`<div style="position:relative;margin:0 0 8px"><svg viewBox="0 0 320 150" width="100%" style="display:block;border:2px solid #c9a24a;border-radius:4px">${o}</svg>${who?`<div style="position:absolute;right:4px;bottom:0;line-height:0">${fig(BEAST[who],112)}</div>`:`<svg viewBox="-90 -80 180 190" width="86" style="position:absolute;left:8px;bottom:2px">${bird(dl(),S.bl,0)}</svg>`}</div>`}

function filt(id,a,b){const k=[0,0,0],w=[255,255,255],st=[[0,[18,12,10]],[.15,mix(a,k,.68)],[.4,mix(a,k,.28)],[.6,a],[.75,mix(a,b,.5)],[.88,b],[1,mix(b,w,.6)]];
const at=v=>{let i=1;while(i<st.length-1&&st[i][0]<v)i++;const[x0,gatherBase]=st[i-1],[x1,gatherWithMarrow]=st[i];return mix(gatherBase,gatherWithMarrow,(v-x0)/(x1-x0))};const t=Array.from({length:21},(_,i)=>at(i/20));
return`<filter id="${id}" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB"><feComponentTransfer>${['R','G','B'].map((c,j)=>`<feFunc${c} type="table" tableValues="${t.map(x=>(x[j]/255).toFixed(3)).join(' ')}"/>`).join('')}</feComponentTransfer></filter>`}

function bird(l,bl,r){const tier=Math.min(6,Math.floor(r/5)),set=SETS.findIndex((_,n)=>setCount(n)>=4),aura=set>=0?AURA[SETS[set][2]]:(PLUME[l.p]||PLUME[0])[2],pal='url(#pal'+(PLUME[l.p]?l.p:0)+')';
const st=bl==0?0:bl<3?1:2,H=[64,88,110][st],bw=H*IMG['b'+st][1]/IMG['b'+st][2],top=[-38,-52,-64][st],bot=top+H;
const fx=[[.34,.66,.275,.5,.355,.48],[.33,.665,.19,.5,.22,.34],[.36,.635,.14,.495,.19,.30]][st];
const ex=u=>(u-.5)*bw,eyeY=top+fx[2]*H,headW=[36,28,31][st],ew=[14,11,11][st],neckY=top+fx[5]*H;
let o='';if(tier){o+=`<circle r="${34+tier*5}" fill="${aura}" opacity="${.08+tier*.015}"/><g class="spin">`;const n=tier*2+(set>=0?4:0);for(let i=0;i<n;i++){const t=i*6.283/n;o+=`<circle cx="${Math.cos(t)*(48+tier*3)}" cy="${Math.sin(t)*(48+tier*3)}" r="${1.4+i%2}" fill="${aura}"/>`}o+='</g>'}
const a=l.a,k='a'+a;
o+=`<g filter="${pal}">`;
if(bl){const tk='t'+(l.t+(bl>2?3:0)),th=[0,44,54,82,94][bl],tw=th*IMG[tk][1]/IMG[tk][2];o+=part(tk,-tw/2,bot-(bl>2?28:24),tw)}
const wk='w'+st,ww=[26,52,[0,0,0,66,74][bl]][st],wh=tall(wk,ww),sx=-bw*.27,sy=top+H*.56;
for(const f of[0,1])o+=part(wk,sx-ww*.92,sy-wh*(st?.74:.66),ww,f);
o+=part('b'+st,-bw/2,top,bw);
const ck='c'+l.c,ch=[20,28,34][st],cw=ch*IMG[ck][1]/IMG[ck][2];o+=part(ck,-cw/2,top+[5,6,7][st]-ch*.86,cw);
for(const[side,u]of[['l',fx[0]],['r',fx[1]]]){const k='e'+side+l.e;o+=part(k,ex(u)-ew/2,eyeY-tall(k,ew)*.52,ew)}
o+='</g>';
const bk='k'+st,bx=[[445,718,157,97,205,480,635,820],[1218,455,140,120,1010,295,555,995],[1967,298,176,172,1740,155,630,1155]][st];
o+=`<g filter="url(#goldf)">${part(bk,(bx[0]-bx[4])/bx[6]*bw-bw/2,top+(bx[1]-bx[5])/bx[7]*H,bx[2]/bx[6]*bw)}</g>`;
const put=(w,x,y)=>part(k,x-w/2,y,w);
if(a==1)o+=put(headW*1.05,0,neckY-5);
// headwear perches beside the crest so no plumage is hidden
const perch=w=>{const x=-headW*.34,y=top+headW*.36;return`<g transform="rotate(-30 ${x} ${y})">${part(k,x-w/2,y-tall(k,w),w)}</g>`};
if(a==2)o+=perch(headW);
if(a==3){const w=ew*1.3,x=ex(fx[1]);o+=`<path d="M${x+w*.45} ${eyeY+2}Q${x+w*1.1} ${neckY} ${x*.3} ${neckY+12}" fill="none" stroke="#c9981f" stroke-width="1" stroke-dasharray="2 1"/>`+part(k,x-w/2,eyeY-tall(k,w)/2,w)}
if(a==4)o+=perch(headW*.85);
if(a==5)o+=perch(headW*.68);
if(a==6)o+=perch(headW*.75);
if(a==7){const w=headW*1.15;o+=`<g transform="rotate(180 0 ${neckY+2})">${part('a7b',-w/2,neckY+2-tall('a7b',w)/2,w)}</g>`}
return o}

function draw(){const t=S.r<13?0:S.r<19?1:S.r<25?2:S.r<28?3:4,st=S.bl==0?0:S.bl<3?1:2,bot=[26,36,46][st];
$('art').setAttribute('viewBox','0 0 400 225');
$('art').innerHTML=`<image href="${IMG.bg[0]}" width="400" height="225"/>${TINT[t]?`<rect width="400" height="225" fill="${TINT[t][0]}" opacity="${TINT[t][1]}" style="mix-blend-mode:multiply"/>`:''}${t>2?Array.from({length:22},(_,i)=>`<circle cx="${(i*71)%400}" cy="${(i*29)%80}" r="${i%3?.7:1.3}" fill="#fff"/>`).join(''):''}<g transform="translate(200,${165-bot})"><g class="breathe">${bird(dl(),S.bl,S.r)}</g></g>`}

function portrait(id){return PIC[id]?pic(id):drawVectorPortrait(id)}

// Supporting data and helpers. IDs and catalog order are stable.

const PLUME=[['Vermilion','#c0392b','#e9a23b'],['Azure','#2d6f9e','#7fd0d8'],['Jade','#27705a','#b9d96b'],['Snow','#d9d5cc','#f0a9a0'],['Golden','#c8901c','#ffe08a',()=>rank()>=3],['Void','#2a2140','#9b6bd6',()=>S.bl>=3]];

const ACC=[['None'],['Tiny scarf'],['Straw hat'],['Monocle',()=>(S.best||0)>=13],['Chicken hat',()=>S.deaths>0],['Tiny crown',()=>rank()>=3]];

const LOOK={p:['Plumage',PLUME],c:['Crest',[['Single'],['Triple'],['Curl']]],t:['Tail',[['Ribbon'],['Fan'],['Forked']]],e:['Eyes',[['Black'],['Gold'],['Sleepy']]],a:['Accessory',ACC]};

const dl=()=>({p:0,c:0,t:0,e:0,a:0,...(S.ch&&S.ch.look)});

const readLook=()=>Object.fromEntries(Object.keys(LOOK).map(k=>[k,+$('l_'+k).value]));

const live=()=>Object.keys(LOOK).forEach(k=>$('l_'+k).onchange=()=>$('pv').innerHTML=bird(readLook(),S.bl,S.r));

ACC.push(['Noodle hat',()=>S.claimed.fried],['Flower garland',()=>S.claimed.pets]);

for(const list_ of [ACC,PLUME])list_.forEach(x=>{const f=x[x.length-1];if(typeof f=='function')x[x.length-1]=()=>S.admin||f()});

PLUME.push(['Ink','#2b2a2e','#c8c2b4',()=>S.admin||S.r>=13],['Rose','#d4668c','#ffd3df',()=>S.admin||Object.values(S.mates||{}).includes(3)],['Abyss','#173f6b','#43d6c0',()=>S.admin||S.isles>0],['Starfall','#3b2a6b','#ffd36b',()=>S.admin||S.sky>0]);

const AURA=['#f07a2a','#3a9fe0','#56b06a','#dfe6f0','#c39a52'];

const MOOD=[['#e7dcc0','#f6efdb','#9aa39b','#4d5a55','#c0442f'],['#b9d4c4','#eef0da','#6f9584','#2c5446','#e8b64a'],['#5d3a55','#e59a6a','#6d4a62','#2e2036','#ffd08a'],['#0e1224','#3a3f5e','#2b3050','#11142a','#e8e4d0'],['#12081c','#8a6a2e','#3a2650','#150b22','#ffe9a0']];

const INK='stroke="#1c1612" stroke-width="1.4" stroke-linejoin="round"';

const FOLK={gu:['#6f7d5c','#d8c48a','#e9e6de','#e3b896','elder','calm'],wang:['#7b2f8e','#f0c64a','#1d1714','#efc9a6','bun','smug'],fat:['#b5651d','#f3d37a','#2a1c14','#e6b48c','fat','grin'],xu:['#d8e3ea','#3b6f8f','#16141a','#f0d0b4','long','calm'],
s00:['#2d5578','#cfd8e0','#8d8d92','#d9a983','elder','stern'],s01:['#3d6f96','#cfd8e0','#2a1c14','#e8bc97','short','grin'],s10:['#a8324a','#f4c6c6','#1d1714','#f0cdb0','bun','calm'],s11:['#d9677a','#ffe3e3','#3a241a','#f3d2b6','short','grin'],s20:['#6b5a32','#b59a5a','#bdb7ac','#c78f68','short','stern'],s21:['#4d4436','#a39274','#5a3a22','#d29e76','long','stern'],s30:['#a8781f','#ffe08a','#2a1c14','#e0ae86','fat','smug'],s31:['#3f6b52','#d8c48a','#1d1714','#e8bc97','hood','grin'],s40:['#5a0f14','#c92c2c','#141012','#d8c3b8','horns','smug'],s41:['#3a1730','#b0436a','#e8e2ea','#ead7d0','long','smug']};

const BEAST={'Enormous Bird':`<path d="M8 130Q14 76 46 72H80Q110 80 114 130Z" fill="#3b2c2a" ${INK}/><path d="M34 82q10 12 16 2q10 14 20 0q8 12 18-4L76 68H46Z" fill="#e8dcc4" ${INK}/><path d="M52 74Q34 44 52 24Q74 8 84 34L70 44Q74 62 70 74Z" fill="#c9837a" ${INK}/><path d="M66 24Q100 20 112 46Q108 66 100 70Q102 52 68 46Z" fill="#d8a030" ${INK}/><circle cx="64" cy="31" r="6" fill="#ffdf3f" ${INK}/><circle cx="65" cy="31" r="2.4"/><path d="M54 22l18 6" stroke="#1c1612" stroke-width="3"/>`,
Fox:`<path d="M22 130Q30 84 60 84T98 130Z" fill="#c8641f" ${INK}/><path d="M26 30L44 46Q60 40 76 46L94 30L90 66Q76 90 60 96Q44 90 30 66Z" fill="#d9772a" ${INK}/><path d="M40 70Q60 66 80 70Q70 90 60 94Q50 90 40 70Z" fill="#f6ead2"/><path d="M42 58l12 4M78 58l-12 4" stroke="#1c1612" stroke-width="3"/><circle cx="60" cy="86" r="4"/><path d="M92 32l-6 8 2 -12" fill="#16100c"/>`};

BEAST.Bird=BEAST['Enormous Bird'];

const fig=(inner,w=120)=>`<svg viewBox="0 0 120 130" width="${w}" aria-hidden="true">${inner}</svg>`;

const tree=(x,h,c)=>`<path d="M${x} ${150-h}L${x+16} ${150-h*.45}H${x+7}L${x+22} 150H${x-22}L${x-7} ${150-h*.45}H${x-16}Z" fill="${c}"/>`;

const SCENE={1:['#e9d9b8','#f4ead2','nest'],2:['#9cc4cf','#e8eee0','sky'],3:['#b9d4c4','#eef0da','forest'],4:['#c9a58a','#f0d9b0','nest'],5:['#40624f','#a8bd8e','forest'],6:['#3a3050','#c98a5a','camp'],7:['#1d3a55','#8fd0c8','lake'],8:['#2a2f50','#6f8fa8','lake'],9:['#0f1428','#44527a','forest'],10:['#8a3a2a','#f0c06a','lake']};

const IMG={"b0":["assets/phoenix/b0.webp",279,360],"b1":["assets/phoenix/b1.webp",201,360],"b2":["assets/phoenix/b2.webp",229,420],"w0":["assets/phoenix/w0.webp",280,255],"w1":["assets/phoenix/w1.webp",360,316],"w2":["assets/phoenix/w2.webp",440,429],"t0":["assets/phoenix/t0.webp",249,300],"t1":["assets/phoenix/t1.webp",300,242],"t2":["assets/phoenix/t2.webp",300,279],"t3":["assets/phoenix/t3.webp",284,420],"t4":["assets/phoenix/t4.webp",420,417],"t5":["assets/phoenix/t5.webp",360,420],"c0":["assets/phoenix/c0.webp",162,260],"c1":["assets/phoenix/c1.webp",260,234],"c2":["assets/phoenix/c2.webp",260,244],"el0":["assets/phoenix/el0.webp",130,121],"er0":["assets/phoenix/er0.webp",130,121],"el1":["assets/phoenix/el1.webp",130,113],"er1":["assets/phoenix/er1.webp",130,113],"el2":["assets/phoenix/el2.webp",130,112],"er2":["assets/phoenix/er2.webp",130,112],"a1":["assets/phoenix/a1.webp",220,202],"a2":["assets/phoenix/a2.webp",220,107],"a3":["assets/phoenix/a3.webp",150,136],"a4":["assets/phoenix/a4.webp",220,220],"a5":["assets/phoenix/a5.webp",220,193],"a6":["assets/phoenix/a6.webp",220,205],"k0":["assets/phoenix/k0.webp",120,74],"k1":["assets/phoenix/k1.webp",120,103],"k2":["assets/phoenix/k2.webp",120,117],"bg":["assets/backgrounds/bg.webp",1200,675],"a7f":["assets/phoenix/a7f.webp",240,138],"a7b":["assets/phoenix/a7b.webp",240,138]};

const mix=(a,b,t)=>[0,1,2].map(i=>Math.round(a[i]*(1-t)+b[i]*t)),rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));

const part=(k,x,y,w,flip)=>{const q=w/IMG[k][1];return`<use href="#im_${k}" transform="translate(${flip?-x:x},${y}) scale(${flip?-q:q},${q})"/>`},tall=(k,w)=>w*IMG[k][2]/IMG[k][1];

LOOK.e[1]=[['Round'],['Fierce'],['Sleepy']];

const TINT=[null,['#4f8a6c',.3],['#c8684a',.45],['#2a3566',.68],['#3b1c4e',.6]];

const PIC={"gu":"assets/portraits/gu.webp","wang":"assets/portraits/wang.webp","fat":"assets/portraits/fat.webp","xu":"assets/portraits/xu.webp","vul":"assets/portraits/vul.webp"},pic=k=>`<image href="${PIC[k]}" width="120" height="130" preserveAspectRatio="xMidYMax meet"/>`;

BEAST['Enormous Bird']=BEAST.Bird=pic('vul');

Object.assign(SCENE,{1:['#b9d4c4','#eef0da','forest'],2:['#c9a58a','#f0d9b0','forest'],3:['#9cc4cf','#e8eee0','sky'],4:['#40624f','#a8bd8e','forest']});


function installPhoenixArt(){
document.body.insertAdjacentHTML('beforeend',`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${Object.entries(IMG).map(([k,v])=>`<image id="im_${k}" href="${v[0]}" width="${v[1]}" height="${v[2]}"/>`).join('')}${PLUME.map((c,i)=>filt('pal'+i,rgb(c[1]),rgb(c[2]))).join('')}${filt('goldf',rgb('#d98a14'),rgb('#ffd35a'))}</defs></svg>`);
}

/* Chapter illustrations are presentation-only. Keys are not saved. */
const STORY_ART={
 ch01_breakfast:['assets/story/ch01_breakfast.webp','First-person view from the phoenix egg'],
 ch02_chase:['assets/story/ch02_chase.webp','The vulture pursues the newborn phoenix'],
 ch03_fall:['assets/story/ch03_fall.webp','The forest below the falling phoenix'],
 ch04_marsh:['assets/story/ch04_marsh.webp','Hidden in the marsh'],
 ch04_forest:['assets/story/ch04_forest.webp','Hidden in the forest']
};
const storySceneKey=(n,node)=>n===1?'ch01_breakfast':n===2?'ch02_chase':n===3?'ch03_fall':n===4?(node===marsh||node===marshOut?'ch04_marsh':node===woods||node===woodOut?'ch04_forest':null):null;
const storyIllustration=(id,preview=false)=>STORY_ART[id]?`<img class="story-cinema ${preview?'story-cinema--preview':'story-cinema--scene'}" src="${STORY_ART[id][0]}" alt="${STORY_ART[id][1]}" width="1536" height="864"${preview?' loading="lazy"':''}>`:'';
const storyPreview=n=>{const ids=n===4?['ch04_marsh','ch04_forest']:[storySceneKey(n)];return ids[0]?`<div class="story-previews${n===4?' story-previews--routes':''}">${ids.map(id=>storyIllustration(id,true)).join('')}</div>`:''};
