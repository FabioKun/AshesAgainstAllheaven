// Story text and chapter data; do not rewrite. Earlier drafts remain for author reference.

const STORY=[[0,'The Outer Sect','Disciples quarrel over a single spirit stone. At night the stars never move, as if painted on the lid of a jar.'],[13,'The Cage','Your foundation hums. Old Gu says no one in a thousand years has left this sky. He does not say “died trying.” He says “was kept.”'],[19,'Fading Luck','Your Nascent Soul sees the Mountain and Sea Realm whole: nine mountains dimming, their luck draining upward.'],[22,'Sealed Paths','Each ancient road ends at the same seal. Someone closed them from outside.'],[25,'The Question','You seek your Dao and hear a second voice answering in your own words. It calls itself Allheaven.'],[28,'Corrupted Heavens','The tribulation clouds have eyes now. Allheaven does not test you. It wants to wear you.'],[32,'Transcendence','Every death you burned through waits inside one ember. Defy Allheaven when you are ready.']];

const INTRO=[
['An ember in the ash','You are an outer sect disciple. A dying phoenix left one ember in your blood, and the sky above you is not as open as it looks.'],
['Your path','Gather Qi and break through realm by realm. Gather materials to refine pills and awaken your Phoenix Bloodline.'],
['Burn and return','From Foundation Establishment you may enter Nirvana: start again, stronger. Your final aim is to defy Allheaven. Follow the goal on the Cultivate tab.']];

INTRO[0][1]='You are a phoenix, newly hatched into a world of cultivators. The sky above you is not as open as it looks.';

const SAGA=[
['The Ash Nest',2,'Ink-Shadow Viper','Something coils around the nest where you hatched.','Beneath its scales is a talisman bearing a heavenly seal. It was sent.','Unbroken Will','Slay it without using Recover',()=>!FS.heal],
['The Painted Sky',13,'Warden of the Painted Sky','Your foundation lets you fly high enough to touch the stars. A warden objects.','The star you touched flakes like paint.','Swift Judgement','Win within 10 turns',()=>FS.turns<=10],
['Nine Fading Mountains',19,'Luck-Devouring Ancestor','Nine mountains dim. An old cultivator is drinking their fortune.','He drank on orders from above. Allheaven has a name now.','Undimmed Flame','Win above half Vitality',()=>FS.hp>.5],
['The Closed Road',25,'Keeper of the Ancient Seal','The path your ancestors flew ends in a locked gate.','The lock is on the outer side.','No Retreat','Win without using Recover',()=>!FS.heal],
['The Will Above',32,'Avatar of Allheaven','It wears the face of everyone you have been.','The Avatar breaks. The true Will turns to look at you.','Heaven-Severing Speed','Win within 12 turns',()=>FS.turns<=12]];

const BREAKFAST=[['','Black screen. Tap, tap, crack.'],['???','Fly higher this time.'],['','Light. Your first sight of the world is the inside of a beak.'],['Enormous Bird','Oh, good. Fresh.'],
{c:[['Peck its tongue','You peck. It tastes like old fish.<br><b>Bird:</b> “Ow! You little shit.”'],['Look as cute as possible','You tilt your head and peep.<br><b>Bird:</b> “Aww.” It does not close its mouth any slower.'],['Climb back into the egg','You get one leg in. The shell falls apart.<br><b>Bird:</b> “I can see you.”']]},
['','The beak closes. Something deep inside you wakes, and the bird sneezes fire.'],['','You shoot out in a ball of spit and smoke and land in the nest, wearing half your shell as a hat.'],['Enormous Bird','Did you just... IN MY MOUTH?'],['???','Move, idiot.'],['','You cannot fly. You jump anyway.']];

const FEAST=[['','The nest stinks exactly how you remember.'],['Enormous Bird','Have we met?'],['You','You had me in your mouth.'],['Enormous Bird','You’ll have to be more specific.'],['','The bird is on a spit.'],['You','Needs salt.'],['???','We used to have standards.']];

