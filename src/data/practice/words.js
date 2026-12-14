// Vocabulary (rasmli mavzular + daraja mashqlari) va Word Skills.
// Rasmlar — emoji; so'zlar va savollar ZIS English uchun tanlangan/yozilgan.
import { mcq, gap } from './helpers.js'

// Rasmli lug'at: [emoji, en, uz]
export const PICTURE_TOPICS = [
  { id: 'v-food', emoji: '🍎', title: 'Food', words: [['🍞', 'bread', 'non'], ['🧀', 'cheese', 'pishloq'], ['🥚', 'egg', 'tuxum'], ['🍚', 'rice', 'guruch'], ['🥕', 'carrot', 'sabzi'], ['🧅', 'onion', 'piyoz'], ['🍉', 'watermelon', 'tarvuz'], ['🍇', 'grapes', 'uzum'], ['🥛', 'milk', 'sut'], ['🍯', 'honey', 'asal']] },
  { id: 'v-animals', emoji: '🐾', title: 'Animals', words: [['🐎', 'horse', 'ot'], ['🐑', 'sheep', 'qo‘y'], ['🐄', 'cow', 'sigir'], ['🐫', 'camel', 'tuya'], ['🦊', 'fox', 'tulki'], ['🐺', 'wolf', 'bo‘ri'], ['🦉', 'owl', 'boyqush'], ['🐢', 'tortoise', 'toshbaqa'], ['🐝', 'bee', 'asalari'], ['🦅', 'eagle', 'burgut']] },
  { id: 'v-home', emoji: '🏠', title: 'At home', words: [['🛏️', 'bed', 'karavot'], ['🪑', 'chair', 'stul'], ['🚪', 'door', 'eshik'], ['🪟', 'window', 'deraza'], ['🛁', 'bath', 'vanna'], ['🪞', 'mirror', 'oyna (ko‘zgu)'], ['🧹', 'broom', 'supurgi'], ['🔑', 'key', 'kalit'], ['🛋️', 'sofa', 'divan'], ['🧺', 'basket', 'savat']] },
  { id: 'v-clothes', emoji: '👕', title: 'Clothes', words: [['👕', 'T-shirt', 'futbolka'], ['👖', 'jeans', 'jinsi shim'], ['👗', 'dress', 'ko‘ylak'], ['🧥', 'coat', 'palto'], ['🧣', 'scarf', 'sharf'], ['🧤', 'gloves', 'qo‘lqop'], ['🧦', 'socks', 'paypoq'], ['👟', 'trainers', 'krossovka'], ['🎩', 'hat', 'shlyapa'], ['👔', 'tie', 'galstuk']] },
  { id: 'v-body', emoji: '🧍', title: 'The body', words: [['👁️', 'eye', 'ko‘z'], ['👂', 'ear', 'quloq'], ['👃', 'nose', 'burun'], ['👄', 'mouth', 'og‘iz'], ['🦷', 'tooth', 'tish'], ['✋', 'hand', 'qo‘l (kaft)'], ['🦶', 'foot', 'oyoq (panja)'], ['🦵', 'leg', 'oyoq'], ['💪', 'arm', 'qo‘l (bilak)'], ['🧠', 'brain', 'miya']] },
  { id: 'v-weather', emoji: '⛅', title: 'Weather', words: [['☀️', 'sunny', 'quyoshli'], ['🌧️', 'rainy', 'yomg‘irli'], ['❄️', 'snowy', 'qorli'], ['🌬️', 'windy', 'shamolli'], ['☁️', 'cloudy', 'bulutli'], ['🌫️', 'foggy', 'tumanli'], ['⛈️', 'stormy', 'bo‘ronli'], ['🌈', 'rainbow', 'kamalak'], ['⚡', 'lightning', 'chaqmoq'], ['🌡️', 'temperature', 'harorat']] },
  { id: 'v-jobs', emoji: '👩‍⚕️', title: 'Jobs', words: [['👩‍⚕️', 'doctor', 'shifokor'], ['👨‍🏫', 'teacher', 'o‘qituvchi'], ['👨‍🍳', 'chef', 'oshpaz'], ['👩‍🌾', 'farmer', 'dehqon'], ['👨‍🚒', 'firefighter', 'o‘t o‘chiruvchi'], ['👮', 'police officer', 'politsiyachi'], ['👩‍✈️', 'pilot', 'uchuvchi'], ['👨‍🔧', 'mechanic', 'mexanik'], ['👩‍💻', 'programmer', 'dasturchi'], ['👨‍🎨', 'artist', 'rassom']] },
  { id: 'v-transport', emoji: '🚗', title: 'Transport', words: [['🚗', 'car', 'mashina'], ['🚌', 'bus', 'avtobus'], ['🚆', 'train', 'poyezd'], ['✈️', 'plane', 'samolyot'], ['🚲', 'bicycle', 'velosiped'], ['🚕', 'taxi', 'taksi'], ['🚢', 'ship', 'kema'], ['🚇', 'metro', 'metro'], ['🚁', 'helicopter', 'vertolyot'], ['🛴', 'scooter', 'samokat']] },
  { id: 'v-sport', emoji: '⚽', title: 'Sport', words: [['⚽', 'football', 'futbol'], ['🏀', 'basketball', 'basketbol'], ['🎾', 'tennis', 'tennis'], ['🏊', 'swimming', 'suzish'], ['🥊', 'boxing', 'boks'], ['🤼', 'wrestling', 'kurash'], ['♟️', 'chess', 'shaxmat'], ['🏓', 'table tennis', 'stol tennisi'], ['🚴', 'cycling', 'velosport'], ['🏃', 'running', 'yugurish']] },
  { id: 'v-school', emoji: '🎒', title: 'School things', words: [['📚', 'books', 'kitoblar'], ['✏️', 'pencil', 'qalam'], ['🖊️', 'pen', 'ruchka'], ['📏', 'ruler', 'chizg‘ich'], ['✂️', 'scissors', 'qaychi'], ['🎒', 'backpack', 'ryukzak'], ['📓', 'notebook', 'daftar'], ['🖍️', 'crayon', 'rangli qalam'], ['🧮', 'calculator', 'kalkulyator'], ['🗺️', 'map', 'xarita']] },
  { id: 'v-nature', emoji: '🏔️', title: 'Nature', words: [['🏔️', 'mountain', 'tog‘'], ['🌊', 'wave', 'to‘lqin'], ['🏜️', 'desert', 'cho‘l'], ['🌳', 'tree', 'daraxt'], ['🌸', 'flower', 'gul'], ['🍂', 'leaf', 'barg'], ['🌋', 'volcano', 'vulqon'], ['🏝️', 'island', 'orol'], ['🌙', 'moon', 'oy'], ['⭐', 'star', 'yulduz']] },
  { id: 'v-feelings', emoji: '😊', title: 'Feelings', words: [['😊', 'happy', 'xursand'], ['😢', 'sad', 'xafa'], ['😠', 'angry', 'jahldor'], ['😨', 'scared', 'qo‘rqqan'], ['😴', 'sleepy', 'uyqusi kelgan'], ['😮', 'surprised', 'hayron'], ['😳', 'embarrassed', 'uyalgan'], ['🤩', 'excited', 'hayajonlangan'], ['😕', 'confused', 'chalkashgan'], ['😌', 'relaxed', 'xotirjam']] },
]

