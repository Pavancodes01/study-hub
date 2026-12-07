addSolutions('grd', {
  intro: 'Greedy makes the locally best choice and never looks back. It works when you can argue that the local choice never hurts (an exchange argument). Typical signs: one pass, a running best (min so far, farthest reach, current tank), and no need to try alternatives.',
  problems: {
    121: {
      slug: 'best-time-to-buy-and-sell-stock',
      title: 'Best Time to Buy and Sell Stock',
      idea: [
        'Sell on day i at the best possible buy price: the **minimum price seen before** day i.',
        'Track that running minimum and the best `price - minSoFar`.'
      ],
      code: String.raw`
class Solution {
    public int maxProfit(int[] prices) {
        int minPrice = Integer.MAX_VALUE, best = 0;
        for (int p : prices) {
            minPrice = Math.min(minPrice, p);        // cheapest buy so far
            best = Math.max(best, p - minPrice);     // sell today
        }
        return best;
    }
}`,
      dry: {
        input: 'prices = [7,1,5,3,6,4]',
        cols: ['day', 'price', 'min so far', 'profit today', 'best'],
        rows: [
          [0, 7, 7, 0, 0],
          [1, 1, 1, 0, 0],
          [2, 5, 1, 4, 4],
          [3, 3, 1, 2, 4],
          [4, 6, 1, 5, 5],
          [5, 4, 1, 3, 5]
        ],
        out: '5'
      },
      remember: [
        '**Running min + best difference**: one pass.',
        'Update min first, then profit (same-day buy/sell gives 0, which is fine).',
        'Same as Kadane on day-to-day differences.'
      ],
      pattern: 'Greedy · running minimum',
      java: [
        ['Integer.MAX_VALUE', 'initial minimum'],
        ['Math.min / Math.max', 'running min and best']
      ],
      time: 'O(n)', space: 'O(1)',
      test: { call: 'maxProfit(new int[]{7,1,5,3,6,4})', expect: '5' }
    },

    122: {
      slug: 'best-time-to-buy-and-sell-stock-ii',
      title: 'Best Time to Buy and Sell Stock II',
      idea: [
        'Unlimited transactions: take **every upward step**. Any long rise equals the sum of its daily rises.'
      ],
      code: String.raw`
class Solution {
    public int maxProfit(int[] prices) {
        int profit = 0;
        for (int i = 1; i < prices.length; i++)
            if (prices[i] > prices[i - 1]) profit += prices[i] - prices[i - 1];   // collect each rise
        return profit;
    }
}`,
      dry: {
        input: 'prices = [7,1,5,3,6,4]',
        cols: ['i', 'prev → cur', 'rise?', 'profit'],
        rows: [
          [1, '7 → 1', 'no', 0],
          [2, '1 → 5', '+4', 4],
          [3, '5 → 3', 'no', 4],
          [4, '3 → 6', '+3', 7],
          [5, '6 → 4', 'no', 7]
        ],
        out: '7'
      },
      remember: [
        '**Sum all positive day-to-day differences.**',
        'Buy 1 sell 5, buy 3 sell 6 = 4 + 3.',
        'DP with hold / not-hold states gives the same answer and extends to fees and cooldowns.'
      ],
      pattern: 'Greedy · collect every gain',
      java: [
        ['prices[i] - prices[i - 1]', 'daily change']
      ],
      time: 'O(n)', space: 'O(1)',
      test: { call: 'maxProfit(new int[]{7,1,5,3,6,4})', expect: '7' }
    },

    45: {
      slug: 'jump-game-ii',
      title: 'Jump Game II',
      idea: [
        'Think in BFS levels: all indices reachable with `jumps` jumps form a range `[.., end]`. While scanning it, track the `farthest` index reachable with one more jump.',
        'When `i` reaches `end`, you must jump: `jumps++`, `end = farthest`.'
      ],
      code: String.raw`
class Solution {
    public int jump(int[] nums) {
        int jumps = 0, end = 0, farthest = 0;
        for (int i = 0; i < nums.length - 1; i++) {   // no jump needed from the last index
            farthest = Math.max(farthest, i + nums[i]);
            if (i == end) {                            // current range used up
                jumps++;
                end = farthest;
            }
        }
        return jumps;
    }
}`,
      dry: {
        input: 'nums = [2,3,1,1,4]',
        cols: ['i', 'i + nums[i]', 'farthest', 'i == end?', 'jumps', 'end'],
        rows: [
          [0, 2, 2, 'yes', 1, 2],
          [1, 4, 4, 'no', 1, 2],
          [2, 3, 4, 'yes', 2, 4],
          [3, 4, 4, 'no', 2, 4]
        ],
        out: '2'
      },
      remember: [
        '**Implicit BFS**: `end` = edge of current level, `farthest` = edge of the next.',
        'Loop to `n - 2` (do not jump from the last index).',
        'O(n), no DP table.'
      ],
      pattern: 'Greedy · BFS levels on an array',
      java: [
        ['Math.max(farthest, i + nums[i])', 'best reach so far']
      ],
      time: 'O(n)', space: 'O(1)',
      test: { call: 'jump(new int[]{2,3,1,1,4})', expect: '2' }
    },

    55: {
      slug: 'jump-game',
      title: 'Jump Game',
      idea: [
        'Track the farthest index reachable so far. If you ever stand at an index beyond it, you are stuck.',
        'Otherwise extend `reach` with `i + nums[i]`.'
      ],
      code: String.raw`
class Solution {
    public boolean canJump(int[] nums) {
        int reach = 0;
        for (int i = 0; i < nums.length; i++) {
            if (i > reach) return false;              // cannot get here
            reach = Math.max(reach, i + nums[i]);
        }
        return true;
    }
}`,
      dry: {
        input: 'nums = [3,2,1,0,4]',
        cols: ['i', 'nums[i]', 'reach before', 'reach after'],
        rows: [
          [0, 3, 0, 3],
          [1, 2, 3, 3],
          [2, 1, 3, 3],
          [3, 0, 3, 3],
          [4, 4, 3, '4 > 3 → false']
        ],
        out: 'false'
      },
      remember: [
        '**i > reach → false.**',
        'Can stop early once `reach >= n - 1`.',
        'Zeros are only a problem if reach cannot jump over them.'
      ],
      pattern: 'Greedy · farthest reach',
      java: [
        ['Math.max(reach, i + nums[i])', 'extend the reachable range']
      ],
      time: 'O(n)', space: 'O(1)',
      test: { call: 'canJump(new int[]{3,2,1,0,4})', expect: 'false' }
    },

    134: {
      slug: 'gas-station',
      title: 'Gas Station',
      idea: [
        'If total gas < total cost, no start works. Otherwise exactly one start works.',
        'Drive from the candidate start, keeping a tank. If the tank goes negative at i, no station between start and i can be the start either, so jump the start to `i + 1`.'
      ],
      code: String.raw`
class Solution {
    public int canCompleteCircuit(int[] gas, int[] cost) {
        int total = 0, tank = 0, start = 0;
        for (int i = 0; i < gas.length; i++) {
            int diff = gas[i] - cost[i];
            total += diff;
            tank += diff;
            if (tank < 0) {          // cannot reach i + 1 from start
                start = i + 1;
                tank = 0;
            }
        }
        return total >= 0 ? start : -1;
    }
}`,
      dry: {
        input: 'gas = [1,2,3,4,5], cost = [3,4,5,1,2]',
        cols: ['i', 'gas - cost', 'tank', 'start', 'total'],
        rows: [
          [0, -2, '-2 → reset', 1, -2],
          [1, -2, '-2 → reset', 2, -4],
          [2, -2, '-2 → reset', 3, -6],
          [3, 3, 3, 3, -3],
          [4, 3, 6, 3, 0]
        ],
        out: '3'
      },
      remember: [
        '**total ≥ 0 → an answer exists.**',
        'Tank < 0 at i → restart at `i + 1` (everything before fails too).',
        'One pass, no simulation from every start.'
      ],
      pattern: 'Greedy · reset start on failure',
      java: [
        ['cond ? start : -1', 'return -1 when total is negative']
      ],
      time: 'O(n)', space: 'O(1)',
      test: { call: 'canCompleteCircuit(new int[]{1,2,3,4,5}, new int[]{3,4,5,1,2})', expect: '3' }
    },

    763: {
      slug: 'partition-labels',
      title: 'Partition Labels',
      idea: [
        'Record the last index of each letter. Scan, stretching the current part\'s `end` to the last index of every letter you see.',
        'When `i == end`, every letter inside has finished: cut here.'
      ],
      code: String.raw`
class Solution {
    public List<Integer> partitionLabels(String s) {
        int[] last = new int[26];
        for (int i = 0; i < s.length(); i++) last[s.charAt(i) - 'a'] = i;
        List<Integer> res = new ArrayList<>();
        int start = 0, end = 0;
        for (int i = 0; i < s.length(); i++) {
            end = Math.max(end, last[s.charAt(i) - 'a']);   // part must reach this letter's last spot
            if (i == end) {
                res.add(end - start + 1);
                start = i + 1;
            }
        }
        return res;
    }
}`,
      dry: {
        input: 's = "ababcbacadefegdehijhklij"',
        cols: ['range', 'letters', 'end grows to', 'cut'],
        rows: [
          ['0..8', 'a b c', 'last a = 8', 'i = 8 → size 9'],
          ['9..15', 'd e f g', 'last e = 15', 'i = 15 → size 7'],
          ['16..23', 'h i j k l', 'last j = 23', 'i = 23 → size 8']
        ],
        out: '[9, 7, 8]'
      },
      remember: [
        '**Last occurrence table**, then stretch `end`.',
        'Cut when `i == end`; size = `end - start + 1`.',
        'Same "merge intervals" idea: each letter is an interval [first, last].'
      ],
      pattern: 'Greedy · extend to last occurrence',
      java: [
        ['int[26] last', 'last index of each letter'],
        ['res.add(size)', 'List<Integer> result']
      ],
      time: 'O(n)', space: 'O(1)',
      test: { call: 'partitionLabels("ababcbacadefegdehijhklij")', expect: '[9, 7, 8]' }
    }
  }
});
