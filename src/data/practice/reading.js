// Reading mashqlari — Beginner'dan B2 gacha. Matnlar ZIS English uchun yozilgan.
import { mcq, tf, gap } from './helpers.js'

export const READING_EX = [
  // ───────── Beginner ─────────
  {
    id: 'rb-note', level: 'Beginner', emoji: '📝', title: 'A note from Mum',
    text: ['Hi Ali,', 'I am at work until six. Your lunch is in the fridge — rice and chicken. Please feed the cat at four o’clock. Grandma is coming for dinner at seven, so please clean your room. Your football boots are next to the door.', 'Love, Mum'],
    questions: [
      mcq('Where is Mum?', ['at home', 'at work', 'at the shop'], 1), mcq('What is for lunch?', ['rice and chicken', 'soup and bread', 'pizza'], 0),
      gap('Ali must feed the cat at ___ o’clock.', ['4', 'four']), mcq('Who is coming for dinner?', ['Dad', 'Grandma', 'a friend'], 1), tf('The football boots are in Ali’s room.', false, 'They are next to the door.'),
    ],
  },
  {
    id: 'rb-friend', level: 'Beginner', emoji: '🧒', title: 'My best friend',
    text: ['My best friend is Malika. She is eleven years old. She has long black hair and brown eyes. She lives in a flat near my house.', 'Malika likes painting and music. She can play the piano very well. We go to the same school, but we are in different classes. On Saturdays we ride our bikes in the park.'],
    questions: [
      gap('Malika is ___ years old.', ['11', 'eleven']), mcq('What colour are her eyes?', ['blue', 'green', 'brown'], 2), mcq('What can Malika play?', ['the guitar', 'the piano', 'the violin'], 1),
      tf('They are in the same class.', false, 'Different classes.'), mcq('What do they do on Saturdays?', ['ride bikes', 'play football', 'go swimming'], 0),
    ],
  },
  {
    id: 'rb-menu', level: 'Beginner', emoji: '🍽️', title: 'Café menu',
    text: ['SUNNY CAFÉ — MENU', 'Soup of the day ......... 12,000 sum', 'Chicken sandwich ......... 18,000 sum', 'Cheese pizza ......... 35,000 sum', 'Fruit salad ......... 10,000 sum', 'Tea / Coffee ......... 5,000 / 8,000 sum', 'Open every day 8:00–20:00. Free Wi-Fi. Children under 6 eat free!'],
    questions: [
      mcq('What is the most expensive item?', ['chicken sandwich', 'cheese pizza', 'soup'], 1), gap('Coffee costs ___ sum.', ['8000', '8,000']),
      mcq('What time does the café close?', ['18:00', '20:00', '22:00'], 1), tf('The café is closed on Sundays.', false, 'Open every day.'), mcq('Who eats free?', ['students', 'children under 6', 'everyone on Monday'], 1),
    ],
  },
  // ───────── A1 ─────────
  {
    id: 'ra1-camp', level: 'A1', emoji: '🏕️', title: 'Summer camp advert',
    text: ['GREEN VALLEY SUMMER CAMP', 'For children aged 9–14. Two weeks in the mountains: 1–14 July or 15–28 July.', 'Activities: swimming, hiking, English lessons every morning, campfire songs every evening.', 'You sleep in wooden houses with six beds. Healthy meals three times a day.', 'Price: $350 for two weeks. Brothers and sisters get 10% off. Bring: warm clothes, a torch and comfortable shoes. Phones are allowed only in the evening.'],
    questions: [
      mcq('Who is the camp for?', ['children aged 6–9', 'children aged 9–14', 'teenagers aged 14–18'], 1), mcq('When are the English lessons?', ['every morning', 'every afternoon', 'every evening'], 0),
      gap('Each house has ___ beds.', ['6', 'six']), mcq('Who gets a discount?', ['brothers and sisters', 'students', 'early bookings'], 0),
      tf('Children can use phones all day.', false, 'Only in the evening.'), mcq('What should you NOT forget?', ['a laptop', 'a torch', 'a tent'], 1),
    ],
  },
  {
    id: 'ra1-email', level: 'A1', emoji: '📧', title: 'An email from a new pen friend',
    text: ['Hi Dilshod,', 'My name is Lucas and I’m from Lisbon, Portugal. I’m thirteen and I’m in Year 8. I have a twin sister, Sofia, and a little brother, Tiago. My dad is a taxi driver and my mum works in a hotel.', 'I love surfing! The sea is only ten minutes from my house. I also like computer games, but my parents say I play too much.', 'What do you do in your free time? What is your city like? Please write soon!', 'Lucas'],
    questions: [
      mcq('Where is Lucas from?', ['Spain', 'Portugal', 'Brazil'], 1), mcq('Who is Sofia?', ['his twin sister', 'his mother', 'his friend'], 0),
      mcq('Where does his mother work?', ['in a hotel', 'in a hospital', 'in a school'], 0), gap('The sea is ___ minutes from his house.', ['10', 'ten']),
      tf('His parents think he plays computer games too much.', true), mcq('Why does Lucas write?', ['to invite Dilshod to Lisbon', 'to start a friendship', 'to say thank you'], 1),
    ],
  },
  {
    id: 'ra1-penguins', level: 'A1', emoji: '🐧', title: 'Amazing penguins',
    text: ['Penguins are birds, but they cannot fly. They are excellent swimmers. Some penguins can swim at 35 kilometres an hour!', 'Most penguins live in the south of the world, for example in Antarctica, but some live in warm places like South Africa.', 'Penguins eat fish and other small sea animals. The emperor penguin is the biggest. It is more than one metre tall. Father emperor penguins keep the egg warm on their feet for about two months.'],
    questions: [
      tf('Penguins can fly short distances.', false), gap('Some penguins swim at ___ km an hour.', ['35', 'thirty-five', 'thirty five']),
      tf('All penguins live in cold places.', false, 'Some live in South Africa.'), mcq('What do penguins eat?', ['grass', 'fish and small sea animals', 'insects'], 1),
      mcq('Who keeps the emperor penguin egg warm?', ['the mother', 'the father', 'both parents'], 1),
    ],
  },
  // ───────── A2 ─────────
  {
    id: 'ra2-registan', level: 'A2', emoji: '🕌', title: 'A visit to Samarkand',
    text: ['Last October, I visited Samarkand with my class. We took the fast train from Tashkent early in the morning and arrived in just over two hours.', 'Our first stop was the Registan. It is a large square with three beautiful old buildings called madrasahs. They were schools hundreds of years ago. The walls are covered in blue and gold tiles, and I took more than a hundred photos!', 'In the afternoon we went to the Siyob Bazaar. I bought some dried apricots for my grandmother and tried the famous Samarkand bread. It was heavy and delicious.', 'We came home late in the evening. I was tired but very happy. I want to go back with my family next year.'],
    questions: [
      mcq('How did they travel to Samarkand?', ['by bus', 'by train', 'by plane'], 1), mcq('What were the madrasahs in the past?', ['palaces', 'schools', 'markets'], 1),
      mcq('What colours are the tiles?', ['green and white', 'blue and gold', 'red and blue'], 1), mcq('What did the writer buy for grandma?', ['bread', 'dried apricots', 'a photo'], 1),
      tf('The writer thought the bread was light.', false, 'It was heavy and delicious.'), tf('The writer wants to visit Samarkand again.', true),
    ],
  },
  {
    id: 'ra2-robots', level: 'A2', emoji: '🤖', title: 'Robot restaurant',
    text: ['In some cities around the world, you can now eat in restaurants where robots help the staff. At one restaurant, customers order on a tablet at their table. A small robot with a tray then brings the food. When it arrives, it stops and plays a short song.', 'People cook the food — the robots only carry the plates. The owner says this gives the waiters more time to talk to customers. “Our robots never get tired, but they can’t smile,” she says.', 'Not everyone likes the idea. Some customers say a restaurant should feel warm and human. But many children love it and ask their parents to come back again and again.'],
    questions: [
      mcq('How do customers order?', ['by phone', 'on a tablet', 'from a robot'], 1), mcq('What do the robots do?', ['cook the food', 'carry the plates', 'clean the tables'], 1),
      mcq('According to the owner, what is one advantage?', ['Food is cheaper.', 'Waiters have more time for customers.', 'The restaurant is quieter.'], 1),
      tf('All customers like the robots.', false), mcq('Who enjoys the robots most?', ['children', 'old people', 'waiters'], 0),
    ],
  },
  {
    id: 'ra2-sleep', level: 'A2', emoji: '🛌', title: 'Tips for better sleep',
    text: ['Do you often feel tired at school? Here are five simple tips.', '1. Go to bed and get up at the same time every day, even at the weekend.', '2. Stop using your phone one hour before bed. The light from screens keeps your brain awake.', '3. Don’t drink cola or strong tea in the evening.', '4. Do some exercise during the day, but not late at night.', '5. Keep your bedroom cool, dark and quiet.', 'Most teenagers need between eight and ten hours of sleep. If you follow these tips for two weeks, you will probably feel the difference.'],
    questions: [
      mcq('When should you stop using your phone?', ['30 minutes before bed', 'one hour before bed', 'two hours before bed'], 1), tf('It is fine to get up late at weekends.', false),
      mcq('Which drink is NOT good in the evening?', ['water', 'milk', 'cola'], 2), mcq('Your bedroom should be…', ['warm and light', 'cool and dark', 'cool and bright'], 1),
      gap('Teenagers need between eight and ___ hours of sleep.', ['10', 'ten']),
    ],
  },
  // ───────── B1 ─────────
  {
    id: 'rb1-gap', level: 'B1', emoji: '🌍', title: 'Taking a gap year',
    text: ['In many countries it is becoming more common for young people to take a “gap year” — a year off between school and university. Some travel, some work, and others volunteer.', 'Supporters say a gap year helps students become more independent and decide what they really want to study. Mira, 19, spent six months teaching English in a village in Nepal. “Before I left, I planned to study law,” she says. “Now I’m sure I want to be a teacher.”', 'However, not everyone is convinced. Some parents worry that their children will lose the habit of studying and never go to university. A gap year can also be expensive, especially if it involves travelling abroad.', 'Experts suggest that the most successful gap years are carefully planned. Students who set clear goals — for example, saving money, learning a language or getting work experience — usually return more motivated than before.'],
    questions: [
      mcq('What is a gap year?', ['a year of extra study', 'a year off between school and university', 'the first year of university'], 1),
      mcq('How did Mira’s plans change?', ['She decided to study law.', 'She decided to become a teacher.', 'She decided not to go to university.'], 1),
      mcq('What worry do some parents have?', ['Their children will not return home.', 'Their children will stop studying.', 'Their children will get ill.'], 1),
      tf('The text says a gap year is always cheap.', false), mcq('According to experts, successful gap years…', ['are spent abroad', 'are well planned', 'last two years'], 1),
      gap('Mira taught English in ___.', ['nepal']),
    ],
  },
  {
    id: 'rb1-plastic', level: 'B1', emoji: '🥤', title: 'The town that said no to plastic',
    text: ['Three years ago, the small coastal town of Bayview decided to ban single-use plastic bags, straws and cups. At first, many shop owners were against the plan. They were afraid that tourists would go elsewhere.', 'The town council offered free cloth bags to every family and helped cafés find cheap alternatives, such as paper straws and cups made from plants. Local schoolchildren organised beach clean-ups every month and counted the rubbish they collected.', 'The results surprised everyone. In the first year, the amount of plastic found on the beach fell by almost 60 percent. Tourism did not fall; in fact, visitor numbers increased slightly, as the town became known as a clean, green destination.', 'Not every problem is solved. Plastic bottles are still sold, and some visitors forget their bags. But the mayor says the town is proud of what it has achieved.'],
    questions: [
      mcq('Why were shop owners against the ban at first?', ['It was too expensive.', 'They feared losing tourists.', 'They didn’t believe in recycling.'], 1),
      mcq('What did the council give families?', ['paper straws', 'cloth bags', 'money'], 1), mcq('Who organised the beach clean-ups?', ['the mayor', 'tourists', 'schoolchildren'], 2),
      gap('Plastic on the beach fell by almost ___ percent.', ['60', 'sixty']), tf('Tourism fell after the ban.', false, 'It increased slightly.'), tf('Plastic bottles are now banned too.', false),
    ],
  },
  {
    id: 'rb1-ibn-sino', level: 'B1', emoji: '📜', title: 'Ibn Sino: the prince of doctors',
    text: ['Abu Ali ibn Sino, known in Europe as Avicenna, was born near Bukhara in about 980. He was an extraordinary student. By the age of ten he had learned the Quran by heart, and by eighteen he was already working as a doctor.', 'His most famous book, The Canon of Medicine, collected the medical knowledge of the Greek, Persian and Indian worlds and added his own observations. For centuries it was used as a textbook in universities across Europe and the Middle East.', 'Ibn Sino believed that doctors should test their ideas through experience. He described how some diseases spread through water and soil, and he stressed the importance of diet and exercise.', 'He wrote not only about medicine but also about philosophy, astronomy and music. Today, his name is given to hospitals, schools and streets in Uzbekistan and many other countries.'],
    questions: [
      mcq('Where was Ibn Sino born?', ['near Samarkand', 'near Bukhara', 'in Baghdad'], 1), gap('He was working as a doctor by the age of ___.', ['18', 'eighteen']),
      mcq('What made The Canon of Medicine important?', ['It was the first book in Arabic.', 'It was used as a textbook for centuries.', 'It was only about music.'], 1),
      mcq('Ibn Sino believed ideas should be tested through…', ['experience', 'religion', 'tradition'], 0), tf('He wrote only about medicine.', false),
    ],
  },
  {
    // Muallif: Ulugbek Davlatov (“Speed Reading”). Matn muallif ruxsati bilan, o'zgarishsiz olingan; savollar platformaniki.
    id: 'rb1-why-sleep', added: '2026-12-25', level: 'B1', emoji: '😴', title: 'Speed Reading: Why Sleep Is Important?',
    text: ['Sleep is a vital part of our daily lives, just as essential as food and water. It helps our body and mind recover, stay healthy, and function properly. Yet, many people underestimate the importance of sleep and often prioritize other activities over it. Let’s explore why sleep is so important, how much sleep we need, and what happens when we don’t get enough.', 'The amount of sleep a person needs depends on their age and lifestyle. For example, babies and toddlers need 12-16 hours of sleep per day to support their rapid growth and development. School-aged children require 9-11 hours of sleep to stay energetic and focused in school. Teenagers need about 8-10 hours of sleep, as their bodies and brains are still developing. Most adults need 7-9 hours of sleep per night to stay healthy and productive. Older adults might need slightly less sleep, around 7-8 hours, but the quality of sleep becomes even more critical. Getting the right amount of sleep helps with concentration, memory, and overall health. If you get too little, you might feel tired, irritable, and unable to perform your best.', 'Going to bed and waking up at the same time every day can improve sleep quality. Experts recommend sleeping between 10 PM and 6 AM, but this can vary depending on your personal schedule. The key is to create a consistent routine and avoid disrupting your sleeplessness.', 'Not getting enough sleep—also known as sleep deprivation—can have serious effects on both the body and mind. Here are some of the most common consequences, physical health problems. Lack of sleep can weaken the immune system, making you more prone to illnesses. It can also lead to long-term issues such as heart disease, diabetes, and obesity. Sleep deprivation can also cause mood swings, anxiety, and depression. It also reduces your ability to handle stress. Without enough sleep, your memory, focus, and decision-making skills suffer. This can make studying or working much harder.', 'While food and water are crucial for survival, sleep is just as important. The longest recorded time a person has stayed awake is about 11 days (264 hours). This record was set in 1964 by a teenager named Randy Gardner during a science experiment. However, staying awake for this long is extremely dangerous and not recommended. Experts believe that most people can survive without sleep for about 10-14 days, but the body and mind will suffer severe consequences. Prolonged sleep deprivation can lead to hallucinations, memory loss, and even death in extreme cases.', 'Sleep is not something we can skip. It helps our body stay healthy and our mind stay sharp. By getting enough sleep and following good habits, we can feel better and do more every day. Remember, losing sleep might seem okay in the short term, but it can cause big problems in the long run.'],
    questions: [
      mcq('What is the text mainly about?', ['why we dream at night', 'why sleep matters and what happens without enough of it', 'how to fall asleep faster'], 1),
      mcq('How much sleep do teenagers need?', ['7–9 hours', '8–10 hours', '12–16 hours'], 1),
      tf('Older adults need more sleep than teenagers.', false, 'Older adults need around 7–8 hours, teenagers about 8–10.'),
      mcq('According to the text, what can improve sleep quality?', ['sleeping longer at weekends', 'going to bed and waking up at the same time every day', 'eating before bed'], 1),
      mcq('What does a lack of sleep do to the immune system?', ['It weakens it.', 'It makes it stronger.', 'It does not change it.'], 0),
      gap('The longest recorded time without sleep is about ___ days.', ['11', 'eleven'], '11 days (264 hours).'),
      tf('Randy Gardner was a teenager when he set the record.', true, 'The record was set by a teenager during a science experiment.'),
      mcq('What does the writer say in the last paragraph?', ['Losing sleep is never a problem.', 'Losing sleep can cause big problems in the long run.', 'We can skip sleep if we eat well.'], 1),
    ],
  },
  // ───────── B2 ─────────
  {
    id: 'rb2-multitask', level: 'B2', emoji: '🧠', title: 'The myth of multitasking',
    text: ['Many of us are proud of our ability to multitask: answering messages while listening to a lecture, or doing homework with a series playing in the background. Yet a growing body of research suggests that what we call multitasking is largely an illusion.', 'For most tasks that require attention, the brain does not work on two things at once. Instead, it switches rapidly between them, and each switch carries a small cost in time and accuracy. Researchers have found that people who regularly juggle several media streams are, paradoxically, worse at filtering out irrelevant information than those who rarely do so.', 'The consequences for students are significant. In one study, learners who were allowed to check their phones during a lecture remembered noticeably less of the material and scored lower in a subsequent test — even though many of them believed their performance had not been affected.', 'This does not mean that we should never combine activities. Walking while talking, or listening to music while running, causes few problems because one of the tasks is largely automatic. The difficulty arises when both activities compete for the same mental resources, such as reading and writing a message at the same time.', 'The practical lesson is simple, if not always easy to follow: for work that matters, do one thing at a time, and put distractions out of sight.'],
    questions: [
      mcq('What does the writer suggest about multitasking?', ['It is a valuable skill.', 'It is mostly an illusion.', 'It is impossible to learn.'], 1),
      mcq('What actually happens when we “multitask”?', ['The brain works on two tasks equally.', 'The brain switches between tasks.', 'The brain ignores one task completely.'], 1),
      mcq('What is surprising about heavy media multitaskers?', ['They are better at ignoring distractions.', 'They are worse at ignoring irrelevant information.', 'They learn faster.'], 1),
      tf('Students who used phones in the lecture realised their results were worse.', false, 'Many believed they had not been affected.'),
      mcq('Why is walking while talking not a problem?', ['Both tasks are difficult.', 'One task is largely automatic.', 'They use different languages.'], 1),
      gap('The writer advises putting distractions out of ___.', ['sight']),
    ],
  },
  {
    id: 'rb2-cities', level: 'B2', emoji: '🌆', title: 'Cities that grow upwards',
    text: ['By the middle of this century, around two-thirds of the world’s population is expected to live in cities. As land becomes scarcer and more expensive, urban planners are increasingly asking whether cities should grow outwards or upwards.', 'Supporters of high-density living argue that tall buildings make efficient use of space and infrastructure. When more people live close together, public transport becomes more viable, journeys are shorter and fewer green areas on the edge of the city are lost to new housing.', 'Critics, however, point out that density on its own does not guarantee a good quality of life. Poorly designed tower blocks can feel isolating, and residents may have little access to green space or community facilities. There are also concerns about the energy needed to heat, cool and maintain very tall buildings.', 'Many experts now favour what is sometimes called “gentle density”: medium-height buildings of four to eight storeys, mixed with shops, schools and parks within walking distance. Such neighbourhoods, they argue, combine efficiency with a sense of community.', 'Whatever the approach, it is clear that the decisions made in the next few decades will shape the daily lives of billions of people.'],
    questions: [
      mcq('What proportion of people are expected to live in cities by mid-century?', ['about half', 'about two-thirds', 'about three-quarters'], 1),
      mcq('Which is an argument FOR high-density living?', ['It reduces loneliness.', 'It makes public transport more viable.', 'It requires little energy.'], 1),
      mcq('What do critics say about density?', ['It always improves life.', 'It does not guarantee a good quality of life.', 'It is too expensive to build.'], 1),
      mcq('“Gentle density” refers to…', ['very tall towers', 'medium-height mixed neighbourhoods', 'houses with gardens on the edge of the city'], 1),
      tf('The writer believes the choices made soon will affect billions of people.', true),
    ],
  },
  {
    id: 'rb2-languages', level: 'B2', emoji: '🗣️', title: 'Do bilinguals think differently?',
    text: ['For much of the twentieth century, parents were sometimes advised not to raise children with two languages, in case it confused them or delayed their development. Today, that view has been largely abandoned.', 'Studies suggest that bilingual children may initially have a slightly smaller vocabulary in each language, but their total vocabulary across both languages is usually comparable to that of monolingual peers. More interestingly, constantly managing two languages appears to give the brain regular practice in switching attention and ignoring irrelevant information.', 'Some researchers have claimed that this practice leads to a “bilingual advantage” in tasks requiring self-control. However, recent large-scale studies have produced mixed results, and the size of any advantage — if it exists — remains hotly debated.', 'What is less controversial is the practical and cultural value of speaking more than one language. Bilingual people can access a wider range of information, communicate with more communities and, according to some studies, may experience the symptoms of dementia several years later than average.', 'For families in multilingual countries such as Uzbekistan, where many children grow up with Uzbek, Russian and increasingly English, the message from research is reassuring: two or more languages are a resource, not a burden.'],
    questions: [
      mcq('What was the advice to parents in the past?', ['Teach children several languages early.', 'Avoid raising children bilingually.', 'Start a second language at university.'], 1),
      mcq('How does bilingual children’s total vocabulary compare?', ['It is much smaller.', 'It is usually similar.', 'It is twice as big.'], 1),
      mcq('What does the writer say about the “bilingual advantage”?', ['It has been proven beyond doubt.', 'Its existence and size are debated.', 'It has been completely disproved.'], 1),
      tf('Some studies link bilingualism with a later appearance of dementia symptoms.', true),
      mcq('What is the writer’s overall conclusion?', ['Two languages are a burden.', 'Multiple languages are a resource.', 'Parents should choose one language.'], 1),
    ],
  },
]