// Daraja bo'yicha lug'at mashqlari
export const VOCAB_EX = [
  { id: 've-a1-daily', level: 'A1', emoji: '🗓️', title: 'Daily life', questions: [
    mcq('I ___ my teeth twice a day.', ['wash', 'brush', 'clean'], 1), mcq('We ___ breakfast at seven.', ['make', 'have', 'do'], 1),
    mcq('My ___ is my mother’s mother.', ['aunt', 'grandmother', 'cousin'], 1), mcq('You buy medicine at a ___.', ['bakery', 'pharmacy', 'library'], 1),
    mcq('The opposite of “cheap” is ___.', ['expensive', 'small', 'easy'], 0), gap('Monday, Tuesday, ___, Thursday', ['wednesday']),
    mcq('It’s cold. Put on your ___.', ['shorts', 'coat', 'sandals'], 1), mcq('I ___ the bus to school.', ['take', 'go', 'ride on'], 0),
  ] },
  { id: 've-a1-places', level: 'A1', emoji: '🏙️', title: 'Places in town', questions: [
    mcq('You can borrow books at the ___.', ['library', 'bank', 'museum'], 0), mcq('You see a film at the ___.', ['theatre', 'cinema', 'stadium'], 1),
    mcq('Planes land at the ___.', ['station', 'port', 'airport'], 2), mcq('You post a letter at the ___.', ['post office', 'supermarket', 'hotel'], 0),
    mcq('Sick people go to the ___.', ['hospital', 'school', 'café'], 0), mcq('You can swim in a ___.', ['swimming pool', 'gym', 'garden'], 0),
    gap('You keep money in a ___.', ['bank']), mcq('Old things are shown in a ___.', ['shop', 'museum', 'market'], 1),
  ] },
  { id: 've-a2-travel', level: 'A2', emoji: '🧳', title: 'Travel and holidays', questions: [
    mcq('I need to ___ a room at the hotel.', ['book', 'take', 'make'], 0), mcq('Our flight was ___ because of fog.', ['delayed', 'late', 'slow'], 0),
    mcq('Don’t forget to ___ your suitcase!', ['fill', 'pack', 'put'], 1), mcq('A ___ ticket takes you there and back.', ['single', 'return', 'double'], 1),
    mcq('We went ___ in the mountains.', ['sightseeing', 'hiking', 'shopping'], 1), gap('You show your ___ at passport control.', ['passport']),
    mcq('The plane ___ off at 6 am.', ['took', 'went', 'got'], 0), mcq('We stayed in a ___ by the lake.', ['tent', 'luggage', 'journey'], 0),
  ] },
  { id: 've-a2-health', level: 'A2', emoji: '💊', title: 'Health and the body', questions: [
    mcq('I’ve got a ___. My head hurts.', ['headache', 'toothache', 'backache'], 0), mcq('The doctor gave me a ___ for some medicine.', ['recipe', 'prescription', 'receipt'], 1),
    mcq('He ___ his arm playing football.', ['broke', 'cut off', 'hit'], 0), mcq('You should ___ more exercise.', ['make', 'do', 'play'], 1),
    mcq('I feel ___. I think I’m going to be sick.', ['ill', 'healthy', 'fit'], 0), gap('I have a high ___ — 39 degrees.', ['temperature']),
    mcq('Fruit and vegetables are part of a healthy ___.', ['diet', 'meal', 'menu'], 0), mcq('She ___ a cold last week.', ['caught', 'took', 'got up'], 0),
  ] },
  { id: 've-b1-work', level: 'B1', emoji: '💼', title: 'Work and study', questions: [
    mcq('She ___ for a job at the bank.', ['applied', 'asked', 'requested'], 0), mcq('He has a lot of ___ in teaching.', ['experience', 'experiment', 'expert'], 0),
    mcq('I need to ___ an exam next month.', ['make', 'take', 'do up'], 1), mcq('The company ___ 200 people.', ['employs', 'works', 'hires out'], 0),
    mcq('She got a ___ to study in the UK.', ['scholarship', 'salary', 'fee'], 0), gap('If you are good at your job, you may get a ___. (higher position)', ['promotion']),
    mcq('My ___ is to become an engineer.', ['aim', 'aimer', 'target at'], 0), mcq('He was ___ because he was always late.', ['fired', 'retired', 'resigned'], 0),
  ] },
  { id: 've-b1-environment', level: 'B1', emoji: '♻️', title: 'The environment', questions: [
    mcq('We should ___ paper and plastic.', ['recycle', 'reuse up', 'throw'], 0), mcq('Cars produce harmful ___.', ['emissions', 'missions', 'admissions'], 0),
    mcq('Many species are in ___ of extinction.', ['danger', 'risk', 'threat'], 0), mcq('Solar power is a ___ source of energy.', ['renewable', 'removable', 'refillable'], 0),
    mcq('Cutting down forests is called ___.', ['deforestation', 'reforestation', 'forestry'], 0), gap('The world is getting warmer. This is called global ___.', ['warming']),
    mcq('Please don’t ___ water.', ['waste', 'lose', 'spend out'], 0), mcq('Factories cause air ___.', ['pollution', 'solution', 'population'], 0),
  ] },
  { id: 've-b2-media', level: 'B2', emoji: '📰', title: 'Media and technology', questions: [
    mcq('The story went ___ and was shared millions of times.', ['viral', 'virtual', 'vital'], 0), mcq('Always check the ___ of information online.', ['reliability', 'reliance', 'relief'], 0),
    mcq('The newspaper had to publish a ___ after the error.', ['correction', 'collection', 'connection'], 0), mcq('Social media can be highly ___; people find it hard to stop.', ['addictive', 'additive', 'adaptive'], 0),
    mcq('The article was ___ — it only showed one side.', ['biased', 'balanced', 'based'], 0), gap('A program that blocks harmful software is called anti-___.', ['virus']),
    mcq('Journalists must protect their ___.', ['sources', 'resources', 'forces'], 0), mcq('Personal data should not be shared without ___.', ['consent', 'content', 'context'], 0),
  ] },
  { id: 've-b2-society', level: 'B2', emoji: '🏛️', title: 'Society and issues', questions: [
    mcq('The government plans to ___ a new law on recycling.', ['introduce', 'induce', 'produce'], 0), mcq('Unemployment has ___ sharply this year.', ['risen', 'raised', 'arisen'], 0),
    mcq('Volunteers play a ___ role in the community.', ['vital', 'viral', 'vocal'], 0), mcq('The charity ___ money for the hospital.', ['raised', 'rose', 'grew'], 0),
    mcq('There is a huge ___ between rich and poor.', ['gap', 'hole', 'space'], 0), gap('People who leave their country to live elsewhere are called ___. (e…)', ['emigrants']),
    mcq('Free education should be ___ to everyone.', ['accessible', 'acceptable', 'accountable'], 0), mcq('The decision caused a lot of ___.', ['controversy', 'contribution', 'conversation'], 0),
  ] },
]

