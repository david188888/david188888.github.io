import { existsSync, readFileSync, readdirSync } from "node:fs";
import { basename, join } from "node:path";
import MarkdownIt from "markdown-it";
import type { StateCore, Token } from "markdown-it";
import type { Locale } from "@/i18n/locales";
import { defaultLocale } from "@/i18n/locales";
import { createAnnotationIdFactory } from "./annotation-ids.mjs";
import { createSourceHash, findCacheInconsistencies, isTranslationCacheFresh } from "./cache";
import { extractInlineMarks, restoreInlineMarks } from "./inline-marks.mjs";
import { isThematicBreak, splitMarkdownSegments } from "./markdown-segments.mjs";
import { getSourceLanguage, getTargetLanguage, parseFrontmatter, readAlternatePost } from "./post-source.mjs";
import { fitEmbeddedSvgText } from "./svg-text-fit.mjs";

/**
 * Per-document id factory for author-authored marks. Reset at the start of
 * every `renderMarkdownToHtml` call so occurrence numbering is scoped to one
 * rendered page.
 */
let annotationIds = createAnnotationIdFactory();

function resetAnnotationIds(): void {
  annotationIds = createAnnotationIdFactory();
  sectionCount = 0;
}

/**
 * Running count of `## ` headings in the document being rendered. Each h2 gets
 * `id="section-N"`, so the article table of contents can link to it. Numbering
 * by position (not by heading text) keeps the anchors identical across the
 * Chinese source and its translation.
 */
let sectionCount = 0;

export interface PostHeading {
  id: string;
  text: string;
}

