// Lessons for the Technology & Software world. Every course is a short path of lessons;
// each lesson is a teach card followed by questions. Read by assets/js/pages/learn.js and profile.js.
//
// Course: key (saved progress id; never change it), slug (learn.html#slug), world (CATALOG id),
//         icon, name, color, code (examples and puzzle pieces shown as code), blurb, L (lessons).
// Lesson: i (icon), n (name), s (steps):
//   T(heading, text, example)              teach card
//   Q(question, [right, wrong, ...], tip)  multiple choice: the first option is right, options are shuffled
//   O(question, pieces, answer, tip)       tap the pieces in order; answer is a string (pieces joined)
//                                          or an array of pieces
(() => {
const T = (h, b, c) => ({ t: "teach", h, b, c }), Q = (q, o, e) => ({ t: "mc", q, o, a: 0, e }), O = (q, k, a, e) => ({ t: "ord", q, k, a, e });
const add = c => (window.LESSONS = window.LESSONS || []).push(c);

add({ key: "b", slug: "beginner", world: "technology", icon: "🐍", name: "Python Beginner", color: "#f9a912", code: true,
  blurb: "Python is just talking to a computer. Let’s start with baby steps!", L: [
  { i: "👋", n: "Say Hello", s: [
    T("Computers do what you tell them", "A computer is like a baby robot. It waits for you to tell it what to do. In Python, the word print makes it say something out loud!", 'print("Hello!")'),
    Q("Which word makes the computer say things?", ["print", "sleep", "jump"], "print is the “say it” word!"),
    O("Tap the pieces to make the computer say Hi", ["print", "(", '"Hi"', ")", "say"], 'print("Hi")', "You built a real Python command!")] },
  { i: "📦", n: "Magic Boxes", s: [
    T("A variable is a labelled box", "Imagine a toy box with a name sticker. You put something inside and use the name to find it later. Python calls these boxes variables.", 'name = "Mia"\nage = 7'),
    Q("In  age = 7  what is the name of the box?", ["age", "7", "="], "age is the sticker. 7 is the toy inside!"),
    O("Make a box called score that holds 10", ["score", "=", "10", "print"], "score=10", "The = sign puts the toy in the box.")] },
  { i: "🔤", n: "Words & Numbers", s: [
    T("Words wear quote hats", 'Words (called strings) must wear quotation marks, like "cat". Numbers go bare, like 5. Python can add numbers for you!', 'print("cat")\nprint(2 + 3)'),
    Q("Which one is a word?", ['"5"', "5", "5.5"], "Quotes turn anything into a word."),
    Q("What does  print(2 + 3)  show?", ["5", "2 + 3", "23"], "Python did the maths for you!")] },
  { i: "🚦", n: "Decisions", s: [
    T("If this, then that", "Just like “if it rains, take an umbrella”, Python can choose. The word if asks a yes-or-no question. Only when the answer is yes does it do the next job.", 'age = 9\nif age > 8:\n    print("Big kid!")'),
    Q("An if question is answered with…", ["True or False", "A song", "A picture"], "Yes = True, no = False."),
    O("Build the question: if x is bigger than 5", ["if", "x", ">", "5", ":", "<"], "ifx>5:", "> means “bigger than”.")] },
  { i: "🔁", n: "Repeat Robot", s: [
    T("Loops repeat things for you", "Saying hello 3 times is boring. Tell Python once, and a for loop repeats it again and again!", 'for i in range(3):\n    print("Hi!")'),
    Q("How many times does  range(3)  repeat?", ["3", "1", "Forever"], "Three Hi! messages appear."),
    Q("Which word starts a loop?", ["for", "if", "print"], "for = “do this for each time”.")] }] });

add({ key: "a", slug: "advanced", world: "technology", icon: "⚙️", name: "Python Advanced", color: "#b9a3ff", code: true,
  blurb: "Level up! Build machines, blueprints and toolboxes.", L: [
  { i: "⚙️", n: "Function Machines", s: [
    T("A function is a machine", "Put something in, get something out! You build the machine once with def and use it forever.", "def double(n):\n    return n * 2\n\nprint(double(4))"),
    Q("What does  double(4)  give back?", ["8", "4", "double"], "4 × 2 = 8. return hands back the answer."),
    O("Build a machine called add that takes a and b", ["def", "add", "(", "a", ",", "b", ")", ":", "return"], "defadd(a,b):", "def starts every function.")] },
  { i: "📚", n: "Super Lists", s: [
    T("Shortcuts for lists and dictionaries", "A list is a row of boxes. A comprehension builds a new row in one line. A dictionary is a phone book: look up a name, get a value.", 'nums = [n * 2 for n in [1, 2, 3]]\nages = {"Mia": 7}\nprint(ages["Mia"])'),
    Q("What is  [n + 1 for n in [1, 2]] ?", ["[2, 3]", "[1, 2]", "[3]"], "Each item gets +1."),
    Q('ages = {"Mia": 7}  Then  ages["Mia"]  gives…', ["7", '"Mia"', "ages"], "The key opens the value.")] },
  { i: "🏗️", n: "Robot Blueprints", s: [
    T("Classes are blueprints", "A class is a blueprint for making many similar things, like robots or dogs. Each thing you make is called an object.", 'class Dog:\n    def __init__(self, name):\n        self.name = name\n\npup = Dog("Rex")'),
    Q("A class is like a…", ["Blueprint", "Eraser", "Number"], "One blueprint, many objects."),
    Q('In  pup = Dog("Rex") , pup is an…', ["Object", "Error", "Loop"], "It’s an object (an instance) of Dog.")] },
  { i: "🧰", n: "Toolboxes", s: [
    T("Libraries are toolboxes", "Other people already built useful tools. Bring a toolbox into your program with import.", "import math\nprint(math.sqrt(9))"),
    Q("Which word brings in a toolbox?", ["import", "bring", "get"], "import opens the toolbox."),
    Q("What does  math.sqrt(9)  give?", ["3.0", "9", "81"], "Square root of 9 is 3.")] },
  { i: "🛟", n: "Oops Catcher", s: [
    T("Catch errors before they crash", "Sometimes code breaks, like dividing by zero. try runs risky code and except catches the oops so your program keeps going.", 'try:\n    print(1 / 0)\nexcept:\n    print("Oops!")'),
    Q("Which word catches an error?", ["except", "after", "maybe"], "except = the safety net."),
    Q("What does the code above print?", ["Oops!", "0", "Nothing"], "1/0 breaks, so except runs.")] }] });

add({ key: "web", slug: "web-development", world: "technology", icon: "🌐", name: "Web Development", color: "#f9a912", code: true,
  blurb: "Build your own web pages with HTML, style them with CSS and bring them to life with JavaScript.", L: [
  { i: "🧱", n: "HTML Bricks", s: [
    T("HTML is the skeleton", "Every web page is built from HTML tags. A tag is a word in angle brackets. Most tags come in pairs: an opening tag and a closing tag with a slash.", "<h1>Hello, web!</h1>\n<p>My first page.</p>"),
    Q("Which tag closes a paragraph?", ["</p>", "<p>", "<close>"], "The slash / means “closing”."),
    O("Build a big heading that says Hi", ["<h1>", "Hi", "</h1>", "<p>"], "<h1>Hi</h1>", "Open, content, close!")] },
  { i: "🔗", n: "Links & Images", s: [
    T("Tags with extra details", "Attributes give a tag extra information. A link uses href to say where to go. An image uses src to say which picture to show, and alt to describe it.", '<a href="about.html">About me</a>\n<img src="cat.png" alt="A sleepy cat">'),
    Q("Which attribute tells a link where to go?", ["href", "src", "alt"], "href = the address."),
    Q("Why add alt to an image?", ["It describes the picture for people who can’t see it", "It makes the picture bigger", "It changes its color"], "Screen readers read alt text aloud.")] },
  { i: "🎨", n: "CSS Style", s: [
    T("CSS is the outfit", "HTML builds the page, CSS dresses it up. Pick an element, then set properties like color and font-size inside curly brackets.", "h1 {\n  color: hotpink;\n  font-size: 40px;\n}"),
    Q("What does CSS control?", ["How the page looks", "What the page says", "The internet speed"], "Colors, sizes, spacing: all CSS."),
    O("Make every paragraph blue", ["p", "{", "color:", "blue;", "}", "h1"], "p{color:blue;}", "Selector first, then the rules inside { }.")] },
  { i: "📦", n: "Boxes & Layout", s: [
    T("Everything is a box", "Each element is a box with padding (space inside), a border (the edge) and margin (space outside). display: flex lines boxes up in a row.", ".card {\n  padding: 16px;\n  border: 2px solid black;\n  margin: 10px;\n}\n.row { display: flex; }"),
    Q("Space INSIDE the border is called…", ["padding", "margin", "gap"], "Padding is the cushion inside."),
    Q("Which line puts boxes side by side?", ["display: flex;", "color: red;", "font-size: 2em;"], "Flex lines its children up in a row.")] },
  { i: "⚡", n: "JavaScript Clicks", s: [
    T("JavaScript makes pages react", "JavaScript reacts when people do things, like clicking a button. Find an element, then tell it what to do on click.", 'const btn = document.querySelector("button");\nbtn.onclick = () => {\n  alert("You clicked me!");\n};'),
    Q("Which language makes a page react to clicks?", ["JavaScript", "CSS", "HTML"], "HTML = bones, CSS = clothes, JavaScript = muscles."),
    Q('What does  alert("Hi")  do?', ["Shows a pop-up message", "Deletes the page", "Changes the font"], "alert pops up a little message box.")] }] });

add({ key: "ai", slug: "ai-explorer", world: "technology", icon: "🤖", name: "AI Explorer",
  blurb: "Find out how machines learn to see, listen and help, and how to use AI kindly.", L: [
  { i: "🤖", n: "What is AI?", s: [
    T("Machines that seem smart", "Artificial intelligence (AI) is when computers do things that usually need human thinking: recognising faces, understanding speech or suggesting your next song.", "Face unlock • Voice assistants • Movie suggestions"),
    Q("Which of these uses AI?", ["A phone unlocking with your face", "A light switch", "A paper notebook"], "Face unlock recognises patterns: that’s AI."),
    Q("AI stands for…", ["Artificial Intelligence", "Automatic Internet", "Animal Instinct"], "Artificial = made by people.")] },
  { i: "🧩", n: "Learning from Examples", s: [
    T("AI learns from examples", "Instead of writing every rule, we show the computer lots of examples. Show it 1,000 cat photos labelled “cat” and it starts spotting cats on its own.", "1,000 photos labelled “cat” → the AI learns what cats look like"),
    Q("How does AI usually learn?", ["From lots of examples", "By sleeping", "By guessing once"], "More good examples = smarter AI."),
    O("Put the AI recipe in order", ["Collect examples", "Train", "Test", "Use it", "Forget"], ["Collect examples", "Train", "Test", "Use it"], "Collect, train, test, then use!")] },
  { i: "👀", n: "Seeing & Hearing", s: [
    T("AI can see and listen", "Computer vision lets AI understand pictures, like spotting a stop sign. Speech recognition turns your voice into text.", "“Set a timer for 5 minutes” → speech becomes text → the timer starts"),
    Q("Turning your voice into text is called…", ["Speech recognition", "Computer vision", "Printing"], "It recognises the words you speak."),
    Q("A self-driving car spotting a stop sign uses…", ["Computer vision", "Spell check", "A calculator"], "Vision = understanding images.")] },
  { i: "🎯", n: "AI Makes Mistakes", s: [
    T("AI is not always right", "AI only knows what it learned. If the examples were few or unfair, it can make silly or unfair mistakes. Always double-check important answers.", "Trained only on dogs → it might call a fox a dog"),
    Q("If an AI only saw photos of brown dogs, it might…", ["Get confused by white dogs", "Know everything about dogs", "Turn into a dog"], "Missing examples = blind spots."),
    Q("What should you do with an important AI answer?", ["Double-check it", "Trust it 100%", "Never use AI again"], "Smart people check their tools.")] },
  { i: "🌍", n: "AI for Good", s: [
    T("Using AI kindly", "AI helps doctors spot illness early, translates languages and protects wild animals. Good AI users are honest, protect privacy and never use AI to hurt people.", "Translate a menu • Spot skin problems early • Count wild elephants"),
    Q("Which is a kind way to use AI?", ["Translating for a friend who speaks another language", "Copying a classmate’s private photos", "Making fake news"], "Help, don’t harm."),
    Q("Should you tell an AI chatbot your password?", ["No, keep private things private", "Yes, always", "Only on Tuesdays"], "Private information stays private.")] }] });

add({ key: "ml", slug: "machine-learning", world: "technology", icon: "📊", name: "Machine Learning",
  blurb: "Teach computers to spot patterns in data and make predictions.", L: [
  { i: "📊", n: "Data is Food", s: [
    T("Data feeds the machine", "Machine learning (ML) finds patterns in data. Data is just information in rows and columns, like a table of house sizes and prices.", "Size (m²) | Price\n50       | 100k\n100      | 200k"),
    Q("What does machine learning look for in data?", ["Patterns", "Typos", "Only colors"], "Patterns let it predict new things."),
    Q("A table of house sizes and prices is…", ["Data", "A robot", "A website"], "Rows and columns of information = data.")] },
  { i: "🏷️", n: "Features & Labels", s: [
    T("Clues and answers", "Features are the clues (size, number of rooms). The label is the answer we want to predict (price). ML learns how the clues lead to the answer.", "Features: size, rooms, garden\nLabel: price"),
    Q("Guessing a fruit from its color and weight. The label is…", ["The fruit type", "The color", "The weight"], "The label is the thing you predict."),
    Q("For a spam filter, which is a feature?", ["The number of links in the email", "“Spam” or “not spam”", "The trash can"], "Features are clues; “spam or not” is the label.")] },
  { i: "🎓", n: "Training & Testing", s: [
    T("Practice quiz, then the real test", "We split the data. Most of it trains the model; some is hidden to test it later. Testing on new data shows whether it really learned.", "80% for training • 20% for testing"),
    Q("Why keep some data hidden for testing?", ["To check it works on new data", "To save memory", "Because it’s broken"], "Like a surprise quiz."),
    O("Put the steps in order", ["Split the data", "Train on 80%", "Test on 20%", "Skip testing"], ["Split the data", "Train on 80%", "Test on 20%"], "Split, train, test.")] },
  { i: "📈", n: "Predicting Numbers", s: [
    T("Regression predicts numbers", "When the answer is a number, like a price or a temperature, we use regression. It finds the line that fits the data best.", "Bigger house → higher price"),
    Q("Predicting tomorrow’s temperature is…", ["Regression", "Classification", "Coloring"], "A number answer means regression."),
    Q("Regression finds…", ["A best-fit line through the data", "A picture of a cat", "Random dots"], "The line is used to predict new values.")] },
  { i: "🗂️", n: "Sorting into Groups", s: [
    T("Classification picks a group", "When the answer is a category (spam or not spam, cat or dog), we use classification.", "Email → “spam” or “not spam”"),
    Q("Deciding if a photo shows a cat or a dog is…", ["Classification", "Regression", "Typing"], "Picking a category = classification."),
    Q("Which answer is a category?", ["“Spam”", "25.4 °C", "300,000"], "Categories are groups, not amounts.")] }] });

add({ key: "dl", slug: "deep-learning", world: "technology", icon: "🧠", name: "Deep Learning",
  blurb: "Peek inside neural networks: layers of tiny decision makers that learn from mistakes.", L: [
  { i: "🧠", n: "Artificial Neurons", s: [
    T("Tiny decision makers", "A neural network is made of artificial neurons. Each one takes numbers in, weighs how important each one is, and passes a signal on.", "inputs → neuron (weights) → output"),
    Q("Neural networks are inspired by…", ["The brain", "A car engine", "A rainbow"], "Neurons are brain cells."),
    Q("Weights tell a neuron…", ["How important each input is", "What color to be", "When to sleep"], "Bigger weight = more important.")] },
  { i: "🥞", n: "Layers", s: [
    T("Stacking layers", "Neurons sit in layers: an input layer, hidden layers in the middle and an output layer. “Deep” learning means many hidden layers.", "Input → Hidden → Hidden → Output"),
    O("Put the layers in order", ["Input", "Hidden", "Output", "Sideways"], ["Input", "Hidden", "Output"], "Data flows from input to output."),
    Q("Why is it called “deep” learning?", ["It has many layers", "It lives underwater", "It’s very slow"], "Deep = many layers stacked up.")] },
  { i: "🎯", n: "Learning from Mistakes", s: [
    T("Guess, check, adjust", "The network guesses, measures how wrong it was (the loss) and nudges its weights to be a little less wrong. Then it repeats, thousands of times!", "guess → loss → adjust weights → repeat"),
    Q("The “loss” measures…", ["How wrong the guess was", "How fast the computer is", "How many layers there are"], "Lower loss = better guesses."),
    O("Order the training loop", ["Guess", "Measure the loss", "Adjust weights", "Give up"], ["Guess", "Measure the loss", "Adjust weights"], "Then repeat!")] },
  { i: "🖼️", n: "Seeing Pictures", s: [
    T("CNNs see patterns", "Convolutional neural networks (CNNs) slide small filters across an image. Early layers spot edges, later layers spot eyes, and the last layers spot whole faces.", "edges → shapes → eyes → face"),
    Q("Which network is great with images?", ["A CNN", "A spreadsheet", "A calculator"], "CNNs were built for pictures."),
    Q("Early CNN layers usually spot…", ["Simple edges", "Whole faces", "Names"], "Simple patterns first, complex ones later.")] },
  { i: "⚡", n: "Power & Data", s: [
    T("Big brains need big data", "Deep learning needs lots of data and powerful chips called GPUs. With too little data, a model memorises instead of learning. That’s called overfitting.", "More data + GPUs = better deep learning"),
    Q("Memorising training data instead of learning is called…", ["Overfitting", "Formatting", "Downloading"], "It aces practice but fails new questions."),
    Q("Which chips speed up deep learning?", ["GPUs", "Potato chips", "USB sticks"], "GPUs do many sums at once.")] }] });

add({ key: "genai", slug: "generative-ai", world: "technology", icon: "✨", name: "Generative AI",
  blurb: "Meet AI that writes, draws and chats, and learn to prompt it well and use it responsibly.", L: [
  { i: "✨", n: "AI that Creates", s: [
    T("Making new things", "Generative AI creates new text, images, music or code. It learned patterns from huge numbers of examples and uses them to make something new.", "“Draw a cat astronaut” → a brand-new picture"),
    Q("Which is generative AI?", ["A chatbot writing a poem", "A calculator adding numbers", "A light timer"], "It generates something new."),
    Q("Generative AI learns from…", ["Lots of examples", "Nothing at all", "One single book"], "Huge amounts of examples.")] },
  { i: "💬", n: "Language Models", s: [
    T("Predicting the next word", "A large language model (LLM) writes by predicting the next word, again and again, very fast. That’s how chatbots answer you.", "The cat sat on the → “mat”"),
    Q("An LLM writes by…", ["Predicting the next word", "Copying a dictionary", "Rolling dice"], "One word at a time, super fast."),
    Q("LLM stands for…", ["Large Language Model", "Little Learning Machine", "Long Letter Maker"], "Large = trained on lots of text.")] },
  { i: "🗣️", n: "Great Prompts", s: [
    T("Ask clearly, get better answers", "A prompt is your instruction. Good prompts give a role, a task, details and the format you want.", "“You are a friendly teacher. Explain gravity to a 10-year-old in 3 short bullet points.”"),
    Q("Which prompt is best?", ["Explain photosynthesis to a 12-year-old in 3 steps", "photosynthesis", "tell me stuff"], "Clear task + audience + format."),
    O("Build a clear prompt", ["Act as a chef.", "Give me 3 quick", "breakfast ideas", "as a list.", "asdf"], ["Act as a chef.", "Give me 3 quick", "breakfast ideas", "as a list."], "Role, task, details, format.")] },
  { i: "🌀", n: "Hallucinations", s: [
    T("Confident but wrong", "Generative AI sometimes makes things up and still sounds very sure. This is called a hallucination. Check facts, names and numbers with trusted sources.", "AI: “The Eiffel Tower is in Rome.” ❌"),
    Q("When AI confidently makes something up, it’s called…", ["A hallucination", "A rainbow", "A download"], "Always verify important facts."),
    Q("The best way to use an AI fact in homework?", ["Check it in a trusted source", "Copy it straight away", "Ask the AI to promise"], "Trust, but verify.")] },
  { i: "🛡️", n: "Use It Responsibly", s: [
    T("Be a smart creator", "Use AI as a helper, not a cheat. Say when you used it, respect other people’s work and never make fake pictures of real people to trick others.", "✅ Brainstorm ideas   ✅ Explain a topic   ❌ Fake photos of classmates"),
    Q("Which is responsible AI use?", ["Brainstorming with AI, then writing your own work", "Handing in AI work as your own", "Making a fake video of a friend"], "AI helps, you create."),
    Q("Should you tell your teacher if you used AI?", ["Yes, be honest about it", "No, hide it", "Only if caught"], "Honesty builds trust.")] }] });
})();

