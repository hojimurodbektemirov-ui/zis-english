// Mini-mock savollar banki (Imtihon laboratoriyasi → Mock test). Har safar tasodifiy matn va tinglash savollari olinadi.
// Format IELTS / Cambridge B1–B2 Reading va Listening Part 1 andozasida; matnlar platforma uchun yozilgan.
const mc = (prompt, options, answer) => ({ prompt, options, answer })

export const MOCK_PASSAGES = [
  {
    title: 'Students in Samarkand',
    text: 'Every spring, the city of Samarkand welcomes thousands of visitors to its historic squares. Many come to see the famous blue domes of the Registan, but in recent years a new kind of tourist has appeared: students.\nUniversities now organise short summer courses where young people from different countries study the history of the Silk Road and practise languages with local families. Organisers say the courses are popular because they combine learning with real experience.\nHowever, some residents worry that the old streets are becoming too crowded, and the city is now planning new rules to protect its oldest buildings.',
    qs: [
      mc('What is the new type of tourist mentioned?', ['Business travellers', 'Students', 'Families with children', 'Historians'], 1),
      mc('What do the summer courses teach?', ['Cooking and art', 'Silk Road history and languages', 'Architecture only', 'Sports'], 1),
      mc('Why are the courses popular, according to organisers?', ['They are free', 'They are short', 'They combine learning with real experience', 'They are online'], 2),
      mc('What are some residents worried about?', ['Noise at night', 'Crowded old streets', 'High prices', 'Bad weather'], 1),
      mc('What is the city planning to do?', ['Close the Registan', 'Build new hotels', 'Introduce rules to protect old buildings', 'Stop the courses'], 2),
    ],
  },
  {
    title: 'The four-day school week',
    text: 'A growing number of schools around the world are experimenting with a four-day week. Supporters argue that a longer weekend gives pupils time to rest, follow hobbies and spend time with their families, and that teachers return on Monday with more energy.\nThe evidence, however, is mixed. In some rural areas, where pupils travel long distances, attendance improved after the change. In other places, parents complained that they had to pay for extra childcare on the fifth day.\nResearchers point out that the results depend less on the number of days than on how the remaining time is used. Schools that made each day slightly longer and protected time for core subjects saw no fall in test scores.',
    qs: [
      mc('According to supporters, what is one benefit for teachers?', ['Higher salaries', 'More energy at the start of the week', 'Smaller classes', 'Less marking'], 1),
      mc('Where did attendance improve?', ['In large cities', 'In private schools', 'In rural areas with long journeys', 'In every school'], 2),
      mc('What problem did some parents mention?', ['Extra childcare costs', 'Lower test scores', 'Longer homework', 'Fewer holidays'], 0),
      mc('What do researchers say matters most?', ['The number of school days', 'How the remaining time is used', 'The age of the pupils', 'The size of the school'], 1),
      mc('What happened in schools that lengthened each day?', ['Scores fell sharply', 'Scores did not fall', 'Teachers left', 'Pupils stopped attending'], 1),
    ],
  },
  {
    title: 'Why we forget',
    text: 'Most people assume that forgetting is simply a failure of memory, but psychologists increasingly see it as a useful process. The brain receives far more information than it could ever store, so it must decide what to keep.\nOne famous experiment from the nineteenth century showed that we lose most new information within a day unless we review it. The same research found that each review slows the speed of forgetting, which is why spaced repetition — studying the same material at growing intervals — is so effective.\nSleep also plays an important role. During deep sleep, the brain appears to replay the day’s experiences and strengthen the most important connections, while weaker ones fade away.',
    qs: [
      mc('How do many psychologists now view forgetting?', ['As a disease', 'As a useful process', 'As a sign of age', 'As impossible to study'], 1),
      mc('Why must the brain choose what to keep?', ['It is too slow', 'It receives too much information', 'It prefers pictures', 'It only works at night'], 1),
      mc('What did the nineteenth-century experiment show?', ['Memory never fades', 'Most new information is lost within a day without review', 'Children remember more than adults', 'Sleep has no effect'], 1),
      mc('What is spaced repetition?', ['Studying everything at once', 'Reviewing material at growing intervals', 'Learning only at night', 'Repeating a word aloud ten times'], 1),
      mc('What happens to weak connections during deep sleep?', ['They become stronger', 'They fade away', 'They are copied', 'They wake the brain'], 1),
    ],
  },
  {
    title: 'Urban gardens',
    text: 'In cities from Tashkent to Toronto, empty rooftops and unused car parks are being turned into vegetable gardens. These urban farms rarely produce enough food to feed a neighbourhood, but their supporters say that is not the main point.\nCommunity gardens bring together people who might never otherwise meet, and they give children a chance to see where food comes from. Some schools now use them as outdoor classrooms for biology and maths lessons.\nCritics note that city soil can contain pollution, so many projects grow plants in raised beds filled with clean soil. Water is another challenge, which is why several gardens collect rainwater from nearby roofs.',
    qs: [
      mc('What spaces are being turned into gardens?', ['Parks and forests', 'Rooftops and unused car parks', 'School sports fields', 'Shopping centres'], 1),
      mc('According to supporters, what is the main point of urban gardens?', ['Feeding whole neighbourhoods', 'Making money', 'Bringing people together and teaching children', 'Replacing farms'], 2),
      mc('How do some schools use the gardens?', ['As car parks', 'As outdoor classrooms', 'For sports competitions', 'For exams only'], 1),
      mc('Why do many projects use raised beds?', ['They look nicer', 'City soil can be polluted', 'They need less light', 'They are cheaper'], 1),
      mc('How do several gardens deal with the water problem?', ['They buy bottled water', 'They collect rainwater from roofs', 'They only grow cactuses', 'They close in summer'], 1),
    ],
  },
]

