// Small, keyboard-operable simulations. All computation runs locally.
const LABS = [
  ["physics", "⚛️", "Physics", "Launch a projectile and investigate motion."],
  ["math", "📐", "Math", "Move the sliders to explore a linear graph."],
  ["chemistry", "🧪", "Chemistry", "Explore the pH scale using a virtual indicator."],
  ["excel", "📊", "Spreadsheet", "Edit cells and see formulas recalculate."],
  ["typing", "⌨️", "Typing", "Measure accuracy as you type a short passage."],
  ["ai", "🧠", "AI", "Explore how nearest-neighbour classification works."],
  ["code", "💻", "Code visualizer", "Step through a loop and watch its variables."]
];
const $ = (root, id) => root.querySelector("#" + id);
const esc = value => String(value ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const readout = (label, value) => '<div><small>' + esc(label) + '</small><b>' + esc(value) + '</b></div>';
const range = (id, text, min, max, value, step = 1) => '<label for="' + id + '">' + text + ' <output id="' + id + 'Out"></output><input id="' + id + '" type="range" min="' + min + '" max="' + max + '" value="' + value + '" step="' + step + '"></label>';
const svg = (label, inside) => '<svg viewBox="0 0 360 240" role="img" aria-label="' + esc(label) + '">' + inside + '</svg>';
function physics(host) {
  host.innerHTML = '<div class="play-split"><div class="lab-visual" id="physicsGraph"></div><div class="lab-controls">' +
    range("speed", "Launch speed (m/s)", 5, 30, 18) + range("angle", "Launch angle (°)", 10, 80, 45) + range("gravity", "Gravity (m/s²)", 2, 16, 9.8, .1) +
    '<div class="lab-readouts" id="physicsStats"></div><button class="btn yellow" type="button" id="launch">Launch projectile</button><p class="play-muted">This ideal model ignores air resistance. Try changing the angle while keeping speed fixed.</p></div></div>';
  let frame, fraction = 1;
  const draw = () => {
    const speed = +$(host,"speed").value, angle = +$(host,"angle").value, gravity = +$(host,"gravity").value;
    $(host,"speedOut").textContent = speed; $(host,"angleOut").textContent = angle; $(host,"gravityOut").textContent = gravity.toFixed(1);
    const radians = angle * Math.PI / 180, time = 2 * speed * Math.sin(radians) / gravity, distance = speed * Math.cos(radians) * time, height = (speed * Math.sin(radians)) ** 2 / (2 * gravity);
    const scale = Math.min(300 / Math.max(distance, 1), 165 / Math.max(height, 1));
    const point = f => { const t = time * f; return [27 + speed * Math.cos(radians) * t * scale, 208 - (speed * Math.sin(radians) * t - .5 * gravity * t * t) * scale]; };
    const path = Array.from({ length: 41 }, (_, i) => point(i / 40).join(",")).join(" ");
    const [x,y] = point(fraction);
    $(host,"physicsGraph").innerHTML = svg("Projectile trajectory", '<path d="M27 15V208H345" fill="none" stroke="currentColor" opacity=".55" stroke-width="1.5"/><path d="M27 208H345" stroke="#32a585" stroke-width="4"/><polyline points="' + path + '" fill="none" stroke="#7b4fd6" stroke-width="2.5" stroke-dasharray="5 5"/><circle cx="' + x + '" cy="' + y + '" r="9" fill="#f9a912" stroke="#23232b" stroke-width="2"/><text x="30" y="229" font-size="11" fill="currentColor">0 m</text><text x="338" y="229" text-anchor="end" font-size="11" fill="currentColor">' + distance.toFixed(1) + ' m</text>');
    $(host,"physicsStats").innerHTML = readout("Flight time",time.toFixed(2)+" s")+readout("Range",distance.toFixed(1)+" m")+readout("Max height",height.toFixed(1)+" m");
  };
  host.querySelectorAll("input").forEach(input => input.oninput = () => { cancelAnimationFrame(frame); fraction = 1; draw(); });
  $(host,"launch").onclick = () => { cancelAnimationFrame(frame); const start = performance.now(); const tick = now => { fraction = Math.min(1,(now-start)/1400); draw(); if (fraction<1) frame=requestAnimationFrame(tick); }; frame=requestAnimationFrame(tick); };
  draw(); return () => cancelAnimationFrame(frame);
}
function math(host) {
  host.innerHTML = '<div class="play-split"><div class="lab-visual" id="mathGraph"></div><div class="lab-controls">' + range("slope","Slope m",-2,2,1,.25) + range("intercept","Intercept b",-4,4,1,.5) + range("mathX","Point x",-4,4,2,.5) + '<div class="lab-readouts" id="mathStats"></div><p class="play-muted">Change the slope or intercept to see how a straight line moves. A negative slope descends from left to right.</p></div></div>';
  function draw() {
    const m=+$(host,"slope").value,b=+$(host,"intercept").value,x=+$(host,"mathX").value,y=m*x+b;
    $(host,"slopeOut").textContent=m; $(host,"interceptOut").textContent=b; $(host,"mathXOut").textContent=x;
    const toX=v=>180+v*27, toY=v=>120-v*10;
    const grid = Array.from({length:11},(_,i)=>'<path d="M'+toX(i-5)+' 14V226 M37 '+toY(i-5)+' H323" stroke="currentColor" opacity=".12"/>').join("");
    $(host,"mathGraph").innerHTML=svg("Graph of y = m x + b",'<defs><clipPath id="math-clip"><rect x="37" y="14" width="286" height="212"/></clipPath></defs>'+grid+'<path d="M37 120H323 M180 14V226" stroke="currentColor" stroke-width="2"/><g clip-path="url(#math-clip)"><path d="M'+toX(-5.3)+' '+toY(m*-5.3+b)+' L'+toX(5.3)+' '+toY(m*5.3+b)+'" stroke="#7b4fd6" stroke-width="3.5"/><circle cx="'+toX(x)+'" cy="'+toY(y)+'" r="7" fill="#f9a912" stroke="#23232b" stroke-width="2"/></g><text x="324" y="114" fill="currentColor" font-size="12">x</text><text x="188" y="21" fill="currentColor" font-size="12">y</text>');
    $(host,"mathStats").innerHTML=readout("Equation","y = "+m+"x "+(b>=0?"+ ":"− ")+Math.abs(b))+readout("Point","("+x+", "+y.toFixed(2)+")");
  }
  host.querySelectorAll("input").forEach(input=>input.oninput=draw); draw();
}
function chemistry(host) {
  host.innerHTML='<div class="play-split"><div class="lab-visual" id="phGraph"></div><div class="lab-controls">'+range("ph","Virtual solution pH",0,14,7,.1)+'<div class="lab-readouts" id="phStats"></div><p class="play-muted">Values below 7 are acidic, around 7 neutral, and above 7 basic at ordinary room temperature. This is a simplified colour-indicator model, not a mixing experiment.</p></div></div>';
  function draw(){
    const value=+$(host,"ph").value; $(host,"phOut").textContent=value.toFixed(1);
    const colors=["#d94460","#f48440","#f9c74f","#6cc66f","#2faeb1","#5485d1","#7954b1"],color=colors[Math.min(6,Math.floor(value/2.01))];
    $(host,"phGraph").innerHTML=svg("Virtual pH indicator",'<path d="M125 28H235 M139 28V175Q139 199 180 201Q221 199 221 175V28" fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="round"/><path d="M141 91Q180 101 219 91V175Q219 195 180 197Q141 195 141 175Z" fill="'+color+'" opacity=".78"/><g>'+colors.map((c,i)=>'<rect x="'+(30+i*43)+'" y="217" width="43" height="12" rx="2" fill="'+c+'"/>').join("")+'</g><path d="M'+(30+value/14*301)+' 213v19" stroke="currentColor" stroke-width="3"/>');
    $(host,"phStats").innerHTML=readout("Classification",value<6.9?"Acidic":value>7.1?"Basic":"Near neutral")+readout("pH",value.toFixed(1));
  }
  $(host,"ph").oninput=draw; draw();
}
function spreadsheet(host) {
  host.innerHTML='<div class="play-split"><div class="lab-visual"><table class="lab-spreadsheet"><caption>Editable column A</caption><thead><tr><th scope="col">Row</th><th scope="col">A</th></tr></thead><tbody>'+[12,18,24,6].map((n,i)=>'<tr><th scope="row">'+(i+1)+'</th><td><input type="number" value="'+n+'" aria-label="Cell A'+(i+1)+'"></td></tr>').join("")+'</tbody></table></div><div class="lab-controls"><label class="upgrade-field">Formula<select id="sheetFormula"><option>SUM</option><option>AVERAGE</option><option>MAX</option><option>MIN</option><option>COUNT</option></select></label><div class="lab-readouts" id="sheetResult"></div><p class="play-muted">Edit any cell to recalculate the result instantly. Empty cells are ignored.</p></div></div>';
  function draw(){
    const values=[...host.querySelectorAll("input")].filter(i=>i.value.trim()!==""&&Number.isFinite(+i.value)).map(i=>+i.value),formula=$(host,"sheetFormula").value,sum=values.reduce((a,b)=>a+b,0);
    const value={SUM:sum,AVERAGE:values.length?sum/values.length:0,MAX:values.length?Math.max(...values):0,MIN:values.length?Math.min(...values):0,COUNT:values.length}[formula];
    $(host,"sheetResult").innerHTML=readout("Expression","="+formula+"(A1:A4)")+readout("Result",Number(value.toFixed(3)));
  }
  host.querySelectorAll("input,select").forEach(input=>input.oninput=draw);draw();
}
function typing(host){
  const passages={en:"Small steps make big progress. Practice every day and learn something new.",bn:"প্রতিদিন অল্প অল্প করে শেখো। নতুন কিছু জানার আনন্দকে উপভোগ করো।"};
  host.innerHTML='<div class="lab-controls"><label class="upgrade-field">Language<select id="typingLanguage"><option value="en">English</option><option value="bn">বাংলা</option></select></label><div class="lab-target" id="typingTarget" data-no-i18n></div><label class="upgrade-field">Type the passage<textarea id="typingInput" spellcheck="false" autocomplete="off" rows="3" maxlength="400"></textarea></label><div class="lab-readouts" id="typingStats"></div><button type="button" class="btn ghost" id="typingReset">Reset challenge</button></div>';
  let started=0, ended=0, timer=0;
  const target=()=>passages[$(host,"typingLanguage").value];
  function draw(){
    const text=$(host,"typingInput").value, expected=target();
    const correct=[...text].filter((c,i)=>c===[...expected][i]).length, count=[...text].length;
    const seconds=started?Math.max(1,((ended||Date.now())-started)/1000):0;
    $(host,"typingTarget").innerHTML=[...expected].map((c,i)=>'<span class="'+(i<count?c===[...text][i]?"typed-ok":"typed-no":"")+'">'+esc(c)+'</span>').join("");
    $(host,"typingStats").innerHTML=readout("Accuracy",count?Math.round(correct/count*100)+"%":"—")+readout("Estimated WPM",seconds?Math.round(correct/5*60/seconds):0)+readout("Time",Math.floor(seconds)+" s");
  }
  function reset(){ clearInterval(timer); started=ended=0; $(host,"typingInput").value=""; $(host,"typingInput").disabled=false; draw(); }
  $(host,"typingInput").oninput=()=>{ if(!started){started=Date.now();timer=setInterval(draw,500);} if($(host,"typingInput").value===target()){ended=Date.now();clearInterval(timer);$(host,"typingInput").disabled=true;} draw(); };
  $(host,"typingReset").onclick=reset; $(host,"typingLanguage").onchange=reset; draw();return()=>clearInterval(timer);
}
function ai(host){
  const points=[{x:1,y:2,c:"A"},{x:2,y:4,c:"A"},{x:3,y:2,c:"A"},{x:4,y:3,c:"A"},{x:6,y:6,c:"B"},{x:7,y:4,c:"B"},{x:8,y:7,c:"B"},{x:9,y:5,c:"B"}];
  host.innerHTML='<div class="play-split"><div id="aiPlot" class="lab-visual"></div><div class="lab-controls">'+range("aiX","Feature X",0,10,5,.5)+range("aiY","Feature Y",0,8,4,.5)+range("aiK","Neighbours (k)",1,7,3,2)+'<div class="lab-readouts" id="aiStats"></div><p class="play-muted">The model predicts the class of the yellow point by voting among its nearest examples. Move the point or change k.</p></div></div>';
  function draw(){
    const x=+$(host,"aiX").value,y=+$(host,"aiY").value,k=+$(host,"aiK").value;
    $(host,"aiXOut").textContent=x;$(host,"aiYOut").textContent=y;$(host,"aiKOut").textContent=k;
    const near=[...points].sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y)).slice(0,k);
    const a=near.filter(p=>p.c==="A").length,b=k-a,toX=v=>30+v*30,toY=v=>212-v*24;
    const lines=near.map(p=>'<path d="M'+toX(x)+' '+toY(y)+' L'+toX(p.x)+' '+toY(p.y)+'" stroke="#7b4fd6" stroke-dasharray="5 4"/>').join("");
    $(host,"aiPlot").innerHTML=svg("Nearest neighbours plot",'<path d="M30 17V212H340" fill="none" stroke="currentColor" stroke-width="1.5"/>'+lines+points.map(p=>p.c==="A"?'<circle cx="'+toX(p.x)+'" cy="'+toY(p.y)+'" r="8" fill="#66d9c4" stroke="#23232b" stroke-width="1.5"/>':'<rect x="'+(toX(p.x)-7)+'" y="'+(toY(p.y)-7)+'" width="14" height="14" rx="3" fill="#ec6289" stroke="#23232b" stroke-width="1.5"/>').join("")+'<circle cx="'+toX(x)+'" cy="'+toY(y)+'" r="9" fill="#f9a912" stroke="#23232b" stroke-width="2.5"/><text x="34" y="232" font-size="12" fill="currentColor">● Class A · ■ Class B</text>');
    $(host,"aiStats").innerHTML=readout("Prediction",a>b?"Class A":"Class B")+readout("Votes",a+" A / "+b+" B");
  }
  host.querySelectorAll("input").forEach(i=>i.oninput=draw);draw();
}
function code(host){
  host.innerHTML='<div class="play-split"><div class="lab-controls"><label class="upgrade-field">Numbers (comma-separated)<input id="codeNumbers" value="2, 4, 6, 8" maxlength="80"></label><pre class="upgrade-output" id="codeTrace" data-no-i18n></pre><div class="upgrade-flex"><button class="btn yellow" type="button" id="codeNext">Next step</button><button class="btn ghost" type="button" id="codeReset">Reset</button></div></div><div class="lab-controls"><div class="lab-readouts" id="codeState"></div><div id="codeCells" class="game-pieces"></div><p class="play-muted">Watch the loop add one value to the accumulator each time.</p></div></div>';
  let values=[],position=0;
  const parse=()=>$(host,"codeNumbers").value.split(",").slice(0,8).map(v=>v.trim()).filter(v=>v&&Number.isFinite(+v)).map(Number);
  function draw(){
    const sum=values.slice(0,position).reduce((a,b)=>a+b,0);
    $(host,"codeTrace").textContent="total = 0\nfor n in ["+values.join(", ")+"]:\n    total += n"+(position>=values.length?"\nprint(total)  # "+sum:"\n# next n = "+values[position]);
    $(host,"codeState").innerHTML=readout("Iterations",position+" / "+values.length)+readout("total",sum);
    $(host,"codeCells").innerHTML=values.map((n,i)=>'<span class="game-piece'+(i<position?" chosen":"")+'">'+esc(n)+'</span>').join("");
    $(host,"codeNext").disabled=position>=values.length;
  }
  function reset(){values=parse();position=0;draw();}
  $(host,"codeNumbers").oninput=reset;$(host,"codeReset").onclick=reset;$(host,"codeNext").onclick=()=>{if(position<values.length)position++;draw();};reset();
}
export function setupVirtualLabs(root){
  const tabs=root.querySelector("#virtualLabTabs"), area=root.querySelector("#virtualLabBody");
  const handlers={physics,math,chemistry,excel:spreadsheet,typing,ai,code};
  let active="physics",cleanup;
  function select(id){
    cleanup?.();active=id;
    tabs.querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.lab===id)));
    const lab=LABS.find(l=>l[0]===id);
    area.innerHTML='<header class="play-heading"><h2>'+lab[1]+" "+lab[2]+'</h2><p>'+lab[3]+'</p></header><div class="play-card" id="virtualLabPanel"></div>';
    cleanup=handlers[id](area.querySelector("#virtualLabPanel"));
  }
  tabs.innerHTML=LABS.map(l=>'<button type="button" data-lab="'+l[0]+'" aria-pressed="false">'+l[1]+" "+l[2]+'</button>').join("");
  tabs.onclick=event=>{const button=event.target.closest("[data-lab]");if(button&&button.dataset.lab!==active)select(button.dataset.lab);};
  select(active);
  return { pause(){cleanup?.();}, resume(){select(active);} };
}
