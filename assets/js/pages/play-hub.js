import { currentAccess, onAccessChanged } from "../core/access.js";
import { learningCall } from "../core/learning-api.js";
import { siteDatabase, withSiteFallback } from "../core/site-data.js";
import { listCourses, readCourses } from "../data/site-courses.js";
import { readProgress, lessonsDone } from "../core/progress.js";
import { PLAY_GAMES, BIT_ITEMS } from "../data/play-games.js";
import { mountGameQuestion } from "../core/game-engine.js";
import { checkGameAnswer } from "../core/game-rules.js";
import { escapeMarkup as esc } from "../core/article.js";
import { translateLearningNodes } from "../core/learning-translation.js";
import { bitAvatar } from "../core/bit-avatar.js";
import { speakLearningText, listenLearningText, stopVoice } from "../core/voice-learning.js";
import { setupVirtualLabs } from "./play-labs.js";
import { setupArena } from "./play-arena.js";

const $=id=>document.getElementById(id);
const tabs=["map","games","labs","arena","wardrobe","quests","adaptive","voice"];
const requestedTopic=new URLSearchParams(location.search).get("topic");
if(requestedTopic&&[...$("adaptiveTopic").options].some(option=>option.value===requestedTopic))$("adaptiveTopic").value=requestedTopic;
let currentTab, uid, stops=[], progress={}, verifiedDays={};
const isMember=()=>currentAccess().status==="user";
const online=()=>isMember()&&navigator.onLine;
const day=()=>new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Dhaka",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
const daily=()=>progress.daily?.[day()]||{};
const wardrobe=()=>progress.wardrobe||{palette:"sunshine",accessory:"none",palettes:{sunshine:true},accessories:{none:true}};
const gamePasses=()=>Object.values(progress.games||{}).filter(record=>record.best>=70).length;
const QUESTS=[
  {id:"first",title:"First victory",description:"Master one arcade game today.",icon:"🎮",reward:10,goal:1,count:()=>Object.keys(daily().games||{}).length,href:"#games"},
  {id:"explorer",title:"Game explorer",description:"Master two different games today.",icon:"🗺️",reward:20,goal:2,count:()=>Object.keys(daily().games||{}).length,href:"#games"},
  {id:"lesson",title:"Knowledge keeper",description:"Earn 20 verified XP from learning today.",icon:"📚",reward:20,goal:20,count:()=>verifiedDays[day()]||0,href:"learn.html"},
  {id:"arena",title:"Friendly competition",description:"Finish a live quiz with friends.",icon:"⚔️",reward:15,goal:1,count:()=>Object.keys(daily().arena||{}).length,href:"#arena"},
  {id:"adaptive",title:"Bit's challenge",description:"Pass an adaptive practice challenge.",icon:"✨",reward:15,goal:1,count:()=>daily().adaptive?1:0,href:"#adaptive"}
];
function confetti(){
  if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  const box=document.createElement("div");box.className="play-confetti";box.setAttribute("aria-hidden","true");
  for(let i=0;i<24;i++){const bit=document.createElement("i");bit.style.left=Math.random()*100+"%";bit.style.background=["#f9a912","#ec2a5c","#7fe3dc","#b9a3ff"][i%4];bit.style.setProperty("--angle",Math.random()*180+"deg");bit.style.setProperty("--drift",(Math.random()*160-80)+"px");bit.style.animationDelay=Math.random()*.28+"s";box.append(bit);}
  document.body.append(box);setTimeout(()=>box.remove(),1600);
}
const labs=setupVirtualLabs($("labs"));
setupArena();
function route(){
  const next=tabs.includes(location.hash.slice(1))?location.hash.slice(1):"map";
  if(currentTab==="labs"&&next!=="labs")labs.pause();
  if(next==="labs"&&currentTab&&currentTab!=="labs")labs.resume();
  if(currentTab==="voice"&&next!=="voice")stopVoice();
  currentTab=next;
  for(const id of tabs){$(id).hidden=id!==next;const link=document.querySelector('.play-nav a[href="#'+id+'"]');if(id===next)link.setAttribute("aria-current","page");else link.removeAttribute("aria-current");}
}
window.addEventListener("hashchange",route);route();
let courses=listCourses(), selectedWorld="technology";
const worlds=CATALOG.filter(world=>world.id!=="book-club");
function drawMap(){
  const p=isMember()?readProgress():{done:{}},available=courses.filter(c=>!c.archived);
  $("adventureWorlds").innerHTML=worlds.map(world=>{
    const list=available.filter(c=>c.world===world.id),done=list.reduce((sum,c)=>sum+lessonsDone(p,c),0),total=list.reduce((sum,c)=>sum+c.count,0);
    return '<button type="button" class="world-stop" data-world="'+world.id+'" aria-pressed="'+(selectedWorld===world.id)+'" style="--accent:'+world.color+'"><span class="play-icon">'+world.icon+'</span><div><h3>'+esc(world.name)+'</h3><small>'+list.length+' courses · '+done+'/'+total+' lessons</small><progress class="play-progress" value="'+done+'" max="'+Math.max(1,total)+'"></progress></div><strong>→</strong></button>';
  }).join("");
  const world=worlds.find(w=>w.id===selectedWorld)||worlds[0],list=available.filter(c=>c.world===world.id);
  $("worldDetails").innerHTML='<div class="play-card-head"><span class="play-icon" style="--accent:'+world.color+'">'+world.icon+'</span><div><h3>'+esc(world.name)+'</h3><small>'+esc(world.blurb)+'</small></div></div><ol class="play-list" style="margin-top:14px">'+list.map(c=>{const done=lessonsDone(p,c);return '<li><a href="'+esc(c.link)+'"><b>'+esc(c.icon+" "+c.name)+'</b></a><small class="play-muted"> · '+done+'/'+c.count+' lessons '+(done===c.count?'✓':'')+'</small><progress class="play-progress" value="'+done+'" max="'+Math.max(1,c.count)+'"></progress></li>';}).join("")+'</ol><a class="btn yellow" href="'+esc((list.find(c=>lessonsDone(p,c)<c.count)||list[0])?.link||"programs.html")+'">Explore this world</a>';
}
$("adventureWorlds").onclick=event=>{const b=event.target.closest("[data-world]");if(b){selectedWorld=b.dataset.world;drawMap();$("adventureWorlds").querySelector('[data-world="'+selectedWorld+'"]')?.focus();}};
withSiteFallback(readCourses(),null).then(records=>{courses=listCourses(records);drawMap();});
window.addEventListener("semicolon:synced",drawMap);

