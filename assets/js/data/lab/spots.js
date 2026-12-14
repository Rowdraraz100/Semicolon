// Bug Sprint: short snippets with exactly one buggy line. Spot it against the clock.
// lines: the line numbers counted as the bug (some bugs can fairly be blamed on either of two lines).
export const SPOTS = [
  { lang: "python", lines: [3], why: "The loop body must be indented, or Python doesn’t know it belongs to the for.",
    code: `total = 0
for n in [1, 2, 3]:
total += n
print(total)` },
  { lang: "python", lines: [2], why: "= stores a value. Comparing needs ==.",
    code: `name = input("Name: ")
if name = "admin":
    print("Welcome back")` },
  { lang: "python", lines: [2], why: "Positions go from 0 to len - 1, so items[len(items)] is past the end (IndexError). Use items[-1].",
    code: `items = ["a", "b", "c"]
last = items[len(items)]
print(last)` },
  { lang: "python", lines: [2], why: "The result is calculated but never returned, so square(4) gives None.",
    code: `def square(x):
    result = x * x

print(square(4))` },
  { lang: "python", lines: [1, 2], why: "age is the text \"17\", and text can’t be compared with a number (TypeError). Convert with int().",
    code: `age = "17"
if age >= 18:
    print("adult")` },
  { lang: "python", lines: [2], why: "There is no \"coffee\" key, so this raises KeyError. prices.get(\"coffee\", 0) is safe.",
    code: `prices = {"tea": 2, "cake": 4}
print(prices["coffee"])` },
  { lang: "python", lines: [2], why: "Strings can’t be changed in place. Build a new one: word = \"H\" + word[1:].",
    code: `word = "hello"
word[0] = "H"
print(word)` },
  { lang: "python", lines: [2], why: "list.sort() sorts in place and returns None, so nums becomes None.",
    code: `nums = [3, 1, 2]
nums = nums.sort()
print(nums[0])` },
  { lang: "python", lines: [2], why: "i % 2 == 1 picks the odd numbers, but the message says even.",
    code: `for i in range(10):
    if i % 2 == 1:
        print(i, "is even")` },
  { lang: "python", lines: [1], why: "A def line needs a colon at the end.",
    code: `def greet(name="friend")
    print("Hi", name)` },
  { lang: "python", lines: [2], why: "score isn’t defined: the list is called scores (NameError).",
    code: `scores = [90, 80, 70]
average = sum(scores) / len(score)
print(average)` },
  { lang: "python", lines: [3], why: "Assigning x inside the function makes it local, so reading it first fails (UnboundLocalError).",
    code: `x = 10
def bump():
    x = x + 1
bump()` },
  { lang: "python", lines: [2], why: "copy = colors gives the same list a second name. Use colors.copy() to get a real copy.",
    code: `colors = ["red", "green"]
copy = colors
copy.append("blue")
print(colors)  # expected ['red', 'green']` },
  { lang: "python", lines: [3], why: "range(1, 10) stops at 9, so 10 is never printed.",
    code: `# print 1 to 10
for i in range(1, 10):
    print(i)` },
  { lang: "javascript", lines: [1, 3], why: "A const can’t be reassigned, so total += n throws TypeError. Use let.",
    code: `const total = 0;
for (const n of [1, 2, 3]) {
  total += n;
}` },
  { lang: "javascript", lines: [2], why: "Property names are case-sensitive: user.Name is undefined.",
    code: `const user = { name: "Ana" };
console.log("Hi " + user.Name);` },
  { lang: "javascript", lines: [2], why: "<= runs one step too far: nums[3] is undefined, and undefined * 2 is NaN.",
    code: `const nums = [1, 2, 3];
for (let i = 0; i <= nums.length; i++) {
  console.log(nums[i] * 2);
}` },
  { lang: "javascript", lines: [2], why: "A line break straight after return ends the statement, so the function returns undefined.",
    code: `function double(x) {
  return
    x * 2;
}` },
  { lang: "javascript", lines: [2], why: "0.1 + 0.2 is 0.30000000000000004, so === 0.3 is false. Compare with a small tolerance.",
    code: `const a = 0.1 + 0.2;
if (a === 0.3) {
  console.log("equal");
}` },
  { lang: "javascript", lines: [1, 2], why: "count is the text \"3\", so + joins text: next is \"31\". Use Number(count).",
    code: `let count = "3";
let next = count + 1;
console.log(next); // expected 4` },
  { lang: "javascript", lines: [3], why: "Comparing with = assigns instead. Use === to compare.",
    code: `let status = "off";
// turn on if off
if (status = "off") {
  status = "on";
}` },
  { lang: "javascript", lines: [2], why: "forEach always returns undefined. map returns the new array.",
    code: `const prices = [1, 2, 3];
const doubled = prices.forEach(p => p * 2);
console.log(doubled);` }
];
