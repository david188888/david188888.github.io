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
    description:
      locale === "en"
        ? "Multi-agent equity research reports and evidence checks, combining specialist analysis, independent challenges and programmatic checks into linked judgements, evidence and open questions."
        : "多智能体研报生成与证据核查，结合专项分析、独立挑战与程序核查，组织研究判断、依据和待查问题。",
  };
}

export default async function LocaleTradingAgentsPage({ params }: LocaleTradingAgentsPageProps) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  return <TradingAgentsPageView locale={locale} />;
}
