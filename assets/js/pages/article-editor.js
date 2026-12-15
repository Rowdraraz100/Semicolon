import { ARTICLE_LIMITS, BLOCK_TYPES, decodeArticle, renderArticle } from "../core/article.js";

export function articleEditor(initial = [], label = "Article") {
  const box = document.createElement("fieldset");
  box.className = "article-editor";
  const legend = document.createElement("legend");
  legend.textContent = label;
  const list = document.createElement("div");
  const tools = document.createElement("div");
  tools.className = "article-editor-tools";
  const select = document.createElement("select");
  select.setAttribute("aria-label", "Block type");
  select.append(...Object.entries(BLOCK_TYPES).map(([value, name]) => new Option(name, value)));
  const preview = document.createElement("details");
  const summary = document.createElement("summary");
  summary.textContent = "Preview";
  const output = document.createElement("div");
  output.className = "prose article-preview";
  preview.append(summary, output);

  function action(title, run) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "admin-action";
    button.textContent = title;
    button.onclick = run;
    return button;
  }

  function field(title, className, value, max, multiline = false) {
    const label = document.createElement("label");
    const input = document.createElement(multiline ? "textarea" : "input");
    label.textContent = title;
    input.className = className;
    input.value = value || "";
    input.maxLength = max;
    if (multiline) input.rows = 3;
    label.append(input);
    return label;
  }

  function add(type, data = {}, focus = false) {
    const row = document.createElement("div");
    row.className = "article-editor-block";
    row.dataset.blockType = type;
    const header = document.createElement("div"), name = document.createElement("strong");
    header.className = "article-block-bar";
    name.textContent = BLOCK_TYPES[type];
    const moveFocus = button => (button.disabled ? row.querySelector("input,textarea") : button).focus();
    const up = action("↑", () => { list.insertBefore(row, row.previousElementSibling); update(); moveFocus(up); });
    const down = action("↓", () => { list.insertBefore(row.nextElementSibling, row); update(); moveFocus(down); });
    const remove = action("Remove", () => { row.remove(); update(); select.focus(); });
    up.setAttribute("aria-label", `Move ${name.textContent} block up`);
    down.setAttribute("aria-label", `Move ${name.textContent} block down`);
    header.append(name, up, down, remove);
    row.append(header);
    const media = type === "image" || type === "video";
    if (media) {
      const url = field(type === "image" ? "Image URL (https://)" : "Video URL (https://)", "article-block-url", data.url, ARTICLE_LIMITS.url);
      url.lastElementChild.inputMode = "url";
      row.append(url);
    }
    const labels = { paragraph: "Text", heading: "Heading", list: "One item per line", code: "Code", image: "Image description (alt text)", video: "Link label (optional)" };
    row.append(field(labels[type], "article-block-text", data.text, media ? 220 : ARTICLE_LIMITS.text, !media && type !== "heading"));
    list.append(row);
    update();
    if (focus) row.querySelector("input,textarea").focus();
  }

  function read({ optional = false } = {}) {
    const blocks = Array.from(list.children, row => {
      const type = row.dataset.blockType;
      const raw = row.querySelector(".article-block-text").value;
      const url = row.querySelector(".article-block-url");
      return { type, text: type === "code" ? raw.trimEnd() : raw.trim(), ...(url ? { url: url.value.trim() } : {}) };
    });
    if (!blocks.length && optional) return undefined;
    const value = JSON.stringify(blocks);
    if (!decodeArticle(value)) throw new Error(value.length > ARTICLE_LIMITS.payload
      ? `${label} is too long. Shorten a few blocks before saving.`
      : `${label}: complete each block and use HTTPS links for images and videos.`);
    return value;
  }

  function drawPreview() {
    if (!preview.open) return;
    try {
      const blocks = decodeArticle(read({ optional: true }));
      output.innerHTML = blocks ? renderArticle(blocks) : "";
      if (!blocks) output.textContent = "Add a block to preview the article.";
    } catch (error) { output.textContent = error.message; }
  }

  function update() {
    [...list.children].forEach((row, i, rows) => {
      const [up, down] = row.querySelectorAll(".article-block-bar button");
      up.disabled = i === 0;
      down.disabled = i === rows.length - 1;
    });
    addBlock.disabled = list.children.length >= ARTICLE_LIMITS.blocks;
    drawPreview();
  }

  const addBlock = action("+ Add block", () => add(select.value, {}, true));
  tools.append(select, addBlock);
  preview.addEventListener("toggle", drawPreview);
  list.addEventListener("change", drawPreview);
  box.append(legend, list, tools, preview);
  initial.forEach(block => add(block.type, block));
  return { box, read };
}
