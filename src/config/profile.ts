import type { Locale } from "@/i18n/locales";

type LocalizedText = Record<Locale, string>;

export interface CourseRecord {
  name: LocalizedText;
  score?: number;
}

export type PublicationCategory = "conferences" | "manuscripts" | "books";

export interface EducationRecord {
  id: string;
  period: LocalizedText;
  institution: LocalizedText;
  degree: LocalizedText;
  /** 首页上紧随学位的一行说明；没有可展示的说明时省略。 */
  description?: LocalizedText;
  /** 主修课程，用于说明修过什么、具备哪些方向的能力。 */
  courses: readonly CourseRecord[];
  cvSupplement?: LocalizedText;
  cvDegree?: LocalizedText;
  incomingSummary?: { label: LocalizedText; value: LocalizedText };
}

/** 实习期间以本人署名发表的作品；只在首页展示，CV 保持每条两行。 */
export interface InternshipWork {
  id: string;
  /** 原文只有中文标题，两种语言都显示原标题。 */
  title: string;
  url: string;
  publisher: LocalizedText;
  date: string;
  /** 英文页在中文标题下补一句说明。 */
  englishSummary: string;
  reads?: { count: number; asOf: string };
}

export interface InternshipRecord {
  id: string;
  period: LocalizedText;
  company: LocalizedText;
  homeCompany?: Partial<LocalizedText>;
  role: LocalizedText;
  location: LocalizedText;
  description: LocalizedText;
  works?: readonly InternshipWork[];
}

export interface PublicationRecord {
  id: string;
  date: string;
  paperUrl: string;
  demo?: { url: string; label: LocalizedText };
  category: PublicationCategory;
  venue: LocalizedText;
  homeCredit: LocalizedText;
  homeTitle?: Partial<LocalizedText>;
  homeDescription?: LocalizedText;
  shortVenue?: string;
  title: LocalizedText;
  description: LocalizedText;
}

export const publicationCategoryOrder: readonly PublicationCategory[] = [
  "conferences",
  "manuscripts",
  "books",
];

export const educationRecords: readonly EducationRecord[] = [
  {
    id: "cuhksz-msc-data-science",
    period: { en: "September 2026 — June 2028 (expected)", zh: "2026 年 9 月 — 2028 年 6 月（预计）" },
    institution: {
      en: "The Chinese University of Hong Kong, Shenzhen",
      zh: "香港中文大学（深圳）",
    },
    degree: { en: "Master of Science in Data Science", zh: "数据科学理学硕士" },
    cvSupplement: { en: "September 2026 — June 2028", zh: "2026 年 9 月 — 2028 年 6 月" },
    cvDegree: { en: "M.Sc. in Data Science", zh: "数据科学理学硕士" },
    courses: [
      { name: { en: "Optimization", zh: "最优化" } },
      { name: { en: "Machine Learning", zh: "机器学习" } },
      { name: { en: "Data Mining", zh: "数据挖掘" } },
      { name: { en: "Market Microstructure and Algorithmic Trading", zh: "市场微观结构与算法交易" } },
      { name: { en: "Blockchain", zh: "区块链" } },
    ],
    incomingSummary: {
      label: { en: "Incoming 2026", zh: "2026 年入学" },
      value: {
        en: "CUHK-Shenzhen · M.Sc. Data Science",
        zh: "香港中文大学（深圳）· 数据科学理学硕士",
      },
    },
  },
  {
    id: "scnu-beng",
    period: { en: "September 2022 — June 2026", zh: "2022 年 9 月 — 2026 年 6 月" },
    institution: { en: "South China Normal University", zh: "华南师范大学" },
    degree: { en: "B.Eng. in Software Engineering", zh: "软件工程本科" },
    description: { en: "Overall GPA: 4.06.", zh: "综合 GPA：4.06" },
    courses: [
      { name: { en: "Python Data Analysis and Applications", zh: "Python程序设计基础" }, score: 99 },
      { name: { en: "Software Process and Management", zh: "软件过程与管理" }, score: 95 },
      { name: { en: "Probability Theory and Mathematical Statistics", zh: "自然语言处理" }, score: 99 },
      { name: { en: "Data Structures and Algorithms", zh: "数据挖掘与可视化" }, score: 99 },
    ],
    cvDegree: { en: "B.Eng. in Software Engineering", zh: "软件工程工学学士（双学位）" },
    cvSupplement: { en: "GPA: 4.06", zh: "GPA：4.06" },
  },
];

