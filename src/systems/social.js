// Sects, requests and relationships.

function actionTalk(id,i){const o=NPC[id][3][i];S.aff[id]=(S.aff[id]||0)+o[1];msg=NPC[id][0]+': '+o[2]}

function giveNpcGift(id){const k=NPC[id][1];if(m(k)<3)return;S.mats[k]-=3;S.aff[id]=(S.aff[id]||0)+5;if(S.aff[id]>=30){if(id=='xu')addPet('crane');if(id=='gu')addPet('tortoise')}}

function actionQuest(id){const k=NPC[id][1],q=S.quest[id]||0,need=8+q*4;if(m(k)<need)return;S.mats[k]-=need;S.quest[id]=q+1;S.aff[id]=(S.aff[id]||0)+8;const j=150*(q+1)*jmul();S.j+=j;S.pills.ward++;msg=`Sect quest complete: ${jf(j)} and a ward pill.`;if(S.aff[id]>=30){if(id=='xu')addPet('crane');if(id=='gu')addPet('tortoise')}}

function actionDuel(){if(Date.now()<S.duel)return;S.duel=Date.now()+45000;const win=R()<Math.min(.95,.4+S.r*.025+(S.bl*.08));if(win){const j=120*jmul();S.j+=j;msg='Face slapped! Wang flees, dropping '+jf(j)+'.'}else{S.q*=.9;msg='Wang’s bodyguard cheats. You lose 10% Qi.'}}

function actionBuy(k){const p=k=='parrot'?2000:k=='treat'?150:400;if(S.j<p)return;S.j-=p;if(k=='parrot')addPet(k);else if(k=='treat')S.pills.treat++;else S.mats.branch=m('branch')+1}

const actionMission=()=>fight('Sect mission',S.r,reward(150,40));

const actionKill=()=>fight('Assassination target',S.r+2,reward(600,120),true);

const actionDefect=()=>{const d=S.sect==4?.35:.1;modal('Defect?',`<p>You lose your rank and 30% of your Jade. There is a ${d*100}% chance the sect hunts you down and you die.</p>`,[['Defect',()=>{if(R()<d)die('Your old sect found you.');else{S.j*=.7;S.sect=null;S.contrib=0}}],['Stay']])};

const actionLine=id=>{S.ql=S.ql||{};const L=LINE[id],i=S.ql[id]||0,s=L.steps[i];if(!s||!s[1]())return;s[2]();S.ql[id]=i+1;S.aff[id]=(S.aff[id]||0)+(S.fav==id?15:10);S.seals+=5*(i+1);modal(NPC[id][0],`<p>Quest step complete. +${5*(i+1)} Seals.</p>${i==2?'<p><b>Bond perk unlocked.</b></p>':''}`)};

const actionFav=id=>{S.fav=id};

const actionVisit=id=>{if(S.fav!=id||Date.now()<(S.cd.visit||0))return;S.cd.visit=Date.now()+36e5;modal(NPC[id][0],`<p>A little something for their favourite: ${LINE[id].gift()}.</p>`)};

const actionCourt=i=>{i=+i;if(!grown()||!ready(i))return;const c=MATE[i],b=bond(i);if(b<2)S.mats[c[5]]-=need(i);else S.j-=need(i);S.mates={...S.mates,[i]:b+1};modal(c[0],`<div class="big">${c[2]}</div><p>${c[6+b]}</p>${b==2?`<p><b>Dao vow sworn: +${Math.round(c[4]*100)}% ${c[3]}.</b></p>`:''}`)};

const actionGift=id=>{if((S.aff[id]??-1)<10)return;giveNpcGift(id);if(id[0]=='s'&&S.aff[id]>=30&&!S.cd['r'+id]){S.cd['r'+id]=1;S.seals+=20;const g=drop(2);modal(NPC[id][0],`<p>“Take this. Do not make it strange.”</p><p>20 Seals and ${g}</p>`)}};