SAGA.length=0;

const BOOK=[
{t:'The Jump',r:0,s:[['','You are falling. Flapping does nothing.'],{c:[['Aim for the bushes','Thorns. But thick ones.'],['Aim for the flat rock','Ow. Everyone heard that.','dead']]},['Bird','I can SMELL you, snack.'],{c:[['Roll in the mud','You smell like a swamp now. It works.'],['Peep for help','Only one thing answers, and it is hungry.','bad']]},{c:[['Stay still under a root','Its shadow passes. Then passes again. Then leaves.'],['Make a run for it','Those legs are very short.','dead']]},['???','Not bad. For an idiot.']]},
{t:'First Hunt',r:1,s:[['???','Eat something or die. Pick fast.'],{c:[['Move toward the forest','Something fat and shiny blocks the way. A beetle.']]},{c:[['Run away toward the bushes','It follows you in, squinting. It cannot see well in here.','edge'],['Stand your ground and chirp','You chirp. The beetle does not care.','even']]},{f:'Fat Beetle',lv:0,basic:1,edge:1},['','Crunchy. Something warm settles in your belly.'],{f:'Angry Frog',lv:0,basic:1},['???','There. Now you are slightly less pathetic.']]},
{t:'Watching',r:3,s:[['','Vultures. Same ugly neck as HIM.'],{c:[['Watch them feed','They close their eyes when they swallow.','clue'],['Throw a pebble','Now they are watching YOU.','bad']]},{c:[['Watch them sleep','The left wing droops. Old injury, runs in the family.','clue'],['Nap too','Good nap. Learned nothing.']]},['You','I am going to eat that bird.']]},
{t:'Into the Forest',r:4,s:[['','The trees are too big and too quiet.'],{c:[['Follow the stream','Cold feet, no tracks left behind.'],['Cross the clearing','Something was waiting for that.','bad']]},{f:'Thorn Boar',lv:3},['???','Keep going. Something ahead smells of Qi.']]},
{t:'Two Legs',r:6,bl:1,s:[['','Voices. Tall things, no feathers, carrying nets.'],{c:[['Act like a normal chick','"Just a bird," one says.'],['Glow menacingly','"Did that chicken just GLOW?"','bad']]},{c:[['Steal their dinner now','A man watches his drumstick leave.','bad'],['Wait until they sleep','You eat like a king, quietly.']]},{c:[['Bury your feathers','Nothing to follow.'],['Leave one as a warning','They keep it. They want the rest.','bad']]}]},
{t:'The Lake',r:8,s:[{f:'Ridge Serpent',lv:7},['','Then you see it. A whole lake of Qi, glowing.'],['','Three enormous beasts are sleeping around it.'],['You','Mine.'],['???','You are the size of a dumpling.']]},
{t:'The Plan',r:9,s:[['???','Three guards. You have one tiny body. Think.'],{c:[['Count their naps','The ape sleeps at noon. Deeply.','plan'],['Charge now to test them','You are alive by one feather.','bad']]},{c:[['Gather stink moss','The wolf hates this. Good.','plan'],['Practice a scary face','It is not scary.']]},['You','I have a plan. Most of one.']]},
{t:'The Stranger',r:10,s:[['','A one-eared fox is sitting on your plan.'],['Fox','That lake? You will die. Probably funny, though.'],{c:[['Offer half','"Half of nothing. Fine. I like you."','ally'],['Tell it to get lost','"Rude. Now I eat you."','foe']]},{w:()=>!S.ally,f:'One-Eared Fox',lv:10}]},
{t:'The Heist',r:11,bl:2,s:[['','Noon. The ape snores.'],{w:()=>!S.plan,f:'Lake Ape, wide awake',lv:11},{w:()=>S.ally,s:['Fox','I will yell at the wolf. You swim.']},{w:()=>!S.ally,f:'Lake Wolf',lv:11},['','You drink. And drink. The lake is getting lower.'],{f:'Guardian Turtle',lv:12},['You','Still mine.'],['???','...Huh. You actually did it.']]}];

