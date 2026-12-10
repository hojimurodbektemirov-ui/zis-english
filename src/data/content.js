// O'quv kontenti. 5–6-sinf: Guess What! 5/6, 7-sinf: Prepare! — O'zbekiston nashri (2021) mundarijasi.
// 5–6-sinf so'zlari darslik mundarijasidagi lug'at ro'yxatlaridan; 7-sinfda Unit 2 dan tashqari
// so'zlar platforma tomonidan mavzuga mos tanlangan. Admin panelidan qo'shish/o'zgartirish mumkin.

const w = (list) => list.map(([en, uz, pic, example]) => ({ en, uz, pic, example }))

// ── 1–4-sinf (Kids) ──
export const KIDS_UNITS = [
  { id: 'k1', title: 'Hello!', color: '#FFC93C', words: w([['hello', 'salom', '👋'], ['goodbye', 'xayr', '🙋'], ['boy', 'o‘g‘il bola', '👦'], ['girl', 'qiz bola', '👧'], ['teacher', 'o‘qituvchi', '🧑‍🏫'], ['friend', 'do‘st', '🤝']]) },
  { id: 'k2', title: 'Colours', color: '#F25C54', words: w([['red', 'qizil', '🔴'], ['blue', 'ko‘k', '🔵'], ['yellow', 'sariq', '🟡'], ['green', 'yashil', '🟢'], ['orange', 'to‘q sariq', '🟠'], ['purple', 'binafsha', '🟣']]) },
  { id: 'k3', title: 'Numbers', color: '#2F7BF6', words: w([['one', 'bir', '1️⃣'], ['two', 'ikki', '2️⃣'], ['three', 'uch', '3️⃣'], ['four', 'to‘rt', '4️⃣'], ['five', 'besh', '5️⃣'], ['ten', 'o‘n', '🔟']]) },
  { id: 'k4', title: 'Animals', color: '#18794E', words: w([['cat', 'mushuk', '🐱'], ['dog', 'it', '🐶'], ['fish', 'baliq', '🐟'], ['bird', 'qush', '🐦'], ['horse', 'ot', '🐴'], ['rabbit', 'quyon', '🐰']]) },
  { id: 'k5', title: 'My family', color: '#8B5CF6', words: w([['mum', 'oyi', '👩'], ['dad', 'dada', '👨'], ['sister', 'opa / singil', '👧'], ['brother', 'aka / uka', '👦'], ['grandma', 'buvi', '👵'], ['grandpa', 'bobo', '👴']]) },
  { id: 'k6', title: 'Food', color: '#FF7A3D', words: w([['apple', 'olma', '🍎'], ['bread', 'non', '🍞'], ['milk', 'sut', '🥛'], ['egg', 'tuxum', '🥚'], ['banana', 'banan', '🍌'], ['water', 'suv', '💧']]) },
  { id: 'k7', title: 'My body', color: '#E0A800', words: w([['head', 'bosh', '🙂'], ['eye', 'ko‘z', '👁️'], ['ear', 'quloq', '👂'], ['nose', 'burun', '👃'], ['hand', 'qo‘l', '✋'], ['foot', 'oyoq', '🦶']]) },
  { id: 'k8', title: 'Toys', color: '#3AA7B8', words: w([['ball', 'to‘p', '⚽'], ['doll', 'qo‘g‘irchoq', '🪆'], ['car', 'mashina', '🚗'], ['kite', 'varrak', '🪁'], ['robot', 'robot', '🤖'], ['teddy bear', 'ayiqcha', '🧸']]) },
]

