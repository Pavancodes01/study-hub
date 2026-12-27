questions(String.raw`
### 121
You get the price of a stock for each day. **Buy once** on one day and **sell once** on a later day. What is the largest possible profit?
- You cannot sell before you have bought.
- If no profit is possible, return 0.
GET: ~prices~, one price per day.
RET: The largest profit, or 0.
WHY: Buy at 1 and sell at 6. Selling at 7 does not work, because the 7 comes before the 1.
EX: prices = [7,6,4,3,1] => 0 :: The price only falls, so it is best not to buy.
MAX: 1 to 100,000 days.

### 122
You get the price of a stock for each day. This time you may buy and sell **as often as you like**. What is the largest total profit?
- You can own at most **one** share at a time. So sell before you buy again.
- You may sell and buy again on the same day.
GET: ~prices~, one price per day.
RET: The largest total profit.
WHY: Buy at 1 and sell at 5 for 4. Buy at 3 and sell at 6 for 3. Together 7.
EX: prices = [1,2,3,4,5] => 4 :: The price rises all the time. Buy on the first day and sell on the last.
MAX: 1 to 30,000 days.

### 455
You want to give cookies to children. Each child gets **at most one**. Child i is happy only if the cookie has at least the size ~g[i]~. How many children can you make happy?
GET: ~g~, what the children want, and ~s~, the sizes of the cookies.
RET: The largest number of happy children.
WHY: Both cookies have size 1. Only the child that wants 1 becomes happy.
EX: g = [1,2], s = [1,2,3] => 2 :: There is a large enough cookie for both.
MAX: Up to 30,000 children and 30,000 cookies.

### 55
You stand at the first place of an array. Each number says **how far you can jump at most** from there. Can you reach the last place?
- You may also jump a shorter distance.
GET: ~nums~, the largest jump from each place.
RET: ~true~ or ~false~.
WHY: No matter how you jump, you land on the 0 at place 3, and from there you cannot go on.
EX: nums = [2,3,1,1,4] => true :: Jump 1 to the 3, and from there 3 to the end.
MAX: 1 to 10,000 numbers.

### 45
You stand at the first place of an array. Each number says how far you can jump at most from there. How many jumps do you need **at least** to reach the last place?
- You can always reach the end.
GET: ~nums~, the largest jump from each place.
RET: The smallest number of jumps.
WHY: Jump 1 to the 3, and from there 3 to the end. That is 2 jumps.
EX: nums = [0] => 0 :: You already stand at the end.
MAX: 1 to 10,000 numbers.

### 134
Gas stations stand in a **circle**. At station i you get ~gas[i]~ litres, and the way to the next one costs ~cost[i]~ litres. You start with an empty tank. At which station can you start so that you get **once around**?
- Return -1 if it is impossible. If it is possible, there is exactly one right start.
GET: ~gas~ and ~cost~, two arrays of the same length.
RET: The number of the station, or -1.
WHY: At station 3 you get 4 and use 1. After station 4 you have 3 + 5 - 2 = 6. Then 4, then 2, and at the end 0. That is just enough.
EX: gas = [2,3,4], cost = [3,4,3] => -1 :: There are 9 litres in total, but the way costs 10.
MAX: 1 to 100,000 stations.

### 135
Children stand in a row, and each one has a rating. Give out sweets with two rules: every child gets **at least one**, and a child with a **higher rating than a neighbour** gets more than that neighbour. How many sweets do you need at least?
- Children with the same rating may get different amounts.
GET: ~ratings~, one number per child.
RET: The smallest total number of sweets.
WHY: 1, 2, 1, 2, 1 is enough. The two children with a 2 have equal ratings, so nothing is required between them.
EX: ratings = [1,0,2] => 5 :: 2, 1, 2. Both outer children have a higher rating than the middle one.
MAX: 1 to 20,000 children.

### 1899
You get groups of three numbers and a target group. You may take two groups and replace one of them by the **larger number at each place**. For example, [2,5,3] and [1,7,5] become [2,7,5]. Can you get exactly the target group in this way?
- You may do this as often as you like, or not at all.
GET: ~triplets~, a list of [a, b, c], and ~target~.
RET: ~true~ or ~false~.
WHY: [2,5,3] and [1,7,5] give [2,7,5]. The group with the 8 cannot be used, because the 8 is already too large.
EX: triplets = [[3,4,5],[4,5,6]], target = [3,2,5] => false :: The 2 in the middle cannot be reached. All numbers there are larger, and numbers never get smaller.
MAX: Up to 100,000 groups.

### 406
People stood in a line and then got mixed up. Each one knows two things: [h, k] means "I am h tall, and **k people in front of me are at least as tall as I am**". Put the line back in the right order.
- There is always a solution.
GET: ~people~, a list of [height, count] in any order.
RET: The list in the right order.
WHY: Look at [4,4]: in front of it stand 5, 7, 5 and 6, and all four are taller than 4. So it fits.
EX: people = [[7,1],[7,0]] => [[7,0],[7,1]] :: Equally tall counts too. So the one with 1 stands behind the other.
MAX: 1 to 2,000 people.

### activity-selection
You get activities with a start and an end time. You can do only **one at a time**. How many can you do at most?
- The next one must start **after** the last one has ended. The same time is not enough here.
GET: ~start~ and ~end~, two arrays of the same length.
RET: The largest number of activities.
WHY: 1 to 2, 3 to 4, 5 to 7 and 8 to 9. The long one from 0 to 6 would block three others.
EX: start = [1,2], end = [2,3] => 1 :: The second one starts exactly when the first one ends. That does not count here.
MAX: Sorting is fast enough. Trying all combinations is not.

### fractional-knapsack
You have a bag that can carry only a certain weight, and items with a value and a weight. Fill the bag so that the value is as large as possible. You may take **a part of an item**, for example half of it. It is then worth half as much.
GET: ~values~, ~weights~ and ~capacity~, the weight that the bag can carry.
RET: The largest value, as a decimal number.
WHY: Take the first two items completely: value 160, weight 30. Then 20 of the 30 of the third one: 80. Together 240.
EX: values = [10], weights = [5], capacity = 10 => 10.0 :: Everything fits, and there is room left.
MAX: Sorting is all you need: O(n log n).

### job-sequencing
You get jobs. Each one takes **exactly one day**, has a **deadline** and brings a **profit** if it is done by then. You can do only one job per day. Choose jobs so that the profit is as large as possible.
- A deadline of 2 means: on day 1 or on day 2.
GET: ~jobs~, a list of [deadline, profit].
RET: [number of jobs, total profit].
WHY: The jobs with 100 and 27 take days 1 and 2, and the one with 15 takes day 3. Together 142.
EX: jobs = [[1,10],[1,20]] => [1,20] :: Both must be done on day 1. Take the one that brings more.
MAX: Can be up to 100,000 jobs.

### minimum-platforms
You get the arrival and departure times of all trains at a station on one day. No train may have to wait outside. How many **platforms** does the station need at least?
- The times are written like 940 for 9:40.
- If one train arrives in the same minute in which another one leaves, they need **two** platforms.
GET: ~arrive~ and ~leave~, two arrays of the same length.
RET: The smallest number of platforms.
WHY: From 11:00 to 11:20 three trains are there: the one from 9:40, the one from 9:50 and the one from 11:00.
EX: arrive = [900,930], leave = [930,1000] => 2 :: The second train arrives in the minute in which the first one leaves.
MAX: Can be up to 50,000 trains.

### huffman
Give each letter a code of 0 and 1, so that a text gets **as short as possible**. Letters that appear often get short codes, rare ones get long codes.
- No code may be the **beginning of another code**. Otherwise you could not tell where a letter ends.
GET: ~letters~, all different letters, and ~counts~, how often each one appears.
RET: One code per letter.
WHY: The f appears 45 times and gets only one digit: 0. The a appears 5 times and gets four digits.
EX: letters = "ab", counts = [1,2] => {a:0, b:1} :: Two letters, so one digit each is enough.
MAX: O(n log n) for n different letters.
`);