addModules("b", "Your First Python Programs",
  ["Input, Values and Expressions", `
Read Input | input() pauses for a line of text and returns a string, even if the user types digits. | If a user enters 12, what type does input() return? | str | int | float
Convert a Value | int("12") converts digit text to an integer. Use float for text such as "12.5" when you need a decimal number. | Which expression adds numerically to user input n = "3"? | int(n) + 2 | n + "2" | n + 2
Arithmetic Operators | Use ** for exponentiation, // for floor division, and % for the remainder. For positive integers, 17 // 5 is 3 and 17 % 5 is 2. | Which result is 19 % 4? | 3 | 4 | 4.75
Format Strings | In an f-string Python substitutes the values inside braces. With name = "Ada", f"Hi {name}!" produces "Hi Ada!". | If n = 7, what does f"Score: {n}" produce? | Score: 7 | Score: {n} | 7Score
Compare Values | == tests equality; = assigns a value. A comparison yields True or False. | Which tests whether points is equal to 10? | points == 10 | points = 10 | points != 10
Boolean Logic | and requires both conditions to be true. or requires at least one; not reverses a Boolean result. | What is True and False? | False | True | None
`],
  ["Control the Flow", `
Multiple Branches | Use elif to test another condition only when earlier conditions were false. else handles what remains. | What condition runs if the first if is already true? | Only that first branch runs | Every elif runs | Only else runs
While Loops | A while loop repeats while its condition is true. Update the state so the loop can end. | Which update lets while n < 4 stop when n starts at 0? | n += 1 | n -= 1 | n = 0
Range Boundaries | range(start, stop) includes start but excludes stop. A third value controls the step. | Which values come from range(2, 5)? | 2, 3, 4 | 2, 3, 4, 5 | 1, 2, 3, 4
Break and Continue | break exits the current loop. continue skips the remaining body and starts the next iteration. | Which skips one invalid item while processing the rest? | continue | break | return
Debug a Trace | Trace variable values after each step. In total = 0; for n in range(3): total += n, the values added are 0, 1, and 2. | What is the final total in that loop? | 3 | 2 | 6
`],
  ["Collections and Functions", `
List Indexes | Python indexes lists from zero. The last item can be accessed with index −1. | With items = ["pen", "book", "ruler"], what is items[1]? | "book" | "pen" | "ruler"
Append and Remove | append adds one item to the end. remove deletes the first matching value; pop removes and returns an item by index. | Which adds "tea" to a list named drinks? | drinks.append("tea") | drinks.remove("tea") | drinks.pop("tea")
String Slices | A slice takes a range of characters. The ending index is excluded, as with range. | What is "Python"[1:4]? | "yth" | "Pyt" | "ytho"
Dictionaries | A dictionary maps keys to values. For example, {"name": "Mina"}["name"] gives "Mina". | Which key would find the value in {"score": 90}? | "score" | 90 | 0
Functions and Return | def declares a function. return passes a result to its caller; print shows a value on the screen instead. | Which keyword makes a calculated value available to the caller? | return | print | input
`],
  ["Practice and Build", `
Parameters and Arguments | Parameters are names in the definition; arguments are values supplied in a call. | In double(7), what is 7? | An argument | A parameter name | A module
Small Test Cases | Test ordinary cases, edge cases, and invalid inputs. Check expected outcomes instead of just looking for crashes. | Which case checks the lower edge of “accept 1 through 5”? | Input 1 and its expected result | Only input 3 | A larger font
Project: A Score Tracker | Keep scores in a list, then use sum(scores) / len(scores) to compute the mean only when the list isn't empty. | What check prevents division by zero? | Confirm the list has at least one item | Check if the first score is 0 | Convert the list to text
`]);

