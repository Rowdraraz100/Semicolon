export const escapeMarkup = value => String(value ?? "").replace(/[&<>"']/g, char =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]
);

export const BLOCK_TYPES = {
  paragraph: "Text", heading: "Heading", list: "Bulleted list", code: "Code",
  image: "Image", video: "Video link"
};
export const ARTICLE_LIMITS = { blocks: 60, text: 6000, url: 2048, payload: 60000 };

function mediaURL(value) {
  if (typeof value !== "string" || value.length > ARTICLE_LIMITS.url) return "";
  try {
    const url = new URL(value.trim());
    return url.protocol === "https:" && !url.username && !url.password ? url.href : "";
  } catch { return ""; }
}

function validBlock(block) {
  if (!block || !Object.hasOwn(BLOCK_TYPES, block.type) || typeof block.text !== "string") return false;
  if (block.type === "image" || block.type === "video") return !!mediaURL(block.url) && block.text.length <= 220;
  return !!block.text.trim() && block.text.length <= ARTICLE_LIMITS.text;
}

export function decodeArticle(value) {
  if (typeof value !== "string" || value.length > ARTICLE_LIMITS.payload) return null;
  try {
    const blocks = JSON.parse(value);
    return Array.isArray(blocks) && blocks.length > 0 && blocks.length <= ARTICLE_LIMITS.blocks && blocks.every(validBlock) ? blocks : null;
  } catch { return null; }
}

export function articleText(blocks) {
  return blocks.map(block => block.text).join(" ");
}

export function renderArticle(blocks) {
  return blocks.filter(validBlock).map(({ type, text, url }) => {
    const value = escapeMarkup(text);
    if (type === "heading") return `<h3>${value}</h3>`;
    if (type === "list") return `<ul>${text.split(/\n/).filter(line => line.trim()).map(line => `<li>${escapeMarkup(line.trim())}</li>`).join("")}</ul>`;
    if (type === "code") return `<pre><code>${value}</code></pre>`;
    if (type === "image") return `<figure><img src="${escapeMarkup(mediaURL(url))}" alt="${value}" loading="lazy" decoding="async" referrerpolicy="no-referrer"></figure>`;
    if (type === "video") return `<a class="article-video" href="${escapeMarkup(mediaURL(url))}" target="_blank" rel="noopener noreferrer"><span aria-hidden="true">▶</span> ${value || "Watch video"}</a>`;
    return `<p>${value}</p>`;
  }).join("");
}