const actionJoin=i=>{i=+i;if(S.sect!=null||!REQ[i][2]()||(S.demon&&SECT[i][1]=='righteous'))return;const go=()=>{S.sect=i;S.contrib=0;S.board=null;if(i==4)S.demon=1};if(i==4)modal('Walk the demonic path?','<p>Great power, weaker defense. Righteous sects will refuse you forever.</p>',[['Accept',go],['Refuse']]);else go()};

const acceptMission=i=>{const x=S.board?.[i];if(!x)return;const k=x.k;if(x.t=='cull')fight('Marauding Beasts',S.r,()=>prize(150,40));if(x.t=='elite')fight('Bounty Beast',S.r+2,()=>prize(350,80,R()<.6));if(x.t=='ancient')fight('Ancient Horror',S.r+4,()=>{some('hcore');S.seals+=15;prize(1200,250,true)});if(x.t=='kill')fight('Marked Target',S.r+2,()=>prize(600,140,R()<.4),true);
if(x.t=='haul'){if(m(k)<10)return float('Need 10 '+MAT[k]);S.mats[k]-=10;S.pills.qi++;prize(250,55)}
if(x.t=='escort')meter('Guard the caravan','<p>Bandits rush the carts. Strike as they arrive.</p>','Strike',3+stg()*.2,q=>{busy=false;q?prize(150*(q+1),35*(q+1),q==2&&R()<.5):modal('Raided','<p>The carts are gone. The mission stays posted.</p>')});
if(x.t=='rumor')modal('A glowing well',`<p>Villagers say it whispers names. Yours is one of them.</p>`,[['Seal it (safe)',()=>prize(120,45)],['Dive in (50% risk)',()=>{if(R()<.5){S.seals+=8;some('rcore');prize(600,120,true)}else{S.q*=.8;endPost();modal('Cursed water','<p>You lose 20% of your Qi and the mission.</p>')}}],['Walk away']])};

const actionReboard=()=>{const c=200*jmul();if(S.j<c)return;S.j-=c;S.board=null};

const actionChat=id=>{if(Date.now()<(S['c'+id]||0)){msg=NPC[id][0]+' is busy. Come back in a moment.';return}const a=S.aff[id]||0,seen={...S.seen2},top=convoStage(a),fresh2=[0,1,2,3].filter(i=>i<=top&&!seen[id+i]),i=fresh2.length?fresh2[0]:R()*(top+1)|0,p=DLG[id][i].split('~'),opts=[[p[1],p[2],+p[3]],[p[4],p[5],+p[6]]].sort(()=>R()-.5);
modal(NPC[id][0],`<p>${p[0]}</p>`,opts.map(([t,r,v])=>[t,()=>{const gain=seen[id+i]?Math.sign(v):v;S.aff[id]=a+gain;S.seen2={...seen,[id+i]:1};S['c'+id]=Date.now()+45000;save();modal(NPC[id][0],`<p>${r}</p><small>Affinity ${gain>0?'+':''}${gain}</small>`)}]))};

function requests(){S.req=S.req||{};const now=Date.now();for(const id in S.req)if(S.req[id].until<now){delete S.req[id];S.cd['q'+id]=now+(3+R()*7)*MIN}
const can=Object.keys(S.aff).filter(id=>DLG[id]&&!S.req[id]&&now>(S.cd['q'+id]||0)&&(id[0]!='s'||+id[1]===S.sect));
if(Object.keys(S.req).length<3&&can.length&&now>(S.cd.qn||0)){const id=can[R()*can.length|0],t=Object.keys(ASK)[R()*4|0],k=NPC[id][1],nn={bring:4+(R()*9|0),fight:2+(R()*3|0),work:15+(R()*30|0),play:1+(R()*3|0)}[t];S.req[id]={t,k,n:nn,line:ASK[t][R()*ASK[t].length|0],base:S.n[{fight:'wins',work:'gather',play:'mini'}[t]]||0,until:now+15*MIN};S.cd.qn=now+2*MIN}}