// Arcade packs share the same game-question engine used by the content builder.
let session, mounted;
function drawGameCards(){
  const filter=$("gameDifficulty").value;
  $("gameCards").innerHTML=PLAY_GAMES.filter(g=>filter==="all"||g.difficulty===filter).map(g=>'<article class="play-card"><div class="play-card-head"><span class="play-icon" style="--accent:'+g.color+'">'+g.icon+'</span><div><h3>'+esc(g.title)+'</h3><small>'+esc(g.topic)+' · '+esc(g.difficulty)+'</small></div></div><p>'+esc(g.description)+'</p><small class="play-muted">'+(progress.games?.[g.id]?"Best score: "+progress.games[g.id].best+"%":g.questions.length+" mini activities")+'</small><br><button class="btn yellow" type="button" data-game="'+g.id+'">Play game</button></article>').join("");
}
$("gameDifficulty").onchange=drawGameCards;
function beginGame(id){
  const game=PLAY_GAMES.find(g=>g.id===id);if(!game)return;
  session={game,index:0,answers:[],right:0,checked:false,owner:uid};
  $("gameLibrary").hidden=true;$("gameSession").hidden=false;$("gameResult").hidden=true;$("gameQuestion").hidden=false;$("gameCheck").hidden=false;
  $("gameTitle").textContent=game.title;$("gameProgress").max=game.questions.length;
  drawQuestion();$("gameSession").scrollIntoView({block:"start",behavior:"smooth"});
}
function drawQuestion(){
  const question=session.game.questions[session.index];
  session.checked=false;$("gameStep").textContent=(session.index+1)+" / "+session.game.questions.length;
  $("gameProgress").value=session.index;$("gameFeedback").hidden=true;$("gameCheck").textContent="Check answer";$("gameCheck").disabled=true;
  mounted=mountGameQuestion($("gameQuestion"),question,ready=>{$("gameCheck").disabled=!ready;});
  void translateLearningNodes($("gameQuestion"));
}
$("gameCards").onclick=event=>{const b=event.target.closest("[data-game]");if(b)beginGame(b.dataset.game);};
$("gameBack").onclick=()=>{session=null;$("gameLibrary").hidden=false;$("gameSession").hidden=true;drawGameCards();};
$("gameCheck").onclick=()=>{
  if(!session)return;
  if(session.checked){session.index++;if(session.index>=session.game.questions.length)void finishGame();else drawQuestion();return;}
  if(!mounted.complete())return;
  const q=session.game.questions[session.index], answer=mounted.answer(),right=checkGameAnswer(q,answer);
  session.answers.push(answer);session.right+=right?1:0;session.checked=true;mounted.lock();
  $("gameFeedback").hidden=false;$("gameFeedback").className="play-feedback "+(right?"good":"try");
  $("gameFeedback").textContent=(right?"Nice work!":"Not quite — keep practising.")+(q.explanation?" "+q.explanation:"");
  $("gameCheck").textContent=session.index===session.game.questions.length-1?"See results":"Continue";$("gameCheck").disabled=false;
};
async function finishGame(){
  const done=session,score=Math.round(done.right/done.game.questions.length*100);
  $("gameProgress").value=done.game.questions.length;$("gameQuestion").hidden=true;$("gameFeedback").hidden=true;$("gameCheck").hidden=true;$("gameResult").hidden=false;
  $("gameResult").innerHTML='<h2>'+ (score>=70?"🎉 Game mastered!":"Keep exploring!")+'</h2><p class="upgrade-stat">'+score+'%</p><p>'+done.right+' of '+done.game.questions.length+' correct.</p><p id="gameReward" class="play-feedback" role="status">'+(online()?"Saving your result…":"Practice complete. Sign in and connect to save rewards.")+'</p><button class="btn yellow" type="button" id="playAgain">Play again</button> <a class="btn ghost" href="#quests">View quests</a>';
  $("playAgain").onclick=()=>beginGame(done.game.id);
  if(score>=70)confetti();
  if(!online()||done.owner!==uid)return;
  try{
    const result=await learningCall("submitPlayGame",{gameId:done.game.id,answers:done.answers});
    if(done.owner!==uid)return;
    progress=result.progress||progress;drawProgress();
    if(session===done&&$("gameReward"))$("gameReward").textContent=result.passed?"Mastered! Your first pass today earns 8 coins. Balance: "+result.coins+" coins.":"Result saved. Try again to master the game.";
  }catch(error){if(session===done&&$("gameReward"))$("gameReward").textContent="Practice complete. Rewards could not sync; try again when connected.";}
}

