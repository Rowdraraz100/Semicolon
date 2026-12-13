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

addModules("physics", "Physics Essentials",
  ["Describe Motion", `
Distance and Displacement | Distance counts the entire path; displacement runs from the start to the finish with direction. | Walk 3 m east and back. What's your displacement? | 0 m | 3 m east | 6 m
Velocity | Velocity includes both speed and direction. Turning changes velocity even at constant speed. | Which describes a velocity? | 5 m/s east | 5 m/s | 5 m
Acceleration | Average acceleration is change in velocity divided by time. Going from 2 to 8 m/s in 3 s gives 2 m/s². | What's the acceleration from 0 to 10 m/s over 5 s in a straight line? | 2 m/s² | 5 m/s² | 50 m/s²
Position Graphs | A steeper line on a position–time graph means greater speed; a flat line means position isn't changing. | What does a horizontal part of the graph show? | The object is stationary | The object is speeding up | The object fell backward
Balanced Forces | Forces can cancel. Zero net force means an object stays at rest or continues at constant velocity. | A book rests on a desk. What's its net force? | Zero | Gravity only | A growing upward force
Newton's Second Law | Net force equals mass times acceleration, F = ma. For the same force, more mass means less acceleration. | How much net force gives 2 kg an acceleration of 3 m/s²? | 6 N | 1.5 N | 5 N
`],
  ["Forces and Energy", `
Action and Reaction | When you push a wall, it pushes back equally in the opposite direction. The two forces act on different objects. | Why don't those two forces cancel on your hand? | They act on different objects | The wall applies no force | Their directions are the same
Friction | Friction resists relative sliding between surfaces. It can slow a sliding box or help shoes grip the floor. | Why are textured soles helpful? | They help provide traction | They remove gravity | They reduce your mass
Mass and Weight | Mass is measured in kilograms; weight is the gravitational force, measured in newtons. | What changes when an astronaut goes to the Moon? | Weight decreases; mass stays the same | Mass decreases; weight is unchanged | Both become zero
Work | When a constant force is along the movement, work equals force times distance. | What work does a 10 N push do over 2 m in its direction? | 20 J | 12 J | 5 J
Power | Power is how quickly work is done or energy is transferred. One watt is one joule per second. | How much power transfers 60 J in 3 s? | 20 W | 63 W | 180 W
Energy Conservation | Energy changes form or moves between objects; total energy in a closed system is conserved. | A bike slows while braking. Where does much of its kinetic energy go? | Thermal energy in the brakes and surroundings | It disappears | It all becomes gravitational energy
`],
  ["Waves and Heat", `
Frequency and Period | Frequency counts cycles each second. Period is the time for one cycle; they're reciprocals. | What's the period of a 2 Hz wave? | 0.5 s | 2 s | 4 s
Amplitude and Sound | Greater sound-wave amplitude generally means louder sound under the same conditions. Frequency is tied to pitch. | Which changes when pitch rises? | Frequency | Only amplitude | The number of listeners
Reflection | At a flat mirror the angle of incidence equals the reflection angle, both measured from the perpendicular normal. | Light hits a mirror at 30° to the normal. What's the reflected angle to the normal? | 30° | 60° | 90°
Refraction | A wave can bend when entering a new material at an angle because its speed changes. | Why does a straw appear bent in water? | Light refracts at the air–water boundary | The straw gains mass | Water blocks all light
Conduction | Thermal energy can move through matter by conduction. Metal cookware transfers heat well. | Why does a metal spoon heat up in soup? | Conduction through the spoon | Reflection inside the spoon | Sound waves
Convection and Radiation | Convection carries thermal energy as fluid moves. Radiation can carry it even through empty space. | How does most solar energy reach Earth? | Radiation | Convection across space | Conduction through air from the Sun
`],
  ["Electricity, Magnetism and Investigation", `
Complete Circuits | Steady current needs a closed conducting path. A switch can break or restore it. | What happens to a simple bulb circuit when the switch opens? | Current stops | Current doubles | Current reverses permanently
Series and Parallel | Series components share one path; parallel components sit on separate branches. | In which arrangement can one open branch leave another bulb on? | Parallel | Series | A single open circuit
Voltage and Current | Voltage measures energy per charge. Current measures how much charge passes per second. | Which quantity is measured in amperes? | Current | Voltage | Resistance
Ohm's Law | For an ohmic resistor, voltage equals current times resistance. Larger resistance means smaller current at fixed voltage. | What current flows through 4 Ω at 8 V? | 2 A | 4 A | 32 A
Magnetic Poles | Like poles repel; opposite poles attract. A free compass needle aligns with the local magnetic field. | Which poles attract? | North and south | North and north | South and south
Measurement and Uncertainty | Every measurement has a limit to its precision. Repeat measurements and record the units and instrument resolution. | Which ruler reading explains its precision? | 12.3 cm on a ruler marked in millimetres | 12.300000 cm with no scale information | 12.3 with no units
Project: Ramp Motion | Compare how a toy car rolls down two ramp heights. Keep the car, surface, and timing distance the same and repeat each run. | Which variable should you deliberately change? | Ramp height | Car type and ramp surface | Ramp height and timing distance
`]);