const actionTurnin=id=>{const q=S.req?.[id];if(!q||prog(q)<q.n)return;if(q.t=='bring')S.mats[q.k]-=q.n;delete S.req[id];S.cd['q'+id]=Date.now()+(5+R()*10)*MIN;S.aff[id]+=6;const j=(150+R()*200)*jmul(),sd=1+(R()*4|0);S.j+=j;S.seals+=sd;const extra=R()<.2?drop(1):'';modal(NPC[id][0],`<p>Done. ${jf(j)}, ${sd} Seals. ${extra}</p>`)};

function endPost(){S.posts=(S.posts||[]).filter(x=>x.id!=S.cur);S.board=null}

function posts(){const now=Date.now();S.posts=(S.posts||[]).filter(x=>x.until>now&&x.s===S.sect);if(S.posts.length<3&&now>(S.cd.post||0)){let t=roll3()[1].t;if(S.sect==4&&R()<.3)t='kill';const nm=NAMES2[t];S.posts.push({id:now,s:S.sect,t,k:Object.keys(MAT)[R()*8|0],name:nm[R()*nm.length|0],until:now+(8+R()*12)*MIN});S.cd.post=now+(3+R()*5)*MIN}}

const actionTake=id=>{const x=(S.posts||[]).find(p=>p.id==id);if(!x)return;S.cur=x.id;S.board=[x];acceptMission(0)};

// Supporting data and helpers. IDs and catalog order are stable.

const NPC={gu:['Pill Elder Gu','grass','“Every pill remembers the fire. Do you?”',[['“I remember it.”',5,'He nods. “Then you have burned before.”'],['“Pills are just tools.”',-3,'“So are cultivators, to the sky.”']]],
wang:['Young Master Wang','pelt','“Do you know who my grandfather is?”',[['“Should I?”',-2,'His face turns purple.'],['Praise his robe',4,'“Hmph. You have eyes after all.”']]],
fat:['Merchant Fatty Li','koi','“Fair prices! Fair to me, at least.”',[['Haggle hard',-2,'He clutches his purse and wails.'],['Share a meal',5,'“A true friend! Still no discount.”']]],
xu:['Senior Sister Xu','lotus','“The sect elders look up less each year. Why?”',[['“The sky is watching.”',6,'She lowers her voice. “You feel it too.”'],['“Not my concern.”',-3,'“It will be.”']]]};

const SECT=[['Azure Sword Sect','righteous',{atk:.15}],['Crimson Lotus Pavilion','righteous',{qi:.12}],['Ten Thousand Beast Valley','neutral',{speed:.12}],['Cloud Merchant Guild','neutral',{jade:.18}],['Blood Demon Cult','demonic',{qi:.35,atk:.25,ward:-.2}]],RANK=['Outer Disciple','Inner Disciple','Core Disciple','Elder','Sect Master'];

const rank=()=>[0,100,300,800,2000].filter(x=>(S.contrib||0)>=x).length-1;

const give=(k,q,t)=>[`${t}: bring ${q} ${MAT[k]}`,()=>m(k)>=q,()=>S.mats[k]-=q],goal2=(t,ok)=>[t,ok,()=>{}];

