import Link from "next/link";
import { LanguageSwitcher } from "@/components/navigation/LanguageSwitcher";
import { localizedHref } from "@/i18n/links";
import { defaultLocale, type Locale } from "@/i18n/locales";
import { EditorialThemeToggle } from "./EditorialThemeToggle";

const sectionLinks = [
  { id: "insights", href: "/insights/", label: { en: "Blog", zh: "观察和思考" } },
  { id: "experience", href: "#experience", label: { en: "Experience", zh: "实习" } },
  { id: "projects", href: "#projects", label: { en: "Projects", zh: "项目与开源" } },
  { id: "research", href: "#research", label: { en: "Papers", zh: "论文" } },
  { id: "education", href: "#education", label: { en: "Education", zh: "教育" } },
  { id: "contact", href: "#contact", label: { en: "Contact", zh: "联系" } },
];

/**
 * `home` anchors to the section on the current page, `page` points the same
 * links back at the homepage sections, and `project` swaps them for a single
 * return link.
 */
export type EditorialMastheadVariant = "home" | "page" | "project";

interface EditorialMastheadProps {
  locale?: Locale;
  variant?: EditorialMastheadVariant;
  /** Section the current page belongs to; its link is marked `aria-current`. */
  current?: "insights" | "experience";
}

function sectionHref(href: string, variant: EditorialMastheadVariant, locale: Locale) {
  if (variant === "home" || !href.startsWith("#")) return localizedHref(href, locale);
  return localizedHref(`/${href}`, locale);
}

export function EditorialMasthead({
  locale = defaultLocale,
  variant = "home",
  current,
}: EditorialMastheadProps) {
  const navLabel = locale === "zh" ? "页面导航" : "Page navigation";
  const currentType = current === "experience" ? "location" : "page";

  return (
    <header className="masthead">
      <Link className="wordmark" href={localizedHref("/", locale)}>
        {locale === "zh" ? "主页" : "Home"}
        <span>.</span>
      </Link>
      {variant === "project" ? (
        <nav className="masthead-nav" aria-label={navLabel}>
          <Link href={localizedHref("/#projects", locale)}>
            {locale === "zh" ? "← 返回项目与开源" : "← Back to projects"}
          </Link>
        </nav>
      ) : (
        <nav className="masthead-nav" aria-label={navLabel}>
          {sectionLinks.map((item) => {
            const href = sectionHref(item.href, variant, locale);
            // The notes live under a homepage section rather than an index page.
            const linkProps = {
              className: item.id === (current ?? "insights") ? "masthead-nav-feature" : undefined,
              "aria-current": item.id === current ? currentType : undefined,
            } as const;
            // Keep hash jumps in the router history so Back can restore the section.
            return (
              <Link key={item.id} href={href} {...linkProps}>
                {item.label[locale]}
              </Link>
            );
          })}
        </nav>
      )}
      <div className="masthead-tools">
        {variant === "home" ? (
          <Link
            className="masthead-lang"
            href={locale === "zh" ? "/en/" : "/"}
            hrefLang={locale === "zh" ? "en" : "zh-CN"}
          >
            <span className="masthead-globe" aria-hidden="true" />
            {locale === "zh" ? "English" : "中文"} ↗
          </Link>
        ) : (
          <LanguageSwitcher variant="editorial" />
        )}
        <span className="masthead-divider" aria-hidden="true" />
        <EditorialThemeToggle locale={locale} />
      </div>
    </header>
  );
}
