questions(String.raw`
### bubble-sort
Sort an array from small to big with **bubble sort**. The rule: walk through the array and compare each number with its right neighbour. If they are in the wrong order, swap them. Repeat this until nothing is swapped any more.
- After each walk, the largest number of the rest has moved to its final place at the end, like a bubble that rises.
- Stop early if a walk makes no swap.
GET: ~arr~, an array of numbers.
RET: The sorted array.
WHY: The first walk turns 5, 1, 4, 2, 8 into 1, 4, 2, 5, 8. The second walk swaps 4 and 2, and it is sorted.
EX: arr = [3,2,1] => [1,2,3] :: The worst case: every pair is in the wrong order.
MAX: Only good for small arrays. With 10,000 numbers it can already need 100 million steps.

### selection-sort
Sort an array from small to big with **selection sort**. The rule: find the smallest number of the unsorted rest and swap it to the front of that rest. Then go on with a rest that is one shorter.
- There is at most one swap per round.
GET: ~arr~, an array of numbers.
RET: The sorted array.
WHY: The smallest number is 11, it swaps with 64. Then 12 is the smallest of the rest, then 22, then 25.
EX: arr = [2,1] => [1,2] :: One round is enough.
MAX: Only good for small arrays. It always compares everything, even if the array is already sorted.

### insertion-sort
Sort an array from small to big with **insertion sort**, the way you sort cards in your hand: take the next number and push it to the left until it stands at its right place among the ones already sorted.
GET: ~arr~, an array of numbers.
RET: The sorted array.
WHY: 4, then 3 goes before it, 5 stays, 1 goes to the very front, and 2 goes behind the 1.
EX: arr = [1,2,3] => [1,2,3] :: Already sorted: nothing has to be moved. This is where insertion sort is fastest.
MAX: Good for small arrays, or for arrays that are almost sorted.

### merge-sort
Sort an array from small to big with **merge sort**. The rule: cut the array in half, sort both halves in the same way, and then merge the two sorted halves into one.
- An array with one number is already sorted. There the cutting ends.
- Equal numbers keep their order. That is called stable.
GET: ~arr~, an array of numbers.
RET: The sorted array.
WHY: The halves 4, 1, 5 and 2, 6, 3 become 1, 4, 5 and 2, 3, 6. Merged: 1, 2, 3, 4, 5, 6.
EX: arr = [2,1,2] => [1,2,2] :: Equal numbers are no problem.
MAX: O(n log n) in every case, so also good for millions of numbers. It needs a second array as working space.

### quick-sort
Sort an array from small to big with **quick sort**. The rule: choose one number as the pivot. Put everything smaller before it and everything larger behind it. The pivot is now at its final place. Do the same with the part before it and the part behind it.
GET: ~arr~, an array of numbers.
RET: The sorted array.
WHY: With 2 as the pivot, the 1 goes before it and 4, 3, 5 behind it. The two parts are then sorted in the same way.
EX: arr = [2,2,1] => [1,2,2] :: Numbers that are equal to the pivot must not cause trouble.
MAX: O(n log n) on average, but O(n²) if the pivot is always the smallest or the largest number.

### heap-sort
Sort an array from small to big with **heap sort**. The rule: turn the array into a max-heap, so the largest number is at the front. Swap it with the last place and make the heap one smaller. Repair the heap and repeat.
- It works in place and needs no second array.
GET: ~arr~, an array of numbers.
RET: The sorted array.
WHY: The heap brings 10 to the front first, and it goes to the last place. Then 5, 4, 3 and 1 follow.
EX: arr = [1,1] => [1,1] :: Two equal numbers, nothing changes.
MAX: O(n log n) in every case, with constant extra memory.

### counting-sort
Sort whole numbers **without comparing them**. The rule: count how often each value appears. Then write each value as often as it was counted, from the smallest to the largest.
- It only makes sense when the values lie in a small range.
GET: ~arr~, an array of whole numbers that are not negative.
RET: The sorted array.
WHY: The counts are: 1 once, 2 twice, 3 twice, 4 once, 8 once. Written out: 1, 2, 2, 3, 3, 4, 8.
EX: arr = [1,0,1] => [0,1,1] :: One 0 and two 1s.
MAX: O(n + k), where k is the largest value. With values up to a billion the counting array would be far too large.

### radix-sort
Sort whole numbers **digit by digit**. The rule: first sort by the ones, then by the tens, then by the hundreds, and so on. Each round must keep the order of numbers with the same digit.
GET: ~arr~, an array of whole numbers that are not negative.
RET: The sorted array.
WHY: By ones: 170, 90, 802, 2, 24, 45, 75, 66. Then by tens and by hundreds, and the array is sorted.
EX: arr = [9,10,1] => [1,9,10] :: 9 and 1 have no tens. They count as 0 there and come before the 10.
MAX: One round per digit. Good for many numbers with few digits.

### bucket-sort
Sort decimal numbers between 0 and 1 that are **spread evenly**. The rule: make n buckets. Put each number into the bucket for its size, sort each small bucket, and then empty all buckets in order.
GET: ~arr~, an array of decimal numbers from 0 up to, but not including, 1.
RET: The sorted array.
WHY: 0.17 and 0.26 land in early buckets, 0.72 and 0.78 share a late one. Each bucket has only a few numbers to sort.
EX: arr = [0.5,0.1] => [0.1,0.5] :: Two numbers in two different buckets.
MAX: O(n) on average. If all numbers fall into the same bucket, it is as slow as the sort used inside.
`);