// Word Skills: so'z yasalishi, predloglar, collocation, phrasal verbs
export const WORD_SKILLS = [
  { id: 'ws-a1-plural', level: 'A1', emoji: '👥', title: 'Plural nouns', rule: 'Odatda -s (cats), -s/-sh/-ch/-x dan keyin -es (boxes), undosh + y → -ies (cities). Noto‘g‘ri: man → men, child → children, foot → feet, mouse → mice.', questions: [
    gap('one box, two ___', ['boxes']), gap('one child, three ___', ['children']), gap('one city, many ___', ['cities']), gap('one tooth, two ___', ['teeth']),
    gap('one woman, two ___', ['women']), gap('one knife, two ___', ['knives']), gap('one day, seven ___', ['days']), mcq('one sheep, ten ___', ['sheeps', 'sheep', 'sheepes'], 1),
  ] },
  { id: 'ws-a1-time', level: 'A1', emoji: '🕐', title: 'Prepositions of time: in / on / at', rule: 'at — soat va bayramlar (at 5 o’clock, at the weekend), on — kunlar va sanalar (on Monday, on 1 May), in — oy, yil, fasl, kunning qismi (in July, in 2025, in the morning).', questions: [
    mcq('My birthday is ___ March.', ['in', 'on', 'at'], 0), mcq('The lesson starts ___ 9 o’clock.', ['in', 'on', 'at'], 2), mcq('We have PE ___ Wednesday.', ['in', 'on', 'at'], 1),
    mcq('I do my homework ___ the evening.', ['in', 'on', 'at'], 0), mcq('He was born ___ 2012.', ['in', 'on', 'at'], 0), mcq('See you ___ the weekend!', ['in', 'on', 'at'], 2),
    mcq('The concert is ___ 21 June.', ['in', 'on', 'at'], 1), mcq('It’s very hot here ___ summer.', ['in', 'on', 'at'], 0),
  ] },
  { id: 'ws-a1-opposites', level: 'A1', emoji: '↔️', title: 'Adjectives: opposites', rule: 'Ko‘p sifatlarning juft qarama-qarshisi bor: big – small, old – new/young, hot – cold, fast – slow, easy – difficult.', questions: [
    gap('The opposite of “long” is ___.', ['short']), gap('The opposite of “heavy” is ___.', ['light']), gap('The opposite of “empty” is ___.', ['full']), gap('The opposite of “early” is ___.', ['late']),
    mcq('The opposite of “old” (a person) is ___.', ['new', 'young', 'fresh'], 1), mcq('The opposite of “loud” is ___.', ['quiet', 'slow', 'soft-spoken'], 0),
    gap('The opposite of “dangerous” is ___.', ['safe']), mcq('The opposite of “clean” is ___.', ['dirty', 'messy up', 'wet'], 0),
  ] },
  { id: 'ws-a2-collocations', level: 'A2', emoji: '🤝', title: 'do / make / have / take', rule: 'do — ish, vazifa (do homework, do the shopping); make — yaratish (make a cake, make a mistake, make a decision); have — ovqat, vaqt (have lunch, have fun); take — (take a photo, take a break, take an exam).', questions: [
    mcq('Can you ___ a photo of us?', ['make', 'take', 'do'], 1), mcq('I always ___ mistakes in spelling.', ['do', 'make', 'have'], 1), mcq('Let’s ___ a break.', ['take', 'make', 'do'], 0),
    mcq('Did you ___ your homework?', ['make', 'do', 'take'], 1), mcq('We ___ a great time at the party.', ['had', 'made', 'did'], 0), mcq('She needs to ___ a decision.', ['do', 'make', 'take'], 1),
    mcq('I ___ the washing-up after dinner.', ['do', 'make', 'have'], 0), mcq('Can I ___ a shower?', ['have', 'make', 'do'], 0),
  ] },
  { id: 'ws-a2-place', level: 'A2', emoji: '📦', title: 'Prepositions of place and movement', rule: 'Joy: in, on, under, next to, between, opposite, behind. Harakat: into, out of, across, along, through, up, down, past.', questions: [
    mcq('The cat jumped ___ the box.', ['into', 'in to', 'at'], 0), mcq('We walked ___ the park to get home.', ['through', 'between', 'over to'], 0), mcq('The bank is ___ the café and the shop.', ['between', 'among', 'opposite to'], 0),
    mcq('He swam ___ the river.', ['across', 'along to', 'over at'], 0), mcq('Your keys are ___ the table.', ['on', 'at', 'into'], 0), mcq('Go ___ the stairs to the second floor.', ['up', 'over', 'on'], 0),
    mcq('She got ___ the taxi and paid.', ['out of', 'off from', 'down'], 0), mcq('The school is ___ the hospital — just across the road.', ['opposite', 'next', 'between'], 0),
  ] },
  { id: 'ws-a2-adjprep', level: 'A2', emoji: '🔗', title: 'Adjective + preposition', rule: 'good at, interested in, afraid of, proud of, tired of, famous for, different from, angry with (odam) / about (narsa).', questions: [
    mcq('She’s very good ___ maths.', ['in', 'at', 'on'], 1), mcq('I’m interested ___ history.', ['in', 'on', 'about'], 0), mcq('My sister is afraid ___ spiders.', ['from', 'of', 'with'], 1),
    mcq('Samarkand is famous ___ its blue domes.', ['for', 'of', 'with'], 0), mcq('We are proud ___ our team.', ['of', 'for', 'about'], 0), mcq('I’m tired ___ waiting.', ['of', 'from', 'with'], 0),
    mcq('This phone is different ___ mine.', ['from', 'of', 'than to'], 0), mcq('Are you angry ___ me?', ['with', 'on', 'for'], 0),
  ] },
  { id: 'ws-b1-suffixes', level: 'B1', emoji: '🧱', title: 'Noun and adjective suffixes', rule: 'Ot yasovchi: -tion (inform → information), -ment (develop → development), -ness (happy → happiness), -er/-or (teach → teacher). Sifat yasovchi: -ful, -less, -ous, -able, -al.', questions: [
    gap('decide → ___ (ot)', ['decision']), gap('improve → ___ (ot)', ['improvement']), gap('kind → ___ (ot)', ['kindness']), gap('danger → ___ (sifat)', ['dangerous']),
    gap('use → ___ (foydali, sifat)', ['useful']), gap('comfort → ___ (sifat)', ['comfortable']), gap('nature → ___ (sifat)', ['natural']), gap('act → ___ (aktyor, ot)', ['actor']),
  ] },
  { id: 'ws-b1-phrasal', level: 'B1', emoji: '🧲', title: 'Phrasal verbs (everyday)', rule: 'Fe’l + ko‘makchi yangi ma’no beradi: give up (tashlash), look after (qarash), find out (bilib olish), put off (kechiktirish), turn down (rad etish), get on with (chiqishish).', questions: [
    mcq('I’m trying to ___ sugar. (stop eating)', ['give up', 'give in', 'give out'], 0), mcq('Can you ___ my cat while I’m away?', ['look after', 'look for', 'look up'], 0),
    mcq('I need to ___ what time the train leaves.', ['find out', 'find up', 'look out'], 0), mcq('Don’t ___ until tomorrow what you can do today.', ['put off', 'put on', 'put up'], 0),
    mcq('She ___ the job offer because the salary was low.', ['turned down', 'turned off', 'turned up'], 0), mcq('Do you ___ your brother?', ['get on with', 'get over', 'get by'], 0),
    mcq('If you don’t know a word, ___ it ___ in the dictionary.', ['look … up', 'look … after', 'look … into'], 0), mcq('The plane ___ at 6 am.', ['took off', 'took up', 'took over'], 0),
  ] },
  { id: 'ws-b1-negprefix', level: 'B1', emoji: '➖', title: 'Negative prefixes: un-, in-, im-, dis-, ir-', rule: 'un- (unhappy), in- (incorrect), im- p/m dan oldin (impossible, immature), il- l dan oldin (illegal), ir- r dan oldin (irregular), dis- (dislike, dishonest).', questions: [
    gap('possible → ___', ['impossible']), gap('honest → ___', ['dishonest']), gap('legal → ___', ['illegal']), gap('responsible → ___', ['irresponsible']),
    gap('comfortable → ___', ['uncomfortable']), gap('correct → ___', ['incorrect']), gap('patient → ___', ['impatient']), gap('agree → ___', ['disagree']),
  ] },
  { id: 'ws-b2-wordform', level: 'B2', emoji: '🔧', title: 'Word formation in context', rule: 'Gapdagi bo‘sh joy qaysi so‘z turkumini talab qilishini aniqlang (ot, sifat, ravish, fe’l) va qavsdagi so‘zdan to‘g‘ri shaklni yasang.', questions: [
    gap('The ___ of the new bridge took three years. (construct)', ['construction']), gap('She spoke ___ about her plans. (enthusiasm)', ['enthusiastically']),
    gap('The results were completely ___. (expect)', ['unexpected']), gap('We need to ___ our website. (modern)', ['modernise', 'modernize']),
    gap('His ___ to help surprised everyone. (willing)', ['willingness']), gap('The film was a huge ___. (succeed)', ['success']),
    gap('It is ___ to drive without a licence. (legal)', ['illegal']), gap('There has been a ___ in crime this year. (reduce)', ['reduction']),
  ] },
  { id: 'ws-b2-collocations', level: 'B2', emoji: '🧩', title: 'Strong collocations', rule: 'Ba’zi so‘zlar faqat ma’lum juftlik bilan tabiiy eshitiladi: heavy rain, strong coffee, make progress, pay attention, reach a decision, deeply concerned.', questions: [
    mcq('We had ___ rain all night.', ['heavy', 'strong', 'big'], 0), mcq('You need to ___ attention in class.', ['pay', 'give', 'make'], 0), mcq('She has ___ great progress this term.', ['made', 'done', 'had'], 0),
    mcq('After hours of talks, they ___ an agreement.', ['reached', 'arrived', 'got to'], 0), mcq('I’d like a cup of ___ coffee.', ['strong', 'powerful', 'heavy'], 0), mcq('He is ___ aware of the risks.', ['fully', 'highly', 'strongly'], 0),
    mcq('The film ___ a deep impression on me.', ['made', 'did', 'gave'], 0), mcq('Prices have risen ___.', ['sharply', 'heavily', 'hardly'], 0),
  ] },
  { id: 'ws-b2-phrasal', level: 'B2', emoji: '🧠', title: 'Phrasal verbs (abstract)', rule: 'B2 darajadagi phrasal verb’lar ko‘pincha mavhum ma’noga ega: come up with (o‘ylab topish), bring about (sabab bo‘lish), carry out (amalga oshirish), point out (ta’kidlash), rule out (istisno qilish), live up to (umidni oqlash).', questions: [
    mcq('She ___ a brilliant idea for the project.', ['came up with', 'came across', 'came down with'], 0), mcq('Scientists ___ a series of experiments.', ['carried out', 'carried on', 'carried away'], 0),
    mcq('The police haven’t ___ the possibility of theft.', ['ruled out', 'ruled over', 'run out'], 0), mcq('The film didn’t ___ my expectations.', ['live up to', 'look up to', 'put up with'], 0),
    mcq('He ___ that the report contained several errors.', ['pointed out', 'pointed at', 'brought out'], 0), mcq('The new policy ___ major changes in education.', ['brought about', 'brought up', 'brought in at'], 0),
    mcq('I can’t ___ this noise any longer!', ['put up with', 'put down', 'put off'], 0), mcq('We’ve ___ milk. Can you buy some?', ['run out of', 'run into', 'run over'], 0),
  ] },
]