// ── 5–7-sinf ──
export const BOOKS = {
  5: { book: 'Guess What! 5', units: [
    { title: 'Family and pets', topic: 'Comparatives', words: w([['artistic', 'ijodkor'], ['friendly', 'do‘stona'], ['funny', 'kulgili'], ['hardworking', 'mehnatkash'], ['kind', 'mehribon'], ['naughty', 'sho‘x'], ['shy', 'uyatchan'], ['smart', 'aqlli'], ['sporty', 'sportchi'], ['talkative', 'gapdon']]) },
    { title: 'On the playground', topic: 'should / shouldn’t', words: w([['cry', 'yig‘lamoq'], ['help others', 'boshqalarga yordam bermoq'], ['hop', 'bir oyoqda sakramoq'], ['shout', 'baqirmoq'], ['skip', 'arg‘amchida sakramoq'], ['laugh', 'kulmoq'], ['litter', 'axlat tashlamoq'], ['text a friend', 'do‘stga xabar yozmoq'], ['throw a ball', 'to‘p otmoq'], ['use a cell phone', 'telefondan foydalanmoq']]) },
    { title: 'Under the ocean', topic: 'Superlatives', words: w([['crab', 'qisqichbaqa'], ['dolphin', 'delfin'], ['jellyfish', 'meduza'], ['octopus', 'sakkizoyoq'], ['seal', 'tyulen'], ['shark', 'akula'], ['starfish', 'dengiz yulduzi'], ['stingray', 'skat'], ['turtle', 'toshbaqa'], ['whale', 'kit']]) },
    { title: 'Gadgets', topic: 'Past Simple', words: w([['digital camera', 'raqamli kamera'], ['e-reader', 'elektron kitob'], ['games console', 'o‘yin pristavkasi'], ['headphones', 'quloqchin'], ['laptop', 'noutbuk'], ['smartphone', 'smartfon'], ['tablet', 'planshet'], ['television', 'televizor'], ['video camera', 'videokamera']]) },
    { title: 'The natural world', topic: 'Past Simple', words: w([['cave', 'g‘or'], ['desert', 'cho‘l'], ['forest', 'o‘rmon'], ['island', 'orol'], ['jungle', 'tropik o‘rmon'], ['lake', 'ko‘l'], ['mountain', 'tog‘'], ['river', 'daryo'], ['volcano', 'vulqon'], ['waterfall', 'sharshara']]) },
    { title: 'Helping at home', topic: 'have to', words: w([['clean the bathroom', 'hammomni tozalamoq'], ['cook dinner', 'kechki ovqat pishirmoq'], ['dry the dishes', 'idishlarni artmoq'], ['make my bed', 'o‘rnimni yig‘ishtirmoq'], ['set the table', 'dasturxon tuzamoq'], ['take the trash out', 'axlatni chiqarmoq'], ['sweep the floor', 'polni supurmoq'], ['water the plants', 'gullarga suv quymoq']]) },
    { title: 'Feelings', topic: 'because', words: w([['angry', 'jahli chiqqan'], ['bored', 'zerikkan'], ['excited', 'hayajonlangan'], ['hungry', 'och'], ['interested', 'qiziqqan'], ['scared', 'qo‘rqqan'], ['surprised', 'hayron'], ['thirsty', 'chanqagan'], ['tired', 'charchagan'], ['worried', 'xavotirda']]) },
    { title: 'Outdoor sports', topic: 'Past Simple', words: w([['canoeing', 'kanoeda suzish'], ['hiking', 'piyoda sayohat'], ['rock climbing', 'qoyaga chiqish'], ['rowing', 'eshkak eshish'], ['scuba diving', 'akvalang bilan suzish'], ['snorkeling', 'trubka bilan suzish'], ['trampolining', 'batutda sakrash'], ['windsurfing', 'vindserfing']]) },
  ] },
  6: { book: 'Guess What! 6', units: [
    { title: 'Camping', topic: 'Past Simple', words: w([['blanket', 'adyol'], ['bowl', 'kosa'], ['cup', 'piyola'], ['map', 'xarita'], ['plate', 'likopcha'], ['backpack', 'ryukzak'], ['sleeping bag', 'uxlash xaltasi'], ['tent', 'chodir'], ['flashlight', 'fonar'], ['water bottle', 'suv idishi']]) },
    { title: 'Talent show', topic: 'Comparatives', words: w([['do acrobatics', 'akrobatika qilmoq'], ['do cartwheels', 'yonlama aylanmoq'], ['do tricks', 'fokus ko‘rsatmoq'], ['juggle', 'jonglyorlik qilmoq'], ['make sculptures', 'haykal yasamoq'], ['paint portraits', 'portret chizmoq'], ['play instruments', 'cholg‘u chalmoq'], ['read poetry', 'she’r o‘qimoq'], ['tell jokes', 'hazil aytmoq']]) },
    { title: 'International food', topic: 'want + to', words: w([['curry', 'karri'], ['dumplings', 'chuchvara'], ['fish and chips', 'baliq va qovurilgan kartoshka'], ['kebabs', 'kabob'], ['noodles', 'ugra'], ['paella', 'paelya'], ['rice and beans', 'guruch va loviya'], ['stew', 'dimlama'], ['sushi', 'sushi'], ['tacos', 'tako']]) },
    { title: 'Music', topic: 'Adverbs', words: w([['clarinet', 'klarnet'], ['cymbals', 'tarelkalar'], ['drums', 'baraban'], ['electric guitar', 'elektrogitara'], ['flute', 'nay'], ['keyboard', 'sintezator'], ['saxophone', 'saksofon'], ['trombone', 'trombon'], ['trumpet', 'truba'], ['violin', 'skripka']]) },
    { title: 'Now and then', topic: 'could / couldn’t', words: w([['dictionary', 'lug‘at'], ['e-book', 'elektron kitob'], ['email', 'elektron xat'], ['encyclopedia', 'ensiklopediya'], ['letter', 'xat'], ['magazine', 'jurnal'], ['newspaper', 'gazeta'], ['online game', 'onlayn o‘yin'], ['text message', 'SMS xabar'], ['website', 'veb-sayt']]) },
    { title: 'The environment', topic: 'should / shouldn’t', words: w([['aluminum', 'alyuminiy'], ['cardboard', 'karton'], ['electricity', 'elektr'], ['gas', 'gaz'], ['glass', 'shisha'], ['paper', 'qog‘oz'], ['plastic', 'plastik'], ['solar power', 'quyosh energiyasi'], ['water', 'suv'], ['wind power', 'shamol energiyasi']]) },
    { title: 'Space', topic: 'going to', words: w([['astronaut', 'kosmonavt'], ['Earth', 'Yer'], ['Mars', 'Mars'], ['planets', 'sayyoralar'], ['space laboratory', 'kosmik laboratoriya'], ['space station', 'kosmik stansiya'], ['spacecraft', 'kosmik kema'], ['spacesuit', 'skafandr'], ['stars', 'yulduzlar'], ['the Moon', 'Oy']]) },
    { title: 'Celebrations', topic: 'Relative clauses', words: w([['clown', 'masxaraboz'], ['costume', 'kostyum'], ['dancer', 'raqqos'], ['dragon', 'ajdar'], ['fireworks', 'mushakbozlik'], ['float', 'bayram aravasi'], ['amusement park', 'attraksionlar bog‘i'], ['mask', 'niqob'], ['musician', 'musiqachi'], ['pirate', 'qaroqchi']]) },
  ] },
  7: { book: 'Prepare!', units: [
    { title: 'Sports and games', topic: 'Present Simple', words: w([['basketball', 'basketbol'], ['chess', 'shaxmat'], ['cycling', 'velosport'], ['gymnastics', 'gimnastika'], ['swimming', 'suzish'], ['tennis', 'tennis'], ['volleyball', 'voleybol'], ['team', 'jamoa']]) },
    { title: 'This is my day', topic: 'Present Simple', words: w([['wake up', 'uyg‘onmoq', null, 'I wake up at seven o’clock.'], ['brush my teeth', 'tishlarimni yuvmoq', null, 'I brush my teeth after breakfast.'], ['have breakfast', 'nonushta qilmoq', null, 'We have breakfast together.'], ['go to school', 'maktabga bormoq', null, 'She goes to school by bus.'], ['do homework', 'uy vazifasini qilmoq', null, 'I do my homework in the evening.'], ['go to bed', 'uxlashga yotmoq', null, 'He goes to bed at ten.']]) },
    { title: 'Great sounds', topic: 'Present Continuous', words: w([['band', 'guruh (musiqa)'], ['concert', 'konsert'], ['singer', 'xonanda'], ['song', 'qo‘shiq'], ['album', 'albom'], ['piano', 'pianino'], ['loud', 'baland (ovoz)'], ['quiet', 'past (ovoz)']]) },
    { title: 'It was awesome!', topic: 'Past Simple', words: w([['amazing', 'ajoyib'], ['awful', 'dahshatli'], ['boring', 'zerikarli'], ['brilliant', 'zo‘r'], ['exciting', 'hayajonli'], ['scary', 'qo‘rqinchli'], ['terrible', 'juda yomon'], ['wonderful', 'ajoyib']]) },
    { title: 'Moments in history', topic: 'Past Continuous', words: w([['ancient', 'qadimiy'], ['century', 'asr'], ['discover', 'kashf qilmoq'], ['explorer', 'tadqiqotchi'], ['invent', 'ixtiro qilmoq'], ['king', 'qirol'], ['museum', 'muzey'], ['history', 'tarix']]) },
    { title: 'What a great job!', topic: 'have to', words: w([['doctor', 'shifokor'], ['engineer', 'muhandis'], ['firefighter', 'o‘t o‘chiruvchi'], ['journalist', 'jurnalist'], ['mechanic', 'mexanik'], ['nurse', 'hamshira'], ['pilot', 'uchuvchi'], ['vet', 'veterinar']]) },
    { title: 'An exciting trip', topic: 'going to', words: w([['airport', 'aeroport'], ['luggage', 'yuk'], ['passport', 'pasport'], ['ticket', 'chipta'], ['tourist', 'sayyoh'], ['journey', 'safar'], ['guide', 'gid'], ['hotel', 'mehmonxona']]) },
    { title: 'Favourite places', topic: 'Present Perfect', words: w([['cinema', 'kinoteatr'], ['library', 'kutubxona'], ['park', 'bog‘'], ['shopping centre', 'savdo markazi'], ['sports centre', 'sport markazi'], ['stadium', 'stadion'], ['zoo', 'hayvonot bog‘i'], ['café', 'kafe']]) },
    { title: 'Clothes and fashion', topic: 'Comparatives', words: w([['boots', 'etik'], ['dress', 'ko‘ylak (ayollar)'], ['jacket', 'kurtka'], ['jeans', 'jinsi shim'], ['scarf', 'sharf'], ['sweater', 'sviter'], ['trainers', 'krossovka'], ['T-shirt', 'futbolka']]) },
    { title: 'Buying things', topic: 'Countable / uncountable', words: w([['bargain', 'arzon xarid'], ['cash', 'naqd pul'], ['change', 'qaytim'], ['discount', 'chegirma'], ['price', 'narx'], ['receipt', 'chek'], ['sale', 'sotuv / aksiya'], ['customer', 'xaridor']]) },
  ] },
}