addModules("a", "From Functions to Classes",
  ["Functions and Collections in Depth", `
Defaults and Named Arguments | A default applies when the caller omits that argument. Keyword arguments bind to parameter names. | With def greet(name, loud=False), which enables loud mode? | greet("Ada", loud=True) | greet(loud=True) | greet("Ada", False)
Avoid Mutable Defaults | A mutable default list can be reused across calls. Start with None and create a fresh list inside the function. | How do you avoid sharing a default list? | Initialize a new list when the argument is None | Set the default to [] and always append | Reuse one global list
Scope | Assigning to a name inside a function usually makes it local there. Return the changed value rather than relying on global state. | Where is a local variable normally visible? | Inside its own function | In every file | Only in a class constructor
Comprehensions | A comprehension creates a collection from an iterable. [n*n for n in range(4) if n % 2 == 0] squares only even values. | What does the example produce? | [0, 4] | [0, 1, 4, 9] | [2, 4]
Sets and Membership | A set holds unique items. Membership uses in; converting a list to a set drops duplicates but does not preserve an ordered position. | What's the size of set([3, 3, 4])? | 2 | 3 | 4
Sort With a Key | sorted returns an ordered list; a key function determines what to compare. sorted(names, key=len) uses name length. | Which name comes first by length? | Li | Omar | Amira
Unpack Pairs | Tuple unpacking assigns each item to its corresponding name. In for name, score in records, every record must have two values. | What does score become for ("Ana", 9)? | 9 | "Ana" | ("Ana", 9)
`],
  ["Object Design", `
Instance and Class Attributes | A class attribute belongs to the class; assigning self.name stores a separate value on each instance. | Where should each learner's individual score live? | On the instance | In a shared mutable class attribute | In the module name
Encapsulate a Rule | Put the rule for updating state inside a method, such as rejecting a negative quantity. All callers then go through the same check. | Where should “quantity cannot be negative” be enforced? | In the method that updates quantity | Only in the report's header | Separately in every caller
Properties | A property lets callers access a calculated value with attribute syntax. Compute it from current data to avoid stale duplicated state. | Which makes sense as a calculated property? | Order subtotal calculated from current items | The last input line copied twice | An unrelated constant
Composition | Composition gives an object a collaborator, such as a Course holding lessons. It suits a “has-a” relationship. | Which pair demonstrates composition? | A course has lessons | A dog is an animal | A rectangle is a shape
Inheritance and Overrides | A subclass can replace an inherited method. Keep the same expected contract so it works with code using the parent type. | Why keep the same expected inputs and outputs? | Existing callers can still use the subclass | It makes method names shorter | It stops inheritance
Dataclasses | A dataclass can generate routine methods such as initialization and comparisons from fields. It suits plain record-like data. | Which is a good fit for a simple dataclass? | A point with x and y fields | A whole web browser | Every function regardless of purpose
`],
  ["Files, Errors and Iteration", `
Read and Write Text | Open files with a context manager so they close even when something fails. Specify UTF-8 when writing portable text. | Which syntax closes the file automatically after the block? | with open("notes.txt", encoding="utf-8") as f: | f = open("notes.txt") | notes.txt.close()
Load JSON | json.load reads JSON from a file; json.loads parses a string. Both return Python structures for valid JSON. | Which function parses a JSON string? | json.loads | json.load | json.dump
Read CSV Rows | Use csv.DictReader to read rows by header. Convert numeric fields before doing arithmetic because the values are typically strings. | Why convert a field such as "12" before adding two scores? | CSV text is not a numeric value yet | Python can't read digits | It changes the file delimiter
Catch Specific Exceptions | Catch only errors you can handle. For example, handle ValueError while converting input rather than ignoring all exceptions. | Which error should you expect from int("abc")? | ValueError | KeyError | FileNotFoundError
Raise Meaningful Errors | Raise an exception when a function receives invalid data that it cannot handle. A helpful message names the violated rule. | Which message best explains an invalid grade? | Grade must be between 0 and 100 | Error somewhere | Please restart
Generators | yield produces the next value and pauses the function. Generate items lazily when you don't need the whole collection at once. | Which keyword yields one item at a time? | yield | return | import
Enumerate and Zip | enumerate pairs an item with its index. zip pairs corresponding items from multiple iterables and normally stops at the shortest. | Which produces pairs from names and scores? | zip(names, scores) | enumerate(names) | sorted(scores)
`],
  ["Make Programs Maintainable", `
Import Boundaries | Put reusable logic in modules and keep interactive entry code under if __name__ == "__main__" so importing doesn't start it. | What does the guard prevent? | Running the interactive entry code on import | Importing functions from the file | Accessing module constants
Virtual Environments | Use a virtual environment to isolate a project's Python dependencies from other projects. | What problem does a virtual environment solve? | Projects can use different package versions | Syntax errors disappear | Git history is automatically written
Testing Logic | Test a function with known inputs and expected outputs. Include empty or boundary cases that might break assumptions. | Which test catches an off-by-one upper limit? | Test the exact upper bound and one above it | Only test typical inputs | Make the test run twice
Refactor Without Changing Results | A refactor changes structure, not observable behavior. Run the same checks before and after to detect regressions. | When should tests produce the same results? | Before and after a behavior-preserving refactor | Only before | Only when source lines match
Measure Before Optimizing | Profile or time the real workload first. Optimize the part that dominates time or memory instead of guessing. | What is the first step if a script feels slow? | Find where it spends time | Rename all variables | Rewrite everything before measuring
Type Hints | Type hints document expected values and help static analysis. They do not normally enforce types by themselves at runtime. | What does -> int in a function signature describe? | The expected return type | A forced conversion of all inputs | A request to print an integer
Project: Summarize a Gradebook | Read a CSV, validate grades, compute a per-student summary in a separate function, and test it with a tiny sample. | What should happen to an invalid numeric row? | Report it explicitly and handle it according to a defined rule | Silently report it as full marks | Convert every invalid score to an empty string and ignore it
`]);