addModules("chem", "Chemistry Essentials",
  ["Atoms and the Periodic Table", `
Protons, Neutrons and Electrons | The nucleus contains protons and usually neutrons. Electrons carry negative charge outside the nucleus. | Which particle carries a positive charge? | Proton | Neutron | Electron
Atomic Number | Atomic number counts the protons in an atom and identifies its element. | All carbon atoms share which number? | Their number of protons | Their number of neutrons | Their total mass
Isotopes | Isotopes of the same element have different neutron counts but the same proton count. | Carbon-12 and carbon-14 differ in what? | Neutron count | Proton count | Element symbol
Ions | An atom that loses electrons becomes positive; one that gains them becomes negative. | What's the charge of an atom after losing one electron? | +1 | −1 | 0
Groups and Periods | Groups are columns; periods are rows. Elements in a group often share chemical properties. | What is a vertical column called? | A group | A period | A compound
Symbols and Formulas | In H₂O the subscript 2 counts hydrogen atoms per water molecule; a missing subscript means 1. | How many oxygen atoms are in CO₂? | Two | One | Three
`],
  ["Bonding and Mixtures", `
Covalent Bonds | In a covalent bond, atoms share electron pairs. | Which phrase fits covalent bonding? | Sharing electrons | Sharing nuclei | Changing all the protons
Ionic Bonds | Oppositely charged ions attract. Many ionic solids form a repeating lattice. | What attracts a positive ion to a negative ion? | Opposite electric charges | Equal masses | Identical numbers of neutrons
Mixtures and Compounds | A compound contains elements chemically combined in a fixed ratio. A mixture's proportions can vary. | Which is a mixture? | Salt water | Pure sodium chloride | Pure carbon dioxide
Solutions | A solute dissolves in a solvent. In sugar water, sugar is the solute and water is the solvent. | What is the solvent in salt water? | Water | Salt | Both must be labelled solvent
Filtration | Filtration separates an insoluble solid from a fluid by trapping solid particles. Dissolved particles usually pass through ordinary filter paper. | Which mixture can ordinary filtration separate? | Sand and water | Dissolved sugar and water | A clear salt solution
Evaporation and Crystals | Removing a solvent can leave a dissolved solid behind. Slow evaporation from a salt solution can produce visible crystals. | What remains when the water in salt water evaporates? | Salt | More water | Hydrogen gas
`],
  ["Quantities and Reactions", `
Physical and Chemical Changes | A physical change changes form or state. A chemical change produces different substances. | Which is a physical change? | Ice melting | Iron rusting | Paper burning
Conservation of Mass | Atoms aren't created or destroyed in ordinary reactions. In a closed container, total mass stays the same. | Why might an open container appear to lose mass? | A gas leaves the container | Atoms stop having mass | A solid cannot have mass
Balance an Equation | Change coefficients in front of formulas, not the subscripts that identify substances. | Which balances H₂ + O₂ → H₂O? | 2H₂ + O₂ → 2H₂O | H₂ + O₂ → H₂O | H₂ + O₂ → H₂O₂
Synthesis and Decomposition | Synthesis combines reactants into a product; decomposition breaks one reactant into simpler products. | Which pattern shows decomposition? | AB → A + B | A + B → AB | A + B → A + B
Molar Mass | Molar mass is the mass of one mole. Add the atomic masses represented by the formula to find it in grams per mole. | Using H = 1 and O = 16, what is water's molar mass? | About 18 g/mol | About 17 g/mol | About 34 g/mol
Reaction Rate | Reaction rate measures how fast reactants are used or products appear. Smaller pieces expose more surface for a reaction with a surrounding liquid. | Which exposes more surface at equal mass? | Many small pieces | One large block | Both must expose the same surface
`],
  ["Solutions, Acids and Applications", `
Concentration | Concentration expresses how much solute is in a given amount of solution. Dilution adds solvent without adding solute. | What typically happens when you add water to syrup? | Solute concentration decreases | The amount of solute doubles | The solution gets more concentrated
The pH Scale | In ordinary aqueous examples, acids have pH below 7 and bases above 7 at room temperature. | Which of these has the lowest pH? | pH 3 | pH 7 | pH 10
Indicators | An indicator changes color over a pH range. Use its color key rather than assuming all indicators change the same way. | What do you need to interpret the indicator's color? | The matching pH chart | The sample's mass alone | The container's size
Neutralization | An acid and a hydroxide base can form a salt and water. The final pH depends on the reacting amounts and substances. | What products do introductory acid–hydroxide examples generally show? | A salt and water | A metal and air | Only oxygen
Project: Separate a Mixture | Plan how to separate sand and dissolved table salt in water. Filter the insoluble part first and then recover the salt by evaporation. | Why should filtration come first? | It removes sand while salt remains dissolved | It turns salt into sand | It removes dissolved salt before the sand
`]);

