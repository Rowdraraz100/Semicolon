import { ARTICLE_LIMITS, BLOCK_TYPES, decodeArticle, renderArticle, sanitizeRichHTML } from "../core/article.js";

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
    let urlInput;
    if (media) {
      const url = field(type === "image" ? "Image URL (https://)" : "Video URL (https://)", "article-block-url", data.url, ARTICLE_LIMITS.url);
      url.lastElementChild.inputMode = "url";
      urlInput = url.lastElementChild; row.append(url);
      const upload = document.createElement("input"); upload.type = "file"; upload.accept = type === "image" ? "image/*" : "video/*"; upload.className = "article-media-upload"; upload.setAttribute("aria-label", `Upload ${type} file`);
      upload.onchange = () => {
        const file = upload.files?.[0]; if (!file) return;
        if (!file.type.startsWith(`${type}/`)) { alert(`Choose a valid ${type} file.`); upload.value = ""; return; }
        const limit = 2 * 1024 * 1024;
        if (file.size > limit) { alert("Choose a media file smaller than 2 MB. Larger video files can use a direct HTTPS media URL."); upload.value = ""; return; }
        const reader = new FileReader(); reader.onload = () => { urlInput.value = String(reader.result); urlInput.dispatchEvent(new Event("input", { bubbles: true })); upload.value = ""; }; reader.onerror = () => alert("Could not read this media file."); reader.readAsDataURL(file);
      };
      row.append(field("Upload a file, or paste a hosted HTTPS URL", "article-block-upload-label", "", 1).appendChild(upload).parentElement);
      const mediaPreview = document.createElement("div"); mediaPreview.className = "article-media-inline-preview"; row.append(mediaPreview);
      const drawMedia = () => {
        mediaPreview.replaceChildren(); const value = urlInput.value.trim();
        if (type === "image" && (/^https:\/\//i.test(value) || /^data:image\//i.test(value))) { const img = document.createElement("img"); img.src = value; img.alt = data.text || "Image preview"; mediaPreview.append(img); }
        if (type === "video" && (/^https:\/\//i.test(value) || /^data:video\//i.test(value))) {
          let parsed; try { parsed = new URL(value); } catch { parsed = null; }
          const videoId = parsed?.hostname === "youtu.be" ? parsed.pathname.slice(1) : parsed?.hostname.endsWith("youtube.com") ? parsed.searchParams.get("v") : null;
          if (videoId) { const frame = document.createElement("iframe"); frame.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}`; frame.title = data.text || "Video preview"; frame.allowFullscreen = true; mediaPreview.append(frame); }
          else { const video = document.createElement("video"); video.src = value; video.controls = true; video.preload = "metadata"; mediaPreview.append(video); }
        }
      };
      urlInput.addEventListener("input", drawMedia);
      drawMedia();
    }
    const labels = { paragraph: "Text", heading: "Heading", list: "One item per line", code: "Code", image: "Image description (alt text)", video: "Link label (optional)" };
    if (["formatted", "table", "quote", "callout"].includes(type)) {
      const controls = document.createElement("div"); controls.className = "article-rich-tools";
      const initial = data.text || (type === "table" ? "<table><tbody><tr><td>Heading</td><td>Heading</td></tr><tr><td>Value</td><td>Value</td></tr></tbody></table>" : "");
      const rich = document.createElement("div"); rich.className = `article-rich-editor rich-${type}`; rich.contentEditable = "true"; rich.dataset.formatEditor = ""; rich.setAttribute("role", "textbox"); rich.setAttribute("aria-multiline", "true"); rich.innerHTML = sanitizeRichHTML(initial);
      let savedRange = null;
      const remember = () => { const selection = getSelection(), range = selection?.rangeCount ? selection.getRangeAt(0) : null; if (range && rich.contains(range.commonAncestorContainer)) savedRange = range.cloneRange(); };
      rich.addEventListener("mouseup", remember); rich.addEventListener("keyup", remember);
      controls.addEventListener("mousedown", event => { remember(); if (event.target.closest("button")) event.preventDefault(); });
      const family = document.createElement("select"); family.setAttribute("aria-label", "Font family"); [["Arial, sans-serif", "Arial"], ["Georgia, serif", "Georgia"], ["Verdana, sans-serif", "Verdana"], ["Courier New, monospace", "Courier New"], ["Nunito, sans-serif", "Nunito"]].forEach(([v, label]) => family.add(new Option(label, v)));
      const size = document.createElement("select"); size.setAttribute("aria-label", "Font size"); [12, 14, 16, 18, 20, 22, 24, 28, 32, 36, 40, 44, 48].forEach(n => size.add(new Option(`${n}px`, `${n}px`)));
      const color = document.createElement("input"); color.type = "color"; color.value = "#24221f"; color.setAttribute("aria-label", "Text color");
      for (const [label, command] of [["• List", "insertUnorderedList"], ["1. List", "insertOrderedList"], ["Quote", "formatBlock"]]) {
        const button = action(label, () => { rich.focus(); if (command === "formatBlock") document.execCommand(command, false, "blockquote"); else document.execCommand(command, false); rich.dispatchEvent(new Event("input", { bubbles: true })); });
        controls.append(button);
      }
      const highlight = action("Highlight", () => { const selection = getSelection(), range = selection?.rangeCount && rich.contains(selection.getRangeAt(0).commonAncestorContainer) ? selection.getRangeAt(0) : savedRange; if (!range || !rich.contains(range.commonAncestorContainer) || range.collapsed) return; const mark = document.createElement("mark"); try { range.surroundContents(mark); } catch { mark.append(range.extractContents()); range.insertNode(mark); } rich.dispatchEvent(new Event("input", { bubbles: true })); }); controls.append(highlight);
      const insertTable = action("Table", () => { rich.focus(); document.execCommand("insertHTML", false, "<table><tbody><tr><td>Heading</td><td>Heading</td></tr><tr><td>Value</td><td>Value</td></tr></tbody></table>"); rich.dispatchEvent(new Event("input", { bubbles: true })); }); controls.append(insertTable);
      const linkButton = action("Link", () => { const href = prompt("Paste an HTTPS link"); if (!href || !/^https:\/\//i.test(href)) return; const selection = getSelection(), range = selection?.rangeCount ? selection.getRangeAt(0) : savedRange; if (!range || !rich.contains(range.commonAncestorContainer)) return; const anchor = document.createElement("a"); anchor.href = href; try { range.surroundContents(anchor); } catch { anchor.append(range.extractContents()); range.insertNode(anchor); } rich.dispatchEvent(new Event("input", { bubbles: true })); }); controls.append(linkButton);
      const apply = (label, command, value) => { const button = action(label, () => {
        const selection = getSelection(), liveRange = selection?.rangeCount ? selection.getRangeAt(0) : null;
        const range = liveRange && rich.contains(liveRange.commonAncestorContainer) ? liveRange : savedRange;
        if (!range || !rich.contains(range.commonAncestorContainer) || (selection?.isCollapsed && !savedRange)) return;
        const span = document.createElement("span"); span.style.setProperty(command, value());
        try { range.surroundContents(span); } catch { span.append(range.extractContents()); range.insertNode(span); }
        selection.removeAllRanges(); const next = document.createRange(); next.selectNodeContents(span); selection.addRange(next); rich.dispatchEvent(new Event("input", { bubbles: true }));
      }); controls.append(button); };
      apply("B", "font-weight", () => "800"); apply("I", "font-style", () => "italic");
      const highlight = action("Highlight", () => { const selection = getSelection(); if (!selection?.rangeCount || selection.isCollapsed || !rich.contains(selection.getRangeAt(0).commonAncestorContainer)) return; const mark = document.createElement("mark"); try { selection.getRangeAt(0).surroundContents(mark); } catch { mark.append(selection.getRangeAt(0).extractContents()); selection.getRangeAt(0).insertNode(mark); } rich.dispatchEvent(new Event("input", { bubbles: true })); }); controls.append(highlight);
      const styleControl = (control, property) => { control.onchange = () => {
        const selection = getSelection(), liveRange = selection?.rangeCount ? selection.getRangeAt(0) : null, range = liveRange && rich.contains(liveRange.commonAncestorContainer) ? liveRange : savedRange; if (!range || !rich.contains(range.commonAncestorContainer) || (selection?.isCollapsed && !savedRange)) return;
        const span = document.createElement("span"); span.style.setProperty(property, control.value); try { range.surroundContents(span); } catch { span.append(range.extractContents()); range.insertNode(span); } rich.dispatchEvent(new Event("input", { bubbles: true }));
      }; };
      styleControl(family, "font-family"); styleControl(size, "font-size"); styleControl(color, "color");
      controls.prepend(family, size, color);
      rich.oninput = () => { rich.dataset.changed = "1"; drawPreview(); };
      row.append(controls, rich);
    } else row.append(field(labels[type], "article-block-text", data.text, media ? 220 : ARTICLE_LIMITS.text, !media && type !== "heading"));
    list.append(row);
    update();
    if (focus) row.querySelector("input,textarea").focus();
  }

  function read({ optional = false } = {}) {
    const blocks = Array.from(list.children, row => {
      const type = row.dataset.blockType;
      const rich = row.querySelector("[data-format-editor]");
      const raw = rich ? sanitizeRichHTML(rich.innerHTML) : row.querySelector(".article-block-text").value;
      const url = row.querySelector(".article-block-url");
      return { type, text: type === "code" ? raw.trimEnd() : raw.trim(), ...(url ? { url: url.value.trim() } : {}) };
    });
    if (!blocks.length && optional) return undefined;
    const value = JSON.stringify(blocks);
    if (!decodeArticle(value)) throw new Error(value.length > ARTICLE_LIMITS.payload
      ? `${label} is too long. Shorten a few blocks before saving.`
      : `${label}: complete each block and use a hosted media URL or upload a valid image or video file.`);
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
  list.addEventListener("input", drawPreview);
  box.append(legend, list, tools, preview);
  initial.forEach(block => add(block.type, block));
  return { box, read };
}