// Listening Part 1 andozasi: qisqa e'lon yoki suhbat parchasi → aniq ma'lumot (vaqt, raqam, joy, narx)
export const MOCK_LISTEN = [
  { say: 'The library opens at nine thirty on weekdays.', ...mc('When does the library open?', ['9:00', '9:30', '10:30', '9:13'], 1) },
  { say: 'Please bring your passport and two photos to the meeting.', ...mc('What should you bring?', ['Passport and two photos', 'Passport only', 'Two photos and a pen', 'A ticket'], 0) },
  { say: 'The train to Bukhara leaves from platform four.', ...mc('Which platform?', ['2', '14', '4', '40'], 2) },
  { say: 'I would prefer tea without sugar, thank you.', ...mc('What does the speaker want?', ['Coffee with sugar', 'Tea with sugar', 'Tea without sugar', 'Water'], 2) },
  { say: 'The course costs one hundred and fifty dollars, including all the books.', ...mc('How much is the course?', ['$115', '$150', '$500', '$105'], 1) },
  { say: 'My surname is Karimova. That is K, A, R, I, M, O, V, A.', ...mc('How is the surname spelled?', ['Karimova', 'Kerimova', 'Karimowa', 'Qarimova'], 0) },
  { say: 'The museum is closed on Mondays, but open late on Thursdays until eight.', ...mc('When is the museum open late?', ['Monday', 'Tuesday', 'Thursday', 'Saturday'], 2) },
  { say: 'You can park behind the sports centre, next to the swimming pool.', ...mc('Where can you park?', ['In front of the school', 'Behind the sports centre', 'Next to the library', 'On the main road'], 1) },
  { say: 'The flight has been delayed by forty minutes because of the weather.', ...mc('How long is the delay?', ['14 minutes', '40 minutes', '4 hours', '45 minutes'], 1) },
  { say: 'Our phone number is oh seven one, two three eight, four four nine.', ...mc('What is the phone number?', ['071 238 449', '071 283 449', '017 238 494', '071 238 994'], 0) },
  { say: 'The workshop starts on the fifteenth of March, not the fifth.', ...mc('When does the workshop start?', ['5 March', '15 March', '50 March', '5 May'], 1) },
  { say: 'I’m afraid the large rooms are all booked, but we still have two small ones.', ...mc('What is still available?', ['One large room', 'Two small rooms', 'No rooms', 'Two large rooms'], 1) },
]
