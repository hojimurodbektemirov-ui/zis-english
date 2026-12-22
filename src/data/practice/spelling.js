// Spelling: 1–4-sinflar uchun mavzuli so'z ro'yxatlari (faqat kichik lotin harflari). e — rasm o'rnidagi emoji
const W = (s) => s.split(' | ').map((x) => { const [w, uz, e] = x.split(':'); return { w, uz, e } })

export const SPELL_LISTS = [
  { id: 'bunny', emoji: '🐰', title: 'My Bunny', words: W('favourite:sevimli:⭐ | animal:hayvon:🐾 | soft:yumshoq:🧸 | long:uzun:📏 | ears:quloqlar:👂 | tail:dum:🐿️ | carrots:sabzilar:🥕 | fresh:yangi, toza:🥬 | jump:sakramoq:🦘 | gentle:muloyim:🤲') },
  { id: 'animals', emoji: '🐾', title: 'Animals', words: W('cat:mushuk:🐱 | dog:it:🐶 | fish:baliq:🐟 | bird:qush:🐦 | frog:qurbaqa:🐸 | duck:o‘rdak:🦆 | cow:sigir:🐮 | pig:cho‘chqa:🐷 | hen:tovuq:🐔 | lion:sher:🦁') },
  { id: 'colours', emoji: '🎨', title: 'Colours', words: W('red:qizil:🔴 | blue:ko‘k:🔵 | green:yashil:🟢 | pink:pushti:🌸 | black:qora:⚫ | white:oq:⚪ | brown:jigarrang:🟤 | yellow:sariq:🟡 | orange:to‘q sariq:🟠 | purple:binafsha:🟣') },
  { id: 'family', emoji: '👨‍👩‍👧', title: 'My Family', words: W('mum:oyi:👩 | dad:dada:👨 | baby:chaqaloq:👶 | sister:opa-singil:👧 | brother:aka-uka:👦 | grandma:buvi:👵 | grandpa:bobo:👴 | family:oila:👨‍👩‍👧') },
  { id: 'food', emoji: '🍎', title: 'Food', words: W('apple:olma:🍎 | milk:sut:🥛 | bread:non:🍞 | egg:tuxum:🥚 | cake:tort:🎂 | juice:sharbat:🧃 | rice:guruch:🍚 | banana:banan:🍌 | water:suv:💧 | tea:choy:🍵') },
  { id: 'school', emoji: '🎒', title: 'At School', words: W('pen:ruchka:🖊️ | book:kitob:📕 | bag:sumka:🎒 | desk:parta:🪑 | ruler:chizg‘ich:📏 | pencil:qalam:✏️ | rubber:o‘chirg‘ich:🧽 | teacher:o‘qituvchi:🧑‍🏫 | class:sinf:🏫 | board:doska:🟩') },
  { id: 'body', emoji: '🙂', title: 'My Body', words: W('head:bosh:🙂 | eyes:ko‘zlar:👀 | nose:burun:👃 | mouth:og‘iz:👄 | hand:qo‘l (kaft):✋ | arm:qo‘l:💪 | leg:oyoq:🦵 | foot:oyoq panjasi:🦶 | hair:soch:💇 | face:yuz:😊') },
  { id: 'numbers', emoji: '🔢', title: 'Numbers 1–10', words: W('one:bir:1️⃣ | two:ikki:2️⃣ | three:uch:3️⃣ | four:to‘rt:4️⃣ | five:besh:5️⃣ | six:olti:6️⃣ | seven:yetti:7️⃣ | eight:sakkiz:8️⃣ | nine:to‘qqiz:9️⃣ | ten:o‘n:🔟') },
  { id: 'toys', emoji: '🧸', title: 'Toys', words: W('ball:to‘p:⚽ | doll:qo‘g‘irchoq:🪆 | car:mashina:🚗 | kite:varrak:🪁 | train:poyezd:🚂 | robot:robot:🤖 | teddy:ayiqcha:🧸 | plane:samolyot:✈️') },
]

// Mashq turlari: osondan qiyinga
export const SPELL_MODES = [
  { id: 'missing', emoji: '🧩', title: 'Tushib qolgan harf', how: 'So‘zda bitta harf yo‘q. To‘g‘ri harfni tanlang.' },
  { id: 'scramble', emoji: '🔀', title: 'Aralash harflar', how: 'Harflar aralashib ketgan. Ularni to‘g‘ri tartibda bosing.' },
  { id: 'look', emoji: '👀', title: 'Ko‘r, yashir, yoz', how: 'So‘zga qarang va eslab qoling. Keyin u yashiriladi — xotiradan yozing.' },
  { id: 'listen', emoji: '🎧', title: 'Eshit va yoz', how: 'So‘zni tinglang va harflarini birma-bir tering.' },
]
