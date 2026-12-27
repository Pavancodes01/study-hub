questions(String.raw`
### 26
You get an array of numbers that is already **sorted** from small to big. Some numbers appear more than once.
Change the array **in place** so that each different number appears only once, at the front, in the same order. Then return how many different numbers there are. Call this count ~k~.
- Only the first ~k~ places count. What stands after them does not matter.
- Do not create a second array.
GET: ~nums~, a sorted array of numbers.
RET: ~k~, the count of different numbers. The first ~k~ places of ~nums~ hold those numbers.
WHY: The different numbers are 1, 2 and 3, so k is 3 and the array starts with 1, 2, 3.
EX: nums = [7,7,7] => 1 :: Only one different number exists. The array starts with 7, the other two places are ignored.
MAX: 1 to 30,000 numbers, each from -100 to 100.

### 167
You get a **sorted** array of numbers and a target. Exactly one pair of numbers in the array adds up to the target. Find that pair.
Return the two **positions**, and count positions **from 1**, not from 0.
- You may not use the same position twice.
- There is always exactly one answer.
- Use only constant extra memory: no map, no second array.
GET: ~numbers~, sorted from small to big, and ~target~.
RET: The two positions, smaller one first, counted from 1.
WHY: 4 + 5 = 9. The 4 is the 3rd number and the 5 is the 4th, so the answer is [3, 4].
EX: numbers = [2,2,8], target = 4 => [1,2] :: The value 2 is used twice, but from two different positions. That is allowed.
MAX: 2 to 30,000 numbers, each from -1000 to 1000.

### 283
You get an array of numbers, some of them zero. Move all zeroes to the **end**. The other numbers must keep the order they had before.
- Work in place: change the array itself and do not make a copy.
- Try to write as few times as possible.
GET: ~nums~, an array of numbers.
RET: Nothing. The array itself is changed.
WHY: 1, 3 and 12 keep their order and move to the front. The two zeroes go to the end.
EX: nums = [0,0,5] => [5,0,0] :: One number that is not zero moves to the front, both zeroes follow.
MAX: 1 to 10,000 numbers.

### 344
You get a text as an array of single characters. Turn it around, so that the last character becomes the first.
- Change the array itself. Only constant extra memory is allowed.
GET: ~s~, an array of characters.
RET: Nothing. The array itself is reversed.
WHY: "hello" read from the back is "olleh".
EX: s = ["a","b"] => ["b","a"] :: With two characters, one swap is all it takes.
MAX: 1 to 100,000 characters.

### 11
You get the heights of vertical walls that stand side by side, one step apart. Choose **two walls** and fill the space between them with water. How much water can they hold at most?
The water can only be as high as the **shorter** of the two walls. So the amount is: shorter height × distance between the walls.
- The walls between the two you choose do not matter. They take no space.
- You cannot tilt the container.
GET: ~height~, where ~height[i]~ is the height of the wall at position i.
RET: The largest amount of water that two walls can hold.
WHY: Take the 8 at position 1 and the 7 at position 8. The shorter one is 7 and the distance is 7, so 7 × 7 = 49.
EX: height = [1,1] => 1 :: Height 1, distance 1. There is no other pair.
MAX: 2 to 100,000 walls, each up to 10,000 high.

### 125
A palindrome reads the same from the front and from the back. Check if a text is a palindrome when you look **only at letters and digits** and treat big and small letters as the same.
- Skip spaces, commas and all other signs.
- An empty text counts as a palindrome.
GET: ~s~, a text.
RET: ~true~ if it is a palindrome, else ~false~.
WHY: Without spaces it is "raceacar". Read from the back it is "racaecar". The 4th letters differ, so the answer is false.
EX: s = "A man, a plan, a canal: Panama" => true :: Only letters, all small: "amanaplanacanalpanama". It reads the same from both sides.
MAX: 1 to 200,000 characters.

### 977
You get an array sorted from small to big. It may contain **negative** numbers. Square every number and return the squares, again sorted from small to big.
- The difficulty: a square of a negative number is positive, so (-4)² = 16 is bigger than 3² = 9. Squaring alone destroys the order.
- Try to do it in one pass instead of sorting again.
GET: ~nums~, a sorted array of numbers.
RET: A new array with all squares, sorted.
WHY: The squares are 16, 1, 0, 9, 100. Sorted, that is 0, 1, 9, 16, 100.
EX: nums = [-3,-2,-1] => [1,4,9] :: All numbers are negative, so the order of the squares is exactly turned around.
MAX: 1 to 10,000 numbers, each from -10,000 to 10,000.

### 27
You get an array and a value ~val~. Remove every number equal to ~val~ **in place** and return how many numbers are left. Call this count ~k~.
- The first ~k~ places must hold the numbers that stay. Their order does not matter.
- What stands after the first ~k~ places does not matter.
GET: ~nums~, an array of numbers, and ~val~, the value to remove.
RET: ~k~, how many numbers are not equal to ~val~.
WHY: Both 3s are removed. Two numbers are left (2 and 2), so k = 2.
EX: nums = [4,4], val = 4 => 0 :: Everything is removed, nothing is left.
MAX: 0 to 100 numbers.

### 15
You get an array of numbers. Find all groups of **three** numbers that add up to **0**.
- The three numbers must come from three different positions.
- The result may not contain the same group twice. [-1,0,1] and [0,1,-1] are the same group.
- The order of the groups, and the order inside a group, does not matter.
GET: ~nums~, an array of numbers in any order.
RET: A list of all different triplets with sum 0. It may be empty.
WHY: -1 + -1 + 2 = 0 and -1 + 0 + 1 = 0. The -1 appears twice in the array, but [-1,0,1] is listed only once.
EX: nums = [0,0,0,0] => [[0,0,0]] :: Many choices of positions give 0 + 0 + 0, but it is the same group each time.
MAX: 3 to 3,000 numbers. Trying all triplets would be billions of steps, trying all pairs is fine.

### 75
You get an array with only three values: 0, 1 and 2. They stand for the colours red, white and blue. Sort the array so that all 0s come first, then all 1s, then all 2s.
- Do not use the sort method of the library.
- Work in place. The best solution passes over the array only once.
GET: ~nums~, an array that holds only 0, 1 and 2.
RET: Nothing. The array itself is sorted.
WHY: There are two of each colour, so the result is 0, 0, 1, 1, 2, 2.
EX: nums = [2,0,1] => [0,1,2] :: One of each colour.
MAX: 1 to 300 numbers.

### 2161
You get an array and a pivot value that is in the array. Rearrange the numbers into three groups: first all numbers **smaller** than the pivot, then all numbers **equal** to it, then all **bigger** ones.
- Inside the smaller group and inside the bigger group, the numbers must keep the order they had before.
GET: ~nums~, an array of numbers, and ~pivot~.
RET: The rearranged array.
WHY: Smaller than 10 in the old order: 9, 5, 3. Equal: 10, 10. Bigger in the old order: 12, 14.
EX: nums = [-3,4,3,2], pivot = 2 => [-3,2,4,3] :: -3 is smaller. 4 and 3 are bigger and keep their order, so 4 stays before 3.
MAX: 1 to 100,000 numbers.

### 88
You get two arrays that are both **sorted**. Merge the second one into the first, so that the first array holds all numbers in sorted order.
~nums1~ has room for everything: its first ~m~ places are real numbers and its last ~n~ places are zeros that only keep space free.
- Return nothing. The result must stand in ~nums1~ itself.
GET: ~nums1~ with length m + n, the count ~m~, ~nums2~ and its length ~n~.
RET: Nothing. ~nums1~ is changed.
WHY: The real numbers are 1, 2, 3 and 2, 5, 6. Merged and sorted: 1, 2, 2, 3, 5, 6.
EX: nums1 = [0], m = 0, nums2 = [1], n = 1 => [1] :: ~nums1~ has no real number, the 0 is only free space. So the result is just ~nums2~.
MAX: Together up to 200 numbers. A solution in O(m + n) is asked for.

### 42
You get the heights of bars that stand side by side, each one step wide. It rains. How much water stays **between the bars**?
Above each bar, water rises until it runs over the lower side. So the water on one bar is: the smaller of (highest bar to its left, highest bar to its right) minus its own height.
- Water at the two ends runs off.
GET: ~height~, the bar heights from left to right.
RET: The total units of water that stay.
WHY: The walls are 4 on the left and 5 on the right, so water rises to 4. Over the bars 2, 0, 3, 2 that gives 2 + 4 + 1 + 2 = 9.
EX: height = [1,2,3] => 0 :: The bars only go up. Nothing on the left can hold the water.
MAX: 1 to 20,000 bars, each up to 100,000 high.

### 845
A mountain is a stretch of neighbours that first goes **strictly up** and then **strictly down**. It needs at least 3 numbers: something on the way up, a top, and something on the way down.
Find the length of the longest mountain in the array.
- Two equal neighbours break a mountain.
- Return 0 if there is no mountain.
GET: ~arr~, an array of numbers.
RET: The length of the longest mountain, or 0.
WHY: 1, 4, 7, 3, 2 goes up to 7 and down again. That is 5 numbers.
EX: arr = [2,2,2] => 0 :: Nothing goes up or down, so there is no mountain.
MAX: 1 to 10,000 numbers.

### 443
Shorten an array of characters. Each run of the same character becomes the character followed by the length of the run. A run of length 1 is written without a number.
Write the result into the **same array** and return its new length.
- A length of 10 or more is written digit by digit: 12 becomes '1', '2'.
- Use only constant extra memory.
GET: ~chars~, an array of characters.
RET: The length of the shortened text. It stands at the start of ~chars~.
WHY: "aabbccc" becomes "a2b2c3", and that has 6 characters.
EX: chars = ["a","b","b","b","b","b","b","b","b","b","b","b","b"] => 4 :: One a and twelve b become "ab12". The 12 takes two places.
MAX: 1 to 2,000 characters.
`);
