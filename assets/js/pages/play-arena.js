import { currentAccess, onAccessChanged } from "../core/access.js";
import { learningCall } from "../core/learning-api.js";
import { siteDatabase } from "../core/site-data.js";
import { escapeMarkup as esc } from "../core/article.js";

export function setupArena() {
  const $ = id => document.getElementById(id);
  const lobby = $("arenaLobby"), roomHost = $("arenaRoom"), status = $("arenaStatus");
  let uid, code, playerId, state, stop, timer, busy = false, revealing = "";
  const cacheKey = account => "semicolon-arena-room-" + account;
  const note = message => { status.textContent = message; };
  const online = () => currentAccess().status === "user" && navigator.onLine;
  function closeRoom() { stop?.(); stop = null; clearInterval(timer); timer = null; code = playerId = state = null; roomHost.hidden = true; lobby.hidden = false; }
  async function action(action, extra = {}) {
    if (!online()) { note("Sign in and connect to play with friends."); return null; }
    if (busy && action !== "reveal") return null;
    if (action !== "reveal") busy = true;
    try { return await learningCall("quizRoomAction", { action, code, ...extra }); }
    catch (error) { note(error.message || "The room could not be updated. Try again."); return null; }
    finally { if (action !== "reveal") busy = false; }
  }
  async function connect(result) {
    if (!result || !uid) return;
    const account = uid;
    stop?.(); clearInterval(timer); code = result.code; playerId = result.playerId; state = null; revealing = "";
    try { localStorage.setItem(cacheKey(account), JSON.stringify(result)); } catch {}
    lobby.hidden = true; roomHost.hidden = false; roomHost.textContent = "Connecting to the room…";
    try {
      const sdk = await siteDatabase();
      if (uid !== account || code !== result.code) return;
      stop = sdk.onValue(sdk.ref(sdk.db, "playRooms/" + code + "/state"), snap => {
        if (uid !== account || code !== result.code) return;
        state = snap.val();
        if (!state) { abandon(account, "The room has closed."); return; }
        draw();
      }, () => abandon(account, "This room is unavailable. Create or join another."));
      timer = setInterval(tick,250);
    } catch { abandon(account, "Could not connect to the room."); }
  }
  function abandon(account, message) { try { localStorage.removeItem(cacheKey(account)); } catch {} closeRoom(); note(message); }
  function tick() {
    if (!state || state.phase !== "question") return;
    const remaining = Math.max(0,Math.ceil((state.endsAt-Date.now())/1000)), counter=roomHost.querySelector("#arenaTimer");
    if(counter)counter.textContent=remaining+"s";
    const round=code+":"+state.index;
    if(!remaining&&revealing!==round&&online()){
      revealing=round;
      void action("reveal",{questionIndex:state.index}).then(result=>{
        if(!result)setTimeout(()=>{if(revealing===round)revealing="";},2000);
      });
    }
  }
  const player = () => state?.players?.[playerId];
  function draw() {
    if (!state || !player()) { if(uid)abandon(uid,"You are no longer in this room."); return; }
    const host = state.host === playerId, phase=state.phase, players=Object.entries(state.players).sort((a,b)=>b[1].score-a[1].score);
    let body;
    if (phase === "waiting") body='<h3>Waiting for players</h3><p>Invite at least one friend, then start the quiz.</p>'+(host?'<button class="btn yellow" type="button" data-action="start" '+(players.length<2?'disabled':'')+'>Start quiz</button>':'<p>The room host will start the quiz.</p>');
    else if (phase === "question") body='<div class="play-toolbar"><h3>Question '+(state.index+1)+' / '+state.total+'</h3><span class="play-countdown" id="arenaTimer"></span></div><h3>'+esc(state.question.prompt)+'</h3><div class="game-options">'+state.question.options.map((option,i)=>'<button class="game-choice" type="button" data-answer="'+i+'" '+(player().answered?'disabled':'')+'>'+esc(option)+'</button>').join("")+'</div><p>'+ (player().answered?"Answer submitted. Waiting for the round to finish.":"Choose one answer before time runs out.")+'</p>';
    else if (phase === "reveal") body='<h3>Answer revealed</h3><div class="play-feedback '+(player().lastCorrect?'good':'try')+'">Correct answer: '+esc(state.question.options[state.reveal.correct])+'</div>'+(host?'<button type="button" class="btn yellow" data-action="next">'+(state.index+1>=state.total?"Show final scores":"Next question")+'</button>':'<p>Waiting for the host to continue.</p>');
    else body='<h3>🏆 Quiz complete!</h3><p>Server-scored results are below. Your daily arena reward is available if you participated.</p><a class="btn ghost" href="#quests">View daily quests</a>';
    roomHost.innerHTML='<div class="play-toolbar"><div><small>Room code</small><div class="play-room-code">'+esc(code)+'</div></div><div class="play-actions"><button class="btn ghost" type="button" data-action="copy">Copy code</button><button class="btn ghost" type="button" data-action="leave">Leave room</button></div></div>'+body+'<h3 style="margin-top:18px">Players · '+players.length+'/8</h3><ol class="play-room-list">'+players.map(([id,p])=>'<li><span>'+esc(p.name)+(id===playerId?' (you)':'')+(id===state.host?' · Host':'')+(phase==="question"&&p.answered?' ✓':'')+'</span><b>'+p.score+' pts</b></li>').join("")+'</ol>';
    note("Connected · "+(phase==="waiting"?"Lobby":phase==="finished"?"Results":"Live quiz"));
    tick();
  }
  $("createArena").onclick = async () => { const account=uid,b=$("createArena");b.disabled=true; const result=await action("create");if(result&&uid===account)await connect(result); b.disabled=!online(); };
  $("joinArenaForm").onsubmit=async event=>{event.preventDefault();const account=uid,entered=$("arenaCode").value.trim().toUpperCase();const result=await action("join",{code:entered});if(result&&uid===account)await connect(result);};
  roomHost.onclick=async event=>{
    const button=event.target.closest("button");if(!button||busy)return;
    if(button.dataset.answer!=null){button.disabled=true;const result=await action("answer",{choice:Number(button.dataset.answer),questionIndex:state.index});if(!result&&state)draw();return;}
    const selected=button.dataset.action;
    if(selected==="copy"){try{await navigator.clipboard.writeText(code);note("Room code copied.");}catch{prompt("Room code",code);}return;}
    if(selected==="leave"){const account=uid;const result=await action("leave");if(result)abandon(account,"You left the quiz room.");return;}
    if(selected==="start"||selected==="next") { button.disabled=true;const result=await action(selected,{questionIndex:state.index});if(!result&&state)draw(); }
  };
  function availability(){const enabled=online();$("createArena").disabled=!enabled;$("joinArenaForm").querySelector("button").disabled=!enabled;if(!enabled&&!state)note("Sign in and connect to play with friends.");}
  onAccessChanged(({status:access,user})=>{
    const account=access==="user"?user.uid:null;
    if(account===uid){availability();return;}
    closeRoom();uid=account;availability();
    if(account){let saved;try{saved=JSON.parse(localStorage.getItem(cacheKey(account)));}catch{}if(saved&&/^[A-Z2-9]{6}$/.test(saved.code))void connect(saved);}
  });
  window.addEventListener("online",availability);window.addEventListener("offline",availability);
}
