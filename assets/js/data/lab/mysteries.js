// Daily Mystery: one programming, maths or logic puzzle a day. Everyone gets the same one on the
// same date (picked by date, see assets/js/pages/lab/daily.js). Three attempts; fewer tries = more XP.
//
// kind: code | math | logic · lang: language of `code` (for code puzzles)
// answer: accepted answers. Typed answers are compared after trimming, lower-casing,
//         removing spaces and treating " and ' the same. choices: show buttons instead of a text box
//         (answer then holds the right choice's exact text).
export const STARTER_MYSTERIES = [
  { id: "start-01", kind: "code", lang: "python", title: "Add the scores",
    ask: "What does this print?", code: "print(4 + 3)",
    choices: ["43", "7", "1"], answer: ["7"],
    hint: "Both values are numbers.", explain: "The + sign adds 4 and 3 to make 7." },
  { id: "start-02", kind: "math", title: "Equal shares",
    ask: "You share 12 stickers equally among 3 people. How many does each person get?",
    choices: ["3", "4", "6"], answer: ["4"],
    hint: "Find which number multiplied by 3 gives 12.", explain: "12 ÷ 3 = 4 stickers each." },
  { id: "start-03", kind: "logic", title: "One more pair",
    ask: "What comes next: 2, 4, 6, 8, …?",
    choices: ["9", "10", "12"], answer: ["10"],
    hint: "Compare 4 with 2, then 6 with 4.", explain: "Each number is 2 more than the last, so 8 becomes 10." },
  { id: "start-04", kind: "code", lang: "javascript", title: "Join two words",
    ask: "What does this print?", code: 'console.log("Hi " + "Mia");',
    choices: ["HiMia", "Hi + Mia", "Hi Mia"], answer: ["Hi Mia"],
    hint: 'Look for the space inside "Hi ".', explain: "With text, + joins both parts and keeps the space after Hi." },
  { id: "start-05", kind: "code", lang: "python", title: "Count the items",
    ask: "What does this print?", code: 'colors = ["red", "blue", "green"]\nprint(len(colors))',
    choices: ["2", "3", "4"], answer: ["3"],
    hint: "Each colour is one item.", explain: "len(colors) counts the three items in the list." },
  { id: "start-06", kind: "math", title: "Change for a snack",
    ask: "You have 20 taka and spend 7. How many taka are left?",
    choices: ["12", "13", "27"], answer: ["13"],
    hint: "Subtract the cost from what you had.", explain: "20 − 7 = 13 taka." },
  { id: "start-07", kind: "logic", title: "First in line",
    ask: "Mia is ahead of Leo. Ada is ahead of Mia. Who is first?",
    choices: ["Mia", "Leo", "Ada"], answer: ["Ada"],
    hint: "Mia is between two people.", explain: "From front to back the line is Ada, Mia, Leo." },
  { id: "start-08", kind: "code", lang: "javascript", title: "The first colour",
    ask: "What does this print?", code: 'const colors = ["red", "blue"];\nconsole.log(colors[0]);',
    choices: ["red", "blue", "0"], answer: ["red"],
    hint: "Array positions start at 0.", explain: "colors[0] is the first item, red." }
];

