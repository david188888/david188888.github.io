import React from "react";
import { existsSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { educationRecords, internshipRecords, publicationRecords } from "@/config/profile";
import { authorConfig } from "@/config/author";
import { competitionRecords, openSourceProjects, tradingAgentsProject } from "@/config/projects";
import { LatestInsightCarousel } from "@/components/home/LatestInsightCarousel";
import { featuredResearch } from "@/config/featuredResearch";
import { getPublishedPosts } from "@/lib/content/posts";

vi.mock("next/link", () => ({
  default: ({ href, children, ...props }: React.AnchorHTMLAttributes<HTMLAnchorElement>) => (
    <a href={String(href)} data-router-hash={href?.startsWith("#") ? "" : undefined} {...props}>
      {children}
    </a>
  ),
}));

vi.mock("@/components/home/EditorialMasthead", () => ({
  EditorialMasthead: () => <header className="masthead">Masthead</header>,
}));

import { HomePageView } from "../HomePageView";
import { TradingAgentsPageView } from "../TradingAgentsPageView";
import HomePage from "@/app/page";
import InternshipPage, { generateMetadata, generateStaticParams } from "@/app/_experience/[slug]/page";

const sectionOrder = ["featured", "experience", "research", "projects", "education", "contact"];

function escapeHtml(value: string) {
  return value.replaceAll("&", "&amp;");
}

describe("HomePageView", () => {
  it("renders the unprefixed homepage in Chinese", () => {
    const html = renderToStaticMarkup(<HomePage />);

    expect(html).toBe(renderToStaticMarkup(<HomePageView locale="zh" />));
    educationRecords.forEach((record) => expect(html).toContain(record.institution.zh));
    expect(html).not.toContain("South China Normal University");
    expect(html).toContain('href="mailto:1697252093@qq.com"');
    expect(html).toContain("1697252093@qq.com");
    expect(html).toContain("1.8 万");
  });

  it("keeps the Gmail contact on the English homepage", () => {
    const html = renderToStaticMarkup(<HomePageView locale="en" />);

    expect(html).toContain(`href="mailto:${authorConfig.email.en}"`);
    expect(html).toContain(authorConfig.email.en);
    expect(html).not.toContain("1697252093@qq.com");
    expect(html).toContain("18,000");
  });

  it("renders the approved reading order and opens on the featured analysis", () => {
    const html = renderToStaticMarkup(<HomePageView locale="en" />);

    expect(html).toContain('id="profile-name"');
    sectionOrder.forEach((id) => expect(html).toContain(`id="${id}"`));
    sectionOrder.slice(1).forEach((id, index) => {
      expect(html.indexOf(`id="${sectionOrder[index]}"`)).toBeLessThan(html.indexOf(`id="${id}"`));
    });
    expect(html.indexOf('aria-roledescription="carousel"')).toBeLessThan(html.indexOf('id="experience"'));
    expect(html.indexOf("The Chinese University of Hong Kong, Shenzhen")).toBeLessThan(
      html.indexOf("South China Normal University")
    );
    expect(html).toContain("David Liu");
    expect(html).toContain("South China Normal University");
    expect(html).toContain("Insta360");
    expect(html).not.toContain("home-section-rail");
  });

  it("links the profile to the configured Google Scholar page", () => {
    const html = renderToStaticMarkup(<HomePageView locale="en" />);

    expect(html).toContain(`href="${authorConfig.googlescholar.replaceAll("&", "&amp;")}"`);
    expect(html).toContain("Google Scholar");
  });

  it("keeps education concise on the homepage", () => {
    const html = renderToStaticMarkup(<HomePageView locale="en" />);
    expect(html).toContain("July 2028 (expected)");
    expect(html).toContain("Software Engineering");
    expect(html).not.toContain("education-courses");
    expect(html).not.toContain("course-score");
  });

  it("keeps upstream credit and merged status honest in the projects section", () => {
    const html = renderToStaticMarkup(<HomePageView locale="zh" />);
    const englishHtml = renderToStaticMarkup(<HomePageView locale="en" />);

    expect(html).toContain("TauricResearch/TradingAgents");
    expect(html).toContain("上游项目");
    openSourceProjects.forEach((project) => {
      expect(html).toContain(project.name);
      project.contributions.forEach((contribution) => {
        expect(html).toContain(contribution.pullRequestUrl);
      });
    });
    expect(html).not.toContain("已合并");
    expect(html).not.toContain('class="contest"');
    expect(englishHtml).not.toContain('class="contest"');
    expect(englishHtml).not.toContain("Percent");
    expect(html).not.toContain("获奖比例：");
  });

  it("does not show the future sample Insight", () => {
    const html = renderToStaticMarkup(<HomePageView locale="en" />);

    expect(html).not.toContain("future-post");
  });

  it("surfaces opening judgments without prefatory disclaimers and links demos", () => {
    const html = renderToStaticMarkup(<HomePageView locale="zh" />);
    expect(html).toContain("我看好个人助手成为交易入口");
    expect(html).not.toContain("本文改写自我申请");
    expect(html).not.toContain("摘自本文");
    expect(html).not.toContain("推理中的 Prefill 处理输入");
    expect(html).toContain("项目与演示 ↗");
    expect(html).toContain("演示页面 ↗");
    publicationRecords
      .filter((record) => record.demo)
      .forEach((record) => {
        expect(html).toContain(`href="${record.demo!.url}"`);
      });
    competitionRecords.forEach((record) => {
      expect(html).not.toContain(`href="${record.reportUrl}"`);
      expect(existsSync(`public${record.reportUrl}`)).toBe(true);
    });
    expect(html).toContain("IOSF Ventures");
    expect(html).not.toContain("IOSF Ventures (IOSG)");
    expect(html).toContain("当前关注");
    expect(html).not.toContain("现任 · Present");
    expect(html).toContain("© 2026 刘泓宇");
  });

  it.each(["en", "zh"] as const)("links every featured analysis to a published %s article", (locale) => {
    const posts = getPublishedPosts(locale);
    const html = renderToStaticMarkup(<HomePageView locale={locale} />);
    const prefix = locale === "en" ? "/en" : "";
    expect(html).toContain("01 / 04");
    expect(html).toContain('class="carousel-track"');
    expect(featuredResearch.map((card) => card.zh.tab)).toEqual(["行业研究", "投资判断", "产业链", "商业分析"]);
    const carousel = html.split('class="essays"')[1].split("</section>")[0];
    expect(carousel).not.toContain("speech-grounding-gap");
    expect(carousel.match(/<article\b/g)).toHaveLength(4);
    expect(carousel.match(/tabindex="-1"/gi)).toHaveLength(3);
    expect(carousel.match(/aria-pressed="true"/g)).toHaveLength(1);
    expect(carousel).toContain(locale === "zh" ? "上一篇" : "Previous article");
    expect(carousel).toContain(locale === "en" ? "Next article" : "下一篇");
    const controls = carousel.split('class="turns"')[1].split("</div>")[0];
    expect(controls.match(/<button\b/g)).toHaveLength(2);
    expect(carousel).not.toMatch(/暂停轮播|继续轮播|(?:Pause|Play) carousel/);
    expect(html).toContain('href="' + prefix + '/insights/"');
    expect(html).toContain(`href="${prefix}${tradingAgentsProject.detailHref}"`);
    expect(html).toContain(tradingAgentsProject.featured[locale]);
    expect(html).toContain(tradingAgentsProject.summary[locale]);
    for (const card of featuredResearch) {
      expect(posts.some((post) => post.slug === card.slug)).toBe(true);
      expect(html).toContain('href="' + prefix + "/insights/" + card.slug + '/"');
      expect(html).toContain(card[locale].tab);
    }
  });

  it("never rotates to a draft or leaves empty controls when publication changes", () => {
    const render = (publishedSlugs: string[]) =>
      renderToStaticMarkup(<LatestInsightCarousel locale="zh" publishedSlugs={publishedSlugs} />);
    expect(render(["unpublished"])).toBe("");
    const only = render([featuredResearch[2].slug]);
    expect(only).toContain(featuredResearch[2].slug);
    expect(only).not.toContain(featuredResearch[0].slug);
    expect(only).not.toContain('class="turns"');
    expect(only).not.toContain('class="carousel-track"');
    expect(only).toContain('aria-hidden="false"');
  });

  it.each(["en", "zh"] as const)("keeps the %s profile focused and names local", (locale) => {
    const html = renderToStaticMarkup(<HomePageView locale={locale} />);
    const profile = html.split('id="featured"')[0];
    const name = locale === "zh" ? "刘泓宇" : "David Liu";
    expect(profile).toContain('<h1 id="profile-name">' + name + "</h1>");
    expect(profile).toContain(locale === "zh" ? "个人简历" : "Résumé");
    expect(profile).toContain(`href="/files/Resume_${locale}.pdf"`);
    const focus = locale === "zh"
      ? "企业战略、战略投资与 AI 商业化"
      : "Corporate strategy, investing and AI commercialization";
    expect(profile.indexOf(focus)).toBeGreaterThan(profile.indexOf('class="study"'));
    expect(profile.indexOf(focus)).toBeLessThan(profile.indexOf("IOSF Ventures"));
    expect(html).not.toMatch(/Hongyu Liu/i);
    if (locale === "zh") expect(html).not.toContain("David Liu");
    for (const key of ["IOSF Ventures", "Insta360", "GitHub", "Google Scholar"]) {
      expect(profile).toContain(key);
    }
    const selected = html.split('id="featured"')[1].split('id="experience"')[0];
    expect(selected).toContain("ICLR 2026");
    expect(selected).toContain("TradingAgents");
    expect(html).toContain("IEEE/ACM TASLP");
    expect(profile).not.toContain("TradingAgents");
    expect(profile).toContain('href="/files/Resume_' + locale + '.pdf"');
    expect(existsSync(`public/files/Resume_${locale}.pdf`)).toBe(true);
    expect(profile).not.toMatch(
      /Z Potentials|安菲翁|Amphion|港中深语音团队|speech team|第二作者|Second author/
    );
    expect(html).toContain('src="/images/david-liu.png"');
    expect(existsSync("public/images/david-liu.png")).toBe(true);
  });

  it.each(["en", "zh"] as const)("keeps %s profile jumps in the router history", (locale) => {
    const html = renderToStaticMarkup(<HomePageView locale={locale} />);
    const profile = html.split('id="experience"')[0];
    for (const id of ["iosf-ventures-ai-investment", "insta360-speech-algorithm", "voxprivacy", "contact"]) {
      expect(profile).toContain(`href="#${id}" data-router-hash=""`);
      expect(html).toContain(`id="${id}"`);
    }
  });

  it.each(["zh", "en"] as const)("keeps a single contact prompt and the %s address in the footer", (locale) => {
    const html = renderToStaticMarkup(<HomePageView locale={locale} />);
    const [body, footer] = html.split('<footer class="foot"');
    const action = locale === "zh" ? "联系我" : "Contact me";
    expect(body.split(action)).toHaveLength(2);
    expect(body).not.toContain("mailto:");
    expect(footer).not.toContain(action);
    expect(footer).toContain("mailto:" + authorConfig.email[locale]);
    expect(footer).toContain("© 2026 " + authorConfig.nameLocalized[locale]);
  });

  it("keeps the hero and selected work before experience", () => {
    const zhHtml = renderToStaticMarkup(<HomePageView locale="zh" />);
    const enHtml = renderToStaticMarkup(<HomePageView locale="en" />);

    expect(zhHtml).not.toContain("lens-bridge");
    expect(zhHtml).not.toContain("投资与研究视角");
    expect(enHtml).not.toContain("INVESTMENT LENS");
    expect(zhHtml).toContain('class="intro"');
    expect(zhHtml.indexOf('class="intro"')).toBeLessThan(zhHtml.indexOf('id="featured"'));
    expect(zhHtml.indexOf('id="featured"')).toBeLessThan(zhHtml.indexOf('id="experience"'));
  });

  it.each(["en", "zh"] as const)("renders every configured profile record for %s", (locale) => {
    const html = renderToStaticMarkup(<HomePageView locale={locale} />);

    educationRecords.forEach((record) => expect(html).toContain(record.institution[locale]));
    internshipRecords.forEach((record) => {
      expect(html).toContain(escapeHtml(record.homeCompany?.[locale] ?? record.company[locale]));
      expect(html).toContain(escapeHtml(record.role[locale]));
      expect(html).toContain(`id="${record.id}"`);
      expect(html).toContain(escapeHtml(record.description[locale]));
      record.works?.forEach((work) => {
        expect(html).toContain(escapeHtml(work.title));
        expect(html).toContain(work.url);
      });
    });
    publicationRecords.forEach((record) =>
      expect(html).toContain(escapeHtml(record.homeTitle?.[locale] ?? record.title[locale]))
    );
  });

  it.each(["en", "zh"] as const)("introduces the work and evidence without naming collaborators in %s", (locale) => {
    const html = renderToStaticMarkup(<HomePageView locale={locale} />);
    const research = html.split('id="research"')[1].split("</section>")[0];
    const intro = research.split("</header>")[0];
    expect(research).not.toMatch(/合作|港中深|香港中文大学|collaborat|CUHK|speech team/i);
    expect(intro).toContain(locale === "zh" ? "意图" : "intent");
    expect(intro).toContain(locale === "zh" ? "主导搭建" : "I led");
    expect(intro).toContain(locale === "zh" ? "中英双语" : "Chinese and English");
    for (const paper of publicationRecords) {
      const entry = research.split('id="' + paper.id + '"')[1].split("</article>")[0];
      expect(entry).toContain(paper.paperUrl);
      expect(entry).toContain(escapeHtml((paper.homeDescription ?? paper.description)[locale]));
    }
  });

  it.each(["en", "zh"] as const)("omits second-author and acceptance labels in %s paper details", (locale) => {
    const html = renderToStaticMarkup(<HomePageView locale={locale} />);
    const research = html.split('id="research"')[1].split("</section>")[0];
    expect(research).toContain("ECAI 2025");
    expect(research).toContain("Oral");
    expect(research).toContain("ICLR 2026");
    expect(research).toContain("IEEE/ACM TASLP");
    expect(research).toContain("ADMA 2025");
    expect(research).not.toMatch(/第二作者|Second author|已录用|Accepted/);
    expect(research).toContain(locale === "zh" ? "第一作者" : "First author");
    expect(research).not.toMatch(/Poster|海报/);
  });
});

describe("Internship previews", () => {
  it.each(["zh", "en"] as const)("shares one quiet %s writing note above both cards", (locale) => {
    const html = renderToStaticMarkup(<HomePageView locale={locale} />);
    const chapter = html.split('id="experience"')[1].split("</section>")[0];
    const note = locale === "zh"
      ? "有些想法，几行字说不完。我正慢慢把它们写成手记。"
      : "Some thoughts need more than a few lines. I’m writing them down, little by little.";
    expect(chapter.split(note)).toHaveLength(2);
    const header = chapter.split("</header>")[0];
    expect(header).toContain(note);
    expect(header).not.toMatch(/<(a|button)\b|tabindex=/);
  });

  it("keeps the note pages out of the default and localized routes", () => {
    for (const root of ["src/app", "src/app/[locale]"]) {
      expect(existsSync(`${root}/experience/[slug]/page.tsx`)).toBe(false);
    }
  });

  it.each(["zh", "en"] as const)("shows the original %s descriptions in non-interactive cards", (locale) => {
    const home = renderToStaticMarkup(<HomePageView locale={locale} />);
    const chapter = home.split('id="experience"')[1].split("</section>")[0];
    const cards = chapter.match(/<article class="internship-card"[^>]*>[\s\S]*?<\/article>/g) ?? [];
    expect(cards).toHaveLength(2);
    expect(chapter.match(/class="experience-row"/g)).toHaveLength(2);
    expect(home).not.toMatch(/\/experience\/|阅读实习手记|Read my notes/);
    for (const record of internshipRecords) {
      if (!record.note) continue;
      const card = cards.find((markup) => markup.includes(`id="${record.id}"`));
      expect(card).toContain(escapeHtml(record.description[locale]));
      expect(card).toContain('class="internship-illustration"');
      expect(card).not.toMatch(/<(a|button)\b|tabindex=|role="(link|button)"|note-open/);
      const note = record.note[locale];
      for (const text of [note.title, note.summary, note.lead]) expect(home).not.toContain(escapeHtml(text));
    }
  });
});

describe("Internship note drafts", () => {
  it("retains both drafts for preview", () => {
    expect(generateStaticParams()).toEqual([{ slug: "iosf" }, { slug: "insta360" }]);
  });

  it.each(["zh", "en"] as const)("can still render the unpublished %s notes", async (locale) => {
    const prefix = locale === "en" ? "/en/" : "/";
    for (const record of internshipRecords) {
      if (!record.note) continue;
      const { slug } = record.note;
      const note = record.note[locale];
      const props = { params: Promise.resolve({ slug, ...(locale === "en" ? { locale } : {}) }) };
      const html = renderToStaticMarkup(await InternshipPage(props));
      expect((await generateMetadata(props)).title).toContain(note.title);
      expect(html).toContain(`<h1>${escapeHtml(note.title)}</h1>`);
      expect(html).toContain(escapeHtml(note.lead));
      expect(html).not.toMatch(/提纲预览|OUTLINE/);
      for (const section of note.sections) {
        expect(html).toContain(escapeHtml(section.heading));
        for (const paragraph of section.paragraphs) expect(html).toContain(escapeHtml(paragraph));
        if (section.takeaway) expect(html).toContain(escapeHtml(section.takeaway));
        for (const [label, meaning] of section.example ?? []) {
          expect(html).toContain(escapeHtml(label));
          expect(html).toContain(escapeHtml(meaning));
        }
        if (section.reading) {
          const { href } = section.reading;
          expect(html).toContain(`href="${prefix}${href.slice(1)}"`);
          expect(getPublishedPosts(locale).some((post) => href === `/insights/${post.slug}/`)).toBe(true);
        }
      }
      expect(html.indexOf(escapeHtml(note.lead))).toBeLessThan(html.indexOf('<section class="note-section">'));
      expect(html).not.toContain(escapeHtml(record.description[locale]));
      expect(html).toContain(`href="${prefix}#experience"`);
      expect(html).toContain(`href="${prefix}experience/${slug === "iosf" ? "insta360" : "iosf"}/"`);
    }
  });
});

describe("TradingAgentsPageView", () => {
  it.each(["en", "zh"] as const)("credits upstream and links both repositories for %s", (locale) => {
    const html = renderToStaticMarkup(<TradingAgentsPageView locale={locale} />);

    expect(html).toContain("https://github.com/david188888/TradingAgents");
    expect(html).toContain("https://github.com/TauricResearch/TradingAgents");
    expect(html).toContain('poster="/images/tradingagents-demo-poster-20261213.jpg"');
    expect(html).toContain('src="/videos/tradingagents-demo-20261213.mp4"');
    expect(html).toContain(locale === "zh" ? "A 股投研与证据核查" : "A-share research and evidence verification");
    expect(html).toContain("TauricResearch/TradingAgents");
    expect(html).toContain("ARCHITECTURE.md");
    expect(html).toContain("a-stock-data");
    expect(html).toContain("Sascha Ende");
    expect(html).toContain(locale === "zh" ? "不构成投资建议" : "not investment advice");
    expect(html).toContain("002130.SZ");
    expect(html).toContain(locale === "zh" ? "2026 年 12 月 13 日" : "13 December 2026");
    expect(html.indexOf("002130.SZ")).toBeLessThan(html.indexOf('class="ta-steps"'));
  });
});
