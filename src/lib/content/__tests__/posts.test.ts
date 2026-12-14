import { existsSync, readFileSync, readdirSync } from "node:fs";
import { parseFrontmatter, readAlternatePost } from "../post-source.mjs";
import { basename } from "node:path";
import { describe, expect, it } from "vitest";
import type { LocalizedPost } from "../posts";
import { getLocalizedPost, getOpeningParagraphHtml, getPostHeadings, getPostSlugs, renderMarkdownToHtml, selectPublishedPosts } from "../posts";

describe("getOpeningParagraphHtml", () => {
  it("uses the complete opening prose, preserving emphasis rather than a later highlight", () => {
    const opening = `**My judgment.** ${"Supporting reasoning. ".repeat(30)}`.trim();
    expect(getOpeningParagraphHtml(`${opening}\n\n==blue|Later highlighted evidence.==`))
      .toBe(`<strong>My judgment.</strong> ${"Supporting reasoning. ".repeat(30).trim()}`);
  });

  it("skips headings, notes, italic prefatory disclaimers, code, diagrams and lists before the first body paragraph", () => {
    const body = "## Heading\n\n*Prefatory note or disclaimer.*\n\n^[Margin note]\n\n```text\nExample\n```\n\n<figure>Diagram</figure>\n\n- List item\n\nOpening **argument**.\n\nNext paragraph.";
    expect(getOpeningParagraphHtml(body)).toBe("Opening <strong>argument</strong>.");
  });

  it("keeps card content safe and links unfocusable on inactive slides", () => {
    const html = getOpeningParagraphHtml('Opening [source](https://example.com) and <script>alert(1)</script>.');
    expect(html).toContain("Opening source");
    expect(html).toContain("&lt;script&gt;");
    expect(html).not.toContain("<a");
    expect(html).not.toContain("<script>");
  });
});

function post(slug: string, date?: string): LocalizedPost {
  return {
    slug,
    title: slug,
    excerpt: `${slug} excerpt`,
    date,
    tags: [],
    body: slug,
    bodyHtml: `<p>${slug}</p>`,
    locale: "en",
  };
}

describe("renderMarkdownToHtml", () => {
  it("renders safe structural markdown while keeping inline HTML inert", () => {
    const html = renderMarkdownToHtml(
      "## Section\n\n- one\n- two\n\n[Source](https://example.com)\n\nInline <script>alert(1)</script> text"
    );

    expect(html).toContain('<h2 id="section-1">Section</h2>');
    expect(html).toContain("<ul><li>one</li><li>two</li></ul>");
    expect(html).toContain('<a href="https://example.com" rel="noreferrer" target="_blank">Source</a>');
    expect(html).toContain("&lt;script&gt;alert(1)&lt;/script&gt;");
    expect(html).not.toContain("<script>");
  });

  it("passes author-authored block HTML through verbatim", () => {
    const html = renderMarkdownToHtml(
      '## Before\n\n<figure class="chart">\n\n  <svg viewBox="0 0 10 10"><text>Flow</text></svg>\n\n</figure>\n\nAfter'
    );

    expect(html).toContain('<figure class="chart">');
    expect(html).toContain("<text>Flow</text>");
    expect(html).toContain("<p>After</p>");
  });

  it("strips executable content from embedded HTML blocks", () => {
    const html = renderMarkdownToHtml(
      '<div onclick="evil()"><a href="javascript:alert(1)">x</a><script>alert(2)</script></div>'
    );

    expect(html).toContain("<div><a>x</a>");
    expect(html).not.toContain("onclick");
    expect(html).not.toContain("javascript:");
    expect(html).not.toContain("<script>");
    expect(html).not.toContain("alert");
  });

  it("keeps HTML-looking lines inside code fences escaped", () => {
    const html = renderMarkdownToHtml('```text\n<div>not html</div>\n```');

    expect(html).toContain("&lt;div&gt;not html&lt;/div&gt;");
    expect(html).not.toContain("<div>");
  });

  it("renders a `---` divider as a section rule instead of a paragraph of dashes", () => {
    const html = renderMarkdownToHtml("第一段。\n\n---\n\n## 下一节\n\n第二段。");

    expect(html).toContain("<hr />");
    expect(html).toContain('<h2 id="section-1">下一节</h2>');
    // The literal dashes must never reach the page as text.
    expect(html).not.toContain("<p>---</p>");
  });

  it("recognises the other CommonMark divider forms", () => {
    expect(renderMarkdownToHtml("上。\n\n***\n\n下。")).toContain("<hr />");
    expect(renderMarkdownToHtml("上。\n\n___\n\n下。")).toContain("<hr />");
  });

  // The renderer (markdown-it) treats `~~~` as a fence too, so the block
  // splitter has to agree: otherwise an HTML-looking line inside a tilde
  // fence would be promoted to a live author-authored HTML block.
  it("keeps HTML-looking lines inside tilde fences escaped", () => {
    const html = renderMarkdownToHtml('~~~text\n<div>not html</div>\n~~~');

    expect(html).toContain("&lt;div&gt;not html&lt;/div&gt;");
    expect(html).not.toContain("<div>");
  });
});

