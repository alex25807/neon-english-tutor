import type { DialogueScript, MonologuePrompt, ReadingPassage, WriteTask } from "./types";

export const DIALOGUES: DialogueScript[] = [
  {
    id: "talk-hello",
    title: "Давай поздороваемся",
    npc: "Вольт",
    turns: [
      { speaker: "npc", en: "Hello! How are you?", ru: "Привет! Как дела?" },
      {
        speaker: "me",
        en: "I am fine, thank you.",
        ru: "Я в порядке, спасибо.",
        choices: [
          { en: "I am fine, thank you.", ru: "Я в порядке, спасибо.", ok: true },
          { en: "I am a pizza.", ru: "Я пицца.", ok: false },
        ],
      },
      { speaker: "npc", en: "Nice to meet you. Can I sit here?", ru: "Приятно познакомиться. Можно сесть здесь?" },
      {
        speaker: "me",
        en: "Yes, please. Let's play.",
        ru: "Да, пожалуйста. Давай поиграем.",
        choices: [
          { en: "Yes, please. Let's play.", ru: "Да, пожалуйста. Давай поиграем.", ok: true },
          { en: "No, I am a lion.", ru: "Нет, я лев.", ok: false },
        ],
      },
      { speaker: "npc", en: "Great! See you tomorrow.", ru: "Класс! До завтра." },
    ],
  },
  {
    id: "phone-volt",
    title: "Звонок Вольту",
    npc: "Вольт",
    turns: [
      { speaker: "npc", en: "Hello?", ru: "Алло?" },
      {
        speaker: "me",
        en: "Hello, it's Max.",
        ru: "Привет, это Макс.",
        choices: [
          { en: "Hello, it's Max.", ru: "Привет, это Макс.", ok: true },
          { en: "Good night, I am a cake.", ru: "Спокойной ночи, я торт.", ok: false },
        ],
      },
      { speaker: "npc", en: "Hi Max! Can I speak to Volt?", ru: "Привет, Макс! Можно Вольта?" },
      {
        speaker: "me",
        en: "Yes. One moment, please.",
        ru: "Да. Одну минуту, пожалуйста.",
        choices: [
          { en: "Yes. One moment, please.", ru: "Да. Одну минуту, пожалуйста.", ok: true },
          { en: "I would like a bill.", ru: "Я хотел бы счёт.", ok: false },
        ],
      },
      {
        speaker: "me",
        en: "See you tomorrow!",
        ru: "До завтра!",
        choices: [
          { en: "See you tomorrow!", ru: "До завтра!", ok: true },
          { en: "I was a sofa.", ru: "Я был диваном.", ok: false },
        ],
      },
    ],
  },
  {
    id: "efir-classmate",
    title: "Чат с одноклассником",
    npc: "Лео",
    turns: [
      { speaker: "npc", en: "Hi! Are you going to the lesson?", ru: "Привет! Ты идёшь на урок?" },
      {
        speaker: "me",
        en: "Yes, I am. See you at school.",
        ru: "Да. Увидимся в школе.",
        choices: [
          { en: "Yes, I am. See you at school.", ru: "Да. Увидимся в школе.", ok: true },
          { en: "I have already a pizza yesterday.", ru: "Каша из времён.", ok: false },
        ],
      },
      { speaker: "npc", en: "Can you help me with English?", ru: "Поможешь с английским?" },
      {
        speaker: "me",
        en: "Sure. Let's meet at three o'clock.",
        ru: "Конечно. Давай в три.",
        choices: [
          { en: "Sure. Let's meet at three o'clock.", ru: "Конечно. Давай в три.", ok: true },
          { en: "The giraffe is a bill.", ru: "Жираф — это счёт.", ok: false },
        ],
      },
      { speaker: "npc", en: "Thanks! See you.", ru: "Спасибо! Пока." },
    ],
  },
  {
    id: "efir-if-rain",
    title: "Если дождь",
    npc: "Продюсер",
    turns: [
      { speaker: "npc", en: "What will we do if it rains?", ru: "Что будем делать, если дождь?" },
      {
        speaker: "me",
        en: "If it rains, we will stay at home.",
        ru: "Если дождь — останемся дома.",
        choices: [
          { en: "If it rains, we will stay at home.", ru: "Если дождь — останемся дома.", ok: true },
          { en: "If it will rain, we stay.", ru: "Неверный порядок if / will.", ok: false },
        ],
      },
      { speaker: "npc", en: "And if it is sunny?", ru: "А если солнечно?" },
      {
        speaker: "me",
        en: "If it is sunny, we will play.",
        ru: "Если солнечно — поиграем.",
        choices: [
          { en: "If it is sunny, we will play.", ru: "Если солнечно — поиграем.", ok: true },
          { en: "If it will sunny, we played.", ru: "Смешались времена.", ok: false },
        ],
      },
      { speaker: "npc", en: "Good plan. Let's go.", ru: "Хороший план. Пошли." },
    ],
  },
  {
    id: "efir-support",
    title: "Поддержка эфира",
    npc: "Поддержка",
    turns: [
      { speaker: "npc", en: "Hello, this is support. How can I help?", ru: "Алло, поддержка. Чем помочь?" },
      {
        speaker: "me",
        en: "Hello, it's Max. The lesson will not open.",
        ru: "Это Макс. Урок не открывается.",
        choices: [
          { en: "Hello, it's Max. The lesson will not open.", ru: "Это Макс. Урок не открывается.", ok: true },
          { en: "Give me a lion please.", ru: "Дайте льва, пожалуйста.", ok: false },
        ],
      },
      { speaker: "npc", en: "I am sorry. Can you try again?", ru: "Извините. Попробуете ещё раз?" },
      {
        speaker: "me",
        en: "Yes. Thank you for your help.",
        ru: "Да. Спасибо за помощь.",
        choices: [
          { en: "Yes. Thank you for your help.", ru: "Да. Спасибо за помощь.", ok: true },
          { en: "I was eating a clock.", ru: "Я ел часы.", ok: false },
        ],
      },
      { speaker: "npc", en: "You are welcome. Have a good day.", ru: "Пожалуйста. Хорошего дня." },
    ],
  },
];

