// CEFR A1–A2 darslari. Andoza: British Council LearnEnglish va Cambridge "English Grammar in Use" tuzilishi
// (qoida → misollar → mashq). Matnlar platforma uchun yozilgan.
import { L, M, G } from './helpers.js'

export const A1 = [
  L('a1-be', 'To be: am / is / are', 'grammar', {
    intro: 'Ingliz tilida “bo‘lmoq” fe’li — to be. U o‘zbek tilidagi “-man, -san, -dir” qo‘shimchalari vazifasini bajaradi va deyarli har bir gapda uchraydi.',
    points: [
      { h: 'Shakllari', t: 'I → am · he / she / it → is · you / we / they → are. Og‘zaki nutqda qisqa shakl: I’m, she’s, they’re.', ex: ['I am a student. → I’m a student.', 'She is from Tashkent.', 'We are in class 5B.'] },
      { h: 'Inkor va savol', t: 'Inkor: not qo‘shiladi (isn’t, aren’t; lekin I’m not). Savolda fe’l egadan oldinga chiqadi.', ex: ['He isn’t at home.', 'Are you tired? — Yes, I am. / No, I’m not.', 'Is it cold today?'] },
    ],
    tips: ['“I am agree” deb aytilmaydi — to‘g‘ri shakl: I agree.', 'Yoshni ham to be bilan aytamiz: I am 12 (years old). “I have 12 years” — xato.'],
    practice: [
      M('My brother ___ a doctor.', ['is', 'am', 'are', 'be']),
      M('___ you from Samarkand?', ['Are', 'Is', 'Am', 'Do']),
      M('They ___ at school today. They are ill.', ['aren’t', 'isn’t', 'not', 'don’t']),
      G('I ___ (to be) twelve years old.', 'am', 'I bilan doim am.'),
      G('“Is she your sister?” — “Yes, she ___.”', 'is', 'Qisqa javobda qisqartma ishlatilmaydi: Yes, she is.'),
      M('Choose the correct sentence.', ['I am 14 years old.', 'I have 14 years.', 'I 14 years old.', 'I is 14 years old.'], 'Yosh to be bilan aytiladi.'),
    ],
  }),
  L('a1-present', 'Present Simple: har kungi ishlar', 'grammar', {
    intro: 'Present Simple — odatlar, doimiy holatlar va umumiy haqiqatlar uchun. “Har kuni”, “odatda”, “hech qachon” degan ma’no bo‘lsa — shu zamon.',
    points: [
      { h: 'He / she / it + -s', t: 'Uchinchi shaxs birlikda fe’lga -s yoki -es qo‘shiladi: works, watches, goes, studies.', ex: ['I play football. → He plays football.', 'She watches TV in the evening.', 'My father goes to work by bus.'] },
      { h: 'do / does', t: 'Inkor va savolda yordamchi fe’l: do (I, you, we, they) va does (he, she, it). Does dan keyin fe’l -s siz bo‘ladi.', ex: ['I don’t like coffee.', 'Does she speak English?', 'He doesn’t live here.'] },
      { h: 'Chastota ravishlari', t: 'always, usually, often, sometimes, never — asosiy fe’ldan oldin, lekin to be dan keyin turadi.', ex: ['I usually get up at 7.', 'She is never late.'] },
    ],
    tips: ['“She don’t…” — eng ko‘p uchraydigan xato. He/she/it bilan doim doesn’t.'],
    practice: [
      M('My sister ___ English every day.', ['studies', 'study', 'studys', 'is study']),
      M('___ your father work in a bank?', ['Does', 'Do', 'Is', 'Are']),
      M('Tom ___ like fish.', ['doesn’t', 'don’t', 'isn’t', 'not']),
      G('She ___ (go) to school by bus.', 'goes'),
      M('Choose the correct sentence.', ['I often play chess with my grandfather.', 'I play often chess with my grandfather.', 'Often I play chess often.', 'I play chess with often my grandfather.']),
      G('Does he ___ (watch) TV in the morning?', 'watch', 'Does dan keyin fe’l asl shaklda.'),
    ],
  }),
  L('a1-there', 'There is / there are va joy predloglari', 'grammar', {
    intro: 'Biror joyda nimadir “bor”ligini aytish uchun there is (birlik) va there are (ko‘plik) ishlatiladi.',
    points: [
      { h: 'Birlik va ko‘plik', t: 'There is a… / There are some… Inkor: there isn’t any / there aren’t any. Savol: Is there…? Are there…?', ex: ['There is a park near my house.', 'There are 25 students in our class.', 'Are there any shops here?'] },
      { h: 'Joy predloglari', t: 'in (ichida), on (ustida), under (ostida), next to (yonida), between (o‘rtasida), in front of (oldida), behind (orqasida).', ex: ['The cat is under the table.', 'The bank is between the café and the school.'] },
    ],
    vocab: [['kitchen', 'oshxona'], ['bedroom', 'yotoqxona'], ['wardrobe', 'shkaf (kiyim)'], ['shelf', 'javon'], ['sofa', 'divan'], ['window', 'deraza'], ['floor', 'pol / qavat'], ['wall', 'devor']],
    practice: [
      M('There ___ three windows in my room.', ['are', 'is', 'be', 'has']),
      M('___ there a bank near here?', ['Is', 'Are', 'Do', 'Has']),
      M('The keys are ___ the table. (ustida)', ['on', 'in', 'under', 'between']),
      G('There ___ any milk in the fridge. (inkor, qisqa shakl)', ['isnt', 'is not'], 'Milk sanalmaydi → birlik: isn’t.'),
      M('The shop is ___ the bank and the post office.', ['between', 'next', 'behind of', 'in']),
      G('My bag is ___ the chair. (ostida)', 'under'),
    ],
  }),
  L('a1-can', 'Can / can’t: qobiliyat va ruxsat', 'grammar', {
    intro: 'Can — “qila olaman” va “mumkinmi?” ma’nosida. Barcha shaxslar uchun bir xil, -s qo‘shilmaydi.',
    points: [
      { h: 'Tuzilishi', t: 'can + fe’lning asl shakli. Inkor: can’t (cannot). Savol: Can you…?', ex: ['I can swim.', 'She can’t drive.', 'Can you help me, please?'] },
      { h: 'Ruxsat so‘rash', t: 'Can I…? — og‘zaki; Could I…? — muloyimroq.', ex: ['Can I open the window?', 'Could I borrow your pen?'] },
    ],
    tips: ['“She cans” yoki “I can to swim” — xato. Can dan keyin to qo‘yilmaydi.'],
    practice: [
      M('My little brother ___ read yet. He is only three.', ['can’t', 'can', 'doesn’t can', 'not can']),
      M('Choose the correct sentence.', ['She can play the piano.', 'She cans play the piano.', 'She can to play the piano.', 'She can plays the piano.']),
      M('___ I use your phone, please?', ['Could', 'Do', 'Am', 'Does']),
      G('“Can you speak Russian?” — “Yes, I ___.”', 'can'),
      G('Birds ___ fly, but penguins can’t.', 'can'),
    ],
  }),
  L('a1-articles', 'A / an / the va ko‘plik', 'grammar', {
    intro: 'O‘zbek tilida artikl yo‘q, shuning uchun bu mavzu ko‘p xatoga sabab bo‘ladi. Qoidasi oddiy: birinchi marta — a/an, ma’lum narsa — the.',
    points: [
      { h: 'a yoki an', t: 'Tovushga qaraladi: unli tovushdan oldin an (an apple, an hour), undosh tovushdan oldin a (a car, a university).', ex: ['an egg, an umbrella, an hour', 'a book, a European city, a uniform'] },
      { h: 'the', t: 'Gapda oldin aytilgan yoki yagona narsa: the sun, the Internet, the teacher (bizning ustoz).', ex: ['I have a dog. The dog is black.', 'The moon is beautiful tonight.'] },
      { h: 'Ko‘plik', t: 'Odatda -s/-es: books, boxes. Noto‘g‘ri shakllar: man → men, child → children, tooth → teeth, person → people.', ex: ['two children', 'many people', 'three women'] },
    ],
    practice: [
      M('She is ___ engineer.', ['an', 'a', 'the', '—']),
      M('I bought a book. ___ book is very interesting.', ['The', 'A', 'An', '—']),
      M('Which plural is correct?', ['children', 'childs', 'childrens', 'childes']),
      G('It takes ___ hour to get there. (a yoki an)', 'an', 'hour — “h” o‘qilmaydi, unli tovush bilan boshlanadi.'),
      G('one tooth → two ___', 'teeth'),
      M('He wants to go to ___ university in London.', ['a', 'an', 'the a', '—'], 'university “yu” tovushi bilan boshlanadi → a.'),
    ],
  }),
  L('a1-family', 'Lug‘at: oila va kun tartibi', 'vocab', {
    intro: 'Eng ko‘p ishlatiladigan 16 ta so‘z va ibora. Har birini ovoz bilan tinglang va o‘zingiz haqida gap tuzing.',
    vocab: [['parents', 'ota-ona'], ['grandmother', 'buvi'], ['uncle', 'amaki / tog‘a'], ['aunt', 'amma / xola'], ['cousin', 'amakivachcha / xolavachcha'], ['only child', 'yolg‘iz farzand'], ['get up', 'turmoq (uyqudan)'], ['have breakfast', 'nonushta qilmoq'], ['go to school', 'maktabga bormoq'], ['do homework', 'uy vazifasini bajarmoq'], ['have a shower', 'dush qabul qilmoq'], ['go to bed', 'uxlashga yotmoq'], ['twins', 'egizaklar'], ['husband / wife', 'er / xotin'], ['look after', 'qaramoq, g‘amxo‘rlik qilmoq'], ['spend time with', 'vaqt o‘tkazmoq']],
    points: [{ h: 'Namuna matn', t: 'I get up at seven and have breakfast with my parents. I go to school at eight. In the evening I do my homework and spend time with my little brother. I go to bed at ten.', ex: [] }],
    practice: [
      M('Your mother’s sister is your…', ['aunt', 'uncle', 'cousin', 'niece']),
      M('I ___ my homework after dinner.', ['do', 'make', 'have', 'go']),
      M('I ___ a shower every morning.', ['have', 'do', 'make', 'go']),
      G('Two children born on the same day to the same mother are ___.', 'twins'),
      G('I usually go to ___ at 10 pm.', 'bed'),
    ],
  }),
  L('a1-numbers', 'Lug‘at: son, vaqt, narx', 'vocab', {
    intro: 'Listening imtihonlarida son, vaqt va narx eng ko‘p so‘raladi. Ayniqsa -teen va -ty farqiga e’tibor bering.',
    points: [
      { h: '-teen va -ty', t: 'thirTEEN (13) — urg‘u oxirida; THIRty (30) — urg‘u boshida. 14/40, 15/50, 16/60… xuddi shunday.', ex: ['She is fifteen.', 'It costs fifty pounds.'] },
      { h: 'Vaqt', t: 'It’s half past seven (7:30), a quarter to nine (8:45), ten past six (6:10). Rasmiy: seven thirty.', ex: ['What time is it? — It’s a quarter past three.'] },
      { h: 'Narx', t: '£3.50 — three pounds fifty; $12.99 — twelve ninety-nine.', ex: ['How much is it? — It’s four ninety-nine.'] },
    ],
    practice: [
      M('8:45 = ?', ['a quarter to nine', 'a quarter past eight', 'half past eight', 'a quarter to eight']),
      M('7:30 = ?', ['half past seven', 'half past eight', 'half to seven', 'seven half']),
      G('Write the number: “forty-two” = ___', '42'),
      M('Which word has the stress at the END?', ['fourteen', 'forty', 'fifty', 'sixty']),
      G('6:10 = ten ___ six', 'past'),
    ],
  }),
  L('a1-intro', 'Ko‘nikma: o‘zingizni tanishtirish', 'skill', {
    intro: 'Har qanday suhbat, Multilevel va IELTS Speaking Part 1 shu bilan boshlanadi. 5 ta tayyor qolip yodlab oling.',
    points: [
      { h: 'Qoliplar', t: 'Ism, yosh, yashash joyi, o‘qish/ish, qiziqish.', ex: ['My name is Aziz. I’m 13 years old.', 'I’m from Tashkent, but I live in Chirchiq now.', 'I’m a student at Zafar International School.', 'In my free time I like playing football and reading.', 'Nice to meet you!'] },
      { h: 'Savollar', t: 'What’s your name? · Where are you from? · What do you do? · What do you like doing?', ex: [] },
    ],
    tips: ['“What do you do?” — kasbingiz/mashg‘ulotingiz nima degani, “hozir nima qilyapsiz” emas.'],
    practice: [
      M('“What do you do?” means…', ['What is your job or study?', 'What are you doing now?', 'What did you do yesterday?', 'Do you like doing things?']),
      M('Choose the best reply: “Nice to meet you.”', ['Nice to meet you too.', 'Yes, I meet.', 'Thank you, bye.', 'I’m fine.']),
      M('I ___ from Bukhara.', ['am', 'is', 'have', 'do']),
      G('In my free time I like ___ (read) books.', 'reading', 'like + -ing.'),
    ],
  }),
]

