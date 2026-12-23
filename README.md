<div align="center">

<img src="assets/images/readme/banner.svg" alt="Semicolon: Learn anything, one fun step at a time" width="100%">

<br>

**A playful learning platform where you can learn anything: coding and AI, communication and leadership, everyday tools like Word and Canva, and school subjects like Physics and Math. Everything comes in bite-sized, game-style lessons.**

<br>

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![No build step](https://img.shields.io/badge/Build-none-f9a912?style=for-the-badge)
![Dark mode](https://img.shields.io/badge/Dark%20mode-ready-23232b?style=for-the-badge)
![Version](https://img.shields.io/badge/Version-v1.0.0-f9a912?style=for-the-badge)

[**✨ Features**](#-features) · [**🗺️ Programs**](#️-learning-programs) · [**🐍 Lessons**](#-how-a-lesson-works) · [**🚀 Run it**](#-getting-started) · [**📁 Structure**](#-project-structure)

</div>

---

## Release v1.0.0 — Adventure Update

The first numbered release of Semicolon adds an interactive Adventure Hub with eight arcade games, seven virtual labs, learning worlds, private multiplayer quizzes, Bit customization, daily quests, adaptive AI practice, voice learning and a replayable introduction. The content builder now supports interactive game activities in lessons. The shared navbar presents the same page links on desktop and mobile, with smoother transitions and a navigation progress bar.

Online multiplayer, account rewards and adaptive practice require the updated Firebase Functions and Realtime Database rules. Voice recognition and playback depend on the browser and supported device languages.

For future releases, bump the displayed version in `assets/js/core/footer.js` and this README (badge and release section), and update the service worker cache identifier when site assets change.

---

## 🎯 The idea

> **Learning should be fun, not a chore.**
> Grab a coffee. Learn something new. Have fun. That's **Semicolon**, where learning never stops.

Each day comes down to four simple steps:

```mermaid
flowchart LR
    A["📖 <b>Learn</b><br/>bite-sized lessons"] --> B["⌨️ <b>Practice</b><br/>puzzles & tasks"]
    B --> C["🎮 <b>Play</b><br/>quizzes & games"]
    C --> D["🚀 <b>Create</b><br/>real projects"]
    D -. next day .-> A

    style A fill:#f9a912,stroke:#23232b,stroke-width:2px,color:#23232b
    style B fill:#ff9bb3,stroke:#23232b,stroke-width:2px,color:#23232b
    style C fill:#b9a3ff,stroke:#23232b,stroke-width:2px,color:#23232b
    style D fill:#7fe3dc,stroke:#23232b,stroke-width:2px,color:#23232b
```

---

## ✨ Features

<table>
<tr>
<td align="center" width="25%"><h1>🍬</h1><b>Bite-sized lessons</b><br><sub>3–10 minutes, one idea at a time</sub></td>
<td align="center" width="25%"><h1>💻</h1><b>Hands-on practice</b><br><sub>Code, write, design and solve in the browser</sub></td>
<td align="center" width="25%"><h1>🤖</h1><b>AI personal tutor</b><br><sub>Hints and nudges, not just answers</sub></td>
<td align="center" width="25%"><h1>🕹️</h1><b>Learning games</b><br><sub>Quizzes and challenges that feel like play</sub></td>
</tr>
<tr>
<td align="center"><h1>🔥</h1><b>Daily streaks</b><br><sub>Small habits that add up fast</sub></td>
<td align="center"><h1>🏅</h1><b>Achievement badges</b><br><sub>Celebrate every milestone</sub></td>
<td align="center"><h1>🗺️</h1><b>Organized roadmaps</b><br><sub>Always know what comes next</sub></td>
<td align="center"><h1>🛠️</h1><b>Real-world projects</b><br><sub>Finish with things to show off</sub></td>
</tr>
</table>

---

## 🗺️ Learning programs

Every program sits in one of **four worlds**: **24 programs**, with **103 modules** and **543 lessons** in all.

<div align="center">
<img src="assets/images/readme/worlds.svg" alt="Four worlds: Technology & Software, Soft Skills, Basic Skills, Science & Subjects" width="100%">
</div>

<br>

```mermaid
pie showData title Lessons per world
    "💻 Technology & Software" : 208
    "📚 Science & Subjects" : 148
    "💬 Soft Skills" : 102
    "🧰 Basic Skills" : 85
```

<details open>
<summary><b>💻 Technology & Software</b>: code, build and understand the tech that shapes the world</summary>
<br>

| | Program | What you'll learn | Level | Lessons | Status |
|:-:|---|---|---|:-:|:-:|
| 🐍 | **Python Beginner** | Learn Python from absolute zero | Beginner | 24 | 🟢 **Live** |
| ⚙️ | **Python Advanced** | Functions, OOP, libraries, real-world Python | Intermediate | 32 | 🟢 **Live** |
| 🌐 | Web Development | Build beautiful websites and web apps | Beginner | 30 | 🟢 Live |
| 🤖 | AI Explorer | Discover how artificial intelligence works | Beginner | 18 | 🟢 Live |
| 📊 | Machine Learning | Teach computers to learn from data | Beginner → Advanced | 40 | 🟢 Live |
| 🧠 | Deep Learning | Neural networks and deep learning | Advanced | 36 | 🟢 Live |
| ✨ | Generative AI | LLMs, AI tools and intelligent apps | Intermediate | 28 | 🟢 Live |

</details>

<details>
<summary><b>💬 Soft Skills</b>: speak up, work together and lead with confidence</summary>
<br>

| | Program | What you'll learn | Level | Lessons |
|:-:|---|---|---|:-:|
| 🗣️ | Communication | Say what you mean, listen well, connect with anyone | Beginner | 20 |
| 🦁 | Leadership | Guide a team and inspire people around you | Intermediate | 22 |
| 🎤 | Public Speaking | Beat stage fright, give memorable talks | Beginner | 16 |
| 🤝 | Teamwork | Collaborate and solve problems together | Beginner | 14 |
| ⏰ | Time Management | Plan your day, beat procrastination | Beginner | 12 |
| 🧩 | Critical Thinking | Ask better questions, make smarter decisions | Intermediate | 18 |

</details>

<details>
<summary><b>🧰 Basic Skills</b>: everyday digital tools for school, work and creative projects</summary>
<br>

| | Program | What you'll learn | Level | Lessons |
|:-:|---|---|---|:-:|
| 📝 | MS Word | Write, format and polish documents | Beginner | 15 |
| 🎨 | Canva | Posters, slides and social posts in minutes | Beginner | 14 |
| 📈 | MS Excel | Tables, formulas and charts made friendly | Beginner → Intermediate | 24 |
| 📽️ | PowerPoint | Slides that tell a clear story | Beginner | 12 |
| ⌨️ | Typing | Type faster with fun drills | Beginner | 10 |
| 📧 | Email & Internet | Search smart, email well, stay safe online | Beginner | 10 |

</details>

<details>
<summary><b>📚 Science & Subjects</b>: explained with games, visuals and bite-sized practice</summary>
<br>

| | Program | What you'll learn | Level | Lessons |
|:-:|---|---|---|:-:|
| ⚛️ | Physics | Motion, forces, energy and light | Beginner | 30 |
| 🧪 | Chemistry | Atoms, reactions and everyday science | Beginner | 28 |
| ➗ | Math | Numbers to algebra and geometry | Beginner → Advanced | 40 |
| 🧬 | Biology | Cells, the human body, living things | Beginner | 26 |
| 📖 | English | Grammar, vocabulary and writing | Beginner | 24 |

</details>

---

## 🐍 How a lesson works

The two Python courses on [`learn.html`](learn.html) work today. Each one is a game-style path guided by **Bit**, the yellow robot 🤖.

<table>
<tr>
<th>🐍 Python Beginner</th>
<th>⚙️ Python Advanced</th>
</tr>
<tr>
<td>

1. 👋 Say Hello
2. 📦 Magic Boxes *(variables)*
3. 🔤 Words & Numbers
4. 🚦 Decisions *(if)*
5. 🔁 Repeat Robot *(loops)*

</td>
<td>

1. ⚙️ Function Machines
2. 📚 Super Lists *(comprehensions, dicts)*
3. 🏗️ Robot Blueprints *(classes)*
4. 🧰 Toolboxes *(import)*
5. 🛟 Oops Catcher *(try / except)*

</td>
</tr>
</table>

```mermaid
flowchart TD
    S(["🗺️ Pick a stop on the path"]) --> T["🤖 Bit teaches the idea<br/>+ a code example"]
    T --> Q{"❓ Question"}
    Q -->|multiple choice| A["Pick an answer"]
    Q -->|build the code| B["Tap pieces in order"]
    A --> C{"Correct?"}
    B --> C
    C -->|"✅ Yes"| N["🎉 Nice! Continue"]
    C -->|"❌ No"| H["💔 Lose a heart"]
    H -->|hearts left| N
    H -->|"0 hearts"| M(["↩️ Back to map"])
    N -->|more questions| Q
    N -->|done| W(["🏆 Lesson complete<br/>+20 XP · next stop unlocks"])

    style S fill:#fff4e2,stroke:#23232b,color:#23232b
    style W fill:#f9a912,stroke:#23232b,stroke-width:2px,color:#23232b
    style M fill:#ff9bb3,stroke:#23232b,color:#23232b
    style H fill:#ffd6df,stroke:#ec2a5c,color:#23232b
    style N fill:#d7fbf7,stroke:#19d3e6,color:#23232b
```

| | Rule |
|:-:|---|
| ❤️❤️❤️ | You start every lesson with **3 hearts** |
| ⭐ | **+20 XP** the first time you finish a lesson, **+5 XP** when you replay it |
| 🔒 → ✓ | Finishing a stop unlocks the next one on the path |
| 🔥 | Your streak and XP show in the top bar |
| 🎓 | Finish all modules in a course for **+100 bonus XP** and a dated certificate with a direct A4 landscape PDF download |
| ☁️ | Anyone can browse programs and preview course modules. Sign in to enroll and practise. Progress is saved to your account (Firebase Realtime Database) and follows you to any device |
| 👤 | Your **profile** shows your level, streaks, course progress, 10 badges and a 20-week activity heatmap |

Completed content-builder projects and their skills can be selected into the learner's shareable Study Centre portfolio alongside verified certificates. Content progress started before sign-in merges into the learner account and syncs across devices when online.

Lessons and their static assets use a service-worker cache after they have been opened; learning progress is saved locally while offline and retried with account sync when the connection returns. Ask Bit keeps its hint-first flow, now offers hint difficulty and post-answer explanations; the Adventure Hub also supports topic/difficulty-based AI practice. A learner-controlled reduced-motion toggle supplements the system preference. Cloud Functions now save a daily compressed Realtime Database backup to private Storage with 30-day retention and check backup freshness hourly; Admin health reports the latest backup and monitor status. Admins can call the authenticated `getProductionHealth` function for Firebase connectivity and AI-secret presence; it does not prove that external providers, multiplayer, rewards, or the deployed site are currently healthy. Deploy updated Hosting, Functions and database rules separately, then verify production configuration and logs.

**Privacy & account data** is available from a signed-in learner profile. Learners can export their cloud account record and device-local progress as JSON, opt in/out of the weekly leaderboard, control public portfolio visibility, and choose peer-review sharing per completed project. Data-copy and deletion requests appear in the Admin users panel for review; a deletion request does not delete an account automatically, and the existing admin removal flow blocks Semicolon access but does not delete the Firebase Authentication identity.

Every Firebase deploy now runs the release preflight: it checks Hosting routes/assets, Firebase project and rules-file mappings, Storage protections, and frontend callable names against Functions exports, then writes a release fingerprint. Admin → Learning analytics shows the deployed Hosting stamp and can smoke-check key learner routes/assets plus Functions/database health and Hosting/Functions fingerprint parity. Firebase does not expose a trustworthy live Realtime Database rules fingerprint to this browser check, so the script validates the local rules artifact and deploy configuration before publishing rather than claiming a remote rules hash.

The Study Centre also includes private mentor-led cohorts with weekly goals, a group challenge and feedback; a synced career-prep checklist with Git/GitHub and CV guidance plus Bit interview practice; and learner focus areas from spaced-review questions. Admin analytics show course completion and drop-off rates.

Adaptive topic challenges now expose a mastery roadmap: a topic is marked mastered after two consecutive server-graded scores of at least 85%, and weaker topics are surfaced first. Instructors can create private classrooms with due-dated assignments and review submitted learner projects using a four-part rubric; learners can separately opt in to peer review, and choose to show review status on a published project portfolio. Content Builder keeps five saved revisions, supports restore and preview, checks lesson/quiz answers before submission, and tracks Bangla review. New and edited learning content is stored privately as a draft; a different instructor/admin must approve a submitted revision before it replaces the learner-facing published copy.

The new placement check offers 12 Python questions and a suggested starting level. Its result is a self-check saved only in the current browser, not a formal assessment, XP award or certificate requirement.

---

## 🧪 The Lab

[`lab.html`](lab.html) is where learners **break code, debug it and understand why it works**. Guests can play five beginner quizzes on the homepage or in the Lab demo without an account. Demo hearts and quiz progress stay on the device; sign in to open the full Lab and earn account XP.

| | Mode | What happens |
|:-:|---|---|
| 🐞 | **Bug Hunter** | Start by editing one line and checking the fix. More cases cover syntax, runtime, logic, and performance and include a bug report and line diagnosis |
| 🔁 | **Reverse Learning** | Start with one-line Python and JavaScript exercises. Write code to match the output; checks also use other inputs |
| 🕵️ | **Daily Mystery** | One short multiple-choice code, maths, or logic question a day, with 3 tries and a streak |
| ⚡ | **Bug Sprint** | Read a short goal and tap the line to fix. Score as many as you can in 90 seconds |

**Code really runs, safely, in the learner's browser.** Python runs on [Pyodide](https://pyodide.org) (loaded from jsDelivr on first use); JavaScript on the browser's own engine. Both run in a Web Worker inside a sandboxed `<iframe>` with an opaque origin ([`assets/sandbox/`](assets/sandbox/)), so learner code can't touch the page, storage or sign-in tokens, and endless loops are stopped by a timeout. Nothing is executed on a server.

**Progress** (solves, submits, hints, time, diagnosis accuracy) is saved in the same progress object as lessons, so Lab XP counts towards levels, streaks and the daily goal and syncs to the account. XP is derived from per-challenge records, so merging devices never counts a solve twice.

> 💡 **Adding a case?** Use **Admin Dashboard → Lab → Bug Hunter → Add activity**. Enter broken code, a reference fix and tests. The broken code should fail at least one test and the fix should pass them all.

---

## 🚀 Getting started

There's no build step and nothing to install. It's plain HTML, CSS and JavaScript.

```bash
# 1. Clone
git clone https://github.com/Rowdraraz100/Semicolon.git
cd Semicolon

# 2. Serve it (sign-in needs http://, not file://)
python3 -m http.server 8000   # then visit http://localhost:8000
```

### 🔥 Firebase setup (once)

| Step | Where in the Firebase Console |
|---|---|
| Turn on **Google**, **Facebook** and **GitHub** sign-in | Authentication → Sign-in method |
| Add your site's domain (e.g. `username.github.io`) | Authentication → Settings → Authorized domains |
| Create the **Realtime Database** | Build → Realtime Database |
| Paste [`database.rules.json`](database.rules.json) and **Publish** | Realtime Database → Rules |

### Admin dashboard

1. Sign in on the website, then copy your account's UID from **Firebase Console → Authentication → Users**.
2. In **Realtime Database → Data**, expand **users → your UID** and edit **role**, next to `profile` and `progress`, to the string `admin`. Sign-in creates a missing `role` with the value `user`; you can also add it directly in the Console. `users/<uid>/role` is the permission field; `about/role` is only profile information.
3. Sign in and the admin account goes directly to [`admin.html`](admin.html). Admins use only the dashboard; learner accounts keep the normal website and must sign in before enrolling. In **Users**, search by name or verified email and choose **Edit** to change an account role. Use Firebase Console to assign the first admin or recover access.

Before publishing these rules on an existing database, verify any already present `users/<uid>/role` entries: the old rules allowed users to write anywhere in their own record. If you used the earlier `roles/<uid>` path, assign the new field in the Console only for the accounts that should remain admins.

**Courses** publishes courses and edits module descriptions, lesson articles and practice questions, including for built-in courses. **Blog** publishes and edits public articles. Both editors support text, headings, lists, code, images and video links. Use an HTTPS URL for images and videos. Lessons present a short article before practice, without changing lesson order, progress, XP or certificates.

Archive courses that may return later. **Delete** permanently removes a course from the catalog and drops its editable content, while keeping the details needed for saved progress and earned certificates. **Lab** edits mode visibility, hub text, guest quizzes and activities. New Daily Mysteries are scheduled for a future date; editing a built-in keeps its rotation. **Site content** edits supported page copy and the site-wide announcement. Publish the current database rules before using the new editors.

**Users** shows active records in the Realtime Database, including older accounts without a saved email. Admins can edit roles, profile and About details, see readable course progress, XP and Lab activity, or delete another user's site data and block their access. Deletion does not remove the user's Firebase Authentication account or their external sign-in account.

---

## 📁 Project structure

```
Semicolon/
├── 🏠 index.html              Homepage: hero, program carousel, roadmap
├── 🗺️ programs.html           All four worlds and their programs
├── ⚙️  how-it-works.html       Learn → Practice → Play → Create
├── ℹ️  about.html              About us
├── 📰 blog.html               Notes for curious minds
├── ✉️  contact.html            Get started / contact
├── 🔐 login.html              Sign in with Google, Facebook or GitHub
├── ⚙️  admin.html              Manage courses, site copy, and roles (admins only)
├── 🐍 learn.html              Public course previews; enroll and practise after signing in
├── 🧪 lab.html                The Lab: Bug Hunter, Reverse Learning, Daily Mystery, Bug Sprint
├── 👤 profile.html            Level, stats, courses, badges, activity (members only)
│
├── 🎨 assets/
│   ├── css/
│   │   ├── main.css           Design tokens, nav, homepage, dark mode (every page)
│   │   ├── pages.css          Inner pages + login card
│   │   ├── learn.css          Lesson app
│   │   ├── lab.css            The Lab
│   │   ├── preloader.css      Semicolon preloader for members-only pages
│   │   └── profile.css        Profile page
│   ├── js/
│   │   ├── core/              Loaded on many pages
│   │   │   ├── firebase.js    Firebase setup (Auth, Realtime Database, Analytics)
│   │   │   ├── session.js     Remembers the signed-in user: nav chip with no "Sign In" flash
│   │   │   ├── auth.js        Confirms sign-in with Firebase; sends guests to login
│   │   │   ├── guard.js       Members-only pages: redirect to login if signed out
│   │   │   ├── sync.js        Cloud save of progress (Realtime Database)
│   │   │   ├── sandbox.js     Runs learner code in the sandboxed runner (assets/sandbox/)
│   │   │   ├── code-editor.js Small code editor: line numbers, colours, line marks
│   │   │   └── site.js        Mobile menu
│   │   ├── data/
│   │   │   ├── catalog.js     Single source of truth for all 24 programs
│   │   │   └── lab/           Bug cases, reverse challenges, mysteries, sprint snippets
│   │   └── pages/             One script per page
│   │       ├── home.js        Homepage category boxes + carousel
│   │       ├── programs.js    Programs page sections
│   │       ├── learn.js       Lesson engine (enroll, hearts, XP, streaks)
│   │       ├── lab.js + lab/  The Lab: hub, router and one module per mode
│   │       ├── login.js       Google / Facebook / GitHub sign-in
│   │       └── profile.js     Profile page
│   └── images/                favicon.svg + readme/ graphics
│
├── 🔒 database.rules.json     Private learner data and role-gated site content writes
├── .editorconfig · .gitattributes · .gitignore
└── README.md
```

### How the pieces connect

```mermaid
flowchart LR
    CAT[("📦 data/catalog.js")] --> HOME["pages/home.js"] --> H["🏠 index.html"]
    CAT --> PRG["pages/programs.js"] --> P["🗺️ programs.html"]
    G["core/guard.js<br/>account access"] --> PF["👤 profile.html"]
    L["🐍 learn.html<br/>public preview; member lessons"]
    LRN["pages/learn.js<br/>lesson engine"] --> L
    LRN <--> LS[("💾 localStorage")]
    LS <--> SYNC["core/sync.js"] <--> DB[("☁️ Realtime Database<br/>users/{uid}")]
    AUTH["core/auth.js"] --> SYNC

    style CAT fill:#f9a912,stroke:#23232b,stroke-width:2px,color:#23232b
    style DB fill:#7fe3dc,stroke:#23232b,stroke-width:2px,color:#23232b
    style LRN fill:#ff9bb3,stroke:#23232b,color:#23232b
    style G fill:#b9a3ff,stroke:#23232b,color:#23232b
```

> 💡 **Adding a program?** Use **Courses → Add course** in the admin dashboard to publish it to the homepage, Programs and Learning.

---

## 🎨 Design palette

| Swatch | Name | Hex |
|:-:|---|---|
| ![](https://img.shields.io/badge/-%20%20%20%20%20%20-f9a912?style=flat-square) | Sunny Yellow | `#f9a912` |
| ![](https://img.shields.io/badge/-%20%20%20%20%20%20-ec2a5c?style=flat-square) | Hot Pink | `#ec2a5c` |
| ![](https://img.shields.io/badge/-%20%20%20%20%20%20-7b4fd6?style=flat-square) | Purple | `#7b4fd6` |
| ![](https://img.shields.io/badge/-%20%20%20%20%20%20-19d3e6?style=flat-square) | Robot Cyan | `#19d3e6` |
| ![](https://img.shields.io/badge/-%20%20%20%20%20%20-f5f3ee?style=flat-square) | Cream | `#f5f3ee` |
| ![](https://img.shields.io/badge/-%20%20%20%20%20%20-23232b?style=flat-square) | Ink | `#23232b` |

**Fonts:** [Baloo 2](https://fonts.google.com/specimen/Baloo+2) for headings · [Nunito](https://fonts.google.com/specimen/Nunito) for body text

---

<div align="center">

### ☕ You can learn anything. All you need is curiosity.

**Learn · Practice · Play · Create**

<sub>Made with 💛 and a lot of <b>;</b></sub>

</div>
