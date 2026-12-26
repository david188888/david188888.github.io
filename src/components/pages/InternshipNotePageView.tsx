import Link from "next/link";
import "@/components/home/editorial.css";
import { EditorialFooter } from "@/components/home/EditorialFooter";
import { EditorialMasthead } from "@/components/home/EditorialMasthead";
import { InternshipIllustration } from "@/components/home/InternshipIllustration";
import { editorialThemeScript } from "@/components/home/editorialTheme";
import { getInternshipNotes } from "@/config/profile";
import { authorConfig } from "@/config/author";
import { localizedHref } from "@/i18n/links";
import type { Locale } from "@/i18n/locales";

interface NoteProps {
  locale: Locale;
  note: ReturnType<typeof getInternshipNotes>[number];
}

export function InternshipNotePageView({ locale, note }: NoteProps) {
  const zh = locale === "zh";
  const other = getInternshipNotes(locale).find((item) => item.id !== note.id);
  const back = localizedHref("/#experience", locale);
  return (
    <div className="ed-root ed-note" lang={zh ? "zh-CN" : "en"}>
      <script dangerouslySetInnerHTML={{ __html: editorialThemeScript }} />
      <div className="ed-site">
        <EditorialMasthead locale={locale} variant="page" current="experience" />
        <main>
          <article>
            <header className="note-hero">
              <div className="note-identity">
                <p className="chapter-label">{zh ? "实习手记" : "INTERNSHIP NOTES"}</p>
                <p className="record-org">{note.company}</p>
                <p className="note-role">{note.role}</p>
                <p className="note-period">{note.time} · {note.meta}</p>
                <InternshipIllustration slug={note.slug} />
              </div>
              <div>
                <h1>{note.title}</h1>
                <p className="note-lead">{note.lead}</p>
                <p className="note-credit">{authorConfig.nameLocalized[locale]}</p>
              </div>
            </header>
            {note.sections.map(({ heading, paragraphs, example, takeaway, reading }) => (
              <section className="note-section" key={heading}>
                <h2>{heading}</h2>
                <div>
                  {paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                  {example && (
                    <dl className="note-example">
                      {example.map(([label, meaning]) => (
                        <div key={label}>
                          <dt>{label}</dt>
                          <dd>{meaning}</dd>
                        </div>
                      ))}
                    </dl>
                  )}
                  {takeaway && <p>{takeaway}</p>}
                  {reading && (
                    <Link className="note-reading" href={localizedHref(reading.href, locale)}>
                      {reading.label} <span aria-hidden="true">→</span>
                    </Link>
                  )}
                </div>
              </section>
            ))}
          </article>
          <nav className="note-navigation" aria-label={zh ? "实习手记导航" : "Internship notes"}>
            <Link href={back}>{zh ? "← 返回实习经历" : "← Back to experience"}</Link>
            {other && (
              <Link href={localizedHref(`/experience/${other.slug}/`, locale)}>
                {zh ? "另一篇手记" : "More notes"} · {other.company} →
              </Link>
            )}
          </nav>
        </main>
        <EditorialFooter locale={locale} />
      </div>
    </div>
  );
}