export const MONOLOGUES: MonologuePrompt[] = [
  {
    id: "mono-friend",
    title: "Мой друг",
    ru: "Собери 4 фразы про друга. Можно сказать их в микрофон.",
    keys: ["friend", "tall", "kind", "play"],
    tiles: [
      "This is my friend.",
      "He is tall and kind.",
      "He likes to play.",
      "We will play tomorrow.",
    ],
  },
  {
    id: "mono-room",
    title: "Моя комната",
    ru: "Собери 4 фразы про комнату.",
    keys: ["room", "sofa", "lamp", "table"],
    tiles: [
      "This is my room.",
      "There is a sofa.",
      "The lamp is on the table.",
      "I like my room.",
    ],
  },
  {
    id: "g9-card",
    title: "Карточка: мой день",
    ru: "Говори по карточке: 4 фразы.",
    keys: ["school", "english", "yesterday", "tomorrow"],
    tiles: [
      "I go to school every day.",
      "I like English.",
      "Yesterday I was at home.",
      "Tomorrow I will play.",
    ],
  },
];

export const READINGS: ReadingPassage[] = [
  {
    id: "read-zoo",
    title: "Табличка зоопарка",
    scene: "zoo",
    text: "Welcome to Neon Zoo. The giraffe is taller than the cat. The fox is faster than the hippo. There is a quiet pond for ducks. You can see a big elephant near the gate. Please do not feed the animals. The shop is next to the gate. It is open from nine o'clock. Come in and have a good day.",
    sentences: [
      { en: "Welcome to Neon Zoo.", ru: "Добро пожаловать в Неон-зоопарк." },
      { en: "The giraffe is taller than the cat.", ru: "Жираф выше кота." },
      { en: "The fox is faster than the hippo.", ru: "Лиса быстрее бегемота." },
      { en: "There is a quiet pond for ducks.", ru: "Там тихий пруд для уток." },
      { en: "You can see a big elephant near the gate.", ru: "У ворот большой слон." },
      { en: "Please do not feed the animals.", ru: "Пожалуйста, не кормите животных." },
      { en: "The shop is next to the gate.", ru: "Магазин рядом с воротами." },
      { en: "It is open from nine o'clock.", ru: "Он открыт с девяти часов." },
    ],
    questions: [
      { q: "Is the giraffe taller than the cat?", options: ["Yes", "No", "We don't know"], answer: "Yes" },
      { q: "Where is the shop?", options: ["Next to the gate", "In the pond", "On the elephant"], answer: "Next to the gate" },
      { q: "Can you feed the animals?", options: ["No", "Yes", "Only at night"], answer: "No" },
    ],
  },
  {
    id: "read-letter",
    title: "Письмо другу",
    scene: "park",
    text: "Hi Max! Yesterday I was at the park with my sister. We played and ate a cake. The park is quieter than the city. Today I am at home. There is a sofa in my room. Tomorrow I will go to the zoo. I am going to see a giraffe. Write back soon. Volt",
    sentences: [
      { en: "Yesterday I was at the park with my sister.", ru: "Вчера я был в парке с сестрой." },
      { en: "We played and ate a cake.", ru: "Мы играли и ели торт." },
      { en: "The park is quieter than the city.", ru: "Парк тише города." },
      { en: "Today I am at home.", ru: "Сегодня я дома." },
      { en: "There is a sofa in my room.", ru: "В комнате есть диван." },
      { en: "Tomorrow I will go to the zoo.", ru: "Завтра я пойду в зоопарк." },
      { en: "I am going to see a giraffe.", ru: "Я собираюсь увидеть жирафа." },
    ],
    questions: [
      { q: "Where was Volt yesterday?", options: ["At the park", "At the zoo", "At school"], answer: "At the park" },
      { q: "What will he do tomorrow?", options: ["Go to the zoo", "Eat a cake", "Sit on a sofa"], answer: "Go to the zoo" },
      { q: "Is the park quieter than the city?", options: ["Yes", "No", "It is noisier"], answer: "Yes" },
    ],
  },
  {
    id: "read-weather",
    title: "Прогноз Вольта",
    scene: "weather",
    text: "It is windy today. I like winter, but spring is better than winter. Tomorrow it will be sunny. We will play in the garden. There are two lamps in the kitchen. Mum has to help. See you at three o'clock near the school. Don't be late!",
    sentences: [
      { en: "It is windy today.", ru: "Сегодня ветрено." },
      { en: "Spring is better than winter.", ru: "Весна лучше зимы." },
      { en: "Tomorrow it will be sunny.", ru: "Завтра будет солнечно." },
      { en: "We will play in the garden.", ru: "Мы поиграем в саду." },
      { en: "See you at three o'clock near the school.", ru: "Увидимся в три у школы." },
    ],
    questions: [
      { q: "What is the weather like today?", options: ["Windy", "Sunny", "Rainy"], answer: "Windy" },
      { q: "When will they play?", options: ["Tomorrow", "Yesterday", "At night only"], answer: "Tomorrow" },
      { q: "What time will they meet?", options: ["Three o'clock", "Nine o'clock", "Five o'clock"], answer: "Three o'clock" },
    ],
  },
  {
    id: "efir-zoo-show",
    title: "Выпуск: кто быстрее",
    scene: "zoo",
    text: "Good evening. This is Neon Show. Today we are at the zoo. A fox is faster than a hippo. A giraffe is taller than a cat. The elephant is the biggest animal here. Children must not feed the animals. If it rains, we will stay in the shop. Thank you for watching.",
    questions: [
      { q: "Who is faster, a fox or a hippo?", options: ["A fox", "A hippo", "A cat"], answer: "A fox" },
      { q: "What is the biggest animal here?", options: ["The elephant", "The cat", "The fox"], answer: "The elephant" },
      { q: "Can children feed the animals?", options: ["No", "Yes", "Only foxes"], answer: "No" },
    ],
  },
  {
    id: "g5-park",
    title: "День в парке",
    scene: "park",
    text: "On Sunday I was at the park at five o'clock. I was reading under a tree. My sister was playing with a ball. There were many children. Mum said we must go home at six. We should take water next time. The park is better than the noisy city. I like Sundays.",
    questions: [
      { q: "What was he doing at five?", options: ["Reading", "Swimming", "Cooking"], answer: "Reading" },
      { q: "When must they go home?", options: ["At six", "At five", "At nine"], answer: "At six" },
      { q: "Is the park better than the city here?", options: ["Yes", "No", "The same"], answer: "Yes" },
    ],
  },
  {
    id: "g6-farm",
    title: "Тихая ферма",
    scene: "park",
    text: "The village is quieter than the city. Cows live on a farm. There is some milk in the fridge. There are many pens on the desk, but there is not much sugar. This farm is more beautiful than the noisy street. I think we should go there in spring.",
    questions: [
      { q: "Where do cows live?", options: ["On a farm", "In the fridge", "On the desk"], answer: "On a farm" },
      { q: "Is there much sugar?", options: ["No", "Yes", "Two bags"], answer: "No" },
      { q: "Is the farm more beautiful than the street?", options: ["Yes", "No", "We don't know"], answer: "Yes" },
    ],
  },
  {
    id: "g10-school-show",
    title: "Выпуск: школа",
    scene: "school",
    text: "This is School Hour. Some students think schools need more sport. Others like English and Maths. Yesterday we saw a lesson about time. We have already finished the test. If it rains, we will stay in the hall. On the one hand, sport is good. On the other hand, we must read too. Thank you for listening.",
    questions: [
      { q: "Have they finished the test?", options: ["Yes, already", "Not yet", "Tomorrow"], answer: "Yes, already" },
      { q: "What will they do if it rains?", options: ["Stay in the hall", "Go to the zoo", "Feed cows"], answer: "Stay in the hall" },
      { q: "What do some students want more of?", options: ["Sport", "Sugar", "Lions"], answer: "Sport" },
    ],
  },
  {
    id: "book-room",
    title: "Комната Вольта",
    scene: "room",
    text: "This is Volt's room. There is a sofa and a lamp. The lamp is on the table. Volt likes his quiet room. His friend Max sits on the sofa. They look at a book. The book is about a park. There is a cat on the sofa too. The cat is smaller than Volt. It is a good day at home. Come in and sit down.",
    sentences: [
      { en: "This is Volt's room.", ru: "Это комната Вольта." },
      { en: "There is a sofa and a lamp.", ru: "Там диван и лампа." },
      { en: "The lamp is on the table.", ru: "Лампа на столе." },
      { en: "Volt likes his quiet room.", ru: "Вольту нравится тихая комната." },
      { en: "His friend Max sits on the sofa.", ru: "Его друг Макс сидит на диване." },
      { en: "They look at a book.", ru: "Они смотрят книжку." },
      { en: "The book is about a park.", ru: "Книжка про парк." },
      { en: "There is a cat on the sofa too.", ru: "На диване ещё кот." },
      { en: "The cat is smaller than Volt.", ru: "Кот меньше Вольта." },
      { en: "It is a good day at home.", ru: "Дома хороший день." },
    ],
    questions: [
      { q: "Where is the lamp?", options: ["On the table", "In the park", "On the cat"], answer: "On the table" },
      { q: "Who sits on the sofa?", options: ["Max", "A giraffe", "A doctor"], answer: "Max" },
      { q: "Is the cat smaller than Volt?", options: ["Yes", "No", "We don't know"], answer: "Yes" },
    ],
  },
  {
    id: "project-fairyland",
    title: "Каникулы в сказочной стране",
    scene: "tent",
    text: "Next holidays Volt and Max will visit Fairy Land. They are going to take a small bag. It will be sunny in the morning. They will see a castle and a kind fairy. Max likes spring, but summer is fine too. They will walk in a quiet garden. Then they will play near the castle. Come with us next holidays!",
    sentences: [
      { en: "Next holidays Volt and Max will visit Fairy Land.", ru: "На следующих каникулах Вольт и Макс посетят сказочную страну." },
      { en: "They are going to take a small bag.", ru: "Они собираются взять маленькую сумку." },
      { en: "It will be sunny in the morning.", ru: "Утром будет солнечно." },
      { en: "They will see a castle and a kind fairy.", ru: "Они увидят замок и добрую фею." },
      { en: "They will walk in a quiet garden.", ru: "Они погуляют в тихом саду." },
      { en: "Come with us next holidays!", ru: "Поехали с нами на каникулы!" },
    ],
    questions: [
      { q: "Where will they go?", options: ["Fairy Land", "The fridge", "A hospital"], answer: "Fairy Land" },
      { q: "What are they going to take?", options: ["A small bag", "A hippo", "A bill"], answer: "A small bag" },
      { q: "What will the morning be like?", options: ["Sunny", "Snowy at night only", "We don't know"], answer: "Sunny" },
    ],
  },
  {
    id: "project-fairytale",
    title: "Сказка Вольта",
    scene: "park",
    text: "Once a kind fairy lived in a small castle. A hare was sad because he lost his bag. The fairy saw the hare near a pond. She helped him. They walked to the castle and had a cake. The hare was happy. The fairy was happy too. It was a good day in the quiet garden. The end.",
    sentences: [
      { en: "Once a kind fairy lived in a small castle.", ru: "Жила-была добрая фея в маленьком замке." },
      { en: "A hare was sad because he lost his bag.", ru: "Заяц грустил: он потерял сумку." },
      { en: "The fairy saw the hare near a pond.", ru: "Фея увидела зайца у пруда." },
      { en: "She helped him.", ru: "Она помогла ему." },
      { en: "They walked to the castle and had a cake.", ru: "Они дошли до замка и съели торт." },
      { en: "It was a good day in the quiet garden.", ru: "В тихом саду был хороший день." },
    ],
    questions: [
      { q: "Where did the fairy live?", options: ["In a small castle", "In a shop", "On a desk"], answer: "In a small castle" },
      { q: "Why was the hare sad?", options: ["He lost his bag", "He ate a clock", "He was a sofa"], answer: "He lost his bag" },
      { q: "What did they have?", options: ["A cake", "A bill", "A jumper"], answer: "A cake" },
    ],
  },
  {
    id: "project-mfm",
    title: "MFM for Stars",
    scene: "cafe",
    text: "Hello! This is MFM for Stars. Today we ask children about food. Max likes pizza. Volt would like a salad and juice. There is some milk, but there isn't any sugar. How much is the cake? It is ten. Thank you for listening. See you in the shop tomorrow!",
    sentences: [
      { en: "Hello! This is MFM for Stars.", ru: "Привет! Это MFM for Stars." },
      { en: "Today we ask children about food.", ru: "Сегодня мы спрашиваем детей про еду." },
      { en: "Max likes pizza.", ru: "Макс любит пиццу." },
      { en: "Volt would like a salad and juice.", ru: "Вольт хотел бы салат и сок." },
      { en: "There is some milk, but there isn't any sugar.", ru: "Есть молоко, но нет сахара." },
      { en: "See you in the shop tomorrow!", ru: "Увидимся в магазине завтра!" },
    ],
    questions: [
      { q: "What does Max like?", options: ["Pizza", "A coat", "A ruler"], answer: "Pizza" },
      { q: "Is there any sugar?", options: ["No", "Yes", "Two bags"], answer: "No" },
      { q: "Where will they meet tomorrow?", options: ["In the shop", "At the zoo gate only", "Under a clock in space"], answer: "In the shop" },
    ],
  },
  {
    id: "book-park",
    title: "Вольт в парке",
    scene: "park",
    text: "Volt goes to the park with Max. There is a tree and a pond. Ducks swim in the pond. The park is quieter than the street. Max has a ball. They play near the tree. Then they sit and read a book. The book is about a giraffe. Tomorrow they will go to the zoo. See you in the park!",
    sentences: [
      { en: "Volt goes to the park with Max.", ru: "Вольт идёт в парк с Максом." },
      { en: "There is a tree and a pond.", ru: "Там дерево и пруд." },
      { en: "Ducks swim in the pond.", ru: "Утки плавают в пруду." },
      { en: "The park is quieter than the street.", ru: "Парк тише улицы." },
      { en: "Max has a ball.", ru: "У Макса мяч." },
      { en: "They play near the tree.", ru: "Они играют у дерева." },
      { en: "Then they sit and read a book.", ru: "Потом они садятся и читают книжку." },
      { en: "The book is about a giraffe.", ru: "Книжка про жирафа." },
      { en: "Tomorrow they will go to the zoo.", ru: "Завтра они пойдут в зоопарк." },
    ],
    questions: [
      { q: "Where do ducks swim?", options: ["In the pond", "On the sofa", "In the shop"], answer: "In the pond" },
      { q: "Is the park quieter than the street?", options: ["Yes", "No", "We don't know"], answer: "Yes" },
      { q: "What is the book about?", options: ["A giraffe", "A bill", "A clock"], answer: "A giraffe" },
    ],
  },
];

