// What each interview question is about, in plain words. Shown above the 3D part.
//   what: the question explained     story: one example     make: what you have to produce     hard: why it is asked
window.ASKED = {
  hld: {
    'url-shortener': {
      what: ['Long links are ugly and break in messages. A URL shortener takes a long link and gives you a short one, like `sho.rt/aB3xY7k`. Whoever opens the short link is sent to the long one at once.', 'You are asked to plan the whole system behind it: how the short code is made, where the pairs are stored, and what happens when millions of people click.'],
      story: 'Ann shortens the link to her photo album and posts it. An hour later 50,000 people click on it. Each of them must land on the album in a blink, and Ann wants to see how many came.',
      make: 'A drawing of the servers and data stores, the two main calls (create and open), the data you store, and rough numbers for size and speed.',
      hard: 'Two servers must never give out the same code, and links are opened about 100 times more often than they are created.'
    },
    'news-feed': {
      what: ['You open Instagram or Twitter and see a list of fresh posts from the people you follow, the best or newest at the top. This list is the feed. Every user has a different one.', 'You are asked to plan how these lists are built and delivered, so that the app shows them right away when it is opened.'],
      story: 'Ben follows 300 people. When he opens the app, posts from all of them must be collected and sorted within a fraction of a second. A film star has 50 million followers. When the star posts something, it must appear in 50 million feeds.',
      make: 'A drawing of the system, the way of a new post into the feeds, the way of a feed to the phone, and the data you store.',
      hard: 'Either you build each feed in advance, which is very expensive for stars, or only when it is opened, which is slow. The good answer mixes both.'
    },
    'chat': {
      what: ['Two people write to each other, and each message appears on the other phone at once. You also see if a message was sent, delivered and read.', 'You are asked to plan the system that carries the messages, keeps them in the right order and stores them for people who are offline.'],
      story: 'Ann writes "On my way" while Ben sits in a tunnel without a network. The message must wait on the server. When Ben is back, it must arrive exactly once and in the right place in the chat.',
      make: 'A drawing of the system, the way of a message for a person who is online and for one who is offline, and the data you store.',
      hard: 'The server has to reach the phone by itself. So millions of connections stay open, and the system has to know which server holds which user.'
    },
    'video-streaming': {
      what: ['Somebody uploads a video, and soon after that people all over the world can watch it: on a large television, and on a phone with a weak network.', 'You are asked to plan both sides: how an uploaded file becomes a video that plays everywhere, and how it reaches millions of viewers without stopping.'],
      story: 'Ann uploads a 2 GB film from her camera. The system makes small and large versions of it. Ben watches it on the train. When his network gets weak, the picture gets less sharp, but the film does not stop.',
      make: 'A drawing with two ways: upload and processing, and watching. Also what is stored where, and rough numbers for storage and data traffic.',
      hard: 'The amount of data is gigantic. Converting a video takes long, and viewers must get it from a server nearby, not from the other side of the world.'
    },
    'ride-matching': {
      what: ['You stand on the street, open an app and ask for a ride. The app finds a free driver nearby, shows you the car on a map and brings you together.', 'You are asked to plan how the system knows where all drivers are, how it finds the right one fast, and how it makes sure that a driver gets only one ride at a time.'],
      story: 'Ann asks for a ride. Within seconds the system finds three drivers near her and offers the ride to the closest one. He does not answer, so it goes to the next. Meanwhile Ben asks for a ride on the same corner and must not get the same driver.',
      make: 'A drawing of the system, the way from the request to the match, how positions are stored and searched, and rough numbers.',
      hard: 'Hundreds of thousands of drivers send a new position every few seconds. "Who is near me?" cannot be answered by looking at all of them.'
    },
    'ticket-booking': {
      what: ['A website sells tickets for concerts. You see a plan of the hall, choose your seats and pay. Every seat can be sold only once.', 'You are asked to plan the system so that it stays fair and correct, even when a very popular concert goes on sale.'],
      story: 'At 10:00 the sale starts, and a million people want 50,000 seats. Ann and Ben click on seat A12 in the same second. Only one of them may get it. Ann gets it and has a few minutes to pay. If she does not, the seat must become free again.',
      make: 'A drawing of the system, the way of a booking from the click to the payment, the data you store, and a plan for the rush at the start.',
      hard: 'Two people, one seat, the same moment. The seat must be held for a while without being blocked forever, and the rush must not bring the site down.'
    },
    'rate-limiter': {
      what: ['Some programs call an API far too often, by mistake or on purpose, and slow it down for everybody. A rate limiter counts the calls of each client. If there are too many, it says no.', 'You are asked to plan such a guard for an API that runs on many servers.'],
      story: 'Each client may make 100 calls per minute. A script of one customer goes wrong and makes 10,000. After the 100th call it only gets the answer "429 Too Many Requests", and all other customers notice nothing.',
      make: 'A drawing of where the guard stands, the rule for counting, where the counters are stored, and what the client gets as an answer.',
      hard: 'The calls of one client land on many servers, but all of them must share one count. And the check comes before every single call, so it may take only about a millisecond.'
    },
    'notifications': {
      what: ['Apps send messages to their users: a push message on the phone, an e-mail or an SMS. In a large company many teams need this, and it makes no sense that each team builds it again.', 'You are asked to plan one shared service. The other teams only say "tell this user that the parcel is here", and the service takes care of the rest.'],
      story: 'The shop team reports a parcel for Ann. Ann has turned off SMS but wants push messages. The push provider is down for two minutes. The message must arrive later, and only once.',
      make: 'A drawing of the system, the way of a message from the order to the phone, how errors are handled, and the data you store.',
      hard: 'You depend on providers that fail from time to time. If you try again, the user must not get the same message twice.'
    },
    'file-storage': {
      what: ['You save a file in a folder on your laptop, and it appears by itself on your phone and in the browser. You can also share it with others.', 'You are asked to plan how files are stored safely, how changes reach all devices, and what happens if two devices change the same file.'],
      story: 'Ann changes one line in a presentation of 500 MB. Nobody wants to upload 500 MB again for that. So only the small part that changed is sent, and her phone fetches only this part.',
      make: 'A drawing of the system, the way of an upload and of a sync, how a file is stored, and what happens in a conflict.',
      hard: 'Files are large, networks break off, and devices are offline for hours. Still, everything must be the same everywhere in the end, and nothing may be lost.'
    },
    'typeahead': {
      what: ['You type into a search box, and after every letter a few suggestions appear below it, the most popular ones first.', 'You are asked to plan how these suggestions are found so fast that they appear while you type, and where they come from.'],
      story: 'Ben types "wea". Before he presses the next key he already sees "weather", "weather tomorrow" and "wearable". Millions of others search for these words every day, and that is why they are at the top.',
      make: 'A drawing with two parts: answering while somebody types, and preparing the suggestions in the background. Also the data structure and rough numbers.',
      hard: 'Every letter is a new request, and the answer must be there in about 100 milliseconds. There is no time to search and sort at that moment.'
    }
  },
  lld: {
    'parking-lot': {
      what: ['A parking lot has several floors with small, medium and large spots. Motorcycles, cars and trucks come in, get a ticket, and pay when they leave.', 'You are asked to write the **classes** for it: which objects exist, what each one knows and can do, and how they work together. This is about clean code, not about servers.'],
      story: 'A car drives in. The system finds a free spot that is large enough and gives out a ticket with the time. Two hours later the car leaves. The fee is calculated and the spot is free again.',
      make: 'The main classes with their fields and methods, and running code for driving in and driving out.',
      hard: 'Prices and kinds of vehicles will change. That must work without rewriting old classes. And two cars at two gates must never get the same spot.'
    },
    'movie-booking': {
      what: ['In an app like BookMyShow you choose a film, a cinema and a show. You see the seats, choose some of them and pay.', 'You are asked to write the classes for the **booking part**: shows, seats, holding seats and bookings.'],
      story: 'Ann chooses the seats 5 and 6 and goes to the payment. During that time nobody else can take them. If she pays, the booking is final. If she closes the app, the seats become free again after some minutes.',
      make: 'The classes, and running code for holding seats, paying and releasing them again.',
      hard: 'Two users choose the same seat at the same time. Exactly one may win, and nobody may end up with half of the seats.'
    },
    'splitwise': {
      what: ['Friends travel together, and each one pays something: the hotel, the petrol, the dinner. In the end nobody knows who owes money to whom. An app like Splitwise keeps the accounts.', 'You are asked to write the classes for expenses, for the different ways to split them, and for the balances.'],
      story: 'Ann pays 900 for a dinner for three. It is split equally, so Ben and Carl each owe her 300. The next day Ben pays 300 for a taxi for himself and Ann. Now Ben owes her only 150.',
      make: 'The classes, and running code for adding an expense, showing the balances and settling the debts with few payments.',
      hard: 'An expense can be split equally, by exact amounts or in percent, and more ways may follow. Every cent must add up, also after rounding.'
    },
    'elevator': {
      what: ['An office building has several elevators. You press a button on your floor, an elevator comes, you get in and choose where you want to go.', 'You are asked to write the software that controls them: which elevator comes, and in which order it stops.'],
      story: 'Ann stands on floor 3 and wants to go up. One elevator is on floor 1 and goes up, another one stands on floor 9. The first one should pick her up on its way. If it is also called to floor 5, it does not turn around, it simply stops there too.',
      make: 'The classes for elevators, requests and the controller, and running code for choosing an elevator and moving it.',
      hard: 'Buttons are pressed at any time and in any order. The elevator should not go up and down without a plan, and the rule for choosing one should be easy to replace.'
    },
    'food-delivery': {
      what: ['In an app like Swiggy you order food at a restaurant. The restaurant cooks it, a rider picks it up and brings it to you. All the time you see how far your order is.', 'You are asked to write the classes for the **core**: the order, its status, finding a rider, and telling everybody about news.'],
      story: 'Ann orders a pizza. The restaurant accepts the order, and Ben, who is nearby, becomes the rider. When he picks up the pizza, the status changes. Ann, the restaurant and Ben are all told at once.',
      make: 'The classes, and running code that takes an order from "placed" to "delivered".',
      hard: 'The status may only change in the allowed order. And the order should not have to know who wants to be told about it.'
    },
    'vending-machine': {
      what: ['You put coins into a machine, press a button, and a drink comes out. If you paid too much, you get your change.', 'You are asked to write the classes for this machine. It has to react correctly to every button at every moment.'],
      story: 'Ann puts in 20 and chooses a drink for 15. She gets the drink and 5 back. Then Ben presses a button without paying, and the machine only asks for money.',
      make: 'The classes, and running code for paying, choosing, giving out the product and the change, and cancelling.',
      hard: 'The same button means something different depending on what happened before. With many if-questions this becomes a mess, so the machine needs clear states.'
    },
    'snake-ladder': {
      what: ['Snakes and Ladders is a board game with 100 numbered cells. You roll a die and move forward. At the foot of a ladder you climb up, at the head of a snake you slide down. Whoever reaches the last cell first wins.', 'You are asked to write a small, clean game that runs. If you prefer, you may take Tic Tac Toe.'],
      story: 'Ann stands on cell 5 and rolls a 4. On cell 9 a ladder begins that leads up to 31, so she goes there directly. Then it is Ben\'s turn.',
      make: 'The classes, and a complete game that can be played to the end in the console.',
      hard: 'The game is easy. What counts is good class design: the board, the die, the players and the rules are separate, and you can test it without real luck.'
    },
    'rate-limiter': {
      what: ['Before an API answers a request, it asks a small class: may this client make one more call right now? The class counts and says yes or no.', 'You are asked to write this **one class** for one server. The large version for many servers is a question of its own.'],
      story: 'Each client may make 5 calls per second. Ann makes 5 calls, and all are allowed. The 6th one in the same second is refused. A moment later she may call again. Ben has his own counter and is not affected.',
      make: 'A class with a method like `allow(client)`, and at least one way of counting, ready to run.',
      hard: 'Many threads call the method at the same time, and the count must still be right. The way of counting should be easy to replace.'
    },
    'logger': {
      what: ['Programs write down what they do, so that you can find errors later: "order saved", "payment failed". A logging library takes these messages and writes them to the console, to a file or somewhere else.', 'You are asked to write such a library, something like a small Log4j. Other teams will use it.'],
      story: 'In normal operation, Ann wants to see only warnings and errors. While she looks for a bug, she turns on all messages. Errors go to a file and to the console, the rest only to the console.',
      make: 'The classes for messages, levels and targets, and running code that shows how another team would use them.',
      hard: 'New targets and formats must be possible without changing the library. Many threads write at the same time, and the program must not get slow because of it.'
    },
    'lru-cache': {
      what: ['A cache keeps things that were needed recently close at hand, because fetching them again is slow. But its space is limited. If it is full and something new comes in, it throws out what was **not used for the longest time**. That is LRU: least recently used.', 'You are asked to write this cache as a class with `get` and `put`.'],
      story: 'The cache holds 2 entries: A and B. Somebody reads A. Then C comes in. B was not used for longer, so B has to go. A and C are left.',
      make: 'A class with `get(key)` and `put(key, value)`, and the data structure inside.',
      hard: 'Both methods must be O(1). A map finds things fast but knows no order. A list knows the order but finds nothing fast. You need both together.'
    }
  }
};
