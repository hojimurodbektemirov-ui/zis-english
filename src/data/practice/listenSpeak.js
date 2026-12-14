// Listen & Speak: qisqa maqolalar (1–4-daraja) va kundalik suhbatlar.
// Har gapni tinglab, takrorlab aytish (shadowing) — nutq tanib olish orqali tekshiriladi.
// Matnlar ZIS English uchun yozilgan.

export const ARTICLES = [
  // Level 1
  { id: 'ar1-pet', level: 'Level 1', emoji: '🐶', title: 'My first pet', text: 'When I was seven, my parents gave me a puppy. His name was Max. He was small and brown, with big ears. Every morning I gave him food and water. After school we played in the garden. Max is old now, but he is still my best friend.' },
  { id: 'ar1-market', level: 'Level 1', emoji: '🍉', title: 'Going to the bazaar', text: 'On Sundays I go to the bazaar with my mother. It is big and very busy. We buy bread, fruit and vegetables. In summer the melons are sweet and cheap. My mother always talks to the sellers. I carry the bags home.' },
  { id: 'ar1-weather', level: 'Level 1', emoji: '❄️', title: 'My favourite season', text: 'My favourite season is winter. I love the snow. When it snows, my friends and I make a snowman. We also throw snowballs. After that we drink hot tea at home. Winter days are short, but they are fun.' },
  // Level 2
  { id: 'ar2-trip', level: 'Level 2', emoji: '🏞️', title: 'A school trip', text: 'Last spring our class went on a trip to Chorvoq lake. We left school at eight in the morning and arrived two hours later. The water was very cold, so nobody swam. Instead, we walked along the shore and had a picnic. Our teacher told us interesting facts about the mountains. It was the best day of the year.' },
  { id: 'ar2-cooking', level: 'Level 2', emoji: '🍳', title: 'Learning to cook', text: 'Last year I decided to learn how to cook. At first I could only make tea and fried eggs. Then my grandmother taught me to make soup. I made a lot of mistakes, and once I added too much salt. Now I can cook three or four dishes. My family says my soup is delicious.' },
  { id: 'ar2-library', level: 'Level 2', emoji: '📚', title: 'The library', text: 'There is a small library near my house. I go there every Saturday. It is quiet, and the librarian is very helpful. I usually borrow two or three books for a week. My favourite books are adventure stories. Reading helps me learn new English words.' },
  // Level 3
  { id: 'ar3-habit', level: 'Level 3', emoji: '📝', title: 'Building a new habit', text: 'Many people try to change their habits at the start of the year, but most give up within a few weeks. One reason is that they set goals that are too big. Instead of promising to study for two hours every day, it is often better to start with ten minutes. Once a small action becomes automatic, it is much easier to build on it. Keeping a simple record of your progress can also help you stay motivated.' },
  { id: 'ar3-online', level: 'Level 3', emoji: '💻', title: 'Learning online', text: 'Online courses have made it possible to learn almost anything from home. You can study at your own speed and repeat lessons as many times as you need. However, studying alone requires a lot of discipline. Without a teacher or classmates, it is easy to lose motivation. That is why many successful learners join online groups where they can discuss their progress.' },
  { id: 'ar3-silk', level: 'Level 3', emoji: '🐫', title: 'The Silk Road', text: 'For more than a thousand years, the Silk Road connected China with the Mediterranean. Despite its name, merchants traded much more than silk. Spices, paper, glass and horses all travelled along its routes. Cities such as Samarkand and Bukhara became rich because they were important stopping points. Ideas, languages and religions also spread from one region to another.' },
  // Level 4
  { id: 'ar4-boredom', level: 'Level 4', emoji: '🤔', title: 'In praise of boredom', text: 'We rarely allow ourselves to be bored any more. Whenever there is a quiet moment, most of us reach for a phone almost without thinking. Yet psychologists argue that boredom has a useful function. When the mind is not focused on a task, it tends to wander, making unexpected connections between ideas. Several studies have found that people who completed a dull activity beforehand performed better on creative problem-solving tests. Perhaps the next time we feel bored, we should simply let it happen.' },
  { id: 'ar4-water', level: 'Level 4', emoji: '💧', title: 'The value of water', text: 'In much of Central Asia, water has always been more precious than gold. Ancient irrigation systems allowed farmers to grow crops in the middle of the desert, but they required careful cooperation between communities. Today, climate change and growing populations are putting these resources under increasing pressure. Experts argue that modern technologies, such as drip irrigation, could cut water use dramatically. The challenge is not only technical, however, but also political, since rivers cross national borders.' },
  { id: 'ar4-memory', level: 'Level 4', emoji: '🧠', title: 'How memory works', text: 'It is tempting to think of memory as a kind of video recording, but the reality is very different. Each time we recall an event, we actually reconstruct it, and small details can change in the process. This explains why two people who witnessed the same event may remember it in completely different ways. Interestingly, the act of remembering also strengthens a memory. That is why testing yourself is one of the most effective ways to study.' },
]

