questions(String.raw`
### 208
Build a **trie**, also called a prefix tree. It stores words letter by letter, so that words with the same beginning share the same way. It is used for suggestions while you type.
- ~insert(word)~ stores a word.
- ~search(word)~ tells if exactly this word was stored.
- ~startsWith(prefix)~ tells if some stored word begins like this.
GET: Calls of the three methods, with small letters.
RET: ~search~ and ~startsWith~ return ~true~ or ~false~.
WHY: "app" is only the beginning of "apple", so search gives false but startsWith gives true. After "app" is inserted, search gives true.
EX: insert("a"), search("a"), startsWith("b") => [true,false] :: No word begins with b.
RUN: Trie t = new Trie(); t.insert("a"); return List.of(t.search("a"), t.startsWith("b"));
MAX: Up to 30,000 calls, words of up to 2,000 letters.

### 211
Build a dictionary that you can add words to and search in. The special thing: in a search, a **dot stands for any letter**.
- Each dot stands for exactly one letter. So the length must fit.
GET: Calls of ~addWord(word)~ and ~search(word)~.
RET: ~search~ returns ~true~ if some stored word fits.
WHY: "pad" was never added. "bad" was. ".ad" fits bad, dad and mad. "b.." fits bad.
EX: addWord("a"), search("."), search("..") => [true,false] :: One dot is one letter. No word with two letters is stored.
RUN: WordDictionary d = new WordDictionary(); d.addWord("a"); return List.of(d.search("."), d.search(".."));
MAX: Up to 10,000 calls, words of up to 25 letters.

### 648
You get a list of short word roots and a sentence. Replace every word of the sentence that **begins with a root** by that root.
- If several roots fit, take the **shortest** one.
- Words without a fitting root stay as they are.
GET: ~dictionary~, the roots, and ~sentence~, words separated by one space.
RET: The changed sentence.
WHY: "cattle" begins with "cat", "rattled" with "rat" and "battery" with "bat".
EX: dictionary = ["a","ab"], sentence = "abc dog" => "a dog" :: Both roots fit "abc". The shorter one is "a". No root fits "dog".
MAX: Up to 1,000 roots and 1,000 words.

### 1268
A shop shows suggestions while you type. After **each letter** it shows at most **three products** that begin with what you typed so far. If more than three fit, it shows the first three in alphabetical order.
GET: ~products~, a list of names, and ~searchWord~, the word you type.
RET: One list of suggestions for each typed letter.
WHY: After "m" and "mo" the first three are mobile, moneypot and monitor. From "mou" on only mouse and mousepad fit.
EX: products = ["havana"], searchWord = "hat" => [["havana"],["havana"],[]] :: "h" and "ha" fit. Nothing begins with "hat".
MAX: Up to 1,000 products. The typed word has up to 1,000 letters.

### 720
You get a list of words. Find the longest word that can be **built up letter by letter**: each of its beginnings must be in the list too. For "app" the words "a" and "ap" must be there.
- If several words are equally long, return the first one in alphabetical order.
- Return "" if there is none.
GET: ~words~, a list of words.
RET: The longest such word.
WHY: a, ap, app, appl, apple are all there. "apply" works too, but "apple" comes first in the alphabet. "banana" lacks "b".
EX: words = ["ab","abc"] => "" :: The first step "a" is missing, so no word can be built up.
MAX: Up to 1,000 words, each up to 30 letters long.

### 745
You get a list of words once. After that, many questions come in: which word **begins with ~pref~ and ends with ~suff~**? Return its place in the list.
- If several words fit, return the **largest** place. If none fits, return -1.
- The beginning and the end may overlap inside the word.
GET: ~words~ when the object is created, then calls of ~f(pref, suff)~.
RET: The place in the list, or -1.
WHY: "apple" begins with a and ends with e: place 0. "banana" begins with ba and ends with na: place 1. No word begins with a and ends with na.
EX: words = ["ab","acb"], f("a","b") => [1] :: Both words fit, and the larger place wins.
RUN: WordFilter w = new WordFilter(new String[]{"ab", "acb"}); return List.of(w.f("a", "b"));
MAX: Up to 10,000 words of up to 7 letters, and 10,000 questions.

### 336
You get a list of different words. Find all pairs [i, j] for which **word i followed by word j** is a palindrome (reads the same from both sides).
- i and j must be different places. [0,1] and [1,0] are two different pairs.
- The order of the pairs does not matter.
GET: ~words~, a list of different words. One of them may be empty.
RET: A list of all such pairs.
WHY: "dcba" + "abcd", "abcd" + "dcba", "s" + "lls" and "lls" + "sssll" read the same from both sides.
EX: words = ["ab","c"] => [] :: Neither "abc" nor "cab" is a palindrome.
MAX: Up to 5,000 words, each up to 300 letters long. Trying all pairs is too slow.

### 212
You get a board of letters and a list of words. Find all words that can be **spelled on the board**: go from letter to letter, up, down, left or right.
- Within one word you may not use the same cell twice.
- Return each word only once.
GET: ~board~, a table of letters, and ~words~, a list of different words.
RET: All words that were found, in any order.
WHY: "oath" runs from the top left through a and t down to h. "eat" begins at the e on the right. "pea" and "rain" are not there.
EX: board = [["a","b"]], words = ["aba"] => [] :: For the second a you would have to use the same cell again.
MAX: Up to 12 rows and 12 columns and up to 30,000 words. Searching each word separately is too slow.

### 1032
Letters come in one after another, like a stream. After **each letter**, answer: do the **last letters** that came in form one of the words in the list?
- The word must end exactly with the newest letter.
GET: ~words~ when the object is created, then calls of ~query(letter)~.
RET: ~true~ or ~false~ after each letter.
WHY: After c and d the last two letters are "cd". After the f, the last letter "f" is a word too.
EX: words = ["ab"], query b, a, b => [false,false,true] :: Only at the end do the last two letters form "ab".
RUN: StreamChecker s = new StreamChecker(new String[]{"ab"}); return List.of(s.query('b'), s.query('a'), s.query('b'));
MAX: Up to 2,000 words of up to 200 letters, and 40,000 letters.

### 2416
The score of a text is the number of words in the list that **begin with it**. For each word, add up the scores of **all its beginnings**, from the first letter up to the whole word.
GET: ~words~, a list of words.
RET: One sum per word.
WHY: For "abc": "a" begins 2 words, "ab" 2 words, "abc" 1 word. Together 5.
EX: words = ["abcd"] => [4] :: Four beginnings, and each of them fits only this one word.
MAX: Up to 1,000 words, each up to 1,000 letters long.

### 425
In a **word square**, the words stand below each other so that you read the same words from left to right **and from top to bottom**. The first row is the first column, the second row is the second column, and so on.
Find all word squares that can be built from the list.
- You may use a word several times. The order of the squares does not matter.
GET: ~words~, a list of different words of the same length.
RET: A list of all word squares.
WHY: wall, area, lead, lady: the first letters are w, a, l, l, and that is "wall" again. With "ball" at the top it works in the same way.
EX: words = ["ab","ba"] => [["ab","ba"],["ba","ab"]] :: ab over ba: the columns are "ab" and "ba" again.
MAX: Up to 1,000 words of up to 4 letters.
`);
