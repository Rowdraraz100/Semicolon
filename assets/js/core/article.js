export const escapeMarkup = value => String(value ?? "").replace(/[&<>\"']/g, char =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]
);

export const BLOCK_TYPES = {
  paragraph: "Text", formatted: "Rich text", heading: "Heading", list: "Bulleted list", code: "Code",
  image: "Image", video: "Video", quote: "Quote", table: "Table", callout: "Callout box"
};
export const ARTICLE_LIMITS = { blocks: 120, text: 6000, url: 3000000, payload: 4000000 };

function mediaURL(value) {
  if (typeof value !== "string" || value.length > ARTICLE_LIMITS.url) return "";
  if (/^data:image\//i.test(value) || /^data:video\//i.test(value)) return value;
  try {
    const url = new URL(value.trim());
    return url.protocol === "https:" && !url.username && !url.password ? url.href : "";
  } catch { return ""; }
}

function validBlock(block) {
  if (!block || !Object.hasOwn(BLOCK_TYPES, block.type) || typeof block.text !== "string") return false;
  if (block.type === "image" || block.type === "video") return !!mediaURL(block.url) && block.text.length <= 220
    && (!/^data:/i.test(block.url) || (block.type === "image" ? /^data:image\//i.test(block.url) : /^data:video\//i.test(block.url)));
  return !!block.text.trim() && block.text.length <= ARTICLE_LIMITS.text;
}

export function sanitizeRichHTML(value) {
  if (typeof DOMParser === "undefined") return escapeMarkup(value);
  const parsed = new DOMParser().parseFromString(`<body>${value || ""}</body>`, "text/html");
  const allowed = new Set(["P", "H2", "H3", "STRONG", "B", "EM", "I", "U", "UL", "OL", "LI", "BLOCKQUOTE", "A", "BR", "SPAN", "MARK", "TABLE", "TBODY", "THEAD", "TR", "TD", "TH"]);
  const clean = node => [...node.childNodes].forEach(child => {
    if (child.nodeType !== 1) { if (child.nodeType !== 3) child.remove(); return; }
    if (!allowed.has(child.tagName)) { clean(child); child.replaceWith(...child.childNodes); return; }
    const href = child.tagName === "A" ? child.getAttribute("href") : "";
    const safe = [];
    if (child.tagName === "SPAN") for (const property of ["font-family", "font-size", "font-weight", "font-style", "color", "background-color"]) {
      const value = child.style.getPropertyValue(property).trim();
      if (property === "font-family" && /^(Arial|Georgia|Verdana|Courier New|Nunito)(, (sans-serif|serif|monospace))?$/i.test(value)) safe.push(`${property}:${value}`);
      if (property === "font-size" && /^(12|14|16|18|20|22|24|28|32|36|40|44|48)px$/.test(value)) safe.push(`${property}:${value}`);
      if (property === "font-weight" && /^(bold|600|700|800|900)$/i.test(value)) safe.push(`${property}:${value}`);
      if (property === "font-style" && /^(italic|normal)$/i.test(value)) safe.push(`${property}:${value}`);
      if ((property === "color" || property === "background-color") && /^#[0-9a-f]{6}$/i.test(value)) safe.push(`${property}:${value}`);
    }
    for (const attr of [...child.attributes]) child.removeAttribute(attr.name);
    if (child.tagName === "A" && href && /^https:\/\//i.test(href)) { child.setAttribute("href", href); child.setAttribute("target", "_blank"); child.setAttribute("rel", "noopener noreferrer"); }
    if (child.tagName === "SPAN" && safe.length) child.setAttribute("style", safe.join(";"));
    clean(child);
  });
  clean(parsed.body); return parsed.body.innerHTML;
}

export function decodeArticle(value) {
  if (typeof value !== "string" || value.length > ARTICLE_LIMITS.payload) return null;
  try {
    const blocks = JSON.parse(value);
    return Array.isArray(blocks) && blocks.length > 0 && blocks.length <= ARTICLE_LIMITS.blocks && blocks.every(validBlock) ? blocks : null;
  } catch { return null; }
}

export function articleText(blocks) {
  return blocks.map(block => block.type === "formatted" ? String(block.text).replace(/<[^>]*>/g, " ") : block.text).join(" ");
}

export function renderArticle(blocks) {
  return blocks.filter(validBlock).map(({ type, text, url }) => {
    const value = escapeMarkup(text);
    if (type === "heading") return `<h3>${value}</h3>`;
    if (type === "formatted") return `<div class="article-rich-text">${sanitizeRichHTML(text)}</div>`;
    if (type === "quote") return `<blockquote>${sanitizeRichHTML(text)}</blockquote>`;
    if (type === "callout") return `<aside class="article-callout">${sanitizeRichHTML(text)}</aside>`;
    if (type === "table") return `<div class="article-rich-text">${sanitizeRichHTML(text)}</div>`;
    if (type === "list") return `<ul>${text.split(/\n/).filter(line => line.trim()).map(line => `<li>${escapeMarkup(line.trim())}</li>`).join("")}</ul>`;
    if (type === "code") return `<pre><code>${value}</code></pre>`;
    if (type === "image") return `<figure><img src="${escapeMarkup(mediaURL(url))}" alt="${value}" loading="lazy" decoding="async" referrerpolicy="no-referrer"></figure>`;
    if (type === "video") {
      const safeURL = mediaURL(url); let parsed;
      try { parsed = new URL(safeURL); } catch { parsed = null; }
      const id = parsed?.hostname === "youtu.be" ? parsed.pathname.slice(1) : parsed?.hostname.endsWith("youtube.com") ? parsed.searchParams.get("v") : null;
      if (id) return `<div class="article-video-frame"><iframe src="https://www.youtube-nocookie.com/embed/${escapeMarkup(encodeURIComponent(id))}" title="${value || "Video"}" loading="lazy" allowfullscreen></iframe></div>`;
      return `<video class="article-video-player" controls preload="metadata" src="${escapeMarkup(safeURL)}" aria-label="${value || "Lesson video"}"></video>`;
    }
    return `<p>${value}</p>`;
  }).join("");
}