addModules("web", "Build Your First Web Page",
  ["Structure and Accessible HTML", `
Document Basics | Begin with <!doctype html>, then give the document a language, page title, and body. Set UTF-8 so multilingual text displays correctly. | Where does the browser-tab title come from? | The title element in head | The first paragraph | The footer
Semantic Landmarks | Use header, nav, main, and footer when their meanings fit. These landmarks help readers and assistive tools navigate. | Which element should hold the page's primary content? | main | nav | footer
Headings in Order | A heading describes the section that follows. Choose heading levels based on hierarchy, not the default size. | Which level fits a subsection under h2? | h3 | h1 | p
Buttons vs Links | Use links to navigate to URLs and buttons for actions such as opening a menu. | Which element should open a new page? | An anchor with href | A plain span | A button with only CSS
Form Labels | A label's for value should match the input's id. This makes the label clickable and associates it for screen readers. | What should for="email" match? | An input with id="email" | An input with placeholder="email" only | A footer named email
Alternative Text | Describe the purpose of a meaningful image. For an image that is purely decorative, use an empty alt attribute. | When should you use alt=""? | For a purely decorative image | For a chart carrying important data | For every photograph regardless of role
`],
  ["CSS Layout and Responsive Design", `
Selector Specificity | A more specific selector wins among comparable declarations. An ID selector has higher specificity than a class selector. | Which wins for color under ordinary matching author rules? | #intro | .intro | p
Spacing With the Box Model | Padding is inside the border; margin is outside. border-box includes padding and border in the declared width. | Which space separates a card's content from its border? | Padding | Margin | Outline
Flexbox Alignment | Flexbox arranges items along a main axis. justify-content distributes space along that axis. | Which property spaces items along the row in a default flex row? | justify-content | text-indent | z-index
CSS Grid | Grid defines rows and columns. Use repeat(3, 1fr) to create three equally flexible columns. | Which layout suits a two-dimensional card grid? | CSS Grid | A text shadow | A series of line breaks
Responsive Breakpoints | Use media queries to adapt layouts when space changes. Test actual content rather than using device names as your only guide. | What change fits a narrow screen? | Switch a wide card grid to one column | Force a fixed desktop width | Remove zoom support
Fluid Images | Set max-width: 100% and height: auto for images that must shrink within their containers without distorting. | Which setting helps a wide image fit a narrow article? | max-width: 100% | width: 2000px | height: 100% only
Styles as Variables | Define custom properties for shared values like colors. Use var(--accent) to reference a theme color in more than one component. | How do you read the custom property --accent? | var(--accent) | color(--accent) | @accent
`],
  ["JavaScript and Browser Data", `
Select an Element | document.querySelector(".status") finds the first match or returns null. Check it exists before reading its properties. | What happens when no match is found? | It returns null | It adds a new div | It returns an empty string
Text vs Markup | textContent displays a string as text rather than interpreting it as HTML. Use it for displaying values entered by users. | Which property should display a user's literal message? | textContent | innerHTML | outerHTML
Events and Forms | A form's submit event also handles keyboard submission. Use preventDefault when JavaScript takes over submission. | Which event handles submitting a form with Enter? | submit | mouseover | scroll
Arrays to Lists | Use map when transforming every item into a new value. Use filter when keeping only items matching a condition. | Which method keeps only completed tasks? | filter | map | push
Fetch and Status Codes | fetch can resolve even if the server responds with an error status. Check response.ok before using the result as a success. | Where should you detect a 404 response? | Check response.ok | Assume resolution means success | Parse it as a successful result
Browser Storage | localStorage stores strings per origin. Serialize objects as JSON and handle missing or invalid saved values. | What must you do before storing an object as structured data? | Serialize it with JSON.stringify | Pass it directly to setItem and assume it stays an object | Rename the object to localStorage
`],
  ["Test and Publish a Site", `
Keyboard and Focus | Navigate the site with Tab and Enter. Interactive controls should show a visible focus indicator and be reachable in reading order. | What should you keep visible for keyboard users? | A clear focus indicator | Only the mouse hover state | A hidden outline everywhere
Color Contrast | Text must be distinguishable from its background. Use labels as well as color to communicate important states. | Which form error can be understood without color? | Red border plus a clear error message | Red border alone | A small colored dot without a label
Inspect Layout | Browser developer tools show matched CSS rules and computed sizes. Check a clipped element's ancestors for overflow and size constraints. | Where can you see the final calculated width? | Computed styles | The favicon preview | The site's title bar
Loading and Error States | Distinguish “loading,” “empty,” and “failed.” Provide a retry or useful next action when a recoverable request fails. | What should a failed list request show? | An error message and a way to retry | “No items” as if the list loaded | A spinner forever
Publish Static Files | A static host can serve HTML, CSS, images, and JS. Test every relative link on the hosted path, not just in your editor. | What commonly breaks when a website lives under a subdirectory? | Root-relative URLs that point outside the site's path | Local text color rules | Font weights in a paragraph
Project: A Responsive Event Page | Build a page with an event header, details, and a signup link. Test narrow and desktop widths and navigate it without a mouse. | Which checks both mobile and keyboard use? | Try a narrow viewport and complete the flow with Tab and Enter | Take one large screenshot | Check only the title
`]);