// Keep the old date-to-puzzle mapping for previous results and today's in-progress puzzle.
export const MYSTERIES = [
  { id: "m01", kind: "code", lang: "python", title: "Two names, one list",
    ask: "What does this print?", code: `x = [1, 2, 3]
y = x
y.append(4)
print(len(x))`, answer: ["4"],
    hint: "Does y = x make a copy, or a second name for the same list?",
    explain: "y = x doesn’t copy anything. Both names point to the same list, so appending through y changes x too. len(x) is 4." },
  { id: "m02", kind: "math", title: "Zeros at the end",
    ask: "How many zeros are at the end of 25! (that’s 25 × 24 × 23 × … × 1)?", answer: ["6"],
    hint: "Every zero at the end comes from a 10 = 2 × 5. There are plenty of 2s, so count the 5s.",
    explain: "Multiples of 5 up to 25: 5, 10, 15, 20, 25. That’s five, and 25 = 5 × 5 gives one extra 5. 5 + 1 = 6 trailing zeros." },
  { id: "m03", kind: "logic", title: "Bat and ball",
    ask: "A bat and a ball cost $1.10 together. The bat costs $1.00 more than the ball. How many cents does the ball cost?", answer: ["5", "5c", "5cents", "0.05", "$0.05"],
    hint: "If the ball were 10 cents, the bat would be $1.10. Would the total still be $1.10?",
    explain: "Ball = b, bat = b + 1.00. So 2b + 1.00 = 1.10, which gives b = 0.05. The ball costs 5 cents. Most people’s first guess, 10 cents, makes the total $1.20." },
  { id: "m04", kind: "code", lang: "python", title: "Almost 0.3",
    ask: "What does this print?", code: `print(0.1 + 0.2 == 0.3)`, choices: ["True", "False", "It raises an error"], answer: ["False"],
    hint: "Computers store decimals in binary. Can 0.1 be stored exactly in binary?",
    explain: "0.1 and 0.2 can’t be stored exactly in binary, so their sum is 0.30000000000000004, not 0.3. Compare decimals with a tolerance (math.isclose) instead of ==." },
  { id: "m05", kind: "code", lang: "python", title: "The rabbit function",
    ask: "What does this print?", code: `def f(n):
    if n <= 1:
        return n
    return f(n - 1) + f(n - 2)

print(f(10))`, answer: ["55"],
    hint: "Work upwards: f(0) = 0, f(1) = 1, f(2) = 1, f(3) = 2…",
    explain: "This is the Fibonacci sequence: 0, 1, 1, 2, 3, 5, 8, 13, 21, 34, 55. f(10) = 55." },
  { id: "m06", kind: "math", title: "Young Gauss",
    ask: "What is 1 + 2 + 3 + … + 100?", answer: ["5050"],
    hint: "Pair the first and last numbers: 1 + 100, 2 + 99, … How many pairs are there?",
    explain: "50 pairs, each adding up to 101: 50 × 101 = 5050. In general, 1 + … + n = n(n + 1) / 2." },
  { id: "m07", kind: "logic", title: "Burning ropes",
    ask: "Two ropes each take exactly 60 minutes to burn, but they burn unevenly (half a rope doesn’t take 30 minutes). How do you measure exactly 45 minutes?",
    choices: [
      "Light rope A at both ends and rope B at one end. When A is gone, light B’s other end.",
      "Cut both ropes in half and burn three of the halves one after another.",
      "Light both ropes at one end and stop when they look three-quarters burnt."
    ],
    answer: ["Light rope A at both ends and rope B at one end. When A is gone, light B’s other end."],
    hint: "Burning a rope from both ends halves the time, however unevenly it burns.",
    explain: "Lit at both ends, A burns out in exactly 30 minutes. B, lit at one end, then has 30 minutes left. Lighting its other end halves that to 15. 30 + 15 = 45. Cutting or eyeballing fails because the ropes burn unevenly." },
  { id: "m08", kind: "code", lang: "javascript", title: "Adding arrays",
    ask: "What does this print?", code: `console.log([1, 2, 3] + [4]);`, answer: ["1,2,34"],
    hint: "JavaScript’s + only adds numbers or joins strings. What does an array become as a string?",
    explain: "Both arrays turn into strings, \"1,2,3\" and \"4\", and + joins them: \"1,2,34\". To combine arrays use [...a, ...b] or a.concat(b)." },
  { id: "m09", kind: "code", lang: "python", title: "Slicing backwards",
    ask: "What does this print?", code: `s = "semicolon"
print(s[::-1][:4])`, answer: ["nolo"],
    hint: "Do it in two steps: first reverse the word, then take the first four letters.",
    explain: "s[::-1] reverses the string: \"nolocimes\". [:4] takes the first four characters: \"nolo\"." },
  { id: "m10", kind: "math", title: "Binary sum",
    ask: "Add the binary numbers 1011 and 110. Give the answer in binary.", answer: ["10001"],
    hint: "Convert to decimal first: 1011 = 8 + 2 + 1.",
    explain: "1011 is 11 and 110 is 6. 11 + 6 = 17 = 16 + 1, which is 10001 in binary." },
  { id: "m11", kind: "logic", title: "Three doors",
    ask: "A prize is behind one of three doors. You pick door 1. The host, who knows where the prize is, opens door 3 to show it’s empty, and offers you door 2. What should you do?",
    choices: ["Switch to door 2", "Stay with door 1", "It doesn’t matter: it’s 50/50"], answer: ["Switch to door 2"],
    hint: "How likely was your first pick to be right? Did the host’s reveal change that?",
    explain: "Your first pick is right 1 time in 3. The other 2 in 3 of the chance sit on the other doors, and the host has just shown you which of them is empty. Switching wins 2 times out of 3." },
  { id: "m12", kind: "code", lang: "python", title: "Sorted surprise",
    ask: "What does this print?", code: `nums = [5, 3, 8, 1]
nums.sort(reverse=True)
print(nums[1] * nums[-1])`, answer: ["5"],
    hint: "Write out the list after sorting from biggest to smallest.",
    explain: "After sorting: [8, 5, 3, 1]. nums[1] is 5 and nums[-1] (the last item) is 1. 5 × 1 = 5." },
  { id: "m13", kind: "code", lang: "python", title: "Skipping ahead",
    ask: "What does this print?", code: `total = 0
for i in range(1, 6):
    if i % 2 == 0:
        continue
    total += i
print(total)`, answer: ["9"],
    hint: "continue skips the rest of the loop body for that number. Which numbers are skipped?",
    explain: "Even numbers (2 and 4) hit continue and are skipped. 1 + 3 + 5 = 9." },
  { id: "m14", kind: "math", title: "Shuffled letters",
    ask: "In how many different orders can you arrange the letters C, O, D, E?", answer: ["24"],
    hint: "4 choices for the first letter, then how many for the second?",
    explain: "4 × 3 × 2 × 1 = 4! = 24." },
  { id: "m15", kind: "logic", title: "Clock hands",
    ask: "In 24 hours, how many times do the hour hand and the minute hand of a clock point in exactly the same direction?", answer: ["22"],
    hint: "Not 24. The overlap that would happen around 12 o’clock is shared.",
    explain: "The minute hand laps the hour hand 11 times every 12 hours (once every 65 5⁄11 minutes), so 22 times in 24 hours." },
  { id: "m16", kind: "code", lang: "python", title: "The bag remembers",
    ask: "What does this print?", code: `def add(item, bag=[]):
    bag.append(item)
    return bag

add("a")
print(add("b"))`, answer: ["['a', 'b']", "['a','b']"],
    hint: "When is the default list [] created: once, or on every call?",
    explain: "The default list is created once, when the function is defined, and shared by every call that doesn’t pass bag. So it still holds \"a\" when \"b\" is added: ['a', 'b']." },
  { id: "m17", kind: "code", lang: "javascript", title: "Later, please",
    ask: "What does this print?", code: `let count = 0;
for (let i = 0; i < 5; i++) {
  setTimeout(() => count++, 0);
}
console.log(count);`, answer: ["0"],
    hint: "setTimeout(…, 0) doesn’t mean “now”. It means “after the current code has finished”.",
    explain: "The timers only run after the current script finishes, so when console.log runs, none of them has fired yet. It prints 0." },
  { id: "m18", kind: "math", title: "Searching a million",
    ask: "A sorted list has 1,000,000 items. At most how many comparisons does binary search need to find any item?", answer: ["20"],
    hint: "Each comparison halves what’s left. How many halvings take 1,000,000 down to 1?",
    explain: "2¹⁹ = 524,288 is less than a million but 2²⁰ = 1,048,576 is more, so 20 halvings are always enough." },
  { id: "m19", kind: "logic", title: "Three switches",
    ask: "Three switches outside a closed room; one of them controls a bulb inside. You can flip switches as much as you like, but you may enter the room only once. How do you find the right switch?",
    choices: [
      "Turn switch 1 on for a few minutes, turn it off, turn switch 2 on, then go in and check the bulb: lit, warm or cold.",
      "Turn all three on, go in, then come back and turn them off one by one.",
      "It can’t be done with only one visit."
    ],
    answer: ["Turn switch 1 on for a few minutes, turn it off, turn switch 2 on, then go in and check the bulb: lit, warm or cold."],
    hint: "A bulb tells you more than on or off. What else changes when it has been on for a while?",
    explain: "Lit means switch 2. Off but warm means it was on a while: switch 1. Off and cold means switch 3. Using heat gives a third signal." },
  { id: "m20", kind: "code", lang: "python", title: "Copy-paste rows",
    ask: "What does this print?", code: `a = [[0] * 2] * 2
a[0][0] = 7
print(a[1][0])`, answer: ["7"],
    hint: "* 2 on the outer list repeats the inner list. Does it copy it?",
    explain: "The outer * 2 repeats a reference to the same inner list, so a[0] and a[1] are one list. Changing a[0][0] changes a[1][0]: 7." },
  { id: "m21", kind: "math", title: "What comes next?",
    ask: "1, 1, 2, 3, 5, 8, 13, … what is the next number?", answer: ["21"],
    hint: "Look at how each number relates to the two before it.",
    explain: "Each number is the sum of the two before it (the Fibonacci sequence): 8 + 13 = 21." },
  { id: "m22", kind: "code", lang: "python", title: "Mississippi",
    ask: "What does this print?", code: `print(len(set("mississippi")))`, answer: ["4"],
    hint: "A set keeps only one of each item.",
    explain: "The distinct letters are m, i, s and p, so the set has 4 items." },
  { id: "m23", kind: "logic", title: "Widget factory",
    ask: "5 machines make 5 widgets in 5 minutes. How many minutes do 100 machines need to make 100 widgets?", answer: ["5"],
    hint: "How long does one machine take to make one widget?",
    explain: "Each machine makes one widget in 5 minutes. 100 machines working at once make 100 widgets in the same 5 minutes." },
  { id: "m24", kind: "code", lang: "python", title: "Whose x?",
    ask: "What does this print?", code: `x = 5

def change():
    x = 10

change()
print(x)`, answer: ["5"],
    hint: "Assigning to x inside a function creates a new local x, unless you say otherwise.",
    explain: "x = 10 inside change() creates a local variable that disappears when the function ends. The global x is still 5. (You’d need global x to change it, and usually you shouldn’t.)" }
];
