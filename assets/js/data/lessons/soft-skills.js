// Lessons for the Soft Skills world. Format: see the top of technology.js.
(() => {
const T = (h, b, c) => ({ t: "teach", h, b, c }), Q = (q, o, e) => ({ t: "mc", q, o, a: 0, e }), O = (q, k, a, e) => ({ t: "ord", q, k, a, e });
const add = c => (window.LESSONS = window.LESSONS || []).push(c);

add({ key: "comm", slug: "communication", world: "soft-skills", icon: "🗣️", name: "Communication",
  blurb: "Say what you mean clearly, listen well and connect with anyone.", L: [
  { i: "👂", n: "Listen First", s: [
    T("Great talkers are great listeners", "Active listening means looking at the speaker, not interrupting, and repeating back what you heard to show you understood.", "“So you mean the game starts at 5, right?”"),
    Q("Which is active listening?", ["Repeating back what you heard", "Checking your phone", "Interrupting with your own story"], "It shows you really understood."),
    O("Put active listening in order", ["Look at them", "Listen fully", "Repeat back", "Interrupt"], ["Look at them", "Listen fully", "Repeat back"], "Look, listen, repeat back.")] },
  { i: "🎯", n: "Say It Clearly", s: [
    T("Short and clear wins", "Say the main point first, use simple words and give one example. People remember short messages.", "“The meeting moved to 3 pm. Please bring your notes.”"),
    Q("Which message is clearest?", ["Practice is Friday at 4 pm in the gym.", "So, um, maybe sometime later this week…", "Stuff is happening."], "Who, what, when, where: done."),
    Q("Where should your main point go?", ["At the start", "Hidden at the end", "Nowhere"], "Lead with what matters most.")] },
  { i: "🙂", n: "Body Language", s: [
    T("Your body talks too", "Eye contact, a calm voice, a smile and an open posture show you are friendly and confident. Crossed arms can look closed off.", "Stand tall • Make eye contact • Smile"),
    Q("Which body language looks confident?", ["Standing tall with eye contact", "Staring at the floor", "Hiding behind your hands"], "Confidence shows before you speak."),
    Q("Crossed arms can make you look…", ["Closed off", "Super friendly", "Taller"], "Open arms feel more welcoming.")] },
  { i: "❓", n: "Ask Good Questions", s: [
    T("Open questions open doors", "Closed questions get a yes or no. Open questions start with what, how or why, and get people talking.", "Closed: “Did you like it?”\nOpen: “What did you like most?”"),
    Q("Which is an open question?", ["What was the best part of your trip?", "Was your trip good?", "Did you go?"], "It invites a real answer."),
    Q("Open questions often start with…", ["What, how or why", "Yes or no", "Never"], "They can’t be answered with one word.")] },
  { i: "💛", n: "Kind Disagreement", s: [
    T("Disagree without a fight", "Use “I” sentences to share feelings without blaming. Stay calm and focus on the problem, not the person.", "“I feel worried when the plan changes late. Can we decide earlier?”"),
    Q("Which is an “I” sentence?", ["I feel left out when I’m not invited.", "You always leave me out!", "Everyone hates me."], "It shares a feeling without blame."),
    Q("In a disagreement, focus on…", ["The problem", "The other person’s faults", "Winning at all costs"], "Solve it together.")] }] });

add({ key: "lead", slug: "leadership", world: "soft-skills", icon: "🦁", name: "Leadership",
  blurb: "Guide a team, make decisions and inspire people around you.", L: [
  { i: "🧭", n: "What Leaders Do", s: [
    T("Leading is helping others win", "A leader sets a clear goal, helps the team and takes responsibility. You don’t need a title to lead!", "“Let’s finish the poster by Friday. I’ll bring the supplies.”"),
    Q("Do you need a special title to be a leader?", ["No, anyone can lead", "Yes, only bosses", "Only adults can"], "Leading is about actions."),
    Q("A good leader…", ["Helps the team reach a goal", "Gives orders and does nothing", "Takes all the credit"], "Leaders serve the team.")] },
  { i: "🎯", n: "Clear Goals", s: [
    T("SMART goals", "Good goals are Specific, Measurable, Achievable, Relevant and Time-bound. “Read 3 books by June” beats “read more”.", "“Run 2 km without stopping by the end of the month.”"),
    Q("Which goal is SMART?", ["Save enough for a gift by December", "Be richer", "Do better stuff"], "It’s specific and has a deadline."),
    O("Spell out SMART", ["Specific", "Measurable", "Achievable", "Relevant", "Time-bound", "Random"], ["Specific", "Measurable", "Achievable", "Relevant", "Time-bound"], "S-M-A-R-T!")] },
  { i: "🤝", n: "Share the Work", s: [
    T("Delegate to strengths", "Delegating means giving tasks to the right people based on what they’re good at. Trust them and check in. Don’t do everything alone.", "Sara draws • Leo writes • Ami presents"),
    Q("Delegating means…", ["Giving tasks to the right people", "Doing everything yourself", "Ignoring the work"], "Everyone plays to their strengths."),
    Q("Who should design the team poster?", ["The teammate who loves drawing", "Whoever is absent", "Nobody"], "Match the task to the talent.")] },
  { i: "🗳️", n: "Make Decisions", s: [
    T("Decide with a plan", "List the options, think about pros and cons, ask the team, then decide and explain why.", "Park or museum?\nPros and cons → team vote → decide"),
    O("Order the decision steps", ["List options", "Weigh pros and cons", "Decide", "Explain why", "Panic"], ["List options", "Weigh pros and cons", "Decide", "Explain why"], "Calm, clear and fair."),
    Q("After deciding, a good leader…", ["Explains the reason to the team", "Keeps it secret", "Blames others"], "People follow what they understand.")] },
  { i: "🌟", n: "Lead by Example", s: [
    T("Show, don’t just tell", "People copy what leaders do. Be on time, keep promises, admit mistakes and say thank you.", "“I made a mistake on the schedule. Here’s how I’ll fix it.”"),
    Q("When a leader makes a mistake, they should…", ["Admit it and fix it", "Hide it", "Blame the team"], "Owning it builds trust."),
    Q("Leading by example means…", ["Doing what you ask others to do", "Only giving orders", "Being the loudest"], "Actions speak loudest.")] }] });

add({ key: "speak", slug: "public-speaking", world: "soft-skills", icon: "🎤", name: "Public Speaking",
  blurb: "Beat stage fright and give talks people remember.", L: [
  { i: "😰", n: "Beat the Nerves", s: [
    T("Butterflies are normal", "Almost everyone feels nervous. Breathe slowly, practise a lot and remember: the audience wants you to do well.", "Breathe in 4 • Hold 4 • Out 4"),
    Q("Feeling nervous before speaking is…", ["Normal", "A sign you’ll fail", "Very rare"], "Even famous speakers feel it."),
    Q("A quick way to calm down is…", ["Slow, deep breathing", "Drinking five sodas", "Running away"], "Breathing slows your heartbeat.")] },
  { i: "🧱", n: "Build Your Talk", s: [
    T("Open, middle, close", "Start with a hook, share 2–3 main points, then end with a strong closing line. Like a sandwich!", "Hook → Point 1 → Point 2 → Point 3 → Closing"),
    O("Build the talk", ["Hook", "Main points", "Strong closing", "Random jokes"], ["Hook", "Main points", "Strong closing"], "Top bread, filling, bottom bread."),
    Q("A hook is…", ["An interesting start that grabs attention", "The last slide", "Only a fishing tool"], "Hook them in the first seconds.")] },
  { i: "🎣", n: "Great Openings", s: [
    T("Grab them fast", "Open with a question, a surprising fact or a short story. Skip “Um, so, today I will talk about…”.", "“Did you know your heart beats about 100,000 times a day?”"),
    Q("Which is the strongest opening?", ["A surprising question or fact", "“Um, so, I guess I’ll start”", "Reading the title slowly"], "Surprise makes people listen."),
    Q("A short story at the start helps because…", ["People love and remember stories", "It wastes time", "It confuses everyone"], "Stories stick.")] },
  { i: "🎵", n: "Voice & Pace", s: [
    T("Use your voice like music", "Speak a little slower than normal, change your volume and pause after big points. Pauses make you sound confident.", "“This changed everything. (pause) Here’s why.”"),
    Q("Pausing after a big point makes you sound…", ["Confident", "Lost", "Bored"], "Silence gives words weight."),
    Q("When nervous, people often speak…", ["Too fast", "Too slowly", "In song"], "Slow down on purpose.")] },
  { i: "🔁", n: "Practise Smart", s: [
    T("Rehearse out loud", "Practise out loud, time yourself, record a video and try it in front of a friend. Practice makes speakers look natural.", "Practise 3× out loud → record → get feedback"),
    Q("The best way to practise a talk?", ["Out loud, timed, with feedback", "Read it silently once", "Don’t practise"], "Your mouth needs practice too."),
    O("Order your practice", ["Write notes", "Practise out loud", "Get feedback", "Skip it"], ["Write notes", "Practise out loud", "Get feedback"], "Then practise again!")] }] });

add({ key: "team", slug: "teamwork", world: "soft-skills", icon: "🤝", name: "Teamwork",
  blurb: "Collaborate, share ideas and solve problems together.", L: [
  { i: "🧩", n: "Why Teams Win", s: [
    T("Together is stronger", "Every person brings different skills. A team that shares ideas and helps each other can do more than anyone alone.", "Ideas + skills + help = team win"),
    Q("Why do teams often do better?", ["They combine different skills", "They have more snacks", "One person does all the work"], "Different strengths fit together."),
    Q("A good teammate…", ["Shares ideas and helps others", "Hides information", "Only cares about credit"], "Help flows both ways.")] },
  { i: "🎭", n: "Clear Roles", s: [
    T("Everyone has a job", "Clear roles stop confusion. Decide who leads, who takes notes, who keeps time and who checks the work.", "Leader • Note-taker • Timekeeper • Checker"),
    Q("Why give everyone a role?", ["So nobody is confused about their job", "To make it boring", "So one person does everything"], "Clear jobs, smooth teamwork."),
    Q("The timekeeper…", ["Keeps the team on schedule", "Draws the pictures", "Brings the snacks"], "Tick, tock, on time!")] },
  { i: "💡", n: "Share Ideas", s: [
    T("Brainstorm without judging", "In a brainstorm, every idea is welcome first. Write them all down, then pick the best ones together.", "Rule: no “that’s silly!” while brainstorming"),
    O("Order a brainstorm", ["Share all ideas", "Write them down", "Pick the best", "Laugh at ideas"], ["Share all ideas", "Write them down", "Pick the best"], "Quantity first, then quality."),
    Q("During a brainstorm you should…", ["Welcome every idea first", "Shoot ideas down fast", "Stay silent"], "Wild ideas can lead to great ones.")] },
  { i: "⚖️", n: "Handle Conflict", s: [
    T("Disagreements are normal", "Teams disagree. Listen to each side, find what you agree on and choose the idea that best fits the goal.", "“We both want a great project. Let’s combine your idea and mine.”"),
    Q("When teammates disagree, first…", ["Listen to both sides", "Pick the loudest", "Quit the team"], "Understanding comes first."),
    Q("A win-win solution…", ["Combines ideas so both sides are happy", "Makes one person lose", "Ignores the problem"], "Everyone wins together.")] },
  { i: "🙌", n: "Give Credit", s: [
    T("Celebrate together", "Say thank you, give credit to teammates and celebrate wins. Give feedback kindly: something good, then something to improve.", "“Great slides, Ana! Maybe bigger text next time?”"),
    Q("Kind feedback includes…", ["Something good and something to improve", "Only complaints", "Nothing at all"], "Kind and useful."),
    Q("When the team wins, you should…", ["Share the credit", "Say it was all you", "Stay grumpy"], "Wins belong to everyone.")] }] });

add({ key: "time", slug: "time-management", world: "soft-skills", icon: "⏰", name: "Time Management",
  blurb: "Plan your day, beat procrastination and get more done.", L: [
  { i: "📋", n: "To-Do Lists", s: [
    T("Get it out of your head", "Writing tasks down frees your brain. Break big tasks into small steps you can tick off.", "☐ Read chapter 3\n☐ Do 5 maths problems\n☐ Pack school bag"),
    Q("Why write a to-do list?", ["So you don’t forget and can track progress", "To waste paper", "Because losing it is fun"], "Ticking things off feels great too."),
    Q("“Do science project” is better broken into…", ["Small steps like “pick a topic” and “make the poster”", "Nothing", "One giant step"], "Small steps are easier to start.")] },
  { i: "🔢", n: "Priorities", s: [
    T("Important first", "Not every task is equal. Do urgent and important things first. Fun things that aren’t important can wait.", "1. Homework due tomorrow\n2. Study for next week’s test\n3. Watch videos"),
    Q("Which should you do first?", ["Homework due tomorrow", "A video game", "Sorting your pencils"], "Urgent and important wins."),
    O("Order by priority", ["Due tomorrow", "Due next week", "Just for fun"], ["Due tomorrow", "Due next week", "Just for fun"], "Closest deadline first.")] },
  { i: "🍅", n: "Focus Sprints", s: [
    T("The Pomodoro trick", "Work for 25 minutes with no distractions, then take a 5-minute break. Repeat. Short sprints keep your brain fresh.", "25 min focus → 5 min break → repeat"),
    Q("A Pomodoro sprint is usually…", ["25 minutes of focus", "3 hours non-stop", "5 seconds"], "Then a short break."),
    Q("During a focus sprint, your phone should be…", ["Away or silent", "In your hand", "Playing videos"], "Out of sight, out of mind.")] },
  { i: "🐌", n: "Beat Procrastination", s: [
    T("Just start for 2 minutes", "Putting things off is called procrastination. Trick: promise yourself to work for just 2 minutes. Starting is the hardest part!", "“I’ll just open the book and read one page.”"),
    Q("Procrastination means…", ["Putting things off", "Working early", "Sleeping well"], "We all do it sometimes."),
    Q("The 2-minute trick works because…", ["Starting is the hardest part", "2 minutes finishes everything", "It’s magic"], "Once you start, you keep going.")] },
  { i: "🗓️", n: "Plan Your Week", s: [
    T("A plan for the week", "Use a calendar. Add fixed things first (school, practice), then plan study time, breaks and fun. Check it every morning.", "Mon: Maths 30 min • Tue: Science 30 min • Sat: Fun day"),
    Q("What goes into your calendar first?", ["Fixed things like school and practice", "Only fun things", "Nothing"], "Build around what can’t move."),
    Q("When should you check your plan?", ["Every morning", "Once a year", "Never"], "A quick look keeps you on track.")] }] });

add({ key: "think", slug: "critical-thinking", world: "soft-skills", icon: "🧩", name: "Critical Thinking",
  blurb: "Ask better questions, check what you read and make smarter decisions.", L: [
  { i: "🤔", n: "Ask Why", s: [
    T("Don’t just accept, ask", "Critical thinkers ask questions: Who says so? How do they know? Is there proof?", "“A website says chocolate cures colds.” → Who wrote it? Any proof?"),
    Q("A critical thinker hears a surprising claim and…", ["Asks for proof", "Believes it instantly", "Shares it right away"], "Proof first, then belief."),
    Q("Which question checks a claim?", ["How do they know that?", "What’s for lunch?", "Is it Tuesday?"], "Ask where the information came from.")] },
  { i: "🔍", n: "Facts vs Opinions", s: [
    T("Can it be proven?", "A fact can be checked and proven true. An opinion is what someone feels or believes.", "Fact: “Water boils at 100 °C at sea level.”\nOpinion: “Summer is the best season.”"),
    Q("Which is a fact?", ["The Earth goes around the Sun.", "Pizza is the best food.", "Blue is the nicest color."], "It can be checked and proven."),
    Q("“Cats are better than dogs” is…", ["An opinion", "A fact", "A law"], "It’s a feeling, not proof.")] },
  { i: "📰", n: "Check Your Sources", s: [
    T("Not all sources are equal", "Trust sources that are expert, up to date and show evidence. Be careful with anonymous posts and clickbait headlines.", "✅ A science museum website\n⚠️ “You won’t BELIEVE this!!!”"),
    Q("Which source is most trustworthy for health facts?", ["A doctor’s or hospital website", "An anonymous meme", "A random comment"], "Experts with evidence."),
    Q("Headlines like “You won’t BELIEVE…” are often…", ["Clickbait", "Always true", "Science papers"], "They want clicks, not truth.")] },
  { i: "🧠", n: "Thinking Traps", s: [
    T("Watch for traps", "Some arguments are traps. “Everyone does it” doesn’t make it right. One example doesn’t prove a rule.", "“My uncle never wore a seatbelt and was fine, so seatbelts don’t matter.” ❌ one example"),
    Q("“Everyone is buying it, so it must be good” is…", ["A thinking trap", "Solid proof", "A fact"], "Popular isn’t the same as true."),
    Q("One example can’t…", ["Prove a rule for everyone", "Be interesting", "Exist"], "You need lots of evidence.")] },
  { i: "🛠️", n: "Solve Problems", s: [
    T("A step-by-step fix", "Define the problem, think of several solutions, pick the best one, try it and check if it worked.", "Always late? → earlier alarm, pack bag at night → try → check"),
    O("Order problem solving", ["Define the problem", "List solutions", "Pick and try one", "Check the result", "Give up"], ["Define the problem", "List solutions", "Pick and try one", "Check the result"], "If it didn’t work, try the next idea."),
    Q("Why think of several solutions?", ["The first idea isn’t always the best", "To waste time", "So you can’t decide"], "More options, better choice.")] }] });
})();
