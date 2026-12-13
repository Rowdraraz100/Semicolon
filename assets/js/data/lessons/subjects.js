// Lessons for the Science & Subjects world. Format: see the top of technology.js.
(() => {
const T = (h, b, c) => ({ t: "teach", h, b, c }), Q = (q, o, e) => ({ t: "mc", q, o, a: 0, e }), O = (q, k, a, e) => ({ t: "ord", q, k, a, e });
const add = c => (window.LESSONS = window.LESSONS || []).push(c);

add({ key: "physics", slug: "physics", world: "subjects", icon: "⚛️", name: "Physics",
  blurb: "Motion, forces, energy and light, explained with everyday examples.", L: [
  { i: "🍎", n: "Forces", s: [
    T("Pushes and pulls", "A force is a push or a pull. Forces can make things start moving, stop, speed up or change direction. Gravity is the force that pulls things down to Earth.", "Kick a ball (push) • Open a drawer (pull)"),
    Q("A force is…", ["A push or a pull", "A type of light", "A color"], "Every push or pull is a force."),
    Q("Gravity pulls things…", ["Towards the Earth", "Up to the sky", "Sideways"], "That’s why apples fall down.")] },
  { i: "🏃", n: "Speed", s: [
    T("How fast?", "Speed tells how far something travels in a certain time. Speed = distance ÷ time.", "100 m in 20 s → 100 ÷ 20 = 5 m/s"),
    Q("A bike goes 30 m in 10 s. Its speed is…", ["3 m/s", "300 m/s", "40 m/s"], "30 ÷ 10 = 3."),
    O("Build the formula", ["Speed", "=", "distance", "÷", "time", "×"], ["Speed", "=", "distance", "÷", "time"], "Distance divided by time.")] },
  { i: "⚡", n: "Energy", s: [
    T("Energy changes form", "Energy can’t be made or destroyed, only changed from one form to another. A lamp turns electrical energy into light and heat.", "Battery (chemical) → bulb (light + heat)"),
    Q("A solar panel turns sunlight into…", ["Electrical energy", "Only sound", "Water"], "Light energy becomes electricity."),
    Q("Energy can be…", ["Changed from one form to another", "Destroyed forever", "Made from nothing"], "It just changes shape.")] },
  { i: "💡", n: "Light", s: [
    T("Light travels fast and straight", "Light moves in straight lines at about 300,000 km every second. Mirrors reflect it; water and lenses bend it, which is called refraction.", "A straw looks bent in water = refraction"),
    Q("A straw looking bent in a glass of water is…", ["Refraction", "Reflection", "Gravity"], "Light bends as it enters water."),
    Q("A mirror makes light…", ["Reflect", "Disappear", "Freeze"], "It bounces back.")] },
  { i: "🔊", n: "Sound", s: [
    T("Sound is vibration", "Sound is made by vibrations that travel through air, water or solids to your ears. It can’t travel through empty space.", "Guitar string vibrates → air vibrates → you hear it"),
    Q("Sound is caused by…", ["Vibrations", "Colors", "Magnets"], "Feel your throat when you hum!"),
    Q("Can sound travel through empty space?", ["No, it needs something to travel through", "Yes, even faster", "Only at night"], "Space is silent.")] }] });

add({ key: "chem", slug: "chemistry", world: "subjects", icon: "🧪", name: "Chemistry",
  blurb: "Atoms, reactions and the science of the stuff around you.", L: [
  { i: "⚛️", n: "Atoms", s: [
    T("Tiny building blocks", "Everything is made of atoms. An atom has protons and neutrons in its centre (the nucleus) and electrons zooming around it.", "Nucleus: protons + neutrons\nAround it: electrons"),
    Q("Everything is made of…", ["Atoms", "Paper", "Only air"], "Even you!"),
    Q("Electrons are found…", ["Moving around the nucleus", "Inside the protons", "Nowhere"], "They zoom around the centre.")] },
  { i: "🧱", n: "Elements", s: [
    T("The periodic table", "An element is made of only one type of atom, like oxygen (O) or iron (Fe). The periodic table lists them all.", "H = Hydrogen • O = Oxygen • Fe = Iron"),
    Q("What is the symbol for oxygen?", ["O", "Ox", "G"], "One letter: O."),
    Q("An element is made of…", ["Only one type of atom", "Lots of mixed things", "Water"], "Pure and simple.")] },
  { i: "💧", n: "States of Matter", s: [
    T("Solid, liquid, gas", "Matter has three main states. Heat ice and it melts into water; heat water and it turns into steam.", "Ice (solid) → Water (liquid) → Steam (gas)"),
    O("Order them as you heat ice", ["Solid", "Liquid", "Gas", "Rock"], ["Solid", "Liquid", "Gas"], "More heat, more movement."),
    Q("Water turning into steam is called…", ["Evaporation", "Freezing", "Melting"], "Liquid to gas.")] },
  { i: "🔥", n: "Chemical Reactions", s: [
    T("New substances form", "In a chemical reaction, substances change into new ones. Signs include bubbles, a color change, heat or light.", "Baking soda + vinegar → fizzing bubbles of carbon dioxide"),
    Q("Which is a sign of a chemical reaction?", ["Bubbles and a color change", "Cutting paper", "Melting ice"], "Cutting and melting are physical changes."),
    Q("Rusting iron is a…", ["Chemical change", "Physical change", "Magic trick"], "Rust is a brand-new substance.")] },
  { i: "🍋", n: "Acids & Bases", s: [
    T("Sour or slippery", "Acids taste sour, like lemon juice. Bases feel slippery, like soap. The pH scale goes from 0 to 14, and 7 is neutral, like pure water.", "pH 2 lemon • pH 7 water • pH 12 soap"),
    Q("Pure water has a pH of…", ["7", "0", "14"], "Right in the middle: neutral."),
    Q("Lemon juice is…", ["An acid", "A base", "Neutral"], "Sour = acid. (Never taste chemicals in a lab!)")] }] });

add({ key: "math", slug: "math", world: "subjects", icon: "➗", name: "Math",
  blurb: "From numbers to algebra and geometry, one puzzle at a time.", L: [
  { i: "🔢", n: "Place Value", s: [
    T("Every digit has a job", "In 4,352 the 4 means 4 thousands, the 3 means 3 hundreds, the 5 means 5 tens and the 2 means 2 ones.", "4,352 = 4000 + 300 + 50 + 2"),
    Q("In 7,581, the 5 means…", ["5 hundreds", "5 tens", "5 ones"], "Its place decides its value."),
    Q("What is 3000 + 200 + 40 + 1?", ["3,241", "3,421", "32,401"], "Thousands, hundreds, tens, ones.")] },
  { i: "🍕", n: "Fractions", s: [
    T("Parts of a whole", "A fraction shows part of a whole. In 3/4, the bottom number (4) is how many equal parts, and the top number (3) is how many you have.", "🍕 cut into 4 slices, you eat 3 → 3/4"),
    Q("Which is bigger: 1/2 or 1/4?", ["1/2", "1/4", "They are equal"], "Half a pizza beats a quarter!"),
    Q("What is 1/4 + 1/4?", ["1/2", "1/8", "2/8"], "2 quarters = 2/4 = 1/2.")] },
  { i: "✖️", n: "Times Tables Tricks", s: [
    T("Multiply smart", "Multiplying is fast adding. Tricks: × 10 adds a zero, × 5 is half of × 10, and the digits of the 9 times table add up to 9.", "6 × 10 = 60 • 6 × 5 = 30 • 9 × 7 = 63 (6 + 3 = 9)"),
    Q("What is 8 × 5?", ["40", "45", "13"], "Half of 8 × 10 = 80 → 40."),
    Q("What is 9 × 6?", ["54", "56", "45"], "5 + 4 = 9 ✔")] },
  { i: "🔤", n: "Algebra", s: [
    T("Letters stand for numbers", "In algebra, a letter like x is a mystery number. Solve it by doing the same thing to both sides.", "x + 5 = 12\nx = 12 − 5\nx = 7"),
    Q("If x + 3 = 10, what is x?", ["7", "13", "3"], "10 − 3 = 7."),
    O("Solve 2x = 10", ["x", "=", "10 ÷ 2", "= 5", "10 × 2"], ["x", "=", "10 ÷ 2", "= 5"], "Divide both sides by 2.")] },
  { i: "📐", n: "Area & Perimeter", s: [
    T("Inside and around", "Area is the space inside a shape. For a rectangle, area = length × width. Perimeter is the distance all the way around.", "A 5 × 3 rectangle → area 15, perimeter 16"),
    Q("The area of a 4 by 6 rectangle is…", ["24", "20", "10"], "4 × 6 = 24."),
    Q("Perimeter means…", ["The distance around a shape", "The space inside", "The color"], "Walk around the edge.")] }] });

add({ key: "bio", slug: "biology", world: "subjects", icon: "🧬", name: "Biology",
  blurb: "Cells, the human body and how living things work.", L: [
  { i: "🔬", n: "Cells", s: [
    T("Life’s building blocks", "All living things are made of cells. Some living things are just one cell; you have trillions! The nucleus is the cell’s control centre.", "Nucleus = control centre • Membrane = gate"),
    Q("All living things are made of…", ["Cells", "Rocks", "Plastic"], "Tiny living units."),
    Q("The nucleus of a cell is the…", ["Control centre", "Food store", "Outer skin"], "It holds the instructions.")] },
  { i: "🌱", n: "Plants", s: [
    T("Food from sunlight", "Plants make their own food by photosynthesis, using sunlight, water and carbon dioxide. They release oxygen for us to breathe.", "Sunlight + water + CO₂ → sugar + oxygen"),
    Q("Plants give out which gas that we breathe?", ["Oxygen", "Carbon dioxide", "Helium"], "Thank a tree!"),
    Q("Which is NOT needed for photosynthesis?", ["Chocolate", "Sunlight", "Water"], "Sunlight, water and CO₂ are the recipe.")] },
  { i: "❤️", n: "The Human Body", s: [
    T("A team of organs", "The heart pumps blood, the lungs take in oxygen, the brain controls everything and the stomach breaks down food.", "Heart 💓 • Lungs 🫁 • Brain 🧠 • Stomach"),
    Q("Which organ pumps blood?", ["Heart", "Lungs", "Stomach"], "Around 100,000 beats a day."),
    Q("Your lungs help you…", ["Breathe in oxygen", "Digest food", "Think"], "In with oxygen, out with CO₂.")] },
  { i: "🍽️", n: "Food Chains", s: [
    T("Who eats whom?", "Energy flows through food chains. The Sun feeds plants, plants feed plant-eaters, and plant-eaters feed meat-eaters.", "Sun → Grass → Rabbit → Fox"),
    O("Build the food chain", ["Grass", "Rabbit", "Fox", "Rock"], ["Grass", "Rabbit", "Fox"], "Energy flows up the chain."),
    Q("An animal that eats only plants is a…", ["Herbivore", "Carnivore", "Producer"], "Herbi = plants.")] },
  { i: "🧬", n: "DNA & Traits", s: [
    T("The instruction book", "DNA is a code inside your cells with instructions for how you grow. You get half from each parent, which is why you share traits like eye color.", "Parents → DNA → your eye color, hair type"),
    Q("DNA is like…", ["An instruction book for your body", "A type of food", "A muscle"], "A code for building you."),
    Q("You get your DNA from…", ["Both parents, half each", "Your friends", "The Sun"], "Half from each parent.")] }] });

add({ key: "english", slug: "english", world: "subjects", icon: "📖", name: "English",
  blurb: "Grammar, vocabulary and writing that actually sticks.", L: [
  { i: "🏷️", n: "Nouns & Verbs", s: [
    T("Naming and doing words", "A noun names a person, place or thing (girl, park, ball). A verb is an action (run, jump, think).", "The dog (noun) runs (verb) in the park (noun)."),
    Q("Which word is a verb?", ["Swim", "Table", "Happy"], "You can do it!"),
    Q("Which word is a noun?", ["Garden", "Quickly", "Jump"], "A place is a noun.")] },
  { i: "🌈", n: "Adjectives", s: [
    T("Describing words", "Adjectives describe nouns: their size, color or feeling. They make writing come alive.", "A tiny, fluffy, sleepy kitten"),
    Q("Find the adjective: “The red balloon flew away.”", ["red", "balloon", "flew"], "Red describes the balloon."),
    Q("Adjectives describe…", ["Nouns", "Only verbs", "Punctuation"], "What kind? Which one?")] },
  { i: "🧱", n: "Building Sentences", s: [
    T("Subject + verb", "A sentence needs a subject (who) and a verb (does what). Start with a capital letter and end with punctuation.", "Maya reads.\nMaya reads a book every night."),
    O("Build the sentence", ["The cat", "sleeps", "on the sofa.", "banana"], ["The cat", "sleeps", "on the sofa."], "Who, does what, where."),
    Q("Every sentence starts with…", ["A capital letter", "A comma", "A number"], "And ends with punctuation.")] },
  { i: "⏰", n: "Tenses", s: [
    T("Past, present, future", "Tense shows when something happens. Yesterday I walked. Today I walk. Tomorrow I will walk.", "walked → walk → will walk"),
    Q("Which sentence is in the past tense?", ["She played football.", "She plays football.", "She will play football."], "-ed often means the past."),
    Q("The future of “I eat” is…", ["I will eat", "I ate", "I eating"], "will = future.")] },
  { i: "❗", n: "Punctuation", s: [
    T("Little marks, big meaning", "Full stops end statements. Question marks end questions. Commas separate items in a list. Exclamation marks show strong feeling!", "I like apples, bananas and grapes.\nDo you like them?\nWow!"),
    Q("Which needs a question mark?", ["Where are you going", "I am going home", "Close the door"], "It asks something."),
    Q("Commas separate…", ["Items in a list", "Every word", "Nothing"], "apples, bananas and grapes")] }] });
})();