// Kundalik suhbatlar — o'quvchi bitta rolni o'ynaydi
export const CONVERSATIONS = [
  {
    id: 'cv-new', emoji: '🙋', title: 'Meeting a new classmate', names: { F: 'Aisha', M: 'Oybek' },
    lines: [['F', 'Hi! Are you new here?'], ['M', 'Yes, I am. I just moved from Andijan.'], ['F', 'Welcome! I’m Aisha. What’s your name?'], ['M', 'I’m Oybek. Nice to meet you.'], ['F', 'Nice to meet you too. Do you want to sit with us at lunch?'], ['M', 'That would be great, thanks.']],
  },
  {
    id: 'cv-food', emoji: '🍕', title: 'Ordering food', names: { F: 'Waitress', M: 'Customer' },
    lines: [['F', 'Are you ready to order?'], ['M', 'Yes. I’d like a large pizza with mushrooms, please.'], ['F', 'Would you like anything to drink?'], ['M', 'Just a bottle of water, please.'], ['F', 'Anything else?'], ['M', 'No, that’s all. Could we have the bill at the end, please?']],
  },
  {
    id: 'cv-help', emoji: '🗺️', title: 'Asking for help in the street', names: { F: 'Woman', M: 'Tourist' },
    lines: [['M', 'Excuse me, could you help me? I’m looking for the metro station.'], ['F', 'Sure. Go straight ahead and take the second right.'], ['M', 'The second right. Is it far from here?'], ['F', 'No, it’s only about five minutes on foot.'], ['M', 'Thank you so much.'], ['F', 'You’re welcome. Have a nice day!']],
  },
  {
    id: 'cv-plans', emoji: '🎬', title: 'Making plans with a friend', names: { F: 'Zarina', M: 'Akmal' },
    lines: [['M', 'Are you free on Saturday afternoon?'], ['F', 'I think so. Why?'], ['M', 'There’s a new film at the cinema. Do you want to come?'], ['F', 'Sounds good! What time does it start?'], ['M', 'At four. Shall we meet outside at half past three?'], ['F', 'Perfect. See you then!']],
  },
  {
    id: 'cv-doctor', emoji: '🤒', title: 'Calling in sick', names: { F: 'Teacher', M: 'Student' },
    lines: [['F', 'Hello, this is Ms Ahmedova.'], ['M', 'Good morning. It’s Sardor from class nine. I’m afraid I can’t come to school today.'], ['F', 'Oh dear. What’s wrong?'], ['M', 'I have a high temperature and a bad cough.'], ['F', 'I’m sorry to hear that. Rest and get well soon.'], ['M', 'Thank you. Could you tell me the homework, please?']],
  },
  {
    id: 'cv-hotel', emoji: '🏨', title: 'Checking in at a hotel', names: { F: 'Receptionist', M: 'Guest' },
    lines: [['F', 'Good evening. How can I help you?'], ['M', 'Hi, I have a reservation under the name Karimov.'], ['F', 'Yes, a double room for three nights. Could I see your passport, please?'], ['M', 'Here you are. What time is breakfast?'], ['F', 'From seven until ten in the restaurant on the ground floor.'], ['M', 'Great. And is there Wi-Fi in the room?'], ['F', 'Yes, the password is on your key card.']],
  },
]
