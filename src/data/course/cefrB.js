// CEFR B1–B2 darslari. Andoza: British Council LearnEnglish (B1/B2 grammar), Cambridge B1 Preliminary / B2 First.
import { L, M, G } from './helpers.js'

export const B1 = [
  L('b1-perfect', 'Present Perfect yoki Past Simple?', 'grammar', {
    intro: 'B1 darajasining eng muhim mavzusi. Present Perfect o‘tmishni hozirga bog‘laydi; Past Simple — aniq vaqtda tugagan voqea.',
    points: [
      { h: 'Present Perfect: have / has + V3', t: 'Tajriba (ever, never), natijasi hozir ko‘rinadigan ish, hali tugamagan davr (today, this week), for / since.', ex: ['I have been to Istanbul twice.', 'She has lost her keys, so she can’t get in.', 'We have lived here since 2019.'] },
      { h: 'Past Simple', t: 'Vaqti aniq aytilgan yoki tugagan davr: yesterday, in 2015, last year, when I was a child.', ex: ['I went to Istanbul in 2022.', 'She lost her keys yesterday.'] },
      { h: 'for va since', t: 'for + davr (for three years), since + boshlanish nuqtasi (since Monday, since 2019).', ex: ['I’ve known him for ten years.'] },
    ],
    tips: ['“I have seen him yesterday” — xato: yesterday bilan doim Past Simple.'],
    practice: [
      M('I ___ this film three times. I love it!', ['have seen', 'saw', 'see', 'have saw']),
      M('We ___ to Khiva last summer.', ['went', 'have gone', 'have been', 'go']),
      M('She has worked here ___ 2020.', ['since', 'for', 'from', 'ago']),
      G('I have known Anna ___ five years.', 'for'),
      G('Have you ever ___ (eat) sushi?', 'eaten'),
      M('“Where’s Tom?” — “He ___ to the shop. He’ll be back soon.”', ['has gone', 'has been', 'went', 'goes'], 'has gone — ketgan, hali qaytmagan; has been — borib qaytgan.'),
    ],
  }),
  L('b1-pastcont', 'Past Continuous: hikoya qilish', 'grammar', {
    intro: 'O‘tmishda ma’lum paytda davom etayotgan ish. Ko‘pincha Past Simple bilan birga: uzoq ish + qisqa voqea.',
    points: [
      { h: 'was / were + -ing', t: 'Fon (davom etgan ish) Continuous, uni bo‘lgan voqea Simple.', ex: ['I was walking home when it started to rain.', 'While she was cooking, the phone rang.'] },
      { h: 'when va while', t: 'while + uzoq ish (Continuous); when + qisqa voqea (odatda Simple).', ex: ['While we were watching TV, the lights went out.'] },
    ],
    practice: [
      M('I ___ a shower when the doorbell rang.', ['was having', 'had', 'have', 'was had']),
      M('While they ___ football, it began to snow.', ['were playing', 'played', 'are playing', 'was playing']),
      M('What ___ at 8 o’clock last night?', ['were you doing', 'did you doing', 'you were doing', 'are you doing']),
      G('She ___ (read) when I came in.', ['was reading']),
      G('I saw an accident while I ___ (drive) to work.', ['was driving']),
    ],
  }),
  L('b1-conditionals', 'Shart gaplar: 0, 1 va 2-tur', 'grammar', {
    intro: 'If bilan gaplar. Qaysi tur — voqea qanchalik real ekaniga bog‘liq.',
    points: [
      { h: '0-tur: umumiy haqiqat', t: 'If + Present, Present.', ex: ['If you heat ice, it melts.'] },
      { h: '1-tur: real kelajak', t: 'If + Present, will + V.', ex: ['If it rains tomorrow, we will stay at home.', 'If you study, you’ll pass.'] },
      { h: '2-tur: xayoliy hozir/kelajak', t: 'If + Past, would + V. To be bilan rasmiy uslubda were: If I were you…', ex: ['If I had a million dollars, I would travel the world.', 'If I were you, I’d apologise.'] },
    ],
    tips: ['If qismida will ishlatilmaydi: “If it will rain” — xato.'],
    practice: [
      M('If you ___ water to 100°C, it boils.', ['heat', 'will heat', 'heated', 'would heat']),
      M('If she studies hard, she ___ the exam.', ['will pass', 'would pass', 'passes', 'passed']),
      M('If I ___ rich, I would buy a big house.', ['were', 'am', 'will be', 'would be']),
      G('If I were you, I ___ (not / go) there alone.', ['wouldnt go', 'would not go']),
      G('If it ___ (rain) tomorrow, we’ll cancel the picnic.', 'rains'),
      M('Which is a 2nd conditional?', ['If I knew her number, I would call her.', 'If I know her number, I will call her.', 'If you call her, she answers.', 'I call her if I know.']),
    ],
  }),
  L('b1-passive', 'Passive: majhul nisbat', 'grammar', {
    intro: 'Ishni kim qilgani muhim bo‘lmasa yoki noma’lum bo‘lsa — passive. Ilmiy, yangilik va IELTS Task 1 jarayon diagrammalarida juda ko‘p.',
    points: [
      { h: 'to be + V3', t: 'Zamon to be orqali ko‘rsatiladi: is made, was built, has been sold, will be opened.', ex: ['English is spoken all over the world.', 'The bridge was built in 1990.', 'The results will be announced tomorrow.'] },
      { h: 'by', t: 'Bajaruvchini aytish kerak bo‘lsa — by.', ex: ['Hamlet was written by Shakespeare.'] },
    ],
    practice: [
      M('This car ___ in Germany.', ['was made', 'made', 'is make', 'was make']),
      M('The new school ___ next year.', ['will be opened', 'will open by', 'is opening by', 'opens']),
      M('Many languages ___ in India.', ['are spoken', 'speak', 'are speaking', 'spoken']),
      G('The Mona Lisa was painted ___ Leonardo da Vinci.', 'by'),
      G('The letters ___ (send) yesterday. (passive)', ['were sent']),
    ],
  }),
  L('b1-modals', 'Modal fe’llar: must, have to, should', 'grammar', {
    intro: 'Majburiyat, maslahat va ruxsat ma’nolari.',
    points: [
      { h: 'must / have to', t: 'must — gapiruvchining o‘z fikri yoki qoida; have to — tashqi majburiyat. mustn’t — taqiqlangan! don’t have to — shart emas.', ex: ['You mustn’t smoke here.', 'You don’t have to come — it’s optional.', 'I have to wear a uniform at school.'] },
      { h: 'should', t: 'Maslahat: You should see a doctor.', ex: ['You shouldn’t eat so much sugar.'] },
    ],
    tips: ['mustn’t va don’t have to ma’nosi butunlay boshqa — eng ko‘p chalkashtiriladigan juftlik.'],
    practice: [
      M('You ___ use your phone during the exam. It’s forbidden.', ['mustn’t', 'don’t have to', 'should', 'have to']),
      M('Tomorrow is Sunday, so I ___ get up early.', ['don’t have to', 'mustn’t', 'must', 'have']),
      M('You look tired. You ___ go to bed early.', ['should', 'mustn’t', 'don’t have to', 'have']),
      G('In the UK, people ___ drive on the left. (tashqi qoida: have to)', ['have to']),
    ],
  }),
  L('b1-usedto', 'Used to: o‘tmishdagi odatlar', 'grammar', {
    intro: 'O‘tmishda bo‘lib, hozir bo‘lmaydigan odat yoki holat.',
    points: [
      { h: 'used to + V', t: 'Inkor/savol: didn’t use to, Did you use to…?', ex: ['I used to play the piano, but I stopped.', 'There used to be a cinema here.', 'Did you use to live in Fergana?'] },
      { h: 'be used to + -ing', t: 'Boshqa ma’no: biror narsaga ko‘nikkan bo‘lmoq.', ex: ['I’m used to getting up early.'] },
    ],
    practice: [
      M('I ___ have long hair, but now it’s short.', ['used to', 'use to', 'was used to', 'am used to']),
      M('She is used to ___ in a big city.', ['living', 'live', 'lived', 'lives']),
      M('Did you ___ watch cartoons as a child?', ['use to', 'used to', 'using to', 'uses to']),
      G('There ___ to be a park here, but now it’s a car park.', 'used'),
    ],
  }),
  L('b1-phrasal', 'Lug‘at: eng kerakli 14 ta phrasal verb', 'vocab', {
    intro: 'Phrasal verb — fe’l + predlog, ma’nosi ko‘pincha yangi. Og‘zaki nutq va Listening’da juda ko‘p.',
    vocab: [['give up', 'tashlamoq, voz kechmoq'], ['look for', 'qidirmoq'], ['look forward to', 'intiqlik bilan kutmoq'], ['find out', 'bilib olmoq'], ['turn down', 'rad etmoq / pasaytirmoq'], ['put off', 'kechiktirmoq'], ['get on with', 'yaxshi munosabatda bo‘lmoq'], ['run out of', 'tugab qolmoq'], ['set up', 'tashkil etmoq'], ['carry on', 'davom etmoq'], ['come across', 'tasodifan uchratmoq'], ['take up', '(sport, hobbi) boshlamoq'], ['bring up', 'tarbiyalamoq / mavzu ochmoq'], ['work out', 'hal qilmoq / mashq qilmoq']],
    tips: ['look forward to + -ing: I look forward to hearing from you. (“to hear” — xato)'],
    practice: [
      M('I want to ___ smoking. It’s bad for me.', ['give up', 'give in', 'take up', 'put on']),
      M('We’ve ___ milk. Can you buy some?', ['run out of', 'run away', 'put off', 'found out']),
      M('I look forward to ___ from you.', ['hearing', 'hear', 'heard', 'be heard']),
      G('Don’t put ___ until tomorrow what you can do today.', 'off'),
      G('My grandparents brought me ___ in a small village.', 'up'),
      M('She decided to ___ yoga to stay healthy.', ['take up', 'give up', 'turn down', 'look for']),
    ],
  }),
  L('b1-collocations', 'Lug‘at: make yoki do?', 'vocab', {
    intro: 'Collocation — so‘zlarning tabiiy birikmasi. IELTS’da “Lexical Resource” bahosiga to‘g‘ridan-to‘g‘ri ta’sir qiladi.',
    points: [
      { h: 'make', t: 'Yangi narsa yaratish: make a decision, a mistake, a noise, money, progress, an effort, friends, a phone call.', ex: ['She made a big mistake.'] },
      { h: 'do', t: 'Ish, vazifa: do homework, the shopping, exercise, your best, research, a favour, business.', ex: ['Could you do me a favour?'] },
    ],
    practice: [
      M('Don’t worry. Everyone ___ mistakes.', ['makes', 'does', 'takes', 'gets']),
      M('Can you ___ me a favour?', ['do', 'make', 'give', 'take']),
      M('We need to ___ a decision today.', ['make', 'do', 'have', 'take on']),
      G('I ___ my best, but I didn’t win. (do — past)', 'did'),
      G('He ___ a lot of money from his business. (make — past)', 'made'),
      M('Scientists are ___ research into the virus.', ['doing', 'making', 'having', 'taking']),
    ],
  }),
  L('b1-opinion', 'Ko‘nikma: fikr bildirish va bog‘lash', 'skill', {
    intro: 'Multilevel Speaking va IELTS Part 3 uchun: fikr + sabab + misol (PEE) qolipi.',
    points: [
      { h: 'Fikr', t: 'In my opinion… · I believe… · Personally, I think… · As far as I’m concerned…', ex: [] },
      { h: 'Sabab va misol', t: 'The main reason is that… · For example… · For instance… · such as…', ex: ['Personally, I think homework is useful. The main reason is that it helps us remember lessons. For example, I always do vocabulary exercises after class.'] },
      { h: 'Qarama-qarshilik', t: 'However… · On the other hand… · Although…', ex: ['Although it is expensive, it is worth it.'] },
    ],
    practice: [
      M('Which phrase gives an EXAMPLE?', ['For instance,', 'However,', 'In my opinion,', 'Although']),
      M('___ it was cold, we went swimming.', ['Although', 'However', 'Because', 'So']),
      M('It’s cheap. ___, the quality is poor.', ['However', 'Although', 'Because', 'For example']),
      G('As far as I’m ___, school uniforms are a good idea.', 'concerned'),
    ],
  }),
]

