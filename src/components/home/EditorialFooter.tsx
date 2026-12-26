import Link from "next/link";
import { authorConfig } from "@/config/author";
import { localizedHref } from "@/i18n/links";
import type { Locale } from "@/i18n/locales";
import { EditorialPaletteNote } from "./EditorialPaletteNote";

export function EditorialFooter({ locale, home = false }: { locale: Locale; home?: boolean }) {
  const name = authorConfig.nameLocalized[locale];
  const address = authorConfig.email[locale];

  return (
    <footer className="foot" id="contact">
      <div className="signature">
        <Link href={home ? "#top" : localizedHref("/", locale)}>© 2026 {name}</Link>
        {home && <EditorialPaletteNote locale={locale} />}
      </div>
      <a className="mail" href={`mailto:${address}`}>
        {address} <span aria-hidden="true">↗</span>
      </a>
    </footer>
  );
}
