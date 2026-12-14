// Bug Hunter cases. Each one is a small piece of broken code with a bug report, real tests,
// progressive hints and the explanation shown once it's fixed. Read by assets/js/pages/lab/*.js.
//
// id        saved progress key: never change it once published
// level     easy | medium | hard | expert           kind: syntax | runtime | logic | edge | performance
// concepts  skill tags (used for progress tracking and, later, the Skill Gap Detector)
// ticket    the bug report the learner starts from
// code      the broken code (main.py / main.js)       fix: one correct version (shown after solving)
// bugs      one entry per bug: the line numbers where the bug can fairly be said to live
// demo      run after the code when the learner presses Run, to reproduce the report
// tests     { name, call, expect } value check · { name, call, raises } · { name, call, prints } · hidden: true
// hints     three steps, from a nudge to nearly the answer
// why       why the original was wrong                fixWhy: why the fix works
export const LEVELS = [
  { id: "easy", name: "Easy", xp: 20, color: "#2fb457" },
  { id: "medium", name: "Medium", xp: 30, color: "#f9a912" },
  { id: "hard", name: "Hard", xp: 45, color: "#ec2a5c" },
  { id: "expert", name: "Expert", xp: 60, color: "#7b4fd6" }
];

export const KINDS = {
  syntax: { name: "Syntax", icon: "✏️", blurb: "The code can't even be read by the language." },
  runtime: { name: "Runtime", icon: "💥", blurb: "It starts, then crashes with an error." },
  logic: { name: "Logic", icon: "🧠", blurb: "No error, just the wrong answer." },
  edge: { name: "Edge case", icon: "🧪", blurb: "Works for normal input, breaks at the edges." },
  performance: { name: "Performance", icon: "🐢", blurb: "Right answer, far too slow." }
};