addModules("math", "Number and Geometry Essentials",
  ["Working With Numbers", `
Order of Operations | Simplify parentheses first, then exponents, then multiplication or division, then addition or subtraction. Work left to right among equal priorities. | What is 3 + 4 × 2? | 11 | 14 | 10
Negative Numbers | Adding a negative moves left on a number line; subtracting a negative moves right. | What is −2 − (−5)? | 3 | −7 | −3
Absolute Value | Absolute value measures distance from zero and is never negative. | What is the absolute value of −8? | 8 | −8 | 0
Greatest Common Factor | The greatest common factor is the largest whole number that divides each number evenly. | What is the GCF of 12 and 18? | 6 | 3 | 36
Least Common Multiple | The least common multiple is the smallest positive multiple shared by both numbers. | What's the LCM of 4 and 6? | 12 | 2 | 24
Adding Fractions | Use a common denominator before adding numerators. 1/2 + 1/4 = 2/4 + 1/4. | What is 1/2 + 1/4? | 3/4 | 2/6 | 1/6
Decimals and Percents | Multiply a decimal by 100 to express it as a percentage. | What is 0.075 as a percent? | 7.5% | 0.75% | 75%
`],
  ["Ratios and Algebra", `
Equivalent Ratios | Multiply or divide both parts of a ratio by the same nonzero number to get an equivalent ratio. | Which is equivalent to 2:3? | 8:12 | 6:8 | 2:6
Unit Rates | Divide the total by the number of units to find an amount per one unit. | If 5 notebooks cost 150 taka, what's the unit price? | 30 taka | 25 taka | 750 taka
Percent of an Amount | Change the percent to a decimal and multiply. | What is 15% of 200? | 30 | 15 | 300
Percent Change | Divide the difference by the starting amount and multiply by 100. | A score rises from 40 to 50. What's the percent increase? | 25% | 20% | 10%
Combining Like Terms | Terms may be combined if their variable parts match. Add or subtract their coefficients. | Simplify 3x + 4x − 2. | 7x − 2 | 7x² − 2 | 5x
Distributive Property | Multiply the outside factor by every inside term: a(b + c) = ab + ac. | Expand 3(x − 4). | 3x − 12 | 3x − 4 | x − 12
Two-Step Equations | Undo addition or subtraction first, then multiplication or division. Apply each operation to both sides. | Solve 2x + 3 = 11. | x = 4 | x = 7 | x = 10
`],
  ["Graphs and Functions", `
Inequalities | Flip an inequality sign when multiplying or dividing both sides by a negative number. | Solve −2x < 6. | x > −3 | x < −3 | x > 3
Coordinates | In (x, y), move along the horizontal axis first, then vertically. | How do you plot (2, −3) from the origin? | Right 2 and down 3 | Left 2 and up 3 | Right 3 and down 2
Slope | Slope is change in y divided by change in x. | Between (0, 1) and (2, 5), what is the slope? | 2 | 4 | 1/2
Intercepts | A y-intercept is the value of y at x = 0. | What is the y-intercept of y = 3x − 2? | −2 | 3 | 2
Functions | A function assigns exactly one output to every permitted input. | Can one input x = 2 map to both 4 and 9 in a function? | No | Yes, if outputs are positive | Yes, if x is even
Systems by Substitution | Replace a variable with an expression equal to it in the other equation. | If y = x + 1 and x + y = 7, what is x? | 3 | 4 | 6
Exponents With the Same Base | Multiply powers with the same base by adding their exponents. | What is x² × x³? | x⁵ | x⁶ | 2x⁵
`],
  ["Shape, Space and Measurement", `
Angle Sums | In plane geometry a triangle's interior angles sum to 180°. | A triangle has angles of 45° and 65°. What's the third? | 70° | 80° | 110°
Pythagorean Theorem | In a right triangle, the square of the hypotenuse equals the sum of the squares of the other sides. | Legs of 6 and 8 give what hypotenuse? | 10 | 14 | 100
Similar Shapes | Similar shapes keep angles and have proportional side lengths. Area is multiplied by the square of the scale factor. | If lengths double, how does area change? | It quadruples | It doubles | It stays the same
Circumference | A circle's circumference equals π times its diameter, or 2π times its radius. | What is the circumference of a circle with radius 3 cm? | 6π cm | 3π cm | 9π cm
Area of a Triangle | A triangle takes half the area of a parallelogram with the same base and perpendicular height. | What's the area with base 8 and height 5? | 20 square units | 40 square units | 13 square units
Volume of Prisms | Multiply cross-sectional base area by the perpendicular height. | What's the volume when the base area is 9 cm² and the height is 4 cm? | 36 cm³ | 13 cm³ | 36 cm²
Unit Conversion | Square the conversion factor when converting area units. One metre is 100 centimetres, so 1 m² is 10,000 cm². | How many cm² is 2 m²? | 20,000 | 200 | 2,000
`],
  ["Data, Probability and Problem Solving", `
Mean and Median | The mean divides the sum by the number of values. The median is the middle of the sorted list, or the mean of the two middle values. | What's the median of 2, 4, and 30? | 4 | 12 | 30
Range and Spread | The range equals the largest value minus the smallest. It gives a simple measure of spread. | What is the range of 7, 9, 12, and 15? | 8 | 6 | 15
Read Bar Charts | Compare the bar lengths using the axis labels and scale. A cut-off axis can exaggerate differences. | What should you verify before comparing two bar charts? | That their scales and units match | That they use the same font | That the first bars are blue
Simple Probability | For equally likely outcomes, divide favorable outcomes by total possible outcomes. | What's the probability of a 6 on a fair six-sided die? | 1/6 | 1/5 | 1/2
Independent Events | When one event doesn't affect the other, multiply their probabilities to find the chance both occur. | What is the probability of two heads on two fair independent flips? | 1/4 | 1/2 | 2/3
Quadratic Factoring | To factor x² + bx + c, look for two numbers with sum b and product c. | Factor x² + 5x + 6. | (x + 2)(x + 3) | (x + 1)(x + 6) | (x − 2)(x − 3)
Project: Compare Two Plans | Convert prices to the same unit before comparing. Include any fixed charge when calculating total cost. | Plan A is 50 + 2 per item; plan B is 5 per item. Which is cheaper for 10 items? | Plan B, 50 versus 70 | Plan A, 52 versus 50 | Both cost 70
`]);