const LINE={
gu:{role:'Alchemist',perk:'ward',desc:'An old pill maker who pretends not to be fond of you.',hint:'Herb Gathering supplies what he wants.',steps:[give('grass',6,'A weak stomach'),give('lotus',4,'The bitter brew'),goal2('Show him your Foundation',()=>S.r>=13)],gift:()=>{S.pills.ward+=2;return '2 Warding Pills'}},
wang:{role:'Rival',perk:'atk',desc:'Loud, rich, and secretly has no friends.',hint:'Winning fights gets his attention.',steps:[goal2('Win 3 fights',()=>(S.n.wins||0)>=3),goal2('Win 20 fights',()=>(S.n.wins||0)>=20),goal2('Survive the forest (Chapter 5)',()=>cleared()>=5)],gift:()=>{some('core');some('rcore');return 'Beast Cores he “didn’t need”'}},
fat:{role:'Merchant',perk:'jade',desc:'Sells anything, including things he does not own.',hint:'Fishing opens after Chapter 7.',steps:[give('pelt',5,'Leather for a purse'),give('koi',6,'The banquet'),['Invest 5,000 Jade',()=>S.j>=5000,()=>S.j-=5000]],gift:()=>{const v=200*jmul();S.j+=v;return jf(v)}},
xu:{role:'Mentor',perk:'qi',desc:'A patient sword cultivator who talks to you like a person.',hint:'Spirit Wood opens after Chapter 5.',steps:[give('branch',5,'A proper perch'),goal2('Form your Core',()=>S.r>=16),goal2('Meet the stranger (Chapter 9)',()=>cleared()>=9)],gift:()=>{S.pills.qi+=2;return '2 Qi Pills'}}};

const OTHERS=[['The Enormous Bird',1,'A vulture that nearly had you for breakfast.','Alive until the revenge feast.','It remembers how you smell.'],['The Voice',1,'It knows you. It is not impressed.','Unknown.','Listen when it speaks in chapters.'],['The Lake Guardians',7,'An ape, a wolf and a turtle guarding a Qi Lake.','Guarding, mostly asleep.','Plans made in Chapter 8 thin them out.'],['One-Eared Fox',9,'Smiles too much.','',
'Offering half goes a long way.']];

const MATE=[
['Shuang','Snow Crane','🦢','qi',.2,'koi','“You stand on one leg very badly.”','She shows you again. And again. Neither of you leaves.','“Stay. I will pretend to be annoyed.”'],
['Hong Li','Red Fox','🦊','jade',.25,'pearl','“I was not stealing that. I was holding it forever.”','You split the loot. She gives you the shinier half and denies it.','“What is mine is mine. That includes you.”'],
['Mo Yan','Black Tiger','🐅','atk',.2,'pelt','He looks at you for a long time. “Small.”','He sleeps beside the nest so nothing else comes close.','“Still small. Still mine to guard.”'],
['Qing','Jade Serpent','🐍','crit',.08,'lotus','“Most birds scream. You are deciding whether to eat me.”','You trade secrets until the moon sets.','“One more secret. I would choose this again.”'],
['Old-Soul Bai','White Turtle','🐢','ward',.25,'grass','“Sit. You have been running since the egg.”','For once, you do not move all afternoon.','“I am slow to promise. I do not take it back.”'],
['Lei','Thunder Hawk','🦅','speed',.15,'core','“Race me. Lose, and you buy dinner.”','You lose. He flies home slowly so you can keep up.','“Fly beside me. Not behind.”']];

const grown=()=>S.age>=18&&S.r>=13,bond=i=>(S.mates||{})[i]||0,need=i=>[10,20,5000][bond(i)];

const ready=i=>bond(i)<3&&(bond(i)<2?m(MATE[i][5])>=need(i):S.j>=need(i));

const REQ=[[2,'Core Formation and 20 fights won',()=>S.r>=16&&(S.n.wins||0)>=20],[2,'Core Formation and Crimson Feather blood',()=>S.r>=16&&S.bl>=2],[1,'Foundation and 1 spirit pet',()=>S.r>=13&&Object.keys(S.pets).length>0],[1,'Foundation and 1,000 Jade',()=>S.r>=13&&S.j>=1000],[3,'Nascent Soul and 30 fights won',()=>S.r>=19&&(S.n.wins||0)>=30]];

[{atk:.3,crit:.08},{qi:.3,ward:.15},{speed:.15,atk:.08},{jade:.2},{qi:.6,atk:.45,ward:-.2}].forEach((b,i)=>SECT[i][2]=b);