// Daily quests and Bit's wardrobe use authoritative account coins.
function drawQuests(){
  const claims=daily().quests||{};
  $("dailyQuests").innerHTML=QUESTS.map(q=>{
    const count=Math.min(q.goal,q.count()),claimed=!!claims[q.id],ready=count>=q.goal;
    return '<article class="play-card"><div class="play-card-head"><span class="play-icon">'+q.icon+'</span><div><h3>'+esc(q.title)+'</h3><small>🪙 '+q.reward+' coins</small></div></div><p>'+esc(q.description)+'</p><progress class="play-progress" value="'+count+'" max="'+q.goal+'"></progress><div class="play-toolbar"><b>'+count+'/'+q.goal+'</b>'+(claimed?'<span class="play-chip">✓ Claimed</span>':ready?'<button class="btn yellow" type="button" data-claim="'+q.id+'" '+(!online()?'disabled':'')+'>Claim reward</button>':'<a class="btn ghost" href="'+q.href+'">Start quest</a>')+'</div></article>';
  }).join("");
}
$("dailyQuests").onclick=async event=>{
  const button=event.target.closest("[data-claim]");if(!button||!online())return;
  const account=uid;button.disabled=true;
  try{const result=await learningCall("claimPlayQuest",{quest:button.dataset.claim});if(uid!==account)return;progress=result.progress;drawProgress();$("questStatus").textContent="Reward claimed! Your coins are ready to use.";confetti();}
  catch(error){$("questStatus").textContent=error.message||"Could not claim this reward.";}
  finally{button.disabled=false;}
};
function drawWardrobe(){
  const current=wardrobe();
  $("wardrobePreview").innerHTML=bitAvatar(current);
  for(const [category,hostId,equipKey] of [["palettes","paletteShop","palette"],["accessories","accessoryShop","accessory"]]){
    $(hostId).innerHTML=BIT_ITEMS[category].map(item=>{
      const equipped=current[equipKey]===item.id,owned=current[category]?.[item.id]||item.price===0;
      return '<div class="play-shop-item'+(equipped?" equipped":"")+'"><div class="swatch" style="background:'+(item.color||"#ffe396")+'">'+(item.icon||"")+'</div><b>'+esc(item.title)+'</b><small>'+(equipped?"Equipped":owned?"Owned":"🪙 "+item.price)+'</small><button class="btn '+(equipped?"ghost":"yellow")+'" type="button" data-shop="'+category+'" data-item="'+item.id+'" '+(equipped||!online()||(!owned&&(progress.coins||0)<item.price)?"disabled":"")+'>'+(equipped?"Equipped":owned?"Equip":"Unlock & equip")+'</button></div>';
    }).join("");
  }
}
$("wardrobe").onclick=async event=>{
  const btn=event.target.closest("[data-shop]");if(!btn||!online())return;
  const account=uid;btn.disabled=true;
  try{const result=await learningCall("equipBitItem",{category:btn.dataset.shop,itemId:btn.dataset.item});if(uid!==account)return;progress=result.progress;drawProgress();$("wardrobeStatus").textContent="Bit's new style is ready!";confetti();}
  catch(error){$("wardrobeStatus").textContent=error.message||"Could not equip this item.";}
  finally{if(btn.isConnected)btn.disabled=false;}
};

