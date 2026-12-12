// IELTS Academic Reading — to'liq mashq testi №2 (platforma uchun yozilgan, rasmiy test emas).
// 3 matn, 40 savol: True/False/Not Given, Matching Features, Yes/No/Not Given. 2-matndagi tadqiqotchilar to'qima.

const tf = (text, answer, explain) => ({ type: 'tfng', text, answer, explain })
const yn = (text, answer, explain) => ({ type: 'ynng', text, answer, explain })
const mc = (text, options, answer, explain) => ({ type: 'mcq', text, options, answer, explain })
const gap = (text, accept, explain) => ({ type: 'gap', text, accept, explain })

const PEOPLE = ['Helen Marsh', 'Daniel Okoye', 'Lucia Ferrer']
const who = (text, answer, explain) => mc(text, PEOPLE, answer, explain)

export const READING_TEST_2 = [
  {
    title: 'The Paper of Samarkand',
    paragraphs: [
      ['A', 'For centuries, scholars across the Islamic world valued paper from one city above all others. Samarkand, on the trade routes between China and the Mediterranean, produced sheets so smooth and durable that some manuscripts written on them can still be read today. The skill itself had travelled far: paper was invented in China, and knowledge of how to make it moved slowly west along the Silk Road.'],
      ['B', 'A popular story claims that the secret arrived almost overnight. After a battle near the River Talas in 751, Chinese prisoners who knew the craft are said to have taught it to the people of Samarkand. Many historians now doubt this account. Pieces of paper older than the battle have been discovered in the region, which suggests that merchants and monks were already using it. The battle may simply have speeded up a change that had begun long before.'],
      ['C', 'The process demanded patience. Workers used the inner bark of young mulberry branches, the same trees whose leaves fed silkworms. The bark was boiled for several hours until it was soft and then beaten to a pulp by heavy wooden hammers driven by a water wheel. The pulp was mixed with water, lifted out on a flat mesh, pressed and left to dry. Finally, each sheet was rubbed with a smooth stone or a shell until it shone. A shiny surface mattered because ink did not sink into it, so a pen could move quickly across the page.'],
      ['D', 'Cheaper writing material changed more than libraries. Parchment, made from animal skin, was costly, and papyrus broke easily in damp climates. Paper was affordable enough for merchants to keep accounts, for officials to store records and for students to make their own copies of books. It was also considered safer for official documents, since ink could not be scraped off it without leaving a mark.'],
      ['E', 'The industry eventually declined. When factory-made paper became widely available, hand production could not compete, and the craft almost vanished from the city. In the late 1990s, craftsmen in the village of Konigil, just outside Samarkand, set up a water-powered mill and began to experiment with the old techniques. Today visitors can watch every stage of the work and buy notebooks, dolls and even clothes made from mulberry paper. The makers say that their paper, which is not bleached with chemicals, will outlast the bright white sheets produced in modern factories.'],
    ],
    intro: 'Questions 1–13',
    questions: [
      tf('Paper was first made in Samarkand.', 'FALSE', 'A: “paper was invented in China”.'),
      tf('Historians agree that prisoners brought papermaking to Samarkand.', 'FALSE', 'B: “Many historians now doubt this account”.'),
      tf('Paper was in use in the region before the battle of 751.', 'TRUE', 'B: “Pieces of paper older than the battle have been discovered in the region”.'),
      tf('Mulberry trees were useful to more than one industry.', 'TRUE', 'C: qog‘oz uchun po‘stloq, ipak qurti uchun barg — “whose leaves fed silkworms”.'),
      tf('Samarkand paper was more expensive than Chinese paper.', 'NOT GIVEN', 'Bu ikki qog‘ozning narxi solishtirilmagan.'),
      tf('Papyrus was unsuitable for wet conditions.', 'TRUE', 'D: “papyrus broke easily in damp climates”.'),
      tf('Paper is still made by hand near Samarkand.', 'TRUE', 'E: Konigil qishlog‘i — “visitors can watch every stage of the work”.'),
      gap('The bark was cooked until it became ________. (ONE WORD)', ['soft'], 'C: “boiled for several hours until it was soft”.'),
      gap('The hammers got their power from a water ________. (ONE WORD)', ['wheel'], 'C: “driven by a water wheel”.'),
      gap('Sheets were polished with a stone or a ________. (ONE WORD)', ['shell'], 'C: “rubbed with a smooth stone or a shell”.'),
      gap('Removing ink from paper always left a ________. (ONE WORD)', ['mark'], 'D: “could not be scraped off it without leaving a mark”.'),
      mc('Why did the craft decline?', ['there were not enough mulberry trees', 'it faced competition from factories', 'water mills were closed', 'scholars stopped writing by hand'], 1, 'E: “hand production could not compete”.'),
      mc('According to its makers, modern Konigil paper…', ['is whiter than factory paper', 'will last longer than factory paper', 'is cheaper than factory paper', 'is made without water'], 1, 'E: “will outlast the bright white sheets”.'),
    ],
  },
  {
    title: 'Too Old to Learn a Language?',
    paragraphs: [
      ['A', 'Many adults believe that the door to a new language closes at some point in childhood. Children, after all, seem to pick up languages without effort, while their parents struggle with the same words for years. Researchers who study the question, however, describe a far more complicated picture.'],
      ['B', 'Helen Marsh, a linguist who has followed immigrant families for two decades, agrees that early learners have one clear advantage: pronunciation. In her recordings, people who arrived in a country before the age of about seven usually sounded like native speakers, whereas those who came as adults nearly always kept some accent. Yet she warns against drawing the wrong conclusion. An accent is not a mistake, she argues, and listeners understand most accented speakers perfectly well.'],
      ['C', 'The psychologist Daniel Okoye is more interested in speed. In his laboratory, adults, teenagers and young children received the same number of hours of teaching in an invented language. The adults and teenagers learned the rules faster than the children in the early stages, because they could use what they already knew about grammar. Children caught up only after a much longer period. In Okoye’s view, children appear to learn easily mainly because they are given so much time: thousands of hours of listening before anyone expects a correct sentence.'],
      ['D', 'For Lucia Ferrer, who trains language teachers, the greatest barrier is neither the ear nor the memory but embarrassment. Adults dislike sounding foolish, so they stay silent, and silence means no practice. Ferrer found that students who were willing to make errors in front of others improved more than students with higher test scores who preferred to say nothing. She advises teachers to begin with pair work, where only one other person is listening.'],
      ['E', 'There may be benefits beyond communication. Some studies have connected the regular use of two languages with better attention in later life, although the evidence is disputed and the effect, if it exists, is probably small. Marsh is cautious here: people should learn a language, she says, for the conversations it makes possible and not as a kind of medicine.'],
      ['F', 'What, then, should a busy adult do? The three researchers differ on many points but share one view. Short, frequent sessions bring better results than a single long lesson at the weekend. Fifteen minutes a day, spent on something the learner actually enjoys, is enough to make steady progress.'],
    ],
    intro: 'Questions 14–26 · 14–19 (Matching Features): fikr qaysi tadqiqotchiga tegishli? Bir ism bir necha marta ishlatilishi mumkin.',
    questions: [
      who('Adults avoid speaking because they are afraid of looking silly.', 2, 'D: “Adults dislike sounding foolish, so they stay silent”.'),
      who('Older learners benefit from their existing knowledge of grammar.', 1, 'C: “they could use what they already knew about grammar”.'),
      who('Speaking with a foreign accent rarely prevents understanding.', 0, 'B: “listeners understand most accented speakers perfectly well”.'),
      who('Children succeed largely because of the amount of time they get.', 1, 'C: “mainly because they are given so much time”.'),
      who('A language should not be studied mainly for health reasons.', 0, 'E: “not as a kind of medicine”.'),
      who('Learners should first practise with a single partner.', 2, 'D: “begin with pair work, where only one other person is listening”.'),
      gap('People who arrived as adults almost always kept an ________. (ONE WORD)', ['accent'], 'B: “nearly always kept some accent”.'),
      gap('Okoye taught all age groups an ________ language. (ONE WORD)', ['invented'], 'C: “teaching in an invented language”.'),
      gap('The evidence that two languages improve attention is ________. (ONE WORD)', ['disputed'], 'E: “the evidence is disputed”.'),
      gap('Adults can make progress with ________ minutes of study a day. (NUMBER)', ['fifteen', '15'], 'F: “Fifteen minutes a day”.'),
      mc('What did Okoye find about the early stages of learning?', ['children were the fastest', 'adults and teenagers were faster than children', 'all the groups were equally fast', 'teenagers gave up first'], 1, 'C: “learned the rules faster than the children in the early stages”.'),
      mc('Which students improved most in Ferrer’s research?', ['those with the highest test scores', 'those who were ready to make mistakes', 'those who studied alone', 'those who started youngest'], 1, 'D: “students who were willing to make errors… improved more”.'),
      mc('What do all three researchers recommend?', ['long weekend lessons', 'brief but regular study', 'avoiding grammar rules', 'starting before the age of seven'], 1, 'F: “Short, frequent sessions bring better results”.'),
    ],
  },
  {
    title: 'A City Centre Without Cars',
    paragraphs: [
      ['A', 'Every few months a mayor somewhere announces that a street, a square or an entire district will be closed to private cars. The reaction is always the same: shop owners predict disaster, drivers complain, and newspapers print photographs of empty roads. A year later, the same newspapers print photographs of crowded cafés. I believe it is time we stopped being surprised.'],
      ['B', 'The case for removing cars from city centres is usually made in the language of health. Cleaner air and quieter streets are certainly worth having. But the strongest argument, in my opinion, is about space. A parked car occupies around twelve square metres and spends most of the day going nowhere. No other private object is allowed to fill so much public land while doing nothing at all. If a citizen left a wardrobe on the pavement for twenty-three hours a day, we would call it rubbish.'],
      ['C', 'Opponents say that trade will suffer. The fear is understandable but, on the whole, mistaken. People on foot may spend less on each visit than drivers do, yet they come far more often, and over a month they are at least as valuable to a shop. What harms small businesses is not the absence of cars but the years of noisy construction that poor planning can bring, and here the critics have a point. A council that digs up the same street three times deserves its angry letters.'],
      ['D', 'A more serious objection concerns people who cannot simply walk or cycle: elderly residents, disabled people, parents with several small children. Any plan that forgets them is a bad plan. Fortunately, the solution is neither complicated nor new. Permits for those who need them, frequent low-floor buses and plenty of benches cost little in comparison with a single road tunnel. The mistake is to treat these measures as extras to be added later, when they should come first.'],
      ['E', 'Nor should we pretend that one model suits every place. A compact old town, where most journeys are under three kilometres, can change in a season. A wide modern city built around the motorway cannot, and telling its residents to cycle twenty kilometres to work is an insult rather than a policy. Such places need trains and buses before they need bans.'],
      ['F', 'What cities should do, all of them, is experiment. Close a street for one summer with nothing more than flowerpots and paint. Count the visitors, ask the shopkeepers, listen to the neighbours. If the trial fails, the pots can be moved in an afternoon. If it succeeds, I suspect that nobody will want the traffic back.'],
    ],
    intro: 'Questions 27–40 · 27–33: gap muallifning fikriga mosmi?',
    questions: [
      yn('The public response to car-free plans is predictable.', 'YES', 'A: “The reaction is always the same”.'),
      yn('Health is the most convincing reason for limiting cars.', 'NO', 'B: “the strongest argument, in my opinion, is about space”.'),
      yn('Pedestrians have little value for local shops.', 'NO', 'C: “they are at least as valuable to a shop”.'),
      yn('Critics are right that badly planned building work damages businesses.', 'YES', 'C: “here the critics have a point”.'),
      yn('Road tunnels should be banned in historic cities.', 'NOT GIVEN', 'D: tunnel faqat narx uchun tilga olingan, taqiqlash haqida fikr yo‘q.'),
      yn('Help for people with limited mobility should be arranged from the beginning.', 'YES', 'D: “they should come first”.'),
      yn('Every city should follow the same plan.', 'NO', 'E: “Nor should we pretend that one model suits every place”.'),
      mc('The writer mentions a wardrobe in order to…', ['describe a common type of rubbish', 'show how strange it is to accept parked cars', 'suggest a use for empty pavements', 'criticise untidy citizens'], 1, 'B: shkafni axlat deymiz, mashinaga esa indamaymiz.'),
      mc('According to paragraph E, wide modern cities should first…', ['ban private cars', 'build cycle paths', 'improve public transport', 'move offices to the centre'], 2, 'E: “need trains and buses before they need bans”.'),
      mc('Why does the writer suggest using flowerpots and paint?', ['they are easy to remove', 'they attract tourists', 'they reduce noise', 'residents ask for them'], 0, 'F: “the pots can be moved in an afternoon”.'),
      mc('What is the writer’s attitude to car-free centres?', ['strongly against them', 'in favour, with some conditions', 'completely undecided', 'in favour of immediate bans everywhere'], 1, 'Muallif g‘oyani qo‘llaydi, lekin D va E da shartlarini aytadi.'),
      gap('A parked car takes up about ________ square metres. (NUMBER)', ['twelve', '12'], 'B: “occupies around twelve square metres”.'),
      gap('In a compact old town, most trips are shorter than ________ kilometres. (NUMBER)', ['three', '3'], 'E: “most journeys are under three kilometres”.'),
      gap('Cities are advised to test a street closure for one ________. (ONE WORD)', ['summer'], 'F: “Close a street for one summer”.'),
    ],
  },
]
