// Speaking qo'llanmalari: IELTS (javob qurish usuli) va CEFR Multilevel (Part 1.1, 1.2, 2, 3).
// Blok turlari: steps (bosqichlar), phrases (iboralar), template (qolip, [bo'sh joy] bilan), tip, practice (savol + taymer).

export const IELTS_SPEAKING_GUIDE = {
  title: 'Speaking qo‘llanma',
  lead: 'Mukammal ingliz tili shart emas. Kerakligi — aniq fikr, oddiy tuzilma va o‘sha fikrni aytishga yetadigan iboralar.',
  sections: [
    {
      title: 'Javobni qurish: 4 qadam',
      intro: 'Nimadan boshlashni bilmasangiz, shu tartibda gapiring.',
      blocks: [
        { type: 'steps', items: [['Javob', 'Savolga to‘g‘ridan-to‘g‘ri javob bering.'], ['Sabab', 'Nega shunday deb o‘ylashingizni ayting.'], ['Misol', 'Hayotingizdan bitta kichik misol keltiring.'], ['Yakun', 'Bir gap bilan fikrni yoping.']] },
        { type: 'template', title: 'Savol: Do you like cooking?', example: 'Yes, quite a lot. Cooking helps me switch off after a long day at school. For instance, last Sunday I made lagman for the whole family, and everyone asked for more. So I’d call it my favourite way to relax.' },
        { type: 'tip', text: 'Yaxshi javob uzun bo‘lishi shart emas: bitta aniq fikr va uni quvvatlovchi bitta dalil yetarli.' },
      ],
    },
    {
      title: 'Gapni boshlash',
      intro: 'Har javobni “I think” bilan boshlamang. Savol turiga mos ochilishni tanlang — iborani bosing, talaffuzini eshitasiz.',
      blocks: [
        { type: 'phrases', items: [
          ['O‘ylab olish uchun', ['That’s a good question.', 'Let me think for a moment.', 'I’ve never really considered that, but…']],
          ['Fikr bildirish', ['In my opinion, …', 'The way I see it, …', 'If you ask me, …']],
          ['Afzallik', ['I’d much rather … because …', 'I generally prefer …', 'The thing I enjoy most about … is …']],
          ['Tajriba', ['I remember once when …', 'One time that comes to mind is …', 'I’ve had the chance to …']],
          ['Kelajak', ['I’m hoping to …', 'Within a few years, I’d like to …', 'I can picture myself …']],
        ] },
      ],
    },
    {
      title: 'Fikrlarni bog‘lash',
      intro: 'Bog‘lovchilar javobni to‘xtamasdan davom ettirishga yordam beradi.',
      blocks: [
        { type: 'phrases', items: [
          ['Qo‘shish', ['Besides that, …', 'What’s more, …', 'Another point is …']],
          ['Misol', ['For instance, …', 'A good case is …']],
          ['Qarama-qarshi', ['However, …', 'On the other hand, …', 'Even though …']],
          ['Natija', ['That’s why …', 'As a result, …', 'This means …']],
          ['Yakunlash', ['All in all, …', 'So overall, I’d say …', 'That’s the main reason.']],
        ] },
      ],
    },
    {
      title: 'Savol turlari uchun qoliplar',
      intro: 'Qavs ichidagi joylarni o‘z fikringiz bilan to‘ldiring.',
      blocks: [
        { type: 'template', title: '“Why…?” savollari', text: 'Mostly because [sabab]. On top of that, [ikkinchi sabab]. For instance, [misol].' },
        { type: 'template', title: '“How often…?” savollari', text: 'I [usually / sometimes / hardly ever] do it — about [qanchalik tez-tez]. It really depends on [vaziyat].' },
        { type: 'template', title: '“Describe…” savollari', text: 'I’d like to talk about [kim / qayer / nima]. It’s [qisqa tavsif]. What makes it stand out is [o‘ziga xos jihat].' },
        { type: 'template', title: 'O‘tgan tajriba', text: 'Some time ago, I [nima bo‘ldi]. At first, [his-tuyg‘u], but then [nima o‘zgardi]. In the end, [natija].' },
        { type: 'template', title: 'Ikki narsani taqqoslash', text: 'Both [A] and [B] have their good points. Still, [A] is more [sifat], while [B] works better for [maqsad].' },
        { type: 'template', title: 'Kelajak rejalari', text: 'I’m planning to [maqsad]. To get there, I’ll [qadam]. Hopefully, [kutilgan natija].' },
      ],
    },
    {
      title: 'Javobni bilmasangiz',
      intro: 'Jim qolmang. Rostini ayting va savolni o‘zingiz biladigan narsaga bog‘lang.',
      blocks: [
        { type: 'phrases', items: [['Halol javob', ['I’m no expert on this, but I’d guess …', 'I don’t know a lot about it, but what I do know is …', 'I haven’t tried it myself, but I imagine …']]] },
        { type: 'tip', text: 'Aqlli ko‘rinish uchun murakkab “fakt” to‘qimang. Oddiy, mantiqli javob tabiiyroq eshitiladi.' },
      ],
    },
    {
      title: 'Tabiiyroq gapirish',
      intro: 'Bir xil so‘zlarni takrorlash o‘rniga shularni ishlating.',
      blocks: [
        { type: 'phrases', items: [
          ['“very good” o‘rniga', ['really helpful', 'excellent', 'impressive']],
          ['“very bad” o‘rniga', ['awful', 'disappointing', 'far from ideal']],
          ['“I like it” o‘rniga', ['I’m a big fan of it', 'I’m really into it']],
          ['“I don’t like it” o‘rniga', ['It’s not really my cup of tea', 'I’m not too keen on it']],
          ['“I agree” o‘rniga', ['I see what you mean', 'I’d go along with that']],
          ['“I’m happy” o‘rniga', ['I’m thrilled', 'I’m really pleased about it']],
        ] },
      ],
    },
    {
      title: '5 daqiqalik mashq',
      blocks: [
        { type: 'steps', items: [['1 daqiqa', 'Bitta savol tanlang va 2–3 asosiy fikrni o‘ylang.'], ['2 daqiqa', 'Ovoz chiqarib gapiring: javob → sabab → misol → yakun.'], ['1 daqiqa', 'Yozib olganingizni tinglang: uzun pauzalar va takror so‘zlarni belgilang.'], ['1 daqiqa', 'O‘sha savolga yana, aniqroq javob bering.']] },
        { type: 'practice', seconds: 45, items: ['What do you usually do at the weekend?', 'What new skill would you like to learn, and why?', 'Do you prefer studying alone or in a group?', 'Tell me about a place you enjoy visiting.', 'How has your town changed in recent years?'] },
        { type: 'tip', text: 'Har savolga 30–45 soniya gapiring. Tayyor matnni yodlamang — javobni o‘zingiz qurishni o‘rganing.' },
      ],
    },
  ],
}

