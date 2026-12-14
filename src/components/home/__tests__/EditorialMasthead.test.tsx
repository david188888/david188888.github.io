import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/link", () => ({
  default: ({ href, children, ...props }: React.AnchorHTMLAttributes<HTMLAnchorElement>) => (
    <a href={String(href)} {...props}>{children}</a>
  ),
}));

vi.mock("@/components/navigation/LanguageSwitcher", () => ({
  LanguageSwitcher: () => <div className="masthead-lang">中文 EN</div>,
}));

import { EditorialMasthead } from "../EditorialMasthead";

describe("EditorialMasthead", () => {
  it.each([
    ["zh", "/insights/", "深度研究"],
    ["en", "/en/insights/", "Analysis"],
  ] as const)("links the %s home navigation to the insights page", (locale, href, label) => {
    const html = renderToStaticMarkup(<EditorialMasthead locale={locale} />);

    expect(html).toContain(`<a href="${href}" class="masthead-nav-feature">${label}</a>`);
  });

  it("marks the insights link as the current page only when asked", () => {
    expect(renderToStaticMarkup(<EditorialMasthead locale="zh" />)).not.toContain("aria-current");
    expect(renderToStaticMarkup(<EditorialMasthead locale="zh" variant="page" current="insights" />)).toContain(
      '<a href="/insights/" class="masthead-nav-feature" aria-current="page">深度研究</a>'
    );
  });

  it("keeps branding, navigation, and utilities in dedicated logical groups", () => {
    const html = renderToStaticMarkup(<EditorialMasthead locale="zh" />);

    expect(html).toContain('class="wordmark"');
    expect(html).toContain('class="masthead-nav"');
    expect(html).toContain('class="masthead-tools"');
    expect(html.indexOf('class="wordmark"')).toBeLessThan(html.indexOf('class="masthead-nav"'));
    expect(html.indexOf('class="masthead-nav"')).toBeLessThan(html.indexOf('class="masthead-tools"'));
    expect(html).toContain("深度研究");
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
