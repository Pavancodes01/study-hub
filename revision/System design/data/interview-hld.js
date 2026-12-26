// The conversation for each HLD question. 'I: …' is the interviewer, 'Y: …' is you.
// slug points at the design (hld/data/designs/<slug>.js, or data/file-storage.js here).
// own: true means the design lives only in this folder, so there is no course page to link to.
var INTERVIEW = [
{
  slug: 'url-shortener', name: 'URL shortener (TinyURL)', tests: 'Unique IDs, caching, many more reads than writes.',
  opener: 'Design a service like TinyURL. I paste a long link and get a short one. When someone opens the short link, they land on the original page.',
  clarify: [
    'Y: Before I draw, a few questions. How many new links do we create, and how often are they opened?',
    'I: Say 100 million new links a month, and each one is opened about 100 times.',
    'Y: So reads are 100 times the writes. Can users choose their own short name, and can links expire?',
    'I: Yes to both.',
    'Y: Do we need click counts? Live, or is a small delay fine?',
    'I: Daily counts are enough. A delay is fine.',
    'Y: Then my scope is create, redirect, custom names, expiry and daily counts. I will leave accounts and spam checks for later. The redirect must be fast and almost never down, because a dead short link breaks someone else\'s page.'
  ],
  estimate: [
    'I: What scale are we talking about?',
    'Y: 100 million a month is about 40 writes a second. Reads are 100 times that, so 4,000 a second, maybe 10,000 at peak. Five years is 6 billion links, about 3 TB. Storage is easy. The hard parts are ==unique codes and fast redirects==.',
    'I: How long is the short code?',
    'Y: With 62 characters, 7 places give about 3.5 trillion codes. We need 6 billion, so 7 is plenty.'
  ],
  api: [
    'Y: Two main calls: one to create, one to redirect. Every read is "give me the URL for this code", one key and no joins, so I would use a key-value store with the code as the key.'
  ],
  design: [
    'I: Walk me through the design.',
    'Y: I will start with one server and one database, then add a box only when something breaks.',
    'I: Two servers create a link at the same moment. How do they not pick the same code?',
    'Y: Each server gets its own block of 1,000 numbers from a small ID service. It turns the next number into base62, and that is the code. A unique number gives a unique code, so there is nothing to check in the database.',
    'I: And the read side?',
    'Y: Redis in front of the database. A few links get most of the clicks, so around 90% of redirects never reach the database.'
  ],
  deep: [
    'I: Do you send back a 301 or a 302?',
    'Y: 302. With 301 the browser remembers the answer and skips us next time, so we lose click counts and cannot expire the link. The cost is more traffic, and the cache handles that.',
    'I: Can someone guess other people\'s links from your codes?',
    'Y: Yes, plain counter codes are in order. If that matters I shuffle the number with a reversible function before encoding it. Codes stay unique but look random.'
  ],
  wrap: [
    'I: What would you improve with more time?',
    'Y: I would check new links against a list of known bad sites, and run redirects from a second region, because redirects are the part that must not go down.'
  ],
  avoid: ['Hashing the URL and cutting it to 7 characters without saying what happens when two URLs collide.', 'Writing the click count to the database inside the redirect. It slows the one path that must be fast.', 'Checking if a custom name is free and then inserting it. Two users can both pass the check; use one conditional insert.']
},
{
  slug: 'news-feed', name: 'News feed (Instagram, Twitter)', tests: 'Building feeds in advance or on request.',
  opener: 'Design the home feed for an app like Instagram or Twitter. I open the app and see recent posts from the people I follow.',
  clarify: [
    'Y: How many daily users, and how many people does a user follow?',
    'I: 300 million daily users. Around 200 followers on average, but some accounts have 50 million.',
    'Y: That 50 million case will shape the design, so I will come back to it. Is the feed newest first, or ranked?',
    'I: Newest first for now.',
    'Y: How fast must a new post show up?',
    'I: A few seconds is fine.',
    'Y: Good, so eventual consistency is acceptable. My scope is posting, following and reading the feed page by page. Ranking, ads and stories come later.'
  ],
  estimate: [
    'Y: Each user opens the feed about 5 times a day: 17,000 reads a second, maybe 50,000 at peak. Posts are only about 1,700 a second.',
    'Y: But if I copy each post into every follower\'s feed, 1,700 times 200 is about 350,000 inserts a second. ==The write side is where the cost hides.=='
  ],
  api: [
    'Y: Create a post, get the feed, follow a user. The feed uses a cursor, which is the last post ID the user saw. Page numbers would shift every time a new post arrives.'
  ],
  design: [
    'I: How do you build the feed when I open the app?',
    'Y: There are two ways. Pull: find everyone you follow and collect their posts when you open the app. Push: when someone posts, add the post ID to each follower\'s ready-made list. Reads happen far more often, so I start with push.',
    'I: Fine. Now a footballer with 50 million followers posts.',
    'Y: Push breaks there, because one post becomes 50 million writes. So I do both. Normal accounts are pushed. For very big accounts I skip the push, and mix in their latest posts when you open the feed. You follow only a few of them and their posts are cached, so the read stays fast.'
  ],
  deep: [
    'I: Do you push to every follower, even people who never open the app?',
    'Y: No. I push only to users active in the last few weeks. When an inactive user returns, I build their feed once by pulling, then start pushing again.',
    'I: How do you decide who counts as a big account?',
    'Y: A follower limit, for example 100,000, stored as a setting. I would tune it by watching how far the fan-out workers fall behind.'
  ],
  wrap: [
    'Y: To sum up: post IDs in a Redis list per user, filled by workers when someone posts, with celebrities mixed in at read time. The weak point is worker delay when many people post at once, so I would alert on queue lag.'
  ],
  avoid: ['Choosing only push or only pull. The question exists to reach the hybrid.', 'Storing full posts in every feed list. Store IDs, so edits and deletes show up everywhere.', 'Forgetting that inactive users make push wasteful.']
},
{
  slug: 'chat', name: 'Chat app (WhatsApp)', tests: 'WebSockets, message order, offline users.',
  opener: 'Design a chat app like WhatsApp. Two people should be able to message each other in real time.',
  clarify: [
    'Y: Only one-to-one, or groups too? How big can a group be?',
    'I: Both. Groups up to 500 people.',
    'Y: Do we keep message history and sync it to a new device?',
    'I: Yes, keep history.',
    'Y: Do we need sent, delivered and read ticks, and online status?',
    'I: Yes to both.',
    'Y: I will leave out voice calls, and I will treat end-to-end encryption as a later topic. The two promises I must keep are: ==never lose a message, and keep each chat in order==.'
  ],
  estimate: [
    'Y: 500 million daily users sending 40 messages each is about 230,000 messages a second, maybe 700,000 at peak.',
    'Y: If 50 million are online and one server holds 100,000 connections, I need about 500 chat servers. So connections, not only messages, decide the size of the system.'
  ],
  api: [
    'Y: Messages go over a WebSocket, because the server must be able to send to the phone without being asked. Normal HTTP is enough for loading old history.',
    'Y: Each message carries an ID made by the client. If the network drops and the phone sends it again, the server sees the same ID and stores it once.'
  ],
  design: [
    'I: Alice and Bob are connected to different servers. How does the message reach Bob?',
    'Y: When Bob connects, we save "Bob is on server 2" in Redis. Alice\'s message is written to Kafka, a router looks Bob up and sends it to server 2, and server 2 pushes it down his socket.',
    'I: How do you keep the order right?',
    'Y: The chat ID is the Kafka key, so all messages of one chat go through one partition in order. I only promise order inside a chat. Nobody needs order across all chats.'
  ],
  deep: [
    'I: When exactly does Alice see one tick?',
    'Y: After Kafka has safely stored the message. Not when the server receives it, because that server could crash a moment later. The second tick comes when Bob\'s phone confirms it.',
    'I: A chat server with 100,000 users dies. What happens?',
    'Y: Those phones reconnect to other servers after a random short wait, so they do not all arrive at once. Each one asks for everything after its last message ID, so nothing is missed.'
  ],
  wrap: [
    'Y: So: WebSockets for delivery, a session map to find people, Kafka for order, Cassandra for history and push for offline users. I would test the reconnect storm first, because it happens on every deploy.'
  ],
  avoid: ['Using polling and not explaining the cost of millions of phones asking "anything new?".', 'Promising one global order for all messages. It is not needed and does not scale.', 'Saying offline users get a push and stopping there. The push is only a hint; the sync from the last message ID is what delivers.']
},
{
  slug: 'video-streaming', name: 'Video streaming (YouTube, Netflix)', tests: 'CDN, video encoding, storage.',
  opener: 'Design YouTube. People upload videos, and people all over the world watch them.',
  clarify: [
    'Y: Uploaded videos only, or live streaming as well?',
    'I: Only uploaded videos.',
    'Y: How many uploads and views per day?',
    'I: 500,000 uploads and a billion views.',
    'Y: After an upload, is it fine if the video takes a few minutes to be ready?',
    'I: Yes.',
    'Y: That helps a lot, because encoding can happen in the background. Scope: upload, encode, watch, view counts. I will leave out recommendations, comments and live. What matters most is that playback ==starts in under 2 seconds and does not stop to buffer==.'
  ],
  estimate: [
    'Y: A billion views, 5 minutes each at 3 megabits a second, is about 10 terabits a second on average. No single data centre should serve that, so a CDN is required, not optional.',
    'Y: Uploads are about 80 TB a day. Storing several qualities of each video makes that about 400 TB a day.'
  ],
  api: [
    'Y: Creating a video returns an upload URL, so the big file goes straight to object storage. Watching returns a manifest, a small text file that lists the video pieces in each quality.'
  ],
  design: [
    'I: What happens after I press upload?',
    'Y: The file goes to object storage in parts, so a broken connection only repeats one part. That creates an event. Workers cut the video into chunks and encode them in parallel, in several qualities, and the status changes to ready.',
    'I: And when I press play?',
    'Y: The player gets the manifest, then downloads pieces of 2 to 6 seconds from the nearest CDN server. It measures the network and picks the quality of the next piece. In a tunnel it drops to 360p instead of stopping.'
  ],
  deep: [
    'I: Most videos are almost never watched. Do you treat them all the same?',
    'Y: No. Popular videos get all qualities and are copied to CDN servers early. Rare videos get fewer qualities and stay in central storage until someone asks. That saves most of the storage cost.',
    'I: One worker crashes halfway through encoding.',
    'Y: The job is per chunk, so only that chunk goes back to the queue. Writing the same output file again gives the same result, so a repeat is safe.'
  ],
  wrap: [
    'Y: The expensive part is bandwidth, so the CDN hit rate is the number I would watch. After that, the time from upload to ready.'
  ],
  avoid: ['Streaming video from your own app servers. The bandwidth number alone rules it out.', 'Encoding the whole video as one job. One failure restarts everything and it takes too long.', 'Adding one to a database row for every view. Batch the counts.']
},
{
  slug: 'ride-matching', name: 'Ride sharing (Uber)', tests: 'Live location, finding nearby drivers.',
  opener: 'Design Uber. A rider asks for a ride and gets matched with a driver nearby.',
  clarify: [
    'Y: How many drivers are active at once, and how often do they send their location?',
    'I: 5 million at peak, every 4 seconds.',
    'Y: Do we pick the closest driver, or the one who arrives soonest?',
    'I: You decide.',
    'Y: I will use arrival time. Someone 500 metres away across a river is not close. Are pricing and payments in scope?',
    'I: No, focus on matching.',
    'Y: Then the scope is location updates, finding nearby drivers, offering the ride, and the trip states. One strict rule: ==a driver never gets two trips at the same time==.'
  ],
  estimate: [
    'Y: 5 million drivers every 4 seconds is 1.25 million location writes a second. That sounds scary, but I only need the latest location of each driver: 5 million times 50 bytes is 250 MB. It fits in memory.',
    'Y: Ride requests are only about 280 a second. So the problem is ==many small writes, very little data==.'
  ],
  api: [
    'Y: Drivers keep a WebSocket open. They send location on it and receive offers on it. A rider\'s request returns "matching" at once, and the result comes later as a push.'
  ],
  design: [
    'I: How do you find drivers near me quickly?',
    'Y: I cut the map into small cells and keep a list of drivers in each cell, in memory. For a request I look at your cell and the cells around it. That gives maybe 20 drivers instead of 5 million, and I rank those by arrival time.',
    'I: Why look at the neighbour cells too?',
    'Y: You may stand at the edge of your cell. The best driver can be 50 metres away in the next one.'
  ],
  deep: [
    'I: Two riders request at the same moment, and the same driver is best for both.',
    'Y: Before sending an offer I take a lock on that driver for 15 seconds, using a Redis set-if-not-exists. Only one request gets it; the other moves to its next driver. When the driver accepts, the database update also checks the trip is still open, so even if the lock fails we never assign twice.',
    'I: The driver ignores the offer.',
    'Y: The lock expires after 15 seconds and we offer to the next driver. After a few tries I search a wider ring of cells.'
  ],
  wrap: [
    'Y: I would split everything by city, because rides are local. A problem in one city then stays in that city. The next step would be better arrival times from real traffic data.'
  ],
  avoid: ['Writing every location update to a SQL database.', 'Searching drivers with latitude and longitude ranges over the whole table.', 'Offering the ride to many drivers at once without saying how only one wins.']
},
{
  slug: 'ticket-booking', name: 'Ticket booking (Ticketmaster)', tests: 'Two people grabbing the same seat.',
  opener: 'Design Ticketmaster. A big concert goes on sale at 10:00 and everybody wants a seat.',
  clarify: [
    'Y: Do people choose exact seats, or only a section?',
    'I: Exact seats.',
    'Y: How many seats, and how many people at 10:00?',
    'I: 50,000 seats and a million people in the first minute.',
    'Y: How long can someone hold a seat while paying?',
    'I: You can say 10 minutes.',
    'Y: So 20 people want every seat. I care about two things above all: ==never sell one seat twice, and survive the first minute==. I will leave resale and changing prices out.'
  ],
  estimate: [
    'Y: A million people in 60 seconds is about 17,000 arrivals a second. Reading the seat map is about 33,000 a second, and that can be cached.',
    'Y: But there are only 50,000 seats, so maybe 25,000 orders in total. The data is tiny. The problem is ==many people fighting for the same few rows==.'
  ],
  api: [
    'Y: Two steps. First hold the seats, then pay for the hold. Paying carries an idempotency key, so a double click or a retry charges the card once.',
    'Y: Seats go in SQL. Here I want strict consistency, and one database per event is enough for this size.'
  ],
  design: [
    'I: Two people click seat A12 at the same moment. What happens?',
    'Y: Both run the same update: set A12 to held, but only where its status is available. The database lets one row change once. One person gets 1 row changed and has the seat. The other gets 0 rows, and we say "just taken".',
    'I: And a million people at the door?',
    'Y: A waiting room in front. Everyone gets a place in line, and I let in only as many as the booking service can handle. It protects the system and it is fair.'
  ],
  deep: [
    'I: Why not just lock the row while the person pays?',
    'Y: Paying can take minutes. An open database lock for minutes blocks everyone and dies with the connection. A hold is just data with an end time, so it survives a restart.',
    'I: The payment works, but the hold ran out one second earlier.',
    'Y: The confirm step only succeeds if the hold is still mine. If the seat is still free I take it again. If someone else has it, I refund at once and tell the user. To make this rare, I stop new payments about a minute before the hold ends.'
  ],
  wrap: [
    'Y: The database row is the single truth, the cache is only for display, and the waiting room controls the load. I would load test the sale start, because it is the only moment that matters.'
  ],
  avoid: ['Reading "is it free?" and then writing "held" as two steps. That is the exact bug they are looking for.', 'Trusting the cached seat map to decide who gets the seat.', 'Forgetting what happens when payment succeeds and booking fails.']
},
{
  slug: 'rate-limiter', name: 'Rate limiter', tests: 'Token bucket, shared counters in Redis.',
  opener: 'Our public API is being hammered by a few clients. Design a rate limiter.',
  clarify: [
    'Y: What do we limit by: user, API key or IP address?',
    'I: API key. Different plans have different limits.',
    'Y: Must the limit be exact, or is a little over acceptable?',
    'I: A little over is fine.',
    'Y: How many gateway servers do we run?',
    'I: More than a hundred.',
    'Y: So the count must be shared between them. One more: if the limiter itself breaks, should we let requests through or block them?',
    'I: What do you think?',
    'Y: Let them through for most endpoints, because ==the limiter must never be the reason the API is down==. For login and payments I would block.'
  ],
  estimate: [
    'Y: At a million requests a second, that is a million checks a second. Memory is small: 10 million keys at 100 bytes is 1 GB. So I need about 10 Redis shards for speed, not for space, and each check must stay under a millisecond.'
  ],
  api: [
    'Y: Inside, it is one call: is this key allowed on this endpoint? Outside, a blocked client gets 429 with a header that says when to try again.'
  ],
  design: [
    'I: Which algorithm would you pick?',
    'Y: Token bucket. Each key has a bucket, for example 100 tokens, that refills over time. A request takes one token; an empty bucket means 429. It allows short bursts, which real clients do, and stores only two numbers.',
    'I: Why Redis and not memory in each server?',
    'Y: With 100 servers each counting alone, one client could get 100 times the limit. Redis gives all of them one shared count.'
  ],
  deep: [
    'I: Two servers read "1 token left" at the same moment.',
    'Y: If I read and then write, both pass. So the refill, the check and the take run as one Lua script inside Redis. Redis runs one script at a time, so the second request sees zero.',
    'I: One customer sends 200,000 requests a second. All of that hits one Redis shard.',
    'Y: For keys that hot, each gateway counts locally and syncs to Redis about every 100 milliseconds. We go a little over the limit, which you said is fine.'
  ],
  wrap: [
    'Y: It sits in the gateway, uses a token bucket in Redis, updates it in one atomic step, and falls back to a local limit if Redis is down. First thing to watch: the extra time it adds to every request.'
  ],
  avoid: ['Using a fixed window without mentioning that a client can send double at the edge.', 'Doing GET and then SET in Redis. It has a race.', 'Not having an answer for "Redis is down".']
},
{
  slug: 'notifications', name: 'Notification system', tests: 'Queues, retries, no duplicate sends.',
  opener: 'Many teams in our company send push, email and SMS on their own. Design one service for all of them.',
  clarify: [
    'Y: How many a day, and what is the biggest spike?',
    'I: 50 million a day. Marketing sometimes sends 20 million in one hour.',
    'Y: Do we also send one-time login codes?',
    'I: Yes, and those must arrive within 5 seconds.',
    'Y: So a marketing blast must never delay a login code. Can users turn channels off and set quiet hours?',
    'I: Yes.',
    'Y: Scope: three channels, templates, user settings, retries and status. The rules I hold on to are: ==urgent messages stay fast, and nobody gets the same message twice==.'
  ],
  estimate: [
    'Y: 50 million a day is about 600 a second. The blast adds about 5,500 a second for an hour. That is not a huge number. The real limit is outside: email and SMS providers only accept so many per second.'
  ],
  api: [
    'Y: One endpoint. It checks the request, puts it in a queue and returns 202, meaning accepted but not yet sent. The caller passes an idempotency key like "order-91-shipped", so calling twice sends once.'
  ],
  design: [
    'I: Why do you need a queue? Just call the email provider.',
    'Y: If the provider is slow, every team that calls us becomes slow. If it is down, we lose messages. With a queue, the caller is done in milliseconds and the message waits safely until the provider is back.',
    'I: How do you keep login codes fast during the blast?',
    'Y: Separate queues and separate workers for urgent and marketing. The 20 million wait in their own line. Login codes never stand behind them.'
  ],
  deep: [
    'I: A worker sends the SMS and crashes before it marks it as done.',
    'Y: The queue gives the message to another worker, which could send it again. So the worker first records the message ID as "sending", and passes the same ID to the provider if the provider supports it. There is still a tiny gap where a duplicate can happen. For a login code I accept that, because ==a duplicate is better than nothing==.',
    'I: The provider keeps returning errors.',
    'Y: I retry with longer and longer waits. If many calls fail, I stop calling it and switch to a second provider. After the last retry the message goes to a dead-letter queue, where we can look at it.'
  ],
  wrap: [
    'Y: Accept quickly, queue by channel and by urgency, check user settings, send with retries, record the result. I would alert on the age of the oldest urgent message, because that is what users feel.'
  ],
  avoid: ['Promising exactly-once delivery. Say at-least-once plus removing duplicates.', 'One queue for everything.', 'Retrying forever, or retrying errors that can never work, such as an invalid phone number.']
},
{
  slug: 'file-storage', own: true, name: 'File storage (Google Drive, Dropbox)', tests: 'Splitting files into chunks, syncing.',
  opener: 'Design Dropbox. I save a file on my laptop and it appears on my phone.',
  clarify: [
    'Y: How big can a file be?',
    'I: Up to 10 GB.',
    'Y: Do we keep old versions, and can users share files?',
    'I: Yes to both.',
    'Y: Can two people type in the same document at once, like Google Docs?',
    'I: No, only files.',
    'Y: Good, that is a very different problem. So: upload, download, sync, versions, sharing. The most important rule is ==never lose a file or an edit==. The second is that a small change to a big file must not upload the whole file.'
  ],
  estimate: [
    'Y: 10 million active users with 10 changes a day is about 1,200 changes a second. That is small. But the bytes are about 100 TB a day, and total storage is around 500 PB.',
    'Y: So metadata and file bytes are two different problems, and I will ==keep them on two separate paths==.'
  ],
  api: [
    'Y: Upload has two steps. First the client sends the list of chunk hashes, and I answer with the ones I do not have. After uploading those, it commits a new version. Other devices ask "what changed since my cursor?".'
  ],
  design: [
    'I: I change one word in a 1 GB file. What gets uploaded?',
    'Y: The client cuts the file into 4 MB chunks and hashes each one. Only one hash is different, so only 4 MB goes up instead of 1 GB.',
    'I: Do those bytes go through your servers?',
    'Y: No. I give the client a short-lived signed URL and it uploads straight to object storage. My servers only store which chunks make up each version.',
    'I: How does my phone find out?',
    'Y: The commit sends an event, and a notifier tells the phone "something changed". The phone then asks for changes since its last cursor and downloads only the new chunk.'
  ],
  deep: [
    'I: I edit the file on my laptop and on my phone, both offline. Then both connect.',
    'Y: Each edit says which version it started from. The first commit moves version 7 to version 8. The second also started from 7, so it is refused. I save it as a second file, called a conflicted copy, and the user decides. ==I never guess and overwrite.==',
    'I: I add one letter at the very start of the file. Does your trick still work?',
    'Y: Not with fixed chunks, because every boundary moves by one. The fix is to cut the file based on its content with a rolling hash, so most boundaries stay with the same text. I would start with fixed chunks and add that if insert edits are common.'
  ],
  wrap: [
    'Y: Bytes go straight to object storage in chunks, metadata goes to SQL with an atomic commit, and devices get a nudge and then pull. The riskiest part is cleanup, because a bug there deletes real data. So I delete late and check twice.'
  ],
  avoid: ['Uploading the whole file on every change.', 'Letting the last save win. It silently loses somebody\'s work.', 'Storing file bytes in the database, or passing them through the app servers.']
},
{
  slug: 'typeahead', name: 'Search autocomplete', tests: 'Tries, ranking, caching.',
  opener: 'When I type in a search box, I see suggestions after every letter. Design that.',
  clarify: [
    'Y: How many suggestions, and how do we order them?',
    'I: Five, the most popular first.',
    'Y: How fast must it be?',
    'I: It should feel instant.',
    'Y: I will aim for under 50 milliseconds. If something starts trending, how soon must it appear?',
    'I: Within an hour is fine.',
    'Y: Great, that means I can ==prepare the answers in advance== instead of computing them on each key press. I will leave spelling mistakes and personal suggestions for later.'
  ],
  estimate: [
    'Y: 10 million searches an hour with about 6 requests each is about 17,000 a second, with bursts near 100,000. The data is 50 million popular searches, about 10 to 30 GB, so it fits in memory.'
  ],
  api: [
    'Y: One GET call with the prefix. It is the same answer for everyone, so browsers and the CDN can cache it.'
  ],
  design: [
    'I: What data structure do you use?',
    'Y: A trie, which is a tree of letters. To answer "how t" I walk five steps down the tree. The trick is that ==every node already stores its own top five==, so I never search the part below it.',
    'I: How do new searches get into the tree?',
    'Y: Not directly. Searches go to a log, a job counts them, and every hour we build a new tree and swap it in. The servers that answer users only read, which keeps them fast and simple.'
  ],
  deep: [
    'I: The tree does not fit on one machine any more.',
    'Y: I split it by the first letters. But I split by traffic and not by alphabet, because many more searches start with "s" than with "x". Each part has several copies.',
    'I: Big news breaks. An hour is too slow now.',
    'Y: I keep a small second list with counts from the last few minutes and mix it into the results. The big tree stays hourly. That adds freshness without making the whole system real-time.'
  ],
  wrap: [
    'Y: The client waits 100 milliseconds between keys, the CDN answers short prefixes, and a tree in memory answers the rest. I would track how often people pick a suggestion, because that tells us if the ranking is good.'
  ],
  avoid: ['Running a SQL `LIKE \'how%\'` query on every key press.', 'Walking the whole branch under the prefix to find the best five.', 'Updating the tree on every search. It makes the read path slow for no benefit.']
}
];