// Adaptive practice is graded by the server; the browser never receives its answers.
let adaptive,adaptiveMounted;
$("adaptivePicker").onsubmit=async event=>{
  event.preventDefault();if(!online()){ $("adaptiveStatus").textContent="Sign in and connect to start adaptive practice.";return;}
  const account=uid;event.submitter.disabled=true;$("adaptiveStatus").textContent="Bit is preparing your challenge…";
  try{
    const data=await learningCall("startAdaptivePractice",{topic:$("adaptiveTopic").value,lang:document.documentElement.lang==="bn"?"bn":"en"});
    if(uid!==account)return;
    adaptive={...data,index:0,answers:[],owner:account};$("adaptivePicker").hidden=true;$("adaptiveResult").hidden=true;$("adaptiveGame").hidden=false;
    $("adaptiveStatus").textContent=(data.source==="ai"?"AI-generated":"Curated fallback")+" · "+data.difficulty+" difficulty";$("adaptiveMeter").max=data.questions.length;drawAdaptive();
  }catch(error){$("adaptiveStatus").textContent=error.message||"The challenge could not start.";}
  finally{event.submitter.disabled=false;}
};
function drawAdaptive(){
  $("adaptiveMeter").value=adaptive.index;$("adaptiveNext").disabled=true;
  $("adaptiveNext").textContent=adaptive.index===adaptive.questions.length-1?"Submit challenge":"Next question";
  adaptiveMounted=mountGameQuestion($("adaptiveQuestion"),adaptive.questions[adaptive.index],ready=>$("adaptiveNext").disabled=!ready);
}
$("adaptiveNext").onclick=async()=>{
  if(!adaptive||adaptive.owner!==uid)return;
  if(adaptive.index<adaptive.questions.length){
    if(!adaptiveMounted.complete())return;
    adaptive.answers.push(adaptiveMounted.answer());adaptive.index++;
    if(adaptive.index<adaptive.questions.length){drawAdaptive();return;}
  }
  $("adaptiveNext").disabled=true;$("adaptiveStatus").textContent="Checking your answers…";
  const attempt=adaptive;
  try{
    const grade=await learningCall("submitAdaptivePractice",{attemptId:attempt.attemptId,answers:attempt.answers});
    if(adaptive!==attempt||uid!==attempt.owner)return;
    progress=grade.progress||progress;drawProgress();$("adaptiveGame").hidden=true;$("adaptivePicker").hidden=false;$("adaptiveResult").hidden=false;
    $("adaptiveResult").innerHTML='<h3>'+ (grade.score>=70?"Challenge passed!":"Keep practising!")+'</h3><p class="upgrade-stat">'+grade.score+'%</p><p>'+grade.right+'/'+grade.total+' correct. The next challenge adapts to this result.</p><a class="btn ghost" href="studio.html?coach='+encodeURIComponent("Help me improve in "+grade.topic+". I scored "+grade.score+"% on my adaptive practice.")+'#tutor">Ask Bit for coaching</a>';
    $("adaptiveStatus").textContent="Your result was saved.";if(grade.score>=70)confetti();
  }catch(error){$("adaptiveStatus").textContent=error.message||"Could not submit. Try again.";$("adaptiveNext").textContent="Retry submission";$("adaptiveNext").disabled=false;}
};
const passages={en:"A small step every day helps us learn something new. Keep exploring, stay curious and practise with Bit.",bn:"প্রতিদিন একটি ছোট ধাপ আমাদের নতুন কিছু শিখতে সাহায্য করে। কৌতূহলী থাকো এবং বিটের সাথে অনুশীলন করো।"};
function drawVoice(){$("voicePassage").textContent=passages[$("voiceLanguage").value];$("voiceFeedback").hidden=true;}
$("voiceLanguage").onchange=()=>{stopVoice();drawVoice();};
$("voiceListen").onclick=()=>speakLearningText($("voicePassage").textContent,$("voiceLanguage").value,m=>$("voiceStatus").textContent=m);
$("voiceMic").onclick=()=>listenLearningText($("voiceLanguage").value,value=>$("voiceResponse").value=value,m=>$("voiceStatus").textContent=m);
$("voiceStop").onclick=()=>{stopVoice();$("voiceStatus").textContent="Voice stopped.";};
$("checkVoice").onclick=()=>{
  const words=text=>text.toLocaleLowerCase().replace(/[.,!?;:।]/g,"").trim().split(/\s+/).filter(Boolean);
  const expected=words($("voicePassage").textContent),spoken=words($("voiceResponse").value);
  const right=expected.filter((word,i)=>spoken[i]===word).length,score=Math.round(right/expected.length*100);
  $("voiceFeedback").hidden=false;$("voiceFeedback").textContent=spoken.length?score+"% word match · "+(score>=80?"Great practice!":"Listen again and repeat slowly."):"Speak or type the passage first.";
};
drawVoice();