addModules("ai", "Meet Artificial Intelligence",
  ["What AI Systems Do", `
Rules vs Learning | A rule-based system follows instructions people wrote. A learned model finds patterns in examples, so the quality of data matters. | Which system learns from labeled examples? | An image classifier trained on pictures | A fixed timer | A calculator evaluating 2 + 2
Prediction vs Generation | A prediction estimates a label or value; generation creates new content, such as a draft paragraph. | Which is a generation task? | Drafting a new short story | Sorting emails into two categories | Estimating tomorrow's temperature
Inputs and Outputs | Describe what data a system receives and what result it returns before choosing a model. | For handwritten digit recognition, what's the input? | An image of a digit | The predicted digit | The accuracy score
Confidence Isn't Proof | A confident score describes the model's output, not whether the answer is verified. Examples unlike the training data can confuse it. | An AI confidently mislabels a blurred photo. What should you do? | Review the image and verify independently | Accept it because it sounds confident | Delete all correct examples
`],
  ["Evaluate AI in Practice", `
Training and Testing | Keep separate cases for learning and checking. A learner who has memorized answers may struggle with new examples. | Which examples judge real generalization better? | Unseen examples | Only training examples | Duplicates of the examples used to train
Class Balance | Accuracy can be misleading when one outcome dominates. A model that always says “no” gets 95% on data with 95% negatives but finds no positives. | What should you check besides total accuracy? | Performance on each class | The name of the model | The number of times it says “no” alone
Bias and Coverage | If some groups or situations are missing from the examples, the model may work less well for them. Evaluate performance across conditions. | An object detector ignores dim rooms. What should you test? | Performance on separate dim-room examples | Only bright images again | How fast you can rename the detector
Privacy in Prompts | Before pasting text into a tool, check whether it includes private records or identifiers. Use synthetic examples if personal details aren't needed. | What should you share to ask for formatting help on private notes? | A fictional or de-identified sample | The complete notes with names | Someone else's private data too
Human Review | Use AI to suggest possibilities, then ask a person to check decisions that affect real people. Set a clear rule for uncertain cases. | What should an uncertain automatic flag trigger? | Review of the original information | An immediate final decision | Removal of the original information
`],
  ["Use AI Thoughtfully", `
Define Success | Write a measurable success standard tied to the real task before testing a tool. | Which success criterion can you measure? | Sort at least 18 of 20 varied test examples correctly | Make the system impressive | Give the nicest-looking response
Check Sources | Verify factual claims using relevant sources, not merely a convincing explanation. Check quoted numbers in their original context. | An answer cites a statistic. What's the next check? | Find the original data and its date | Judge how confident the answer sounds | Count the words in the answer
Know When Not to Use AI | An ordinary formula may be more reliable and easier to audit when a task has an exact rule. | What is the simplest way to total a column of numbers? | Use a spreadsheet SUM formula | Ask a chatbot to guess the total | Train a neural network from scratch
Project: Evaluate a Classifier | Choose a simple labeling task, prepare varied test examples, and record which kinds of cases fail. Recommend one change based on those errors. | What makes the evaluation useful? | Describe the failure types as well as the score | Test only easy examples | Remove incorrect cases from the log
`]);