export const A2 = [
  L('a2-past', 'Past Simple: o‘tgan zamon', 'grammar', {
    intro: 'Tugagan voqealar uchun: yesterday, last week, in 2020, two days ago bilan ishlatiladi.',
    points: [
      { h: 'To‘g‘ri fe’llar', t: '-ed qo‘shiladi: worked, played, studied, stopped (undosh ikkilanadi).', ex: ['I watched a film last night.', 'We visited our grandparents.'] },
      { h: 'Noto‘g‘ri fe’llar', t: 'Yodlash kerak: go → went, see → saw, buy → bought, eat → ate, take → took, write → wrote.', ex: ['She went to Samarkand last summer.', 'I bought a new phone.'] },
      { h: 'did / didn’t', t: 'Savol va inkorda did; fe’l asl shaklga qaytadi.', ex: ['Did you see him? — Yes, I did.', 'I didn’t go out yesterday.'] },
    ],
    tips: ['“I didn’t went” — xato. did dan keyin doim asl shakl: I didn’t go.'],
    practice: [
      M('We ___ to the cinema last Saturday.', ['went', 'go', 'goed', 'have gone']),
      M('___ you finish your homework yesterday?', ['Did', 'Do', 'Were', 'Have']),
      M('She didn’t ___ the answer.', ['know', 'knew', 'knows', 'known']),
      G('I ___ (buy) a new jacket last week.', 'bought'),
      G('They ___ (stop) the car and got out.', 'stopped'),
      G('He ___ (write) a letter to his friend two days ago.', 'wrote'),
    ],
  }),
  L('a2-continuous', 'Present Continuous yoki Present Simple?', 'grammar', {
    intro: 'Continuous — hozir, shu daqiqada yoki vaqtinchalik bo‘layotgan ish. Simple — odat va doimiy holat.',
    points: [
      { h: 'Tuzilishi', t: 'am / is / are + fe’l-ing.', ex: ['Look! It’s raining.', 'I’m reading a great book this week.'] },
      { h: 'Taqqoslash', t: 'I usually walk to school, but today I’m taking a taxi.', ex: ['She works in a bank. (doimiy)', 'She is working from home this month. (vaqtinchalik)'] },
      { h: 'Holat fe’llari', t: 'know, like, love, want, need, believe, understand — odatda Continuous’da ishlatilmaydi.', ex: ['I know the answer. (✗ I am knowing)'] },
    ],
    practice: [
      M('Be quiet! The baby ___.', ['is sleeping', 'sleeps', 'sleep', 'slept']),
      M('My dad ___ coffee every morning.', ['drinks', 'is drinking', 'drink', 'drinking']),
      M('I ___ what you mean.', ['understand', 'am understanding', 'understanding', 'am understand']),
      G('Look! They ___ (play) football in the rain.', ['are playing', 're playing']),
      M('This week she ___ at her aunt’s house.', ['is staying', 'stays', 'stay', 'staying']),
    ],
  }),
  L('a2-future', 'Kelasi zamon: going to va will', 'grammar', {
    intro: 'Rejalashtirilgan ish — going to. Hozir qaror qilingan ish, va’da yoki taxmin — will.',
    points: [
      { h: 'going to', t: 'Oldindan qilingan reja yoki ko‘rinib turgan dalil.', ex: ['I’m going to study medicine.', 'Look at those clouds — it’s going to rain.'] },
      { h: 'will', t: 'Shu daqiqadagi qaror, taklif, va’da, umumiy taxmin.', ex: ['The phone is ringing. — I’ll answer it.', 'I think it will be a great match.', 'I’ll help you, don’t worry.'] },
    ],
    practice: [
      M('“I’ve got a headache.” — “Wait, I ___ get you some water.”', ['’ll', '’m going to', 'am', 'going to']),
      M('We ___ visit Paris next summer. We bought the tickets.', ['are going to', 'will', 'go to', 'are go']),
      M('Careful! You ___ fall!', ['are going to', 'will to', 'go to', 'are going']),
      G('I think people ___ live on Mars one day. (will / going to)', 'will', 'Umumiy taxmin — will.'),
      G('She is going ___ start a new job in May.', 'to'),
    ],
  }),
  L('a2-compare', 'Taqqoslash: -er / more / the most', 'grammar', {
    intro: 'Ikki narsani solishtirish — comparative, guruhdagi eng — superlative.',
    points: [
      { h: 'Qisqa sifatlar', t: 'cheap → cheaper → the cheapest; big → bigger → the biggest; happy → happier → the happiest.', ex: ['Tashkent is bigger than Bukhara.'] },
      { h: 'Uzun sifatlar', t: 'more / the most: expensive → more expensive → the most expensive.', ex: ['This is the most interesting book I have.'] },
      { h: 'Noto‘g‘ri', t: 'good → better → the best; bad → worse → the worst; far → further → the furthest.', ex: ['My English is better than last year.'] },
    ],
    practice: [
      M('An elephant is ___ than a horse.', ['bigger', 'more big', 'biggest', 'more bigger']),
      M('This is ___ film I have ever seen.', ['the worst', 'the baddest', 'worse', 'the most bad']),
      M('Gold is ___ than silver.', ['more expensive', 'expensiver', 'the most expensive', 'more expensiver']),
      G('Today is ___ (hot) than yesterday.', 'hotter'),
      G('She is the ___ (good) student in our class.', 'best'),
      G('Which is ___ (easy): Maths or English?', 'easier'),
    ],
  }),
  L('a2-countable', 'Sanaladigan va sanalmaydigan: some, any, much, many', 'grammar', {
    intro: 'Sanaladigan otlar (apple, chair) ko‘plikda bo‘ladi; sanalmaydiganlar (water, money, advice, information) — yo‘q.',
    points: [
      { h: 'some / any', t: 'some — tasdiq gapda; any — inkor va savolda. Taklif va iltimosda ham some: Would you like some tea?', ex: ['I have some friends in London.', 'Have you got any bread?'] },
      { h: 'much / many / a lot of', t: 'many + sanaladigan, much + sanalmaydigan (asosan inkor/savolda), a lot of — ikkalasiga.', ex: ['How many people?', 'How much money?', 'There is a lot of traffic.'] },
    ],
    tips: ['advice, information, news, furniture — sanalmaydi: “an information” emas, “a piece of information”.'],
    practice: [
      M('How ___ sugar do you want?', ['much', 'many', 'a few', 'any of']),
      M('There aren’t ___ eggs in the fridge.', ['any', 'some', 'much', 'a']),
      M('Can you give me some ___?', ['advice', 'advices', 'an advice', 'advise']),
      G('How ___ brothers have you got?', 'many'),
      G('Would you like ___ coffee? (some / any)', 'some'),
    ],
  }),
  L('a2-travel', 'Lug‘at: sayohat va yo‘l so‘rash', 'vocab', {
    intro: 'Aeroport, mehmonxona va shaharda yo‘l so‘rash uchun eng zarur so‘zlar.',
    vocab: [['boarding pass', 'samolyotga chiqish taloni'], ['departure / arrival', 'jo‘nash / kelish'], ['luggage', 'yuk (sanalmaydi)'], ['check in', 'ro‘yxatdan o‘tmoq'], ['book a room', 'xona band qilmoq'], ['single / return ticket', 'bir tomonga / borib-kelish chiptasi'], ['turn left / right', 'chapga / o‘ngga buriling'], ['go straight on', 'to‘g‘ri yuring'], ['opposite', 'qarshisida'], ['crossroads', 'chorraha'], ['delay', 'kechikish'], ['sightseeing', 'diqqatga sazovor joylarni ko‘rish']],
    points: [{ h: 'Dialog', t: 'Excuse me, how do I get to the station? — Go straight on, then turn left at the crossroads. The station is opposite the bank.', ex: [] }],
    practice: [
      M('A ticket to go and come back is a ___ ticket.', ['return', 'single', 'double', 'back']),
      M('Our flight has a two-hour ___.', ['delay', 'late', 'stop', 'luggage']),
      M('How do I ___ to the museum?', ['get', 'go', 'arrive', 'reach to']),
      G('You need a boarding ___ to get on the plane.', 'pass'),
      G('The bank is ___ the park — just across the road.', 'opposite'),
    ],
  }),
  L('a2-shopping', 'Lug‘at: xarid va ovqat', 'vocab', {
    intro: 'Do‘kon va kafeda muloyim gapirish qoliplari.',
    vocab: [['receipt', 'chek'], ['change', 'qaytim'], ['discount', 'chegirma'], ['try on', 'kiyib ko‘rmoq'], ['size', 'o‘lcham'], ['bill', 'hisob (restoranda)'], ['menu', 'menyu'], ['order', 'buyurtma bermoq'], ['dessert', 'shirinlik'], ['vegetarian', 'go‘sht yemaydigan'], ['spicy', 'achchiq'], ['takeaway', 'olib ketish uchun']],
    points: [{ h: 'Muloyim iboralar', t: 'I’d like… · Could I have…? · Can I try this on? · How much is it? · Can I pay by card? · Could we have the bill, please?', ex: [] }],
    practice: [
      M('In a restaurant, you ask for the ___ to pay.', ['bill', 'receipt', 'change', 'menu']),
      M('“Can I ___ these jeans?” (kiyib ko‘rish)', ['try on', 'wear up', 'put out', 'take on']),
      M('The most polite way to order:', ['I’d like a cup of tea, please.', 'Give me tea.', 'I want tea now.', 'Tea!']),
      G('You paid £20 for a £15 item. Your ___ is £5.', 'change'),
      G('The shop has a 20% ___ today, so everything is cheaper.', 'discount'),
    ],
  }),
  L('a2-email', 'Ko‘nikma: qisqa xat (email) yozish', 'skill', {
    intro: 'Multilevel Writing Task 1 va Cambridge A2 Key imtihonida 40–100 so‘zli norasmiy xat so‘raladi. Tuzilmasi doim bir xil.',
    points: [
      { h: 'Tuzilma', t: '1) Salomlashish  2) Nima uchun yozyapsiz  3) Topshiriqdagi barcha savollarga javob  4) Xayrlashish.', ex: ['Hi Sam,', 'Thanks for your email. I’m writing to tell you about my weekend.', 'On Saturday I went to the mountains with my family…', 'Write back soon! / Best wishes, Aziz'] },
      { h: 'Bog‘lovchilar', t: 'and, but, because, so, then, after that — oddiy gaplarni ulaydi.', ex: ['I was tired, but I was happy.', 'It rained, so we stayed at home.'] },
    ],
    tips: ['Topshiriqdagi har bir savolga javob bering — bittasini tushirib qoldirish ballni ko‘p kamaytiradi.'],
    practice: [
      M('Best way to end an informal email:', ['Best wishes,', 'Yours faithfully,', 'Dear Sir,', 'Regards from the company,']),
      M('It was raining, ___ we stayed at home.', ['so', 'because', 'but', 'or']),
      M('I couldn’t come ___ I was ill.', ['because', 'so', 'and', 'then']),
      G('“Thanks ___ your email.” (predlog)', 'for'),
    ],
  }),
]
