import { tradingAgentsProject } from "@/config/projects";
import { TradingAgentsPageView } from "@/components/pages/TradingAgentsPageView";
import { defaultLocale } from "@/i18n/locales";
import { authorConfig } from "@/config/author";

export const metadata = {
  title: `TradingAgents | ${authorConfig.nameLocalized.zh}`,
  description: tradingAgentsProject.description.zh,
};

export default function TradingAgentsPage() {
  return <TradingAgentsPageView locale={defaultLocale} />;
}