addModules("bio", "Biology Essentials",
  ["Cells and Transport", `
Cell Membranes | Cell membranes form a selective boundary. Some substances cross more readily than others. | Which structure controls what enters and leaves a cell? | Cell membrane | Ribosome | Nucleolus
Mitochondria and ATP | Mitochondria help many eukaryotic cells make ATP from energy in nutrients. ATP powers many cell processes. | What molecule provides readily usable energy for cell work? | ATP | Cellulose | Starch granules
Diffusion | Particles move randomly. Over time, there is a net movement from higher to lower concentration. | Why does a drop of food coloring spread in still water? | Diffusion | Gravity making it move equally in all directions | Photosynthesis
Osmosis | Osmosis is net water movement through a selectively permeable membrane, driven by a difference in water potential. | Which substance moves during osmosis? | Water | The membrane itself | Insoluble sand
Cell Division | Mitosis separates duplicated chromosomes into two daughter nuclei. It supports growth and tissue repair. | Which process helps replace ordinary skin cells? | Mitosis | Pollination | Digestion
`],
  ["Body Systems", `
Tissues and Organs | Similar cells form tissues. Multiple tissues work together in an organ. | Which is an organ? | Heart | A single muscle cell | The circulatory system
Gas Exchange | Oxygen crosses from air sacs in the lungs into nearby blood; carbon dioxide crosses in the other direction. | Which gas leaves the blood at the lung's air sacs? | Carbon dioxide | Oxygen | Nitrogen as the main waste gas
Circulation | The heart moves blood through lungs and body. Blood carries materials including oxygen, nutrients, and dissolved waste. | What carries oxygen from the lungs to much of the body? | Blood | Lymph alone | The digestive tract
Digestion and Absorption | Digestion breaks food into absorbable molecules. Much nutrient absorption happens through the wall of the small intestine. | Where are most digested nutrients absorbed? | Small intestine | Esophagus | Mouth
Nerve Signals | Neurons send signals that help coordinate senses, movement, and behavior. A reflex can occur before conscious awareness. | Which system coordinates a rapid withdrawal reflex? | Nervous system | Digestive system | Skeletal system alone
Homeostasis | Organisms regulate internal conditions within useful ranges. Sweating can cool the body when sweat evaporates. | Which response helps lower body temperature? | Evaporating sweat | Producing muscle heat by shivering | Wearing an extra layer
`],
  ["Plants and Ecosystems", `
Photosynthesis | Plants use light energy to make sugars from carbon dioxide and water, releasing oxygen. | Which is a raw material for photosynthesis? | Carbon dioxide | Soil minerals alone | Oxygen as the main carbon source
Plant Transport | Xylem carries water and minerals mostly from roots upward. Phloem moves sugars from sources to areas that use or store them. | Which tissue mainly carries water from roots? | Xylem | Phloem | Pollen
Pollination and Seeds | Pollination moves pollen to a receptive flower structure. If fertilization follows, seeds can develop. | What moves during pollination? | Pollen | The mature seed | The root
Food Webs | A food web connects multiple feeding relationships. A change in one population can affect several others. | Why does a food web have more links than one food chain? | Organisms can have several food sources | Each organism eats exactly one species | Only plants are included
Decomposers | Fungi and other decomposers help recycle matter from dead material or waste. | Which group returns nutrients from fallen leaves to the soil? | Decomposers | Top predators alone | Pollinators alone
`],
  ["Inheritance and Evidence", `
Genes and Alleles | A gene is a stretch of DNA with a biological function; alleles are versions of a gene. | What are different versions of the same gene called? | Alleles | Tissues | Organelles
Genotype and Phenotype | Genotype refers to genetic variants; phenotype is what can be observed or measured and may also reflect the environment. | Which is a phenotype? | A measured plant height | A written pair of alleles | The DNA sequence alone
Variation | Individuals differ because of inherited differences, environmental differences, or both. | Two similar plants grow differently in sun and shade. What contributed? | Environment | Different species necessarily | A change to the atomic number
Natural Selection | Heritable traits that improve success in an environment may become more common over generations. | When can selection change a population? | When trait differences affect reproduction and are inherited | Whenever an individual wants a trait | Only when all individuals are identical
Project: Observe Plant Growth | Compare similar seedlings at two light levels, with the same soil and water. Measure height at the same interval and record other visible changes. | What should you intentionally change? | Light exposure | Light, soil, and water together | The ruler used each day
`]);