describe("renderMarkdownToHtml inline syntax", () => {
  /** Ids are content-derived; strip them when asserting markup shape. */
  const stripIds = (html: string) => html.replace(/ data-(mark|note)="[^"]*"/g, "");

  it("renders standard inline markdown", () => {
    const html = renderMarkdownToHtml(
      "普通 **加粗** 和 *斜体* 和 `代码` 和 [链接](https://e.com) 结尾"
    );

    expect(html).toBe(
      '<p>普通 <strong>加粗</strong> 和 <em>斜体</em> 和 <code>代码</code> 和 ' +
        '<a href="https://e.com" rel="noreferrer" target="_blank">链接</a> 结尾</p>'
    );
  });

  it("renders a bare ==mark== with the default color", () => {
    expect(stripIds(renderMarkdownToHtml("彩色 ==下划线== 结束"))).toBe(
      '<p>彩色 <span class="mk mk-blue">下划线</span> 结束</p>'
    );
  });

  it("renders an explicit mark color", () => {
    expect(stripIds(renderMarkdownToHtml("==red|红色下划线=="))).toBe(
      '<p><span class="mk mk-red">红色下划线</span></p>'
    );
  });

  it("allows a mark inside bold", () => {
    expect(stripIds(renderMarkdownToHtml("**带 ==red|下划线== 的加粗**"))).toBe(
      '<p><strong>带 <span class="mk mk-red">下划线</span> 的加粗</strong></p>'
    );
  });

  it("allows bold inside a mark", () => {
    expect(stripIds(renderMarkdownToHtml("==blue|带 **加粗** 的标记=="))).toBe(
      '<p><span class="mk mk-blue">带 <strong>加粗</strong> 的标记</span></p>'
    );
  });

  it("keeps == literal inside a code span", () => {
    expect(renderMarkdownToHtml("代码段保护 `==不是标记==` 结束")).toBe(
      '<p>代码段保护 <code>==不是标记==</code> 结束</p>'
    );
  });

  it("still escapes raw inline HTML written mid-sentence", () => {
    expect(renderMarkdownToHtml('前面 <span style="color:red">红字</span> 后面')).toBe(
      '<p>前面 &lt;span style=&quot;color:red&quot;&gt;红字&lt;/span&gt; 后面</p>'
    );
  });

  it("leaves text without inline syntax byte-for-byte unchanged", () => {
    expect(renderMarkdownToHtml("一段没有任何标记的中文正文，带逗号、句号和英文 AI 缩写。")).toBe(
      "<p>一段没有任何标记的中文正文，带逗号、句号和英文 AI 缩写。</p>"
    );
  });

  it("leaves underscores inside link destinations alone", () => {
    const html = renderMarkdownToHtml("[来源](https://e.com/a_b_c)\uff0c说明");

    expect(html).toContain('href="https://e.com/a_b_c"');
    expect(html).not.toContain("<em>");
  });

  it("fails loudly on an unclosed mark instead of printing the delimiters", () => {
    expect(() => renderMarkdownToHtml("这里 ==没有闭合")).toThrow(/没有闭合/);
  });

  it("fails loudly on an unknown mark color", () => {
    expect(() => renderMarkdownToHtml("==rede|拼错==")).toThrow(/不在允许列表内/);
  });

  it("applies inline syntax inside headings and list items", () => {
    const html = renderMarkdownToHtml("## 标题带 ==red|标记==\n\n- 列表 **加粗**\n- 列表二");

    expect(html).toMatch(/<h2 id="section-1">标题带 <span class="mk mk-red"[^>]*>标记<\/span><\/h2>/);
    expect(html).toContain("<ul><li>列表 <strong>加粗</strong></li><li>列表二</li></ul>");
  });

  it("gives every mark a stable content-derived id", () => {
    const html = renderMarkdownToHtml("==red|风险==");

    expect(html).toMatch(/data-mark="mk-[a-z0-9]+-1"/);
    expect(html).toBe(renderMarkdownToHtml("==red|风险=="));
  });

  it("numbers duplicate marks separately", () => {
    const ids = [...renderMarkdownToHtml("==red|风险== 和 ==red|风险==").matchAll(/data-mark="([^"]+)"/g)].map(
      (match) => match[1]
    );

    expect(ids).toHaveLength(2);
    expect(ids[0]).not.toBe(ids[1]);
  });

  it("keeps ids stable when text is inserted before a mark", () => {
    const idOf = (html: string) => html.match(/data-mark="([^"]+)"/)?.[1];

    expect(idOf(renderMarkdownToHtml("新增一段。\n\n==red|风险=="))).toBe(
      idOf(renderMarkdownToHtml("==red|风险=="))
    );
  });

  it("changes the id when the marked text itself changes", () => {
    const idOf = (html: string) => html.match(/data-mark="([^"]+)"/)?.[1];

    expect(idOf(renderMarkdownToHtml("==red|风险=="))).not.toBe(
      idOf(renderMarkdownToHtml("==red|机会=="))
    );
  });
});

