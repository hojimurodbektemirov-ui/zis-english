// Vocab Tests: Upper-Intermediate lug'at testlari (asl, saytning o'z matni).
// kind: picture | match | choose | type | crossword. Har javobga uz va ru tarjima.
// choose: options bo'lmasa — bo'limdagi barcha javoblar ro'yxati; prompt ichidagi ___ — javob joyi.

const it = (prompt, answer, uz, ru, extra = {}) => ({ prompt, answer, uz, ru, ...extra })
const pic = (art, answer, uz, ru) => ({ art, answer, uz, ru })

export const VOCAB_UNITS = [
  {
    id: 'kitchen', kind: 'picture', title: 'In the Kitchen', tUz: 'Oshxonada', tRu: 'На кухне',
    task: { en: 'Choose the name of each thing in the pictures.', uz: 'Har bir rasmdagi narsaning nomini tanlang.', ru: 'Выберите название каждого предмета на картинках.' },
    items: [
      pic('colander', 'colander', 'suzg‘ich (dushlag)', 'дуршлаг'),
      pic('whisk', 'whisk', 'ko‘pirtirgich', 'венчик'),
      pic('grater', 'grater', 'qirg‘ich', 'тёрка'),
      pic('ladle', 'ladle', 'cho‘mich', 'половник'),
      pic('rollingPin', 'rolling pin', 'o‘qlov', 'скалка'),
      pic('corkscrew', 'corkscrew', 'probka ochgich', 'штопор'),
      pic('tongs', 'tongs', 'qisqich', 'щипцы'),
      pic('peeler', 'peeler', 'po‘st tozalagich', 'овощечистка'),
    ],
  },
  {
    id: 'tools', kind: 'picture', title: 'Tools for the Job', tUz: 'Asboblar', tRu: 'Инструменты',
    task: { en: 'Choose the name of each tool.', uz: 'Har bir asbobning nomini tanlang.', ru: 'Выберите название каждого инструмента.' },
    items: [
      pic('spanner', 'spanner', 'gayka kaliti', 'гаечный ключ'),
      pic('screwdriver', 'screwdriver', 'otvyortka', 'отвёртка'),
      pic('saw', 'saw', 'arra', 'пила'),
      pic('pliers', 'pliers', 'ombur', 'плоскогубцы'),
      pic('drill', 'drill', 'drel (parma)', 'дрель'),
      pic('tape', 'tape measure', 'ruletka', 'рулетка'),
      pic('chisel', 'chisel', 'iskana', 'стамеска'),
      pic('brush', 'paintbrush', 'mo‘yqalam (bo‘yoq cho‘tkasi)', 'малярная кисть'),
    ],
  },
  {
    id: 'camping', kind: 'picture', title: 'Going Camping', tUz: 'Sayohatda, chodirda', tRu: 'В походе',
    task: { en: 'What do you take on a camping trip? Choose the name of each thing.', uz: 'Sayohatga nimalar olinadi? Har bir narsaning nomini tanlang.', ru: 'Что берут в поход? Выберите название каждого предмета.' },
    items: [
      pic('tent', 'tent', 'chodir', 'палатка'),
      pic('compass', 'compass', 'kompas', 'компас'),
      pic('binoculars', 'binoculars', 'durbin', 'бинокль'),
      pic('backpack', 'rucksack', 'ryukzak', 'рюкзак'),
      pic('torch', 'torch', 'qo‘l chiroq (fonar)', 'фонарик'),
      pic('sleepingBag', 'sleeping bag', 'uyqu xaltasi', 'спальный мешок'),
      pic('campfire', 'campfire', 'gulxan', 'костёр'),
      pic('map', 'map', 'xarita', 'карта'),
    ],
  },
  {
    id: 'strong-adjectives', kind: 'match', title: 'Strong Adjectives', tUz: 'Kuchli sifatlar', tRu: 'Сильные прилагательные',
    task: { en: 'Find one word with the same meaning.', uz: 'Shu ma’nodagi bitta so‘zni toping.', ru: 'Найдите одно слово с тем же значением.' },
    items: [
      it('very surprised', 'astonished', 'hayratda qolgan', 'изумлённый'),
      it('extremely tired', 'exhausted', 'holdan toygan', 'измученный'),
      it('very angry', 'furious', 'g‘azabdan qutirgan', 'разъярённый'),
      it('very pleased', 'delighted', 'juda xursand', 'в восторге'),
      it('very frightened', 'terrified', 'dahshatga tushgan', 'в ужасе'),
      it('very hungry', 'starving', 'qorni juda och', 'умирающий с голоду'),
      it('very cold', 'freezing', 'muzlatadigan darajada sovuq', 'ледяной'),
      it('very small', 'tiny', 'mitti', 'крошечный'),
    ],
  },
  {
    id: 'phrasal-verbs', kind: 'choose', title: 'Phrasal Verbs', tUz: 'Frazali fe’llar', tRu: 'Фразовые глаголы',
    task: { en: 'Complete each sentence with a phrasal verb.', uz: 'Har bir gapni frazali fe’l bilan to‘ldiring.', ru: 'Дополните каждое предложение фразовым глаголом.' },
    items: [
      it('The meeting has been ___ until next Friday.', 'put off', 'keyinga surilmoq', 'отложить'),
      it('I can’t ___ his rudeness any longer.', 'put up with', 'chidamoq', 'терпеть'),
      it('Our car ___ on the motorway, so we were late.', 'broke down', 'buzilib qolmoq', 'сломаться'),
      it('She really ___ her grandmother — they have the same smile.', 'takes after', 'kimgadir o‘xshamoq', 'быть похожим на'),
      it('We’ve ___ milk. Could you buy some on your way home?', 'run out of', 'tugab qolmoq', 'закончиться'),
      it('He ___ the whole story to stay out of trouble.', 'made up', 'to‘qib chiqarmoq', 'выдумать'),
      it('Please ___ this form and sign it at the bottom.', 'fill in', 'to‘ldirmoq', 'заполнить'),
      it('If you don’t know a word, ___ in a dictionary.', 'look it up', 'lug‘atdan qidirib topmoq', 'посмотреть в словаре'),
    ],
  },
  {
    id: 'make-or-do', kind: 'choose', title: 'Make or Do?', tUz: 'Make yoki do?', tRu: 'Make или do?',
    task: { en: 'Choose the correct form of make or do.', uz: 'Make yoki do ning to‘g‘ri shaklini tanlang.', ru: 'Выберите правильную форму make или do.' },
    items: [
      it('Everybody can ___ a mistake.', 'make', 'xato qilmoq', 'сделать ошибку', { options: ['make', 'do'] }),
      it('Have you ___ your homework yet?', 'done', 'uy vazifasini bajarmoq', 'сделать домашнее задание', { options: ['made', 'done'] }),
      it('We need to ___ a decision today.', 'make', 'qaror qabul qilmoq', 'принять решение', { options: ['make', 'do'] }),
      it('I’ll cook if you ___ the washing-up.', 'do', 'idish yuvmoq', 'помыть посуду', { options: ['make', 'do'] }),
      it('She wants to ___ a complaint to the manager.', 'make', 'shikoyat qilmoq', 'подать жалобу', { options: ['make', 'do'] }),
      it('Could you ___ me a favour and post this letter?', 'do', 'yaxshilik qilmoq', 'оказать услугу', { options: ['make', 'do'] }),
      it('Your English is great — you’ve ___ a lot of progress.', 'made', 'yutuqqa erishmoq', 'добиться прогресса', { options: ['made', 'done'] }),
      it('Scientists are ___ research into the new virus.', 'doing', 'tadqiqot olib bormoq', 'проводить исследование', { options: ['making', 'doing'] }),
    ],
  },
  {
    id: 'word-families', kind: 'type', title: 'Word Families', tUz: 'So‘z yasash', tRu: 'Словообразование',
    task: { en: 'Use the word in capitals to make a word that fits the gap.', uz: 'Katta harfli so‘zdan bo‘sh joyga mos so‘z yasang.', ru: 'Образуйте от слова в скобках слово, подходящее по смыслу.' },
    items: [
      it('Her ___ to leave surprised everyone.', 'decision', 'qaror', 'решение', { base: 'DECIDE' }),
      it('The film was long but very ___.', 'entertaining', 'qiziqarli', 'увлекательный', { base: 'ENTERTAIN' }),
      it('He apologised for his ___ at dinner.', 'rudeness', 'qo‘pollik', 'грубость', { base: 'RUDE' }),
      it('Is this information ___? Where did you find it?', 'reliable', 'ishonchli', 'надёжный', { base: 'RELY' }),
      it('She answered every question with great ___.', 'confidence', 'o‘ziga ishonch', 'уверенность', { base: 'CONFIDENT' }),
      it('The ___ of the new bridge took two years.', 'construction', 'qurilish', 'строительство', { base: 'CONSTRUCT' }),
      it('It’s ___ to drive without a seat belt.', 'dangerous', 'xavfli', 'опасно', { base: 'DANGER' }),
      it('The team are very ___ about Saturday’s match.', 'optimistic', 'nikbin, umidvor', 'полный оптимизма', { base: 'OPTIMISM' }),
    ],
  },
  {
    id: 'idioms', kind: 'match', title: 'Everyday Idioms', tUz: 'Kundalik iboralar', tRu: 'Повседневные идиомы',
    task: { en: 'Match each meaning with an idiom.', uz: 'Har bir ma’noga mos iborani toping.', ru: 'Подберите идиому к каждому значению.' },
    items: [
      it('to be very expensive', 'cost an arm and a leg', 'juda qimmat turmoq', 'стоить целое состояние'),
      it('to tell a secret by accident', 'let the cat out of the bag', 'sirni bilmasdan ochib qo‘ymoq', 'проболтаться'),
      it('to feel a little ill', 'be under the weather', 'tobi qochmoq', 'неважно себя чувствовать'),
      it('to make people relaxed when they first meet', 'break the ice', 'ilk noqulaylikni yo‘qotmoq', 'растопить лёд'),
      it('something very easy', 'a piece of cake', 'juda oson ish', 'проще простого'),
      it('to feel nervous before something', 'have butterflies in your stomach', 'hayajonlanmoq', 'волноваться'),
      it('very rarely', 'once in a blue moon', 'juda kamdan-kam', 'раз в сто лет'),
      it('to say exactly the right thing', 'hit the nail on the head', 'aynan nishonga urmoq', 'попасть в точку'),
    ],
  },
  {
    id: 'confusing-words', kind: 'choose', title: 'Easily Confused Words', tUz: 'Adashtiriladigan so‘zlar', tRu: 'Слова, которые легко перепутать',
    task: { en: 'Choose the correct word.', uz: 'To‘g‘ri so‘zni tanlang.', ru: 'Выберите правильное слово.' },
    items: [
      it('The new law will ___ everyone who drives.', 'affect', 'ta’sir qilmoq', 'повлиять', { options: ['affect', 'effect'] }),
      it('Could you ___ me your pen for a minute?', 'lend', 'qarzga bermoq', 'одолжить (дать)', { options: ['lend', 'borrow'] }),
      it('Oh no! I’ve ___ my umbrella on the bus.', 'left', 'qoldirib ketmoq', 'оставить', { options: ['forgotten', 'left'] }),
      it('He ___ me to phone the dentist.', 'reminded', 'eslatmoq', 'напомнить', { options: ['reminded', 'remembered'] }),
      it('Food prices have ___ again this month.', 'risen', 'oshmoq', 'вырасти', { options: ['risen', 'raised'] }),
      it('She’s very ___ — she cries at sad films.', 'sensitive', 'ta’sirchan', 'чувствительный', { options: ['sensible', 'sensitive'] }),
      it('Our team ___ the match 3–1.', 'won', 'yutmoq', 'выиграть', { options: ['won', 'beat'] }),
      it('Can you ___ me the way to the station?', 'tell', 'aytmoq', 'подсказать', { options: ['say', 'tell'] }),
    ],
  },
  {
    id: 'jobs', kind: 'crossword', title: 'Who Does What?', tUz: 'Kim nima ish qiladi?', tRu: 'Кто чем занимается?',
    task: { en: 'Read the clues and complete the crossword with jobs.', uz: 'Izohlarni o‘qing va krossvordni kasb nomlari bilan to‘ldiring.', ru: 'Прочитайте подсказки и заполните кроссворд названиями профессий.' },
    size: [13, 11],
    items: [
      it('A doctor who performs operations.', 'surgeon', 'jarroh', 'хирург', { at: [10, 6, 'a', 7] }),
      it('This person repairs water pipes and taps.', 'plumber', 'santexnik', 'сантехник', { at: [0, 1, 'd', 1] }),
      it('This person designs buildings.', 'architect', 'me’mor', 'архитектор', { at: [6, 0, 'a', 5] }),
      it('This person gives advice about the law.', 'lawyer', 'huquqshunos, advokat', 'юрист', { at: [2, 6, 'd', 2] }),
      it('This person sells meat.', 'butcher', 'qassob', 'мясник', { at: [4, 8, 'd', 3] }),
      it('This person flies a plane.', 'pilot', 'uchuvchi', 'пилот', { at: [5, 4, 'd', 4] }),
      it('This person checks and corrects texts before they are published.', 'editor', 'muharrir', 'редактор', { at: [8, 0, 'a', 6] }),
    ],
  },
  {
    id: 'character', kind: 'crossword', title: 'What Are They Like?', tUz: 'Ular qanday odam?', tRu: 'Какой у них характер?',
    task: { en: 'Read the clues and complete the crossword with adjectives of character.', uz: 'Izohlarni o‘qing va krossvordni xarakter sifatlari bilan to‘ldiring.', ru: 'Прочитайте подсказки и заполните кроссворд прилагательными, описывающими характер.' },
    size: [12, 11],
    items: [
      it('She never changes her mind, even when she is wrong.', 'stubborn', 'qaysar', 'упрямый', { at: [9, 0, 'a', 7] }),
      it('He loves giving presents and sharing what he has.', 'generous', 'saxiy', 'щедрый', { at: [0, 7, 'd', 1] }),
      it('You can always trust her to do what she promised.', 'reliable', 'ishonchli', 'надёжный', { at: [1, 0, 'a', 2] }),
      it('He is unhappy because his friend has a better phone.', 'jealous', 'hasadgo‘y', 'завистливый', { at: [4, 2, 'd', 4] }),
      it('She is worried and nervous before every exam.', 'anxious', 'xavotirli', 'тревожный', { at: [6, 2, 'a', 6] }),
      it('He never talks about his own success.', 'modest', 'kamtar', 'скромный', { at: [5, 0, 'd', 5] }),
      it('She is always smiling and in a good mood.', 'cheerful', 'quvnoq', 'жизнерадостный', { at: [3, 4, 'a', 3] }),
    ],
  },
  {
    id: 'opposites', kind: 'type', title: 'Opposites with Prefixes', tUz: 'Old qo‘shimcha bilan zid ma’no', tRu: 'Антонимы с приставками',
    task: { en: 'Write the opposite. Add un-, in-, im-, il-, ir-, dis- or mis-.', uz: 'Zid ma’noli so‘zni yozing: un-, in-, im-, il-, ir-, dis- yoki mis- qo‘shing.', ru: 'Напишите антоним, добавив un-, in-, im-, il-, ir-, dis- или mis-.' },
    items: [
      it('possible → ___', 'impossible', 'imkonsiz', 'невозможный'),
      it('honest → ___', 'dishonest', 'insofsiz', 'нечестный'),
      it('legal → ___', 'illegal', 'noqonuniy', 'незаконный'),
      it('responsible → ___', 'irresponsible', 'mas’uliyatsiz', 'безответственный'),
      it('patient → ___', 'impatient', 'sabrsiz', 'нетерпеливый'),
      it('agree → ___', 'disagree', 'rozi bo‘lmaslik', 'не соглашаться'),
      it('understand → ___', 'misunderstand', 'noto‘g‘ri tushunmoq', 'неправильно понять'),
      it('formal → ___', 'informal', 'norasmiy', 'неофициальный'),
    ],
  },
]

// Javobni solishtirish: katta-kichik harf, apostrof turi va ortiqcha bo'shliq farq qilmaydi
export const norm = (s) => String(s).toLowerCase().replace(/[’‘`]/g, "'").replace(/\s+/g, ' ').trim()
