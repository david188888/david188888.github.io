import Link from "next/link";
import {
  AlignedPageShell,
  type AlignedPageSection,
} from "@/components/layout/AlignedPageShell";
import { localizedHref } from "@/i18n/links";
import { defaultLocale, type Locale } from "@/i18n/locales";
import { getMessages } from "@/i18n/messages";
import { getPublishedPosts, type LocalizedPost } from "@/lib/content/posts";

interface InsightsPageViewProps {
  locale?: Locale;
}

/**
 * Rough reading time: ~500 CJK characters or ~220 Latin words a minute.
 * Embedded HTML (diagrams, tables) only counts for its visible text, and link
 * targets are dropped so long URLs do not inflate the estimate.
 */
export function estimateReadingMinutes(body: string): number {
  const text = body
    .replace(/<[^>]+>/g, " ")
    .replace(/\]\([^)]*\)/g, "]");
  const cjk = text.match(/[\u3400-\u9fff]/g)?.length ?? 0;
  const words = text.replace(/[\u3400-\u9fff]/g, " ").match(/[A-Za-z0-9]+/g)?.length ?? 0;
  return Math.max(1, Math.round(cjk / 500 + words / 220));
}

export function buildInsightsSections(
  locale: Locale,
  posts: readonly LocalizedPost[]
): AlignedPageSection[] {
  const { insights } = getMessages(locale).pages;

  const sections: AlignedPageSection[] = [
    {
      id: "insights",
      label: insights.eyebrow,
      content: (
        <header>
          <p className="home-kicker">{insights.eyebrow}</p>
          <h1 className="home-hero-title">{insights.title}</h1>
          <p className="home-hero-summary">{insights.subtitle}</p>
        </header>
      ),
    },
    {
      id: "published",
      label: insights.publishedEyebrow,
      content: (
        <>
          <h2 className="sr-only">{insights.publishedTitle}</h2>
          <div className="insights-list-caption" aria-hidden="true">
            <span>{insights.publishedEyebrow}</span>
            <span>{String(posts.length).padStart(2, "0")} {locale === "zh" ? "篇 · 最新在前" : "memos · newest first"}</span>
          </div>
          <div className="home-evidence-list">
            {posts.length > 0 ? (
              posts.map((post) => (
                <Link
                  key={post.slug}
                  href={localizedHref(`/insights/${post.slug}/`, locale)}
                  className="home-latest-insight"
                >
                  {post.date ? <time dateTime={post.date}>{post.date}</time> : null}
                  <div className="insight-index-copy">
                    <h3 className="insight-index-title">{post.title}</h3>
                    {post.excerpt ? <p className="insight-index-excerpt">{post.excerpt}</p> : null}
                    <p className="insight-index-meta">
                      {post.tags.length > 0 ? (
                        <span className="insight-index-tags">
                          {post.tags.map((tag) => (
                            <span key={tag}>{tag}</span>
                          ))}
                        </span>
                      ) : null}
                      <span className="insight-index-time">
                        {locale === "zh"
                          ? `约 ${estimateReadingMinutes(post.body)} 分钟`
                          : `${estimateReadingMinutes(post.body)} min read`}
                      </span>
                      <span className="insight-index-more" aria-hidden="true">
                        {locale === "zh" ? "阅读全文 →" : "Read →"}
                      </span>
                    </p>
                  </div>
                </Link>
              ))
            ) : (
              <p className="home-profile-summary">{insights.futureNote}</p>
            )}
          </div>
        </>
      ),
    },
  ];

  return sections;
}

export function InsightsPageView({ locale = defaultLocale }: InsightsPageViewProps) {
  return (
    <AlignedPageShell
      locale={locale}
      mastheadCurrent="insights"
      className="aligned-page-shell--insights-list"
      sections={buildInsightsSections(locale, getPublishedPosts(locale))}
    />
  );
}
