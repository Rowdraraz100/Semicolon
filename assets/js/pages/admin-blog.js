import { localDay } from "../core/progress.js";
import { BLOG_TOPICS, blogPosts } from "../data/site-blog.js";
import { articleEditor } from "./article-editor.js";

export function initBlogEditor({ addOptions, button, courses, errorText, message, saveVersion, text }) {
  const $ = id => document.getElementById(id);
  const add = $("addBlogPost"), search = $("adminBlogSearch"), count = $("blogPostCount"), list = $("blogPostList");
  const dialog = $("blogPostDialog"), form = $("blogPostForm"), fields = $("blogPostFields");
  const close = $("closeBlogPost"), save = $("saveBlogPost");
  let records, editing, editRevision, article, generation = 0;
  addOptions(form.elements.topic, Object.entries(BLOG_TOPICS).map(([key, [, title]]) => [key, title]));

  function draw() {
    if (records === undefined) return;
    const posts = blogPosts(records);
    const query = search.value.trim().toLowerCase();
    const matching = posts.filter(post => `${post.title} ${post.excerpt} ${post.tag}`.toLowerCase().includes(query));
    count.textContent = `${matching.length}${query ? ` of ${posts.length}` : ""} ${posts.length === 1 ? "article" : "articles"}`;
    list.replaceChildren(...matching.map(post => {
      const row = document.createElement("li");
      const info = text("div", "", "admin-user-info");
      info.append(text("strong", post.title), text("small", `${post.tag} · ${post.date}`, "admin-status"));
      const edit = button("Edit", () => open(post));
      edit.setAttribute("aria-label", `Edit ${post.title}`);
      row.append(info, edit);
      return row;
    }));
    if (!matching.length) list.append(text("li", "No articles match your search."));
  }

  function open(post = null) {
    if (records === undefined || dialog.open) return;
    editing = post;
    editRevision = records?.[post?.id]?.revision || 0;
    form.reset();
    const options = courses().filter(course => !course.archived).map(course => [course.slug, course.name]);
    if (post?.course && !options.some(([slug]) => slug === post.course)) options.unshift([post.course, `${post.course} (unavailable)`]);
    addOptions(form.elements.course, [["", "No course"], ...options]);
    for (const key of ["title", "excerpt", "topic", "course"]) form.elements[key].value = post?.[key] ?? (key === "topic" ? "tips" : "");
    article = articleEditor(post?.blocks || [{ type: "paragraph", text: "" }]);
    $("blogArticleEditor").replaceChildren(article.box);
    $("blogPostHeading").textContent = post ? "Edit article" : "Write article";
    save.textContent = post ? "Save changes" : "Publish article";
    fields.disabled = save.disabled = close.disabled = false;
    message("", "blogPostError");
    dialog.showModal();
  }

  add.onclick = () => open();
  search.oninput = draw;
  close.onclick = () => dialog.close();
  dialog.oncancel = event => { if (save.disabled) event.preventDefault(); };
  form.onsubmit = async event => {
    event.preventDefault();
    if (save.disabled || records === undefined) return;
    const check = generation;
    const { title, excerpt, topic, course } = form.elements;
    try {
      if (!title.value.trim() || !excerpt.value.trim()) throw new Error("Enter a title and a short summary.");
      const slug = title.value.normalize("NFKD").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 37).replace(/-$/, "");
      const id = editing?.id || `post-${slug ? slug + "-" : ""}${crypto.randomUUID().slice(0, 8)}`;
      const payload = {
        title: title.value.trim(), excerpt: excerpt.value.trim(), topic: topic.value,
        article: article.read(), date: editing?.date || localDay(), ...(course.value ? { course: course.value } : {})
      };
      fields.disabled = save.disabled = close.disabled = true;
      message("Publishing to Firebase…", "blogPostError");
      const saved = await saveVersion(`siteContent/blogPosts/${id}`, payload, editRevision);
      if (generation !== check) return;
      records = { ...records, [id]: saved };
      draw();
      dialog.close();
      message(editing ? "Blog article updated." : "Blog article published.");
    } catch (error) {
      if (generation === check) message(errorText(error), "blogPostError");
    } finally {
      if (generation === check) fields.disabled = save.disabled = close.disabled = false;
    }
  };

  return {
    update(value) { records = value; add.disabled = false; draw(); },
    unavailable() { count.textContent = "Blog articles couldn’t load."; },
    reset() {
      generation++;
      records = editing = undefined;
      add.disabled = true;
      if (dialog.open) dialog.close();
      list.replaceChildren();
      count.textContent = "Loading articles…";
    }
  };
}
