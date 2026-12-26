import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { renderMarkdownToHtml } from "@/lib/content/posts";
import { InsightBody } from "../InsightBody";

describe("InsightBody", () => {
  it("renders embedded HTML blocks while keeping inline HTML inert", () => {
    const html = renderToStaticMarkup(
      <InsightBody
        body={'## Before\n\n<figure class="diagram">\n  <p>Flow</p>\n</figure>\n\nAfter <script>alert(\'x\')</script>'}
      />
    );

    expect(html).toContain('<h2 id="section-1">Before</h2>');
    expect(html).toContain('<figure class="diagram">');
    expect(html).toContain("<p>Flow</p>");
    expect(html).toContain("After &lt;script&gt;alert('x')&lt;/script&gt;");
    expect(html).not.toContain("<script>");
  });

  it("strips script blocks written as standalone HTML blocks", () => {
    const html = renderToStaticMarkup(
      <InsightBody body={"<div>ok</div>\n\n<script>alert('x')</script>\n\nTail"} />
    );

    expect(html).toContain("<div>ok</div>");
    expect(html).not.toContain("<script>");
    expect(html).not.toContain("alert");
  });

  it("keeps model names and figures together without changing text, links or mark ids", () => {
    const body = "==blue|Kimi-Audio== 达到 83.93%，Personal Agent，100 亿美元。\n\n" +
      "[模型](https://example.org/Kimi-Audio) 和 `Qwen3-Omni`。";
    const html = renderToStaticMarkup(<InsightBody body={body} />);
    for (const term of ["Kimi-Audio", "83.93%", "Personal Agent", "100 亿美元"]) {
      expect(html).toContain('<span class="reading-term">' + term + '</span>');
    }
    expect(html).toContain('href="https://example.org/Kimi-Audio"');
    expect(html).toContain("<code>Qwen3-Omni</code>");
    expect(html.replace(/<span class="reading-term">([^<]+)<\/span>/g, "$1"))
      .toBe('<div class="insight-body">' + renderMarkdownToHtml(body) + '</div>');
  });

  it("keeps adjacent citations with the final word, preserving escaping and return targets", () => {
    const body = "正文结论。\\[1\\]\\[2\\] 与 A & B.\\[1\\] 和 &\\[2\\]\n\n## 关键来源\n\n" +
      "1. [来源一](https://a.example/)\n2. [来源二](https://b.example/)";
    const html = renderToStaticMarkup(<InsightBody body={body} citationBackLabel="回到正文" />);
    expect(html).toContain('<span class="citation-group">正文结论。<sup class="cite">');
    expect(html).toContain('</sup><sup class="cite">');
    expect(html).toContain('href="#cite-1-1" data-cite-back="1" aria-label="回到正文"');
    expect(html).toContain('id="cite-2-2"');
    expect(html.match(/&amp;/g)).toHaveLength(2);
    expect(html.replace(/<span class="citation-group">|<\/span>/g, ""))
      .toBe('<div class="insight-body">' + renderMarkdownToHtml(body, { citationBackLabel: "回到正文" }) + '</div>');
  });

  it("keeps the full number inside a citation group", () => {
    const html = renderToStaticMarkup(<InsightBody body={"达到 83.93%。\\[1\\]\n\n## 来源\n\n1. [资料](https://example.org/)"} />);
    expect(html).toContain('<span class="citation-group"><span class="reading-term">83.93%</span>。<sup');
  });

  it("keeps unknown tokens as text instead of treating them as components", () => {
    const html = renderToStaticMarkup(<InsightBody body="[[unknown-token]]" />);

    expect(html).toContain("[[unknown-token]]");
    expect(html).not.toContain("<figure");
  });
});
