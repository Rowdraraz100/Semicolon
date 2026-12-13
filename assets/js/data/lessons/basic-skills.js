// Lessons for the Basic Skills world. Format: see the top of technology.js.
(() => {
const T = (h, b, c) => ({ t: "teach", h, b, c }), Q = (q, o, e) => ({ t: "mc", q, o, a: 0, e }), O = (q, k, a, e) => ({ t: "ord", q, k, a, e });
const add = c => (window.LESSONS = window.LESSONS || []).push(c);

add({ key: "word", slug: "ms-word", world: "basic-skills", icon: "📝", name: "MS Word",
  blurb: "Write, format and polish documents like a pro.", L: [
  { i: "📄", n: "Your First Document", s: [
    T("A blank page", "Open Word, choose Blank document and start typing. Press Ctrl + S (Cmd + S on a Mac) often to save your work.", "Ctrl + S = Save\nCtrl + Z = Undo"),
    Q("Which shortcut saves your document?", ["Ctrl + S", "Ctrl + P", "Ctrl + Z"], "S for Save. Cmd + S on a Mac."),
    Q("Ctrl + Z does what?", ["Undoes the last action", "Zooms in", "Closes Word"], "Your time machine for mistakes.")] },
  { i: "🅱️", n: "Formatting Text", s: [
    T("Make words stand out", "Select text, then use Bold (Ctrl + B), Italic (Ctrl + I) or Underline (Ctrl + U). Change the font and size on the Home tab.", "Bold = Ctrl + B • Italic = Ctrl + I • Underline = Ctrl + U"),
    Q("Ctrl + B makes text…", ["Bold", "Blue", "Bigger"], "B for Bold."),
    O("Make some text italic", ["Select the text", "Press Ctrl + I", "Press Delete"], ["Select the text", "Press Ctrl + I"], "Select first, then format.")] },
  { i: "🏷️", n: "Headings", s: [
    T("Headings organise everything", "Use the Heading 1 and Heading 2 styles for titles. They make documents easy to scan and let Word build a table of contents for you.", "Heading 1: My Report\nHeading 2: Introduction"),
    Q("Why use heading styles?", ["They organise the document and build a table of contents", "They make the file smaller", "They print in color"], "Structure helps readers and Word."),
    Q("A document’s main title should use…", ["Heading 1", "Heading 3", "Normal text"], "Biggest title, biggest heading.")] },
  { i: "🖼️", n: "Pictures & Tables", s: [
    T("Add visuals", "Use the Insert tab to add pictures, tables and shapes. Tables are great for schedules and comparisons.", "Insert → Table → 3 × 4"),
    Q("Where do you add a picture or a table?", ["The Insert tab", "The File tab", "The recycle bin"], "Insert = add things."),
    Q("A table is best for…", ["A class timetable", "A long story", "A single word"], "Rows and columns keep things tidy.")] },
  { i: "🖨️", n: "Check & Share", s: [
    T("Polish before you share", "Run Spelling & Grammar (F7), read it once more, then save as PDF so it looks the same on every device.", "F7 = Spell check\nFile → Save As → PDF"),
    O("Finish your document", ["Spell check", "Read it again", "Save as PDF", "Delete it"], ["Spell check", "Read it again", "Save as PDF"], "Check, read, share."),
    Q("Why save as PDF?", ["It looks the same on every device", "It adds spelling mistakes", "It can’t be opened"], "PDFs keep your layout.")] }] });

add({ key: "canva", slug: "canva", world: "basic-skills", icon: "🎨", name: "Canva",
  blurb: "Design posters, slides and social posts in minutes.", L: [
  { i: "🎨", n: "Meet Canva", s: [
    T("Design without stress", "Canva is a free online design tool. Pick a template for a poster, slide or social post, then change it to make it yours.", "Search “birthday poster” → pick a template → edit"),
    Q("What’s the fastest way to start a design in Canva?", ["Pick a template", "Draw every pixel by hand", "Buy a printer"], "Templates give you a head start."),
    Q("Canva works…", ["In your web browser or app", "Only on paper", "Only on TVs"], "Design anywhere.")] },
  { i: "🔤", n: "Fonts & Text", s: [
    T("Two fonts are enough", "Use one bold font for headings and one simple font for body text. Too many fonts look messy.", "Heading: big & bold\nBody: small & simple"),
    Q("How many fonts should most designs use?", ["About two", "Ten", "Every font there is"], "Fewer fonts look more professional."),
    Q("Your headline should be…", ["Bigger and bolder than the body text", "Tiny", "Hidden"], "Make the important thing obvious.")] },
  { i: "🌈", n: "Colors", s: [
    T("Pick a palette", "Choose 2–3 main colors and use them everywhere. Make sure text stands out from its background so it’s easy to read.", "Dark text on a light background ✅\nYellow text on white ❌"),
    Q("Which is easiest to read?", ["Dark text on a light background", "Yellow text on white", "Light gray on white"], "Contrast is king."),
    Q("A good palette usually has…", ["2–3 main colors", "20 random colors", "No colors"], "Consistent colors look polished.")] },
  { i: "📐", n: "Layout & Space", s: [
    T("Give it room to breathe", "Line things up, leave empty space around elements and make the most important thing the biggest.", "Big title → image → small details"),
    Q("Empty space in a design…", ["Makes it cleaner and easier to read", "Is a mistake", "Must always be filled"], "Space is a design tool."),
    Q("The most important thing should be…", ["The biggest or boldest", "The smallest", "Hidden in a corner"], "Guide the eye.")] },
  { i: "📤", n: "Download & Share", s: [
    T("Share your work", "Click Share, then Download. Choose PNG for images, PDF for printing or MP4 for videos.", "PNG = image • PDF = print • MP4 = video"),
    Q("The best format to print a poster?", ["PDF", "MP3", "TXT"], "PDF keeps it sharp."),
    Q("An animated design should be downloaded as…", ["MP4", "PNG", "DOC"], "MP4 is a video file.")] }] });

add({ key: "excel", slug: "ms-excel", world: "basic-skills", icon: "📈", name: "MS Excel", code: true,
  blurb: "Tables, formulas and charts made friendly.", L: [
  { i: "🔲", n: "Cells & Grid", s: [
    T("Rows, columns, cells", "A spreadsheet is a grid. Columns have letters, rows have numbers. Each box is a cell with an address like B3.", "     A    B    C\n1   A1   B1   C1\n2   A2   B2   C2"),
    Q("The cell in column C, row 5 is called…", ["C5", "5C", "Row C"], "Letter first, then number."),
    Q("Columns are named with…", ["Letters", "Numbers", "Colors"], "Rows get numbers.")] },
  { i: "➕", n: "Simple Formulas", s: [
    T("Start with =", "Every formula starts with an equals sign. Then Excel does the maths for you, and updates it when the numbers change.", "=5+3\n=A1*2"),
    Q("Every formula starts with…", ["=", "+", "#"], "The = tells Excel to calculate."),
    O("Add the numbers in A1 and A2", ["=", "A1", "+", "A2", "-"], "=A1+A2", "Equals, cell, plus, cell.")] },
  { i: "∑", n: "SUM & AVERAGE", s: [
    T("Functions do the heavy lifting", "SUM adds up a range of cells. AVERAGE finds the mean. A range like A1:A5 means A1 to A5.", "=SUM(A1:A5)\n=AVERAGE(B2:B10)"),
    Q("=SUM(A1:A3) adds…", ["A1, A2 and A3", "Only A1 and A3", "Nothing"], "The colon means “through”."),
    O("Find the average of B1 to B4", ["=AVERAGE(", "B1", ":", "B4", ")", "SUM"], "=AVERAGE(B1:B4)", "Function, range, close the bracket.")] },
  { i: "🔃", n: "Sort & Filter", s: [
    T("Find things fast", "Sort puts data in order (A→Z, smallest→largest). Filter hides rows you don’t need, like showing only one class.", "Data → Sort A to Z\nData → Filter"),
    Q("To show only students from Class 5, use…", ["Filter", "Delete", "Bold"], "Filter hides, it doesn’t delete."),
    Q("Sorting scores from largest to smallest is…", ["Descending order", "Ascending order", "Random order"], "Descending = going down.")] },
  { i: "📊", n: "Charts", s: [
    T("Turn numbers into pictures", "Select your data, then Insert → Chart. Use a column chart to compare things and a line chart to show change over time.", "Insert → Recommended Charts"),
    Q("To show the temperature across a week, use…", ["A line chart", "A pie chart of names", "No chart"], "Lines show change over time."),
    Q("To compare the test scores of 4 friends, use…", ["A column chart", "A line of text", "A map"], "Columns make comparing easy.")] }] });

add({ key: "ppt", slug: "powerpoint", world: "basic-skills", icon: "📽️", name: "PowerPoint",
  blurb: "Build slides that tell a clear, beautiful story.", L: [
  { i: "📽️", n: "Slides 101", s: [
    T("One idea per slide", "A presentation is a set of slides. Keep each slide to one main idea so your audience can follow.", "Slide 1: Title • Slide 2: Problem • Slide 3: Idea"),
    Q("How many main ideas per slide?", ["One", "Seven", "As many as fit"], "One idea, one slide."),
    Q("How do you add a new slide?", ["Home → New Slide", "File → Exit", "Press Delete"], "New Slide is on the Home tab.")] },
  { i: "✍️", n: "Less Text", s: [
    T("Speak it, don’t read it", "Use short bullet points and big text. Slides support you; they aren’t a script. Try the 6×6 rule: at most 6 bullets of about 6 words.", "• Plants need sunlight\n• Roots drink water"),
    Q("Which slide is better?", ["3 short bullet points", "A full page of tiny text", "Text in 10 different fonts"], "Short and readable."),
    Q("The 6×6 rule means…", ["At most 6 bullets of about 6 words", "Only 6 slides", "Font size 6"], "Keep slides light.")] },
  { i: "🖼️", n: "Visuals", s: [
    T("A picture is worth 1,000 words", "Use clear images, icons and charts. Make them big and sharp, and only add pictures that help explain.", "Insert → Pictures / Icons / Chart"),
    Q("Which picture should you add?", ["One that helps explain the idea", "A blurry random meme", "As many as possible"], "Every picture needs a job."),
    Q("Where do you add icons?", ["The Insert tab", "The Review tab", "View → Zoom"], "Insert = add things.")] },
  { i: "✨", n: "Transitions", s: [
    T("Move, but gently", "Transitions play between slides; animations move things on a slide. Use simple ones like Fade. Too much spinning distracts.", "Transitions → Fade"),
    Q("Which transition is a safe choice?", ["Fade", "Spin and bounce on every slide", "Explosion"], "Simple is classy."),
    Q("Animations should…", ["Help, not distract", "Be on every word", "Be as wild as possible"], "Movement should have meaning.")] },
  { i: "🎤", n: "Present", s: [
    T("Showtime", "Press F5 to start from the beginning. Presenter View shows your notes to you while the audience sees only the slides.", "F5 = start the slideshow"),
    Q("Which key starts the slideshow?", ["F5", "F1", "Esc"], "Esc ends it."),
    Q("Presenter View lets you…", ["See your notes privately", "Delete slides", "Change the Wi-Fi"], "Your secret helper.")] }] });

add({ key: "typing", slug: "typing", world: "basic-skills", icon: "⌨️", name: "Typing",
  blurb: "Type faster and more accurately, without looking at the keys.", L: [
  { i: "🏠", n: "Home Row", s: [
    T("Fingers have a home", "Rest your left fingers on A S D F and your right fingers on J K L ;. Feel the little bumps on F and J? They help you find home without looking.", "A  S  D  F   —   J  K  L  ;"),
    Q("Which keys have little bumps?", ["F and J", "A and Z", "Q and P"], "Home base for your pointer fingers."),
    O("Left-hand home keys, left to right", ["A", "S", "D", "F", "G"], ["A", "S", "D", "F"], "G is a reach key.")] },
  { i: "🙌", n: "Posture", s: [
    T("Sit like a pro", "Sit up straight with your feet flat, wrists floating just above the keyboard and the screen at eye level. Take short breaks to stretch.", "Back straight • Feet flat • Wrists relaxed"),
    Q("Your wrists should…", ["Float lightly above the keys", "Rest bent on the desk edge", "Point up high"], "Relaxed wrists type longer."),
    Q("Why take short breaks?", ["To rest your hands and eyes", "To lose your place", "No reason"], "Stretch and come back fresh.")] },
  { i: "👀", n: "Eyes on the Screen", s: [
    T("Don’t peek!", "Touch typing means typing without looking at the keys. It feels slow at first, but soon you’ll be much faster.", "Look at the screen, not your fingers"),
    Q("Touch typing means…", ["Typing without looking at the keys", "Touching the screen", "Typing with one finger"], "Your fingers learn the way."),
    Q("At first, touch typing feels…", ["Slower, then gets faster", "Instantly perfect", "Impossible forever"], "Stick with it!")] },
  { i: "⌨️", n: "Reach Keys", s: [
    T("Reach and come home", "From the home row, fingers reach up and down to other keys, then return home. The thumbs press the space bar.", "F → R → F\nJ → U → J"),
    Q("Which finger presses the space bar?", ["A thumb", "A pinky", "A ring finger"], "Thumbs rest on the space bar."),
    Q("After reaching for a key, fingers…", ["Return to the home row", "Stay there", "Leave the keyboard"], "Always come home.")] },
  { i: "🏎️", n: "Speed & Accuracy", s: [
    T("Accuracy first, speed later", "Speed is measured in words per minute (WPM). Focus on fewer mistakes first; speed grows with daily practice.", "10 minutes a day → faster every week"),
    Q("WPM stands for…", ["Words per minute", "Wow, perfect mouse", "Write page more"], "How many words you type in a minute."),
    Q("What should you focus on first?", ["Accuracy", "Only speed", "Loud typing"], "Speed follows accuracy.")] }] });

add({ key: "email", slug: "email-internet", world: "basic-skills", icon: "📧", name: "Email & Internet",
  blurb: "Search smart, send great emails and stay safe online.", L: [
  { i: "🔎", n: "Smart Searching", s: [
    T("Search like a detective", "Use specific keywords. Put “quotes” around exact phrases. Add a minus sign before words you don’t want.", "\"solar system\" planets -movie"),
    Q("Quotes around words make a search…", ["Look for that exact phrase", "Ignore those words", "Go slower"], "Exact match!"),
    Q("Which search is the most specific?", ["volcano eruption facts for kids", "stuff", "things about the earth maybe"], "Specific words, better results.")] },
  { i: "✉️", n: "Writing Emails", s: [
    T("Clear subject, polite message", "Write a clear subject line, greet the person, keep it short and sign with your name.", "Subject: Question about Friday’s test\nHi Ms. Rahman,\nCould you tell me which chapters are included?\nThank you,\nAyan"),
    Q("Which is a good subject line?", ["Question about Friday’s science test", "hi", "URGENT!!!!!!"], "Say what it’s about."),
    O("Put the email in order", ["Subject", "Greeting", "Message", "Sign-off", "lol"], ["Subject", "Greeting", "Message", "Sign-off"], "Short, clear and polite.")] },
  { i: "🔐", n: "Strong Passwords", s: [
    T("Lock it tight", "Use long passwords (12+ characters) that mix words, numbers and symbols. Never reuse or share them, and turn on two-step verification.", "Weak: 123456\nStrong: Purple!Tiger7Jumps"),
    Q("Which password is strongest?", ["Purple!Tiger7Jumps", "123456", "password"], "Long and mixed."),
    Q("Who can you share your password with?", ["Nobody, except a parent if you’re young", "Your whole class", "Anyone who asks nicely"], "Passwords are private.")] },
  { i: "🎣", n: "Spot Scams", s: [
    T("Phishing is fishing for you", "Scam messages pretend to be real companies to steal passwords. Watch for scary warnings, prizes and strange links. When unsure, don’t click.", "“You WON a phone! Click here in 10 minutes!” 🚩"),
    Q("“Your account will be deleted! Click now!” is probably…", ["A scam", "A gift", "A friend"], "Rushing you is a red flag."),
    Q("If a link looks strange, you should…", ["Not click it", "Click it twice", "Send it to everyone"], "Ask a trusted adult instead.")] },
  { i: "🌐", n: "Be Kind Online", s: [
    T("Real people, real feelings", "Before you post, ask: is it true, kind and necessary? Posts can stay online for a long time. Report bullying to a trusted adult.", "THINK: True? Helpful? Inspiring? Necessary? Kind?"),
    Q("Before posting you should ask…", ["Is it true and kind?", "How many likes will it get?", "Can I post it faster?"], "THINK before you post."),
    Q("If someone bullies you online…", ["Tell a trusted adult and report it", "Bully them back", "Keep it a secret"], "You don’t have to handle it alone.")] }] });
})();
