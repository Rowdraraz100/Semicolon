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

addModules("comm", "Communication Essentials",
  ["Understand the Other Person", `
Paraphrasing | Put the speaker's idea in your own words and check you heard it correctly. | Which response checks your understanding? | So the deadline moved, right? | That's exactly what I was going to say | Anyway, here's my opinion
Reflecting Feelings | Name a feeling tentatively instead of assuming it. Let the speaker correct you. | Which response leaves room for correction? | It sounds like that was frustrating. Is that right? | You're obviously angry with me | Nobody should feel that way
Closed and Open Questions | A closed question confirms a detail; an open question invites explanation. | Which question invites an explanation? | What made the task difficult? | Did you finish? | Is Tuesday okay?
Listen Without Interrupting | Wait for the speaker to finish, then ask about the unclear part. A pause does not mean they are done. | What should you do when a speaker pauses mid-thought? | Give them a moment | Finish their sentence | Switch topics immediately
Clarify the Timeline | Replace words like “soon” with a date or time both people can confirm. | Which request avoids an ambiguous deadline? | Send it by 3 p.m. Thursday | Send it soon | Send it when you get time
`],
  ["Clear Messages and Feedback", `
Lead With the Point | Put your main request in the first sentence before supplying background. | What should start an email asking to reschedule? | Could we move our meeting to Tuesday? | Our team had a meeting last week | I have several unrelated updates
Specific Feedback | Describe an observable action and its effect. Avoid turning a mistake into a character judgment. | Which feedback is specific? | Two charts lack units, so readers can't compare them | You aren't detail-oriented | This isn't good
I-Statements | Describe what you noticed and how it affected you, then make a request. | Which statement is least accusatory? | I lost track when the plan changed. Could we write updates down? | You always ruin plans | Everyone knows you're careless
Choose the Channel | Use written messages for details people need to revisit and live conversation for sensitive or complex exchanges. | Where should you put final meeting decisions for later reference? | A written summary | Only a quick verbal aside | An unlabeled voice note
Tailor to the Audience | Explain unfamiliar terms and give only the context the reader needs. | What should you change when explaining a project to a new member? | Define acronyms the first time | Add more abbreviations | Assume they saw every prior message
`],
  ["Handle Real Conversations", `
Set a Boundary | State the limit plainly and offer an alternative only if you can actually deliver it. | Which reply sets a clear boundary? | I can't finish today; I can send it Friday | Maybe, probably | I'll do it tonight even though I can't
Repair a Misunderstanding | Summarize where the interpretations differed, then agree on a concrete next action. | How can you fix a mix-up about ownership? | Agree who does what and repeat it back | Argue over who started it | Let everyone assume again
Ask for Feedback | Request feedback on one decision so the other person knows what to evaluate. | Which question leads to more actionable feedback? | Is my opening clear about the problem? | Any thoughts on everything? | Is it good enough?
Make an Apology | Name what you did, acknowledge the impact, and explain what you'll do differently. | Which apology takes responsibility? | I missed the update and delayed you. I'll post it every Friday | Sorry you took it badly | Mistakes happen
Project: Resolve a Mix-Up | Two teammates heard different deadlines. Acknowledge both accounts, confirm the due date, and post a brief summary. | What's the best next move after agreeing on the date? | Send everyone the same written confirmation | Tell one person informally | Assume nobody will forget
`]);