export const CASES = [
  {
    id: "bh-start-add", lang: "javascript", level: "easy", starter: true, kind: "logic", concepts: ["numbers", "operators"],
    title: "Add two numbers",
    ticket: { text: "Fix add so that add(2, 3) gives 5. Only one operator needs to change." },
    code: "function add(a, b) {\n  return a - b;\n}",
    fix: "function add(a, b) {\n  return a + b;\n}",
    bugs: [[2]], demo: "console.log(add(2, 3));",
    tests: [
      { name: "2 plus 3 is 5", call: "add(2, 3)", expect: "5" },
      { name: "4 plus 0 is 4", call: "add(4, 0)", expect: "4" }
    ],
    hints: ["Read the line that starts with return.", "A minus sign subtracts.", "Change a - b to a + b."],
    why: "The minus sign subtracts b from a.", fixWhy: "The plus sign adds the two numbers."
  },
  {
    id: "bh-start-hello", lang: "python", level: "easy", starter: true, kind: "syntax", concepts: ["strings", "quotes"],
    title: "Close the quotation marks",
    ticket: { text: "Make greet() give back the word Hello. One quotation mark is missing." },
    code: 'def greet():\n    return "Hello',
    fix: 'def greet():\n    return "Hello"',
    bugs: [[2]], demo: "print(greet())",
    tests: [{ name: "greet() returns Hello", call: "greet()", expect: '"Hello"' }],
    hints: ["Look at the word Hello.", "A string needs a quotation mark at both ends.", 'Add a closing " after Hello.'],
    why: "Python reached the end of the line before the string ended.", fixWhy: "Matching quotation marks tell Python where the text starts and ends."
  },
  {
    id: "bh-start-double", lang: "python", level: "easy", starter: true, kind: "logic", concepts: ["numbers", "multiplication"],
    title: "Double a number",
    ticket: { text: "Fix double so that double(4) gives 8 and double(7) gives 14." },
    code: "def double(n):\n    return n + 2",
    fix: "def double(n):\n    return n * 2",
    bugs: [[2]], demo: "print(double(4))",
    tests: [
      { name: "Double 4 is 8", call: "double(4)", expect: "8" },
      { name: "Double 7 is 14", call: "double(7)", expect: "14" }
    ],
    hints: ["Double means two copies of the same number.", "Which operator multiplies?", "Change n + 2 to n * 2."],
    why: "Adding 2 gives 6 when n is 4, not 8.", fixWhy: "Multiplying by 2 doubles the number."
  },
  {
    id: "bh-start-first", lang: "javascript", level: "easy", starter: true, kind: "logic", concepts: ["arrays", "indexes"],
    title: "Pick the first colour",
    ticket: { text: 'Make firstColor(["red", "blue"]) give back "red" instead of "blue".' },
    code: "function firstColor(colors) {\n  return colors[1];\n}",
    fix: "function firstColor(colors) {\n  return colors[0];\n}",
    bugs: [[2]], demo: 'console.log(firstColor(["red", "blue"]));',
    tests: [
      { name: "Red is first", call: 'firstColor(["red", "blue"])', expect: '"red"' },
      { name: "Green is first", call: 'firstColor(["green"])', expect: '"green"' }
    ],
    hints: ["The number in square brackets picks a position.", "Arrays in JavaScript start at position 0.", "Change colors[1] to colors[0]."],
    why: "Position 1 is the second item.", fixWhy: "Position 0 is the first item."
  },
  // ---------------- Easy ----------------
  {
    id: "bh-e1", lang: "python", level: "easy", kind: "syntax", concepts: ["conditions", "syntax"],
    title: "Greeting service won’t start",
    ticket: { from: "Support team", severity: "Blocker", text: "The welcome screen is blank for everyone. The logs say the greeting module failed to load. Expected: greet(\"Ada\") returns \"Hello, Ada!\" and an empty name gets \"Hello, stranger!\"." },
    code: `def greet(name):
    if name == ""
        return "Hello, stranger!"
    return "Hello, " + name + "!"
`,
    fix: `def greet(name):
    if name == "":
        return "Hello, stranger!"
    return "Hello, " + name + "!"
`,
    bugs: [[2]],
    demo: `print(greet("Ada"))`,
    tests: [
      { name: "greet(\"Ada\") says hello", call: `greet("Ada")`, expect: `"Hello, Ada!"` },
      { name: "An empty name is a stranger", call: `greet("")`, expect: `"Hello, stranger!"` }
    ],
    hints: [
      "Press Run and read the last line of the error. Which line number does Python point at?",
      "In Python, lines that start a block (if, for, def, while) need something at the end.",
      "Line 2 is missing a colon. It should end with  :"
    ],
    why: "Python reads the whole file before running any of it. An if line has to end with a colon, which says “the indented block starts here”. Without it Python can’t make sense of the file, so nothing runs at all. That’s a syntax error.",
    fixWhy: "With the colon in place Python knows the indented return belongs to the if. Syntax errors are the friendliest bugs: the error points straight at the line."
  },
  {
    id: "bh-e2", lang: "python", level: "easy", kind: "runtime", concepts: ["strings", "types"],
    title: "Scoreboard crashes when a score comes in",
    ticket: { from: "Game team", severity: "High", text: "Every time a player finishes a round, the scoreboard crashes. Expected: score_message(\"Mia\", 12) returns \"Mia scored 12 points\"." },
    code: `def score_message(name, points):
    return name + " scored " + points + " points"
`,
    fix: `def score_message(name, points):
    return name + " scored " + str(points) + " points"
`,
    bugs: [[2]],
    demo: `print(score_message("Mia", 12))`,
    tests: [
      { name: "Mia scored 12", call: `score_message("Mia", 12)`, expect: `"Mia scored 12 points"` },
      { name: "A score of zero still works", call: `score_message("Leo", 0)`, expect: `"Leo scored 0 points"` }
    ],
    hints: [
      "Run it. The error type is TypeError. What two types is + being asked to join?",
      "name is text (a str) but points is a number (an int). Python won’t glue text and numbers with +.",
      "Turn the number into text first: str(points). An f-string works too: f\"{name} scored {points} points\"."
    ],
    why: "+ means “add” for numbers and “join” for text. Python refuses to guess what \"scored \" + 12 should mean, so it stops with a TypeError while the program is running. That’s a runtime error: the file was valid, but one operation wasn’t possible.",
    fixWhy: "str(points) turns 12 into \"12\", so every piece is text and + can join them."
  },
  {
    id: "bh-e3", lang: "python", level: "easy", kind: "logic", concepts: ["loops", "range", "off-by-one"],
    title: "Countdown list is missing a number",
    ticket: { from: "Teacher dashboard", severity: "Medium", text: "count_up(5) should list 1, 2, 3, 4, 5 for the class counter, but students only see up to 4. No error appears." },
    code: `def count_up(n):
    """Return the numbers 1, 2, ..., n as a list."""
    numbers = []
    for i in range(1, n):
        numbers.append(i)
    return numbers
`,
    fix: `def count_up(n):
    """Return the numbers 1, 2, ..., n as a list."""
    numbers = []
    for i in range(1, n + 1):
        numbers.append(i)
    return numbers
`,
    bugs: [[4]],
    demo: `print(count_up(5))`,
    tests: [
      { name: "count_up(5) goes to 5", call: `count_up(5)`, expect: `[1, 2, 3, 4, 5]` },
      { name: "count_up(1) is just [1]", call: `count_up(1)`, expect: `[1]` },
      { name: "count_up(0) is empty", call: `count_up(0)`, expect: `[]`, hidden: true }
    ],
    hints: [
      "There’s no error, so the loop must stop one step too early. Which line decides where it stops?",
      "range(a, b) counts from a up to b, but never includes b itself.",
      "To include n, the loop needs range(1, n + 1)."
    ],
    why: "range(1, n) stops before n. That’s an off-by-one error, one of the most common logic bugs. The code runs fine and gives an answer that’s almost right, which is exactly why it’s easy to miss.",
    fixWhy: "range(1, n + 1) stops before n + 1, so n itself is included. When the end of a range matters, test the edges: count_up(1) and count_up(0)."
  },
  {
    id: "bh-e4", lang: "javascript", level: "easy", kind: "logic", concepts: ["conditions", "operators"],
    title: "Everyone is treated as an adult",
    ticket: { from: "Sign-up form", severity: "High", text: "A 12-year-old was able to create an adult account. isAdult(age) should be true only for ages 18 and up." },
    code: `function isAdult(age) {
  if (age = 18) {
    return true;
  }
  return age > 18;
}
`,
    fix: `function isAdult(age) {
  if (age === 18) {
    return true;
  }
  return age > 18;
}
`,
    bugs: [[2]],
    demo: `console.log(isAdult(12));`,
    tests: [
      { name: "18 is an adult", call: `isAdult(18)`, expect: `true` },
      { name: "30 is an adult", call: `isAdult(30)`, expect: `true` },
      { name: "12 is not an adult", call: `isAdult(12)`, expect: `false` },
      { name: "17 is not an adult", call: `isAdult(17)`, expect: `false`, hidden: true }
    ],
    hints: [
      "isAdult(12) returns true. Which line could make every age return true?",
      "In JavaScript a single = means “put this value in the box”. It doesn’t compare.",
      "Line 2 assigns 18 to age, and 18 counts as true. Compare with === instead (or just return age >= 18)."
    ],
    why: "age = 18 doesn’t ask “is age 18?”. It sets age to 18, and the whole expression is worth 18, which JavaScript treats as true. So the if always runs and everyone is an adult.",
    fixWhy: "=== compares without changing anything. A shorter fix is return age >= 18;"
  },

  // ---------------- Medium ----------------
  {
    id: "bh-m1", lang: "python", level: "medium", kind: "edge", concepts: ["lists", "functions", "edge-cases"],
    title: "New students crash the grade dashboard",
    ticket: { from: "School portal", severity: "Critical", text: "The dashboard works for everyone except brand-new students with no grades yet: the page crashes. Product says a student with no grades should show an average of 0." },
    code: `def average(scores):
    total = 0
    for s in scores:
        total += s
    return total / len(scores)
`,
    fix: `def average(scores):
    if not scores:
        return 0
    total = 0
    for s in scores:
        total += s
    return total / len(scores)
`,
    bugs: [[5]],
    demo: `print(average([80, 90]))
print(average([]))`,
    tests: [
      { name: "average([80, 90]) is 85", call: `average([80, 90])`, expect: `85.0` },
      { name: "One grade is its own average", call: `average([7])`, expect: `7.0` },
      { name: "No grades gives 0", call: `average([])`, expect: `0` },
      { name: "Negative scores still average", call: `average([-4, 4, 3])`, expect: `1.0`, hidden: true }
    ],
    hints: [
      "Run it: the first print works, the second crashes. What’s different about an empty list?",
      "With no scores, len(scores) is 0. What happens when you divide by 0?",
      "Before dividing, check for an empty list: if not scores: return 0"
    ],
    why: "For an empty list the loop never runs, total stays 0, and the last line computes 0 / 0. Python stops with ZeroDivisionError. The code is fine for “normal” input, and that’s what makes it an edge-case bug.",
    fixWhy: "Handling the empty list first means the division only happens when len(scores) is at least 1. When you write a function, always ask: what if the input is empty?"
  },
  {
    id: "bh-m2", lang: "python", level: "medium", kind: "logic", concepts: ["functions", "lists", "references"],
    title: "Shoppers see someone else’s cart",
    ticket: { from: "Shop team", severity: "Critical", text: "Each call to add_item without a cart should start a new, empty cart. Instead the second customer sees the first customer’s items too." },
    code: `def add_item(item, cart=[]):
    cart.append(item)
    return cart
`,
    fix: `def add_item(item, cart=None):
    if cart is None:
        cart = []
    cart.append(item)
    return cart
`,
    bugs: [[1]],
    demo: `print(add_item("pen"))
print(add_item("book"))`,
    tests: [
      { name: "First shopper gets just a pen", call: `add_item("pen")`, expect: `["pen"]` },
      { name: "Second shopper gets just a book", call: `add_item("book")`, expect: `["book"]` },
      { name: "An existing cart keeps its items", call: `add_item("x", ["a"])`, expect: `["a", "x"]` },
      { name: "A third shopper also starts empty", call: `add_item("mug")`, expect: `["mug"]`, hidden: true }
    ],
    hints: [
      "Run it and look at the second print. Where could the pen have been remembered?",
      "A default value like [] is created once, when the function is defined, not each time it’s called.",
      "Use cart=None as the default, then make a fresh list inside: if cart is None: cart = []"
    ],
    why: "The default list [] is made once, when Python reads the def line. Every call that leaves out cart gets that same list, so items pile up between customers. This is Python’s famous “mutable default argument” bug.",
    fixWhy: "None can’t be changed, so it’s a safe default. The new list is created inside the function, so every call gets its own."
  },
  {
    id: "bh-m3", lang: "python", level: "medium", kind: "logic", concepts: ["loops", "lists"],
    title: "Filter lets negative numbers through",
    ticket: { from: "Data team", severity: "Medium", text: "remove_negatives should return the list without any negative numbers. For [-1, -2, 3] it returns [-2, 3]." },
    code: `def remove_negatives(numbers):
    for n in numbers:
        if n < 0:
            numbers.remove(n)
    return numbers
`,
    fix: `def remove_negatives(numbers):
    return [n for n in numbers if n >= 0]
`,
    bugs: [[2, 4]],
    demo: `print(remove_negatives([-1, -2, 3]))`,
    tests: [
      { name: "One negative in the middle", call: `remove_negatives([1, -2, 3])`, expect: `[1, 3]` },
      { name: "Two negatives in a row", call: `remove_negatives([-1, -2, 3])`, expect: `[3]` },
      { name: "Zero is not negative", call: `remove_negatives([0, -1])`, expect: `[0]` },
      { name: "All negatives", call: `remove_negatives([-5, -5, -5])`, expect: `[]`, hidden: true }
    ],
    hints: [
      "It only fails when two negatives sit next to each other. What does the loop do after removing one?",
      "The loop walks through the list by position, but remove() shifts everything after it one step left.",
      "Don’t change a list while looping over it. Build a new one: return [n for n in numbers if n >= 0]"
    ],
    why: "The for loop keeps track of a position. Removing -1 at position 0 slides -2 into position 0, but the loop has already moved on to position 1, so -2 is never checked. Changing a list while you loop over it skips items.",
    fixWhy: "A new list is built from the old one, which stays the same while we read it, so no item can be skipped."
  },
  {
    id: "bh-m4", lang: "javascript", level: "medium", kind: "logic", concepts: ["arrays", "sorting"],
    title: "Leaderboard order is weird",
    ticket: { from: "Game team", severity: "Medium", text: "The leaderboard shows 10, 100, 9 instead of 9, 10, 100. sortScores should sort numbers from smallest to largest." },
    code: `function sortScores(scores) {
  return scores.sort();
}
`,
    fix: `function sortScores(scores) {
  return scores.sort((a, b) => a - b);
}
`,
    bugs: [[2]],
    demo: `console.log(sortScores([10, 9, 100]));`,
    tests: [
      { name: "Small lists look fine", call: `sortScores([3, 1, 2])`, expect: `[1, 2, 3]` },
      { name: "10, 9, 100 sorts by size", call: `sortScores([10, 9, 100])`, expect: `[9, 10, 100]` },
      { name: "Negative numbers", call: `sortScores([-5, 20, 3])`, expect: `[-5, 3, 20]`, hidden: true }
    ],
    hints: [
      "Single-digit numbers sort correctly. What do 10 and 100 have in common with 1?",
      "With no arguments, sort() compares values as text, letter by letter: \"10\" comes before \"9\" like \"ba\" comes before \"c\".",
      "Give sort a compare function: scores.sort((a, b) => a - b)"
    ],
    why: "JavaScript’s sort() turns values into strings by default and sorts them like words in a dictionary. \"100\" starts with \"1\", so it lands before \"9\".",
    fixWhy: "(a, b) => a - b returns a negative number when a should go first. sort uses that to order by numeric size."
  },

  // ---------------- Hard ----------------
  {
    id: "bh-h1", lang: "python", level: "hard", kind: "logic", concepts: ["searching", "loops", "off-by-one"],
    title: "Search can’t find the last item",
    ticket: { from: "Library app", severity: "High", text: "Searching the sorted catalogue sometimes says a book is missing when it’s on the shelf. find([1, 3, 5], 5) returns -1." },
    code: `def find(items, target):
    """Binary search: index of target in the sorted list items, or -1."""
    low, high = 0, len(items) - 1
    while low < high:
        mid = (low + high) // 2
        if items[mid] == target:
            return mid
        elif items[mid] < target:
            low = mid + 1
        else:
            high = mid - 1
    return -1
`,
    fix: `def find(items, target):
    """Binary search: index of target in the sorted list items, or -1."""
    low, high = 0, len(items) - 1
    while low <= high:
        mid = (low + high) // 2
        if items[mid] == target:
            return mid
        elif items[mid] < target:
            low = mid + 1
        else:
            high = mid - 1
    return -1
`,
    bugs: [[4]],
    demo: `print(find([1, 3, 5], 5))`,
    tests: [
      { name: "Finds an item in the middle", call: `find([1, 3, 5, 7, 9], 7)`, expect: `3` },
      { name: "Finds the last item", call: `find([1, 3, 5], 5)`, expect: `2` },
      { name: "Finds the only item", call: `find([7], 7)`, expect: `0` },
      { name: "Missing item gives -1", call: `find([1, 3, 5], 4)`, expect: `-1` },
      { name: "Empty list gives -1", call: `find([], 1)`, expect: `-1`, hidden: true }
    ],
    hints: [
      "Try find([7], 7) in your head. How many times does the loop run?",
      "low and high are both 0. Should the loop still check that one position?",
      "When low == high there’s still one item left to check. The condition must be low <= high."
    ],
    why: "low and high mark the part of the list that might still hold the target, including both ends. When they meet there is still one item to check, but while low < high has already stopped. That’s a boundary (off-by-one) bug in the loop condition.",
    fixWhy: "while low <= high keeps checking until the search range is really empty (low > high), so the last remaining item is always looked at."
  },
  {
    id: "bh-h2", lang: "python", level: "hard", kind: "logic", concepts: ["recursion", "dictionaries"],
    title: "Disk usage report is far too small",
    ticket: { from: "Cloud storage", severity: "High", text: "total_size should add up every file in a folder and all its subfolders. Folders with subfolders report only part of their size." },
    code: `def total_size(folder):
    """folder = {"files": [sizes...], "folders": [more folders...]}"""
    size = sum(folder["files"])
    for sub in folder["folders"]:
        size = total_size(sub)
    return size
`,
    fix: `def total_size(folder):
    """folder = {"files": [sizes...], "folders": [more folders...]}"""
    size = sum(folder["files"])
    for sub in folder["folders"]:
        size += total_size(sub)
    return size
`,
    bugs: [[5]],
    demo: `photos = {"files": [5, 5], "folders": []}
home = {"files": [10], "folders": [photos]}
print(total_size(home))`,
    tests: [
      { name: "A folder with only files", call: `total_size({"files": [1, 2, 3], "folders": []})`, expect: `6` },
      { name: "One subfolder", call: `total_size({"files": [10], "folders": [{"files": [5, 5], "folders": []}]})`, expect: `20` },
      { name: "Two subfolders", call: `total_size({"files": [1], "folders": [{"files": [2], "folders": []}, {"files": [3], "folders": []}]})`, expect: `6` },
      { name: "Folders inside folders", call: `total_size({"files": [], "folders": [{"files": [4], "folders": [{"files": [6], "folders": []}]}]})`, expect: `10`, hidden: true }
    ],
    hints: [
      "The demo should print 20 but prints 10. Whose size is being kept, and whose is lost?",
      "Each time round the loop, what happens to the size counted so far?",
      "Line 5 replaces size instead of adding to it. Use size += total_size(sub)."
    ],
    why: "The recursion itself is right: each subfolder’s total is worked out correctly. But = throws away what was counted so far and keeps only the last subfolder’s size.",
    fixWhy: "+= adds each subfolder’s total to the running size. For recursion bugs, check two things: is the base case right, and is each recursive result combined correctly?"
  },
  {
    id: "bh-h3", lang: "python", level: "hard", kind: "logic", concepts: ["lists", "references", "2d-lists"],
    title: "Clicking one seat books a whole column",
    ticket: { from: "Cinema booking", severity: "Critical", text: "make_grid builds the seat map. Booking seat (0, 0) marks the first seat of every row as taken." },
    code: `def make_grid(rows, cols):
    """A rows x cols grid of 0s (0 = free seat)."""
    return [[0] * cols] * rows

def book(grid, r, c):
    grid[r][c] = 1
    return grid
`,
    fix: `def make_grid(rows, cols):
    """A rows x cols grid of 0s (0 = free seat)."""
    return [[0] * cols for _ in range(rows)]

def book(grid, r, c):
    grid[r][c] = 1
    return grid
`,
    bugs: [[3]],
    demo: `print(book(make_grid(3, 2), 0, 0))`,
    tests: [
      { name: "A new grid is all free", call: `make_grid(2, 3)`, expect: `[[0, 0, 0], [0, 0, 0]]` },
      { name: "Booking one seat changes only that seat", call: `book(make_grid(2, 2), 0, 0)`, expect: `[[1, 0], [0, 0]]` },
      { name: "Rows are separate lists", call: `(lambda g: g[0] is not g[1])(make_grid(2, 2))`, expect: `True` },
      { name: "Bottom-right seat", call: `book(make_grid(3, 3), 2, 2)`, expect: `[[0, 0, 0], [0, 0, 0], [0, 0, 1]]`, hidden: true }
    ],
    hints: [
      "The grid prints fine, but changing one row changes every row. How many different row lists really exist?",
      "list * n doesn’t copy the inner list. It repeats a reference to the same list n times.",
      "Build each row separately: [[0] * cols for _ in range(rows)]"
    ],
    why: "[[0] * cols] * rows makes one row list and then a list holding that same row several times, like several labels stuck on one box. Changing grid[0][0] changes the shared row, so it shows up in every “row”.",
    fixWhy: "The list comprehension runs [0] * cols once per row, making a separate list each time. Numbers are safe to repeat with *. Lists inside lists aren’t."
  },
  {
    id: "bh-h4", lang: "python", level: "hard", kind: "logic", concepts: ["classes", "objects", "references"],
    title: "Every playlist has the same songs",
    ticket: { from: "Music app", severity: "High", text: "Users report that adding a song to their gym playlist also adds it to their sleep playlist. Each Playlist should have its own songs." },
    code: `class Playlist:
    songs = []

    def __init__(self, name):
        self.name = name

    def add(self, song):
        if song not in self.songs:
            self.songs.append(song)
        return len(self.songs)
`,
    fix: `class Playlist:
    def __init__(self, name):
        self.name = name
        self.songs = []

    def add(self, song):
        if song not in self.songs:
            self.songs.append(song)
        return len(self.songs)
`,
    bugs: [[2]],
    demo: `gym = Playlist("Gym")
sleep = Playlist("Sleep")
gym.add("Run Fast")
print(sleep.songs)`,
    tests: [
      { name: "Adding returns the song count", call: `Playlist("A").add("x")`, expect: `1` },
      { name: "New playlists start empty", call: `(lambda a, b: (a.add("x"), b.songs)[1])(Playlist("A"), Playlist("B"))`, expect: `[]` },
      { name: "No duplicates", call: `(lambda p: (p.add("x"), p.add("x")))(Playlist("A"))`, expect: `(1, 1)` },
      { name: "Two playlists stay separate", call: `(lambda a, b: (a.add("x"), b.add("y"), a.songs)[2])(Playlist("A"), Playlist("B"))`, expect: `["x"]`, hidden: true }
    ],
    hints: [
      "The sleep playlist was never touched, yet it has a song. Where is songs stored?",
      "A variable written directly inside class (not inside a method) belongs to the class, so all objects share it.",
      "Give each object its own list in __init__: self.songs = []"
    ],
    why: "songs = [] at class level makes one list stored on the class itself. self.songs finds that shared list because the object has none of its own. Every Playlist reads and appends to the same list.",
    fixWhy: "self.songs = [] inside __init__ runs once per new object, so each playlist gets its own list. Class-level values are fine for constants, but not for data each object should own."
  },
  {
    id: "bh-h5", lang: "javascript", level: "hard", kind: "logic", concepts: ["closures", "scope", "loops"],
    title: "All the buttons say the same number",
    ticket: { from: "Web team", severity: "Medium", text: "makeCounters(3) creates three functions. The first should return 0, the second 1 and the third 2, but they all return 3." },
    code: `function makeCounters(n) {
  const counters = [];
  for (var i = 0; i < n; i++) {
    counters.push(function () { return i; });
  }
  return counters;
}
`,
    fix: `function makeCounters(n) {
  const counters = [];
  for (let i = 0; i < n; i++) {
    counters.push(function () { return i; });
  }
  return counters;
}
`,
    bugs: [[3]],
    demo: `console.log(makeCounters(3).map(f => f()));`,
    tests: [
      { name: "Three counters return 0, 1, 2", call: `makeCounters(3).map(f => f())`, expect: `[0, 1, 2]` },
      { name: "One counter returns 0", call: `makeCounters(1)[0]()`, expect: `0` },
      { name: "Five counters", call: `makeCounters(5).map(f => f())`, expect: `[0, 1, 2, 3, 4]`, hidden: true }
    ],
    hints: [
      "Each function returns i. But which i: the one from when it was made, or i as it is now?",
      "var makes a single i for the whole function. Every counter remembers that same variable, and it ends at 3.",
      "Use let in the for loop. let creates a fresh i for every pass of the loop."
    ],
    why: "A closure remembers a variable, not a snapshot of its value. With var there is only one i, and by the time any counter is called the loop has finished and i is 3.",
    fixWhy: "for (let i …) gives each pass of the loop its own i, so each closure remembers a different variable holding 0, 1, 2…"
  },

  // ---------------- Expert ----------------
  {
    id: "bh-x1", lang: "python", level: "expert", kind: "edge", concepts: ["sorting", "lists", "algorithms", "edge-cases"],
    title: "Calendar merges meetings wrongly (3 bugs)",
    ticket: { from: "Calendar team", severity: "High", text: "merge(intervals) should combine overlapping meetings [start, end]. Meetings that just touch (one ends at 4, the next starts at 4) count as one block. Several reports: blocks out of order, a short meeting cutting a long one short, and touching meetings left apart. There are three separate bugs." },
    code: `def merge(intervals):
    """Merge overlapping [start, end] intervals. Touching ones merge too."""
    merged = []
    for start, end in intervals:
        if merged and start < merged[-1][1]:
            merged[-1][1] = end
        else:
            merged.append([start, end])
    return merged
`,
    fix: `def merge(intervals):
    """Merge overlapping [start, end] intervals. Touching ones merge too."""
    merged = []
    for start, end in sorted(intervals):
        if merged and start <= merged[-1][1]:
            merged[-1][1] = max(merged[-1][1], end)
        else:
            merged.append([start, end])
    return merged
`,
    bugs: [[4], [5], [6]],
    demo: `print(merge([[1, 4], [4, 5]]))
print(merge([[1, 10], [2, 3]]))
print(merge([[8, 10], [1, 3], [2, 6]]))`,
    tests: [
      { name: "Simple overlap", call: `merge([[1, 3], [2, 6], [8, 10]])`, expect: `[[1, 6], [8, 10]]` },
      { name: "Touching meetings merge", call: `merge([[1, 4], [4, 5]])`, expect: `[[1, 5]]` },
      { name: "A meeting inside another", call: `merge([[1, 10], [2, 3]])`, expect: `[[1, 10]]` },
      { name: "Unsorted input", call: `merge([[8, 10], [1, 3], [2, 6]])`, expect: `[[1, 6], [8, 10]]` },
      { name: "No meetings", call: `merge([])`, expect: `[]` },
      { name: "Everything collapses into one", call: `merge([[5, 6], [1, 2], [2, 5], [3, 4]])`, expect: `[[1, 6]]`, hidden: true }
    ],
    hints: [
      "Run the three demo lines. Each one shows a different bug. Fix them one at a time and re-run.",
      "Bug A: the loop assumes meetings arrive in start order. Bug B: touching means start equals the previous end. Bug C: a short meeting inside a long one shouldn’t shrink it.",
      "Loop over sorted(intervals); compare with <=; and set the end to max(merged[-1][1], end)."
    ],
    why: "Three separate assumptions were wrong. (1) Comparing with the last merged block only works if meetings are sorted by start time. (2) < misses meetings that touch exactly. (3) Setting the end to the new meeting’s end shrinks a block when the new meeting sits inside it.",
    fixWhy: "Sorting first means any overlap can only be with the last block. <= catches touching meetings. max() keeps whichever end is later. With several bugs, fix one, re-run, and watch which tests turn green."
  },
  {
    id: "bh-x2", lang: "python", level: "expert", kind: "performance", concepts: ["loops", "sets", "complexity"],
    title: "Fraud check times out on big days",
    ticket: { from: "Payments", severity: "Critical", text: "first_repeat finds the first transaction ID that appears twice. It’s correct, but on busy days (100,000+ transactions) the job never finishes. It must handle 100,000 items in well under a second." },
    code: `def first_repeat(items):
    """Return the first item that appears for a second time, or None."""
    for i in range(len(items)):
        for j in range(i):
            if items[j] == items[i]:
                return items[i]
    return None
`,
    fix: `def first_repeat(items):
    """Return the first item that appears for a second time, or None."""
    seen = set()
    for item in items:
        if item in seen:
            return item
        seen.add(item)
    return None
`,
    bugs: [[3, 4, 5]],
    demo: `print(first_repeat([3, 1, 4, 1, 5]))`,
    tests: [
      { name: "Finds the first repeat", call: `first_repeat([3, 1, 4, 1, 5])`, expect: `1` },
      { name: "The earliest second appearance wins", call: `first_repeat(["a", "b", "b", "a"])`, expect: `"b"` },
      { name: "No repeats gives None", call: `first_repeat([1, 2, 3])`, expect: `None` },
      { name: "100,000 items, repeat at the end", call: `first_repeat(list(range(100000)) + [99999])`, expect: `99999`, hidden: true }
    ],
    hints: [
      "Small tests pass. Count roughly how many comparisons the nested loops make for 100,000 items.",
      "For each item, the inner loop re-reads everything before it: about n × n / 2 steps, around 5 billion here. Can you remember what you’ve seen instead?",
      "Keep a set of items seen so far. Checking “item in seen” takes about the same time however big the set is."
    ],
    why: "The nested loops compare every item with every earlier item, so the work grows with n² (quadratic time). 100,000 items means about 5,000,000,000 comparisons. The answer would be right, but it would take far too long.",
    fixWhy: "A set answers “have I seen this?” almost instantly, so the function looks at each item once. That’s linear time: 100,000 steps instead of 5 billion."
  },
  {
    id: "bh-x3", lang: "javascript", level: "expert", kind: "logic", concepts: ["objects", "references", "arrays"],
    title: "Editing a draft changes the published post (2 bugs)",
    ticket: { from: "Blog editor", severity: "High", text: "addTag(post, tag) should return a NEW post with the tag added, leave the original post untouched, and never add the same tag twice. Right now the published post changes as you edit, and duplicate tags appear. There are two bugs." },
    code: `function addTag(post, tag) {
  const copy = { ...post };
  if (copy.tags.indexOf(tag)) {
    copy.tags.push(tag);
  }
  return copy;
}
`,
    fix: `function addTag(post, tag) {
  const copy = { ...post, tags: [...post.tags] };
  if (!copy.tags.includes(tag)) {
    copy.tags.push(tag);
  }
  return copy;
}
`,
    bugs: [[2, 4], [3]],
    demo: `const post = { title: "Hello", tags: ["news", "tech"] };
addTag(post, "tech");
addTag(post, "ai");
console.log("Published post:", post.tags);`,
    tests: [
      { name: "Adds a new tag", call: `addTag({ title: "a", tags: ["x"] }, "y").tags`, expect: `["x", "y"]` },
      { name: "Original post is untouched", call: `(() => { const p = { title: "a", tags: ["x"] }; addTag(p, "y"); return p.tags; })()`, expect: `["x"]` },
      { name: "No duplicate (tag in 2nd place)", call: `addTag({ title: "a", tags: ["x", "y"] }, "y").tags`, expect: `["x", "y"]` },
      { name: "Works with no tags yet", call: `addTag({ title: "a", tags: [] }, "z").tags`, expect: `["z"]` },
      { name: "No duplicate (tag in 1st place)", call: `addTag({ title: "a", tags: ["x"] }, "x").tags`, expect: `["x"]`, hidden: true }
    ],
    hints: [
      "Two separate problems: (1) the original changes, (2) duplicates appear. Run the demo and watch both arrays.",
      "{ ...post } copies the top level only: copy.tags is still the very same array as post.tags. And indexOf returns a position. When is a position “falsy”?",
      "Copy the array too: { ...post, tags: [...post.tags] }. And check membership with !copy.tags.includes(tag)."
    ],
    why: "Bug 1: the spread copy is shallow. The new object holds a reference to the same tags array, so push changes the original post too. Bug 2: indexOf returns -1 when the tag is missing (truthy) and a position when it’s found. Only position 0 counts as false, so a tag found anywhere else gets added again.",
    fixWhy: "[...post.tags] makes a separate array, so the original is safe. includes() returns a real true/false, so the check means exactly “not already there”."
  }
];
