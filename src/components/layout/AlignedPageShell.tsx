import "@/components/home/editorial.css";
import { EditorialMasthead } from "@/components/home/EditorialMasthead";
import { editorialThemeScript } from "@/components/home/editorialTheme";
import { EditorialFooter } from "@/components/home/EditorialFooter";
import { ReadingProgress } from "@/components/insights/ReadingProgress";
import { defaultLocale, type Locale } from "@/i18n/locales";
import type { AlignedPageSection } from "./AlignedSections";

interface AlignedPageShellProps {
  locale?: Locale;
  sections: readonly AlignedPageSection[];
  /** 页面级修饰符，用来覆盖栅格变量（例如某一页需要更宽/更窄的左栏）。 */
  className?: string;
  /** Add the reading indicator and space for the article contents. */
  readingProgress?: boolean;
  /** Masthead section to mark as the current page. */
  mastheadCurrent?: "insights";
}

export function AlignedPageShell({
  locale = defaultLocale,
  sections,
  className,
  readingProgress = false,
  mastheadCurrent,
}: AlignedPageShellProps) {
  return (
    <div className={readingProgress ? "ed-root ed-article" : "ed-root ed-archive"} lang={locale === "zh" ? "zh-CN" : "en"}>
      <script dangerouslySetInnerHTML={{ __html: editorialThemeScript }} />
      <div className="ed-site">
        <EditorialMasthead locale={locale} variant="page" current={mastheadCurrent} />
        {readingProgress && <ReadingProgress />}
        <main
          className={`home-motion-shell aligned-page-shell ${
            className ?? ""
          }`.trim()}
          data-locale={locale}
        >
          {sections.map((section) => (
            <section
              key={section.id}
              id={section.id}
              aria-label={section.label}
              className={`aligned-section-row ${section.className ?? ""}`.trim()}
            >
              {section.content}
            </section>
          ))}
        </main>
        <EditorialFooter locale={locale} />
      </div>
    </div>
  );
}

export type { AlignedPageSection } from "./AlignedSections";