export const internshipRecords: readonly InternshipRecord[] = [
  {
    id: "iosf-ventures-ai-investment",
    period: { en: "Nov 2026 - Present", zh: "2026 年 11 月 - 至今" },
    company: { en: "IOSF Ventures", zh: "IOSF Ventures" },
    role: { en: "AI Investment Intern", zh: "AI 投资实习生" },
    location: { en: "Shenzhen, China", zh: "中国深圳" },
    description: {
      en: "I research investment opportunities in compute, agent infrastructure and applications. I contribute to due diligence, founder interviews and investment memos.",
      zh: "研究算力、Agent 基础设施与应用领域的投资机会，参与公司尽调、创始人访谈和投资备忘录撰写。",
    },
  },
  {
    id: "z-potentials-research",
    period: { en: "Oct 2026 - Present", zh: "2026 年 10 月 - 至今" },
    company: { en: "Z Potentials", zh: "Z Potentials" },
    role: { en: "Intern", zh: "实习生" },
    location: { en: "Remote", zh: "远程办公" },
    description: {
      en: "I track early-stage technology companies and products, take part in interviews and help edit long-form articles.",
      zh: "跟踪早期科技公司及产品，参与访谈和深度文章整理。",
    },
    works: [
      {
        id: "zp-a16z-openai-computer-use",
        title: "深度｜a16z对谈OpenAI产品负责人：Astra之后，Computer Use真正的杀招，藏在被忽略的那2%里",
        url: "https://mp.weixin.qq.com/s/M8SINitZJx-dBl9kQs2kHQ",
        publisher: { en: "Z Potentials WeChat", zh: "Z Potentials 公众号" },
        date: "2026-11-08",
        englishSummary:
          "Chinese long-form piece on a16z's conversation with OpenAI's product lead about Computer Use, published on Z Potentials' WeChat account.",
        reads: { count: 18000, asOf: "2026-11-08" },
      },
    ],
  },
  {
    id: "insta360-speech-algorithm",
    period: { en: "Feb 2026 - Jun 2026", zh: "2026 年 2 月 - 2026 年 6 月" },
    company: { en: "Insta360", zh: "影石Insta360" },
    homeCompany: { zh: "影石 Insta360" },
    role: { en: "Speech Algorithm Intern", zh: "语音算法实习生" },
    location: { en: "Shenzhen, China", zh: "中国深圳" },
    description: {
      en: "I developed an end-to-end model that can run on a device and infer user intent directly from speech. I also helped evaluate large speech models.",
      zh: "开发端到端语音意图识别模型，可部署在设备端，直接从语音判断用户想执行的操作。另协助开展语音大模型评测。",
    },
  },
  {
    id: "amphion-r-and-d",
    period: { en: "Jun 2025 - Sep 2025", zh: "2025 年 6 月 - 2025 年 9 月" },
    company: { en: "Amphion Technology Co., Ltd", zh: "安菲翁科技有限公司" },
    homeCompany: { zh: "安菲翁 Amphion Technology" },
    role: { en: "R&D Intern", zh: "研发实习生" },
    location: { en: "Shenzhen, China", zh: "中国深圳" },
    description: {
      en: "I developed a text-to-speech model for voice cloning and helped integrate it into a video translation service.",
      zh: "为语音克隆应用开发语音合成（TTS）模型，协助将模型接入视频翻译服务。",
    },
  },
];