export const CEFR_SPEAKING_GUIDE = {
  title: 'Multilevel Speaking qo‘llanma',
  lead: 'Har bir qism uchun tayyor qolip. Qavs ichidagi joylarga o‘z so‘zlaringizni qo‘yasiz — qolip esa javobni tartibli qiladi.',
  sections: [
    {
      title: 'Part 1.1 — shaxsiy savollar',
      intro: 'Har javobga taxminan 30 soniya. Javob → sabab → misol → yakun tartibida.',
      blocks: [
        { type: 'template', title: '“Do you like…?” / “What’s your favourite…?”', text: 'Yes, I really enjoy [narsa], mainly because [sabab]. For example, [kichik misol yoki xotira]. It always makes me feel [his-tuyg‘u]. That’s why it’s one of my favourites.', example: 'Yes, I really enjoy football, mainly because it keeps me active. For example, every Friday my classmates and I play after school. It always makes me feel full of energy. That’s why it’s one of my favourites.' },
        { type: 'template', title: '“Tell me about…” / “Describe…”', text: 'Sure, I’d be happy to talk about [kim / qayer / nima]. [He / She / It] means a lot to me because [sabab]. One interesting thing is that [qiziq tafsilot]. All in all, I’m really glad to have [him / her / it] in my life.', example: 'Sure, I’d be happy to talk about my grandfather. He means a lot to me because he taught me to play chess. One interesting thing is that he still beats me almost every time. All in all, I’m really glad to have him in my life.' },
        { type: 'template', title: '“How often…?” / “What do you usually…?”', text: 'I usually [faoliyat] [qanchalik tez-tez]. I enjoy it because [sabab]. The last time, I [qisqa voqea]. Now it’s a normal part of my [daily / weekly] routine.', example: 'I usually go for a walk in the evening, about four times a week. I enjoy it because it clears my head. The last time, I walked with my sister to the new park. Now it’s a normal part of my weekly routine.' },
        { type: 'template', title: 'O‘tmish haqida (“Who was your first teacher?”)', text: 'Thinking back, I remember [voqea / odam]. It happened when I was [yosh / vaqt], and it felt [his-tuyg‘u]. What I remember most clearly is [tafsilot]. It was a really special moment for me.' },
        { type: 'template', title: 'Taqqoslash (“Tea or coffee?”)', text: 'To be honest, I prefer [A] to [B]. This is because [sabab: qulaylik, vaqt, tajriba]. I remember once I [qisqa voqea]. That’s why I go for [A] most of the time.' },
      ],
    },
    {
      title: 'Part 1.2 — rasmlarni taqqoslash',
      intro: 'Ikkita rasm beriladi va ular haqida uchta savol so‘raladi.',
      blocks: [
        { type: 'template', title: '1-savol: “What can you see in these pictures?” (≈45 s)', text: 'These pictures show two different situations. In the first one, I can see [kim, qayerda, nima qilyapti]. It looks as if [taxminingiz]. In the second picture, there is [tavsif]. It seems that [umumiy fikr]. Overall, both pictures are about [umumiy mavzu], but they show it in different ways.' },
        { type: 'tip', text: 'Har rasmda uchta savolga javob bering: kim bor, nima qilyapti, qayerda. Keyin umumiy mavzuni ayting (transport, ta’lim, sog‘liq…).' },
        { type: 'template', title: '2-savol: “What are the advantages of X over Y?” (≈30 s)', text: '[X] has some clear advantages over [Y]. First of all, it is more [afzallik], so people can [natija]. Secondly, it is also [yana bir foyda], especially for [kimga]. So in many situations, [X] is the better choice.' },
        { type: 'tip', text: '“First of all… Secondly… So…” tartibiga amal qiling — javob tartibli eshitiladi.' },
        { type: 'template', title: '3-savol: “Why do some people prefer X?” (≈30 s)', text: 'Some people prefer [X] because it gives them [foyda yoki his]. For instance, it lets them [oson, qiziq yoki foydali narsa]. Personally, I also think [fikringiz], because it helps me [shaxsiy foyda].' },
        { type: 'tip', text: '“Some people…” bilan umumiy fikrni, “Personally…” bilan o‘z fikringizni ayting — ikkalasi ham bo‘lsa, javob to‘liqroq.' },
      ],
    },
    {
      title: 'Part 2 — monolog (2 daqiqa)',
      intro: 'To‘rtta tayyor hikoya tayyorlang: joy, inson, narsa va voqea. Savol kelganda unga eng yaqin hikoyani tanlab, boshi va oxirini savolga moslaysiz.',
      blocks: [
        { type: 'steps', items: [['Toifani aniqlang', 'Savol joy, inson, narsa yoki voqea haqidami? Masalan, “Describe a museum you visited” — joy.'], ['Boshini moslang', '“I’m going to talk about a museum I visited during my trip to Bukhara.”'], ['Hikoyani ayting', 'Tayyorlab qo‘ygan hikoyangizni 2 daqiqa gapiring.'], ['Oxirini moslang', '“That museum is something I still think about, and I’d love to go back.”']] },
        { type: 'template', title: 'Joy', text: 'I’d like to talk about a place that left a strong impression on me — [joy nomi]. I went there because [sabab: ta’til, maktab sayohati, qarindoshlar]. It was really [go‘zal / qadimiy / qiziq], with [diqqatga sazovor joylar]. I went with [kim bilan], and we spent our time [nima qildik]. One day, [qiziq voqea]. Not everything was perfect — [kichik muammo]. Still, it was a trip I’ll never forget.', example: 'Last spring I went to Bukhara with my class. We visited the Ark fortress and walked through the old trading domes. One afternoon our guide got lost in the narrow streets, and we all laughed about it. It rained on the last day, but it was still one of the best trips of my life.' },
        { type: 'template', title: 'Inson', text: 'I want to talk about someone I really admire — [ism]. I know [him / her] from [qayerdan]. [He / She] is a [kasbi yoki roli]. What I like most is [xislat yoki yutuq]. One thing that inspired me was when [voqea]. Of course, [he / she] isn’t perfect — [kichik kamchilik]. But [he / she] motivates me to [nima qilishga].', example: 'I want to talk about my English teacher. She always stays after lessons to help weaker students. Once she spent a whole Saturday preparing us for an exam. She can be quite strict about homework, but she made me believe I can speak English with confidence.' },
        { type: 'template', title: 'Narsa', text: 'I’d like to describe something that is special to me — my [narsa]. I got it [qachon, kimdan]. It looks [tashqi ko‘rinishi]. I mostly use it for [nima uchun]. I remember the day I got it — I was so [his]. Once, [kichik baxtsiz hodisa]. It reminds me of [xotira yoki odam].', example: 'I’d like to describe my bicycle. My uncle gave it to me for my twelfth birthday. It’s dark blue with a small basket at the front. I ride it to school every day. Once the chain came off on a hill and I had to push it home, but I still love it.' },
        { type: 'template', title: 'Voqea', text: 'Let me tell you about a special event — [voqea]. It took place [qachon] at [qayerda]. Lots of people came, like [kimlar]. We [nima qildik]. What made it memorable was [qiziq lahza]. Unfortunately, [nima rejadagidek bo‘lmadi]. Even so, it was a day full of joy, and I’ll always remember it.', example: 'Let me tell you about my sister’s graduation party. It took place last June in our garden. Our relatives came, and we cooked plov together. The funniest moment was when the music suddenly stopped in the middle of the dance. Even so, it was a day full of joy.' },
        { type: 'tip', text: 'Bitta hikoyani yaxshi o‘rganing va uni turli savollarga moslashni mashq qiling. Kichik kamchilik ham qo‘shing — hikoya hayotiyroq eshitiladi.' },
      ],
    },
    {
      title: 'Part 3 — “for” va “against” (2 daqiqa)',
      intro: 'Sizga bir fikr va uning tarafdori hamda qarshisidagi dalillar beriladi. Ikkala tomonni ham aytib, oxirida o‘z fikringizni bildiring.',
      blocks: [
        { type: 'steps', items: [['Kirish · 10–15 s', 'This is an interesting topic, and there are good arguments on both sides.'], ['Tarafdorlar · 40–50 s', 'On the one hand, … First of all, … Another reason is …'], ['Qarshilar · 40–50 s', 'On the other hand, … One main problem is … Also, …'], ['Xulosa · 10–15 s', 'To sum up, … Personally, I think … because …']] },
        { type: 'template', title: 'Qolip', text: 'This is an interesting topic, and there are strong arguments on both sides. On the one hand, [“for” dalil]. This means that [izoh yoki misol]. Another reason is [ikkinchi “for” dalil]. For example, [misol]. On the other hand, [“against” dalil]. This can be a problem because [izoh]. Also, [ikkinchi “against” dalil]. To sum up, there are both benefits and drawbacks. Personally, I think [fikringiz], because [oddiy sabab].' },
        { type: 'template', title: 'Mavzu: “Mobile phones should be banned in schools.”', example: 'This is an interesting topic, and there are strong arguments on both sides. On the one hand, phones distract students during lessons. This means they miss important explanations. Another reason is that banning phones could reduce cyberbullying at school. On the other hand, phones can be useful learning tools, for example for dictionaries or quick research. Also, parents may want to reach their children in an emergency. To sum up, there are both benefits and drawbacks. Personally, I think phones should be switched off in lessons but allowed during breaks, because that keeps the advantages without the distraction.' },
        { type: 'practice', seconds: 120, items: ['Homework should be banned in primary schools.', 'Everyone should learn to cook at school.', 'Public transport should be free for students.', 'Children should start learning a foreign language at age five.'] },
      ],
    },
  ],
}

// Qolipdagi [bo'sh joy]larni ajratadi: ['matn', {blank:'...'}, 'matn', ...]
export function splitBlanks(text) {
  return text.split(/(\[[^\]]+\])/).filter(Boolean).map((p) => (p.startsWith('[') && p.endsWith(']') ? { blank: p.slice(1, -1) } : p))
}