const CREW=[[['Elder Han Jian','iron','“Your stance is a disgrace.”'],['Lu Feng','core','“Spar with me. Loser sweeps.”']],[['Mistress Yue','lotus','“Hold still. You are bleeding on my herbs.”'],['Little Peach','grass','“Can birds take apprentices? Asking for me.”']],[['Old Ma the Tamer','pelt','“I do not tame. I negotiate.”'],['Wolf-Girl Ana','core','She sniffs you before saying hello.']],[['Guildmaster Qian','pearl','“Everything has a price. Even you, little one.”'],['Runner Dou','koi','“I have been everywhere. Twice to the bad places.”']],[['The Red Patriarch','rcore','“Sit. Or kneel. I am flexible today.”'],['Sister Wither','lotus','“You still hesitate. How sweet.”']]];

const TALK=[['Listen respectfully',6,'They seem a little warmer.'],['Puff up your feathers',-2,'They are not impressed.']];

CREW.forEach((c,s)=>c.forEach((p,k)=>NPC['s'+s+k]=[p[0],p[1],p[2],TALK]));

const person=id=>{const n=NPC[id],a=S.aff[id],met=a!==undefined,k=n[1],q=8+(S.quest[id]||0)*4;return card(n[0],`<small>${met?'Affinity '+a+(a<10?'. Reach 10 to offer gifts.':''):'You have not spoken yet.'}</small>${btn('chat:'+id,'Talk')}${met?btn('gift:'+id,`Gift 3 ${MAT[k]}`,a<10||m(k)<3)+btn('quest:'+id,`Request: ${q} ${MAT[k]} (${m(k)})`,m(k)<q):''}${id=='wang'?btn('duel','Duel',Date.now()<S.duel):''}${id=='fat'?btn('buy:treat','Treat, 150',S.j<150)+btn('buy:branch','Branch, 400',S.j<400)+(S.pets.parrot?'':btn('buy:parrot','Parrot, 2K',S.j<2000)):''}`)};

const MIS={cull:['Cull the beasts','Fight. Modest pay.'],elite:['Elite bounty','A hard fight. Chance of equipment.'],haul:['Supply run','Hand over materials. Safe.'],escort:['Guard the caravan','One timing test.'],rumor:['Strange rumour','Choose how to handle it.'],ancient:['Ancient horror','Very hard. Very rich.'],kill:['Assassination','Lose and you die.']};

const roll3=()=>{const pool=['cull','elite','haul','escort','rumor'];if(R()<.2)pool.push('ancient','ancient');const out=pool.sort(()=>R()-.5).slice(0,3);if(S.sect==4)out[0]='kill';return out.map(t=>({t,k:Object.keys(MAT)[R()*8|0]}))};

const prize=(j,c,gear)=>{const T=REQ[S.sect][0],g=j*T*jmul(),cc=c*T;S.j+=g;S.contrib+=cc;const got=[jf(g),cc+' contribution'];if(gear)got.push(drop(T));endPost();save();render();modal('Mission complete',`<p>${got.join('<br>')}</p>`)};