export const B2 = [
  L('b2-narrative', 'Narrative tenses: Past Perfect', 'grammar', {
    intro: 'Hikoyada ikki o‘tgan voqeadan oldinrog‘ini ko‘rsatish uchun Past Perfect: had + V3.',
    points: [
      { h: 'had + V3', t: '“Oldinroq bo‘lgan” voqea.', ex: ['When we arrived, the film had already started.', 'She was upset because she had lost her purse.'] },
      { h: 'Past Perfect Continuous', t: 'had been + -ing — oldinroq davom etgan ish.', ex: ['He was tired because he had been working all day.'] },
    ],
    practice: [
      M('By the time I got to the station, the train ___.', ['had left', 'left', 'has left', 'was leaving']),
      M('She ___ for two hours when the bus finally came.', ['had been waiting', 'was waited', 'has waited', 'waits']),
      M('I didn’t recognise him because he ___ a lot.', ['had changed', 'changed', 'has changed', 'was changing']),
      G('They ___ (never / see) snow before they moved to Canada.', ['had never seen']),
      G('After she ___ (finish) her homework, she went out.', ['had finished']),
    ],
  }),
  L('b2-conditionals', '3-tur va aralash shart gaplar', 'grammar', {
    intro: 'O‘tmishni xayolan o‘zgartirish va uning hozirgi natijasi.',
    points: [
      { h: '3-tur', t: 'If + had V3, would have V3 — o‘tmishdagi afsus.', ex: ['If I had studied harder, I would have passed.', 'If she hadn’t missed the bus, she wouldn’t have been late.'] },
      { h: 'Aralash', t: 'O‘tmish sabab → hozirgi natija: If + had V3, would + V.', ex: ['If I had taken the job, I would be rich now.'] },
      { h: 'Unless, as long as, provided that', t: 'unless = if… not.', ex: ['You won’t pass unless you study.'] },
    ],
    practice: [
      M('If you had told me, I ___ you.', ['would have helped', 'would help', 'will help', 'had helped']),
      M('If I hadn’t eaten so much, I ___ sick now.', ['wouldn’t feel', 'wouldn’t have felt', 'won’t feel', 'didn’t feel']),
      M('We’ll be late ___ we leave now.', ['unless', 'if', 'as long as', 'provided']),
      G('If they ___ (leave) earlier, they would have caught the train.', ['had left']),
      G('If she had saved money, she ___ (can) buy a car now.', ['could', 'would be able to']),
    ],
  }),
  L('b2-reported', 'Reported speech: ko‘chirma gap', 'grammar', {
    intro: 'Birovning so‘zini yetkazish. Odatda zamon bir pog‘ona orqaga suriladi.',
    points: [
      { h: 'Zamon siljishi', t: 'am/is → was; will → would; Past/Present Perfect → Past Perfect; can → could.', ex: ['“I’m tired,” she said. → She said (that) she was tired.', '“We will come.” → They said they would come.'] },
      { h: 'Savollar va buyruqlar', t: 'Savolda so‘z tartibi oddiy gapdek: He asked where I lived. Buyruq: told me to…', ex: ['“Do you like tea?” → She asked if I liked tea.', '“Sit down.” → He told me to sit down.'] },
      { h: 'Reporting verbs', t: 'suggest + -ing, advise sb to, deny + -ing, promise to, admit + -ing.', ex: ['He admitted breaking the window.'] },
    ],
    practice: [
      M('“I can swim.” → He said he ___ swim.', ['could', 'can', 'would', 'could have']),
      M('“Where do you live?” → She asked me where ___.', ['I lived', 'did I live', 'do I live', 'I live?']),
      M('“Don’t touch it!” → He told me ___ it.', ['not to touch', 'don’t touch', 'to not touching', 'not touch']),
      M('She suggested ___ to the cinema.', ['going', 'to go', 'go', 'we to go']),
      G('“I have finished.” → He said he ___ finished.', 'had'),
    ],
  }),
  L('b2-gerund', 'Gerund yoki infinitive?', 'grammar', {
    intro: 'Ba’zi fe’llardan keyin -ing, ba’zilaridan keyin to + V keladi. Ro‘yxat bilan yodlash eng samarali yo‘l.',
    points: [
      { h: '+ -ing', t: 'enjoy, avoid, finish, mind, consider, suggest, deny, keep, can’t stand; predlogdan keyin ham doim -ing.', ex: ['I enjoy reading.', 'She is good at drawing.'] },
      { h: '+ to V', t: 'want, decide, hope, plan, agree, refuse, promise, manage, afford, seem.', ex: ['They decided to leave.', 'I can’t afford to buy it.'] },
      { h: 'Ma’no o‘zgaradi', t: 'remember / forget / stop / try.', ex: ['I stopped smoking. (tashladim)', 'I stopped to smoke. (chekish uchun to‘xtadim)', 'Remember to lock the door. / I remember locking it.'] },
    ],
    practice: [
      M('Would you mind ___ the window?', ['opening', 'to open', 'open', 'opened']),
      M('She refused ___ the question.', ['to answer', 'answering', 'answer', 'answered']),
      M('He stopped ___ a coffee on the way to work. (kofe olish uchun to‘xtadi)', ['to buy', 'buying', 'buy', 'bought']),
      G('I’m interested ___ learning Korean.', 'in'),
      G('We managed ___ (finish) the project on time.', ['to finish']),
      G('Avoid ___ (use) your phone before bed.', 'using'),
    ],
  }),
  L('b2-relative', 'Relative clauses: who, which, that, whose', 'grammar', {
    intro: 'Gaplarni ulab, murakkabroq va ravon jumla tuzish — IELTS “Grammatical Range” uchun muhim.',
    points: [
      { h: 'Defining', t: 'Kim/nima ekanini aniqlaydi, vergul yo‘q: who (odam), which/that (narsa), whose (egalik), where (joy).', ex: ['The woman who lives next door is a doctor.', 'That’s the man whose car was stolen.'] },
      { h: 'Non-defining', t: 'Qo‘shimcha ma’lumot, vergul bilan, that ishlatilmaydi.', ex: ['Tashkent, which is the capital, has over 3 million people.'] },
    ],
    practice: [
      M('The boy ___ won the prize is my cousin.', ['who', 'which', 'whose', 'where']),
      M('This is the hotel ___ we stayed last year.', ['where', 'which', 'who', 'whose']),
      M('My father, ___ is 50, still plays football.', ['who', 'that', 'which', 'whose']),
      G('I met a girl ___ brother is a famous singer.', 'whose'),
      M('Which sentence is WRONG?', ['Samarkand, that is very old, is beautiful.', 'Samarkand, which is very old, is beautiful.', 'The book that I bought is great.', 'The man who called you is here.'], 'Non-defining gapda that ishlatilmaydi.'),
    ],
  }),
  L('b2-wish', 'Wish va If only', 'grammar', {
    intro: 'Afsus va orzular. Zamon bir pog‘ona orqaga.',
    points: [
      { h: 'Hozirgi holat', t: 'wish + Past: I wish I had more time.', ex: ['I wish I lived near the sea.'] },
      { h: 'O‘tmish', t: 'wish + Past Perfect: I wish I hadn’t said that.', ex: ['If only I had listened to you!'] },
      { h: 'Boshqalarning xatti-harakati', t: 'wish + would: I wish you would stop talking.', ex: [] },
    ],
    practice: [
      M('I wish I ___ taller.', ['were', 'am', 'will be', 'would be']),
      M('I wish I ___ so much yesterday. I feel sick.', ['hadn’t eaten', 'didn’t eat', 'wouldn’t eat', 'haven’t eaten']),
      M('I wish my neighbours ___ so much noise.', ['wouldn’t make', 'don’t make', 'hadn’t make', 'not make']),
      G('If only I ___ (know) the answer now!', 'knew'),
    ],
  }),
  L('b2-wordform', 'Lug‘at: so‘z yasash (word formation)', 'vocab', {
    intro: 'Bitta o‘zakdan ot, sifat, fe’l, ravish yasash — Cambridge B2 First va IELTS Writing’da so‘z boyligini ko‘rsatadi.',
    points: [
      { h: 'Ot qo‘shimchalari', t: '-tion, -ment, -ness, -ity, -ance: decide → decision, develop → development, happy → happiness, able → ability.', ex: [] },
      { h: 'Sifat qo‘shimchalari', t: '-ful, -less, -ous, -ive, -able, -al: care → careful/careless, danger → dangerous, create → creative.', ex: [] },
      { h: 'Inkor old qo‘shimchalar', t: 'un-, in-, im-, ir-, il-, dis-: unhappy, impossible, irregular, illegal, disagree.', ex: [] },
    ],
    practice: [
      G('The ___ (develop) of technology has changed our lives.', 'development'),
      G('Smoking is very ___ (danger) for your health.', 'dangerous'),
      G('It is ___ (possible) to finish this in one hour. (inkor)', 'impossible'),
      G('She is a very ___ (create) person.', 'creative'),
      G('Parking here is ___ (legal). (inkor)', 'illegal'),
      G('Her ___ (kind) surprised everyone.', 'kindness'),
    ],
  }),
  L('b2-essay', 'Ko‘nikma: insho tuzilmasi va rasmiy uslub', 'skill', {
    intro: 'B2 First, Multilevel Task 2 va IELTS Task 2 uchun umumiy asos: 4 paragraf, rasmiy uslub.',
    points: [
      { h: '4 paragraf', t: '1) Kirish: mavzuni qayta ifodalash + pozitsiya. 2) Asosiy fikr 1 + misol. 3) Asosiy fikr 2 + misol. 4) Xulosa.', ex: [] },
      { h: 'Rasmiy uslub', t: 'Qisqartmalar yo‘q (don’t → do not), “a lot of” → “a considerable number of”, “get” → “obtain / receive”, “kids” → “children”.', ex: ['Kids get a lot of stuff. → Children receive a considerable number of possessions.'] },
    ],
    practice: [
      M('Which is the most FORMAL?', ['Furthermore, it is essential to consider…', 'Also, you gotta think about…', 'Plus, it’s kinda important…', 'And another thing is…']),
      M('Formal replacement for “get better”:', ['improve', 'go up', 'get good', 'better up']),
      M('Where do you state your opinion first?', ['In the introduction', 'Only in the conclusion', 'In the second body paragraph', 'Nowhere']),
      G('Rewrite formally: “don’t” → “do ___”', 'not'),
    ],
  }),
]
