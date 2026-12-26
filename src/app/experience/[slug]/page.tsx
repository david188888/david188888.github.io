import { notFound } from "next/navigation";
import { InternshipNotePageView } from "@/components/pages/InternshipNotePageView";
import { authorConfig } from "@/config/author";
import { getInternshipNotes } from "@/config/profile";
import { defaultLocale, isLocale } from "@/i18n/locales";

type NoteProps = { params: Promise<{ locale?: string; slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return getInternshipNotes(defaultLocale).map(({ slug }) => ({ slug }));
}

async function readNote({ params }: NoteProps) {
  const { locale = defaultLocale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const note = getInternshipNotes(locale).find((item) => item.slug === slug);
  if (!note) notFound();
  return { locale, note };
}

export async function generateMetadata(props: NoteProps) {
  const { locale, note } = await readNote(props);
  return { title: `${note.title} | ${note.company} | ${authorConfig.nameLocalized[locale]}`, description: note.summary };
}

export default async function InternshipPage(props: NoteProps) {
  return <InternshipNotePageView {...await readNote(props)} />;
}
