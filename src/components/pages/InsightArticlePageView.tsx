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
import { estimateReadingMinutes } from "./InsightsPageView";
import { ReadingFigures } from "@/components/insights/ReadingFigures";
import { InsightToc } from "@/components/insights/InsightToc";
import { getPostHeadings, type LocalizedPost } from "@/lib/content/posts";

interface InsightArticlePageViewProps {
  locale?: Locale;
  post: LocalizedPost;
}

function ArticleTitle({ title }: { title: string }) {
  const prefix = title.match(/^(.{1,32}?(?:：|: ))(.+)$/u);
  if (prefix) {
    return <><span className="title-prefix">{prefix[1]}</span>{prefix[2]}</>;
  }
  return title.split(/(?<=，)/u).map((phrase, index) => (
    <span className="title-phrase" key={index}>{phrase}</span>
  ));
}

export function buildInsightArticleSections(
  locale: Locale,
  post: LocalizedPost
): AlignedPageSection[] {
  const { insights, stats } = getMessages(locale).pages;
  const insightsHref = localizedHref("/insights/", locale);
  const zh = locale === "zh";
  const minutes = estimateReadingMinutes(post.body);

  return [
    {
      id: "article",
      label: insights.articleLabel,
      content: (
        <header className="insight-article-header">
          <div className="article-meta">
            <Link className="insight-article-back" href={insightsHref} aria-label={insights.backToInsights}>
              ← {zh ? "观察和思考" : "Writing"}
            </Link>
            <span>
              {post.date && <><time dateTime={post.date}>{post.date}</time> · </>}
              {zh ? `约 ${minutes} 分钟` : `${minutes} min read`}
            </span>
          </div>
          <h1 className="home-hero-title"><ArticleTitle title={post.title} /></h1>
          {post.excerpt ? <p className="home-hero-summary">{post.excerpt}</p> : null}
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
        </header>
      ),
    },
    {
      id: "reading",
      label: insights.readingLabel,
      className: "insight-reading-section",
      content: (
        <>
          <InsightToc
            headings={getPostHeadings(post.body)}
            locale={locale}
          />
          <article className="aligned-article-prose">
            <h2 className="sr-only">{insights.readingLabel}</h2>
            <InsightBody body={post.body} citationBackLabel={insights.backToCitation} />
          </article>
          <ReadingFigures locale={locale} />
          <CitationNavigator />
          <nav className="article-end" aria-label={zh ? "文章导航" : "Article navigation"}>
            <Link href={insightsHref}>← {zh ? "全部文章" : "All writing"}</Link>
            <a href="#top">{zh ? "回到顶部" : "Back to top"} ↑</a>
          </nav>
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
