import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/link", () => ({
  default: ({ href, children, ...props }: React.AnchorHTMLAttributes<HTMLAnchorElement>) => (
    <a href={String(href)} data-router-hash={href?.startsWith("#") ? "" : undefined} {...props}>{children}</a>
  ),
}));

vi.mock("@/components/navigation/LanguageSwitcher", () => ({
  LanguageSwitcher: () => <div className="masthead-lang">中文 EN</div>,
}));

import { EditorialMasthead } from "../EditorialMasthead";

describe("EditorialMasthead", () => {
  it.each([
    ["zh", "/insights/", "观察和思考"],
    ["en", "/en/insights/", "Blog"],
  ] as const)("links the %s home navigation to the insights page", (locale, href, label) => {
    const html = renderToStaticMarkup(<EditorialMasthead locale={locale} />);

    expect(html).toContain(`<a href="${href}" class="masthead-nav-feature">${label}</a>`);
  });

  it("uses the same router for section jumps and page links so Back restores the homepage", () => {
    const html = renderToStaticMarkup(<EditorialMasthead locale="zh" />);
    for (const section of ["experience", "projects", "research", "education", "contact"]) {
      expect(html).toContain(`href="#${section}" data-router-hash=""`);
    }
  });

  it("marks the insights link as the current page only when asked", () => {
    expect(renderToStaticMarkup(<EditorialMasthead locale="zh" />)).not.toContain("aria-current");
    expect(renderToStaticMarkup(<EditorialMasthead locale="zh" variant="page" current="insights" />)).toContain(
      '<a href="/insights/" class="masthead-nav-feature" aria-current="page">观察和思考</a>'
    );
  });

  it.each([
    ["zh", "/#experience", "实习"],
    ["en", "/en/#experience", "Experience"],
  ] as const)("marks the %s experience section when reading a note", (locale, href, label) => {
    const html = renderToStaticMarkup(<EditorialMasthead locale={locale} variant="page" current="experience" />);
    expect(html).toContain(`<a href="${href}" class="masthead-nav-feature" aria-current="location">${label}</a>`);
    expect(html.match(/aria-current=/g)).toHaveLength(1);
  });

  it("keeps branding, navigation, and utilities in dedicated logical groups", () => {
    const html = renderToStaticMarkup(<EditorialMasthead locale="zh" />);

    expect(html).toContain('class="wordmark"');
    expect(html).toContain('class="masthead-nav"');
    expect(html).toContain('class="masthead-tools"');
    expect(html.indexOf('class="wordmark"')).toBeLessThan(html.indexOf('class="masthead-nav"'));
    expect(html.indexOf('class="masthead-nav"')).toBeLessThan(html.indexOf('class="masthead-tools"'));
    expect(html).toContain("观察和思考");
    expect(html).toContain("论文");
    expect(html).toContain("项目与开源");
    expect(html).toContain("联系");
  });

  it("renders only localized light and dark theme controls", () => {
    const html = renderToStaticMarkup(<EditorialMasthead locale="zh" />);

    expect(html).toContain("浅色");
    expect(html).toContain("深色");
    expect(html).not.toContain("跟随系统");
    expect((html.match(/<button/g) ?? [])).toHaveLength(2);
  });
});