const DLG={
gu:['A bird that talks. I have eaten stranger mushrooms and seen less.~Are those mushrooms good?~“No. Don’t.” He moves the basket anyway.~6~I am not a mushroom.~“That is exactly what one would say.”~3','I had an apprentice once. Talented. Ate everything I told him not to.~What happened to him?~He grinds something for a long while. “He stopped asking me first.”~6~Sounds tasty.~“Get out of my herbs.”~-2','My hands shake now. Don’t look, just hold the pestle.~Hold it and say nothing.~You work until dark. He almost says thank you.~7~You should rest, old man.~“I’ll rest when the dirt tells me to.”~2','That apprentice. I sold him the pill that killed him. I thought it was ready.~You did not mean to.~“Meaning it or not, he’s still not here.” He stays beside you anyway.~6~Then make the next one right.~He looks up. “...Yes. Fetch my good cauldron.”~8'],
wang:['That’s MY rock. My family owns rocks.~Sit on it harder.~“You can’t sit HARDER. Stop that.”~4~Sorry, great young master.~“...Better. Why did that sound rude?”~5','I have never lost anything. Ask my servants.~Have you lost a servant?~“...Two. That doesn’t count.”~5~I bet I could beat you.~His ears go red. “You don’t even have HANDS.”~2','Father’s coming to watch me spar. He’s never come before.~I’ll help you practise.~He pretends not to hear, then turns up early with snacks.~8~Want me to lose on purpose?~“If you do that I will never speak to you again.”~3','He left halfway through. Didn’t even see the good part.~I saw the good part.~He is quiet for a long time. “Yeah. You did.”~8~His loss.~“Easy to say when you hatched without one.” Then: “Sorry.”~3'],
fat:['Fresh customer! Feathers extra, beak included.~What do you sell?~“Today? Hope, rope and most of a boat.”~5~I have no money.~“Then you are window. Move, window.”~1','That compass points to lunch. Priceless.~Does it work?~“It found you, and you smell of roast bird.”~2~I’ll trade you a shiny rock.~He bites the rock. “Partner, where have you BEEN?”~6','People think I’m greedy. I’m greedy for a reason.~Tell me the reason.~“Village flooded. The man with the boat charged. I didn’t have it.”~8~The reason is money.~“Well. Yes. Also that.”~1','I bought a boat. A good one. It just sits there.~Take people across for free.~He looks physically ill. “...Tuesdays. Free on Tuesdays.”~8~Sail it somewhere.~“With who? You? You’d eat the sails.” He is already packing.~6'],
xu:['You’re staring at my sword. Want to know what it’s for?~Cutting things.~“Mostly it’s for not needing to.”~5~Can I perch on it?~“No.” Later, when she thinks you left: “Maybe.”~4','I teach forty disciples. You’re the only one who bites.~It helps me learn.~“It does not help ME.” She is nearly smiling.~5~They deserve it.~“Some do. Don’t tell them I agreed.”~6','I was asked to report anything strange. You are very strange.~What will you write?~“Small bird. Eats a lot. Nothing to see.” She closes the book.~8~Report me then.~“Don’t joke about what they do to strange things.”~3','The sword was my sister’s. She went up to ask the sky a question.~What question?~“Why it was closed.” She hands you the cloth to polish it.~8~I’ll go and get her.~“Don’t promise that.” A pause. “Promise it later, when you’re big.”~7'],
s00:['Feet wider. You have two. Use both.~Copy him exactly.~“Ugly. Correct, but ugly.”~6~I fly, I don’t stand.~“You land. I’ve seen how.”~1','Every student asks when they get a real sword.~When I earn it?~“Hm. A rare answer.”~6~When do I get one?~“Now you never do.”~-2','I broke my best student’s arm. Teaching.~Did you say sorry?~“I gave him extra lessons.” He hears it. “...No.”~7~Good lesson?~“No. A bad one.”~3','He left for the demon path. My stance, on the wrong side.~You taught him, you didn’t choose for him.~He puts down the practice stick. “Sit a while.”~8~Want me to peck him?~“...Gently.”~6'],
s01:['Spar me. Loser sweeps, and there’s a LOT of floor.~You’re on.~He sweeps, grumbling happily.~6~I have no hands.~“Sweep with your tail. No excuses.”~3','I’m second best here. Been second for six years.~Who’s first?~“Whoever shows up that week. That’s the problem.”~4~Second is good.~“Say that again slower so it hurts more.”~1','Elder says my sword is boring.~Show me.~It is boring. It is also perfect. You tell him both.~8~Add some fire.~He tries. His sleeve burns. He has never been happier.~6','I don’t want to be first anymore. I want to be good.~You already are.~He sweeps your perch without being asked.~8~Then keep sweeping.~“Cruel bird. Wise, cruel bird.”~6'],
s10:['You’re bleeding on my mint.~Apologise to the mint.~“It accepts. I don’t.” She bandages you.~5~It’s a scratch.~“So was the last thing that died in here.”~2','Everyone comes to me broken. Nobody visits.~I’m visiting.~“You’re limping.” “Visiting with a limp.”~6~Charge more.~“I charge nothing. That’s the joke.”~2','I couldn’t save the last outbreak. Half a village.~You saved the other half.~She keeps pulling weeds, slower. “They don’t send letters either.”~5~Teach me so there are two of us.~She stops. “Wash your feet. We start now.”~9','Peach thinks I never get tired. Don’t tell her.~Sleep. I’ll watch.~She sleeps sitting up for two days.~8~Tell her yourself.~“Rude.” She does, that night.~7'],
s11:['Can birds take apprentices? Asking for me.~You’re hired.~“YES. What’s my first task? Is it worms?”~6~No.~“Okay. I’ll ask again in an hour.”~3','I mixed the sleepy herb with the itchy herb.~What happens?~“A man is asleep and very upset about it.”~5~Run.~You both run.~6','Mistress says I talk so I don’t have to hear the coughing.~I like your talking.~She talks for three hours. You stay for all of it.~8~Sit with them quietly.~She tries. It’s awful. She does it anyway.~7','I want to be a real physician. Is that silly?~No.~“You didn’t even think.” “Didn’t need to.”~8~A bit. Do it anyway.~“That’s the nicest mean thing anyone’s said to me.”~7'],
s20:['I don’t tame. I negotiate.~What are your terms?~“Don’t eat the others. Much.”~5~I can’t be tamed.~“Good. Didn’t offer.”~4','That bear owes me two fingers.~Did you collect?~“We settled on honey. I’m still short.”~5~Bears don’t pay.~“You’ve never met a bear with manners.”~2','Old beasts come here to die. I keep them company.~I’ll sit with you.~An ancient deer stops breathing near dawn. Neither of you speaks.~9~Sounds gloomy.~“It is. Someone should still be there.”~1','Sect wants war beasts. I keep failing to make any. On purpose.~I’ll keep quiet.~“Knew you would. You’ve got honest feathers.”~8~Want one ferocious bird?~“No. I want you home after.”~6'],
s21:['She sniffs you. A long time.~Sniff back.~“Smoke. Egg. Scared once. Fine.”~7~Personal space.~She does not know what that is.~1','Wolves don’t ask names. Humans ask twice.~I’m whoever I smell like.~She nods as if that’s the first sense she’s heard all week.~7~I’m the great phoenix.~“You’re a loud smell.”~1','Pack left me at the gate. I was small.~I left a nest too.~She shifts over. There’s room in the sun.~8~Want to find them?~“...Don’t know if they’d know me.”~5','I smelled them. North. I did not go.~Why not?~“This is pack now.” She looks at you, then away, fast.~9~Go. I’ll come.~She thinks all night. “Spring,” she says.~8'],
s30:['Everything has a price. You’re about two coppers.~I’m worth three.~“Negotiating already. I’m so proud.”~6~I’m not for sale.~“Nobody is, before lunch.”~2','My ledger never lies. My mouth, professionally.~Which are you using now?~“Excellent question. Next question.”~4~Let me read the ledger.~“Only page one.” It says: feed the bird.~6','I once sold a city its own well.~Did they thank you?~“Twice. Then they found out.”~4~That’s awful.~“It was. I gave it back. Don’t spread that around.”~7','I have no heir. Just money and a cough.~Give it to the runners.~He mutters, writes something, and seals it.~8~I’ll take it.~He laughs until the cough wins. “Honest. Good.”~6'],
s31:['I’ve been everywhere. Twice to the bad places.~Which was worst?~“Home, the second time.”~6~Carry me.~“Rates apply.” He carries you.~4','Never open the parcel. Rule one.~What’s rule two?~“Never wonder about the ticking one.”~5~I opened one.~“Which. ONE.”~1','There’s a letter I haven’t delivered in nine years.~Who’s it for?~“My mother. From me.”~7~Deliver it or burn it.~“Gods, you’re blunt.” He keeps it, but closer.~4','I’m going to take the letter. Fly ahead of me?~Always.~He walks the whole road without running once.~9~What if she’s gone?~“Then she’s gone and I still went.”~7'],
s40:['Sit. Or kneel. I am flexible today.~Stand.~He laughs. “Oh, I like you. That’s bad for you.”~6~Sit.~“Sensible. Dull, but you’ll live longer.”~3','Righteous sects kill too. They just feel awful about it, loudly.~Still not the same.~“Keep that. You’ll miss it when it goes.”~5~Fair.~“Don’t agree so fast. It’s boring.”~2','I ate my master. It was the custom. I still dream about it.~End the custom.~Silence. Something in the hall stops dripping. “...Careful.”~7~Was he tasty?~He does not laugh. “He let me.”~-3','Someday someone ends me. I’d like it to be someone I chose.~I won’t be that someone.~“No? Then what use are you?” He sounds relieved.~8~If you earn it.~“Ha! Earn it. I will try very hard.”~6'],
s41:['You still hesitate. How sweet.~It keeps me alive.~“Does it? Mine didn’t.”~5~I don’t hesitate.~“Your tail just did.”~3','I keep a jar of lightning bugs. Don’t comment.~They’re nice.~“Comment again and you go in.” She shows you the big one.~7~Let them go.~She opens the lid. They stay. “See?”~5','I used to be Crimson Lotus. A healer.~What happened?~“Someone I couldn’t fix. And someone who could have helped, and didn’t.”~8~Go back.~“They’d burn me. Kindly.”~3','Mistress Yue still sends seeds. Every spring.~Plant one.~She uses a skull as the pot. It is still a start.~9~She misses you.~“Shut up.” She keeps the letter.~6']};