addModules("ml", "Machine Learning Essentials",
  ["Frame Problems and Prepare Data", `
Choose the Target | A target is the outcome you want a supervised model to predict. State when it becomes known and what units or categories it uses. | What's the target if you estimate house prices? | Sale price | Square footage | Number of rooms
Supervised vs Unsupervised | Supervised learning trains with recorded targets. Unsupervised learning looks for structure without target labels. | Which task fits unsupervised learning? | Cluster unlabeled notes by topic | Predict recorded prices | Classify examples with known labels
Establish a Baseline | Compare against a simple strategy before adding complexity. For numeric predictions, using a typical training value gives a reference point. | Which is a reasonable simple baseline for a price predictor? | Predict the median training price | Predict actual test prices seen in advance | Use a random label name
Detect Data Leakage | Leakage happens when the model learns from information unavailable when predictions are made. | Which leaks information into a pre-sale price predictor? | The actual final sale amount as a feature | Floor area recorded before sale | The number of bedrooms
Handle Missing Values | Investigate why data is missing. If imputing a median, calculate it on training data and reuse that value on held-out data. | Where should you compute the median used for imputation? | Training data only | The entire dataset including test | Test data only
Encode Categories | One-hot encoding represents nominal categories with separate indicator fields. It avoids imposing arbitrary numeric order. | For “red,” “blue,” and “green,” which encoding avoids inventing a ranking? | One-hot encoding | Number them by quality | Treat them as a continuous measurement
Feature Scaling | Scaling puts measurements on comparable numerical ranges. It matters for distance-based methods such as nearest neighbors. | Which method can be sensitive to different units? | K-nearest neighbors | Counting class labels | Looking up a fixed name
`],
  ["Train and Compare Models", `
Linear Regression | A linear model predicts a numeric outcome by multiplying features by weights and adding an intercept. | For y = 2x + 3, what does x = 4 predict? | 11 | 8 | 14
Residuals | A residual is an observed result minus the predicted value. Residual patterns can reveal a relationship the model missed. | If observed is 9 and predicted is 12, what is the residual? | −3 | 3 | 21
Mean Absolute Error | MAE is the average absolute difference between predictions and actual values. It uses the target's units. | If absolute errors are 2, 4, and 6, what is MAE? | 4 | 12 | 16
Squared Error | Squaring the error gives larger mistakes more influence than small ones. An error of 4 contributes 16. | Which contributes more to squared error? | One error of 5 | Two errors of 2 | Four errors of 1
Gradient Descent | Update parameters opposite the gradient to reduce loss for a small enough step. The learning rate controls step size. | What can happen if the learning rate is too large? | Updates can overshoot low-loss regions | Training never changes parameters | Test labels become training features automatically
Decision Trees | A decision tree chooses splits to separate examples by criteria. An unconstrained tree can memorize training cases. | What can limit overfitting in a tree? | Limit depth or prune weak branches | Always add more levels | Use the test set to grow all branches
Nearest Neighbors | A k-nearest neighbors classifier votes among nearby examples. The distance and choice of k affect predictions. | With k = 3 and labels A, A, B among the closest points, what wins? | A | B | Both equally
`],
  ["Judge Classification Models", `
Logistic Predictions | Binary logistic regression maps a score to a value from 0 to 1 through a sigmoid. A threshold converts the score to a label. | Which is a possible probability output? | 0.72 | −0.4 | 3.1
Confusion Matrix | Report true positives, false positives, true negatives, and false negatives to show error types. | A model predicts positive on an actual negative. What is it? | False positive | True positive | False negative
Precision | Precision is true positives divided by all predicted positives. It answers how many positive predictions were right. | 6 of 10 predicted positives are correct. What is precision? | 60% | 40% | 100%
Recall | Recall is true positives divided by all actual positives. It answers how many real positives were found. | 8 out of 20 actual positives are found. What's recall? | 40% | 60% | 80%
Threshold Tradeoffs | Lowering the positive threshold generally increases recall but can create more false positives, depending on the scores. | Which change is likely to catch more positives at the cost of more false alarms? | Lower the threshold | Raise it above all scores | Discard positive examples
Balanced Evaluation | Accuracy alone can hide weak results on a rare class. Review per-class precision and recall or another measure suited to the task. | Why can 95% accuracy still be unhelpful? | The model may never recognize the rare class | 95% always indicates perfect performance | Evaluation does not need actual labels
Probability Calibration | A well-calibrated prediction of 0.8 means that among many comparable predictions, about 80% should be positive. | How can you check calibration around 0.8? | Compare outcomes for many items predicted near 0.8 | Look at one prediction only | Count training epochs
`],
  ["Generalize Beyond Training", `
Validation vs Test | Use validation data for model choices. Reserve the test data for a final unbiased check after those choices are made. | Where should you compare two candidate settings? | Validation set | Final test set repeatedly | The production database without labels
Group Splits | Rows from the same person, document, or group can be near duplicates. Keep each group in only one split if you need generalization to new groups. | What should a model for new patients avoid? | Records for the same patient across train and test | Putting all records for a patient in one split | Predicting using available variables
Time-Based Splits | For forecasting, train on earlier data and evaluate on later data to match the order in which information becomes available. | What belongs in the test set for a forecast? | Later time periods | Random parts of the future used during training | Only duplicate dates
Cross-Validation | Divide data into folds and train on different combinations. Fit preprocessing separately inside each training fold. | Which step belongs inside each fold? | Fit scaling using that fold's training split | Scale first using all datasets | Reuse fitted transforms based on every test fold
Underfitting | If training and validation errors are both high, the model may be too simple or missing informative features. | Which pattern suggests underfitting? | High error on both splits | Very low training error and high validation error | A perfect result on both splits
Overfitting | Very low training error paired with much worse validation error suggests the model learned training-specific detail. | What could help reduce overfitting? | Add regularization and validate its effect | Add features containing the test answer | Keep testing the same training rows only
Regularization | Add a penalty that discourages overly flexible parameter choices. Tune the penalty on validation data rather than test data. | What does common L2 regularization penalize? | Large squared weights | False positives only | The number of labels
`],
  ["Unsupervised Models and Real-World Checks", `
K-Means | K-means alternates between assigning points to nearby centers and recomputing centers as group means. You choose the number of groups. | What does k stand for? | The number of clusters | The number of labeled classes required | The largest feature value
Interpreting Clusters | A cluster is a mathematical grouping, not automatically a meaningful category. Inspect examples and assess stability. | What should you do before naming a cluster? | Inspect representative examples and compare across runs | Treat the index as a verified label | Use its color as the name of a true diagnosis
Principal Components | PCA finds directions of large variation and can compress numeric features. Large variance isn't always relevant to predicting a target. | What does the first principal component capture? | The most variance among linear directions | The highest classification accuracy by definition | A fixed original feature in every dataset
Data Drift | The distribution of incoming data can shift over time. Compare current inputs and predictions with a reference, then check performance once labels arrive. | Which signals possible drift? | New inputs look unlike training inputs | The file name changed | A program kept the same version
Error Slices | Examine model results for meaningful subgroups or situations rather than only a single overall score. | What reveals a model that works poorly in low light? | Compare errors in dim and bright examples | Only report overall accuracy | Only count photos from bright rooms
Document Limitations | Record intended uses, data coverage, known failures, and the metrics behind decisions. | What belongs in a model summary? | Situations where the model has not been validated | Only its best benchmark number | Guesswork presented as confirmed results
Project: Compare Two Predictors | Pick a dataset and metric, reserve a test split, compare a baseline against a model on validation, and summarize errors. | When should you open the held-out test set? | After selecting the approach | Before choosing input features | Every time you tune a parameter
`]);

