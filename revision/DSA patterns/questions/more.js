// Problems that are only in ../../Problems list/dsa-solutions.html, not in the DSA patterns.
questions(String.raw`
### 31
Take all orders in which you can write down the numbers of an array, and sort these orders like words in a dictionary. Your array is one of them. Change it **in place** into the order that comes **directly after it**.
- If it is already the last order (from large to small), turn it into the first one (from small to large).
- Use only constant extra memory.
GET: ~nums~, an array of numbers.
RET: Nothing. The array itself is changed.
WHY: After 1, 3, 5, 4, 2 comes an order that begins with 1, 4. The smallest of those is 1, 4, 2, 3, 5.
EX: nums = [3,2,1] => [1,2,3] :: This is the last order, so it starts again from the first one.
MAX: 1 to 100 numbers.

### 130
You get a board with X and O. A group of connected O (above, below, left, right) is **captured** if it is surrounded by X on all sides. Turn all captured O into X.
- A group that touches the **edge** of the board is not captured.
- Work in place.
GET: ~board~, a table of "X" and "O".
RET: Nothing. The board itself is changed.
WHY: The three O in the middle are surrounded. The O in the bottom row touches the edge, so it stays.
EX: board = [["X","O"],["X","X"]] => [["X","O"],["X","X"]] :: The O stands at the edge.
MAX: Up to 200 rows and 200 columns.

### 525
You get an array of only 0s and 1s. Find the longest group of neighbours that has **as many 0s as 1s**. Return its length.
- Return 0 if there is no such group.
GET: ~nums~, an array of 0 and 1.
RET: The length of the longest such group.
WHY: The last six numbers 1, 0, 0, 0, 1, 1 have three 0s and three 1s.
EX: nums = [0,0] => 0 :: There is no 1 at all.
MAX: 1 to 100,000 numbers.

### 557
You get a sentence. Turn around the **letters of each word**. The words stay at their places, and so do the spaces.
GET: ~s~, words separated by one space.
RET: The changed sentence.
WHY: "Let's" becomes "s'teL", "take" becomes "ekat", and so on. The first word is still the first one.
EX: s = "ab cd" => "ba dc" :: Each word is turned around on its own.
MAX: 1 to 50,000 characters.

### 677
Build a map from words to numbers that can also answer: what is the **sum of all numbers whose word begins with a given prefix**?
- If a word is inserted again, the new number **replaces** the old one.
GET: Calls of ~insert(key, val)~ and ~sum(prefix)~.
RET: ~sum~ returns the total.
WHY: At first only "apple" begins with "ap": 3. After "app" is added, it is 3 + 2 = 5.
EX: insert("a", 3), insert("a", 2), sum("a") => [2] :: The 2 replaces the 3.
RUN: MapSum m = new MapSum(); m.insert("a", 3); m.insert("a", 2); return List.of(m.sum("a"));
MAX: Up to 50 calls, words of up to 50 letters.

### 721
You get a list of accounts. Each one has a name and some e-mail addresses. Two accounts belong to the **same person** if they share **at least one address**. Join all accounts of the same person.
- The same name alone proves nothing. Two people can have the same name.
- Sort the addresses of each person alphabetically. The name comes first.
GET: ~accounts~, lists of [name, address, address, …].
RET: The joined accounts, in any order.
WHY: The first two Johns share johnsmith@, so they are one person. The third John shares no address with them.
EX: accounts = [["Ann","a@x"],["Ann","b@x"]] => [["Ann","a@x"],["Ann","b@x"]] :: Same name, but no shared address. So these are two people.
MAX: Up to 1,000 accounts with up to 10 addresses each.

### 763
Cut a text into **as many pieces as possible**, so that **each letter appears in only one piece**. Return the lengths of the pieces.
GET: ~s~, a text of small letters.
RET: A list of lengths.
WHY: The pieces are "ababcbaca", "defegde" and "hijhklij". The a, for example, is only in the first one.
EX: s = "abc" => [1,1,1] :: No letter repeats, so each one is a piece of its own.
MAX: 1 to 500 letters.

### 802
You get a graph of one-way streets. A node is **safe** if every way that starts there **ends somewhere**, so that you can never walk in circles forever. Find all safe nodes.
- A node without any outgoing street is an end, and it is safe.
GET: ~graph~, where ~graph[i]~ lists the nodes you can go to from i.
RET: All safe nodes, sorted from small to large.
WHY: 5 and 6 are ends. 2 and 4 lead only to 5. From 0, 1 and 3 you can run in the circle 0 → 1 → 3 → 0.
EX: graph = [[1],[0]] => [] :: The two nodes point to each other forever.
MAX: Up to 10,000 nodes.

### 901
The price of a stock comes in day by day. For each day, return the **span**: for how many days in a row, counted backwards from today, was the price **at most as high as today**?
- Today counts too, so the span is at least 1.
GET: Calls of ~next(price)~, one per day.
RET: The span of that day.
WHY: On the day with 75, the days before had 60, 70 and 60. All are at most 75, and then comes 80. So the span is 4.
EX: next(5), next(5) => [1,2] :: The same price counts too.
RUN: StockSpanner s = new StockSpanner(); return List.of(s.next(5), s.next(5));
MAX: Up to 10,000 calls.

### 904
Fruit trees stand in a row. The number says which kind of fruit a tree has. You have **two baskets**, and each one holds only **one kind** of fruit, but as much as you like. Start at any tree and go to the right. Take one fruit from **every** tree, without leaving one out. Stop when a fruit fits into neither basket. How many fruits can you get?
- In other words: find the longest group of neighbours with at most two different numbers.
GET: ~fruits~, one kind per tree.
RET: The largest number of fruits.
WHY: From the second tree on: 2, 3, 2, 2. These are only the kinds 2 and 3.
EX: fruits = [1,1,1] => 3 :: Only one kind. The second basket stays empty.
MAX: 1 to 100,000 trees.

### 907
Look at **every** group of neighbours in an array and take its **smallest number**. Add up all these smallest numbers.
- The result can get very large. Return the rest after dividing it by 1,000,000,007.
GET: ~arr~, an array of positive numbers.
RET: The sum, modulo 1,000,000,007.
WHY: Single numbers: 3 + 1 + 2 + 4 = 10. Pairs: 1 + 1 + 2 = 4. Groups of three: 1 + 1 = 2. All four: 1. Together 17.
EX: arr = [5] => 5 :: There is only one group.
MAX: 1 to 30,000 numbers. That can be 450 million groups.

### 947
Stones lie on a board. You may remove a stone if **another stone that is still there** lies in the **same row or in the same column**. How many stones can you remove at most?
GET: ~stones~, a list of [row, column].
RET: The largest number of stones that can be removed.
WHY: All six stones hang together over shared rows and columns. So you can remove five, and one is left.
EX: stones = [[0,0]] => 0 :: The only stone has no partner.
MAX: 1 to 1,000 stones.

### 990
You get equations with letters: "a==b" says that a and b are equal, "a!=b" says that they are different. Can you give each letter a number so that **all equations are true at the same time**?
GET: ~equations~, a list of texts with 4 characters.
RET: ~true~ or ~false~.
WHY: From a = b and b = c follows a = c. But the third equation says that a and c are different.
EX: equations = ["a==b","b!=c"] => true :: For example a = 1, b = 1, c = 2.
MAX: Up to 500 equations. The letters are a to z.

### 1203
There are n items, and each one belongs to a group or to none (-1). Bring them into an order with two rules: items of the **same group stand next to each other**, and for some items you know which others must come **earlier**.
- Several orders can be right. Return an empty list if there is none.
GET: ~n~ items, ~m~ groups, ~group~ (the group of each item) and ~beforeItems~ (what must come before each item).
RET: One right order, or an empty list.
WHY: Group 0 has the items 6, 3 and 4, and group 1 has 5 and 2. Each group stands together. 6 comes before 3 and 4, and 5 comes before 2.
EX: n = 2, m = 1, group = [0,0], beforeItems = [[1],[0]] => [] :: Each of the two would have to come before the other.
MAX: Up to 30,000 items.

### 1249
You get a text of letters and round brackets. Remove **as few brackets as possible** so that all remaining ones are closed correctly.
- Letters stay. Several results can be right.
GET: ~s~, a text.
RET: One correct text.
WHY: The first ) has no opening bracket, so it is removed. The pair around the c is correct.
EX: s = "))((" => "" :: No bracket has a partner.
MAX: 1 to 100,000 characters.

### 1319
There are n computers and some cables. A cable connects two of them directly. You may **unplug a cable and plug it in somewhere else**. How many cables do you have to move at least, so that all computers are connected with each other, directly or over others?
- Return -1 if there are not enough cables.
GET: ~n~ and ~connections~, a list of [computer, computer].
RET: The smallest number of cables to move, or -1.
WHY: 0, 1 and 2 form a circle, so one of the three cables is not needed. It can connect computer 3.
EX: n = 3, connections = [[0,1]] => -1 :: 3 computers need at least 2 cables, but there is only one.
MAX: Up to 100,000 computers and cables.

### 2239
Find the number that is **closest to 0**.
- If two numbers are equally close, like -1 and 1, return the **larger** one.
GET: ~nums~, an array of numbers.
RET: The number itself, with its sign.
WHY: -1 and 1 both have the distance 1. The larger one is 1.
EX: nums = [-3,4] => -3 :: The distances are 3 and 4.
MAX: 1 to 1,000 numbers.

### GfG
A window of size ~k~ slides over an array from left to right, one place at a time. At each stop, write down the **first negative number** in the window, counted from the left.
- Write 0 if there is no negative number in the window.
GET: ~arr~, an array of numbers, and ~k~.
RET: One number per stop.
WHY: The windows are [-8,2], [2,3], [3,-6] and [-6,10]. In the second one there is no negative number.
EX: arr = [1,2], k = 1 => [0,0] :: All numbers are positive.
MAX: Up to 100,000 numbers.
`);
