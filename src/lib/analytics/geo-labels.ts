export interface CountryDisplayInfo {
  zh: string;
  en: string;
  flag: string;
}

const COUNTRY_META: Record<string, CountryDisplayInfo> = {
  China: { zh: "中国大陆", en: "China", flag: "🇨🇳" },
  "United States": { zh: "美国", en: "United States", flag: "🇺🇸" },
  "Hong Kong": { zh: "中国香港", en: "Hong Kong", flag: "🇭🇰" },
  Taiwan: { zh: "中国台湾", en: "Taiwan", flag: "🇹🇼" },
  Macao: { zh: "中国澳门", en: "Macao", flag: "🇲🇴" },
  Japan: { zh: "日本", en: "Japan", flag: "🇯🇵" },
  Singapore: { zh: "新加坡", en: "Singapore", flag: "🇸🇬" },
  "United Kingdom": { zh: "英国", en: "United Kingdom", flag: "🇬🇧" },
  Germany: { zh: "德国", en: "Germany", flag: "🇩🇪" },
  Canada: { zh: "加拿大", en: "Canada", flag: "🇨🇦" },
  Australia: { zh: "澳大利亚", en: "Australia", flag: "🇦🇺" },
  France: { zh: "法国", en: "France", flag: "🇫🇷" },
  "South Korea": { zh: "韩国", en: "South Korea", flag: "🇰🇷" },
  India: { zh: "印度", en: "India", flag: "🇮🇳" },
  Netherlands: { zh: "荷兰", en: "Netherlands", flag: "🇳🇱" },
  Switzerland: { zh: "瑞士", en: "Switzerland", flag: "🇨🇭" },
  Sweden: { zh: "瑞典", en: "Sweden", flag: "🇸🇪" },
  Ireland: { zh: "爱尔兰", en: "Ireland", flag: "🇮🇪" },
  Russia: { zh: "俄罗斯", en: "Russia", flag: "🇷🇺" },
  Brazil: { zh: "巴西", en: "Brazil", flag: "🇧🇷" },
  Italy: { zh: "意大利", en: "Italy", flag: "🇮🇹" },
  Spain: { zh: "西班牙", en: "Spain", flag: "🇪🇸" },
  Malaysia: { zh: "马来西亚", en: "Malaysia", flag: "🇲🇾" },
  Thailand: { zh: "泰国", en: "Thailand", flag: "🇹🇭" },
  Vietnam: { zh: "越南", en: "Vietnam", flag: "🇻🇳" },
  Indonesia: { zh: "印度尼西亚", en: "Indonesia", flag: "🇮🇩" },
  "New Zealand": { zh: "新西兰", en: "New Zealand", flag: "🇳🇿" },
  Finland: { zh: "芬兰", en: "Finland", flag: "🇫🇮" },
  Norway: { zh: "挪威", en: "Norway", flag: "🇳🇴" },
  Denmark: { zh: "丹麦", en: "Denmark", flag: "🇩🇰" },
  Poland: { zh: "波兰", en: "Poland", flag: "🇵🇱" },
  Israel: { zh: "以色列", en: "Israel", flag: "🇮🇱" },
  "United Arab Emirates": { zh: "阿联酋", en: "UAE", flag: "🇦🇪" },
};

export function formatCountryLabel(rawCountry: string, locale: "zh" | "en"): {
  name: string;
  flag: string;
} {
  if (!rawCountry || rawCountry === "(not set)") {
    return { name: locale === "zh" ? "未知地区" : "Unknown", flag: "🌐" };
  }
  const match = COUNTRY_META[rawCountry];
  if (!match) {
    return { name: rawCountry, flag: "🌍" };
  }
  return { name: match[locale], flag: match.flag };
}