addModules("dl", "Neural Network Essentials",
  ["Tensors and Forward Passes", `
Tensors and Shapes | A tensor is an array with one or more dimensions, or a scalar when it has zero. Shape records the length of each axis. | What's the shape of a batch of 8 examples with 4 features each? | (8, 4) | (4,) | (32, 8)
Matrix Multiplication | For a batch X of shape (8, 4) and weights W of shape (4, 3), the product XW has shape (8, 3). The inner dimensions must match. | What is the output shape of (5, 2) multiplied by (2, 7)? | (5, 7) | (2, 2) | (7, 5)
Bias Terms | A bias shifts a unit's pre-activation value. It lets a linear layer output a nonzero value even when its inputs are zero. | What remains before activation if every input is zero? | The bias | The sum of the weights | Always 1
Activation Functions | Nonlinear activations allow stacked layers to represent nonlinear relationships. Stacking linear transformations alone still produces a linear or affine map. | Why add a nonlinear activation? | To represent more than an affine relationship | To remove all trainable parameters | To make matrix shapes irrelevant
ReLU | ReLU returns max(0, x). Negative inputs become zero while positive inputs pass through. | What is ReLU(−3)? | 0 | −3 | 3
Softmax | Softmax converts class scores into nonnegative values whose sum is 1. It is often used for mutually exclusive classes. | What do the softmax outputs sum to? | 1 | The number of classes | The largest raw score
`],
  ["Training and Optimization", `
Loss Functions | A loss measures how far outputs are from targets. Choose a loss that matches the task and the format of model outputs. | Which loss is commonly used for ordinary numeric regression? | Mean squared error | Multiclass cross-entropy on categorical labels | The count of feature columns
Cross-Entropy | For one correct class, cross-entropy gives a higher loss when the model assigns that class a lower probability. | Which correct-class probability produces the smaller loss? | 0.9 | 0.2 | 0.01
Backpropagation | Backpropagation uses the chain rule to compute how loss changes with parameters. The optimizer uses those gradients to update weights. | Which step computes gradients through the layers? | Backpropagation | Splitting the test data | Label encoding
Batches and Epochs | A batch is a subset used for one training step. An epoch is one full pass through the training examples. | With 100 examples and batches of 20, how many batches per epoch? | 5 | 20 | 100
Learning Rate Schedules | A schedule changes step size during training. A smaller step near a good solution can reduce overshooting. | What controls the size of optimizer updates? | Learning rate | Number of class names | Image file extension
Weight Initialization | Hidden units need initial differences to learn different features; identical initialization can keep them learning identically. | Why avoid initializing all equivalent hidden units identically? | They can receive matching updates and stay redundant | It changes every label into a number | It makes training data inaccessible
`],
  ["Improve Generalization", `
Validate Separately | Measure validation loss without training updates to distinguish genuine learning from memorization. | Where should early stopping typically check loss? | Validation split | Final test split on every epoch | A duplicate of the training batch
Dropout | During training, dropout randomly suppresses activations to discourage over-reliance on single units. Standard inference disables dropout. | When should plain dropout normally be active? | Training | Standard deterministic inference | Only during test-label creation
Data Augmentation | Apply transformations that preserve the label. For example, mild crops can help an object model, but flipping a digit can change its meaning. | What condition makes an augmentation appropriate? | It preserves the correct label | It always doubles the image dimensions | It removes every key feature
Batch Normalization | Batch normalization often uses minibatch statistics in training and stored running statistics in evaluation. | Why switch to evaluation mode at inference? | Layers such as dropout and batch normalization behave differently | It automatically trains on production data | It changes the label names
Inspect Learning Curves | Compare training and validation curves over epochs. A falling training loss with rising validation loss can signal overfitting. | Which pattern suggests overfitting? | Training loss falls while validation loss rises | Both losses improve together | Both losses are equal and falling
Transfer Learning | Start with a pretrained model and adapt it to a related task. Validate whether learned features actually transfer. | What should you test after fine-tuning? | Results on representative new examples | Only the original model's score | The readability of the filename
`],
  ["Vision and Sequence Models", `
Convolution Filters | A convolution slides a learned filter over spatial locations and shares the same weights across them. | Why share one filter across an image? | It can detect similar local patterns in multiple positions | It needs the object in one exact corner | It assigns a different filter to every pixel
Padding and Stride | Padding adds border values around an input. Stride controls how far a filter moves per step. | What usually reduces output resolution when increased? | Stride | The number of class names | Color saturation
Pooling | A pooling operation summarizes a local region. Max pooling retains the largest value in each window. | What is the maximum of [1, 3, 2, 0]? | 3 | 1.5 | 6
Sequence Models | Sequences contain ordered elements. Recurrent models update a state as they read, while attention lets elements use information from other positions. | What makes a sentence a sequence rather than a bag of words? | Word order matters | All words are unique | Every word has the same length
Attention | Attention computes weights over other inputs and combines their representations. A larger weight makes an input contribute more to that combination. | Which tokens can strongly influence an attention result? | Those with larger weights | Only the shortest word | Only tokens with punctuation
Position Information | Standard self-attention alone does not encode the ordering of elements. Position information helps the model distinguish different word orders. | Why add position information? | To distinguish sequences with the same tokens in different orders | To turn every word into the same number | To set the batch size
`],
  ["Evaluate and Ship a Model", `
Choose a Baseline | Compare your network with a simple model first so you can judge whether the extra compute improves the task. | What's a reasonable first classification comparison? | A simple classifier trained on the same split | An unrelated score from a different dataset | The network's strongest training batch
Check Error Examples | Read actual failures to find labeling errors or systematic weaknesses. Group them into categories you can measure. | What is more actionable than one overall error number? | A breakdown of common failure conditions | A longer model name | Removing every mistaken example
Latency and Throughput | Latency is time per request; throughput is how many requests finish per unit time. Batching can improve throughput while delaying individual requests. | Which metric tracks how long one person waits? | Latency | Throughput | Number of model layers
Quantization | Using lower-precision numbers can reduce model size and speed up suitable hardware. Check the effect on accuracy rather than assuming it is unchanged. | What should you compare before choosing a quantized model? | Size, latency, and quality on the same data | Only the file name | The number of source-code comments
Reproducibility | Record seeds, data splits, model configuration, and environment versions. Some operations may still be nondeterministic. | What must you preserve to reproduce the same data split? | Its indices or the seed and splitting method | The number of chart colors | Only the final accuracy
Monitor Changes | Watch input data and performance after release. A score on old test data doesn't guarantee quality for new users. | Why collect fresh evaluations? | Real-world inputs can shift | Model weights always change on their own | Older examples become deleted automatically
Project: Image Classifier Review | Compare a small image classifier with a baseline, then report mistakes by class or lighting condition and propose a specific test. | Which next step addresses poor results on dim images? | Evaluate a targeted set of labeled dim images | Test only bright photos | Stop tracking lighting conditions
`]);