addModules("lead", "Leadership Essentials",
  ["Plan and Delegate", `
Outcome vs Activity | Activities describe what you do; outcomes describe what changes. An event team may hold two meetings to reach a target of 30 sign-ups. | Which is a measurable outcome? | 30 confirmed sign-ups | Attend a planning call | Draft the agenda
Define Done | Agree on what a deliverable needs to contain before assigning it. | Which brief has a clearer definition of done? | A one-page flyer with the date, venue, and RSVP link | A nice flyer | Something about the event
Delegate With Authority | Give the owner enough permission and resources to do the work; agree on when to check in. | What does an event venue owner need? | Approval to contact venues and a budget limit | Permission to wait quietly | Someone to decide every email for them
Find Dependencies | A dependency means one task needs another finished first. Put these tasks in order before setting deadlines. | What comes before printing the flyers? | Approving the flyer design | Handing out the flyers | Collecting event feedback
Measure Progress | Track a few signals tied to your goal and check them at regular intervals. | Which metric helps a sign-up goal? | Confirmed registrations | Number of chat emojis | Number of open browser tabs
Risks and Backups | Identify what could prevent success and agree on a backup before it happens. | What's a sensible backup for an outdoor event? | Reserve an alternate indoor space | Hope that it doesn't rain | Wait for rain to start before thinking about it
`],
  ["Support the Team", `
Psychological Safety | Make it safe to point out mistakes by thanking the person who raises an issue instead of punishing them for speaking. | What response encourages future reports? | Thanks for flagging it; let's look at it together | Don't mention this again | Who can we blame?
Coach With Questions | Help someone solve a problem by asking what they've tried and where they got stuck. | Which question supports independent thinking? | What has worked so far? | Why can't you follow my instructions? | Can I just do it for you?
Set a Check-In | Use check-ins to remove obstacles rather than asking for minute-by-minute updates. | What is a useful check-in prompt? | What might prevent the next milestone? | Can you recount every minute? | Why can't progress be perfect?
Balance Workloads | Compare effort and capacity, not just the number of tasks. One large task may take longer than several small ones. | What should you check when someone has only one task? | The effort and deadline of that task | Whether they have fewer checkboxes | The order of their name in the list
Give Shared Credit | Describe who contributed and how. A leader can accept recognition without presenting team work as a solo accomplishment. | How should you present a finished group project? | Point out each person's contribution | Take the credit alone | Mention only the final presenter
Reflect on Mistakes | A retrospective asks what happened, what worked, and what to change next time. Focus on behaviors and processes rather than blame. | Which question fits a retrospective? | What can we change before the next event? | Who should feel worst? | Why discuss an event that's over?
`],
  ["Lead Through Decisions", `
Decision Criteria | Compare options using the same agreed standards, such as cost, accessibility, and availability. | How should a group compare three venues fairly? | Score them using the same criteria | Pick whoever answered first | Use a different rule for each
Reversible Choices | Try a low-cost experiment when a decision is easy to undo. Gather more evidence for choices with lasting consequences. | Which decision is easiest to test first? | Try a new meeting agenda for one week | Sign a long contract | Promise a budget you don't control
Inclusive Decisions | Ask quieter members for input and provide a written way to contribute if they prefer. | How do you hear from someone who rarely speaks in meetings? | Invite written feedback as an option | Assume silence is agreement | Speak for them
Communicate Changes | Tell the team what changed, why, and which actions or dates are affected. | What should you include in a reschedule announcement? | The new dates and what happens next | Only “plans changed” | A list of unrelated past dates
Project: Lead a Small Event | Define the outcome, split responsibilities, and identify one risk. End with a short retrospective and a specific process change. | A volunteer hasn't received an assignment. What helps most? | Agree on a clear task, owner, and deadline | Tell everyone to work harder | Wait until the event starts
`]);

