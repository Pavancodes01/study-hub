questions(String.raw`
### 704
You get an array of different numbers, sorted from small to big. Find the target and return its place. Return -1 if it is not there.
- You must do it in O(log n), so you may not look at every number.
GET: ~nums~, a sorted array, and ~target~.
RET: The place of the target, counted from 0, or -1.
WHY: The 9 stands at place 4.
EX: nums = [-1,0,3,5,9,12], target = 2 => -1 :: 2 would stand between 0 and 3, but it is not in the array.
MAX: 1 to 10,000 numbers.

### 278
Your product has versions 1 to ~n~. At some version a bug came in, and **all later versions are bad too**. Find the first bad version.
You can call ~isBadVersion(v)~, which tells you if version v is bad. Each call is expensive, so call it as rarely as possible.
GET: ~n~, the number of versions, and the method ~isBadVersion~.
RET: The number of the first bad version.
WHY: Versions 1 to 3 are good, 4 and 5 are bad. So 4 is the first bad one.
EX: n = 4, first bad version = 4 => 4 :: Only the very last version is bad.
MAX: n can be about 2 billion. Testing one after another would take far too long.

### 35
You get a sorted array of different numbers and a target. Return the place of the target. If it is not there, return the place **where it would have to be inserted** so that the array stays sorted.
- It must work in O(log n).
GET: ~nums~, a sorted array, and ~target~.
RET: The place, counted from 0.
WHY: The 2 is not there. It belongs between 1 and 3, so at place 1.
EX: nums = [1,3,5,6], target = 7 => 4 :: 7 is larger than everything, so it goes to the end.
MAX: 1 to 10,000 numbers.

### 374
I think of a number from 1 to ~n~, and you guess. After each guess you call ~guess(num)~ and get an answer: **-1** means my number is smaller, **1** means it is larger, and **0** means you are right.
GET: ~n~ and the method ~guess~.
RET: The number I picked.
WHY: The picked number is 6, and ~guess(6)~ returns 0.
EX: n = 6, picked number = 6 => 6 :: The picked number may be the largest one.
MAX: n can be about 2 billion, so guessing 1, 2, 3 and so on takes too long.

### 34
You get a sorted array in which numbers can **repeat**. Find the first and the last place of the target.
- Return [-1, -1] if the target is not there.
- It must work in O(log n), even if the target fills half of the array.
GET: ~nums~, a sorted array, and ~target~.
RET: [first place, last place].
WHY: The 8 stands at places 3 and 4.
EX: nums = [5,7,7,8,8,10], target = 6 => [-1,-1] :: There is no 6.
MAX: 0 to 100,000 numbers.

### 33
A sorted array of different numbers was **rotated**: some numbers from the front were cut off and put at the end. So [0,1,2,4,5,6,7] may have become [4,5,6,7,0,1,2]. You do not know where it was cut.
Find the place of the target, or return -1.
- It must work in O(log n), although the array is not sorted as a whole.
GET: ~nums~, the rotated array, and ~target~.
RET: The place of the target, or -1.
WHY: The 0 stands at place 4.
EX: nums = [4,5,6,7,0,1,2], target = 3 => -1 :: 3 would belong between 2 and 4, but it is not there.
MAX: 1 to 5,000 numbers.

### 81
The same as "Search in Rotated Sorted Array", but now numbers can **repeat**. A sorted array was cut at an unknown place and the front part was put at the end. Is the target in it?
- You only need yes or no, not the place.
GET: ~nums~, the rotated array with repeats, and ~target~.
RET: ~true~ or ~false~.
WHY: The 0 is there, even twice.
EX: nums = [2,5,6,0,0,1,2], target = 3 => false :: There is no 3.
MAX: 1 to 5,000 numbers. With many equal numbers, some steps can only rule out one place.

### 153
A sorted array of different numbers was rotated: the front part was cut off and put at the end. Find the **smallest** number.
- It must work in O(log n).
- The array may also be rotated by zero places. Then it is still sorted.
GET: ~nums~, the rotated array.
RET: The smallest number (the value, not the place).
WHY: The original was [0,1,2,4,5,6,7]. The smallest number is 0.
EX: nums = [11,13,15,17] => 11 :: This array is not rotated at all.
MAX: 1 to 5,000 numbers.

### 162
A peak is a number that is **larger than both neighbours**. Find any peak and return its place.
- Imagine something infinitely small before the first and after the last place. So the ends can be peaks too.
- Two neighbours are never equal. If there are several peaks, any one is right.
- It must work in O(log n).
GET: ~nums~, an array of numbers.
RET: The place of a peak.
WHY: At place 5 stands 6, larger than 5 and 4. Place 1 (the 2 between two 1s) would also be right.
EX: nums = [1,2,3] => 2 :: The numbers only go up, so the last one is the peak.
MAX: 1 to 1,000 numbers.

### 74
You get a table of numbers. Each row is sorted from left to right, and the first number of a row is **larger than the last number of the row above**. Is the target in the table?
- So if you read row after row, you see one long sorted list.
GET: ~matrix~, the table, and ~target~.
RET: ~true~ or ~false~.
WHY: The 3 is the second number of the first row.
EX: matrix = [[1,3],[10,11]], target = 5 => false :: 5 would have to be between 3 and 10.
MAX: Up to 100 rows and 100 columns. O(log(m × n)) is asked for.

### 240
You get a table of numbers. Each row is sorted from left to right and each column from top to bottom. Is the target in the table?
- Unlike the easier version, a row may start with a number that is **smaller** than the end of the row above.
GET: ~matrix~, the table, and ~target~.
RET: ~true~ or ~false~.
WHY: The 5 is in the second row, second column.
EX: matrix = [[1,4],[2,5]], target = 3 => false :: The table has 1, 2, 4 and 5, but no 3.
MAX: Up to 300 rows and 300 columns.

### 1901
You get a table of numbers. A peak is a cell that is **larger than its neighbours** above, below, left and right. Return the row and the column of any peak.
- Outside the table you can imagine -1 everywhere.
- Two neighbours are never equal, so there is always a peak.
- Looking at every cell is too slow: O(m log n) or O(n log m) is asked for.
GET: ~mat~, the table.
RET: [row, column] of a peak, counted from 0.
WHY: The 30 in the middle is larger than 20, 21, 14 and 16. The 32 in the corner would be right as well.
EX: mat = [[5]] => [0,0] :: A single cell has no neighbours, so it is a peak.
MAX: Up to 500 rows and 500 columns.

### 875
Koko loves bananas. There are several piles, and the guards come back in ~h~ hours. She chooses a speed of ~k~ bananas per hour. Each hour she picks one pile and eats k bananas from it. If the pile has fewer, she eats all of it and does **not** start another one in that hour.
What is the slowest speed at which she finishes everything in time?
GET: ~piles~, the sizes of the piles, and ~h~, the hours.
RET: The smallest speed k.
WHY: At speed 4 the piles take 1, 2, 2 and 3 hours, together 8. At speed 3 it would be 1 + 2 + 3 + 4 = 10 hours.
EX: piles = [30,11,23], h = 3 => 30 :: 3 piles in 3 hours: each pile must be done in one hour, so she needs the size of the largest.
MAX: Up to 10,000 piles with up to 1 billion bananas. h is at least the number of piles.

### 1011
Packages on a belt must be shipped within ~days~ days. Each day the ship is loaded with packages **in the given order** until the next one would be too heavy. What is the smallest weight the ship must be able to carry?
- You may not change the order, and you may not split a package.
GET: ~weights~, the package weights, and ~days~.
RET: The smallest capacity.
WHY: With 15 the days are 1+2+3+4+5, 6+7, 8, 9 and 10. That is exactly 5 days. With 14 the first day ends earlier and 5 days are not enough.
EX: weights = [3,2,2,4,1,4], days = 3 => 6 :: The days are 3+2, 2+4 and 1+4.
MAX: 1 to 50,000 packages, each up to 500 heavy.

### 1482
Flowers stand in a row. Flower i blooms on day ~bloomDay[i]~. For one bouquet you need ~k~ blooming flowers that stand **directly next to each other**. You want to make ~m~ bouquets. What is the first day on which that is possible?
- Each flower can be used only once.
- Return -1 if it is never possible.
GET: ~bloomDay~, ~m~ (bouquets) and ~k~ (flowers per bouquet).
RET: The first possible day, or -1.
WHY: One flower per bouquet. On day 3 the flowers with 1, 3 and 2 bloom, and that is 3 bouquets.
EX: bloomDay = [1,10,3,10,2], m = 3, k = 2 => -1 :: 3 bouquets of 2 flowers need 6 flowers, but there are only 5.
MAX: 1 to 100,000 flowers, days up to 1 billion.

### 410
Cut an array into ~k~ parts without changing the order. Each part has a sum. Make the **largest** of these sums as small as possible and return it.
- Every part must have at least one number.
GET: ~nums~, an array of numbers that are not negative, and ~k~.
RET: The smallest possible value of the largest sum.
WHY: 7 + 2 + 5 = 14 and 10 + 8 = 18. The larger one is 18. Every other cut is worse, for example 7 and 25.
EX: nums = [1,2,3,4,5], k = 2 => 9 :: 1 + 2 + 3 = 6 and 4 + 5 = 9.
MAX: 1 to 1,000 numbers and up to 50 parts.

### 1818
You get two arrays of the same length. The cost is the sum of all differences: |nums1[0] - nums2[0]| + |nums1[1] - nums2[1]| and so on.
You may replace **at most one** number of ~nums1~ by **another number of ~nums1~**. What is the smallest cost?
- The result can be very large. Return the rest after dividing it by 1,000,000,007.
GET: ~nums1~ and ~nums2~.
RET: The smallest cost, modulo 1,000,000,007.
WHY: At first it costs 1 + 4 + 0 = 5. Replace the 7 by a 1 or a 5, and the 4 becomes a 2. That makes 3.
EX: nums1 = [2,4], nums2 = [2,4] => 0 :: Everything is equal already.
MAX: 1 to 100,000 numbers in each array.

### 4
You get two **sorted** arrays. Find the median of all numbers together. The median is the number in the middle when everything is sorted. With an even count it is the average of the two middle numbers.
- It must work in O(log(m + n)). Merging both arrays completely is too slow for this task.
GET: The two sorted arrays. One of them may be empty.
RET: The median, as a decimal number.
WHY: Together there are 11 numbers: 1, 3, 7, 8, 9, **11**, 15, 18, 19, 21, 25. The 6th one is in the middle.
EX: a = [1,2], b = [3,4] => 2.5 :: Four numbers, so the average of 2 and 3.
MAX: Each array has 0 to 1,000 numbers, and at least one number exists.

### aggressive-cows
Stalls stand along a line at given positions. Put a number of cows into them, at most one per stall. The cows fight when they stand too close, so make the **smallest distance** between any two cows as large as possible.
GET: ~stalls~, the positions, and ~cows~, the number of cows.
RET: The largest possible smallest distance.
WHY: Cows at 1, 4 and 8 have the distances 3 and 4. The smaller one is 3. A smallest distance of 4 is not possible for 3 cows here.
EX: stalls = [1,5], cows = 2 => 4 :: Two cows, two stalls, so the distance is 5 - 1.
MAX: Up to 100,000 stalls, positions up to 1 billion. There are at least 2 cows and enough stalls.

### allocate-books
Books stand in a row, and you know the number of pages of each. Give all books to students. Each student gets **at least one** book, and only books that stand **next to each other**. Make the largest number of pages that one student has to read as small as possible.
GET: ~pages~, the pages of each book, and ~students~.
RET: The smallest possible value of the largest page count.
WHY: 12 + 34 + 67 = 113 for the first student and 90 for the second. Every other cut gives more, for example 46 and 157.
EX: pages = [10,20,30], students = 3 => 30 :: One book each, so the thickest book decides.
MAX: Up to 100,000 books.
`);
