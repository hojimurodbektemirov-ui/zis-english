// IELTS missiyalari: har biri 7 ta qisqa mashq (≈5 daqiqa), turlari aralash.
// pick  — variant tanlash (birinchi variant to'g'ri, ekranda aralashtiriladi)
// build — aralashgan so'zlardan gap tuzish
// fix   — gapdagi xato so'zni topish (*xato* belgilangan) va to'g'risi
// hear  — eshitib yozish
const pick = (q, o, e) => ({ t: 'pick', q, o, e })
const build = (s, uz) => ({ t: 'build', s, uz })
const fix = (s, to, e) => ({ t: 'fix', s, to, e })
const hear = (s, uz) => ({ t: 'hear', s, uz })

export const MISSIONS = [
  { id: 'listening', title: 'Listening', color: '#0F766E', soft: '#E6F6F3', list: [
    { id: 'l1', icon: '🔢', title: 'Raqam va sanalar', items: [
      hear('The meeting starts at half past nine.', 'Uchrashuv soat to‘qqiz yarimda boshlanadi.'),
      pick('“It costs fifteen pounds.” Qaysi javob to‘g‘ri?', ['£15', '£50', '£5.15'], 'fifTEEN: urg‘u oxirida. FIFty: urg‘u boshida.'),
      pick('“Double four, seven, oh” qanday yoziladi?', ['4470', '2470', '4740'], 'double four = 44, oh = 0.'),
      build('The course begins on the third of June.', 'Kurs uchinchi iyunda boshlanadi.'),
      pick('“A quarter to eight” soat nechada?', ['7:45', '8:15', '8:45'], 'to: keyingi soatga qancha qolgani. past: qancha o‘tgani.'),
      hear('My phone number is on the form.', 'Telefon raqamim anketada yozilgan.'),
      fix('The deposit is thirty *pound* per person.', 'pounds', 'Birdan ortiq pul birligi ko‘plikda: thirty pounds.'),
    ] },
    { id: 'l2', icon: '✍️', title: 'Imlo tuzoqlari', items: [
      pick('To‘g‘ri yozilganini toping.', ['accommodation', 'accomodation', 'acommodation'], 'Ikkita c va ikkita m.'),
      fix('We will *recieve* the results on Monday.', 'receive', 'c dan keyin ei yoziladi: receive.'),
      hear('The library is on the first floor.', 'Kutubxona ikkinchi qavatda (britancha first floor).'),
      pick('To‘g‘ri yozilganini toping.', ['environment', 'enviroment', 'envirnoment'], 'environ + ment: n tushib qolmaydi.'),
      fix('She works for the local *goverment*.', 'government', 'govern + ment: n eshitilmasa ham yoziladi.'),
      pick('Shart: “NO MORE THAN TWO WORDS”. Qaysi javob qabul qilinadi?', ['sports centre', 'the sports centre', 'big sports centre'], 'the ham bitta so‘z hisoblanadi.'),
      hear('You will need a separate certificate.', 'Sizga alohida sertifikat kerak bo‘ladi.'),
    ] },
    { id: 'l3', icon: '🪤', title: 'Chalg‘ituvchilar', items: [
      pick('“Let’s meet at six. No, sorry, half past six is better.” Uchrashuv qachon?', ['6:30', '6:00', '5:30'], '“No, sorry” dan keyin aytilgani yakuniy javob bo‘ladi.'),
      pick('“I was going to study law, but I chose history in the end.” Nimani o‘qiydi?', ['history', 'law', 'both subjects'], 'was going to: rejalashtirgan, lekin bo‘lmagan.'),
      build('The tour used to be free, but now it costs ten dollars.', 'Sayohat ilgari bepul edi, endi o‘n dollar turadi.'),
      pick('Qaysi so‘z “diqqat, javob o‘zgaradi” degan belgi beradi?', ['actually', 'moreover', 'for example'], 'actually, but, however fikr o‘zgarishini bildiradi.'),
      hear('The café is closed, so we should bring our own lunch.', 'Kafe yopiq, shuning uchun tushlikni o‘zimiz olib borishimiz kerak.'),
      pick('“The bus is faster, but the train is cheaper, and I want to save money.” Nimada boradi?', ['by train', 'by bus', 'on foot'], 'Pulni tejaydi, demak arzonini tanlaydi: poyezd.'),
      fix('Everyone *agree* that the hall is too small.', 'agrees', 'everyone birlikda: everyone agrees.'),
    ] },
    { id: 'l4', icon: '🗺️', title: 'Xaritada yo‘l topish', items: [
      pick('“The shop is opposite the bank.” Do‘kon qayerda?', ['bankning ro‘parasida', 'bankning yonida', 'bankning orqasida'], 'opposite: ro‘parasida. next to: yonida.'),
      build('Go past the fountain and turn left.', 'Favvoradan o‘tib, chapga buriling.'),
      hear('The car park is behind the main building.', 'Avtoturargoh asosiy bino orqasida.'),
      fix('The museum is *in* the end of this road.', 'at', 'at the end of: yo‘l oxirida.'),
      pick('“Just before you reach the bridge.” Obyekt qayerda?', ['ko‘prikka yetmasdan', 'ko‘prikdan o‘tib', 'ko‘prik ustida'], 'before: yetmasdan oldin.'),
      build('The entrance is on the north side of the lake.', 'Kirish ko‘lning shimoliy tomonida.'),
      hear('Take the second turning on your right.', 'O‘ng tomondagi ikkinchi burilishga kiring.'),
    ] },
  ] },
  { id: 'reading', title: 'Reading', color: '#4338CA', soft: '#EEF0FF', list: [
    { id: 'r1', icon: '🔁', title: 'Paraphrase ovi', items: [
      pick('“rise” so‘ziga ma’nodosh qaysi?', ['increase', 'reduce', 'remain'], 'rise = increase = grow.'),
      pick('“a lack of water” nima?', ['a shortage of water', 'a supply of water', 'the price of water'], 'lack = shortage: yetishmaslik.'),
      pick('“Few people visited the site.” Shu ma’nodagi gap qaysi?', ['The site had a small number of visitors.', 'The site had no visitors.', 'The site was small.'], 'few: kam, lekin nol emas.'),
      build('Children often learn better by playing.', 'Bolalar ko‘pincha o‘ynab yaxshiroq o‘rganadi.'),
      pick('“compulsory” so‘zining ma’nosi?', ['required by a rule', 'free of charge', 'difficult to do'], 'compulsory = obligatory: majburiy.'),
      fix('This old study still *influence* teachers today.', 'influences', 'study birlikda: it influences.'),
      hear('Ancient people relied on rivers for food.', 'Qadimgi odamlar oziq-ovqat uchun daryolarga tayangan.'),
    ] },
    { id: 'r2', icon: '⚖️', title: 'True, False, Not Given', items: [
      pick('Matn: “The school opened in 1990.” Gap: “The school is over 20 years old.”', ['TRUE', 'FALSE', 'NOT GIVEN'], '1990-yildan beri 20 yildan ko‘p o‘tgan.'),
      pick('Matn: “Most students walk to school, but some take the bus.” Gap: “All students walk to school.”', ['FALSE', 'TRUE', 'NOT GIVEN'], 'most: ko‘pchilik, all: hammasi. Ma’no zid.'),
      pick('Matn: “The museum has a café.” Gap: “The café is expensive.”', ['NOT GIVEN', 'TRUE', 'FALSE'], 'Narx haqida matnda hech narsa yo‘q.'),
      pick('Matn: “The bridge was completely closed for repairs.” Gap: “Nobody could cross the bridge during the repairs.”', ['TRUE', 'FALSE', 'NOT GIVEN'], 'To‘liq yopiq bo‘lsa, undan o‘tib bo‘lmaydi.'),
      build('The text does not mention the cost of the project.', 'Matnda loyiha narxi aytilmagan.'),
      pick('Matn: “The tower is the second tallest in the city.” Gap: “No building in the city is taller than the tower.”', ['FALSE', 'TRUE', 'NOT GIVEN'], 'Ikkinchi o‘rinda, demak undan balandi bor. Ma’no zid.'),
      pick('NOT GIVEN qachon tanlanadi?', ['matnda bu haqda ma’lumot bo‘lmasa', 'matn gapga zid bo‘lsa', 'so‘z notanish bo‘lsa'], 'Zid bo‘lsa FALSE, ma’lumot bo‘lmasa NOT GIVEN.'),
    ] },
    { id: 'r3', icon: '🎓', title: 'Akademik so‘zlar', items: [
      pick('“significant” so‘zining tarjimasi?', ['sezilarli, muhim', 'arzimas', 'tasodifiy'], 'a significant change: sezilarli o‘zgarish.'),
      build('The results support the original theory.', 'Natijalar dastlabki nazariyani tasdiqlaydi.'),
      pick('“Researchers ___ a survey.” Qaysi so‘z mos?', ['conducted', 'performed up', 'made up'], 'conduct a survey: tayyor birikma.'),
      pick('“consequence” nima?', ['natija, oqibat', 'sabab', 'ketma-ketlik'], 'cause: sabab. consequence: oqibat.'),
      fix('The research *show* a clear link.', 'shows', 'research birlikda ishlatiladi: the research shows.'),
      hear('Scientists studied the results carefully.', 'Olimlar natijalarni sinchiklab o‘rgandi.'),
      pick('“approximately 200” qaysi biriga teng?', ['about 200', 'exactly 200', 'over 2,000'], 'approximately = about = roughly.'),
    ] },
    { id: 'r4', icon: '🏷️', title: 'Asosiy fikrni topish', items: [
      pick('Paragraf shovqin qushlar qo‘shig‘ini qanday o‘zgartirgani haqida. Eng mos sarlavha?', ['How noise affects birdsong', 'Birds of the city', 'Why cities are noisy'], 'Sarlavha bitta tafsilotni emas, butun fikrni beradi.'),
      pick('Asosiy fikr ko‘pincha qayerda turadi?', ['paragrafning birinchi yoki oxirgi gapida', 'faqat raqamlar yonida', 'eng uzun gapda'], 'Topic sentence odatda boshida, ba’zan oxirida.'),
      build('This paragraph describes how the machine works.', 'Bu paragraf mashina qanday ishlashini tasvirlaydi.'),
      pick('“Despite early failures, the plan succeeded.” Asosiy fikr nima?', ['reja oxirida muvaffaqiyatli bo‘ldi', 'reja barbod bo‘ldi', 'reja boshlanmadi'], 'despite: qaramay. Asosiy fikr verguldan keyin.'),
      fix('There are many *reason* for this change.', 'reasons', 'many dan keyin ko‘plik: many reasons.'),
      hear('The main idea is often in the first sentence.', 'Asosiy fikr ko‘pincha birinchi gapda bo‘ladi.'),
      pick('Matching headings savolida nima qilish xato?', ['bir xil so‘zni ko‘rib darrov tanlash', 'paragrafni qisqa xulosalash', 'ishlatilgan sarlavhani chizib qo‘yish'], 'Bir xil so‘z ko‘pincha tuzoq bo‘ladi.'),
    ] },
  ] },
  { id: 'writing', title: 'Writing', color: '#B45309', soft: '#FFF4E0', list: [
    { id: 'w1', icon: '📈', title: 'Grafik tili', items: [
      pick('10% → 60%. Eng aniq tasvir?', ['rose sharply', 'fell slightly', 'remained stable'], 'sharply: tez va katta o‘zgarish.'),
      fix('The number of tourists *increase* between 2010 and 2020.', 'increased', 'O‘tgan davr: Past Simple.'),
      build('Sales reached a peak of five million in 2015.', 'Savdo 2015-yilda besh millionlik cho‘qqiga chiqdi.'),
      pick('Overview’da nima yoziladi?', ['asosiy o‘zgarish va farqlar', 'har bir raqam', 'shaxsiy fikr'], 'Overview umumiy manzarani beradi, aniq raqamlarsiz.'),
      fix('There was a *sharply* rise in prices.', 'sharp', 'Ot oldida sifat: a sharp rise. Fe’l bilan ravish: rose sharply.'),
      pick('“The figure ___ steady at 40%.”', ['remained', 'grew', 'dropped'], 'remained steady: o‘zgarmadi.'),
      build('Overall, bus use fell while car use grew.', 'Umuman, avtobusdan foydalanish kamaydi, mashinadan foydalanish esa oshdi.'),
    ] },
    { id: 'w2', icon: '🧠', title: 'Fikr va dalil', items: [
      pick('Kuchli tezis qaysi?', ['I believe schools should teach financial skills.', 'Schools are places.', 'There are many opinions.'], 'Aniq pozitsiya bildiradi.'),
      build('One reason for this is the high cost of housing.', 'Buning bir sababi uy-joy qimmatligidir.'),
      pick('Asosiy fikrdan keyin nima keladi?', ['tushuntirish va misol', 'yangi mavzu', 'xulosa'], 'Tartib: fikr, sabab, misol, mavzuga bog‘lash.'),
      fix('Many people *thinks* that exams are unfair.', 'think', 'people ko‘plikda: people think.'),
      pick('“a lot of kids” o‘rniga rasmiyroq variant?', ['many children', 'loads of kids', 'tons of children'], 'Inshoda so‘zlashuv uslubi ishlatilmaydi.'),
      build('For example, many cities now offer free bicycles.', 'Masalan, hozir ko‘p shaharlar bepul velosiped taklif qiladi.'),
      pick('Xulosada nima qilinmaydi?', ['yangi dalil qo‘shish', 'pozitsiyani takrorlash', 'asosiy fikrni jamlash'], 'Yangi fikr faqat asosiy qismda.'),
    ] },
    { id: 'w3', icon: '🔗', title: 'Bog‘lovchilar', items: [
      pick('“___ it was raining, the match continued.”', ['Although', 'Because', 'Despite'], 'Although + gap. Despite + ot.'),
      pick('“___ the rain, the match continued.”', ['Despite', 'Although', 'However'], 'Despite + ot.'),
      fix('The roads were icy. *Although*, the buses ran on time.', 'However', 'Vergul bilan alohida turadigani: However. Although ikki gapni bog‘laydi.'),
      build('As a result, fewer people travel by plane.', 'Natijada kamroq odam samolyotda sayohat qiladi.'),
      pick('Sababni bildiradigan bog‘lovchi qaysi?', ['due to', 'however', 'in contrast'], 'due to + ot: due to the weather.'),
      pick('Farqni ko‘rsatish uchun qaysi mos?', ['in contrast', 'therefore', 'for instance'], 'in contrast: aksincha.'),
      hear('However, this solution has some disadvantages.', 'Biroq bu yechimning ba’zi kamchiliklari bor.'),
    ] },
    { id: 'w4', icon: '🛠️', title: 'Grammatika tuzoqlari', items: [
      fix('The number of cars *have* risen.', 'has', 'The number of … birlikda: has risen.'),
      fix('The website gives useful *informations*.', 'information', 'information sanalmaydi, unga -s qo‘shilmaydi.'),
      pick('“A number of students ___ absent yesterday.”', ['were', 'was', 'is'], 'A number of = many, shuning uchun ko‘plik.'),
      build('If I had more time, I would read more books.', 'Vaqtim ko‘proq bo‘lganida, ko‘proq kitob o‘qigan bo‘lardim.'),
      fix('People *which* live in villages need better roads.', 'who', 'Odamlar uchun who, narsalar uchun which.'),
      pick('“The more you practise, ___ you become.”', ['the better', 'the best', 'better'], 'The more …, the better …: qo‘sh qiyos.'),
      build('Cycling is not only cheap but also healthy.', 'Velosipedda yurish nafaqat arzon, balki foydali hamdir.'),
    ] },
  ] },
  { id: 'speaking', title: 'Speaking', color: '#BE185D', soft: '#FDECF4', list: [
    { id: 's1', icon: '👋', title: 'Part 1: to‘liq javob', items: [
      pick('“Do you like reading?” Eng yaxshi javob?', ['Yes, especially at night, because it helps me relax.', 'Yes.', 'Reading is a skill that people learn at school.'], 'Javob va sabab: qisqa va shaxsiy.'),
      build('I usually spend my weekends with my family.', 'Dam olish kunlarini odatda oilam bilan o‘tkazaman.'),
      fix('I have lived in Tashkent *since* five years.', 'for', 'Muddat bilan for: for five years. Boshlanish vaqti bilan since: since 2020.'),
      pick('Savolni eshitmay qolsangiz nima deysiz?', ['Sorry, could you repeat the question, please?', 'What?', 'I don’t know this.'], 'Muloyim qayta so‘rash odatiy hol.'),
      hear('I’m really into photography at the moment.', 'Hozir fotografiyaga juda qiziqyapman.'),
      pick('“I’m keen on…” nimani bildiradi?', ['yoqtirish', 'qo‘rqish', 'rejalashtirish'], 'keen on = like very much.'),
      build('To be honest, I prefer studying in the morning.', 'Rostini aytsam, ertalab o‘qishni afzal ko‘raman.'),
    ] },
    { id: 's2', icon: '🎤', title: 'Part 2: hikoya qilish', items: [
      pick('1 daqiqa tayyorgarlikda nima yozgan yaxshi?', ['kalit so‘zlar', 'to‘liq gaplar', 'hech narsa'], 'To‘liq gap yozishga vaqt yetmaydi.'),
      build('I would like to talk about my first teacher.', 'Birinchi ustozim haqida gapirmoqchiman.'),
      fix('Last summer we *go* to the mountains.', 'went', 'Last summer: Past Simple.'),
      pick('“I ___ home when it started to rain.”', ['was walking', 'walk', 'have walked'], 'Davom etayotgan ish va to‘satdan bo‘lgan voqea.'),
      hear('What I remember most is the smell of fresh bread.', 'Eng yodimda qolgani yangi nonning hidi.'),
      pick('Vaqt qolib, gap tugasa nima qilasiz?', ['his-tuyg‘u va sababni qo‘shaman', 'jim turaman', 'boshidan takrorlayman'], '“It meant a lot to me because…” deb davom eting.'),
      build('It was one of the happiest days of my life.', 'Bu hayotimdagi eng baxtli kunlardan biri edi.'),
    ] },
    { id: 's3', icon: '💬', title: 'Part 3: chuqur fikr', items: [
      pick('Umumiy fikr bildiradigan gap qaysi?', ['Generally speaking, young people prefer city life.', 'I live in a city.', 'My brother moved last year.'], 'Part 3 jamiyat haqida, faqat o‘zingiz haqingizda emas.'),
      build('It depends on the situation, but in most cases it works.', 'Vaziyatga bog‘liq, lekin ko‘p hollarda bu ishlaydi.'),
      pick('Taxmin uchun qaysi mos?', ['It is likely that prices will rise.', 'Prices rose.', 'Prices are high.'], 'It is likely that…: kelajak haqida taxmin.'),
      fix('I *am* agree with this idea.', '(kerak emas)', 'agree fe’l: I agree. am ortiqcha.'),
      pick('O‘ylash uchun vaqt oladigan tabiiy ibora?', ['That’s an interesting question.', 'Eee… eee…', 'Next question, please.'], 'Qisqa ibora pauzani tabiiy qiladi.'),
      hear('Technology has changed the way we communicate.', 'Texnologiya muloqot qilish usulimizni o‘zgartirdi.'),
      build('Compared to the past, people travel far more often.', 'O‘tmishga qaraganda odamlar ancha ko‘p sayohat qiladi.'),
    ] },
    { id: 's4', icon: '✨', title: 'Tabiiy iboralar', items: [
      pick('“once in a blue moon” nimani anglatadi?', ['juda kam', 'har kuni', 'kechasi'], 'I eat fast food once in a blue moon.'),
      pick('“It was a piece of cake.” Bu nima degani?', ['juda oson edi', 'mazali edi', 'qimmat edi'], 'Imtihonda bitta-ikkita idioma yetarli.'),
      build('I am looking forward to seeing you again.', 'Siz bilan yana ko‘rishishni intiqlik bilan kutyapman.'),
      fix('I look forward to *hear* from you.', 'hearing', 'look forward to + -ing.'),
      hear('It took me a while to get used to it.', 'Bunga ko‘nikishim biroz vaqt oldi.'),
      pick('“make up my mind” tarjimasi?', ['qaror qilmoq', 'yarashmoq', 'eslamoq'], 'I can’t make up my mind: qaror qila olmayapman.'),
      fix('She gave me some very good *advices*.', 'advice', 'advice sanalmaydi: some good advice.'),
    ] },
  ] },
]

// 'fix' gapini so'zlarga ajratish: { words, bad } (bad — xato so'zning indeksi)
export function fixParts(s) {
  const words = s.split(/\s+/)
  const bad = words.findIndex((w) => w.startsWith('*'))
  return { words: words.map((w) => w.replaceAll('*', '')), bad }
}
export const starsFor = (pct) => (pct >= 100 ? 3 : pct >= 80 ? 2 : pct >= 60 ? 1 : 0)