const BREATH=[['','You should not be able to breathe in again. You do.'],['???','Oh. Oh, you stupid bird. You actually did it.'],['','Above the clouds, something that was not looking at you, looks.'],['???','Don’t look back at it. Eat something and act normal.']];

const ENC=[['Azure Sword disciple','“Hold still. I need to draw something round.”','Pose','He pays you for your time.','jade','Peck the drawing','“That was my best one.” He leaves his lunch behind.','mat'],
['Crimson Lotus gatherer','“Did you eat the moon orchid? Be honest.”','Look innocent','She believes you, somehow.','seal','Burp petals','She sighs and writes it off as research.','qi'],
['Beast Valley tamer','“Here, chick chick chick.”','Go to him','Good snacks. Terrible technique.','mat','Stare until he stops','He apologises and leaves a coin.','jade'],
['Cloud Merchant runner','“Parcel for... the angry red one?”','Accept it','Someone overpaid for something.','jade','Deny being red','He leaves it anyway. Rules.','seal'],
['Blood Demon acolyte','“Your feathers would fetch a fortune.”','Flare your wings','He remembers an appointment.','qi','Offer a feather','He is so shocked he pays properly.','jade'],
['Two lost disciples','They argue about whether you are a chicken.','Lay nothing, loudly','Both of them lose the bet.','jade','Breathe fire','Argument settled.','qi']];

const MEET=[['gu',6,'An old man is digging beside your nest. He does not notice you until you sneeze.'],['fat',7,'A very round man is trying to sell a rock to a squirrel. He sees you and switches customers.'],['wang',7,'“That’s MY rock.” A boy in expensive robes points at where you are sitting.'],['xu',9,'A woman with a sword sits down nearby and waits an hour before saying anything.']];

const EVENTS=[[6,'Cloud Merchant runner','“The camp up the road is paying silver for a glowing chicken. Friend of yours?”','Look dull','He squints, shrugs, and pays you to carry on looking dull.','jade','Glow at him','He sells you a head start before he sells them directions.','seal'],
[7,'Beast Valley tamer','“Something dragged itself off the ridge. Serpent. Somebody beat it up.”','Look proud','“No. You? ...No.” He leaves bait behind anyway.','mat','Look elsewhere','He follows your eyes to nothing and gives up.','qi'],
[8,'Crimson Lotus gatherer','“Every patch of stink moss is gone. Why do you smell like that?”','Deny everything','She holds her nose and believes none of it.','seal','Offer some back','“Keep it. Please.”','jade'],
[9,'Azure Sword disciple','“A one-eared fox took my lunch and said the bird would pay.”','Pay with a feather','He counts it as payment and a bit extra.','jade','Disown the fox','Somewhere nearby, something laughs.','qi'],
[10,'Two frightened disciples','“The Qi Lake is GONE. The elders think a sect did it.”','Burp','A small glowing cloud. They agree never to mention it.','qi','Let them blame a sect','They argue about which one, very loudly.','seal']];

