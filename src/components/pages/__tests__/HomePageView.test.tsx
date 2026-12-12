import React from "react";
import { existsSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import {
  educationRecords,
  internshipRecords,
  publicationRecords,
} from "@/config/profile";
import { authorConfig } from "@/config/author";
import { competitionRecords, openSourceProjects } from "@/config/projects";
import { getPublishedPosts } from "@/lib/content/posts";

vi.mock("next/link", () => ({
  default: ({ href, children, ...props }: React.AnchorHTMLAttributes<HTMLAnchorElement>) => (
    <a href={String(href)} {...props}>{children}</a>
  ),
}));

vi.mock("@/components/home/EditorialMasthead", () => ({
  EditorialMasthead: () => <header className="masthead">Masthead</header>,
}));

import { HomePageView } from "../HomePageView";
import { TradingAgentsPageView } from "../TradingAgentsPageView";
import HomePage from "@/app/page";

const sectionOrder = ["experience", "research", "education", "projects", "contact"];

function escapeHtml(value: string) {
  return value.replaceAll("&", "&amp;");
}

describe("HomePageView", () => {
  it("renders the unprefixed homepage in Chinese", () => {
    const html = renderToStaticMarkup(<HomePage />);

    expect(html).toBe(renderToStaticMarkup(<HomePageView locale="zh" />));
    educationRecords.forEach((record) => expect(html).toContain(record.institution.zh));
    expect(html).not.toContain("South China Normal University");
  });

  it("renders the approved reading order and opens on the latest essay", () => {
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
    expect(html).toContain("HongYu Liu");
    expect(html).toContain("South China Normal University");
    expect(html).toContain("Insta360");
    expect(html).not.toContain("home-section-rail");
  });

  it("links the profile to the configured Google Scholar page", () => {
    const html = renderToStaticMarkup(<HomePageView locale="en" />);

    expect(html).toContain(`href="${authorConfig.googlescholar.replaceAll("&", "&amp;")}"`);
    expect(html).toContain("Google Scholar");
  });

  it("shows the coursework recorded for each degree", () => {
    const html = renderToStaticMarkup(<HomePageView locale="en" />);

    expect(html).toContain("Market Microstructure and Algorithmic Trading");
    expect(html).toContain("Data Structures and Algorithms");
    expect(html).not.toContain("Matriculation: Sep 2026");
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
    competitionRecords.forEach((record) => {
      expect(html).toContain(`${record.award.zh} · ${record.awardTopPercent.zh}`);
      expect(englishHtml).toContain(`${record.award.en} · ${record.awardTopPercent.en}`);
    });
    expect(englishHtml).not.toContain("Percent");
    expect(html).not.toContain("获奖比例：");
  });

  it("does not show the future sample Insight", () => {
    const html = renderToStaticMarkup(<HomePageView locale="en" />);

    expect(html).not.toContain("future-post");
  });

  it("surfaces opening judgments without prefatory disclaimers and offers demos and competition reports", () => {
    const html = renderToStaticMarkup(<HomePageView locale="zh" />);
    expect(html).toContain("取代原先由搜索、应用商店和电商平台掌握的分发位置");
    expect(html).not.toContain("本文改写自我申请");
    expect(html).not.toContain("摘自本文");
    expect(html).not.toContain("推理中的 Prefill 处理输入");
    expect(html).toContain("项目与演示 ↗");
    expect(html).toContain("演示页面 ↗");
    publicationRecords.filter((record) => record.demo).forEach((record) => {
      expect(html).toContain(`href="${record.demo!.url}"`);
    });
    competitionRecords.forEach((record) => {
      expect(html).toContain(`href="${record.reportUrl}"`);
      expect(existsSync(`public${record.reportUrl}`)).toBe(true);
    });
    expect(html).toContain("IOSF Ventures");
    expect(html).not.toContain("IOSF Ventures (IOSG)");
    expect(html).toContain("当前开放机会");
    expect(html).not.toContain("现任 · Present");
    expect(html).toContain("行业分析和洞察与个人网站 · © 2026");
  });

  it("represents the newest published insights in an accessible auto-advancing carousel", () => {
    const posts = getPublishedPosts("en").slice(0, 5);
    const html = renderToStaticMarkup(<HomePageView locale="en" />);

    expect(html).toContain('aria-roledescription="carousel"');
    expect(html).toContain("Previous article");
    expect(html).toContain("Next article");
    expect(html).toContain(`1 / ${posts.length}`);
    expect(html).not.toContain("latest-insight-dots");
    expect(html).not.toContain("latest-insight-toggle");
    expect(html).not.toContain("Pause automatic rotation");

    const postLinks = posts.map((post) => `/en/insights/${post.slug}/`);
    expect((html.match(/class="latest-insight-slide"/g) ?? [])).toHaveLength(posts.length);
    postLinks.forEach((href, index) => {
      expect(html).toContain(`href="${href}"`);
      if (index > 0) expect(html.indexOf(postLinks[index - 1])).toBeLessThan(html.indexOf(href));
    });
    // The slide title is the article link; only the active slide is focusable.
    expect(html).toContain(`href="${postLinks[0]}" class="slide-link" tabindex="0"`);
    postLinks.slice(1).forEach((href) => {
      expect(html).toContain(`href="${href}" class="slide-link" tabindex="-1"`);
    });
    expect(html).toContain("Read full memo");
    expect(html).toContain(`Browse all ${posts.length} memos`);
    expect(html).toContain('href="/en/insights/"');
  });

  it.each(["en", "zh"] as const)("leads with the Scheme A positioning and key signals for %s", (locale) => {
    const html = renderToStaticMarkup(<HomePageView locale={locale} />);

    expect(html).not.toContain("profile-wave");
    expect(html).not.toContain("AI Research × Early-Stage Investing");
    expect(html).toContain("ICLR / TASLP");
    expect(html).not.toContain("ECAI '25 Oral");
    if (locale === "zh") {
      expect(html).toContain("AI 如何融入日常生活与端侧设备");
      expect(html).toContain("当前经历");
      expect(html).toContain("科研经历");
      expect(html).toContain("AI &amp; Agent");
      expect(html).toContain("多 Agent 投研系统（TradingAgents）");
      expect(html).not.toContain("语音算法工程");
    } else {
      expect(html).toContain("how AI blends into everyday life and edge devices");
      expect(html).toContain("Currently");
      expect(html).toContain("Research");
      expect(html).toContain("AI &amp; Agents");
      expect(html).toContain("Multi-agent research system (TradingAgents)");
    }
  });

  it("goes straight from the hero frame to the experience record without the investment lens bridge", () => {
    const zhHtml = renderToStaticMarkup(<HomePageView locale="zh" />);
    const enHtml = renderToStaticMarkup(<HomePageView locale="en" />);

    expect(zhHtml).not.toContain("lens-bridge");
    expect(zhHtml).not.toContain("投资与研究视角");
    expect(enHtml).not.toContain("INVESTMENT LENS");
    expect(zhHtml.indexOf('class="home-hero-frame"')).toBeLessThan(zhHtml.indexOf('id="experience"'));
  });

  it.each(["en", "zh"] as const)("renders every configured profile record for %s", (locale) => {
    const html = renderToStaticMarkup(<HomePageView locale={locale} />);

    educationRecords.forEach((record) => expect(html).toContain(record.institution[locale]));
    internshipRecords.forEach((record) => {
      expect(html).toContain(escapeHtml(record.company[locale]));
      expect(html).toContain(escapeHtml(record.role[locale]));
      record.works?.forEach((work) => {
        expect(html).toContain(escapeHtml(work.title));
        expect(html).toContain(work.url);
      });
    });
    publicationRecords.forEach((record) => expect(html).toContain(escapeHtml(record.title[locale])));
  });

  it.each(["en", "zh"] as const)("omits authorship rank and poster labels while keeping ECAI Oral in %s", (locale) => {
    const html = renderToStaticMarkup(<HomePageView locale={locale} />);

    expect(html).toContain('<span class="paper-venue"><span>ECAI 2025</span><span class="paper-venue-qual"> · Oral</span></span>');
    expect(html).toContain('<span class="paper-venue">ICLR 2026</span>');
    expect(html).toContain('<span class="paper-venue">IEEE/ACM Transactions on Audio, Speech, and Language Processing</span>');
    expect(html).toContain('<span class="paper-venue">ADMA 2025</span>');
    expect(html).not.toContain("paper-venue is-highlight");
    expect(html).not.toContain("First author");
    expect(html).not.toContain("Second author");
    expect(html).not.toContain("第一作者");
    expect(html).not.toContain("第二作者");
    expect(html).not.toContain("· Poster");
    expect(html).not.toContain("· 海报");
    expect(html).not.toContain("口头报告");
  });

  it("renders course scores as separate accessible badges", () => {
    const html = renderToStaticMarkup(<HomePageView locale="zh" />);

    expect(html).toContain('<span>Python程序设计基础</span>');
    expect(html).toContain('<span class="course-score" aria-label="99 points">99</span>');
    expect(html).not.toContain("Python程序设计基础（99分）");
  });
});

describe("TradingAgentsPageView", () => {
  it.each(["en", "zh"] as const)("credits upstream and links both repositories for %s", (locale) => {
    const html = renderToStaticMarkup(<TradingAgentsPageView locale={locale} />);

    expect(html).toContain("https://github.com/david188888/TradingAgents");
    expect(html).toContain("https://github.com/TauricResearch/TradingAgents");
    expect(html).toContain('poster="/images/tradingagents-demo-poster-20261008.jpg"');
    expect(html).toContain('src="/videos/tradingagents-demo-20261008.mp4"');
    expect(html).toContain(locale === "zh" ? "上游与个人扩展" : "Upstream and personal extension");
    expect(html).toContain(locale === "zh" ? "不构成投资建议" : "not investment advice");
    expect(html).toContain(locale === "zh" ? "当前 Reader 展示一条 2026 年 10 月 6 日保存的 002130.SZ 样例" : "The current Reader displays a saved 002130.SZ sample from 6 October 2026");
  });
});