describe("renderMarkdownToHtml margin notes", () => {
  const stripIds = (html: string) => html.replace(/ data-(mark|note)="[^"]*"/g, "");

  it("attaches a note to the paragraph above it", () => {
    expect(stripIds(renderMarkdownToHtml("一段正文。\n\n^[这是批注]"))).toBe(
      '<div class="note-pair"><p>一段正文。</p>' +
        '<aside class="side-note" role="note">这是批注</aside></div>'
    );
  });

  it("gives each note a stable id", () => {
    const html = renderMarkdownToHtml("正文。\n\n^[这是批注]");

    expect(html).toMatch(/data-note="note-[a-z0-9]+-1"/);
    expect(html).toBe(renderMarkdownToHtml("正文。\n\n^[这是批注]"));
  });

  it("keeps paragraphs without notes out of a note-pair", () => {
    const html = renderMarkdownToHtml("第一段。\n\n^[批注]\n\n第二段。");

    expect(html).toContain('<div class="note-pair"><p>第一段。</p>');
    expect(html.endsWith("<p>第二段。</p>")).toBe(true);
  });

  it("renders inline markdown inside note text", () => {
    expect(stripIds(renderMarkdownToHtml("正文。\n\n^[带 **加粗** 的批注]"))).toContain(
      '<aside class="side-note" role="note">带 <strong>加粗</strong> 的批注</aside>'
    );
  });

  it("joins multi-line note text into one paragraph", () => {
    expect(stripIds(renderMarkdownToHtml("正文。\n\n^[第一行\n第二行]"))).toContain(
      '<aside class="side-note" role="note">第一行 第二行</aside>'
    );
  });

  it("rejects a note that has no paragraph above it", () => {
    expect(() => renderMarkdownToHtml("^[孤立的批注]")).toThrow(/必须紧跟在/);
  });

  it("rejects a note attached to a heading", () => {
    expect(() => renderMarkdownToHtml("## 标题\n\n^[批注]")).toThrow(/必须紧跟在/);
  });

  it("rejects a note with a missing closing bracket", () => {
    expect(() => renderMarkdownToHtml("正文。\n\n^[没有收尾")).toThrow(/缺少收尾/);
  });

  it("rejects the unsupported anchor-phrase form instead of mis-parsing it", () => {
    expect(() => renderMarkdownToHtml("正文。\n\n^[#原话|批注]")).toThrow(/暂不支持锚点短语/);
  });

  it("rejects an empty note", () => {
    expect(() => renderMarkdownToHtml("正文。\n\n^[]")).toThrow(/批注内容为空/);
  });

  it("fails on a malformed mark inside a note", () => {
    expect(() => renderMarkdownToHtml("正文。\n\n^[带 ==未闭合的批注]")).toThrow(/没有闭合/);
  });
});

