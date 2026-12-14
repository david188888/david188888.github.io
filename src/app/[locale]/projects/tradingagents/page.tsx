import { tradingAgentsProject } from "@/config/projects";
import { notFound } from "next/navigation";
import { TradingAgentsPageView } from "@/components/pages/TradingAgentsPageView";
import { isLocale, locales } from "@/i18n/locales";

interface LocaleTradingAgentsPageProps {
  params: Promise<{ locale: string }>;
}

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: LocaleTradingAgentsPageProps) {
  const { locale } = await params;
  return {
    title: "TradingAgents",
    description: tradingAgentsProject.description[locale === "en" ? "en" : "zh"],
  };
}

export default async function LocaleTradingAgentsPage({ params }: LocaleTradingAgentsPageProps) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  return <TradingAgentsPageView locale={locale} />;
}
