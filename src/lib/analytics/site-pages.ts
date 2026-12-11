import { getPublishedPosts } from "@/lib/content/posts";
import type { PageTitleDirectory } from "./page-titles";

/**
 * Builds a serializable lookup map of all site routes and published Insight
 * articles in both locales so the client-side stats dashboard can display
 * human-readable titles instead of raw URL slugs.
 */
export function buildPageTitleDirectory(): PageTitleDirectory {
  const directory: PageTitleDirectory = {
    "/": { title: "个人主页", locale: "zh", canonicalPath: "/" },
    "/en/": { title: "Homepage", locale: "en", canonicalPath: "/" },
    "/insights/": { title: "行业观察 · 全部文章", locale: "zh", canonicalPath: "/insights/" },
    "/en/insights/": { title: "Industry Memos", locale: "en", canonicalPath: "/insights/" },
    "/projects/tradingagents/": {
      title: "TradingAgents 项目",
      locale: "zh",
      canonicalPath: "/projects/tradingagents/",
    },
    "/en/projects/tradingagents/": {
      title: "TradingAgents Project",
      locale: "en",
      canonicalPath: "/projects/tradingagents/",
    },
    "/cv/": { title: "个人简历 (CV)", locale: "zh", canonicalPath: "/cv/" },
    "/en/cv/": { title: "Curriculum Vitae", locale: "en", canonicalPath: "/cv/" },
    "/publications/": { title: "学术论文", locale: "zh", canonicalPath: "/publications/" },
    "/en/publications/": { title: "Publications", locale: "en", canonicalPath: "/publications/" },
    "/talks/": { title: "演讲与报告", locale: "zh", canonicalPath: "/talks/" },
    "/en/talks/": { title: "Talks & Presentations", locale: "en", canonicalPath: "/talks/" },
    "/teaching/": { title: "教学经历", locale: "zh", canonicalPath: "/teaching/" },
    "/en/teaching/": { title: "Teaching", locale: "en", canonicalPath: "/teaching/" },
    "/posts/": { title: "文章归档", locale: "zh", canonicalPath: "/posts/" },
    "/en/posts/": { title: "Posts Archive", locale: "en", canonicalPath: "/posts/" },
    "/sitemap/": { title: "站点地图", locale: "zh", canonicalPath: "/sitemap/" },
    "/en/sitemap/": { title: "Sitemap", locale: "en", canonicalPath: "/sitemap/" },
    "/terms/": { title: "条款与隐私", locale: "zh", canonicalPath: "/terms/" },
    "/en/terms/": { title: "Terms & Privacy", locale: "en", canonicalPath: "/terms/" },
    "/stats/": { title: "站点统计", locale: "zh", canonicalPath: "/stats/" },
    "/en/stats/": { title: "Site Statistics", locale: "en", canonicalPath: "/stats/" },
  };

  for (const post of getPublishedPosts("zh")) {
    const path = `/insights/${post.slug}/`;
    directory[path] = {
      title: post.title,
      locale: "zh",
      canonicalPath: path,
    };
  }

  for (const post of getPublishedPosts("en")) {
    const canonicalPath = `/insights/${post.slug}/`;
    const path = `/en${canonicalPath}`;
    directory[path] = {
      title: post.title,
      locale: "en",
      canonicalPath,
    };
  }

  return directory;
}
