questions(String.raw`
### 56
You get a list of intervals. Each interval has a start and an end, like [2,6]. If two intervals **overlap**, join them into one. Return the intervals that are left, without any overlap.
- Touching counts as overlap: [1,4] and [4,5] become [1,5].
- The list is not sorted.
GET: ~intervals~, a list of [start, end].
RET: The joined intervals.
WHY: [1,3] and [2,6] share the part from 2 to 3, so they become [1,6]. The other two touch nothing.
EX: intervals = [[1,4],[2,3]] => [[1,4]] :: [2,3] lies completely inside [1,4].
MAX: 1 to 10,000 intervals.

### 57
You get a list of intervals that is **sorted by start** and has no overlaps. One new interval is added. Return the list so that it is still sorted and has no overlaps. Join intervals if you have to.
- Touching intervals are joined too.
GET: ~intervals~, the sorted list, and ~newInterval~.
RET: The new list.
WHY: [4,8] overlaps with [3,5], [6,7] and [8,10]. Together they become [3,10].
EX: intervals = [], newInterval = [5,7] => [[5,7]] :: The list is empty, so the new interval is the whole answer.
MAX: 0 to 10,000 intervals.

### 253
You get the start and end times of meetings. Two meetings that run at the same time need two rooms. How many rooms do you need **at least**?
- When one meeting ends at 10 and another starts at 10, they can use the same room.
GET: ~intervals~, a list of [start, end].
RET: The smallest number of rooms.
WHY: The meeting from 0 to 30 blocks one room. The other two do not overlap with each other, so they share a second room.
EX: intervals = [[7,10],[2,4]] => 1 :: The two meetings do not overlap.
MAX: 1 to 10,000 meetings.

### 252
You get the start and end times of meetings. Can **one person** attend all of them? That works only if no two meetings overlap.
- One meeting may start exactly when another one ends.
GET: ~intervals~, a list of [start, end].
RET: ~true~ if no meetings overlap, else ~false~.
WHY: The meeting from 0 to 30 is still running when the one at 5 starts.
EX: intervals = [[7,10],[2,4]] => true :: The first ends at 4, the next starts at 7.
MAX: 0 to 10,000 meetings.

### 986
Two people each have a list of time intervals. Both lists are sorted and have no overlaps inside. Find all times that are in **both** lists.
- The result can be a single point: [0,5] and [5,8] share [5,5].
GET: The two lists of [start, end].
RET: The list of all shared parts, in order.
WHY: [0,2] and [1,5] share [1,2]. [5,10] and [1,5] share only the point [5,5]. And so on.
EX: A = [[1,3],[5,9]], B = [] => [] :: The second list is empty, so nothing is shared.
MAX: 0 to 1,000 intervals in each list.

### merge-interval-lists
You get two lists of intervals. Each list is sorted and has no overlaps inside. Join both lists into **one** sorted list without overlaps.
- Intervals that touch are joined too.
GET: The two sorted lists of [start, end].
RET: One sorted list without overlaps.
WHY: [1,5] and [2,6] become [1,6]. [8,10], [10,14], [11,20] and [16,18] hang together and become [8,20].
EX: a = [[1,2]], b = [[3,4]] => [[1,2],[3,4]] :: Nothing touches, so both stay as they are.
MAX: Both lists are already sorted, so one walk through them is enough.

### 759
You get the working times of several employees. Each employee has a sorted list of intervals without overlaps. Find all times when **everybody is free**.
- Only look at the time between the first start and the last end. The endless time before and after does not count.
- Leave out parts of length 0.
GET: ~schedule~, one list of [start, end] per employee.
RET: The shared free times, sorted.
WHY: Work goes on from 1 to 3 and from 4 to 10. Between 3 and 4 nobody works.
EX: schedule = [[[1,3],[6,7]],[[2,4]],[[2,5],[9,12]]] => [[5,6],[7,9]] :: Somebody works from 1 to 5, from 6 to 7 and from 9 to 12. The gaps are the answer.
MAX: Up to 50 employees with up to 50 intervals each.

### 452
Balloons hang on a wall. Each one covers a part of the x-axis from ~start~ to ~end~. An arrow is shot straight up at some x and bursts **every balloon** that covers this x.
How many arrows do you need at least to burst all balloons?
- An arrow at the very edge of a balloon bursts it too.
GET: ~points~, a list of [start, end].
RET: The smallest number of arrows.
WHY: An arrow at x = 6 hits [2,8] and [1,6]. An arrow at x = 11 hits [10,16] and [7,12].
EX: points = [[1,2],[3,4],[5,6]] => 3 :: No two balloons share a place, so each needs its own arrow.
MAX: 1 to 100,000 balloons.

### 435
You get a list of intervals. Remove **as few as possible** so that no two of the rest overlap. Return how many you have to remove.
- Touching is allowed: [1,2] and [2,3] do not overlap.
GET: ~intervals~, a list of [start, end].
RET: The smallest number of intervals to remove.
WHY: Without [1,3] the others stand one after another: [1,2], [2,3], [3,4].
EX: intervals = [[1,2],[1,2],[1,2]] => 2 :: All three are the same, so only one may stay.
MAX: 1 to 100,000 intervals.

### 1288
An interval is **covered** if another interval of the list contains it completely. Remove all covered intervals and return how many are left.
- [a,b] is covered by [c,d] if c ≤ a and b ≤ d.
GET: ~intervals~, a list of different [start, end] pairs.
RET: The number of intervals that are left.
WHY: [3,6] lies inside [2,8] and is removed. [1,4] starts before 2, so it stays. Two are left.
EX: intervals = [[1,4],[2,3]] => 1 :: [2,3] lies inside [1,4].
MAX: 1 to 1,000 intervals.

### 436
For each interval, find its **right neighbour**: the interval that starts at the end of this one or later. If there are several, take the one with the **smallest start**.
- Return places in the list, not the intervals themselves. Use -1 if there is none.
- All starts are different. An interval may be its own neighbour if its start and end are equal.
GET: ~intervals~, a list of [start, end].
RET: One place per interval, or -1.
WHY: Nothing starts at 4 or later, so [3,4] gets -1. For [2,3] the start must be at least 3: that is place 0. For [1,2] it is place 1.
EX: intervals = [[1,2]] => [-1] :: There is no other interval.
MAX: 1 to 20,000 intervals.

### 715
Write a class that remembers which numbers are **tracked**. It works with half-open ranges [left, right): ~left~ is included, ~right~ is not.
~addRange~ starts to track a range, ~removeRange~ stops it, and ~queryRange~ tells if **every** number of a range is tracked.
- New ranges can overlap with old ones. Removing can cut an old range into two.
GET: The calls ~addRange(left, right)~, ~removeRange(left, right)~ and ~queryRange(left, right)~.
RET: ~queryRange~ returns ~true~ or ~false~. The others return nothing.
WHY: After the calls, 10 to 14 and 16 to 20 are tracked. [10,14) is complete, in [13,15) the 14 is missing, and [16,17) is complete.
EX: add(1,5), query(1,5), query(4,6) => [true,false] :: 1 to 4 are tracked. The second question also asks for the 5, and that is not tracked.
RUN: RangeModule r = new RangeModule(); r.addRange(1, 5); return List.of(r.queryRange(1, 5), r.queryRange(4, 6));
MAX: Up to 10,000 calls, with numbers up to 1 billion. You cannot keep a mark for each number.

### 228
You get a sorted array of different numbers. Write it in short form: numbers that follow each other without a gap become one range.
- A range of several numbers is written "a->b", a single number just "a".
GET: ~nums~, a sorted array without repeats.
RET: A list of texts, in order.
WHY: 0, 1, 2 follow each other, then 4, 5, and the 7 stands alone.
EX: nums = [0,2,3,4,6,8,9] => ["0","2->4","6","8->9"] :: Single numbers and ranges are mixed.
MAX: 0 to 20 numbers.

### 1094
A car drives only in one direction and has a limited number of seats. You get a list of trips. Each trip says how many people get in, where they get in and where they get out. Can the car do **all** trips?
- At a stop, people first get out and then others get in.
GET: ~trips~, a list of [people, from, to], and ~capacity~, the number of seats.
RET: ~true~ if there are never too many people in the car, else ~false~.
WHY: Between 3 and 5 both groups are in the car: 2 + 3 = 5 people, but there are only 4 seats.
EX: trips = [[2,1,5],[3,5,7]], capacity = 3 => true :: At 5 the first two get out before the three get in.
MAX: 1 to 1,000 trips. All places are between 0 and 1,000.
`);
