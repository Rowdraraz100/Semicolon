const BOT='<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="40" fill="#f9a912" stroke="#23232b" stroke-width="3"/><circle cx="50" cy="52" r="29" fill="#1c2133"/><ellipse cx="41" cy="47" rx="5" ry="7" fill="#19d3e6"/><ellipse cx="59" cy="47" rx="5" ry="7" fill="#19d3e6"/><path d="M40 62Q50 72 60 62" stroke="#19d3e6" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M26 22L18 6M74 22L82 6" stroke="#ec2a5c" stroke-width="5" stroke-linecap="round"/></svg>';
const T=(h,b,c)=>({t:'teach',h,b,c}),M=(q,o,a,e)=>({t:'mc',q,o,a,e}),O=(q,k,a,e)=>({t:'ord',q,k,a,e});
const C={
b:{name:'Python Beginner',blurb:'Python is just talking to a computer. Let’s start with baby steps!',L:[
{i:'👋',n:'Say Hello',s:[T('Computers do what you tell them','A computer is like a baby robot. It waits for you to tell it what to do. In Python, the word print makes it say something out loud!','print("Hello!")'),M('Which word makes the computer say things?',['print','sleep','jump'],0,'print is the “say it” word!'),O('Tap the pieces to make the computer say Hi',['print','(','"Hi"',')','say'],'print("Hi")','You built a real Python command!')]},
{i:'📦',n:'Magic Boxes',s:[T('A variable is a labelled box','Imagine a toy box with a name sticker. You put something inside and use the name to find it later. Python calls these boxes variables.','name = "Mia"\nage = 7'),M('In  age = 7  what is the name of the box?',['age','7','='],0,'age is the sticker. 7 is the toy inside!'),O('Make a box called score that holds 10',['score','=','10','print'],'score=10','The = sign puts the toy in the box.')]},
{i:'🔤',n:'Words & Numbers',s:[T('Words wear quote hats','Words (called strings) must wear quotation marks, like "cat". Numbers go bare, like 5. Python can add numbers for you!','print("cat")\nprint(2 + 3)'),M('Which one is a word?',['5','"5"','5.5'],1,'Quotes turn anything into a word.'),M('What does  print(2 + 3)  show?',['5','2 + 3','23'],0,'Python did the maths for you!')]},
{i:'🚦',n:'Decisions',s:[T('If this, then that','Just like “if it rains, take an umbrella”, Python can choose. The word if asks a yes-or-no question. Only when the answer is yes does it do the next job.','age = 9\nif age > 8:\n    print("Big kid!")'),M('An if question is answered with…',['True or False','A song','A picture'],0,'Yes = True, no = False.'),O('Build the question: if x is bigger than 5',['if','x','>','5',':','<'],'ifx>5:','> means “bigger than”.')]},
{i:'🔁',n:'Repeat Robot',s:[T('Loops repeat things for you','Saying hello 3 times is boring. Tell Python once, and a for loop repeats it again and again!','for i in range(3):\n    print("Hi!")'),M('How many times does  range(3)  repeat?',['3','1','Forever'],0,'Three Hi! messages appear.'),M('Which word starts a loop?',['for','if','print'],0,'for = “do this for each time”.')]}]},
a:{name:'Python Advanced',blurb:'Level up! Build machines, blueprints and toolboxes.',L:[
{i:'⚙️',n:'Function Machines',s:[T('A function is a machine','Put something in, get something out! You build the machine once with def and use it forever.','def double(n):\n    return n * 2\n\nprint(double(4))'),M('What does  double(4)  give back?',['8','4','double'],0,'4 × 2 = 8. return hands back the answer.'),O('Build a machine called add that takes a and b',['def','add','(','a',',','b',')',':','return'],'defadd(a,b):','def starts every function.')]},
{i:'📚',n:'Super Lists',s:[T('Shortcuts for lists and dictionaries','A list is a row of boxes. A comprehension builds a new row in one line. A dictionary is a phone book: look up a name, get a value.','nums = [n * 2 for n in [1, 2, 3]]\nages = {"Mia": 7}\nprint(ages["Mia"])'),M('What is  [n + 1 for n in [1, 2]] ?',['[2, 3]','[1, 2]','[3]'],0,'Each item gets +1.'),M('ages = {"Mia": 7}  Then  ages["Mia"]  gives…',['7','"Mia"','ages'],0,'The key opens the value.')]},
{i:'🏗️',n:'Robot Blueprints',s:[T('Classes are blueprints','A class is a blueprint for making many similar things, like robots or dogs. Each thing you make is called an object.','class Dog:\n    def __init__(self, name):\n        self.name = name\n\npup = Dog("Rex")'),M('A class is like a…',['Blueprint','Eraser','Number'],0,'One blueprint, many objects.'),M('In  pup = Dog("Rex") , pup is an…',['Object','Error','Loop'],0,'It’s an object (an instance) of Dog.')]},
{i:'🧰',n:'Toolboxes',s:[T('Libraries are toolboxes','Other people already built useful tools. Bring a toolbox into your program with import.','import math\nprint(math.sqrt(9))'),M('Which word brings in a toolbox?',['import','bring','get'],0,'import opens the toolbox.'),M('What does  math.sqrt(9)  give?',['3.0','9','81'],0,'Square root of 9 is 3.')]},
{i:'🛟',n:'Oops Catcher',s:[T('Catch errors before they crash','Sometimes code breaks, like dividing by zero. try runs risky code and except catches the oops so your program keeps going.','try:\n    print(1 / 0)\nexcept:\n    print("Oops!")'),M('Which word catches an error?',['except','after','maybe'],0,'except = the safety net.'),M('What does the code above print?',['Oops!','0','Nothing'],0,'1/0 breaks, so except runs.')]}]}};
let S={xp:0,done:{b:0,a:0},streak:0,best:0,last:'',days:{},enrolled:{}};
try{const v=localStorage.getItem('coding-py');if(v)S=Object.assign(S,JSON.parse(v))}catch(e){}
const save=()=>{try{localStorage.setItem('coding-py',JSON.stringify(S))}catch(e){}window.dispatchEvent(new Event('semicolon:progress'))};
// Cloud save (assets/js/core/sync.js) merged in progress from the account: reload it and redraw the map.
window.addEventListener('semicolon:synced',()=>{try{const v=localStorage.getItem('coding-py');S=Object.assign({xp:0,done:{b:0,a:0},streak:0,best:0,last:'',days:{},enrolled:{}},v?JSON.parse(v):{})}catch(e){}if(!$('play').classList.contains('show'))render();else head()});
let cur=location.hash=='#advanced'?'a':'b',lesson,idx,hearts,sel,pick,state;
const $=id=>document.getElementById(id);
// Dates are local YYYY-MM-DD. A streak counts days in a row with at least one finished lesson.
const dayKey=(off=0)=>{const d=new Date();d.setDate(d.getDate()+off);return d.toLocaleDateString('en-CA')};
const liveStreak=()=>S.last===dayKey()||S.last===dayKey(-1)?S.streak:0;
function track(gain){const t=dayKey();if(S.last!==t){S.streak=S.last===dayKey(-1)?S.streak+1:1;S.last=t}S.best=Math.max(S.best||0,S.streak);S.days[t]=(S.days[t]||0)+gain}
function head(){$('xp').textContent=S.xp;$('st').textContent=liveStreak()}
// Enrolment: a learner joins a course before its lessons open (saved to their account by assets/js/core/sync.js).
// Anyone who already finished a lesson in a course counts as enrolled.
const isEnrolled=k=>!!(S.enrolled&&S.enrolled[k])||S.done[k]>0;
function enrollView(c){const n=c.L.length,q=c.L.reduce((t,l)=>t+l.s.length-1,0);
$('path').innerHTML=`<div class="enroll"><div class="enroll-ico">${cur=='b'?'🐍':'⚙️'}</div><h2>Ready to start ${c.name}?</h2>`+
`<div class="enroll-facts"><span>📚 ${n} lessons</span><span>❓ ${q} questions</span><span>⏱️ ~${n*3} min</span><span>💸 Free</span></div>`+
`<ol class="enroll-list">${c.L.map(l=>`<li><span>${l.i}</span>${l.n}</li>`).join('')}</ol>`+
`<button class="enroll-go" id="enroll">Enroll for free</button></div>`;
$('enroll').onclick=()=>{S.enrolled=Object.assign({},S.enrolled,{[cur]:dayKey()});save();render();confetti()}}
function confetti(){for(let i=0;i<28;i++){const c=document.createElement('span');c.className='conf';c.textContent=['🎉','⭐','✨','🟡','🩷'][i%5];c.style.left=Math.random()*100+'vw';c.style.animationDelay=Math.random()*.8+'s';document.body.append(c);setTimeout(()=>c.remove(),3500)}}
function render(){head();const c=C[cur];$('tb').classList.toggle('on',cur=='b');$('ta').classList.toggle('on',cur=='a');$('ct').textContent=c.name;$('cd').textContent=c.blurb;
if(!isEnrolled(cur))return enrollView(c);
$('path').innerHTML=c.L.map((l,i)=>{const d=S.done[cur],st=i<d?'done':i==d?'cur':'lock',off=[0,50,0,-50][i%4];return `<div style="transform:translateX(${off}px)"><button class="node ${st}" data-i="${i}" ${st=='lock'?'disabled':''}>${st=='done'?'✓':st=='lock'?'🔒':l.i}${st=='cur'?'<span class="start">START</span>':''}</button><div class="lab">${l.n}<small>${l.s.length-1} questions</small></div></div>`}).join('');
document.querySelectorAll('.node:not(.lock)').forEach(b=>b.onclick=()=>open(+b.dataset.i))}
$('tb').onclick=()=>{cur='b';render()};$('ta').onclick=()=>{cur='a';render()};
function open(i){lesson=C[cur].L[i];lesson.k=i;idx=0;hearts=3;$('play').classList.add('show');step()}
const hr=()=>$('hearts').textContent='❤️'.repeat(hearts)+'🖤'.repeat(3-hearts);
function foot(cls,msg,sub,btn,dis){$('foot').className='foot '+cls;$('fm').innerHTML=msg?msg+'<small>'+sub+'</small>':'';$('go').textContent=btn;$('go').disabled=!!dis}
function step(){hr();state='ask';sel=null;pick=[];const n=lesson.s.length,s=lesson.s[idx];$('bar').style.width=(idx/n*100)+'%';const B=$('body');
if(s.t=='teach'){B.innerHTML=`<div class="say">${BOT}<div class="bub">${s.h}</div></div><p style="font-size:18px;font-weight:600;margin:18px 0 0">${s.b}</p><pre>${s.c.replace(/</g,'&lt;')}</pre>`;foot('','','','GOT IT!');state='teach'}
else if(s.t=='mc'){B.innerHTML=`<h2>${s.q}</h2>`+s.o.map((o,i)=>`<button class="opt" data-i="${i}">${o}</button>`).join('');foot('','','','CHECK',1);B.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{if(state!='ask')return;sel=+b.dataset.i;B.querySelectorAll('.opt').forEach(x=>x.classList.toggle('sel',x==b));$('go').disabled=false})}
else{const k=[...s.k].sort(()=>Math.random()-.5);B.innerHTML=`<h2>${s.q}</h2><div class="slot" id="slot"></div><div class="chips" id="chips">${k.map((c,i)=>`<button class="chip" data-i="${i}">${c}</button>`).join('')}</div>`;foot('','','','CHECK',1);
B.querySelectorAll('.chip').forEach(b=>b.onclick=()=>{if(state!='ask')return;b.classList.add('used');const e=document.createElement('button');e.className='chip';e.textContent=b.textContent;e.onclick=()=>{if(state!='ask')return;e.remove();b.classList.remove('used');pick.splice(pick.indexOf(b),1);$('go').disabled=!pick.length};$('slot').append(e);pick.push(b);$('go').disabled=false})}}
// Sound effects (assets/js/pages/sound.js): step = got the idea, correct / wrong = answer checked, complete = lesson done.
const snd=n=>window.SemicolonSound&&SemicolonSound.play(n);
$('go').onclick=()=>{const s=lesson.s[idx];
if(state=='teach'||state=='right'){if(state=='teach')snd('step');idx++;return idx>=lesson.s.length?finish():step()}
if(state=='wrong'){if(hearts<=0){$('play').classList.remove('show');return}return next()}
let ok;if(s.t=='mc'){ok=sel===s.a;document.querySelectorAll('.opt').forEach((b,i)=>{if(i==s.a)b.classList.add('ok');else if(i==sel)b.classList.add('no')})}
else ok=pick.map(b=>b.textContent).join('')==s.a;
state=ok?'right':'wrong';snd(ok?'correct':'wrong');if(!ok){hearts--;hr()}
if(ok)foot('ok','Nice! 🎉',s.e,'CONTINUE');else foot('no',hearts>0?'Oops, try the next one!':'Out of hearts 💔',s.t=='ord'?'Answer: '+s.a:s.e,hearts>0?'GOT IT':'BACK TO MAP');
if(!ok&&hearts>0)state='wrong2'}
function next(){idx++;idx>=lesson.s.length?finish():step()}
const _go=$('go').onclick;$('go').onclick=function(){if(state=='wrong2'){state='right'}_go()};
function finish(){$('bar').style.width='100%';snd('complete');const first=lesson.k==S.done[cur],gain=first?20:5;if(first)S.done[cur]++;S.xp+=gain;track(gain);save();head();
$('body').innerHTML=`<div class="win">${BOT}<h2>Lesson complete! 🎉</h2><p style="font-size:18px;color:var(--muted)">${lesson.n} — you’re a star!</p><div class="xp">+${gain} XP</div><p>${'❤️'.repeat(hearts)} hearts left</p></div>`;
foot('ok','Great job!','See you on the next stop','BACK TO MAP');state='end';$('go').onclick=()=>{$('play').classList.remove('show');$('go').onclick=_go2;render()};
confetti()}
const _go2=$('go').onclick;
$('quit').onclick=()=>{$('play').classList.remove('show');render()};
render();
