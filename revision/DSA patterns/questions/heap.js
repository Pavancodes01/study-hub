questions(String.raw`
### 215
Find the ~k~-th largest number in an **unsorted** array. k = 1 means the largest number, k = 2 the second largest.
- Equal numbers count separately. In [5,5,4] the second largest is 5.
- Can you do it without sorting everything?
GET: ~nums~, an array of numbers, and ~k~.
RET: The k-th largest number.
WHY: From large to small: 6, 5, 4, 3, 2, 1. The second one is 5.
EX: nums = [3,2,3,1,2,4,5,5,6], k = 4 => 4 :: From large to small: 6, 5, 5, 4. Both 5s count.
MAX: 1 to 100,000 numbers.

### 703
Numbers come in one after another. After **each** new number, tell which one is the ~k~-th largest **so far**.
- Equal numbers count separately.
GET: ~k~ and some first numbers when the object is created, then calls of ~add(val)~.
RET: ~add~ returns the k-th largest number of all numbers so far.
WHY: Start with 8, 5, 4, 2 and add 3: the third largest is 4. Add 5: it is 5. Add 10: still 5. Add 9: 8. Add 4: still 8.
EX: k = 1, nums = [], add -3, -2, -4 => [-3,-2,-2] :: k = 1 is always the largest number.
RUN: KthLargest h = new KthLargest(1, new int[0]); return List.of(h.add(-3), h.add(-2), h.add(-4));
MAX: Up to 10,000 calls. Sorting again after each call is too much work.

### 347
Find the ~k~ numbers that appear **most often** in an array.
- Their order in the result does not matter.
- There is always exactly one right set of numbers.
- It should be faster than sorting everything, so better than O(n log n).
GET: ~nums~, an array of numbers, and ~k~.
RET: The k most frequent numbers.
WHY: The 1 appears three times, the 2 twice, the 3 once. The top two are 1 and 2.
EX: nums = [4,4,7], k = 1 => [4] :: The 4 appears twice, the 7 once.
MAX: 1 to 100,000 numbers.

### 973
You get points on a map, each with x and y. Find the ~k~ points that are **closest to the middle** (0, 0).
- The distance is √(x² + y²). To compare, you can leave out the root.
- The order of the result does not matter.
GET: ~points~, a list of [x, y], and ~k~.
RET: The k closest points.
WHY: The squared distances are 18, 26 and 20. The two smallest belong to [3,3] and [-2,4].
EX: points = [[1,3],[-2,2]], k = 1 => [[-2,2]] :: 1 + 9 = 10 and 4 + 4 = 8. The second one is closer.
MAX: 1 to 10,000 points.

### 451
Sort the characters of a text by **how often they appear**, the most frequent one first. All equal characters must stand together.
- If two characters appear equally often, their order does not matter.
- Big and small letters are different characters.
GET: ~s~, a text of letters and digits.
RET: The sorted text.
WHY: The e appears twice and comes first. r and t appear once each, in any order.
EX: s = "baa" => "aab" :: Two a, then one b.
MAX: 1 to 500,000 characters.

### 1046
You have stones of different weights. In each turn, take the **two heaviest** stones and smash them together. If they weigh the same, both are gone. If not, the lighter one is gone and the heavier one **loses the weight of the lighter one**.
Repeat this until at most one stone is left. How heavy is it?
- Return 0 if no stone is left.
GET: ~stones~, the weights.
RET: The weight of the last stone, or 0.
WHY: 8 and 7 leave 1. Then 4 and 2 leave 2. Then 2 and 1 leave 1. Then 1 and 1 are gone. One stone with weight 1 is left.
EX: stones = [3,3] => 0 :: Same weight, so both are gone.
MAX: 1 to 30 stones.

### 1167
You have sticks of different lengths. Connect them all to one stick. Connecting two sticks costs **the sum of their lengths**, and the result is a new stick with that length. What is the smallest total cost?
GET: ~sticks~, the lengths.
RET: The smallest total cost.
WHY: First 2 + 3 costs 5. Then 5 + 4 costs 9. Together 14. If you begin with 4 + 3, it is 7 + 9 = 16.
EX: sticks = [5] => 0 :: There is only one stick, so nothing has to be connected.
MAX: 1 to 10,000 sticks.

### 767
Rearrange the letters of a text so that **no two equal letters stand next to each other**.
- Any correct order is fine.
- Return an empty text if it is impossible.
GET: ~s~, a text of small letters.
RET: A rearranged text, or an empty one.
WHY: In "ababac" no letter has an equal neighbour.
EX: s = "aaab" => "" :: Three a need at least two other letters between them, but there is only one.
MAX: 1 to 500 letters.

### 621
A computer has a list of tasks, each marked with a letter. Each task takes one time unit. Between two tasks with the **same letter** there must be at least ~n~ units of other work or of waiting. How long does it take at least to finish everything?
- You may choose the order.
GET: ~tasks~, a list of letters, and ~n~, the pause.
RET: The smallest number of time units, with waiting included.
WHY: A, B, wait, A, B, wait, A, B. That is 8 units.
EX: tasks = ["A","A"], n = 0 => 2 :: No pause is needed.
MAX: 1 to 10,000 tasks, and a pause of up to 100.

### 378
You get a square table. Each **row** is sorted from left to right, and each **column** from top to bottom. Find the ~k~-th smallest number of the whole table.
- Equal numbers count separately.
- Try to use less memory than a list of all numbers.
GET: ~matrix~, the table, and ~k~.
RET: The k-th smallest number.
WHY: In order: 1, 5, 9, 10, 11, 12, 13, 13, 15. The 8th number is 13.
EX: matrix = [[1,2],[1,3]], k = 2 => 1 :: In order: 1, 1, 2, 3. The second 1 counts too.
MAX: Up to 300 rows and columns.

### 632
You get ~k~ sorted lists. Find the **smallest range** [a, b] that contains at least one number **from every list**.
- Smaller means: b - a is smaller. If two ranges are equally long, the one with the smaller start wins.
GET: ~nums~, a list of sorted lists.
RET: [a, b].
WHY: 24 is in the first list, 20 in the second and 22 in the third. The range from 20 to 24 is the shortest one.
EX: nums = [[1,2,3],[1,2,3]] => [1,1] :: Both lists contain the 1, so a range of length 0 is enough.
MAX: Up to 3,500 lists with up to 50 numbers each.

### 295
Numbers come in one after another. At any time you may be asked for the **median**: the number in the middle when all numbers so far are sorted. With an even count, it is the average of the two in the middle.
- ~addNum~ adds a number, ~findMedian~ returns the median.
GET: Calls of ~addNum(num)~ and ~findMedian()~.
RET: ~findMedian~ returns the median as a decimal number.
WHY: 5. Then 5 and 15 give 10. Then 1, 5, 15 give 5. Then 1, 3, 5, 15 give (3 + 5) / 2 = 4.
EX: addNum 2, 2 (findMedian after each) => [2.0,2.0] :: Two equal numbers: (2 + 2) / 2 = 2.
RUN: MedianFinder m = new MedianFinder(); m.addNum(2); double a = m.findMedian(); m.addNum(2); return List.of(a, m.findMedian());
MAX: Up to 50,000 calls. Sorting again after each number is too slow.

### 480
A window of size ~k~ slides over an array from left to right, one place at a time. At each stop, write down the **median** of the numbers in the window: the middle one when they are sorted. If k is even, it is the average of the two in the middle.
GET: ~nums~, an array of numbers, and ~k~.
RET: One median per stop, as decimal numbers.
WHY: The first window 1, 3, -1 is sorted -1, **1**, 3. The next one 3, -1, -3 is sorted -3, **-1**, 3.
EX: nums = [1,2,3], k = 2 => [1.5,2.5] :: k is even, so (1 + 2) / 2 and (2 + 3) / 2.
MAX: 1 to 100,000 numbers.

### 407
You get a map of a landscape: each cell of a table has a height. It rains. How much water stays in the landscape?
Water flows to the four neighbours if they are lower, and it runs off at the **edge** of the map. So a cell holds water only if every way from it to the edge leads over something higher.
GET: ~heightMap~, a table of heights.
RET: The total amount of water that stays.
WHY: The hollows in the middle row (2, 1 and 2) fill up to height 3. That is 1 + 2 + 1 = 4.
EX: heightMap = [[3,3,3],[3,1,3],[3,3,3]] => 2 :: The hollow in the middle fills up from 1 to 3.
MAX: Up to 200 rows and 200 columns.
`);
