section('sorting', 'Sorting Algorithms', {
  intro: 'Interviewers ask how these work, not to replace Arrays.sort. Know the idea, the cost and when each one is a good choice.',
  clues: [['Small or almost sorted input', 'Insertion sort'], ['Always O(n log n), equal items keep their order', 'Merge sort'], ['Fast on average, in place', 'Quick sort'], ['Always O(n log n), in place', 'Heap sort'], ['Whole numbers in a small range', 'Counting sort or radix sort']]
}, String.raw`
### bubble-sort | Bubble Sort | E |
Q: Sort the array by swapping neighbours that are in the wrong order.
IN: arr = [5,1,4,2,8]
OUT: [1,2,4,5,8]
USE: Neighbour swaps
WHY: Easiest sort to explain. Useful only to show that you understand sorting, or to check if an array is already sorted.
HOW:
- Compare each pair of neighbours and swap if needed.
- After one pass, the largest number is at the end.
- Stop when a pass made no swap.
CODE:
class Solution {
    public int[] sort(int[] arr) {
        for (int end = arr.length - 1; end > 0; end--) {
            boolean swapped = false;
            for (int i = 0; i < end; i++) {
                if (arr[i] > arr[i + 1]) {
                    int t = arr[i]; arr[i] = arr[i + 1]; arr[i + 1] = t;
                    swapped = true;
                }
            }
            //~ arr.length - end | arr | swapped ? "yes" : "no, stop"
            if (!swapped) break;
        }
        return arr;
    }
}
DRY: pass | array | swapped?
COST: O(n²), O(n) if already sorted | O(1)

### selection-sort | Selection Sort | E |
Q: Sort the array by choosing the smallest remaining number again and again.
IN: arr = [64,25,12,22,11]
OUT: [11,12,22,25,64]
USE: Find the minimum, swap it to the front
WHY: It does at most n − 1 swaps. That helps when writing is much more expensive than reading.
HOW:
- Find the smallest number from position i to the end.
- Swap it to position i.
CODE:
class Solution {
    public int[] sort(int[] arr) {
        for (int i = 0; i < arr.length - 1; i++) {
            int min = i;
            for (int j = i + 1; j < arr.length; j++) if (arr[j] < arr[min]) min = j;
            int t = arr[i]; arr[i] = arr[min]; arr[min] = t;
            //~ i | arr[i] | arr
        }
        return arr;
    }
}
DRY: position | smallest found | array
COST: O(n²) always | O(1)

### insertion-sort | Insertion Sort | E |
Q: Sort the array the way you sort cards in your hand.
IN: arr = [4,3,5,1,2]
OUT: [1,2,3,4,5]
USE: Insert into the sorted left part
WHY: Very fast on small or almost sorted input, because few numbers have to move. Real libraries use it for small pieces.
HOW:
- The left part is always sorted.
- Take the next number and move bigger numbers one place to the right.
- Put the number in the gap.
CODE:
class Solution {
    public int[] sort(int[] arr) {
        for (int i = 1; i < arr.length; i++) {
            int x = arr[i], j = i - 1;
            while (j >= 0 && arr[j] > x) { arr[j + 1] = arr[j]; j--; }
            arr[j + 1] = x;
            //~ x | j + 1 | arr
        }
        return arr;
    }
}
DRY: number | goes to index | array
COST: O(n²), O(n) if already sorted | O(1)

### merge-sort | Merge Sort | M |
Q: Sort the array by sorting both halves and then merging them.
IN: arr = [4,1,5,2,6,3]
OUT: [1,2,3,4,5,6]
USE: Divide and conquer
WHY: Always O(n log n), and equal items keep their order. The price is an extra array. It is also the best choice for linked lists.
HOW:
- Split until each piece has one number.
- Merge two sorted pieces: always take the smaller first number.
CODE:
class Solution {
    public int[] sort(int[] arr) {
        split(arr, 0, arr.length - 1);
        return arr;
    }
    //@ Split :: One number is already sorted. Otherwise sort the left half, sort the right half, then merge both.
    private void split(int[] arr, int low, int high) {
        if (low >= high) return;
        int mid = (low + high) / 2;
        split(arr, low, mid);
        split(arr, mid + 1, high);
        merge(arr, low, mid, high);
        //~ low + " to " + mid | (mid + 1) + " to " + high | arr
    }
    //@ Merge :: Two pointers, one per half. Copy the smaller number each time, then copy the result back.
    private void merge(int[] arr, int low, int mid, int high) {
        int[] tmp = new int[high - low + 1];
        int i = low, j = mid + 1;
        for (int k = 0; k < tmp.length; k++) {
            if (j > high || (i <= mid && arr[i] <= arr[j])) tmp[k] = arr[i++];
            else tmp[k] = arr[j++];
        }
        System.arraycopy(tmp, 0, arr, low, tmp.length);
    }
    //@end
}
DRY: left half | right half | array after merge
COST: O(n log n) always | O(n)

### quick-sort | Quick Sort | M |
Q: Sort the array by choosing a pivot and putting smaller numbers before it and bigger ones after it.
IN: arr = [4,1,3,5,2]
OUT: [1,2,3,4,5]
USE: Partition around a pivot
WHY: In place and very fast on average. With a bad pivot it is O(n²), for example the last number of a sorted array. A random pivot avoids that.
HOW:
- Pick a pivot. Here it is the last number, so that the dry run is easy to follow.
- Move all smaller numbers to the front, then put the pivot after them. The pivot is now in its final place.
- Do the same on both sides.
CODE:
class Solution {
    public int[] sort(int[] arr) {
        quick(arr, 0, arr.length - 1);
        return arr;
    }
    //@ Sort both sides :: After the partition the pivot never moves again. So only the two sides are left.
    private void quick(int[] arr, int low, int high) {
        if (low >= high) return;
        int p = partition(arr, low, high);
        //~ low + " to " + high | arr[p] | p | arr
        quick(arr, low, p - 1);
        quick(arr, p + 1, high);
    }
    //@ Partition :: Everything before "small" is smaller than the pivot. At the end the pivot goes exactly there.
    private int partition(int[] arr, int low, int high) {
        int pivot = arr[high], small = low;            // in real code: swap a random item to high first
        for (int i = low; i < high; i++) if (arr[i] < pivot) swap(arr, i, small++);
        swap(arr, small, high);
        return small;
    }
    //@end
    private void swap(int[] arr, int i, int j) { int t = arr[i]; arr[i] = arr[j]; arr[j] = t; }
}
DRY: range | pivot | final index | array
COST: O(n log n) on average, O(n²) worst | O(log n) on average

### heap-sort | Heap Sort | M |
Q: Sort the array in place with a max-heap.
IN: arr = [4,10,3,5,1]
OUT: [1,3,4,5,10]
USE: Max-heap inside the array
WHY: Always O(n log n) and needs no extra array. A heap always knows its largest number, so take it out again and again.
HOW:
- Turn the array into a max-heap. The children of i are at 2i + 1 and 2i + 2.
- Swap the largest number (the root) to the end and make the heap one smaller.
- Repair the heap from the root, and repeat.
CODE:
class Solution {
    public int[] sort(int[] arr) {
        //@ Build the heap :: Start at the last node that has a child and go back to the root. Leaves are already fine.
        int n = arr.length;
        for (int i = n / 2 - 1; i >= 0; i--) down(arr, i, n);
        //~ "heap built" | n | arr
        //@ Take out the largest :: The root goes to its final place at the end. The heap before it gets smaller.
        for (int end = n - 1; end > 0; end--) {
            swap(arr, 0, end);
            down(arr, 0, end);
            //~ arr[end] + " to index " + end | end | arr
        }
        //@end
        return arr;
    }
    //@ Repair :: Move a number down while one of its children is bigger. Always swap with the bigger child.
    private void down(int[] arr, int i, int size) {
        while (2 * i + 1 < size) {
            int child = 2 * i + 1;
            if (child + 1 < size && arr[child + 1] > arr[child]) child++;
            if (arr[i] >= arr[child]) return;
            swap(arr, i, child);
            i = child;
        }
    }
    //@end
    private void swap(int[] arr, int i, int j) { int t = arr[i]; arr[i] = arr[j]; arr[j] = t; }
}
DRY: step | heap size | array
COST: O(n log n) always | O(1)

### counting-sort | Counting Sort | E |
Q: Sort whole numbers from a small range without comparing them.
IN: arr = [4,2,2,8,3,3,1]
OUT: [1,2,2,3,3,4,8]
USE: Count each value
WHY: The values are small whole numbers. Then counting is faster than comparing: O(n + range).
HOW:
- Count how often each value appears.
- Write each value back that many times, from small to large.
CODE:
class Solution {
    public int[] sort(int[] arr) {
        int max = 0;
        for (int x : arr) max = Math.max(max, x);
        int[] count = new int[max + 1];
        for (int x : arr) count[x]++;
        int k = 0;
        for (int v = 0; v <= max; v++) {
            for (int c = 0; c < count[v]; c++) arr[k++] = v;
            //~? count[v] > 0 ? v | count[v] | arr
        }
        return arr;
    }
}
DRY: value | count | array so far
COST: O(n + range) | O(range)

### radix-sort | Radix Sort | M |
Q: Sort whole numbers digit by digit.
IN: arr = [170,45,75,90,802,24,2,66]
OUT: [2,24,45,66,75,90,170,802]
USE: Stable counting sort for each digit
WHY: The numbers are too large for counting sort, but each digit is only 0 to 9. So sort by the last digit first, then the next one.
HOW:
- Sort by ones, then tens, then hundreds.
- Each round must keep the order of equal digits. Otherwise it destroys the round before.
CODE:
class Solution {
    public int[] sort(int[] arr) {
        int max = 0;
        for (int x : arr) max = Math.max(max, x);
        for (int place = 1; max / place > 0; place *= 10) {
            int[] end = new int[10], out = new int[arr.length];
            for (int x : arr) end[x / place % 10]++;
            for (int d = 1; d < 10; d++) end[d] += end[d - 1];         // end[d] = where digit d ends
            for (int i = arr.length - 1; i >= 0; i--) out[--end[arr[i] / place % 10]] = arr[i];
            arr = out;
            //~ place == 1 ? "ones" : place == 10 ? "tens" : "hundreds" | arr
        }
        return arr;
    }
}
DRY: digit | array after this round
COST: O(digits × (n + 10)) | O(n)

### bucket-sort | Bucket Sort | M |
Q: Sort decimal numbers between 0 and 1 that are spread evenly.
IN: arr = [0.78,0.17,0.39,0.26,0.72]
OUT: [0.17,0.26,0.39,0.72,0.78]
USE: Split into buckets, sort each one
WHY: The numbers are spread evenly, so each bucket gets only a few. Sorting many small buckets is close to O(n).
HOW:
- Make n buckets. Number x goes to bucket x × n.
- Sort each bucket.
- Read the buckets from first to last.
CODE:
class Solution {
    public double[] sort(double[] arr) {
        int n = arr.length;
        List<List<Double>> buckets = new ArrayList<>();
        for (int i = 0; i < n; i++) buckets.add(new ArrayList<>());
        for (double x : arr) buckets.get((int) (x * n)).add(x);
        int k = 0;
        for (int i = 0; i < n; i++) {
            List<Double> b = buckets.get(i);
            Collections.sort(b);
            for (double x : b) arr[k++] = x;
            //~ i | b | k
        }
        return arr;
    }
}
DRY: bucket | sorted content | numbers written
COST: O(n) on average, O(n log n) worst with this inner sort | O(n)
`);
