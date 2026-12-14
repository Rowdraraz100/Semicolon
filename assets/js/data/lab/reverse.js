// Reverse Learning: see what a program printed, then write the program.
// The learner's code runs with the given values (must print `output` exactly), then again with
// each set of `variants` and is compared with `solution` run on the same values. So printing
// the answer by hand doesn't pass: the code has to really work.
//
// id: saved progress key (never change) · vars: values already set before the learner's code runs
// output: what the code prints with vars · solution: one correct program · starter: editor's first text
export const REVERSE = [
  {
    id: "rv-start-double", lang: "python", level: "easy", beginner: true, concepts: ["numbers", "print"],
    title: "Print double the number",
    prompt: "Print twice the value of n.",
    vars: { n: 4 }, variants: [{ n: 7 }, { n: 0 }],
    output: "8", starter: "print(n)\n", solution: "print(n * 2)",
    hints: ["The editor already prints n.", "Use * to multiply n by 2.", "Try print(n * 2)."]
  },
  {
    id: "rv-start-name", lang: "javascript", level: "easy", beginner: true, concepts: ["strings", "console"],
    title: "Say hello by name",
    prompt: 'Print "Hello, " followed by the value of name.',
    vars: { name: "Mia" }, variants: [{ name: "Ada" }, { name: "Leo" }],
    output: "Hello, Mia", starter: "console.log(name);\n", solution: 'console.log("Hello, " + name);',
    hints: ["console.log prints what you put inside the parentheses.", "Use + to join the text and the name.", 'Try console.log("Hello, " + name).']
  },
  {
    id: "rv-start-length", lang: "python", level: "easy", beginner: true, concepts: ["lists", "length"],
    title: "Count the fruits",
    prompt: "Print how many items are in fruits.",
    vars: { fruits: ["apple", "mango", "pear"] }, variants: [{ fruits: [] }, { fruits: ["orange"] }],
    output: "3", starter: "print(fruits)\n", solution: "print(len(fruits))",
    hints: ["You want the number of fruits, not their names.", "len(fruits) counts the items in the list.", "Try print(len(fruits))."]
  },
  {
    id: "rv-1", lang: "python", level: "easy", concepts: ["loops", "strings"],
    title: "Star staircase",
    prompt: "Each line has one more star than the line before. n sets how many lines.",
    vars: { n: 4 }, variants: [{ n: 1 }, { n: 7 }],
    output: "*\n**\n***\n****",
    starter: "# n is already set for you. Print the staircase.\n",
    solution: `for i in range(1, n + 1):
    print("*" * i)`,
    hints: ["A loop that runs n times, one line per pass.", "\"*\" * 3 makes \"***\".", "for i in range(1, n + 1): print(\"*\" * i)"]
  },
  {
    id: "rv-2", lang: "python", level: "easy", concepts: ["loops", "range"],
    title: "Rocket countdown",
    prompt: "Count down from n to 1, then launch.",
    vars: { n: 5 }, variants: [{ n: 3 }, { n: 10 }],
    output: "5\n4\n3\n2\n1\nLiftoff!",
    starter: "# n is already set for you.\n",
    solution: `for i in range(n, 0, -1):
    print(i)
print("Liftoff!")`,
    hints: ["range can count backwards if you give it a negative step.", "range(5, 0, -1) gives 5, 4, 3, 2, 1.", "Loop over range(n, 0, -1), then print \"Liftoff!\" after the loop."]
  },
  {
    id: "rv-3", lang: "python", level: "easy", concepts: ["loops", "range", "print"],
    title: "Even numbers on one line",
    prompt: "All the even numbers from 2 up to n, on a single line.",
    vars: { n: 10 }, variants: [{ n: 7 }, { n: 2 }],
    output: "2 4 6 8 10",
    starter: "# n is already set for you.\n",
    solution: `print(*range(2, n + 1, 2))`,
    hints: ["range has a step: range(start, stop, step).", "print(*things) prints every item with a space between.", "print(*range(2, n + 1, 2))"]
  },
  {
    id: "rv-4", lang: "python", level: "medium", concepts: ["loops", "conditions", "modulo"],
    title: "FizzBuzz",
    prompt: "Numbers 1 to n, but some are replaced by words. Work out the rule from the output.",
    vars: { n: 15 }, variants: [{ n: 5 }, { n: 31 }],
    output: "1\n2\nFizz\n4\nBuzz\nFizz\n7\n8\nFizz\nBuzz\n11\nFizz\n13\n14\nFizzBuzz",
    starter: "# n is already set for you.\n",
    solution: `for i in range(1, n + 1):
    if i % 15 == 0:
        print("FizzBuzz")
    elif i % 3 == 0:
        print("Fizz")
    elif i % 5 == 0:
        print("Buzz")
    else:
        print(i)`,
    hints: ["Look at which numbers become Fizz: 3, 6, 9, 12. Which become Buzz?", "i % 3 == 0 means i divides by 3 exactly. Check the “both” case first.", "Check i % 15 first (FizzBuzz), then i % 3 (Fizz), then i % 5 (Buzz), else print i."]
  },
  {
    id: "rv-5", lang: "python", level: "medium", concepts: ["loops", "strings", "formatting"],
    title: "Times table",
    prompt: "The times table for n, from 1 up to 5.",
    vars: { n: 3 }, variants: [{ n: 7 }, { n: 12 }],
    output: "3 x 1 = 3\n3 x 2 = 6\n3 x 3 = 9\n3 x 4 = 12\n3 x 5 = 15",
    starter: "# n is already set for you.\n",
    solution: `for i in range(1, 6):
    print(f"{n} x {i} = {n * i}")`,
    hints: ["Five lines, so a loop from 1 to 5.", "An f-string puts values inside text: f\"{a} and {b}\".", "for i in range(1, 6): print(f\"{n} x {i} = {n * i}\")"]
  },
  {
    id: "rv-6", lang: "python", level: "medium", concepts: ["loops", "strings", "patterns"],
    title: "Pyramid",
    prompt: "A centred pyramid with n rows. Count the spaces before each row too.",
    vars: { n: 3 }, variants: [{ n: 1 }, { n: 5 }],
    output: "  *\n ***\n*****",
    starter: "# n is already set for you.\n",
    solution: `for i in range(n):
    print(" " * (n - i - 1) + "*" * (2 * i + 1))`,
    hints: ["Row by row: how many spaces, then how many stars? Write the numbers down for n = 3.", "Stars go 1, 3, 5 (that’s 2 × row + 1). Spaces go 2, 1, 0.", "for i in range(n): print(\" \" * (n - i - 1) + \"*\" * (2 * i + 1))"]
  },
  {
    id: "rv-7", lang: "python", level: "hard", concepts: ["dictionaries", "sorting", "strings"],
    title: "Word counter",
    prompt: "Count each word in text. Most common first; words with the same count in alphabetical order.",
    vars: { text: "the cat and the hat" }, variants: [{ text: "a b a c b a" }, { text: "one" }],
    output: "the 2\nand 1\ncat 1\nhat 1",
    starter: "# text is already set for you.\n",
    solution: `counts = {}
for word in text.split():
    counts[word] = counts.get(word, 0) + 1
for word, c in sorted(counts.items(), key=lambda p: (-p[1], p[0])):
    print(word, c)`,
    hints: ["First count: a dictionary from word to number. counts.get(word, 0) avoids a KeyError.", "To sort by count (biggest first) and then by word, sort by the pair (-count, word).", "sorted(counts.items(), key=lambda p: (-p[1], p[0]))"]
  },
  {
    id: "rv-8", lang: "python", level: "hard", concepts: ["lists", "loops", "patterns"],
    title: "Pascal’s triangle",
    prompt: "Each number is the sum of the two above it. n rows.",
    vars: { n: 5 }, variants: [{ n: 1 }, { n: 7 }],
    output: "1\n1 1\n1 2 1\n1 3 3 1\n1 4 6 4 1",
    starter: "# n is already set for you.\n",
    solution: `row = [1]
for _ in range(n):
    print(*row)
    row = [1] + [row[i] + row[i + 1] for i in range(len(row) - 1)] + [1]`,
    hints: ["Keep the current row as a list, print it, then build the next row from it.", "The next row starts and ends with 1. Each middle number is row[i] + row[i + 1].", "row = [1] + [row[i] + row[i + 1] for i in range(len(row) - 1)] + [1]"]
  },
  {
    id: "rv-9", lang: "python", level: "expert", concepts: ["while-loops", "conditions", "strings"],
    title: "The 3n + 1 journey",
    prompt: "Start at n. If it’s even, halve it; if it’s odd, triple it and add 1. Stop at 1. Then count the steps.",
    vars: { n: 6 }, variants: [{ n: 1 }, { n: 7 }, { n: 27 }],
    output: "6 -> 3 -> 10 -> 5 -> 16 -> 8 -> 4 -> 2 -> 1\nSteps: 8",
    starter: "# n is already set for you.\n",
    solution: `path = [n]
while path[-1] != 1:
    x = path[-1]
    path.append(x // 2 if x % 2 == 0 else 3 * x + 1)
print(" -> ".join(str(x) for x in path))
print("Steps:", len(path) - 1)`,
    hints: ["Collect every number in a list while you go. A while loop runs until you reach 1.", "Use // for whole-number halving, so you get 5 and not 5.0.", "\" -> \".join(str(x) for x in path) builds the first line. Steps = len(path) - 1."]
  },
  {
    id: "rv-10", lang: "javascript", level: "easy", concepts: ["loops", "strings"],
    title: "Hash square",
    prompt: "An n by n square of # signs.",
    vars: { n: 4 }, variants: [{ n: 1 }, { n: 6 }],
    output: "####\n####\n####\n####",
    starter: "// n is already set for you.\n",
    solution: `for (let i = 0; i < n; i++) {
  console.log("#".repeat(n));
}`,
    hints: ["One console.log per row, n rows.", "\"#\".repeat(4) gives \"####\".", "for (let i = 0; i < n; i++) console.log(\"#\".repeat(n));"]
  },
  {
    id: "rv-11", lang: "javascript", level: "medium", concepts: ["arrays", "strings", "map"],
    title: "Name tidy-up",
    prompt: "Make each name start with a capital letter, then join them with commas.",
    vars: { names: ["ada", "linus", "grace"] }, variants: [{ names: ["tim"] }, { names: ["margaret", "alan", "katherine", "dennis"] }],
    output: "Ada, Linus, Grace",
    starter: "// names is already set for you.\n",
    solution: `const tidy = names.map(n => n[0].toUpperCase() + n.slice(1));
console.log(tidy.join(", "));`,
    hints: ["map() turns each item of an array into something new.", "name[0].toUpperCase() is the first letter as a capital. name.slice(1) is the rest.", "console.log(names.map(n => n[0].toUpperCase() + n.slice(1)).join(\", \"));"]
  }
];