// ── Grammatika savollari (duel va darslar uchun) ──
const q = (topic, prompt, options, answer, explain) => ({ topic, prompt, options, answer, explain })
export const GRAMMAR = {
  middle: [
    q('Present Simple', 'She ___ to school by bus.', ['go', 'goes', 'going', 'gone'], 1, 'He/she/it bilan fe’lga -s qo‘shiladi.'),
    q('Present Simple', '___ you like pizza?', ['Does', 'Are', 'Do', 'Is'], 2, 'You bilan savol: Do.'),
    q('Past Simple', 'Yesterday I ___ my grandparents.', ['visit', 'visited', 'visits', 'visiting'], 1, 'Kecha — o‘tgan zamon: -ed.'),
    q('Past Simple', 'We ___ a dolphin at the aquarium.', ['see', 'seed', 'saw', 'seen'], 2, 'see → saw (noto‘g‘ri fe’l).'),
    q('Past Simple', 'Did you ___ to the park?', ['went', 'go', 'goes', 'going'], 1, 'Did dan keyin fe’lning asosiy shakli.'),
    q('Comparatives', 'A whale is ___ than a dolphin.', ['big', 'bigger', 'biggest', 'more big'], 1, 'Qisqa sifat: -er, undosh ikkilanadi.'),
    q('Comparatives', 'My sister is ___ than me.', ['more hardworking', 'hardworkinger', 'most hardworking', 'hardworking'], 0, 'Uzun sifat: more + sifat.'),
    q('Superlatives', 'The shark is the ___ sea animal.', ['dangerous', 'more dangerous', 'most dangerous', 'dangerousest'], 2, 'Eng — the most + uzun sifat.'),
    q('should / shouldn’t', 'You ___ litter in the park.', ['should', 'shouldn’t', 'must to', 'don’t should'], 1, 'Taqiqlangan ish — shouldn’t.'),
    q('going to', 'They ___ travel to Mars.', ['are going to', 'going to', 'is going to', 'goes to'], 0, 'They + are going to.'),
    q('have to', 'I ___ make my bed every morning.', ['have to', 'has to', 'having to', 'had'], 0, 'I + have to.'),
    q('could / couldn’t', 'In 1980 people ___ buy e-books.', ['could', 'couldn’t', 'can', 'can’t to'], 1, 'O‘sha paytda imkoni yo‘q edi — couldn’t.'),
  ],
  exam: [
    q('Present Perfect', 'I ___ in Tashkent since 2015.', ['live', 'lived', 'have lived', 'am living'], 2, 'Since + davom etayotgan holat → Present Perfect.'),
    q('Present Perfect', 'Have you ever ___ sushi?', ['eat', 'ate', 'eaten', 'eating'], 2, 'Have + V3: eat → eaten.'),
    q('Past Continuous', 'I ___ TV when the phone rang.', ['watched', 'was watching', 'am watching', 'have watched'], 1, 'Uzoq davom etgan harakat + qisqa voqea.'),
    q('Conditionals', 'If it rains tomorrow, we ___ at home.', ['stay', 'will stay', 'would stay', 'stayed'], 1, '1-tur shart gap: If + Present, will + V.'),
    q('Conditionals', 'If I ___ rich, I would travel the world.', ['am', 'was / were', 'will be', 'have been'], 1, '2-tur shart gap: If + Past, would + V.'),
    q('Passive', 'English ___ all over the world.', ['speaks', 'is spoken', 'is speaking', 'spoke'], 1, 'Majhul nisbat: be + V3.'),
    q('Passive', 'The bridge ___ in 1990.', ['built', 'was built', 'is built', 'has build'], 1, 'O‘tgan zamon majhul: was/were + V3.'),
    q('Articles', 'She is ___ honest person.', ['a', 'an', 'the', '—'], 1, 'Honest — h o‘qilmaydi, unli tovush: an.'),
    q('Prepositions', 'The meeting is ___ Monday.', ['in', 'at', 'on', 'by'], 2, 'Hafta kunlari bilan: on.'),
    q('Prepositions', 'He is interested ___ science.', ['on', 'in', 'at', 'for'], 1, 'interested in.'),
    q('Reported speech', 'She said she ___ tired.', ['is', 'was', 'will be', 'be'], 1, 'Ko‘chirma gapda zamon bir pog‘ona orqaga.'),
    q('Linking words', '___ it was raining, we went out.', ['Because', 'Although', 'So', 'Despite'], 1, 'Qarama-qarshilik: although + gap.'),
    q('Vocabulary', 'The government should ___ more money in education.', ['spend', 'invest', 'pay', 'give'], 1, 'invest in — sarmoya kiritmoq (akademik uslub).'),
    q('Vocabulary', 'Pollution has a negative ___ on health.', ['affect', 'effect', 'reason', 'result'], 1, 'Ot: effect; fe’l: affect.'),
  ],
}

