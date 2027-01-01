// Shared realm and item catalogs. Stable IDs and original insertion order.

const NAMES=[...Array.from({length:13},(_,i)=>'Qi Condensation '+(i+1))];

['Foundation Establishment','Core Formation','Nascent Soul'].forEach(n=>['Early','Mid','Late'].forEach(s=>NAMES.push(n+', '+s)));

NAMES.push('First Severing','Second Severing','Third Severing','Dao Seeking, Early','Dao Seeking, Mid','Dao Seeking, Late','False Immortal','True Immortal','Ancient Realm','Dao Realm','Transcendence');

const TRIB=[3,6,9,12,13,16,19,22,25,28,30,32],BL=['Dormant Ember','Mortal Ash','Crimson Feather','Nine-Heavens Vermilion','Primordial Phoenix'];

const MAT={koi:'Spirit Koi',pearl:'Abyssal Pearl',core:'Beast Core',pelt:'Demon Pelt',iron:'Ironwood',branch:'Perch Branch',grass:'Spirit Grass',lotus:'Blood Lotus'};

const ACT={fish:['Fishing','koi','pearl'],hunt:['Hunting','core','pelt'],wood:['Spirit Wood','iron','branch'],herb:['Herb Gathering','grass','lotus']};

const PILL={qi:['Qi Pill',{grass:3,core:1},'90 seconds of Qi'],ward:['Tribulation-Warding Pill',{lotus:2,core:2,pearl:1},'blocks 3 bolts'],treat:['Pet Spirit Treat',{koi:2,grass:1},'one pet level']};

const PET={parrot:['Greedy Parrot','jade',.2,'Jade, jade, give me jade!'],mastiff:['Ink-Mastiff','speed',.08,'Never leaves your side.'],crane:['Frost-Feather Crane','ward',.1,'Its wings freeze lightning.'],fox:['Ember Fox','qi',.08,'Warm as a hearth.'],dragon:['Miniature Ink-Dragon','speed',.12,'Small, proud, very fast.'],tortoise:['Jade-Back Tortoise','ward',.14,'Slow to move, hard to crack.'],hatch:['Phoenix Hatchling','qi',.15,'Born from your own flame.']};

const GF={mirror:['Ash-Mirror of Reversal','Spend Jade to duplicate herbs and pills.'],cauldron:['Crimson Fate Cauldron','Every refinement yields double.'],gourd:['Heaven-Stealing Gourd','Qi absorption is doubled.']};

const TAL={qi:['Ember Meridians','+25% Qi'],jade:['Gilded Fate','+25% Jade'],ward:['Ashen Skin','+15% tribulation defense'],speed:['Restless Wings','+8% gathering speed']};

Object.assign(MAT,{marrow:'Sunfire Marrow',tear:'Vermilion Tear',pflame:'Primordial Flame'});

Object.assign(MAT,{rcore:'Earth-Grade Beast Core',hcore:'Heaven-Grade Beast Core',bag:'Bag of Holding'});
