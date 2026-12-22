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
  homeCredit?: LocalizedText;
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
    period: { en: "September 2026 — July 2028 (expected)", zh: "2026 年 9 月 — 2028 年 7 月（预计）" },
    institution: {
      en: "The Chinese University of Hong Kong, Shenzhen",
      zh: "香港中文大学（深圳）",
    },
    degree: { en: "Master of Science in Data Science", zh: "数据科学理学硕士" },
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
    degree: { en: "B.Eng. in Software Engineering", zh: "软件工程学士" },
    description: { en: "GPA 4.06 (top 10%)", zh: "GPA 4.06（前 10%）" },
    courses: [
      { name: { en: "Python Data Analysis and Applications", zh: "Python程序设计基础" }, score: 99 },
      { name: { en: "Software Process and Management", zh: "软件过程与管理" }, score: 95 },
      { name: { en: "Probability Theory and Mathematical Statistics", zh: "自然语言处理" }, score: 99 },
      { name: { en: "Data Structures and Algorithms", zh: "数据挖掘与可视化" }, score: 99 },
    ],
    cvDegree: { en: "B.Eng. in Software Engineering", zh: "软件工程学士" },
    cvSupplement: { en: "GPA 4.06 (top 10%)", zh: "GPA 4.06（前 10%）" },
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
      en: "Conduct due diligence on early-stage companies in AI infrastructure, vertical applications and smart hardware. Independently write sector research and investment reports. Assess competitive advantages through product comparisons and founder interviews. Analyze revenue quality and growth assumptions, and estimate the maximum entry valuation for a target return after dilution.",
      zh: "聚焦 AI 基础设施、垂直应用与智能硬件，开展行业研究与早期项目尽调，独立撰写行业研究及投资报告。结合产品横评与创始人访谈，评估产品差异化与竞争壁垒。围绕收入质量、增长假设与股权稀释开展投资分析，测算目标回报下的入股估值上限。",
    },
  },
  {
    id: "z-potentials-research",
    period: { en: "Oct 2026 - Present", zh: "2026 年 10 月 - 至今" },
    company: { en: "Z Potentials", zh: "Z Potentials" },
    role: { en: "Z Explorer Intern, AI Industry Research", zh: "Z Explorer 实习生 · AI 行业研究" },
    location: { en: "Remote", zh: "远程办公" },
    description: {
      en: "Pitch and write long-form WeChat features on emerging AI technologies and products, drawing on public interviews and international reporting.",
      zh: "跟踪前沿 AI 技术与产品动态，基于海外公开访谈和行业报道策划选题，撰写公众号深度文章。",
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
        reads: { count: 19000, asOf: "2026-12-22" },
      },
      {
        id: "zp-cathie-wood-ai-growth",
        title: "喝点VC｜木头姐：AI不会以泡沫收场，预计未来五年全球实际GDP增速将升至7%至8%",
        url: "https://mp.weixin.qq.com/s/amHxzuaZ9wl4SVRPpAdJvA",
        publisher: { en: "Z Potentials WeChat", zh: "Z Potentials 公众号" },
        date: "2026-12-22",
        englishSummary:
          "Cathie Wood argues that the AI boom won’t end in a bubble and predicts that global real GDP growth will rise to 7%–8% within five years.",
        reads: { count: 15000, asOf: "2026-12-22" },
      },
    ],
  },
  {
    id: "insta360-speech-algorithm",
    period: { en: "Feb 2026 - Jun 2026", zh: "2026 年 2 月 - 2026 年 6 月" },
    company: { en: "Insta360", zh: "影石 Insta360" },
    role: { en: "Speech Algorithm Intern, Research Institute", zh: "研究院 · 语音算法实习生" },
    location: { en: "Shenzhen, China", zh: "中国深圳" },
    description: {
      en: "Developed an end-to-end model that interprets voice commands directly on drones. Trained and compared models under compute and latency constraints. Contributed to the evaluation framework for large speech models and helped build an internal benchmark for visual question answering.",
      zh: "面向无人机端侧部署场景，开发端到端语音意图识别模型，在算力与时延约束下完成模型训练与多方案评测。参与语音大模型评测体系设计，协助搭建图文问答场景的内部评测基准。",
    },
  },
  {
    id: "amphion-r-and-d",
    period: { en: "Jun 2025 - Sep 2025", zh: "2025 年 6 月 - 2025 年 9 月" },
    company: { en: "Amphion Technology Co., Ltd", zh: "安菲翁科技有限公司" },
    role: { en: "R&D Intern", zh: "研发实习生" },
    location: { en: "Shenzhen, China", zh: "中国深圳" },
    description: {
      en: "Helped train and evaluate text-to-speech models for personalized voice cloning. Developed a multi-speaker transcription service for a video translation product.",
      zh: "参与语音克隆与语音合成模型的训练及评测，实现个性化音色定制。为视频翻译产品开发多说话人语音识别服务。",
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
    venue: { en: "ICLR 2026", zh: "ICLR 2026" },
    homeTitle: { zh: "VoxPrivacy · 多人对话中的隐私评测" },
    title: {
      en: "VoxPrivacy: A Benchmark for Evaluating Interactional Privacy of Speech Language Models",
      zh: "VoxPrivacy：评估语音语言模型交互隐私的基准",
    },
    homeDescription: {
      en: "VoxPrivacy is a three-tier privacy benchmark for shared voice assistants. The open-source models tested performed near chance when disclosure depended on conversational context. Fine-tuning on 4,000 hours of mixed speech data improved accuracy on privacy decisions.",
      zh: "面向多人共用的语音助手，构建三层隐私评测基准。研究发现，在需要根据对话情境判断能否披露信息的任务中，受测开源模型的表现接近随机猜测。使用 4,000 小时混合语音数据微调后，模型的隐私判断准确率有所提升。",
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
      en: "VoxSafeBench is a two-tier benchmark for safety, fairness and privacy with 22 bilingual tasks and over 26,000 examples. Paired text and speech evaluations showed that some models could detect speaker identity and tone yet failed to use these cues in safety decisions.",
      zh: "构建覆盖安全、公平与隐私的双层评测基准，包含 22 项中英双语任务和超过 2.6 万个样本。通过对比文本与语音条件下的模型表现，发现部分模型虽能识别说话人、语气等声学线索，却未能据此调整安全决策。",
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
      en: "DialogGraph-LLM models speaker changes and conversational context as a graph and uses semi-supervised learning to identify intent across dialogue turns.",
      zh: "以图结构建模多轮对话中的说话人切换与上下文关系，结合半监督学习识别用户意图。",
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
      en: "MSMT-FN combines speech and text features across segments of a sales call and uses multi-task learning to identify purchase intent.",
      zh: "对营销通话进行分段建模，融合语音与文本特征，通过多任务学习识别客户购买意向。",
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
    ...(record.homeCredit ? { credit: localized(record.homeCredit, locale) } : {}),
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
