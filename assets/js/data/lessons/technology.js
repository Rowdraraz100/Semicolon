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