export const publicationRecords: readonly PublicationRecord[] = [
  {
    id: "voxprivacy",
    date: "2026-01-01",
    paperUrl: "https://arxiv.org/abs/2601.19956",
    demo: {
      url: "https://jensenyx.github.io/VoxPrivacy.github.io/",
      label: { en: "Project & demos", zh: "项目与演示" },
    },
    category: "conferences",
    homeCredit: { en: "Second author", zh: "第二作者" },
    venue: { en: "ICLR 2026", zh: "ICLR 2026" },
    homeTitle: { zh: "VoxPrivacy · 多人对话中的隐私评测" },
    title: {
      en: "VoxPrivacy: A Benchmark for Evaluating Interactional Privacy of Speech Language Models",
      zh: "VoxPrivacy：评估语音语言模型交互隐私的基准",
    },
    homeDescription: {
      en: "When a new speaker joins, will a model respect the previous speaker’s request for confidentiality? We tested for disclosure of personal information in conversations with multiple users.",
      zh: "当说话人发生变化时，模型能否遵守上一位用户的保密要求？我们用多用户语音对话评测模型泄露个人信息的风险。",
    },
    description: {
      en: "Introduced a multi-user benchmark for measuring interactional privacy risks in speech-language models.",
      zh: "提出面向多用户场景的基准，用于衡量语音语言模型的交互隐私风险。",
    },
  },
  {
    id: "voxsafebench",
    shortVenue: "IEEE/ACM TASLP",
    date: "2026-04-01",
    paperUrl: "https://arxiv.org/abs/2604.14548",
    demo: {
      url: "https://amphionteam.github.io/VoxSafeBench_demopage/",
      label: { en: "Demo page", zh: "演示页面" },
    },
    category: "conferences",
    homeCredit: { en: "Accepted · Second author", zh: "已录用 · 第二作者" },
    venue: {
      en: "IEEE/ACM Transactions on Audio, Speech, and Language Processing",
      zh: "IEEE/ACM Transactions on Audio, Speech, and Language Processing",
    },
    homeTitle: { zh: "VoxSafeBench · 说话人、语气和环境如何影响模型回答" },
    title: {
      en: "VoxSafeBench: Not Just What Is Said, but Who, How, and Where",
      zh: "VoxSafeBench：不仅评估说了什么，也评估谁、如何以及在何处表达",
    },
    homeDescription: {
      en: "The same words can call for a different response depending on the speaker, tone and setting. We tested whether models use relevant speech cues while ignoring irrelevant differences.",
      zh: "即使文字内容相同，说话人、语气和环境也可能改变合适的回应。我们评测模型能否在必要时利用这些线索，同时避免无关的声音差异影响判断。",
    },
    description: {
      en: "Introduced a benchmark for evaluating social alignment in speech language models across safety, fairness, and privacy dimensions.",
      zh: "提出用于评估语音语言模型社会对齐能力的基准，覆盖安全、公平与隐私维度。",
    },
  },
  {
    id: "dialoggraph-llm",
    date: "2025-06-01",
    paperUrl: "https://arxiv.org/abs/2511.11000",
    category: "conferences",
    homeCredit: { en: "First author", zh: "第一作者" },
    venue: { en: "ECAI 2025 · Oral", zh: "ECAI 2025 · Oral" },
    homeTitle: { zh: "DialogGraph-LLM · 面向端到端音频对话意图识别的图增强大语言模型" },
    title: {
      en: "DialogGraph-LLM: Graph-Informed LLMs for End-to-End Audio Dialogue Intent Recognition",
      zh: "DialogGraph-LLM：面向端到端音频对话意图识别的图增强大语言模型",
    },
    description: {
      en: "Proposed a graph-informed framework for end-to-end intent recognition in spoken dialogue.",
      zh: "提出图增强框架，用于端到端语音对话意图识别。",
    },
  },
  {
    id: "msmt-fn",
    date: "2025-01-01",
    paperUrl: "https://arxiv.org/abs/2511.11006",
    category: "conferences",
    homeCredit: { en: "First author", zh: "第一作者" },
    venue: { en: "ADMA 2025", zh: "ADMA 2025" },
    homeTitle: { zh: "MSMT-FN · 面向营销音频分类的多片段多任务融合网络" },
    title: {
      en: "Multi-segment Multitask Fusion Network for Marketing Audio Classification",
      zh: "MSMT-FN：面向营销音频分类的多片段多任务融合网络",
    },
    description: {
      en: "Proposed MSMT-FN for marketing-call attitude classification, achieving stronger results than prior baselines.",
      zh: "提出 MSMT-FN 用于营销通话态度分类，相比既有基线取得更优结果。",
    },
  },
];