// Chapters 1 to 4, in the owner's own words. A choice goes to: 'end', 'done', 'back' or another scene.
const roll1={t:'The phoenix rolls down the hill, the vulture stunned. It gives chase, but the round body makes it easy for the phoenix to get a good head start. Eventually it hits a rock and can decide to roll in either one of two directions.',c:[
['Roll into a tree','The phoenix stops in a large bout of pain and the vulture catches up.','end'],
['Roll toward the unknown','The phoenix rolls through bushes and ends up falling off a cliff.','done']]};
const flames='The phoenix bursts into flames and burns the vulture’s mouth. The phoenix jumps down and the shell cracks, revealing its elegant figure.';
const marshOut={t:'The vulture flies above, waiting for its prey to come out. However, the scorching sun and bad smell drives it away, enough energy has been spent. The phoenix returns to the forest.',c:[]};
const woodOut={t:'The vulture flies above the forest, but doesn’t see anything. It has spent enough energy for a snack, so it leaves. The phoenix stays in the forest.',c:[]};
const marsh={t:'The water is deep and murky, roots are everywhere and it stinks like death. The vulture appears and looks for the phoenix, but after getting drenched in mud, it is undetectable.',c:[
['Stay still, don’t breathe','The vulture looks around but cannot find you. It uses a technique to push away the nearby water but it misses you, barely.',marshOut],
['Try to run away','The movement gets detected, Kentucky fried… well you die, but the vulture doesn’t want to touch you anymore.',marshOut],
['Spit in its face','It was worth it, but you’re dead.','end']]};
const woods={t:'The foliage provides clean camouflage despite the red feathers, but you stink of newborn chick. The vulture chases after you, and it is only a matter of time before it finds you.',c:[
['Stay still, hidden beneath the bush as low to the dirt as you can','You may not get caught… never mind.','end'],
['Roll around in the dirt to hide your scent, the grass your biggest friend','The vulture swoops by and doesn’t notice you, but knows you’re nearby.',woodOut],
['Pray','…It doesn’t work.','end']]};
const TALE={
1:{t:'The phoenix wakes up in the forest. It is still in the egg, only its eyes peeking out. Suddenly, a giant vulture swoops in and takes the egg within its mouth. It chuckles but doesn’t know that it’s about to eat a phoenix.<!--Bird-->',c:[
['Get back into the egg','The vulture swallows with a crunch.','end'],
['Peck its tongue','The vulture gets angry and doesn’t understand how that was possible. It insults the bird.<br><br>'+flames,'done'],
['Close your eyes and accept your fate','Nothing happens.','end'],
['Channel your inner fighter and make it let go',flames,'done']]},
2:{t:'The phoenix looks at the giant vulture, and it glares at the newborn chick. Without any family nearby, the phoenix knows it’s alone. A voice inside its head tells it to run. It tries.<!--Bird-->',c:[
['Run with your little legs','The legs are too short, the vulture too quick.','end'],
['Roll around between the vulture’s legs','Takes advantage of the slope and gets away downhill.',roll1],
['Cry for mommy','The vulture finds this amusing.','end'],
['Channel your inner fighter again','Fail, not enough Qi.','back']]},
3:{t:'The phoenix falls for a comically long time, and it has time to contemplate its life choices.',c:[
['Spread your wings and fly!','There’s barely any feathers, no wings will spread and no flying will be done.','end'],
['Aim for the cliff','It was a good idea, but you’re too fragile so you end up becoming a red dot.','end'],
['Aim for the trees','Best option the phoenix has. The foliage attenuates the fall and it gets stuck in a branch. Great, success. Now it’s dangling.','done']]},
4:{t:'The phoenix falls down, the vulture in hot pursuit. There is a marsh near the forest.<!--Bird-->',c:[
['Run toward the marsh','You make for the marsh.',marsh],
['Run toward the forest','You make for the trees.',woods]]}};
const TITLES={1:'Breakfast',2:'The Chase',3:'The Fall',4:'Marsh or Forest'};

[2,3,4].forEach(n=>BOOK[n-2].t=TITLES[n]);

// Supporting data and helpers. IDs and catalog order are stable.

const LOCK={herb:2,hunt:3,wood:5,fish:7},cleared=()=>Math.max(S.done||0,S.intro?1:0);

const ready_ch=()=>{const n=cleared()+1,c=BOOK[n-2];return c&&S.r>=c.r&&S.bl>=(c.bl||0)?n:0};

const gain={jade:()=>{const j=120*jmul();S.j+=j;return jf(j)},qi:()=>{S.q=Math.min(cost(),S.q+rate()*60);return 'A minute of Qi'},seal:()=>{S.seals+=3;return '3 Seals'},mat:()=>{const k=Object.keys(MAT)[R()*8|0];S.mats[k]=m(k)+3;return MAT[k]+' ×3'},none:()=>'Nothing'};