export const WRITE_TASKS: WriteTask[] = [
  {
    id: "write-form",
    type: "form",
    title: "Анкета героя",
    prompt: "Заполни анкету Вольта. Выбери нужные слова.",
    slots: [
      { id: "name", label: "Name", answer: "Volt", options: ["Volt", "Pizza", "Hippo"] },
      { id: "age", label: "Age", answer: "ten", options: ["ten", "hundred", "zero"] },
      { id: "city", label: "City", answer: "Neon City", options: ["Neon City", "The fridge", "Under the table"] },
      { id: "hobby", label: "Hobby", answer: "I like English", options: ["I like English", "I am a bill", "I was sugar"] },
    ],
  },
  {
    id: "write-card",
    type: "card",
    title: "Открытка с Днём рождения",
    prompt: "Собери короткую открытку.",
    slots: [
      { id: "to", label: "To", answer: "Max", options: ["Max", "A sofa", "Nine o'clock"] },
      { id: "wish", label: "Wish", answer: "Happy birthday", options: ["Happy birthday", "How much is it", "I have a headache"] },
      { id: "from", label: "From", answer: "Volt", options: ["Volt", "The elephant", "Yesterday"] },
    ],
  },
  {
    id: "write-email",
    type: "email",
    title: "Короткое письмо",
    prompt: "E-mail до 50 слов: привет, новость, пока.",
    slots: [
      { id: "hi", label: "Приветствие", answer: "Hi Max,", options: ["Hi Max,", "Good night sofa,", "Bill please,"] },
      { id: "body", label: "Новость", answer: "I was at the park yesterday.", options: ["I was at the park yesterday.", "I am a giraffe now.", "There are milk."] },
      { id: "plan", label: "План", answer: "We will play tomorrow.", options: ["We will play tomorrow.", "Did she eats cake.", "Must you a lamp."] },
      { id: "bye", label: "Конец", answer: "See you! Volt", options: ["See you! Volt", "Feed the animals.", "It is a kitchen?"] },
    ],
  },
  {
    id: "g6-letter",
    type: "email",
    title: "Письмо на 60 слов",
    prompt: "Слоты письма другу. Свой текст, не учебник.",
    slots: [
      { id: "hi", label: "Hi", answer: "Hi Leo,", options: ["Hi Leo,", "Hello fridge,", "Dear pizza,"] },
      { id: "news", label: "News", answer: "I like my new school.", options: ["I like my new school.", "I have already yesterday.", "Cows is a desk."] },
      { id: "ask", label: "Question", answer: "Do you like English?", options: ["Do you like English?", "You like English.", "Does you likes English?"] },
      { id: "bye", label: "Bye", answer: "Write back soon.", options: ["Write back soon.", "Feed the hippo.", "It will going to."] },
    ],
  },
  {
    id: "g9-letter",
    type: "email",
    title: "Письмо · каркас ОГЭ",
    prompt: "Только каркас своими фразами.",
    slots: [
      { id: "hi", label: "Start", answer: "Hi Sam,", options: ["Hi Sam,", "Dear Shop,", "Hello Bill,"] },
      { id: "thanks", label: "Thanks", answer: "Thanks for your letter.", options: ["Thanks for your letter.", "Thanks for your lion.", "I am writing a sofa."] },
      { id: "news", label: "News", answer: "I am writing to you about my school.", options: ["I am writing to you about my school.", "I writing you school.", "Yesterday I have seen."] },
      { id: "bye", label: "End", answer: "Best wishes, Max", options: ["Best wishes, Max", "The elephant, Max", "O'clock, Max"] },
    ],
  },
  {
    id: "g10-opinion",
    type: "email",
    title: "Каркас мнения",
    prompt: "Собери мнение из слотов.",
    slots: [
      { id: "think", label: "Opinion", answer: "I think schools need more sport.", options: ["I think schools need more sport.", "I thinking schools need.", "Schools is sport."] },
      { id: "because", label: "Because", answer: "because it is good for us.", options: ["because it is good for us.", "because I was a cake.", "because must sugar."] },
      { id: "inmy", label: "In my opinion", answer: "In my opinion we must read too.", options: ["In my opinion we must read too.", "In my pizza we must.", "On the lamp we must."] },
    ],
  },
  {
    id: "write-room",
    type: "card",
    title: "Открытка: моя комната",
    prompt: "Напиши другу, какая у тебя комната. Выбери слова.",
    slots: [
      { id: "hi", label: "Привет", answer: "Hi Max,", options: ["Hi Max,", "Hello fridge,", "Dear pizza,"] },
      { id: "room", label: "Комната", answer: "There is a bed in my room.", options: ["There is a bed in my room.", "There are a bed.", "I am a sofa."] },
      { id: "like", label: "Нравится", answer: "I like my bedroom.", options: ["I like my bedroom.", "I likes my bedroom.", "The lamp are a cat."] },
      { id: "bye", label: "Пока", answer: "Come and see!", options: ["Come and see!", "Feed the hippo.", "It will going to."] },
    ],
  },
  {
    id: "write-fairyland",
    type: "email",
    title: "Каникулы в сказочной стране",
    prompt: "План на каникулы: will / going to. Это не текст из учебника.",
    slots: [
      { id: "plan", label: "План", answer: "We are going to visit a castle.", options: ["We are going to visit a castle.", "We going visit a castle.", "We was a castle."] },
      { id: "will", label: "Будущее", answer: "We will see a fairy.", options: ["We will see a fairy.", "We sees a fairy.", "Did we seeing."] },
      { id: "when", label: "Когда", answer: "Next holidays will be fun.", options: ["Next holidays will be fun.", "Next holidays was fun.", "Yesterday will be fun."] },
    ],
  },
  {
    id: "write-town",
    type: "form",
    title: "Анкета: город или село",
    prompt: "Выбери, где тише и кто где живёт.",
    slots: [
      { id: "live", label: "I live", answer: "in a city", options: ["in a city", "in a fridge", "on a pencil"] },
      { id: "quiet", label: "The village is", answer: "quieter than the city", options: ["quieter than the city", "quietest the city", "a bill"] },
      { id: "animals", label: "On a farm", answer: "cows live", options: ["cows live", "cows lives", "a sofa lives"] },
    ],
  },
  {
    id: "write-summer",
    type: "email",
    title: "Письмо: прошлое лето",
    prompt: "Короткое письмо про лето. Past Simple.",
    slots: [
      { id: "hi", label: "Hi", answer: "Hi Max,", options: ["Hi Max,", "Hello clock,", "Dear milk,"] },
      { id: "was", label: "Где был", answer: "I was at the park last summer.", options: ["I was at the park last summer.", "I am at the park last summer.", "I will at the park."] },
      { id: "did", label: "Что делал", answer: "We played and ate a cake.", options: ["We played and ate a cake.", "We play and eat a cake.", "Did we ate a cake."] },
      { id: "bye", label: "Пока", answer: "Write back soon.", options: ["Write back soon.", "Feed the sofa.", "How much is a lion."] },
    ],
  },
  {
    id: "write-family",
    type: "card",
    title: "Открытка семье",
    prompt: "Вежливая открытка маме и папе.",
    slots: [
      { id: "to", label: "To", answer: "Mum and Dad", options: ["Mum and Dad", "A hippo", "The bill"] },
      { id: "help", label: "Помощь", answer: "I help at home.", options: ["I help at home.", "I helps at home.", "I am a kitchen."] },
      { id: "from", label: "From", answer: "Your child", options: ["Your child", "The elephant", "Nine o'clock"] },
    ],
  },
  {
    id: "write-shop",
    type: "form",
    title: "Список покупок",
    prompt: "Собери список: одежда и еда.",
    slots: [
      { id: "clothes", label: "Clothes", answer: "a red coat", options: ["a red coat", "a red coats", "two milk"] },
      { id: "food", label: "Food", answer: "bread and milk", options: ["bread and milk", "two milks and a breads", "a giraffe"] },
      { id: "ask", label: "В магазине", answer: "How much is it?", options: ["How much is it?", "How many is it?", "I was a hat."] },
    ],
  },
  {
    id: "write-mfm",
    type: "email",
    title: "MFM for Stars",
    prompt: "Радио «Моё любимое блюдо». Свои фразы, не учебник.",
    slots: [
      { id: "hello", label: "Эфир", answer: "Hello, this is MFM for Stars.", options: ["Hello, this is MFM for Stars.", "Hello this is a sofa.", "Feed the radio."] },
      { id: "meal", label: "Блюдо", answer: "My favourite meal is pizza.", options: ["My favourite meal is pizza.", "My favourite meal are pizza.", "I was a salad yesterday now."] },
      { id: "bye", label: "Конец", answer: "Thank you for listening.", options: ["Thank you for listening.", "Give me a lion.", "There is two milk."] },
    ],
  },
  {
    id: "write-school",
    type: "form",
    title: "Мой школьный день",
    prompt: "Анкета про школу.",
    slots: [
      { id: "do", label: "At school I", answer: "read and write", options: ["read and write", "reads and writes", "am a desk"] },
      { id: "have", label: "I have", answer: "a pen and a ruler", options: ["a pen and a ruler", "a pens and ruler", "some teacher"] },
      { id: "like", label: "I like", answer: "English lessons", options: ["English lessons", "English lessoning", "a headache cafe"] },
    ],
  },
  {
    id: "write-diploma",
    type: "form",
    title: "Диплом героя",
    prompt: "Заполни диплом Вольта. Это награда, не школьный бланк.",
    slots: [
      { id: "name", label: "Hero", answer: "Max", options: ["Max", "A sofa", "Nine o'clock"] },
      { id: "skill", label: "Can", answer: "speak English", options: ["speak English", "speaks Englishs", "feed the clock"] },
      { id: "from", label: "From", answer: "Volt School", options: ["Volt School", "The fridge", "Did he see"] },
    ],
  },
  {
    id: "write-fairytale",
    type: "email",
    title: "Наша сказка",
    prompt: "Собери короткую сказку из слотов.",
    slots: [
      { id: "who", label: "Who", answer: "A kind fairy lives in a castle.", options: ["A kind fairy lives in a castle.", "A kind fairy live in a castle.", "The bill is a fairy."] },
      { id: "did", label: "Then", answer: "She helped a small hare.", options: ["She helped a small hare.", "She help a small hare.", "Did she helping."] },
      { id: "end", label: "End", answer: "They were happy.", options: ["They were happy.", "They was happy.", "They will happy yesterday."] },
    ],
  },
  {
    id: "g11-essay",
    type: "email",
    title: "Эссе-каркас",
    prompt: "Четыре слота. Живой ИИ появится только через сервер.",
    slots: [
      { id: "intro", label: "Intro", answer: "Some people like sport at school.", options: ["Some people like sport at school.", "Some people is a giraffe.", "Feed the test."] },
      { id: "for", label: "For", answer: "On the one hand, sport is good.", options: ["On the one hand, sport is good.", "On the one side, sport.", "On the sofa, sport."] },
      { id: "against", label: "Against", answer: "On the other hand, we must read.", options: ["On the other hand, we must read.", "On the other lamp, we must.", "Yesterday we have read."] },
      { id: "end", label: "Conclusion", answer: "In my opinion both are useful.", options: ["In my opinion both are useful.", "In my elephant both.", "I am going to a bill."] },
    ],
  },
];

export const DIALOGUE_BY_ID = Object.fromEntries(DIALOGUES.map((d) => [d.id, d]));
export const MONOLOGUE_BY_ID = Object.fromEntries(MONOLOGUES.map((m) => [m.id, m]));
export const READING_BY_ID = Object.fromEntries(READINGS.map((r) => [r.id, r]));
export const WRITE_BY_ID = Object.fromEntries(WRITE_TASKS.map((w) => [w.id, w]));

export function wordCount(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}