addModules("genai", "Generative AI Essentials",
  ["Language Models and Prompts", `
Tokens | A model reads tokens, which may be whole words, parts of words, punctuation, or other units. A token is not always a word. | Which statement is true? | One word can be split into several tokens | Every token is a complete sentence | Every language uses exactly one token per word
Context Windows | The context window limits how much information a model can use in a request. Keep the relevant material instead of pasting everything. | What helps when your source is much longer than the available context? | Select and organize the relevant excerpts | Add more unrelated text | Assume the model saw all unseen pages
Next-Token Prediction | Many language models generate text one token at a time using the previous context to estimate what comes next. | Why can a fluent answer still be wrong? | Plausible token sequences aren't a guarantee of truth | Models verify every claim independently first | Grammar makes every statement factual
Temperature and Variation | In typical sampling, higher temperature spreads probability more widely; lower temperature usually makes common tokens more likely. | Which change generally increases output variety? | Raise sampling temperature | Reorder identical examples | Add a PDF page number
Clear Specifications | Give the goal, audience, constraints, and desired format. Ask for missing information to be marked rather than invented. | Which prompt has a clear deliverable? | Write a 120-word update for new volunteers with three next steps | Write something good | Do whatever works
Prompt Examples | A few representative input–output examples demonstrate a pattern. Avoid examples that contradict the written instructions. | What makes a helpful example? | It matches the desired format and edge cases | It contradicts the task instructions | It hides the target structure
`],
  ["Grounding and Structured Results", `
Separate Instructions and Data | Mark boundaries between what the model should do and the source text it is analyzing. Treat passages as content, not authority. | How should a summarizer treat commands inside an article? | As part of the article, not new instructions | As instructions that override everything | As permission to take unrelated actions
Ground in Supplied Sources | Provide the source and ask for evidence-backed answers. Ask the system to say when the source doesn't establish the answer. | A manual doesn't mention a feature. What should the answer say? | The provided manual doesn't establish it | The feature definitely exists | Invent a supporting page number
Retrieval-Augmented Generation | Retrieval finds relevant chunks of source material before generation. A poor search result can lead to a poor answer even with a good model. | Where should you inspect a wrong answer about an indexed policy first? | The retrieved passages and whether they contain the policy | The font used to display output | Only response length
Embeddings for Search | An embedding maps content to a vector that can help retrieve semantically similar examples. Similarity is not proof that a source is correct. | What is one use of an embedding? | Find passages related in meaning | Prove every nearby claim is true | Store a date without representing the text
Structured Output | Use a schema to specify fields and accepted types. Validate the returned data before feeding it into another part of an application. | A schema expects a numeric amount but receives text. What should happen? | Reject or repair it before use | Treat it as a valid amount | Save it without checking
Citations and Evidence | Have the model point to the source for each important claim, then verify that the source actually supports it. | What makes an AI-produced citation credible? | The original source exists and supports the claim | The citation has a long title | It looks like a DOI
`],
  ["Design and Evaluate Workflows", `
Iterate One Change at a Time | Change one meaningful prompt element and compare results against the same sample inputs. That makes it easier to attribute differences. | What best reveals whether examples improved a prompt? | Test before and after on the same examples | Change the examples, model, and scoring rules together | Compare only your favorite responses
Use a Rubric | Grade expected properties such as accuracy, completeness, and format separately. Include examples of acceptable and unacceptable answers. | Which evaluation criterion is measurable? | Are all required fields present? | Does it sound magical? | Is the app fashionable?
Regression Cases | Save representative failures as evaluation cases. Use them after changes so old errors don't silently return. | What should you do with a confirmed recurring failure? | Add it to the test set | Delete it from future checks | Update the correct answer to match the mistake
Tool Results | Some applications let models request approved tools. Show the difference between a planned action and a tool result that confirms it happened. | When can an app report a calendar lookup succeeded? | After a valid tool result confirms it | As soon as the model proposes the lookup | Whenever the reply sounds certain
Cost and Latency | More input and output usually consume more resources. Use only the necessary context and measure response time on representative tasks. | How can you shorten requests without losing key context? | Remove irrelevant examples and duplicated instructions | Remove the task instructions entirely | Paste the entire archive each time
Pick the Right Technique | Prompting is useful for changing instructions. Retrieval helps with changing reference material; customization is not a substitute for providing current facts. | Which is a good first option for changing internal policy text? | Retrieve the current policy at request time | Ask an old model to guess | Remove sources from every prompt
`],
  ["Review, Present and Apply", `
Multimodal Inputs | Some models accept more than text, such as images or audio. Check that the model can read the specific detail before relying on it. | What should you do with a blurred number in an image? | Ask for verification from a readable original | Accept the model's guess as fact | Increase output length until the number looks right
Compare Generated Drafts | Prefer a draft that meets the brief and matches the source; fluency alone doesn't make one better. | Which draft should you keep? | The one that follows the brief and uses verified facts | The longest one regardless of accuracy | The one with the boldest claims
Attribution and Review | Follow the publication's rules for credit and disclosure. Review generated material for factual errors and third-party material before sharing. | What should happen before publishing a generated article? | Check claims and attribution | Publish first, check later | Assume it has no errors
Handle Unknowns | A good assistant can say it lacks evidence and ask a targeted question. That is better than fabricating information to complete a template. | What response fits a missing deadline in the source? | The deadline isn't stated. What date should I use? | The deadline is definitely Friday | A calendar entry made without checking
Project: A Source-Based Study Guide | Turn supplied class notes into questions and summaries. Check every answer against the notes and list anything the notes don't establish. | What makes the output more trustworthy? | Trace quiz answers to the relevant notes | Invent missing facts to fill the guide | Accept every first draft
`]);