describe("supplied bilingual editions", () => {
  const slug = "2026-12-14-robot-deployment-economics";
  const path = `content/posts/${slug}.mdx`;

  it.each(["zh", "en"] as const)("serves the supplied %s text and local charts", (locale) => {
    const file = locale === "zh" ? path : `content/posts/en/${slug}.mdx`;
    const source = parseFrontmatter(readFileSync(file, "utf8"));
    const post = getLocalizedPost(slug, locale);
    expect(post.body).toBe(source.body);
    expect(post.title).toBe(source.frontmatter.title);
    expect(post.bodyHtml).toContain("https://mp.weixin.qq.com/s/fmobKdw8QfDJo51dOKa6wA");
    expect(post.bodyHtml).not.toMatch(/notion-file-block|claude\.ai/);
    expect(post.bodyHtml.match(/<table>/g)).toHaveLength(7);
    const charts = [...post.bodyHtml.matchAll(/<img src="([^"]+)"/g)];
    expect(charts).toHaveLength(9);
    for (const [, url] of charts) {
      expect(url).toContain(`/${locale}-`);
      expect(existsSync(`public${url}`)).toBe(true);
    }
  });

  it("rejects mismatched editions instead of falling back to generated text", () => {
    expect(() => readAlternatePost(path, { alternate: "zh" }, "en")).toThrow(/alternate: en/);
    expect(() => readAlternatePost(path, { alternate: "en", date: "2025-01-01" }, "en")).toThrow(/date/);
  });
});

describe("getPostSlugs", () => {
  it("returns every published post, including one whose translation cache is stale", () => {
    // Filtering by cache freshness here used to remove the slug from the routes
    // and listings while the build stayed green, so the article silently 404'd.
    // A stale cache must fail the build in `getLocalizedPost` instead.
    const onDisk = existsSync("content/posts")
      ? readdirSync("content/posts")
          .filter((name) => name.endsWith(".mdx"))
          .map((name) => basename(name, ".mdx"))
          .sort()
      : [];

    expect(getPostSlugs()).toEqual(onDisk);
  });
});

describe("selectPublishedPosts", () => {
  const today = new Date("2026-06-21T12:00:00.000Z");

  it("excludes future dates and sorts published posts newest first", () => {
    const result = selectPublishedPosts(
      [post("older", "2025-01-01"), post("future", "2199-01-01"), post("latest", "2026-06-20")],
      today
    );

    expect(result.map(({ slug }) => slug)).toEqual(["latest", "older"]);
  });

  it("keeps undated and invalid-date records after dated records", () => {
    const result = selectPublishedPosts(
      [post("undated"), post("invalid", "draft"), post("dated", "2024-08-01")],
      today
    );

    expect(result.map(({ slug }) => slug)).toEqual(["dated", "undated", "invalid"]);
  });

  it("does not mutate the source array", () => {
    const source = [post("older", "2024-01-01"), post("newer", "2025-01-01")];

    selectPublishedPosts(source, today);

    expect(source.map(({ slug }) => slug)).toEqual(["older", "newer"]);
  });
});

