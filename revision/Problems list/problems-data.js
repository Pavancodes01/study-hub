// Shared by DSA_Interview_Frequency.html and dsa-solutions.html
// freq: 1-5 per problem from LeetCode company-tag frequency (6-month window, snapshot 27 Aug 2026)
//   score = max frequency % across Amazon/Meta/Google/Microsoft: >=70→5, 60-69→4, 50-59→3, 40-49→2, else 1
// pct: that max frequency %. patternFreq: mean of the card's 3 highest scores, rounded
const PATTERNS = [
  {
    id:'sw', num:'[01]', title:'Sliding Window', icon:'🪟',
    keywords:'contiguous · substring · longest/shortest · at most k',
    patternFreq:4, glowColor:'#00ff88', tagColor:'var(--tag-sw)',
    companies:["Amazon", "Meta", "Microsoft", "Google"],
    problems:[
      { lc:3, name:"Longest Substring No Repeat", diff:'M', freq:5, pct:80.6, companies:'Amazon · Meta · Microsoft' },
      { lc:76, name:"Minimum Window Substring", diff:'H', freq:4, pct:62.4, companies:'Amazon · Microsoft · Meta' },
      { lc:239, name:"Sliding Window Maximum", diff:'H', freq:4, pct:62.9, companies:'Microsoft · Amazon · Google' },
      { lc:904, name:"Fruit Into Baskets", diff:'M', freq:4, pct:68.0, companies:'Amazon · Google · Microsoft' },
      { lc:567, name:"Permutation in String", diff:'M', freq:3, pct:56.8, companies:'Meta' },
      { lc:1004, name:"Max Consecutive Ones III", diff:'M', freq:3, pct:56.8, companies:'Meta · Amazon · Google' },
      { lc:'GfG', name:"First Negative in Every Window of K", diff:'E', freq:1, pct:null, companies:'GeeksforGeeks · not on LeetCode' },
    ]
  },
  {
    id:'tp', num:'[02]', title:'Two Pointers', icon:'👆',
    keywords:'sorted array · pair sum · left-right · move inward',
    patternFreq:5, glowColor:'#4fc3f7', tagColor:'var(--tag-tp)',
    companies:["Amazon", "Meta", "Microsoft", "Google"],
    problems:[
      { lc:11, name:"Container With Most Water", diff:'M', freq:5, pct:70.0, companies:'Amazon · Meta · Microsoft' },
      { lc:15, name:"3Sum", diff:'M', freq:5, pct:76.5, companies:'Meta · Amazon · Microsoft' },
      { lc:42, name:"Trapping Rain Water", diff:'H', freq:5, pct:84.9, companies:'Amazon · Google · Microsoft' },
      { lc:125, name:"Valid Palindrome", diff:'E', freq:4, pct:60.6, companies:'Meta · Amazon · Google' },
      { lc:283, name:"Move Zeroes", diff:'E', freq:4, pct:63.8, companies:'Meta · Amazon · Microsoft' },
      { lc:31, name:"Next Permutation", diff:'M', freq:4, pct:69.0, companies:'Meta · Microsoft · Amazon' },
      { lc:26, name:"Remove Duplicates from Sorted Array", diff:'E', freq:4, pct:68.5, companies:'Microsoft · Meta · Google' },
      { lc:88, name:"Merge Sorted Array", diff:'E', freq:4, pct:60.0, companies:'Google · Amazon · Meta' },
      { lc:75, name:"Sort Colors", diff:'M', freq:3, pct:58.4, companies:'Amazon · Microsoft' },
      { lc:167, name:"Two Sum II - Sorted Input", diff:'M', freq:3, pct:52.2, companies:'Amazon · Google · Meta' },
    ]
  },
  {
    id:'bs', num:'[03]', title:'Binary Search', icon:'🔍',
    keywords:'sorted · monotonic · first/last · search space · log n',
    patternFreq:5, glowColor:'#ffd54f', tagColor:'var(--tag-bs)',
    companies:["Amazon", "Google", "Microsoft", "Meta"],
    problems:[
      { lc:33, name:"Search in Rotated Sorted Array", diff:'M', freq:4, pct:68.0, companies:'Amazon · Meta · Google' },
      { lc:34, name:"Find First & Last Position", diff:'M', freq:4, pct:60.1, companies:'Amazon · Meta · Google' },
      { lc:875, name:"Koko Eating Bananas", diff:'M', freq:5, pct:73.1, companies:'Amazon · Google · Meta' },
      { lc:1011, name:"Capacity to Ship Packages", diff:'M', freq:4, pct:60.1, companies:'Amazon · Microsoft' },
      { lc:4, name:"Median of Two Sorted Arrays", diff:'H', freq:5, pct:77.3, companies:'Meta · Amazon · Google' },
      { lc:410, name:"Split Array Largest Sum", diff:'H', freq:3, pct:54.5, companies:'Amazon · Google · Microsoft' },
    ]
  },
  {
    id:'hash', num:'[04]', title:'Hashing + Prefix Sum', icon:'#️⃣',
    keywords:'frequency · fast lookup · running sum · subarray count',
    patternFreq:5, glowColor:'#ce93d8', tagColor:'var(--tag-hash)',
    companies:["Amazon", "Meta", "Microsoft", "Google"],
    problems:[
      { lc:1, name:"Two Sum", diff:'E', freq:5, pct:100.0, companies:'Amazon · Meta · Google' },
      { lc:49, name:"Group Anagrams", diff:'M', freq:5, pct:75.5, companies:'Amazon · Meta · Google' },
      { lc:128, name:"Longest Consecutive Sequence", diff:'M', freq:4, pct:66.7, companies:'Google · Amazon · Microsoft' },
      { lc:560, name:"Subarray Sum Equals K", diff:'M', freq:5, pct:70.9, companies:'Microsoft · Amazon · Meta' },
      { lc:238, name:"Product of Array Except Self", diff:'M', freq:3, pct:59.2, companies:'Amazon · Meta · Microsoft' },
      { lc:525, name:"Contiguous Array", diff:'M', freq:2, pct:49.5, companies:'Meta · Amazon' },
      { lc:242, name:"Valid Anagram", diff:'E', freq:4, pct:60.6, companies:'Meta · Amazon · Google' },
      { lc:217, name:"Contains Duplicate", diff:'E', freq:3, pct:58.8, companies:'Meta · Google · Amazon' },
      { lc:205, name:"Isomorphic Strings", diff:'E', freq:2, pct:48.2, companies:'Amazon' },
    ]
  },
  {
    id:'ms', num:'[05]', title:'Monotonic Stack', icon:'📚',
    keywords:'next greater · previous smaller · span · maintain order',
    patternFreq:3, glowColor:'#ffab76', tagColor:'var(--tag-ms)',
    companies:["Amazon", "Google", "Microsoft", "Meta"],
    problems:[
      { lc:84, name:"Largest Rectangle in Histogram", diff:'H', freq:3, pct:55.5, companies:'Amazon · Microsoft · Google' },
      { lc:496, name:"Next Greater Element I", diff:'E', freq:3, pct:52.4, companies:'Google · Amazon · Microsoft' },
      { lc:503, name:"Next Greater Element II", diff:'M', freq:2, pct:46.6, companies:'Amazon · Microsoft · Google' },
      { lc:739, name:"Daily Temperatures", diff:'M', freq:3, pct:52.2, companies:'Amazon · Google' },
      { lc:901, name:"Online Stock Span", diff:'M', freq:1, pct:32.4, companies:'Below 40% at all 4' },
      { lc:907, name:"Sum of Subarray Minimums", diff:'M', freq:2, pct:48.2, companies:'Amazon' },
    ]
  },
  {
    id:'heap', num:'[06]', title:'Heap / Top K', icon:'🏔️',
    keywords:'top k · priority · smallest/largest · stream · median',
    patternFreq:4, glowColor:'#ef9a9a', tagColor:'var(--tag-heap)',
    companies:["Amazon", "Google", "Microsoft", "Meta"],
    problems:[
      { lc:215, name:"Kth Largest Element", diff:'M', freq:4, pct:63.8, companies:'Meta · Amazon · Google' },
      { lc:295, name:"Find Median from Data Stream", diff:'H', freq:3, pct:53.4, companies:'Amazon · Google' },
      { lc:347, name:"Top K Frequent Elements", diff:'M', freq:4, pct:68.5, companies:'Amazon · Microsoft · Google' },
      { lc:767, name:"Reorganize String", diff:'M', freq:4, pct:67.4, companies:'Amazon' },
      { lc:621, name:"Task Scheduler", diff:'M', freq:3, pct:53.4, companies:'Amazon · Microsoft' },
      { lc:703, name:"Kth Largest in Stream", diff:'E', freq:1, pct:24.6, companies:'Below 40% at all 4' },
    ]
  },
  {
    id:'intv', num:'[07]', title:'Intervals', icon:'📐',
    keywords:'merge · overlap · meeting time · sort by start/end',
    patternFreq:3, glowColor:'#80deea', tagColor:'var(--tag-intv)',
    companies:["Amazon", "Google", "Microsoft", "Meta"],
    problems:[
      { lc:56, name:"Merge Intervals", diff:'M', freq:5, pct:71.4, companies:'Amazon · Microsoft · Meta' },
      { lc:57, name:"Insert Interval", diff:'M', freq:1, pct:36.3, companies:'Below 40% at all 4' },
      { lc:253, name:"Meeting Rooms II", diff:'M', freq:3, pct:54.5, companies:'Amazon · Google' },
      { lc:435, name:"Non-overlapping Intervals", diff:'M', freq:1, pct:38.9, companies:'Below 40% at all 4' },
      { lc:452, name:"Min Arrows to Burst Balloons", diff:'M', freq:1, pct:21.9, companies:'Below 40% at all 4' },
      { lc:986, name:"Interval List Intersections", diff:'M', freq:1, pct:38.1, companies:'Below 40% at all 4' },
    ]
  },
  {
    id:'bfs', num:'[08]', title:'BFS', icon:'🌐',
    keywords:'shortest path · level order · queue · neighbors · grid',
    patternFreq:3, glowColor:'#69f0ae', tagColor:'var(--tag-bfs)',
    companies:["Amazon", "Google", "Meta", "Microsoft"],
    problems:[
      { lc:102, name:"Binary Tree Level Order", diff:'M', freq:2, pct:41.3, companies:'Google · Amazon' },
      { lc:127, name:"Word Ladder", diff:'H', freq:3, pct:54.5, companies:'Amazon' },
      { lc:199, name:"Binary Tree Right Side View", diff:'M', freq:2, pct:41.1, companies:'Amazon' },
      { lc:994, name:"Rotting Oranges", diff:'M', freq:4, pct:68.5, companies:'Amazon · Microsoft · Google' },
      { lc:1091, name:"Shortest Path in Binary Matrix", diff:'M', freq:1, pct:32.5, companies:'Below 40% at all 4' },
      { lc:752, name:"Open the Lock", diff:'M', freq:1, pct:36.3, companies:'Below 40% at all 4' },
    ]
  },
  {
    id:'dfs', num:'[09]', title:'DFS / Backtracking', icon:'🌳',
    keywords:'all combinations · choices · recursion · undo move · subsets',
    patternFreq:3, glowColor:'#ffcc80', tagColor:'var(--tag-dfs)',
    companies:["Amazon", "Microsoft", "Meta", "Google"],
    problems:[
      { lc:39, name:"Combination Sum", diff:'M', freq:2, pct:46.4, companies:'Meta · Google' },
      { lc:46, name:"Permutations", diff:'M', freq:3, pct:51.0, companies:'Amazon · Microsoft' },
      { lc:78, name:"Subsets", diff:'M', freq:4, pct:62.4, companies:'Amazon · Microsoft · Meta' },
      { lc:79, name:"Word Search", diff:'M', freq:2, pct:45.0, companies:'Amazon' },
      { lc:22, name:"Generate Parentheses", diff:'M', freq:3, pct:56.5, companies:'Amazon · Microsoft · Google' },
      { lc:17, name:"Letter Combinations of Phone", diff:'M', freq:3, pct:59.4, companies:'Microsoft · Amazon · Google' },
    ]
  },
  {
    id:'tree', num:'[10]', title:'Trees', icon:'🌲',
    keywords:'subtree · depth · ancestor · recursive structure · BST',
    patternFreq:3, glowColor:'#ce93d8', tagColor:'var(--tag-tree)',
    companies:["Amazon", "Microsoft", "Google", "Meta"],
    problems:[
      { lc:98, name:"Validate BST", diff:'M', freq:2, pct:46.7, companies:'Microsoft · Amazon' },
      { lc:104, name:"Maximum Depth of Binary Tree", diff:'E', freq:2, pct:42.9, companies:'Microsoft · Google' },
      { lc:124, name:"Binary Tree Max Path Sum", diff:'H', freq:3, pct:54.5, companies:'Amazon' },
      { lc:236, name:"Lowest Common Ancestor", diff:'M', freq:4, pct:63.8, companies:'Amazon' },
      { lc:543, name:"Diameter of Binary Tree", diff:'E', freq:2, pct:46.4, companies:'Meta · Amazon · Microsoft' },
      { lc:297, name:"Serialize & Deserialize Tree", diff:'H', freq:2, pct:42.9, companies:'Microsoft' },
    ]
  },
  {
    id:'ll', num:'[11]', title:'Linked List', icon:'🔗',
    keywords:'pointers · reverse · merge · cycle · node manipulation',
    patternFreq:4, glowColor:'#80cbc4', tagColor:'var(--tag-ll)',
    companies:["Amazon", "Microsoft", "Google", "Meta"],
    problems:[
      { lc:2, name:"Add Two Numbers", diff:'M', freq:5, pct:79.7, companies:'Microsoft · Amazon · Google' },
      { lc:21, name:"Merge Two Sorted Lists", diff:'E', freq:3, pct:55.5, companies:'Amazon · Google · Meta' },
      { lc:23, name:"Merge k Sorted Lists", diff:'H', freq:4, pct:63.1, companies:'Amazon' },
      { lc:141, name:"Linked List Cycle", diff:'E', freq:3, pct:52.7, companies:'Microsoft · Amazon · Meta' },
      { lc:138, name:"Copy List with Random Pointer", diff:'M', freq:3, pct:56.5, companies:'Amazon · Microsoft' },
      { lc:206, name:"Reverse Linked List", diff:'E', freq:3, pct:51.0, companies:'Google · Microsoft · Amazon' },
    ]
  },
  {
    id:'uf', num:'[12]', title:'Union Find', icon:'🔵',
    keywords:'connected components · groups · merge sets · parent · disjoint',
    patternFreq:1, glowColor:'#ffca28', tagColor:'var(--tag-uf)',
    companies:["Amazon", "Google", "Microsoft", "Meta"],
    problems:[
      { lc:547, name:"Number of Provinces", diff:'M', freq:1, pct:33.4, companies:'Below 40% at all 4' },
      { lc:684, name:"Redundant Connection", diff:'M', freq:1, pct:24.6, companies:'Below 40% at all 4' },
      { lc:721, name:"Accounts Merge", diff:'M', freq:1, pct:33.4, companies:'Below 40% at all 4' },
      { lc:947, name:"Most Stones Removed", diff:'M', freq:1, pct:17.5, companies:'Below 40% at all 4' },
      { lc:990, name:"Satisfiability of Equations", diff:'M', freq:1, pct:25.9, companies:'Below 40% at all 4' },
      { lc:1319, name:"Number of Operations to Make Network Connected", diff:'M', freq:1, pct:25.9, companies:'Below 40% at all 4' },
    ]
  },
  {
    id:'top', num:'[13]', title:'Topological Sort', icon:'📋',
    keywords:'dependency order · DAG · in-degree · course schedule',
    patternFreq:3, glowColor:'#9ccc65', tagColor:'var(--tag-top)',
    companies:["Amazon", "Google", "Microsoft", "Meta"],
    problems:[
      { lc:207, name:"Course Schedule", diff:'M', freq:4, pct:68.5, companies:'Amazon · Meta · Google' },
      { lc:210, name:"Course Schedule II", diff:'M', freq:3, pct:51.0, companies:'Amazon' },
      { lc:269, name:"Alien Dictionary", diff:'H', freq:1, pct:32.5, companies:'Below 40% at all 4' },
      { lc:310, name:"Minimum Height Trees", diff:'M', freq:1, pct:28.4, companies:'Below 40% at all 4' },
      { lc:802, name:"Find Eventual Safe States", diff:'M', freq:1, pct:20.8, companies:'Below 40% at all 4' },
      { lc:1203, name:"Sort Items by Groups", diff:'H', freq:1, pct:0.0, companies:'Below 40% at all 4' },
    ]
  },
  {
    id:'trie', num:'[14]', title:'Trie', icon:'🌿',
    keywords:'prefix · dictionary · startsWith · autocomplete · word search',
    patternFreq:1, glowColor:'#f06292', tagColor:'var(--tag-trie)',
    companies:["Amazon", "Google", "Meta", "Microsoft"],
    problems:[
      { lc:208, name:"Implement Trie", diff:'M', freq:1, pct:28.4, companies:'Below 40% at all 4' },
      { lc:211, name:"Add and Search Words", diff:'M', freq:1, pct:25.9, companies:'Below 40% at all 4' },
      { lc:212, name:"Word Search II", diff:'H', freq:2, pct:41.1, companies:'Amazon' },
      { lc:648, name:"Replace Words", diff:'M', freq:1, pct:0.0, companies:'Below 40% at all 4' },
      { lc:677, name:"Map Sum Pairs", diff:'M', freq:1, pct:0.0, companies:'Below 40% at all 4' },
      { lc:1268, name:"Search Suggestions System", diff:'M', freq:1, pct:25.9, companies:'Below 40% at all 4' },
    ]
  },
  {
    id:'grd', num:'[15]', title:'Greedy', icon:'💡',
    keywords:'best local choice · maximize/minimize · jump · intervals · optimal',
    patternFreq:4, glowColor:'#64b5f6', tagColor:'var(--tag-grd)',
    companies:["Amazon", "Microsoft", "Google", "Meta"],
    problems:[
      { lc:121, name:"Best Time to Buy & Sell Stock", diff:'E', freq:5, pct:79.4, companies:'Amazon · Meta · Google' },
      { lc:122, name:"Best Time to Buy & Sell II", diff:'M', freq:3, pct:52.3, companies:'Meta · Google · Amazon' },
      { lc:45, name:"Jump Game II", diff:'M', freq:2, pct:41.1, companies:'Amazon' },
      { lc:55, name:"Jump Game", diff:'M', freq:3, pct:54.7, companies:'Meta · Amazon · Google' },
      { lc:134, name:"Gas Station", diff:'M', freq:1, pct:38.9, companies:'Below 40% at all 4' },
      { lc:763, name:"Partition Labels", diff:'M', freq:1, pct:32.5, companies:'Below 40% at all 4' },
    ]
  },
  {
    id:'dp', num:'[16]', title:'Dynamic Programming', icon:'⚡',
    keywords:'overlapping subproblems · state · transition · optimal result · memoize',
    patternFreq:4, glowColor:'#4dd0e1', tagColor:'var(--tag-dp)',
    companies:["Microsoft", "Amazon", "Meta", "Google"],
    problems:[
      { lc:70, name:"Climbing Stairs", diff:'E', freq:3, pct:58.4, companies:'Amazon · Microsoft · Google' },
      { lc:198, name:"House Robber", diff:'M', freq:4, pct:61.2, companies:'Microsoft · Amazon · Google' },
      { lc:53, name:"Maximum Subarray", diff:'M', freq:4, pct:66.5, companies:'Meta · Microsoft · Amazon' },
      { lc:5, name:"Longest Palindromic Substring", diff:'M', freq:5, pct:74.9, companies:'Microsoft · Amazon · Meta' },
      { lc:300, name:"Longest Increasing Subsequence", diff:'M', freq:2, pct:49.9, companies:'Microsoft' },
      { lc:322, name:"Coin Change", diff:'M', freq:3, pct:54.7, companies:'Meta · Amazon · Google' },
    ]
  },
  {
    id:'graph', num:'[17]', title:'Graphs', icon:'🕸️',
    keywords:'grid islands · flood fill · clone · weighted shortest path · Dijkstra',
    patternFreq:3, glowColor:'#b39ddb', tagColor:'var(--tag-graph)',
    companies:["Amazon", "Google", "Meta", "Microsoft"],
    problems:[
      { lc:200, name:"Number of Islands", diff:'M', freq:5, pct:73.9, companies:'Amazon · Microsoft · Google' },
      { lc:133, name:"Clone Graph", diff:'M', freq:1, pct:30.0, companies:'Below 40% at all 4' },
      { lc:130, name:"Surrounded Regions", diff:'M', freq:2, pct:42.9, companies:'Microsoft · Meta' },
      { lc:417, name:"Pacific Atlantic Water Flow", diff:'M', freq:1, pct:38.9, companies:'Below 40% at all 4' },
      { lc:743, name:"Network Delay Time", diff:'M', freq:1, pct:36.9, companies:'Below 40% at all 4' },
      { lc:787, name:"Cheapest Flights Within K Stops", diff:'M', freq:1, pct:36.3, companies:'Below 40% at all 4' },
    ]
  },
  {
    id:'stk', num:'[18]', title:'Stack & Design', icon:'🧱',
    keywords:'matching brackets · parse · simulate · O(1) ops · LRU · design class',
    patternFreq:4, glowColor:'#ffb74d', tagColor:'var(--tag-stk)',
    companies:["Amazon", "Meta", "Microsoft", "Google"],
    problems:[
      { lc:20, name:"Valid Parentheses", diff:'E', freq:5, pct:74.0, companies:'Meta · Microsoft · Amazon' },
      { lc:146, name:"LRU Cache", diff:'M', freq:5, pct:74.7, companies:'Amazon · Microsoft · Google' },
      { lc:155, name:"Min Stack", diff:'M', freq:2, pct:48.2, companies:'Amazon · Microsoft' },
      { lc:394, name:"Decode String", diff:'M', freq:2, pct:41.1, companies:'Amazon · Google' },
      { lc:735, name:"Asteroid Collision", diff:'M', freq:3, pct:56.5, companies:'Amazon' },
      { lc:1249, name:"Min Remove to Make Valid Parens", diff:'M', freq:1, pct:38.1, companies:'Below 40% at all 4' },
    ]
  },
  {
    id:'str', num:'[19]', title:'Strings & Arrays', icon:'🔤',
    keywords:'char scan · reverse in place · compare prefixes · single pass · voting · XOR',
    patternFreq:4, glowColor:'#a5d6a7', tagColor:'var(--tag-str)',
    companies:["Google", "Microsoft", "Amazon", "Meta"],
    problems:[
      { lc:14, name:"Longest Common Prefix", diff:'E', freq:4, pct:66.1, companies:'Google · Microsoft · Amazon' },
      { lc:169, name:"Majority Element", diff:'E', freq:4, pct:65.0, companies:'Amazon · Google · Microsoft' },
      { lc:136, name:"Single Number", diff:'E', freq:4, pct:63.8, companies:'Meta · Microsoft · Amazon' },
      { lc:13, name:"Roman to Integer", diff:'E', freq:3, pct:59.4, companies:'Microsoft · Google · Amazon' },
      { lc:28, name:"Find Index of First Occurrence", diff:'E', freq:3, pct:56.8, companies:'Meta · Microsoft · Google' },
      { lc:344, name:"Reverse String", diff:'E', freq:2, pct:49.5, companies:'Google · Amazon · Microsoft' },
      { lc:557, name:"Reverse Words in a String III", diff:'E', freq:1, pct:25.9, companies:'Below 40% at all 4' },
      { lc:2239, name:"Find Closest Number to Zero", diff:'E', freq:1, pct:0.0, companies:'Below 40% at all 4' },
    ]
  },
];
