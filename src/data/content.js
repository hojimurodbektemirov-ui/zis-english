// O'quv kontenti. 1–4-sinf: KIDS_UNITS (sinf bo'yicha), 8–11-sinf: ZIS dasturi. 5–6-sinf: Guess What! 5/6, 7-sinf: Prepare! — O'zbekiston nashri (2021) mundarijasi.
// 5–6-sinf so'zlari darslik mundarijasidagi lug'at ro'yxatlaridan; 7-sinfda Unit 2 dan tashqari
// so'zlar platforma tomonidan mavzuga mos tanlangan. Admin panelidan qo'shish/o'zgartirish mumkin.

const w = (list) => list.map(([en, uz, pic, example]) => ({ en, uz, pic, example }))

// ── 1–4-sinf (Kids) ── har bir unitda: sinf, rangi, so'zlar (rasm-emoji bilan) va namunaviy ibora
const K = (id, grade, title, color, phrase, list) => ({ id, grade, title, color, phrase, words: w(list) })
export const KIDS_UNITS = [
  // 1-sinf
  K('k1', 1, 'Hello!', '#FFC93C', 'Hello! I’m Koko. What’s your name?', [['hello', 'salom', '👋'], ['goodbye', 'xayr', '🙋'], ['boy', 'o‘g‘il bola', '👦'], ['girl', 'qiz bola', '👧'], ['teacher', 'o‘qituvchi', '🧑‍🏫'], ['friend', 'do‘st', '🤝']]),
  K('k2', 1, 'Colours', '#F25C54', 'My ball is red.', [['red', 'qizil', '🔴'], ['blue', 'ko‘k', '🔵'], ['yellow', 'sariq', '🟡'], ['green', 'yashil', '🟢'], ['orange', 'to‘q sariq', '🟠'], ['purple', 'binafsha', '🟣']]),
  K('k3', 1, 'Numbers', '#2F7BF6', 'I’m seven. How old are you?', [['one', 'bir', '1️⃣'], ['two', 'ikki', '2️⃣'], ['three', 'uch', '3️⃣'], ['four', 'to‘rt', '4️⃣'], ['five', 'besh', '5️⃣'], ['ten', 'o‘n', '🔟']]),
  K('k8', 1, 'Toys', '#3AA7B8', 'I’ve got a kite.', [['ball', 'to‘p', '⚽'], ['doll', 'qo‘g‘irchoq', '🪆'], ['car', 'mashina', '🚗'], ['kite', 'varrak', '🪁'], ['robot', 'robot', '🤖'], ['teddy bear', 'ayiqcha', '🧸']]),
  K('k9', 1, 'Shapes', '#E0A800', 'It’s a big star.', [['circle', 'doira', '⚪'], ['square', 'kvadrat', '⬛'], ['triangle', 'uchburchak', '🔺'], ['star', 'yulduz', '⭐'], ['heart', 'yurak', '❤️'], ['diamond', 'romb', '🔷']]),
  K('k10', 1, 'My classroom', '#8B5CF6', 'This is my pencil.', [['pen', 'ruchka', '🖊️'], ['pencil', 'qalam', '✏️'], ['book', 'kitob', '📕'], ['bag', 'sumka', '🎒'], ['ruler', 'chizg‘ich', '📏'], ['scissors', 'qaychi', '✂️']]),
  // 2-sinf
  K('k4', 2, 'Animals', '#18794E', 'I like cats. A dog can run.', [['cat', 'mushuk', '🐱'], ['dog', 'it', '🐶'], ['fish', 'baliq', '🐟'], ['bird', 'qush', '🐦'], ['horse', 'ot', '🐴'], ['rabbit', 'quyon', '🐰']]),
  K('k5', 2, 'My family', '#8B5CF6', 'This is my mum. She’s kind.', [['mum', 'oyi', '👩'], ['dad', 'dada', '👨'], ['sister', 'opa / singil', '👧'], ['brother', 'aka / uka', '👦'], ['grandma', 'buvi', '👵'], ['grandpa', 'bobo', '👴']]),
  K('k6', 2, 'Food', '#FF7A3D', 'I like bread. I don’t like eggs.', [['apple', 'olma', '🍎'], ['bread', 'non', '🍞'], ['milk', 'sut', '🥛'], ['egg', 'tuxum', '🥚'], ['banana', 'banan', '🍌'], ['water', 'suv', '💧']]),
  K('k7', 2, 'My body', '#E0A800', 'I’ve got two eyes and one nose.', [['head', 'bosh', '🙂'], ['eye', 'ko‘z', '👁️'], ['ear', 'quloq', '👂'], ['nose', 'burun', '👃'], ['hand', 'qo‘l', '✋'], ['foot', 'oyoq', '🦶']]),
  K('k11', 2, 'Fruit', '#F25C54', 'Can I have a pear, please?', [['grapes', 'uzum', '🍇'], ['melon', 'qovun', '🍈'], ['cherry', 'gilos', '🍒'], ['strawberry', 'qulupnay', '🍓'], ['pear', 'nok', '🍐'], ['lemon', 'limon', '🍋']]),
  K('k12', 2, 'Weather', '#2F7BF6', 'What’s the weather like? It’s sunny.', [['sunny', 'quyoshli', '☀️'], ['rainy', 'yomg‘irli', '🌧️'], ['snowy', 'qorli', '❄️'], ['windy', 'shamolli', '💨'], ['cloudy', 'bulutli', '☁️'], ['rainbow', 'kamalak', '🌈']]),
  // 3-sinf
  K('k13', 3, 'Clothes', '#3AA7B8', 'I’m wearing a blue shirt.', [['hat', 'shlyapa', '🎩'], ['shirt', 'ko‘ylak', '👕'], ['dress', 'ko‘ylak (qizlar)', '👗'], ['shoes', 'poyabzal', '👟'], ['socks', 'paypoq', '🧦'], ['coat', 'palto', '🧥']]),
  K('k14', 3, 'My house', '#FF7A3D', 'There is a bed in my room.', [['house', 'uy', '🏠'], ['bed', 'karavot', '🛏️'], ['chair', 'stul', '🪑'], ['door', 'eshik', '🚪'], ['window', 'deraza', '🪟'], ['bath', 'vanna', '🛁']]),
  K('k15', 3, 'Transport', '#2F7BF6', 'I go to school by bus.', [['bus', 'avtobus', '🚌'], ['train', 'poyezd', '🚆'], ['plane', 'samolyot', '✈️'], ['bike', 'velosiped', '🚲'], ['boat', 'qayiq', '⛵'], ['taxi', 'taksi', '🚕']]),
  K('k16', 3, 'On the farm', '#18794E', 'The cow says “moo”.', [['cow', 'sigir', '🐄'], ['sheep', 'qo‘y', '🐑'], ['chicken', 'tovuq', '🐔'], ['goat', 'echki', '🐐'], ['duck', 'o‘rdak', '🦆'], ['donkey', 'eshak', '🫏']]),
  K('k17', 3, 'Seasons', '#E0A800', 'In winter it’s cold. I like summer.', [['spring', 'bahor', '🌸'], ['summer', 'yoz', '🏖️'], ['autumn', 'kuz', '🍂'], ['winter', 'qish', '⛄'], ['sun', 'quyosh', '☀️'], ['moon', 'oy', '🌙']]),
  K('k18', 3, 'Feelings', '#F25C54', 'I’m happy today!', [['happy', 'xursand', '😀'], ['sad', 'xafa', '😢'], ['angry', 'jahldor', '😠'], ['tired', 'charchagan', '😴'], ['scared', 'qo‘rqqan', '😨'], ['surprised', 'hayron', '😲']]),
  // 4-sinf
  K('k19', 4, 'Jobs', '#8B5CF6', 'My dad is a doctor. He works in a hospital.', [['doctor', 'shifokor', '🧑‍⚕️'], ['farmer', 'fermer', '🧑‍🌾'], ['cook', 'oshpaz', '🧑‍🍳'], ['pilot', 'uchuvchi', '🧑‍✈️'], ['police officer', 'politsiyachi', '👮'], ['firefighter', 'o‘t o‘chiruvchi', '🧑‍🚒']]),
  K('k20', 4, 'In town', '#3AA7B8', 'Where is the park? It’s next to the school.', [['school', 'maktab', '🏫'], ['hospital', 'kasalxona', '🏥'], ['shop', 'do‘kon', '🏪'], ['park', 'bog‘', '🏞️'], ['bank', 'bank', '🏦'], ['library', 'kutubxona', '📚']]),
  K('k21', 4, 'Sports', '#18794E', 'I can swim, but I can’t play tennis.', [['football', 'futbol', '⚽'], ['basketball', 'basketbol', '🏀'], ['tennis', 'tennis', '🎾'], ['swimming', 'suzish', '🏊'], ['running', 'yugurish', '🏃'], ['boxing', 'boks', '🥊']]),
  K('k22', 4, 'Vegetables', '#FF7A3D', 'There are some carrots. There aren’t any onions.', [['carrot', 'sabzi', '🥕'], ['potato', 'kartoshka', '🥔'], ['tomato', 'pomidor', '🍅'], ['onion', 'piyoz', '🧅'], ['cucumber', 'bodring', '🥒'], ['corn', 'makkajo‘xori', '🌽']]),
  K('k23', 4, 'Wild animals', '#E0A800', 'Elephants are bigger than lions.', [['lion', 'sher', '🦁'], ['tiger', 'yo‘lbars', '🐯'], ['elephant', 'fil', '🐘'], ['monkey', 'maymun', '🐒'], ['bear', 'ayiq', '🐻'], ['giraffe', 'jirafa', '🦒']]),
  K('k24', 4, 'Hobbies', '#F25C54', 'I like drawing. She likes singing.', [['reading', 'kitob o‘qish', '📖'], ['drawing', 'rasm chizish', '🎨'], ['singing', 'qo‘shiq aytish', '🎤'], ['dancing', 'raqs', '💃'], ['cooking', 'ovqat pishirish', '🍳'], ['gaming', 'o‘yin o‘ynash', '🎮']]),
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
  // ── 8–11-sinf: ZIS dasturi (mavzular maktab o'quv rejasiga yaqin, so'zlar platforma tomonidan tanlangan) ──
  8: { book: 'ZIS English 8', units: [
    { title: 'Friendship', topic: 'Present Perfect', words: w([['loyal', 'sadoqatli'], ['trust', 'ishonch'], ['argue', 'bahslashmoq'], ['support', 'qo‘llab-quvvatlamoq'], ['apologise', 'kechirim so‘ramoq'], ['get on well', 'yaxshi chiqishmoq'], ['rely on', 'tayanmoq'], ['share', 'baham ko‘rmoq']]) },
    { title: 'Healthy lifestyle', topic: 'Modal verbs', words: w([['diet', 'parhez / ovqatlanish tartibi'], ['exercise', 'jismoniy mashq'], ['habit', 'odat'], ['vitamins', 'vitaminlar'], ['stress', 'stress'], ['junk food', 'zararli ovqat'], ['fit', 'baquvvat'], ['balanced', 'muvozanatli']]) },
    { title: 'Great inventions', topic: 'Passive', words: w([['invention', 'ixtiro'], ['inventor', 'ixtirochi'], ['device', 'qurilma'], ['discover', 'kashf qilmoq'], ['wheel', 'g‘ildirak'], ['printing press', 'bosmaxona'], ['telescope', 'teleskop'], ['patent', 'patent']]) },
    { title: 'Travel and tourism', topic: 'Future forms', words: w([['destination', 'borish manzili'], ['sightseeing', 'diqqatga sazovor joylarni ko‘rish'], ['accommodation', 'turar joy'], ['book', 'band qilmoq'], ['abroad', 'chet elda'], ['souvenir', 'esdalik sovg‘a'], ['currency', 'valyuta'], ['itinerary', 'sayohat rejasi']]) },
    { title: 'The Great Silk Road', topic: 'Past Continuous', words: w([['caravan', 'karvon'], ['merchant', 'savdogar'], ['trade', 'savdo'], ['silk', 'ipak'], ['spices', 'ziravorlar'], ['route', 'yo‘nalish'], ['ancient city', 'qadimiy shahar'], ['heritage', 'meros']]) },
    { title: 'Media and news', topic: 'Articles', words: w([['headline', 'sarlavha'], ['article', 'maqola'], ['channel', 'kanal'], ['advertisement', 'reklama'], ['audience', 'tomoshabinlar'], ['broadcast', 'efirga uzatmoq'], ['reporter', 'muxbir'], ['podcast', 'podkast']]) },
  ] },
  9: { book: 'ZIS English 9', units: [
    { title: 'Education', topic: 'Conditionals', words: w([['subject', 'fan'], ['exam', 'imtihon'], ['mark', 'baho'], ['graduate', 'bitirmoq'], ['scholarship', 'grant / stipendiya'], ['lecture', 'ma’ruza'], ['knowledge', 'bilim'], ['revise', 'takrorlamoq']]) },
    { title: 'Our planet', topic: 'Passive', words: w([['pollution', 'ifloslanish'], ['recycle', 'qayta ishlamoq'], ['climate change', 'iqlim o‘zgarishi'], ['endangered', 'yo‘qolib ketish xavfidagi'], ['drought', 'qurg‘oqchilik'], ['waste', 'chiqindi'], ['renewable', 'qayta tiklanadigan'], ['protect', 'himoya qilmoq']]) },
    { title: 'Careers', topic: 'Gerund / Infinitive', words: w([['career', 'kasb yo‘li'], ['salary', 'maosh'], ['employer', 'ish beruvchi'], ['interview', 'suhbat (ishga)'], ['skill', 'ko‘nikma'], ['experience', 'tajriba'], ['apply', 'ariza bermoq'], ['colleague', 'hamkasb']]) },
    { title: 'Technology', topic: 'Relative clauses', words: w([['software', 'dasturiy ta’minot'], ['app', 'ilova'], ['download', 'yuklab olmoq'], ['password', 'parol'], ['artificial intelligence', 'sun’iy intellekt'], ['data', 'ma’lumotlar'], ['screen', 'ekran'], ['update', 'yangilamoq']]) },
    { title: 'Sport and competition', topic: 'Prepositions', words: w([['athlete', 'sportchi'], ['champion', 'chempion'], ['coach', 'murabbiy'], ['tournament', 'turnir'], ['medal', 'medal'], ['referee', 'hakam'], ['score', 'gol urmoq / hisob'], ['opponent', 'raqib']]) },
    { title: 'Culture and traditions', topic: 'Used to', words: w([['tradition', 'an’ana'], ['custom', 'urf-odat'], ['celebrate', 'nishonlamoq'], ['wedding', 'to‘y'], ['hospitality', 'mehmondo‘stlik'], ['generation', 'avlod'], ['national dress', 'milliy kiyim'], ['craft', 'hunarmandchilik']]) },
  ] },
  10: { book: 'ZIS English 10', units: [
    { title: 'Global issues', topic: 'Conditionals', words: w([['poverty', 'qashshoqlik'], ['hunger', 'ochlik'], ['unemployment', 'ishsizlik'], ['charity', 'xayriya'], ['volunteer', 'ko‘ngilli'], ['inequality', 'tengsizlik'], ['solution', 'yechim'], ['crisis', 'inqiroz']]) },
    { title: 'Science and discovery', topic: 'Passive', words: w([['experiment', 'tajriba'], ['research', 'tadqiqot'], ['laboratory', 'laboratoriya'], ['theory', 'nazariya'], ['evidence', 'dalil'], ['scientist', 'olim'], ['hypothesis', 'gipoteza'], ['breakthrough', 'katta kashfiyot']]) },
    { title: 'Health and medicine', topic: 'Modal verbs', words: w([['symptom', 'kasallik belgisi'], ['treatment', 'davolash'], ['prescription', 'retsept'], ['vaccine', 'vaksina'], ['disease', 'kasallik'], ['recover', 'tuzalmoq'], ['surgeon', 'jarroh'], ['prevention', 'oldini olish']]) },
    { title: 'Money and economy', topic: 'Reported speech', words: w([['income', 'daromad'], ['expense', 'xarajat'], ['loan', 'kredit / qarz'], ['invest', 'sarmoya kiritmoq'], ['profit', 'foyda'], ['tax', 'soliq'], ['budget', 'byudjet'], ['savings', 'jamg‘arma']]) },
    { title: 'City life', topic: 'Relative clauses', words: w([['urban', 'shaharga oid'], ['rural', 'qishloqqa oid'], ['population', 'aholi'], ['traffic jam', 'tirbandlik'], ['infrastructure', 'infratuzilma'], ['suburb', 'shahar chekkasi'], ['skyscraper', 'osmono‘par bino'], ['public transport', 'jamoat transporti']]) },
    { title: 'Art and literature', topic: 'Linking words', words: w([['novel', 'roman'], ['poet', 'shoir'], ['masterpiece', 'durdona asar'], ['exhibition', 'ko‘rgazma'], ['character', 'qahramon (asarda)'], ['plot', 'syujet'], ['author', 'muallif'], ['critic', 'tanqidchi']]) },
  ] },
  11: { book: 'ZIS English 11', units: [
    { title: 'University and the future', topic: 'Future forms', words: w([['degree', 'ilmiy daraja / diplom'], ['faculty', 'fakultet'], ['entrance exam', 'kirish imtihoni'], ['tuition fee', 'o‘qish to‘lovi'], ['major', 'mutaxassislik'], ['campus', 'kampus'], ['deadline', 'oxirgi muddat'], ['ambition', 'maqsad-intilish']]) },
    { title: 'Globalisation', topic: 'Linking words', words: w([['globalisation', 'globallashuv'], ['multinational', 'transmilliy'], ['influence', 'ta’sir'], ['migration', 'migratsiya'], ['cultural identity', 'madaniy o‘zlik'], ['export', 'eksport'], ['import', 'import'], ['interdependence', 'o‘zaro bog‘liqlik']]) },
    { title: 'Media literacy', topic: 'Reported speech', words: w([['fake news', 'soxta yangilik'], ['source', 'manba'], ['bias', 'xolis emaslik'], ['reliable', 'ishonchli'], ['fact-check', 'faktni tekshirmoq'], ['misleading', 'chalg‘ituvchi'], ['privacy', 'shaxsiy daxlsizlik'], ['influencer', 'influenser']]) },
    { title: 'Work and society', topic: 'Gerund / Infinitive', words: w([['remote work', 'masofaviy ish'], ['work-life balance', 'ish va hayot muvozanati'], ['promotion', 'lavozim ko‘tarilishi'], ['entrepreneur', 'tadbirkor'], ['startup', 'startap'], ['productivity', 'samaradorlik'], ['teamwork', 'jamoaviy ish'], ['leadership', 'yetakchilik']]) },
    { title: 'Energy and environment', topic: 'Conditionals', words: w([['sustainable', 'barqaror'], ['carbon footprint', 'uglerod izi'], ['fossil fuels', 'qazilma yoqilg‘i'], ['emissions', 'zararli chiqindilar'], ['solar panel', 'quyosh paneli'], ['conservation', 'muhofaza qilish'], ['biodiversity', 'biologik xilma-xillik'], ['deforestation', 'o‘rmonlarni kesish']]) },
    { title: 'Academic English', topic: 'Vocabulary', words: w([['analyse', 'tahlil qilmoq'], ['significant', 'muhim'], ['approach', 'yondashuv'], ['consequence', 'oqibat'], ['illustrate', 'misol bilan ko‘rsatmoq'], ['indicate', 'ko‘rsatmoq / dalolat bermoq'], ['assume', 'taxmin qilmoq'], ['whereas', 'holbuki']]) },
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
    q('Articles', '___ Amu Darya is a long river.', ['A', 'An', 'The', '—'], 2, 'Daryo nomlari oldidan: the.'),
    q('Modal verbs', 'You ___ wear a seatbelt. It’s the law.', ['must', 'might', 'could', 'would'], 0, 'Qonun / majburiyat: must.'),
    q('Modal verbs', 'Her car is outside, so she ___ be at home.', ['must', 'can’t', 'mustn’t', 'needn’t'], 0, 'Mantiqiy xulosa (ishonch bilan): must be.'),
    q('Modal verbs', 'You ___ eat so much sugar. It’s bad for you.', ['shouldn’t', 'mustn’t to', 'don’t should', 'needn’t to'], 0, 'Maslahat: should / shouldn’t + V.'),
    q('Gerund / Infinitive', 'I really enjoy ___ detective stories.', ['read', 'to read', 'reading', 'reads'], 2, 'enjoy + V-ing.'),
    q('Gerund / Infinitive', 'She decided ___ medicine at university.', ['study', 'studying', 'to study', 'studied'], 2, 'decide + to V.'),
    q('Gerund / Infinitive', 'He is very good at ___.', ['swim', 'swimming', 'to swim', 'swims'], 1, 'Predlogdan keyin V-ing.'),
    q('Relative clauses', 'The man ___ lives next door is a doctor.', ['which', 'who', 'whose', 'where'], 1, 'Odam haqida: who.'),
    q('Relative clauses', 'This is the town ___ I was born.', ['which', 'where', 'who', 'when'], 1, 'Joy haqida: where.'),
    q('Relative clauses', 'The girl ___ phone was stolen called the police.', ['who', 'whose', 'which', 'that'], 1, 'Egalik: whose.'),
    q('Future forms', 'Look at those clouds! It ___ rain.', ['is going to', 'will', 'rains', 'is raining'], 0, 'Ko‘rinib turgan dalil asosida bashorat: going to.'),
    q('Future forms', 'I think robots ___ do most jobs in the future.', ['will', 'are going', 'do', 'are doing'], 0, 'Fikr / taxmin: will.'),
    q('Future forms', 'The train ___ at 7:30 tomorrow morning.', ['leaves', 'will leaving', 'is leave', 'leave'], 0, 'Jadval bo‘yicha kelajak: Present Simple.'),
    q('Used to', 'When I was a child, I ___ play in the street every day.', ['used to', 'use to', 'was used to', 'am used to'], 0, 'O‘tmishdagi odat: used to + V.'),
    q('Used to', 'Did you ___ live in Bukhara?', ['used to', 'use to', 'using to', 'uses to'], 1, 'Did bilan: use to (d siz).'),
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