describe("renderMarkdownToHtml citations", () => {
  const sources = "## 关键来源\n\n1. [来源一](https://a.example/one)，说明。\n1. [来源二](https://b.example/two)，说明。";
  const cite = (number: number, occurrence = 1) =>
    `<sup class="cite"><a href="#ref-${number}" id="cite-${number}-${occurrence}" data-cite="${number}">[${number}]</a></sup>`;

  it("turns escaped [n] and [n](url) into jumps to the sources list", () => {
    const html = renderMarkdownToHtml(`正文\\[1\\] 与[2](https://b.example/two)[1](https://a.example/one)。\n\n${sources}`);

    expect(html).toContain(`<p>正文${cite(1)} 与${cite(2)}${cite(1, 2)}。</p>`);
    expect(html).toContain('<ol class="cite-sources"><li id="ref-1" tabindex="-1">');
    expect(html).toContain(
      '<a href="https://a.example/one" rel="noreferrer" target="_blank">来源一</a>，说明。' +
        ' <a class="cite-back" href="#cite-1-1" data-cite-back="1" aria-label="Back to text">↩</a></li>'
    );
  });

  it("numbers citations in document order, including those inside marks", () => {
    const html = renderMarkdownToHtml(`==blue|标记里\\[1\\]== 之后\\[1\\]\n\n${sources}`);

    expect(html.indexOf('id="cite-1-1"')).toBeLessThan(html.indexOf('id="cite-1-2"'));
    expect(html).toMatch(/<span class="mk mk-blue"[^>]*>标记里<sup class="cite">/);
  });

  it("gives uncited sources no back-link and uses the given label", () => {
    const html = renderMarkdownToHtml(`只引用\\[2\\]\n\n${sources}`, { citationBackLabel: "返回正文" });

    expect(html).not.toContain('data-cite-back="1"');
    expect(html).toContain('href="#cite-2-1" data-cite-back="2" aria-label="返回正文"');
  });

  it("leaves code spans, link text and the sources list itself alone", () => {
    const html = renderMarkdownToHtml(`\`a[1]\` 和 [见 \\[1\\]](https://x.example)\n\n${sources}`);

    expect(html).toContain("<code>a[1]</code>");
    expect(html).toContain('<a href="https://x.example" rel="noreferrer" target="_blank">见 [1]</a>');
    expect(html).not.toContain('data-cite="1"');
  });

  it("keeps the old rendering when the post has no sources list", () => {
    expect(renderMarkdownToHtml("文本\\[1\\] 和 [2](https://e.com)")).toBe(
      '<p>文本[1] 和 <a href="https://e.com" rel="noreferrer" target="_blank">2</a></p>'
    );
  });

  it("fails loudly on a citation outside the sources list", () => {
    expect(() => renderMarkdownToHtml(`越界\\[3\\]\n\n${sources}`)).toThrow(/超出了「关键来源」列表的范围/);
  });

  it("fails loudly when a linked citation points somewhere other than its source", () => {
    expect(() => renderMarkdownToHtml(`错链[1](https://b.example/two)\n\n${sources}`)).toThrow(/不一致/);
  });

  it("drops citations from card previews", () => {
    expect(getOpeningParagraphHtml(`开篇判断。[1](https://a.example/one)\\[2\\]\n\n${sources}`)).toBe("开篇判断。");
  });

  it("links every citation in the published posts", () => {
    for (const slug of getPostSlugs()) {
      for (const locale of ["zh", "en"] as const) {
        const html = renderMarkdownToHtml(getLocalizedPost(slug, locale).body);
        const plain = html.replace(/<sup class="cite">.*?<\/sup>/g, "").replace(/<code>.*?<\/code>/g, "");
        expect(plain, `${slug} (${locale})`).not.toMatch(/\[\d+\]/);
        expect(html, `${slug} (${locale})`).toContain('<ol class="cite-sources">');
      }
    }
  });
});

describe("getPostHeadings", () => {
  it("lists h2 headings with the same ids the renderer gives them", () => {
    const body =
      "开头。\n\n## 第一节 ==red|带标记==\n\n正文。\n\n<figure>\n\n## 图里的字不算\n\n</figure>\n\n### 小节\n\n## 第二节 [链接](https://example.com)";
    const headings = getPostHeadings(body);
    const html = renderMarkdownToHtml(body);

    expect(headings).toEqual([
      { id: "section-1", text: "第一节 带标记" },
      { id: "section-2", text: "第二节 链接" },
    ]);
    for (const { id } of headings) expect(html).toContain(`<h2 id="${id}">`);
  });
});
