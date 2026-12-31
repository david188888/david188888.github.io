import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/link", () => ({
  default: ({ href, children, ...props }: React.AnchorHTMLAttributes<HTMLAnchorElement>) => (
    <a href={String(href)} data-router-hash={href?.startsWith("#") ? "" : undefined} {...props}>{children}</a>
  ),
}));

vi.mock("next/navigation", () => ({ usePathname: () => "/" }));

import { EditorialMasthead } from "../EditorialMasthead";

describe("EditorialMasthead", () => {
  it.each([
    ["zh", "/insights/", "观察和思考"],
    ["en", "/en/insights/", "Writing"],
  ] as const)("links the %s home navigation to the insights page", (locale, href, label) => {
    const html = renderToStaticMarkup(<EditorialMasthead locale={locale} />);

    expect(html).toContain(`<a href="${href}">${label}</a>`);
  });

  it("uses the same router for section jumps and page links so Back restores the homepage", () => {
    const html = renderToStaticMarkup(<EditorialMasthead locale="zh" />);
    for (const section of ["experience", "research", "projects", "education"]) {
      expect(html).toContain(`href="#${section}" data-router-hash=""`);
    }
  });

  it("marks the insights link as the current page only when asked", () => {
    expect(renderToStaticMarkup(<EditorialMasthead locale="zh" />)).not.toContain("aria-current");
    expect(renderToStaticMarkup(<EditorialMasthead locale="zh" variant="page" current="insights" />)).toContain(
      '<a href="/insights/" aria-current="page">观察和思考</a>'
    );
  });

  it.each([
    ["zh", "/#experience", "实习"],
    ["en", "/en/#experience", "Experience"],
  ] as const)("marks the %s experience section when reading a note", (locale, href, label) => {
    const html = renderToStaticMarkup(<EditorialMasthead locale={locale} variant="page" current="experience" />);
    expect(html).toContain(`<a href="${href}" aria-current="location">${label}</a>`);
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
    expect(html).toContain("开源");
    expect(html).not.toContain("#contact");
    expect(html).toContain('class="monogram" lang="en">DL<span>.</span>');
    expect(html).toContain('aria-controls="main-navigation"');
    expect(html).toContain('aria-expanded="false"');
  });

  it.each([
    ["zh", "中文", "English", "/en/", "en"],
    ["en", "English", "中文", "/", "zh-CN"],
  ] as const)("shows the current %s language and keeps the alternate link in a closed picker", (locale, label, alternate, href, lang) => {
    const html = renderToStaticMarkup(<EditorialMasthead locale={locale} />);
    const trigger = html.split('class="language-toggle"')[1].split("</button>")[0];
    expect(trigger).toContain('aria-controls="language-options" aria-expanded="false"');
    expect(trigger).toContain(`</svg>${label}<svg`);
    expect(html).toContain('id="language-options" class="language-options" hidden=""');
    expect(html).toContain(`aria-pressed="true">${label}`);
    expect(html).toContain(`href="${href}" class="masthead-lang" hrefLang="${lang}" lang="${lang}">${alternate}</a>`);
  });

  it("renders only localized light and dark theme controls", () => {
    const html = renderToStaticMarkup(<EditorialMasthead locale="zh" />);

    expect(html).toContain("浅色");
    expect(html).toContain("深色");
    expect(html).not.toContain("跟随系统");
    expect(html.match(/class="ed-theme-switch"/g)).toHaveLength(1);
    expect(html.match(/class="menu-toggle"/g)).toHaveLength(1);
  });
});