const convoStage=a=>a<10?0:a<20?1:a<30?2:3;

const MIN=6e4,ASK={bring:['I’m short on something.','Don’t ask why. Just fetch.','This is slightly embarrassing.'],fight:['Something’s been bothering me. Hit it.','Go and make some noise.'],work:['The stores are thin.','I’d do it myself, but no.'],play:['Show me those reflexes.','Practise. I’m not asking twice.']};

const prog=q=>q.t=='bring'?m(q.k):(S.n[{fight:'wins',work:'gather',play:'mini'}[q.t]]||0)-q.base,goalText=q=>({bring:`Bring ${q.n} ${MAT[q.k]}`,fight:`Win ${q.n} fights`,work:`Finish ${q.n} gathering cycles`,play:`Finish ${q.n} minigames`})[q.t];

const NAMES2={cull:['Boars in the millet','Something ate the gatekeeper’s hat','Frogs, too many'],elite:['The Red-Eared Wolf','A bounty nobody wants'],haul:['Kitchen shortage','The infirmary is begging'],escort:['Salt caravan','A very nervous bride’s dowry'],rumor:['A glowing well','Singing under the floor','The statue moved'],ancient:['It woke up','The thing in the old quarry'],kill:['A name on black paper','Quiet work']};

const who=id=>{const a=S.aff[id],met=a!==undefined,q=S.req?.[id];return card(NPC[id][0],`<small>${met?'Affinity '+a:'A stranger to you.'}${q?` <b>Asks:</b> “${q.line}” ${goalText(q)} (${Math.min(prog(q),q.n)}/${q.n}), ${Math.ceil((q.until-Date.now())/MIN)} min left.`:''}</small>${btn('chat:'+id,'Talk')}${q?btn('turnin:'+id,'Turn in',prog(q)<q.n):''}${a>=10?btn('gift:'+id,`Gift 3 ${MAT[NPC[id][1]]}`,m(NPC[id][1])<3):''}${id=='wang'&&met?btn('duel','Duel',Date.now()<S.duel):''}${id=='fat'&&met?btn('buy:treat','Treat, 150',S.j<150)+btn('buy:branch','Branch, 400',S.j<400)+(S.pets.parrot?'':btn('buy:parrot','Parrot, 2K',S.j<2000)):''}`)};

