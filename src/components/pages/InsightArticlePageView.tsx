import Link from "next/link";
import {
  AlignedPageShell,
  type AlignedPageSection,
} from "@/components/layout/AlignedPageShell";
import { defaultLocale, type Locale } from "@/i18n/locales";
import { localizedHref } from "@/i18n/links";
import { getMessages } from "@/i18n/messages";
import { AnnotationControls } from "@/components/insights/AnnotationControls";
import { CitationNavigator } from "@/components/insights/CitationNavigator";
import { InsightBody } from "@/components/insights/InsightBody";
import { InsightToc } from "@/components/insights/InsightToc";
import { getPostHeadings, type LocalizedPost } from "@/lib/content/posts";

interface InsightArticlePageViewProps {
  locale?: Locale;
  post: LocalizedPost;
}

export function buildInsightArticleSections(
  locale: Locale,
  post: LocalizedPost
): AlignedPageSection[] {
  const { insights, stats } = getMessages(locale).pages;
  const insightsHref = localizedHref("/insights/", locale);

  return [
    {
      id: "article",
      label: insights.articleLabel,
      content: (
        <header className="insight-article-header">
          <Link className="insight-article-back" href={insightsHref}>
            ← {insights.backToInsights}
          </Link>
          {post.date ? <time className="home-kicker" dateTime={post.date}>{post.date}</time> : null}
          <h1 className="home-hero-title">{post.title}</h1>
          {post.excerpt ? <p className="home-hero-summary">{post.excerpt}</p> : null}
        </header>
      ),
    },
    {
      id: "reading",
      label: insights.readingLabel,
      className: "insight-reading-section",
      content: (
        <>
          <AnnotationControls
            slug={post.slug}
            locale={locale}
            labels={{
              ...insights.annotations,
              // The annotation tools reuse the stats page credentials, so the
              // form labels come from the same place rather than being copied.
              credentials: {
                username: stats.username,
                password: stats.password,
                signIn: stats.signIn,
                invalidCredentials: stats.invalidCredentials,
              },
            }}
          />
          <InsightToc
            headings={getPostHeadings(post.body)}
            label={locale === "zh" ? "目录" : "Contents"}
          />
          <article className="aligned-article-prose prose max-w-none prose-headings:font-serif">
            <h2 className="sr-only">{insights.readingLabel}</h2>
            <InsightBody body={post.body} citationBackLabel={insights.backToCitation} />
          </article>
          <CitationNavigator />
        </>
      ),
    },
  ];
}

export function InsightArticlePageView({
  locale = defaultLocale,
  post,
}: InsightArticlePageViewProps) {
  return (
    <AlignedPageShell
      locale={locale}
      mastheadCurrent="insights"
      className="aligned-page-shell--article"
      readingProgress
      sections={buildInsightArticleSections(locale, post)}
    />
  );
}