addModules("speak", "Speaking Essentials",
  ["Shape Your Message", `
Audience Needs | Adjust examples and vocabulary to what the audience already understands and needs to do. | For a beginner audience, what should you add? | A familiar example for the key idea | More unexplained acronyms | A longer bibliography on each slide
One Main Point | Write the single sentence listeners should remember. Cut material that doesn't support it. | What helps you decide which facts to cut? | Your main takeaway | The length of each word | The age of each slide
Signposts | Signal transitions so listeners know how your points connect. | Which sentence is a spoken signpost? | Now that we know the problem, let's look at the solution | Uh, anyway | There is more text on the next slide
Use Examples | A specific example shows what an abstract idea looks like in practice. | Which makes “manage time” more concrete? | Block 20 minutes after lunch to review your notes | Be efficient | Work smarter
Strong Closings | Summarize your key idea, then give listeners one relevant next action. | Which ending makes the next step clear? | Try this checklist in your next team meeting | That's all, I guess | Here are four new topics
`],
  ["Deliver and Rehearse", `
Purposeful Pauses | A brief pause after an important point gives listeners time to process it and gives you time to breathe. | Where is a pause most useful? | After stating the key takeaway | In the middle of every word | Never
Eye Contact Options | Look around different areas of the room without staring at one person. In a video call, look near the camera for a key point. | How can you address more of the room? | Shift your gaze across a few sections | Stare only at the floor | Read every slide
Rehearse With a Timer | Practice aloud under the actual time limit. Cut low-value details if you keep running long. | Your five-minute talk consistently takes seven minutes. What should you do? | Trim a less important example | Speak twice as fast | Ignore the time limit
Use a Cue Card | Keep short prompts on a cue card rather than a full script. Look up after each glance. | What belongs on the cue card? | Short reminders for each main point | Every sentence in tiny text | Your entire slide deck
Answer Questions Fairly | Restate a question if needed. If you don't know the answer, acknowledge it and offer to check rather than guessing. | What's a good response to an unfamiliar statistic? | I don't have that figure; I'll check | Make up a likely number | Change the subject without answering
Project: A Two-Minute Talk | Prepare one clear point, an example, and a closing action. Record a rehearsal and listen for rushed or unclear sections. | What is most useful to review in the recording? | Whether the main message is easy to follow | Whether every pause is identical | Whether you used the most words
`]);

addModules("team", "Teamwork Essentials",
  ["Work in Sync", `
Shared Expectations | Agree on communication channels, response times, and deadlines before work begins. | What prevents missed updates? | A shared place to post them | Different private channels for everyone | Never writing anything down
Handoffs | Include the current state, next action, and location of required materials when handing a task over. | What should a handoff message contain? | The files and the next step | Only “done” | A new deadline without context
Status Updates | A short update can state what changed, what's next, and where help is needed. | Which update provides a clear blocker? | Draft done; waiting for venue approval before printing | Working on stuff | No updates, don't ask
Group Agreements | A shared agreement clarifies how to make decisions and how to handle missed commitments. | What belongs in a team agreement? | How to flag a missed deadline | Everyone's private passwords | Rules only one member can see
`],
  ["Improve Together", `
Coordinate Shared Files | Use one shared source for the latest document to avoid people editing different copies. | What reduces conflicting copies? | One shared link with agreed owners | Email a new copy for every comment | Name all files “final”
Disagree About Ideas | Compare suggestions against the shared goal instead of attacking the person who proposed them. | Which response keeps disagreement productive? | Which plan fits our budget better? | You never have good ideas | We should ignore anyone who disagrees
Ask Early for Help | Tell the team about a blocker when it appears, while there is still time to adapt the plan. | When should you report a missing file that blocks your work? | As soon as you know | After the deadline | Only if someone else notices
Team Check-Out | Before a meeting ends, confirm each action, who owns it, and when it is due. | What should a useful action item include? | A named owner and due date | Just a topic | Only a vote count
Project: Plan a Group Task | Split a poster project into content, design, and review. Agree on one place for files and a handoff time. | Which step must happen before final review? | Produce and share the draft | Mark the final result approved | Archive the project
`]);