addModules("english", "Language Essentials",
  ["Grammar in Context", `
Subject and Predicate | The subject names who or what a clause is about. The predicate tells what the subject does or is. | In “The small boat rocked,” what's the subject? | The small boat | Rocked | The small
Subject–Verb Agreement | A present-tense verb usually changes form for third-person singular. Match it to the subject, not a nearby word. | Choose the correct sentence. | The basket of apples is heavy. | The basket of apples are heavy. | The basket of apples be heavy.
Pronouns and Antecedents | A pronoun should make it clear which person or thing it refers to. Revising vague pronouns can prevent misunderstandings. | Which clarifies that Mina felt tired? | Mina told Sara, “I'm tired.” | Mina told Sara she was tired. | She told her she was tired.
Articles | Use “an” before a vowel sound, not necessarily before a vowel letter. Use “the” for a specific item the reader can identify. | Which choice is correct? | An hour | A hour | An university
Linking Clauses | A coordinating conjunction can connect independent clauses. A dependent clause such as “because it rained” cannot stand alone as a complete sentence. | Which is a complete sentence? | We waited because it rained. | Because it rained. | After the rain.
`],
  ["Read and Interpret", `
Main Idea | The main idea is what the text says about the topic, not just a label for the topic. | Which is a main idea rather than a topic? | Urban trees help cool streets | Trees | Streets
Supporting Details | A supporting detail explains or provides evidence for the main idea. | Which detail supports a claim that recycling rose? | The weight collected increased from 5 to 8 tons | The bins are green | The author likes music
Inference | An inference combines text clues with prior knowledge. It should go beyond the text without contradicting it. | Someone enters dripping with a closed umbrella. What can you reasonably infer? | It may have rained outside | It is definitely snowing | The umbrella belongs to the writer
Tone | Tone is the writer's attitude, indicated by word choices and phrasing. | What's the tone of “You really saved the day!” said sincerely? | Grateful | Indifferent | Disapproving
Context Clues | An unfamiliar word may be explained by a contrast, example, or definition nearby. | In “Unlike her timid brother, Lila was brazen,” what does “brazen” suggest? | Very bold | Very sleepy | Very young
`],
  ["Write Clearly", `
Topic Sentences | A topic sentence states the paragraph's main point. Other sentences should explain or support it. | Which best opens a paragraph about cycling benefits? | Cycling to school improves fitness and cuts traffic. | There are lots of things. | Yesterday was Tuesday.
Transitions | Choose transitions that reflect the relationship: “however” signals contrast; “therefore” signals a result. | Which transition shows contrast? | However | Therefore | For example
Active Voice | In active voice the subject performs the action. Use it when the actor matters and you know who it is. | Which sentence uses active voice? | The students planted the trees. | The trees were planted by the students. | The trees were being planted.
Parallel Lists | Use matching grammatical forms across list items so readers can follow the pattern. | Which list is parallel? | Reading, writing, and speaking | Reading, to write, and speech | Read, writing, and speaking
Revise for Precision | Replace vague phrases with specific details. Do not add words unless they make the meaning clearer. | Which sentence gives the reader the clearest instruction? | Submit the first draft by noon Friday. | Send it sometime. | Please proceed accordingly.
`],
  ["Edit and Apply", `
Apostrophes | Apostrophes mark contractions or possession, not ordinary plurals. | Which phrase means the bag belongs to one teacher? | The teacher's bag | The teachers bag | The teachers' bag
Comma Splices | Do not join two independent clauses with only a comma. Use a period, semicolon, or a comma plus a suitable conjunction. | Which fixes “I was late, the bus broke down”? | I was late because the bus broke down. | I was late, the bus broke down. | I was late, because the bus, broke down.
Summarize Without Copying | Keep the central idea and essential details in your own words. Leave out examples unless they are needed. | What belongs in a short summary? | The main point and key support | Every sentence word for word | Only your opinion
Project: A Persuasive Paragraph | State a claim, give one relevant reason and one piece of evidence, and revise for a skeptical reader. | What makes “Add a bike rack” more convincing? | Explain the need and cite a count of bikes already parked | Say the same claim three times | Use only exclamation marks
`]);
