section('topological-sort', 'Topological Sort', {
  intro: 'Put tasks in an order in which everything comes after the things it needs. Kahn\'s method: start with all nodes that need nothing, remove them, and see which nodes need nothing now. If some nodes are never free, there is a cycle.',
  clues: [['"Must be done before"', 'Topological sort'], ['Can everything be finished?', 'Check for a cycle: did you process all nodes?'], ['Smallest number of rounds', 'Kahn level by level'], ['Longest path without cycles', 'Topological order + DP']]
}, String.raw`
### 207 | hub
Q: Some courses need other courses first. Can you finish all of them?
WHY: It is possible exactly when the graph has no cycle. Kahn's method finds a cycle because some nodes are never free.

### 210 | hub
Q: Return an order in which you can take all courses.
WHY: The order in which Kahn's method takes the nodes is the answer.

### 269 | hub
Q: The words are sorted by an unknown alphabet. Find the order of the letters.
WHY: Two neighbouring words tell you one rule: the first different letter of the upper word comes before that of the lower word. Rules of the form "before" mean topological sort.
PART: Collect the letters :: Every letter that appears must be in the answer, even if there is no rule for it. :: boolean[] present ~~ for (String w
PART: Find the rules :: Compare neighbouring words. Only the first difference tells you something. If the longer word comes before its own beginning, the input is wrong. :: for (int i = 0; i + 1 < words ~~ break;
PART: Sort the letters :: Kahn's method: start with letters that have no rule before them. If letters are left over, there is a cycle. :: Deque<Integer> q ~~ return sb.length()

### 310 | hub
Q: Which nodes of a tree give the smallest height if you choose them as the root?
WHY: The best roots are in the middle. Remove the leaves again and again, like Kahn's method from the outside, until one or two nodes are left.

### 1136 | Parallel Courses | M | parallel-courses
Q: In one semester you can take every course whose required courses are done. How many semesters do you need? Return −1 if it is not possible.
IN: n = 3, relations = [[1,3],[2,3]]
OUT: 2
USE: Kahn's method level by level
WHY: Everything that is free now can be done in the same semester. So one BFS level is one semester.
HOW:
- Count for each course how many courses it needs.
- Take all free courses of one level, then go to the next semester.
- If not all courses were taken, there is a cycle.
CODE:
class Solution {
    public int minimumSemesters(int n, int[][] relations) {
        List<List<Integer>> next = new ArrayList<>();
        for (int i = 0; i <= n; i++) next.add(new ArrayList<>());
        int[] needs = new int[n + 1];
        for (int[] r : relations) { next.get(r[0]).add(r[1]); needs[r[1]]++; }
        Queue<Integer> free = new ArrayDeque<>();
        for (int i = 1; i <= n; i++) if (needs[i] == 0) free.add(i);
        int semesters = 0, taken = 0;
        while (!free.isEmpty()) {
            semesters++;
            //~ semesters | free | taken + free.size()
            for (int size = free.size(); size > 0; size--) {
                int course = free.poll();
                taken++;
                for (int c : next.get(course)) if (--needs[c] == 0) free.add(c);
            }
        }
        return taken == n ? semesters : -1;
    }
}
DRY: semester | courses taken | total done
COST: O(n + relations) | O(n + relations)

### 1494 | Parallel Courses II | H | parallel-courses-ii
Q: The same as before, but you can take at most k courses per semester. How many semesters do you need?
IN: n = 4, relations = [[2,1],[3,1],[1,4]], k = 2
OUT: 3
USE: Bitmask DP
WHY: With a limit, it matters which free courses you choose, so a greedy choice can be wrong. n is at most 15, so you can try all sets of courses with bitmasks.
HOW:
- A bitmask says which courses are done. best[mask] is the smallest number of semesters for it.
- From a mask, find all courses that are free.
- Try every group of at most k free courses for the next semester.
CODE:
class Solution {
    public int minNumberOfSemesters(int n, int[][] relations, int k) {
        //@ What each course needs :: Store the required courses as bits. A course is free if all these bits are in the mask.
        int[] needs = new int[n];
        for (int[] r : relations) needs[r[1] - 1] |= 1 << (r[0] - 1);
        int full = (1 << n) - 1;
        int[] best = new int[full + 1];
        Arrays.fill(best, Integer.MAX_VALUE);
        best[0] = 0;
        for (int mask = 0; mask < full; mask++) {
            if (best[mask] == Integer.MAX_VALUE) continue;
            //@ Find the free courses :: Not done yet, and everything it needs is done.
            int free = 0;
            for (int i = 0; i < n; i++)
                if ((mask & (1 << i)) == 0 && (needs[i] & mask) == needs[i]) free |= 1 << i;
            //~ Integer.toBinaryString(mask + 16).substring(1) | best[mask] | Integer.toBinaryString(free + 16).substring(1)
            //@ Try every group :: (group − 1) & free goes through all groups inside free. Use only those with at most k courses.
            for (int group = free; group > 0; group = (group - 1) & free)
                if (Integer.bitCount(group) <= k)
                    best[mask | group] = Math.min(best[mask | group], best[mask] + 1);
            //@end
        }
        //~ Integer.toBinaryString(full) | best[full] | "all done"
        return best[full];
    }
}
DRY: done (course 4 3 2 1) | semesters | free courses
COST: O(3ⁿ) | O(2ⁿ)

### 444 | Sequence Reconstruction | M | sequence-reconstruction
Q: You get parts of a sequence. Is nums the only shortest sequence that contains all parts in the right order?
IN: nums = [1,2,3], sequences = [[1,2],[1,3],[2,3]]
OUT: true
USE: Topological sort with only one choice
WHY: The parts are "comes before" rules. The order is unique exactly when there is only one free node at each step.
HOW:
- Make an edge for each pair of neighbours in the parts.
- Run Kahn's method. If two nodes are free at the same time, the order is not unique.
- Each node taken must be equal to the next number in nums.
CODE:
class Solution {
    public boolean sequenceReconstruction(int[] nums, List<List<Integer>> sequences) {
        int n = nums.length;
        List<List<Integer>> next = new ArrayList<>();
        for (int i = 0; i <= n; i++) next.add(new ArrayList<>());
        int[] needs = new int[n + 1];
        for (List<Integer> s : sequences)
            for (int i = 1; i < s.size(); i++) { next.get(s.get(i - 1)).add(s.get(i)); needs[s.get(i)]++; }
        Queue<Integer> free = new ArrayDeque<>();
        for (int i = 1; i <= n; i++) if (needs[i] == 0) free.add(i);
        int at = 0;
        while (!free.isEmpty()) {
            //~ free | nums[at] | free.size() == 1 && free.peek() == nums[at] ? "ok" : "not unique"
            if (free.size() > 1) return false;
            int x = free.poll();
            if (nums[at++] != x) return false;
            for (int y : next.get(x)) if (--needs[y] == 0) free.add(y);
        }
        return at == n;
    }
}
DRY: free nodes | expected | check
COST: O(total length of the parts) | O(total length of the parts)

### longest-path-dag | Longest Path in a DAG | M | https://www.geeksforgeeks.org/find-longest-path-directed-acyclic-graph
Q: The graph is directed, has costs and has no cycles. Find the longest distance from the source to every node.
IN: n = 6, edges = [[0,1,5],[0,2,3],[1,3,6],[1,2,2],[2,4,4],[2,5,2],[2,3,7],[3,5,1],[3,4,-1],[4,5,-2]], source = 1
OUT: [-∞,0,2,9,8,10]
USE: Topological order + DP
WHY: In a graph with cycles this is very hard. Without cycles, a topological order guarantees that all ways into a node are known before you use it.
HOW:
- Find a topological order with Kahn's method.
- Go through the nodes in that order.
- For each edge, check if the way through this node is longer.
CODE:
class Solution {
    public int[] longest(int n, int[][] edges, int source) {
        //@ Topological order :: Count the incoming edges and take free nodes first.
        List<List<int[]>> graph = new ArrayList<>();
        for (int i = 0; i < n; i++) graph.add(new ArrayList<>());
        int[] incoming = new int[n];
        for (int[] e : edges) { graph.get(e[0]).add(new int[]{e[1], e[2]}); incoming[e[1]]++; }
        Queue<Integer> free = new ArrayDeque<>();
        for (int i = 0; i < n; i++) if (incoming[i] == 0) free.add(i);
        int[] dist = new int[n];
        Arrays.fill(dist, Integer.MIN_VALUE);
        dist[source] = 0;
        //@ DP in that order :: When a node is taken, its longest distance is final. MIN_VALUE means that the source cannot reach it.
        while (!free.isEmpty()) {
            int node = free.poll();
            for (int[] e : graph.get(node)) {
                if (dist[node] != Integer.MIN_VALUE) dist[e[0]] = Math.max(dist[e[0]], dist[node] + e[1]);
                if (--incoming[e[0]] == 0) free.add(e[0]);
            }
            //~ node | dist
        }
        //@end
        return dist;
    }
}
DRY: node | longest distances
COST: O(V + E) | O(V + E)

### build-system | Build System / Task Scheduler | M |
Q: Modules depend on other modules. needs = [a, b] means "a needs b". Return groups of modules: everything in one group can be built at the same time. Return an empty list if the dependencies form a circle.
IN: modules = ["app","lib","core","utils"], needs = [["lib","core"],["lib","utils"],["app","lib"]]
OUT: [["core","utils"],["lib"],["app"]]
USE: Kahn's method level by level
WHY: It is Parallel Courses with names. Build tools such as Maven and Gradle order their tasks in this way.
HOW:
- Give each module the number of modules it still waits for.
- Build all modules that wait for nothing. This is one group.
- Tell the modules that waited for them, and repeat.
CODE:
class Solution {
    public List<List<String>> buildOrder(List<String> modules, List<List<String>> needs) {
        Map<String, Integer> waiting = new LinkedHashMap<>();
        Map<String, List<String>> usedBy = new HashMap<>();
        for (String m : modules) { waiting.put(m, 0); usedBy.put(m, new ArrayList<>()); }
        for (List<String> d : needs) { waiting.merge(d.get(0), 1, Integer::sum); usedBy.get(d.get(1)).add(d.get(0)); }
        List<List<String>> groups = new ArrayList<>();
        List<String> ready = new ArrayList<>();
        for (String m : modules) if (waiting.get(m) == 0) ready.add(m);
        int built = 0;
        while (!ready.isEmpty()) {
            groups.add(ready);
            built += ready.size();
            List<String> next = new ArrayList<>();
            for (String m : ready)
                for (String user : usedBy.get(m)) if (waiting.merge(user, -1, Integer::sum) == 0) next.add(user);
            //~ ready | waiting | next
            ready = next;
        }
        return built == modules.size() ? groups : List.of();
    }
}
DRY: build now | still waiting for | ready next
COST: O(modules + dependencies) | O(modules + dependencies)

### 1462 | Course Schedule IV | M | course-schedule-iv
Q: [a, b] means that course a comes before b. For each question [u, v]: must u be done before v, directly or through other courses?
IN: numCourses = 3, prerequisites = [[1,2],[1,0],[2,0]], queries = [[1,0],[1,2]]
OUT: [true,true]
USE: Topological order, pass on all earlier courses
WHY: There are many questions about reachability. So prepare the answers for all pairs once.
HOW:
- Take courses in topological order.
- For an edge a → b, everything before a is also before b. a itself is too.
- Each question is one lookup.
CODE:
class Solution {
    public List<Boolean> checkIfPrerequisite(int numCourses, int[][] prerequisites, int[][] queries) {
        List<List<Integer>> next = new ArrayList<>();
        for (int i = 0; i < numCourses; i++) next.add(new ArrayList<>());
        int[] needs = new int[numCourses];
        for (int[] p : prerequisites) { next.get(p[0]).add(p[1]); needs[p[1]]++; }
        List<Set<Integer>> before = new ArrayList<>();
        for (int i = 0; i < numCourses; i++) before.add(new TreeSet<>());
        Queue<Integer> free = new ArrayDeque<>();
        for (int i = 0; i < numCourses; i++) if (needs[i] == 0) free.add(i);
        while (!free.isEmpty()) {
            int a = free.poll();
            for (int b : next.get(a)) {
                before.get(b).add(a);
                before.get(b).addAll(before.get(a));
                if (--needs[b] == 0) free.add(b);
            }
            //~ a | next.get(a) | before
        }
        List<Boolean> res = new ArrayList<>();
        for (int[] q : queries) res.add(before.get(q[1]).contains(q[0]));
        return res;
    }
}
DRY: course | comes before | earlier courses for 0, 1, 2
COST: O(n × edges) to prepare, O(1) per question | O(n²)
`);
