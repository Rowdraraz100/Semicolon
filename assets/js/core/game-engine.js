import { normalizeGameQuestion } from "./game-rules.js";

const el = (tag, className, value) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (value != null) node.textContent = value;
  return node;
};
const button = (label, className = "game-choice") => { const node = el("button", className, label); node.type = "button"; return node; };
const shuffle = values => {
  const copy = [...values];
  for (let i = copy.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [copy[i], copy[j]] = [copy[j], copy[i]]; }
  return copy;
};

// Mount a question in a normal lesson, a standalone game, or an admin preview.
// Answer values use stable original indices, regardless of display shuffling.
export function mountGameQuestion(host, raw, onChange = () => {}) {
  const q = normalizeGameQuestion(raw?.kind === "mc" && raw.correct == null ? { ...raw, correct: 0 } : raw);
  host.replaceChildren();
  if (!q) {
    host.append(el("p", "play-muted", "This activity is not configured yet."));
    return { answer: () => null, complete: () => false, lock: () => {} };
  }
  host.classList.add("game-question");
  host.append(el("h3", "game-prompt", q.prompt));
  let answer = null, complete = () => answer !== null, locked = false;
  const change = value => { answer = value; onChange(complete()); };
  if (q.kind === "mc") {
    const grid = el("div", "game-options");
    shuffle(q.options.map((_, i) => i)).forEach(i => {
      const choice = button(q.options[i]); choice.setAttribute("aria-pressed", "false");
      choice.onclick = () => {
        if (locked) return;
        for (const b of grid.children) b.setAttribute("aria-pressed", String(b === choice));
        change(i);
      };
      grid.append(choice);
    });
    host.append(grid);
  } else if (q.kind === "blank") {
    const label = el("label", "upgrade-field", "Your answer"), input = el("input", "game-blank");
    input.type = "text"; input.autocomplete = "off"; input.maxLength = 300;
    label.append(input); host.append(label);
    input.oninput = () => change(input.value.trim() || null);
  } else if (q.kind === "order") {
    const order = [], source = el("div", "game-pieces"), selected = el("div", "game-sequence");
    const hint = el("p", "play-muted", "Tap or drag the pieces into the correct order. Tap a selected piece to remove it.");
    const reset = button("Reset", "game-reset");
    complete = () => order.length === q.items.length;
    function draw() {
      source.replaceChildren(...pool.filter(i => !order.includes(i)).map(i => {
        const tile = button(q.items[i], "game-piece");
        tile.disabled = locked; tile.draggable = !locked;
        tile.onclick = () => add(i);
        tile.ondragstart = event => event.dataTransfer.setData("text/plain", String(i));
        return tile;
      }));
      selected.replaceChildren(...order.map((i, position) => {
        const tile = button((position + 1) + ". " + q.items[i], "game-piece chosen");
        tile.disabled = locked; tile.onclick = () => { if (!locked) { order.splice(position, 1); draw(); } }; return tile;
      }));
      if (!order.length) selected.append(el("span", "play-muted", "Build your sequence here"));
      change([...order]);
    }
    function add(i) { if (!locked && pool.includes(i) && !order.includes(i)) { order.push(i); draw(); } }
    const pool = shuffle(q.items.map((_, i) => i));
    selected.ondragover = event => event.preventDefault();
    selected.ondrop = event => { event.preventDefault(); add(Number(event.dataTransfer.getData("text/plain"))); };
    reset.onclick = () => { if (!locked) { order.length = 0; draw(); } };
    host.append(hint, source, selected, reset); draw();
  } else if (q.kind === "match") {
    const matches = Array(q.pairs.length).fill(null), rightOrder = shuffle(q.pairs.map((_, i) => i));
    const columns = el("div", "game-match"), left = el("div", "game-options"), right = el("div", "game-options");
    const hint = el("p", "play-muted", "Pick an item on the left, then its match on the right. You can also drag.");
    const reset = button("Reset", "game-reset");
    let focus = null;
    complete = () => matches.every(value => value !== null);
    function pair(i) {
      if (locked || focus === null) return;
      const previous = matches.indexOf(i);
      if (previous >= 0) matches[previous] = null;
      matches[focus] = i; focus = null; draw();
    }
    function draw() {
      left.replaceChildren(...q.pairs.map((item, i) => {
        const tile = button(item.left + (matches[i] !== null ? " · " + (i + 1) : ""));
        tile.setAttribute("aria-pressed", String(focus === i)); tile.classList.toggle("matched", matches[i] !== null);
        tile.disabled = locked; tile.draggable = !locked;
        tile.onclick = () => { if (!locked) { focus = i; draw(); } };
        tile.ondragstart = event => { focus = i; event.dataTransfer.setData("text/plain", String(i)); };
        return tile;
      }));
      right.replaceChildren(...rightOrder.map(i => {
        const previous = matches.indexOf(i), tile = button(q.pairs[i].right + (previous >= 0 ? " · " + (previous + 1) : ""));
        tile.classList.toggle("matched", previous >= 0); tile.disabled = locked;
        tile.onclick = () => pair(i);
        tile.ondragover = event => event.preventDefault();
        tile.ondrop = event => { event.preventDefault(); const value = Number(event.dataTransfer.getData("text/plain")); if (Number.isInteger(value) && value >= 0 && value < matches.length) { focus = value; pair(i); } };
        return tile;
      }));
      change([...matches]);
    }
    reset.onclick = () => { if (!locked) { matches.fill(null); focus = null; draw(); } };
    columns.append(left, right); host.append(hint, columns, reset); draw();
  } else {
    const cards = shuffle(q.pairs.flatMap((pair, index) => [{ index, side: "left", text: pair.left }, { index, side: "right", text: pair.right }]));
    const matched = new Set(), open = [], grid = el("div", "game-memory"), status = el("p", "game-memory-status", "Flip two cards to find a match.");
    status.setAttribute("aria-live", "polite");
    complete = () => matched.size === q.pairs.length;
    let busy = false;
    function draw() {
      grid.replaceChildren(...cards.map((card, i) => {
        const visible = open.includes(i) || matched.has(card.index), tile = button(visible ? card.text : "✦", "memory-tile");
        tile.classList.toggle("flipped", visible); tile.classList.toggle("matched", matched.has(card.index));
        tile.disabled = locked || busy || matched.has(card.index) || open.includes(i);
        tile.setAttribute("aria-label", visible ? card.text : "Flip card " + (i + 1));
        tile.onclick = () => {
          if (busy || locked) return;
          open.push(i);
          if (open.length === 2) {
            const [a, b] = open.map(index => cards[index]);
            if (a.index === b.index && a.side !== b.side) {
              matched.add(a.index); open.length = 0;
              status.textContent = matched.size + " / " + q.pairs.length + " pairs matched!";
              change([...matched]);
            } else {
              busy = true; status.textContent = "Try another pair.";
              setTimeout(() => { open.length = 0; busy = false; if (host.isConnected) draw(); }, 700);
            }
          }
          draw();
        };
        return tile;
      }));
    }
    host.append(status, grid); draw();
  }
  return {
    answer: () => answer,
    complete,
    lock() { locked = true; host.querySelectorAll("button,input").forEach(control => { control.disabled = true; control.draggable = false; }); }
  };
}