function localized(value: LocalizedText, locale: Locale): string {
  return value[locale];
}

export function getHomeEducation(locale: Locale) {
  return educationRecords.map((record) => ({
    id: record.id,
    time: localized(record.period, locale),
    title: localized(record.institution, locale),
    meta: localized(record.degree, locale),
    description: record.description ? localized(record.description, locale) : null,
    courses: record.courses.map((course) => ({
      name: localized(course.name, locale),
      score: course.score,
    })),
  }));
}

export function getCvEducation(locale: Locale) {
  return educationRecords.map((record) => ({
    id: record.id,
    school: localized(record.institution, locale),
    detail: `${localized(record.cvDegree ?? record.degree, locale)} · ${localized(record.cvSupplement ?? record.period, locale)}`,
  }));
}

export function getIncomingEducation(locale: Locale) {
  const summaries = educationRecords.flatMap((record) =>
    record.incomingSummary ? [record.incomingSummary] : []
  );
  if (summaries.length === 0) throw new Error("Missing incoming education summary.");
  if (summaries.length > 1) throw new Error("Expected exactly one incoming education summary.");
  const [summary] = summaries;
  return { label: localized(summary.label, locale), value: localized(summary.value, locale) };
}

export function getHomeInternships(locale: Locale) {
  return internshipRecords.map((record) => ({
    id: record.id,
    time: localized(record.period, locale),
    company: record.homeCompany?.[locale] ?? localized(record.company, locale),
    role: localized(record.role, locale),
    meta: localized(record.location, locale),
    description: localized(record.description, locale),
    works: (record.works ?? []).map((work) => ({
      id: work.id,
      title: work.title,
      url: work.url,
      byline: locale === "zh" ? "主编" : "Byline",
      meta: `${localized(work.publisher, locale)} · ${work.date}`,
      summary: locale === "en" ? work.englishSummary : undefined,
      reads: work.reads
        ? {
            value: formatReadCount(work.reads.count, locale),
            unit: locale === "zh" ? "阅读" : "reads",
            asOf: `${locale === "zh" ? "截至" : "as of"} ${work.reads.asOf}`,
          }
        : undefined,
    })),
  }));
}

function formatReadCount(count: number, locale: Locale) {
  if (locale === "zh") {
    return count >= 10000 ? `${Number((count / 10000).toFixed(1))} 万` : `${count}`;
  }
  return count.toLocaleString("en-US");
}

export function getCvInternships(locale: Locale) {
  return internshipRecords.map((record) => ({
    id: record.id,
    role: `${localized(record.company, locale)} · ${localized(record.role, locale)}`,
    detail: `${localized(record.location, locale)} · ${localized(record.period, locale)}`,
  }));
}

export function getHomePublications(locale: Locale) {
  return publicationRecords.map((record) => ({
    id: record.id,
    venue: record.shortVenue ?? localized(record.venue, locale),
    credit: localized(record.homeCredit, locale),
    title: record.homeTitle?.[locale] ?? localized(record.title, locale),
    description: localized(record.homeDescription ?? record.description, locale),
    paperUrl: record.paperUrl,
    ...(record.demo ? { demo: { url: record.demo.url, label: localized(record.demo.label, locale) } } : {}),
  }));
}

export function getCvPublications(locale: Locale) {
  return publicationRecords.map((record) => ({
    id: record.id,
    title: localized(record.title, locale),
    permalink: record.paperUrl,
    venue: localized(record.venue, locale),
    date: record.date,
    paperUrl: record.paperUrl,
  }));
}

export function getPublicationArchive(locale: Locale) {
  return publicationRecords.map((record) => ({
    id: record.id,
    title: localized(record.title, locale),
    permalink: record.paperUrl,
    venue: localized(record.venue, locale),
    date: record.date,
    excerpt: localized(record.description, locale),
    paperUrl: record.paperUrl,
    category: record.category,
  }));
}
