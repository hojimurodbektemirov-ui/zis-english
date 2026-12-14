// Diktant: 8 mavzu × 4 daraja. Har darajada 4 ta gap — tinglab, yozib, so'zma-so'z tekshiriladi.
// Matnlar ZIS English uchun yozilgan.
export const DICTATION_TOPICS = [
  {
    id: 'nature', emoji: '🌿', title: 'Nature and the Environment',
    levels: [
      ['The sky is blue today.', 'I like big green trees.', 'Birds sing in the morning.', 'We must not drop rubbish.'],
      ['It rained all night, so the river is very high.', 'My class planted ten trees near the school.', 'Please turn off the light when you leave the room.', 'Some animals sleep for the whole winter.'],
      ['Plastic bottles can take hundreds of years to break down.', 'Our town has started collecting paper and glass separately.', 'The air in the city is cleaner on days without traffic.', 'Many people now carry their own bags when they go shopping.'],
      ['Scientists warn that rising temperatures are already affecting harvests in Central Asia.', 'Restoring wetlands is one of the cheapest ways to protect wildlife and prevent floods.', 'Although solar panels are expensive to install, they usually pay for themselves within a few years.', 'The Aral Sea disaster shows how quickly human decisions can transform an entire region.'],
    ],
  },
  {
    id: 'science', emoji: '🔬', title: 'Science and Technology',
    levels: [
      ['I have a new computer.', 'My phone is in my bag.', 'The robot can walk and talk.', 'Turn on the TV, please.'],
      ['My brother is good at fixing old radios.', 'We watched a video about the planets in our science lesson.', 'You need a password to use this laptop.', 'The first plane flew more than a hundred years ago.'],
      ['Some apps can translate a conversation almost instantly.', 'Engineers are testing cars that can drive without a driver.', 'It is important to check where information on the internet comes from.', 'The experiment failed the first time, so we changed one variable.'],
      ['Artificial intelligence is changing the way doctors analyse medical images.', 'Researchers have developed batteries that charge in a fraction of the usual time.', 'Despite the benefits of technology, many experts recommend regular breaks from screens.', 'The telescope allowed astronomers to observe galaxies that formed billions of years ago.'],
    ],
  },
  {
    id: 'art', emoji: '🎭', title: 'Art and Culture',
    levels: [
      ['She likes to draw cats.', 'This song is very nice.', 'We go to the theatre today.', 'My dad plays the guitar.'],
      ['The museum has paintings from many different countries.', 'Our school concert starts at six in the evening.', 'Navruz is a very important holiday in Uzbekistan.', 'I am reading a book about a famous poet.'],
      ['The old city of Khiva looks like a museum in the open air.', 'Traditional suzani embroidery is often given as a wedding gift.', 'The film was so popular that the cinema added extra shows.', 'Learning a musical instrument takes years of patient practice.'],
      ['The exhibition explores how Silk Road trade influenced art across several continents.', 'Critics praised the director for adapting a classic novel without losing its humour.', 'Preserving historic buildings requires both public funding and skilled craftspeople.', 'Many contemporary artists combine traditional patterns with digital techniques.'],
    ],
  },
  {
    id: 'leisure', emoji: '🎮', title: 'Leisure and Entertainment',
    levels: [
      ['I play football on Sunday.', 'Do you like video games?', 'We watch films at home.', 'My sister reads a lot.'],
      ['At the weekend I usually meet my friends in the park.', 'We are going to the cinema on Friday evening.', 'My favourite board game is chess.', 'He spends too much time watching videos online.'],
      ['I have been collecting stamps since I was eight years old.', 'The tickets for the concert sold out in less than an hour.', 'If the weather is good, we will have a picnic by the lake.', 'Many teenagers enjoy creating their own short videos.'],
      ['Escape rooms have become popular because they combine puzzles with teamwork.', 'Although streaming is convenient, some people still prefer the atmosphere of a cinema.', 'Taking up a hobby that has nothing to do with work can significantly reduce stress.', 'The festival attracted visitors who had travelled from neighbouring countries.'],
    ],
  },
  {
    id: 'school', emoji: '🏫', title: 'School and Family',
    levels: [
      ['My teacher is very kind.', 'I have one brother.', 'We have English on Monday.', 'Open your books, please.'],
      ['My grandparents live with us in a big house.', 'I always do my homework before dinner.', 'Our English teacher gives us a test every Friday.', 'My mother works in a hospital near our home.'],
      ['If you don’t understand the task, ask the teacher to explain it again.', 'My parents helped me choose which subjects to study next year.', 'We are preparing a presentation about the history of our town.', 'My cousin has just finished university and found a job.'],
      ['Studies suggest that regular family meals can improve children’s communication skills.', 'The school has introduced a mentoring scheme in which older students support younger ones.', 'Balancing homework, sport and family responsibilities can be challenging for teenagers.', 'Teachers noticed that students remembered more when lessons included discussion.'],
    ],
  },
  {
    id: 'work', emoji: '👷', title: 'People and Work',
    levels: [
      ['He is a doctor.', 'My aunt is a teacher.', 'The baker makes bread.', 'She works in a bank.'],
      ['My uncle drives a taxi in the city centre.', 'Nurses often work at night and at weekends.', 'I want to be an engineer when I grow up.', 'The shop opens at nine and closes at eight.'],
      ['She has worked for the same company for fifteen years.', 'Before the interview, he practised answering common questions.', 'Many people now work from home for part of the week.', 'The farmer gets up early to look after his animals.'],
      ['Employers increasingly value communication skills as much as technical knowledge.', 'After years in finance, she retrained as a teacher because she wanted more meaningful work.', 'Flexible working hours can improve productivity, provided that teams communicate clearly.', 'The report predicts that many routine jobs will be partly automated within a decade.'],
    ],
  },
  {
    id: 'sport', emoji: '⚽', title: 'Sports and Health',
    levels: [
      ['I can swim well.', 'Apples are good for you.', 'He runs in the park.', 'Drink water every day.'],
      ['I go to the gym three times a week.', 'Eating vegetables helps you stay healthy.', 'Our team won the match two to one.', 'You should sleep for eight hours every night.'],
      ['She hurt her knee while she was playing basketball.', 'Walking to school is an easy way to get more exercise.', 'The doctor told him to eat less sugar and more fruit.', 'Uzbek athletes have won many medals in boxing and wrestling.'],
      ['Regular physical activity reduces the risk of several serious illnesses.', 'Professional athletes rely on detailed data to monitor their training.', 'Mental health is now recognised as being just as important as physical fitness.', 'Even a short walk after meals can help the body control blood sugar.'],
    ],
  },
  {
    id: 'travel', emoji: '✈️', title: 'Travel and Transport',
    levels: [
      ['I go to school by bus.', 'The train is very fast.', 'Where is the airport?', 'We go to the sea in July.'],
      ['The fast train from Tashkent to Samarkand takes about two hours.', 'Don’t forget your passport and your ticket.', 'We stayed in a small hotel near the beach.', 'The metro in Tashkent has beautiful stations.'],
      ['Our flight was delayed because of heavy snow.', 'It is cheaper to book train tickets a few weeks in advance.', 'If you get lost, ask someone for directions.', 'Cycling to work has become more popular in many cities.'],
      ['High-speed rail has made it possible to visit several historic cities in a single day.', 'Travellers are encouraged to respect local customs, especially when visiting religious sites.', 'Some airlines now offer passengers the option to offset the carbon emissions of their flight.', 'Improving public transport is often more effective than building wider roads.'],
    ],
  },
]
export const DICTATION_LEVELS = ['Level 1', 'Level 2', 'Level 3', 'Level 4']