addModules("time", "Planning Essentials",
  ["Protect Your Time", `
Time Blocking | Reserve a period on your calendar for a particular task instead of relying on a to-do list alone. | Which is a time block? | Read chapter 2 from 4 to 4:30 | Study sometime | Read more this month
Leave Buffers | Add spare time between activities so small delays don't derail the whole day. | What helps if a meeting could run late? | Leave a gap before the next task | Book both tasks for the same time | Ignore travel time
Batch Similar Tasks | Group small jobs that use the same tools or attention, such as replying to routine messages once in the afternoon. | Which group makes a sensible batch? | Reply to three routine emails together | Alternate every minute between writing and email | Open every notification immediately
`],
  ["Adapt the Plan", `
Break Work Into Actions | Convert vague jobs into small, visible next steps that are easy to begin. | What is a clear first step for “do report”? | Write three section headings | Finish all of it | Think about school
Estimate With History | Use how long comparable tasks took before setting this week's schedule. | Last summaries took 40 minutes. What is a realistic booking? | About 40 minutes plus a small buffer | Five minutes with no buffer | No time because the topic is familiar
Reschedule Deliberately | If something urgent interrupts, decide when unfinished work will move rather than leaving it in limbo. | What helps after you lose today's study block? | Reserve a replacement block now | Hope you remember later | Give up the plan for the whole week
Project: A Realistic Study Day | Pick three priorities, give each a time block, and add a buffer. Review what took longer at the end of the day. | What should you do if every block ran long? | Adjust future estimates using what happened | Plan even shorter blocks | Remove all breaks
`]);

addModules("think", "Thinking Essentials",
  ["Evaluate Evidence", `
Claim and Evidence | A claim is what someone wants you to believe; evidence is what they offer to justify it. | “The bus took 20 minutes in five recorded trips” is what for a timing claim? | Evidence | A definition | A request
Primary and Secondary Sources | A primary source supplies original records; a secondary source interprets them. Both can help answer different questions. | Which is a primary source for what a survey measured? | The original survey and results | A commentary summarizing the survey | A headline about the summary
Sample Size | Very small samples fluctuate easily. Ask how many observations were included and whether they represent the population. | Which sample is a weak basis for a whole-school claim? | Two pupils from one club | A random selection across grades | Well-covered records for the whole school
Correlation and Causation | Two quantities may move together because of another factor. An association alone doesn't show that one caused the other. | Ice cream sales and swimming both rise. What could explain both? | Hot weather | Ice cream necessarily causes swimming | Swimming always reduces demand
Look for Counterexamples | A single valid counterexample disproves a claim that says something is always true. | What challenges “all fruits contain seeds you can see”? | A fruit with no visible seeds | Another fruit with visible seeds | A description of a vegetable
`],
  ["Reason Under Uncertainty", `
Confirmation Bias | People tend to favor evidence that supports what they already believe. Deliberately look for evidence against your preferred idea. | What helps limit confirmation bias? | Ask what would prove your view wrong | Ignore conflicting results | Consult only friends who agree
Check Assumptions | An assumption is an unstated premise your conclusion depends on. Make it explicit so you can test it. | “We'll walk there in 10 minutes” assumes what? | The route is open and short enough | Nobody has a calendar | All journeys take 10 minutes
Compare Explanations | Generate a few possible causes and look for evidence that distinguishes them. | A plant wilted after a move. What should you check? | Light, watering, soil, and other changed conditions | Assume it must dislike the pot color | Stop exploring after the first guess
Absolute and Relative Change | A price rising from 10 to 12 increases by 2 units or 20% relative to the starting value. | From 50 to 60, what's the absolute change? | 10 units | 20 units | 60 units
Use Base Rates | A base rate describes how common an event is before you consider new evidence. A rare event needs stronger evidence than a common one. | Before believing that a rare event caused a routine delay, what should you ask? | How often does that event happen? | Is the event dramatic? | Can I make the headline shorter?
`],
  ["Make and Review Decisions", `
Set Decision Criteria | Decide what good looks like before comparing options, so you don't shift the rules to favor your first choice. | When should you agree on selection criteria? | Before choosing a winner | After picking your favorite | Only when a tie happens
Opportunity Cost | Time or money spent on one option can't be used for the next best alternative. | If you spend two hours gaming instead of studying, what is an opportunity cost? | The study time forgone | The total number of games | The game's title
Project: Audit a Headline | Pick a headline, state its main claim, find the underlying evidence, and identify one reason for uncertainty. | What makes your final judgment stronger? | Show how the evidence supports or limits the claim | Repeat the headline in bigger text | Count how often it was shared
`]);