/** Plain text of a heading's inline Markdown, for the table of contents. */
function headingPlainText(value: string): string {
  return value
    .replace(/==(?:[a-z]+\|)?/g, "")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[*~`]/g, "")
    .trim();
}

/**
 * Lists the post's `## ` headings with the same ids `renderMarkdownToHtml`
 * gives them. Both walk the same segments and blocks in the same order.
 */
export function getPostHeadings(body: string): PostHeading[] {
  const headings: PostHeading[] = [];
  for (const segment of splitMarkdownSegments(body)) {
    if (segment.type === "html") continue;
    for (const block of segment.content.trim().split(/\n{2,}/)) {
      const trimmed = block.trim();
      if (!trimmed.startsWith("## ")) continue;
      headings.push({ id: `section-${headings.length + 1}`, text: headingPlainText(trimmed.slice(3)) });
    }
  }
  return headings;
}

/**
 * Inline Markdown is handled by markdown-it; block structure is still handled
 * by this module's own block renderer so author-authored block HTML keeps
 * passing through verbatim.
 *
 * `html: false` keeps paragraphs safe: a bare tag written mid-sentence stays
 * escaped text, exactly as before this renderer existed.
 */
const inlineMarkdown = new MarkdownIt({
  html: false,
  linkify: false,
  breaks: false,
  typographer: false,
});

// Only absolute http(s) links become anchors. Relative and other schemes stay
// literal text, matching the previous inline renderer's behavior.
inlineMarkdown.validateLink = (url: string) => /^https?:\/\//i.test(url);

const defaultLinkOpenRule =
  inlineMarkdown.renderer.rules.link_open ??
  ((tokens, idx, options, _env, self) => self.renderToken(tokens, idx, options));

// Attribute order is pinned (href, rel, target) so rendered output stays
// byte-stable for snapshot-style assertions.
inlineMarkdown.renderer.rules.link_open = (tokens, idx, options, env, self) => {
  tokens[idx].attrSet("href", tokens[idx].attrGet("href") ?? "");
  tokens[idx].attrSet("rel", "noreferrer");
  tokens[idx].attrSet("target", "_blank");
  return defaultLinkOpenRule(tokens, idx, options, env, self);
};

/**
 * Citations. A post whose closing section is a sources list (an ordered list
 * whose every item opens with a link) gets clickable citations: a body `[n]`,
 * written either as escaped text `\[n\]` or as a link `[n](url)`, becomes a
 * superscript jump to item n of that list. Posts without such a list keep the
 * old rendering, so a literal `[1]` there stays text.
 *
 * Module state, like `annotationIds`: set for the duration of one render.
 */
interface CitationState {
  sources: string[];
  /** Card previews drop citations: the sources list is not on the card. */
  strip: boolean;
  /** Off while the sources list itself renders, so its text is never lifted. */
  enabled: boolean;
}

let citations: CitationState | null = null;

const CITATION_TEXT_PATTERN = /\[(\d+)\]/g;

inlineMarkdown.core.ruler.push("citations", (state) => {
  if (!citations?.enabled) return;
  for (const token of state.tokens) {
    if (token.type !== "inline" || !token.children) continue;
    const lifted = liftCitations(token.children, state);
    token.children = state.env.readingLayout ? groupCitations(lifted, state) : lifted;
  }
});

// Only article prose opts into these nonbreaking groups. Raw diagrams, code,
// attributes and the exact text used to anchor annotations stay untouched.
const modelOrPhrase = /\b(?:Blue Jay|Personal Agent|Legal AI|KV Cache|Safety Awareness Rate|ICLR \d{4}|[A-Z][A-Za-z0-9]{1,8}-[A-Za-z0-9]{2,8})\b/;
const quantity = /[$¥￥]?\b\d{1,6}(?:,\d{3}){0,2}(?:\.\d{1,4})?/;
const unit = /[%％]| ?(?:亿美元|万美元|亿元|万元|美元|小时|个月|分钟|万次|[年月日倍天名台次人]|(?:GPU|GB|TB|million|billion|trillion)\b)/;
const readingTerm = new RegExp(modelOrPhrase.source + "|" + quantity.source + "(?:" + unit.source + ")", "g");
const wordEnd = /[\p{Script=Han}]{1,4}|\b[\w’'%-]{1,20}/u;
const punctuation = /[”’」）》】")]{0,3}[，、。！？：；,.!?:;&]?\s{0,4}$/;
const beforeCitation = new RegExp("(?:" + readingTerm.source + "|" + wordEnd.source + ")?" + punctuation.source, "u");

const renderText = inlineMarkdown.renderer.rules.text!;
inlineMarkdown.renderer.rules.text = (tokens, idx, options, env, self) => {
  const text = renderText(tokens, idx, options, env, self);
  if (!env.readingLayout) return text;
  return text.replace(readingTerm, '<span class="reading-term">$&</span>');
};

function groupCitations(tokens: Token[], state: StateCore): Token[] {
  const grouped: Token[] = [];
  for (let i = 0; i < tokens.length; i++) {
    if (tokens[i].type !== "citation") {
      grouped.push(tokens[i]);
      continue;
    }
    const previous = grouped.at(-1);
    const suffix = previous?.type === "text" && previous.content.match(beforeCitation)?.[0];
    const open = new state.Token("span_open", "span", 1);
    open.attrSet("class", "citation-group");
    grouped.push(open);
    if (previous && suffix) {
      previous.content = previous.content.slice(0, -suffix.length);
      grouped.push(textToken(state, suffix));
    }
    grouped.push(tokens[i]);
    while (tokens[i + 1]?.type === "citation") grouped.push(tokens[++i]);
    grouped.push(new state.Token("span_close", "span", -1));
  }
  return grouped;
}

function liftCitations(children: Token[], state: StateCore): Token[] {
  const lifted: Token[] = [];
  let linkDepth = 0;

  for (let index = 0; index < children.length; index += 1) {
    const token = children[index];
    const text = children[index + 1];
    const close = children[index + 2];

    // `[n](url)`: the link itself is the citation, so the URL must be source n.
    if (
      token.type === "link_open" &&
      linkDepth === 0 &&
      text?.type === "text" &&
      /^\d+$/.test(text.content) &&
      close?.type === "link_close"
    ) {
      lifted.push(citationToken(state, Number(text.content), token.attrGet("href") ?? ""));
      index += 2;
      continue;
    }

    if (token.type === "link_open") linkDepth += 1;
    if (token.type === "link_close") linkDepth -= 1;

    if (token.type !== "text" || linkDepth > 0 || !/\[\d+\]/.test(token.content)) {
      lifted.push(token);
      continue;
    }

    let cursor = 0;
    for (const match of token.content.matchAll(CITATION_TEXT_PATTERN)) {
      const start = match.index ?? 0;
      if (start > cursor) lifted.push(textToken(state, token.content.slice(cursor, start)));
      lifted.push(citationToken(state, Number(match[1])));
      cursor = start + match[0].length;
    }
    if (cursor < token.content.length) lifted.push(textToken(state, token.content.slice(cursor)));
  }

  return lifted;
}

function citationToken(state: StateCore, number: number, href?: string): Token {
  const sources = citations?.sources ?? [];
  if (number < 1 || number > sources.length) {
    throw new Error(`引用 [${number}] 超出了「关键来源」列表的范围（共 ${sources.length} 条）。`);
  }
  if (href !== undefined && href !== sources[number - 1]) {
    throw new Error(
      `引用 [${number}] 的链接与「关键来源」第 ${number} 条不一致：${href} ≠ ${sources[number - 1]}`
    );
  }
  const token = new state.Token("citation", "", 0);
  token.meta = { number };
  return token;
}

function textToken(state: StateCore, content: string): Token {
  const token = new state.Token("text", "", 0);
  token.content = content;
  return token;
}

// Ids are assigned after the whole page renders (`numberCitations`), because
// marks render their contents out of document order.
inlineMarkdown.renderer.rules.citation = (tokens, idx) => {
  if (citations?.strip) return "";
  const { number } = tokens[idx].meta as { number: number };
  return `<sup class="cite"><a href="#ref-${number}" data-cite="${number}">[${number}]</a></sup>`;
};

const POSTS_DIR = "content/posts";
const CACHE_DIR = "content/generated/translations/posts";

export interface LocalizedPost {
  slug: string;
  title: string;
  excerpt: string;
  date?: string;
  tags: string[];
  body: string;
  bodyHtml: string;
  locale: Locale;
}

interface TranslationCache {
  version?: number;
  sourceHash?: string;
  targetLanguage?: Locale;
  pipeline?: string;
  glossary?: string;
  title?: string;
  excerpt?: string;
  tags?: string[];
  body?: string;
  units?: Record<string, unknown>;
}

export function getPostSlugs(): string[] {
  if (!existsSync(POSTS_DIR)) return [];
  // Every published `.mdx` is returned, including one whose translation cache is
  // stale. Filtering here used to drop such a post from the routes and listings
  // while the build stayed green, so the article silently 404'd. A stale cache
  // is now surfaced by `getLocalizedPost` below, which fails the build with an
  // actionable message instead.
  return readdirSync(POSTS_DIR)
    .filter((name) => name.endsWith(".mdx"))
    .map((name) => basename(name, ".mdx"))
    .sort();
}

function getLocalizedPosts(locale: Locale = defaultLocale): LocalizedPost[] {
  return getPostSlugs()
    .map((slug) => getLocalizedPost(slug, locale))
    .sort((a, b) => (b.date ?? "").localeCompare(a.date ?? ""));
}

const DATE_ONLY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export function selectPublishedPosts(
  posts: readonly LocalizedPost[],
  today: Date = new Date()
): LocalizedPost[] {
  const cutoff = today.toISOString().slice(0, 10);

  return [...posts]
    .filter((post) => {
      if (!post.date || !DATE_ONLY_PATTERN.test(post.date)) return true;
      return post.date <= cutoff;
    })
    .sort((a, b) => {
      const aDate = DATE_ONLY_PATTERN.test(a.date ?? "") ? a.date ?? "" : "";
      const bDate = DATE_ONLY_PATTERN.test(b.date ?? "") ? b.date ?? "" : "";
      return bDate.localeCompare(aDate);
    });
}

export function getPublishedPosts(
  locale: Locale = defaultLocale,
  today: Date = new Date()
): LocalizedPost[] {
  return selectPublishedPosts(getLocalizedPosts(locale), today);
}

/** First body paragraph, with author emphasis; headings, diagrams and notes
 * are not the thesis. Cards keep links inert so hidden slides cannot receive
 * focus, and drop citations because the sources list is not on the card.
 * Inline HTML stays escaped by the shared Markdown renderer. */
export function getOpeningParagraphHtml(body: string): string {
  const sourcesList = findSourcesList(body);
  citations = sourcesList ? { sources: sourcesList.urls, strip: true, enabled: true } : null;
  try {
    return findOpeningParagraphHtml(body);
  } finally {
    citations = null;
  }
}

function findOpeningParagraphHtml(body: string): string {
  for (const segment of splitMarkdownSegments(body)) {
    if (segment.type !== "markdown") continue;
    const tokens = inlineMarkdown.parse(segment.content, {});
    for (let index = 0; index < tokens.length - 1; index += 1) {
      if (tokens[index].type !== "paragraph_open" || tokens[index].level !== 0) continue;
      const paragraph = tokens[index + 1];
      if (paragraph.type !== "inline") continue;
      const trimmed = paragraph.content.trim();
      // Skip margin notes and whole-paragraph italic prefatory disclaimers.
      if (/^\^\[[\s\S]*\]$/.test(trimmed) || /^\*[^*]+\*$/.test(trimmed) || /^_[^_]+_$/.test(trimmed)) {
        continue;
      }
      const html = renderInlineMarkdown(paragraph.content)
        .replace(/<\/?a\b[^>]*>/gi, "")
        .replace(/<img\b[^>]*>/gi, "");
      if (html.trim()) return html;
    }
  }
  return "";
}

export function getLocalizedPost(slug: string, locale: Locale = defaultLocale): LocalizedPost {
  const postPath = join(POSTS_DIR, `${slug}.mdx`);
  const source = readFileSync(postPath, "utf8");
  const sourceHash = createSourceHash(source);
  const { frontmatter, body } = parseFrontmatter(source);
  const sourceLanguage = getSourceLanguage(frontmatter, body);

  if (!sourceLanguage) {
    throw new Error(`${postPath}: ambiguous language. Add language: en or language: zh.`);
  }

  const targetLanguage = getTargetLanguage(sourceLanguage);
  const alternate = locale === targetLanguage
    ? readAlternatePost(postPath, frontmatter, targetLanguage)
    : null;
  if (locale === sourceLanguage || alternate) {
    const fields = alternate?.frontmatter ?? frontmatter;
    return createPost({
      slug,
      locale,
      frontmatter: fields,
      title: stringValue(fields.title, slug),
      excerpt: stringValue(fields.excerpt),
      tags: arrayValue(fields.tags),
      body: alternate?.body ?? body,
    });
  }

  if (locale !== targetLanguage) {
    throw new Error(`${postPath}: unsupported target locale ${locale}.`);
  }

  const cache = readTranslationCache(slug);
  if (!isFreshCache(cache, sourceHash, targetLanguage)) {
    throw new Error(
      `${postPath}: missing or stale translation cache — the ${targetLanguage} page cannot be built. ` +
        `The cache goes stale when the source changes or the pipeline version changes. ` +
        `Run npm run translate:content and commit the cache together with the MDX.`
    );
  }

  // Freshness says the cache belongs to this source; this says the cache agrees
  // with itself. A body edited without its units (or the other way round) would
  // otherwise be published as if nothing had happened.
  const problems = findCacheInconsistencies(cache);
  if (problems.length > 0) {
    throw new Error(
      `${postPath}: the ${targetLanguage} translation cache contradicts itself:\n  - ${problems.join("\n  - ")}\n` +
        `Run npm run translate:content to rebuild it; do not edit the cache by hand.`
    );
  }

  return createPost({
    slug,
    locale,
    frontmatter,
    title: stringValue(cache.title, slug),
    excerpt: stringValue(cache.excerpt),
    tags: arrayValue(cache.tags),
    body: stringValue(cache.body),
  });
}

function readTranslationCache(slug: string): TranslationCache {
  const cachePath = join(CACHE_DIR, `${slug}.json`);
  if (!existsSync(cachePath)) return {};
  return JSON.parse(readFileSync(cachePath, "utf8")) as TranslationCache;
}

function isFreshCache(cache: TranslationCache, sourceHash: string, targetLanguage: Locale): boolean {
  // The pipeline version is part of freshness: a prompt or validator change
  // must invalidate old caches instead of silently republishing them.
  return isTranslationCacheFresh(cache, { sourceHash, targetLanguage });
}

function createPost({
  slug,
  locale,
  frontmatter,
  title,
  excerpt,
  tags,
  body,
}: {
  slug: string;
  locale: Locale;
  frontmatter: Record<string, unknown>;
  title: string;
  excerpt: string;
  tags: string[];
  body: string;
}): LocalizedPost {
  return {
    slug,
    title,
    excerpt,
    date: stringValue(frontmatter.date) || undefined,
    tags,
    body,
    bodyHtml: renderMarkdownToHtml(body),
    locale,
  };
}

export function renderMarkdownToHtml(
  markdown: string,
  {
    citationBackLabel = "Back to text",
    readingLayout = false,
  }: { citationBackLabel?: string; readingLayout?: boolean } = {}
): string {
  resetAnnotationIds();
  const sourcesList = findSourcesList(markdown);
  citations = sourcesList ? { sources: sourcesList.urls, strip: false, enabled: true } : null;
  sourcesListBlock = sourcesList?.block ?? null;

  try {
    const html = splitMarkdownSegments(markdown)
      .map((segment) =>
        segment.type === "html"
          ? sanitizeEmbeddedHtml(segment.content)
          : renderMarkdownBlocks(segment.content, readingLayout)
      )
      .filter((part) => part.length > 0)
      .join("\n");
    return sourcesList ? numberCitations(html, citationBackLabel) : html;
  } finally {
    citations = null;
    sourcesListBlock = null;
  }
}

/** The exact block text of the sources list being rendered, if any. */
let sourcesListBlock: string | null = null;

/**
 * Finds the post's sources list: the last ordered list that directly follows a
 * heading and whose every item opens with a link. Matching on structure rather
 * than on the heading text keeps it working for 关键来源 and Key Sources alike.
 */
function findSourcesList(markdown: string): { block: string; urls: string[] } | null {
  let found: { block: string; urls: string[] } | null = null;

  for (const segment of splitMarkdownSegments(markdown)) {
    if (segment.type !== "markdown") continue;
    const blocks = segment.content.trim().split(/\n{2,}/).map((block) => block.trim());

    for (let index = 1; index < blocks.length; index += 1) {
      if (!/^#{1,3} /.test(blocks[index - 1])) continue;
      const lines = blocks[index].split(/\r?\n/);
      if (!lines.every((line) => /^\d+\.\s/.test(line))) continue;

      const urls = lines.map((line) => {
        const children = inlineMarkdown.parseInline(line.replace(/^\d+\.\s/, ""), {})[0]?.children ?? [];
        return children[0]?.type === "link_open" ? children[0].attrGet("href") : null;
      });
      if (urls.every((url): url is string => typeof url === "string")) found = { block: blocks[index], urls };
    }
  }

  return found;
}

function renderSourcesList(lines: string[]): string {
  const enabled = citations?.enabled ?? false;
  if (citations) citations.enabled = false;
  try {
    const items = lines.map(
      (line, index) =>
        `<li id="ref-${index + 1}" tabindex="-1">${renderInlineMarkdown(line.replace(/^\d+\.\s/, ""))}` +
        `<!--cite-back:${index + 1}--></li>`
    );
    return `<ol class="cite-sources">${items.join("")}</ol>`;
  } finally {
    if (citations) citations.enabled = enabled;
  }
}

/**
 * Gives every citation a document-order id (`cite-<n>-<k>` for the k-th
 * citation of source n) and every cited source a back-link to its first
 * citation. The client script returns to the citation actually clicked.
 */
function numberCitations(html: string, backLabel: string): string {
  const counts = new Map<number, number>();
  const numbered = html.replace(/<a href="#ref-(\d+)" data-cite="\1">/g, (_full, raw: string) => {
    const number = Number(raw);
    const occurrence = (counts.get(number) ?? 0) + 1;
    counts.set(number, occurrence);
    return `<a href="#ref-${number}" id="cite-${number}-${occurrence}" data-cite="${number}">`;
  });

  return numbered.replace(/<!--cite-back:(\d+)-->/g, (_full, raw: string) => {
    const number = Number(raw);
    if (!counts.has(number)) return "";
    return ` <a class="cite-back" href="#cite-${number}-1" data-cite-back="${number}" aria-label="${escapeHtml(
      backLabel
    )}">↩</a>`;
  });
}

function renderMarkdownBlocks(markdown: string, readingLayout: boolean): string {
  const blocks = markdown.trim().split(/\n{2,}/);
  const rendered: string[] = [];

  for (const block of blocks) {
    const trimmed = block.trim();
    if (!trimmed) continue;

    const note = renderNoteBlock(trimmed);
    if (note === null) {
      rendered.push(renderMarkdownBlock(trimmed, readingLayout));
      continue;
    }

    const previous = rendered.pop();
    if (previous === undefined || !previous.startsWith("<p>")) {
      throw new Error(
        `批注块 ^[...] 必须紧跟在它要标注的段落之后。当前它前面是 ${
          previous === undefined ? "本区块的开头" : "一个非段落块"
        }：${trimmed.slice(0, 40)}`
      );
    }

    rendered.push(
      `<div class="note-pair">${previous}` +
        `<aside class="side-note" role="note" data-note="${note.id}">${note.html}</aside></div>`
    );
  }

  return rendered.filter((part) => part.length > 0).join("\n");
}

/**
 * Renders a `^[内容]` margin note, or returns null when the block is ordinary
 * content.
 *
 * Notes attach to the paragraph directly above them. Anchoring to an exact
 * phrase is deliberately not supported yet, so `^[#短语|内容]` fails loudly
 * rather than being parsed as note text that starts with a hash.
 */
function renderNoteBlock(block: string): { html: string; id: string } | null {
  if (!block.startsWith("^[")) return null;

  if (!block.endsWith("]")) {
    throw new Error(`批注块缺少收尾的 "]"：${block.slice(0, 40)}`);
  }

  const raw = block.slice(2, -1).trim().replace(/\s*\n\s*/g, " ");

  if (raw.startsWith("#")) {
    throw new Error(
      "批注暂不支持锚点短语写法 ^[#短语|内容]；请改写为 ^[内容]，把要标注的原话直接写进正文。"
    );
  }

  if (!raw) {
    throw new Error("批注内容为空：^[]");
  }

  return { html: renderInlineMarkdown(raw), id: annotationIds("note", raw) };
}

function renderMarkdownBlock(trimmed: string, readingLayout: boolean): string {
  const inline = (text: string) => renderInlineMarkdown(text, readingLayout);
  if (trimmed.startsWith("```") && trimmed.endsWith("```")) {
    const code = trimmed.replace(/^```[^\n]*\n?/, "").replace(/\n?```$/, "");
    return `<pre><code>${escapeHtml(code)}</code></pre>`;
  }
  if (isThematicBreak(trimmed)) return "<hr />";
  if (trimmed === sourcesListBlock) return renderSourcesList(trimmed.split(/\r?\n/));
  if (trimmed.startsWith("### ")) return `<h3>${inline(trimmed.slice(4))}</h3>`;
  if (trimmed.startsWith("## ")) {
    sectionCount += 1;
    return `<h2 id="section-${sectionCount}">${inline(trimmed.slice(3))}</h2>`;
  }
  if (trimmed.startsWith("# ")) return `<h1>${inline(trimmed.slice(2))}</h1>`;

  const lines = trimmed.split(/\r?\n/);
  if (lines.every((line) => line.startsWith("- "))) {
    return `<ul>${lines.map((line) => `<li>${inline(line.slice(2))}</li>`).join("")}</ul>`;
  }
  if (lines.every((line) => /^\d+\.\s/.test(line))) {
    return `<ol>${lines
      .map((line) => `<li>${inline(line.replace(/^\d+\.\s/, ""))}</li>`)
      .join("")}</ol>`;
  }

  return `<p>${inline(trimmed).replace(/\n/g, "<br />")}</p>`;
}

/**
 * Author-authored block HTML is rendered verbatim, but executable content is
 * stripped first: <script> blocks, inline event handler attributes, and
 * javascript: URLs. Everything else (svg, figure, div, class/style attrs) is
 * preserved so embedded diagrams keep working with the site stylesheet.
 */
/**
 * Author-authored block HTML is rendered verbatim, but executable content is
 * stripped first: <script> blocks, inline event handler attributes, and
 * javascript: URLs. Everything else (svg, figure, div, class/style attrs) is
 * preserved so embedded diagrams keep working with the site stylesheet.
 *
 * Diagram labels are then fitted to their boxes: the drawings are authored in
 * Chinese, so translated labels routinely overrun the rectangles they sit in.
 * See `svg-text-fit.mjs` for why that happens at render time.
 */
function sanitizeEmbeddedHtml(html: string): string {
  return fitEmbeddedSvgText(
    html
      .replace(/<script\b[^>]*>[\s\S]*?<\/script\s*>/gi, "")
      .replace(/<script\b[^>]*\/>/gi, "")
      .replace(/<script\b[^>]*>/gi, "")
      .replace(/<\/script\s*>/gi, "")
      .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "")
      .replace(
        /\s(href|src|xlink:href)\s*=\s*(?:"\s*javascript:[^"]*"|'\s*javascript:[^']*'|javascript:[^\s>]*)/gi,
        ""
      )
  );
}


/**
 * Renders a single inline run: standard Markdown emphasis plus the site's own
 * `==color|text==` colored-underline mark.
 *
 * Marks are lifted out before parsing and restored afterwards, so mark
 * contents can still contain `**bold**` while `==` inside backticks stays
 * literal text.
 */
function renderInlineMarkdown(value: string, readingLayout = false): string {
  const { text, marks } = extractInlineMarks(value);
  const html = inlineMarkdown.renderInline(text, { readingLayout });
  return restoreInlineMarks(
    html,
    marks,
    (content) => inlineMarkdown.renderInline(content, { readingLayout }),
    (mark) => annotationIds("mk", mark.content)
  );
}
function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function stringValue(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

function arrayValue(value: unknown): string[] {
  return Array.isArray(value) ? value.map((item) => String(item)) : [];
}