function drawProgress(){
  $("adventureBit").innerHTML=bitAvatar(wardrobe());$("coinCount").textContent=progress.coins||0;$("gameCount").textContent=gamePasses();
  $("questCount").textContent=Object.keys(daily().quests||{}).length+"/5";
  $("adventureSignin").hidden=isMember();drawGameCards();drawMap();drawWardrobe();drawQuests();
}
onAccessChanged(async({status,user})=>{
  const account=status==="user"?user.uid:null;
  if(account===uid){drawProgress();return;}
  stops.forEach(stop=>stop());stops=[];uid=account;progress={};verifiedDays={};
  drawProgress();if(!account)return;
  try{
    const sdk=await siteDatabase();if(uid!==account)return;
    stops.push(sdk.onValue(sdk.ref(sdk.db,"users/"+account+"/playProgress"),snap=>{if(uid===account){progress=snap.val()||{};drawProgress();}},()=>{}));
    stops.push(sdk.onValue(sdk.ref(sdk.db,"users/"+account+"/verifiedProgress/days"),snap=>{if(uid===account){verifiedDays=snap.val()||{};drawQuests();}},()=>{}));
  }catch{}
});
window.addEventListener("online",drawProgress);window.addEventListener("offline",drawProgress);
drawProgress();

// A short, replayable first-visit tour. No account data or forced lesson changes.
const tour=[
  {title:"Choose your world",description:"The map shows the available learning worlds and your course progress.",tab:"map"},
  {title:"Play and experiment",description:"Try matching games, memory cards and interactive virtual labs. Learn by doing.",tab:"games"},
  {title:"Meet friends in the arena",description:"Share a private room code to compete in a live quiz.",tab:"arena"},
  {title:"Earn and customize",description:"Complete daily quests, claim coins and choose a new look for Bit.",tab:"quests"},
  {title:"Keep learning your way",description:"Adaptive AI challenges and voice learning help you practise at your pace.",tab:"adaptive"}
];
let tourIndex=0;const tourDialog=$("adventureTour");
function drawTour(){const item=tour[tourIndex];$("tourBit").innerHTML=bitAvatar(wardrobe());$("tourStep").textContent=(tourIndex+1)+" / "+tour.length;$("tourHeading").textContent=item.title;$("tourDescription").textContent=item.description;$("tourNext").textContent=tourIndex===tour.length-1?"Let's explore!":"Next";location.hash=item.tab;}
function endTour(){try{localStorage.setItem("semicolon-adventure-tour-v1","done");}catch{}tourDialog.close();}
$("openAdventureTour").onclick=()=>{tourIndex=0;drawTour();tourDialog.showModal();};
$("tourNext").onclick=()=>{if(tourIndex>=tour.length-1){endTour();location.hash="map";}else{tourIndex++;drawTour();}};
$("tourSkip").onclick=endTour;tourDialog.addEventListener("cancel",()=>{try{localStorage.setItem("semicolon-adventure-tour-v1","done");}catch{}});
try{if(!localStorage.getItem("semicolon-adventure-tour-v1")&&(!location.hash||location.hash==="#map"))setTimeout(()=>{if(!tourDialog.open&&currentTab==="map")$("openAdventureTour").click();},450);}catch{}