export const WRITING_TASKS = [
  { id: 'w1', exam: 'ielts', title: 'IELTS Task 2', minWords: 250, prompt: 'Some people believe that children should start learning a foreign language at primary school. To what extent do you agree or disagree?' },
  { id: 'w2', exam: 'ielts', title: 'IELTS Task 2', minWords: 250, prompt: 'Many young people spend a lot of time on social media. Do the advantages of this outweigh the disadvantages?' },
  { id: 'w3', exam: 'multilevel', title: 'Multilevel — xat', minWords: 120, prompt: 'Your friend wants to visit Uzbekistan next summer. Write a letter giving advice about places to visit and things to do.' },
]

export const SPEAKING = [
  { id: 's1', text: 'I usually read in the evening because it helps me relax.', tips: { usually: ['/ˈjuːʒuəli/', '“ʒ” — “jurnal” so‘zidagi j kabi yumshoq: YUU-zhu-ə-li.'], evening: ['/ˈiːvnɪŋ/', 'Ikki bo‘g‘in: IIV-ning.'], relax: ['/rɪˈlæks/', 'Urg‘u ikkinchi bo‘g‘inda: ri-LAKS.'], the: ['/ðə/', '“th” — til uchi tishlar orasida.'] } },
  { id: 's2', text: 'In my opinion, the environment is the most important problem today.', tips: { opinion: ['/əˈpɪnjən/', 'Urg‘u o‘rtada: ə-PIN-yən.'], environment: ['/ɪnˈvaɪrənmənt/', 'in-VAI-rən-mənt — “r” yumshoq.'], important: ['/ɪmˈpɔːtnt/', 'im-POO-tnt.'] } },
  { id: 's3', text: 'Last summer I travelled to Samarkand with my family.', tips: { travelled: ['/ˈtrævld/', 'Oxiri “-ld”, ortiqcha unli qo‘shmang.'], summer: ['/ˈsʌmə/', '“u” — qisqa “a” ga yaqin.'], family: ['/ˈfæməli/', '“æ” — og‘izni kengroq oching.'] } },
]

export const TOPIC_LIST = ['Present Simple', 'Past Simple', 'Comparatives', 'Vocabulary', 'Listening', 'Reading']
