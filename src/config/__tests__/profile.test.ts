import type { Locale } from "@/i18n/locales";
import { describe, expect, it } from "vitest";
import type { EducationRecord } from "../profile";
import {
  educationRecords,
  getCvEducation,
  getCvInternships,
  getCvPublications,
  getHomeEducation,
  getHomeInternships,
  getHomePublications,
  getIncomingEducation,
  getPublicationArchive,
  internshipRecords,
  publicationCategoryOrder,
  publicationRecords,
} from "../profile";

const locales = ["en", "zh"] as const satisfies readonly Locale[];

const selectorFixtures = {
  en: {
    getHomeEducation: [
      {
        id: "cuhksz-msc-data-science",
        time: "September 2026 — June 2028 (expected)",
        title: "The Chinese University of Hong Kong, Shenzhen",
        meta: "Master of Science in Data Science",
        description: null,
        courses: [
          {
            name: "Optimization",
          },
          {
            name: "Machine Learning",
          },
          {
            name: "Data Mining",
          },
          {
            name: "Market Microstructure and Algorithmic Trading",
          },
          {
            name: "Blockchain",
          },
        ],
      },
      {
        id: "scnu-beng",
        time: "September 2022 — June 2026",
        title: "South China Normal University",
        meta: "B.Eng. in Software Engineering",
        description: "Overall GPA: 4.06.",
        courses: [
          {
            name: "Python Data Analysis and Applications",
            score: 99,
          },
          {
            name: "Software Process and Management",
            score: 95,
          },
          {
            name: "Probability Theory and Mathematical Statistics",
            score: 99,
          },
          {
            name: "Data Structures and Algorithms",
            score: 99,
          },
        ],
      },
    ],
    getCvEducation: [
      {
        id: "cuhksz-msc-data-science",
        school: "The Chinese University of Hong Kong, Shenzhen",
        detail: "M.Sc. in Data Science · September 2026 — June 2028",
      },
      {
        id: "scnu-beng",
        school: "South China Normal University",
        detail: "B.Eng. in Software Engineering · GPA: 4.06",
      },
    ],
    getIncomingEducation: {
      label: "Incoming 2026",
      value: "CUHK-Shenzhen · M.Sc. Data Science",
    },
    getHomeInternships: [
      {
        id: "iosf-ventures-ai-investment",
        time: "Nov 2026 - Present",
        company: "IOSF Ventures",
        role: "AI Investment Intern",
        meta: "Shenzhen, China",
        description:
          "I research investment opportunities in compute, agent infrastructure and applications. I contribute to due diligence, founder interviews and investment memos.",
        works: [],
      },
      {
        id: "z-potentials-research",
        time: "Oct 2026 - Present",
        company: "Z Potentials",
        role: "Intern",
        meta: "Remote",
        description:
          "I track early-stage technology companies and products, take part in interviews and help edit long-form articles.",
        works: [
          {
            id: "zp-a16z-openai-computer-use",
            title: "深度｜a16z对谈OpenAI产品负责人：Astra之后，Computer Use真正的杀招，藏在被忽略的那2%里",
            url: "https://mp.weixin.qq.com/s/M8SINitZJx-dBl9kQs2kHQ",
            byline: "Byline",
            meta: "Z Potentials WeChat · 2026-11-08",
            summary:
              "Chinese long-form piece on a16z's conversation with OpenAI's product lead about Computer Use, published on Z Potentials' WeChat account.",
            reads: {
              value: "18,000",
              unit: "reads",
              asOf: "as of 2026-11-08",
            },
          },
        ],
      },
      {
        id: "insta360-speech-algorithm",
        time: "Feb 2026 - Jun 2026",
        company: "Insta360",
        role: "Speech Algorithm Intern",
        meta: "Shenzhen, China",
        description:
          "I developed an end-to-end model that can run on a device and infer user intent directly from speech. I also helped evaluate large speech models.",
        works: [],
      },
      {
        id: "amphion-r-and-d",
        time: "Jun 2025 - Sep 2025",
        company: "Amphion Technology Co., Ltd",
        role: "R&D Intern",
        meta: "Shenzhen, China",
        description:
          "I developed a text-to-speech model for voice cloning and helped integrate it into a video translation service.",
        works: [],
      },
    ],
    getCvInternships: [
      {
        id: "iosf-ventures-ai-investment",
        role: "IOSF Ventures · AI Investment Intern",
        detail: "Shenzhen, China · Nov 2026 - Present",
      },
      {
        id: "z-potentials-research",
        role: "Z Potentials · Intern",
        detail: "Remote · Oct 2026 - Present",
      },
      {
        id: "insta360-speech-algorithm",
        role: "Insta360 · Speech Algorithm Intern",
        detail: "Shenzhen, China · Feb 2026 - Jun 2026",
      },
      {
        id: "amphion-r-and-d",
        role: "Amphion Technology Co., Ltd · R&D Intern",
        detail: "Shenzhen, China · Jun 2025 - Sep 2025",
      },
    ],
    getHomePublications: [
      {
        id: "voxprivacy",
        venue: "ICLR 2026",
        credit: "Second author",
        title: "VoxPrivacy: A Benchmark for Evaluating Interactional Privacy of Speech Language Models",
        description:
          "When a new speaker joins, will a model respect the previous speaker’s request for confidentiality? We tested for disclosure of personal information in conversations with multiple users.",
        paperUrl: "https://arxiv.org/abs/2601.19956",
        demo: {
          url: "https://jensenyx.github.io/VoxPrivacy.github.io/",
          label: "Project & demos",
        },
      },
      {
        id: "voxsafebench",
        venue: "IEEE/ACM TASLP",
        credit: "Accepted · Second author",
        title: "VoxSafeBench: Not Just What Is Said, but Who, How, and Where",
        description:
          "The same words can call for a different response depending on the speaker, tone and setting. We tested whether models use relevant speech cues while ignoring irrelevant differences.",
        paperUrl: "https://arxiv.org/abs/2604.14548",
        demo: {
          url: "https://amphionteam.github.io/VoxSafeBench_demopage/",
          label: "Demo page",
        },
      },
      {
        id: "dialoggraph-llm",
        venue: "ECAI 2025 · Oral",
        credit: "First author",
        title: "DialogGraph-LLM: Graph-Informed LLMs for End-to-End Audio Dialogue Intent Recognition",
        description:
          "Proposed a graph-informed framework for end-to-end intent recognition in spoken dialogue.",
        paperUrl: "https://arxiv.org/abs/2511.11000",
      },
      {
        id: "msmt-fn",
        venue: "ADMA 2025",
        credit: "First author",
        title: "Multi-segment Multitask Fusion Network for Marketing Audio Classification",
        description:
          "Proposed MSMT-FN for marketing-call attitude classification, achieving stronger results than prior baselines.",
        paperUrl: "https://arxiv.org/abs/2511.11006",
      },
    ],
    getCvPublications: [
      {
        id: "voxprivacy",
        title: "VoxPrivacy: A Benchmark for Evaluating Interactional Privacy of Speech Language Models",
        permalink: "https://arxiv.org/abs/2601.19956",
        venue: "ICLR 2026",
        date: "2026-01-01",
        paperUrl: "https://arxiv.org/abs/2601.19956",
      },
      {
        id: "voxsafebench",
        title: "VoxSafeBench: Not Just What Is Said, but Who, How, and Where",
        permalink: "https://arxiv.org/abs/2604.14548",
        venue: "IEEE/ACM Transactions on Audio, Speech, and Language Processing",
        date: "2026-04-01",
        paperUrl: "https://arxiv.org/abs/2604.14548",
      },
      {
        id: "dialoggraph-llm",
        title: "DialogGraph-LLM: Graph-Informed LLMs for End-to-End Audio Dialogue Intent Recognition",
        permalink: "https://arxiv.org/abs/2511.11000",
        venue: "ECAI 2025 · Oral",
        date: "2025-06-01",
        paperUrl: "https://arxiv.org/abs/2511.11000",
      },
      {
        id: "msmt-fn",
        title: "Multi-segment Multitask Fusion Network for Marketing Audio Classification",
        permalink: "https://arxiv.org/abs/2511.11006",
        venue: "ADMA 2025",
        date: "2025-01-01",
        paperUrl: "https://arxiv.org/abs/2511.11006",
      },
    ],
    getPublicationArchive: [
      {
        id: "voxprivacy",
        title: "VoxPrivacy: A Benchmark for Evaluating Interactional Privacy of Speech Language Models",
        permalink: "https://arxiv.org/abs/2601.19956",
        venue: "ICLR 2026",
        date: "2026-01-01",
        excerpt:
          "Introduced a multi-user benchmark for measuring interactional privacy risks in speech-language models.",
        paperUrl: "https://arxiv.org/abs/2601.19956",
        category: "conferences",
      },
      {
        id: "voxsafebench",
        title: "VoxSafeBench: Not Just What Is Said, but Who, How, and Where",
        permalink: "https://arxiv.org/abs/2604.14548",
        venue: "IEEE/ACM Transactions on Audio, Speech, and Language Processing",
        date: "2026-04-01",
        excerpt:
          "Introduced a benchmark for evaluating social alignment in speech language models across safety, fairness, and privacy dimensions.",
        paperUrl: "https://arxiv.org/abs/2604.14548",
        category: "conferences",
      },
      {
        id: "dialoggraph-llm",
        title: "DialogGraph-LLM: Graph-Informed LLMs for End-to-End Audio Dialogue Intent Recognition",
        permalink: "https://arxiv.org/abs/2511.11000",
        venue: "ECAI 2025 · Oral",
        date: "2025-06-01",
        excerpt: "Proposed a graph-informed framework for end-to-end intent recognition in spoken dialogue.",
        paperUrl: "https://arxiv.org/abs/2511.11000",
        category: "conferences",
      },
      {
        id: "msmt-fn",
        title: "Multi-segment Multitask Fusion Network for Marketing Audio Classification",
        permalink: "https://arxiv.org/abs/2511.11006",
        venue: "ADMA 2025",
        date: "2025-01-01",
        excerpt:
          "Proposed MSMT-FN for marketing-call attitude classification, achieving stronger results than prior baselines.",
        paperUrl: "https://arxiv.org/abs/2511.11006",
        category: "conferences",
      },
    ],
  },
  zh: {
    getHomeEducation: [
      {
        id: "cuhksz-msc-data-science",
        time: "2026 年 9 月 — 2028 年 6 月（预计）",
        title: "香港中文大学（深圳）",
        meta: "数据科学理学硕士",
        description: null,
        courses: [
          {
            name: "最优化",
          },
          {
            name: "机器学习",
          },
          {
            name: "数据挖掘",
          },
          {
            name: "市场微观结构与算法交易",
          },
          {
            name: "区块链",
          },
        ],
      },
      {
        id: "scnu-beng",
        time: "2022 年 9 月 — 2026 年 6 月",
        title: "华南师范大学",
        meta: "软件工程本科",
        description: "综合 GPA：4.06",
        courses: [
          {
            name: "Python程序设计基础",
            score: 99,
          },
          {
            name: "软件过程与管理",
            score: 95,
          },
          {
            name: "自然语言处理",
            score: 99,
          },
          {
            name: "数据挖掘与可视化",
            score: 99,
          },
        ],
      },
    ],
    getCvEducation: [
      {
        id: "cuhksz-msc-data-science",
        school: "香港中文大学（深圳）",
        detail: "数据科学理学硕士 · 2026 年 9 月 — 2028 年 6 月",
      },
      {
        id: "scnu-beng",
        school: "华南师范大学",
        detail: "软件工程工学学士（双学位） · GPA：4.06",
      },
    ],
    getIncomingEducation: {
      label: "2026 年入学",
      value: "香港中文大学（深圳）· 数据科学理学硕士",
    },
    getHomeInternships: [
      {
        id: "iosf-ventures-ai-investment",
        time: "2026 年 11 月 - 至今",
        company: "IOSF Ventures",
        role: "AI 投资实习生",
        meta: "中国深圳",
        description:
          "研究算力、Agent 基础设施与应用领域的投资机会，参与公司尽调、创始人访谈和投资备忘录撰写。",
        works: [],
      },
      {
        id: "z-potentials-research",
        time: "2026 年 10 月 - 至今",
        company: "Z Potentials",
        role: "实习生",
        meta: "远程办公",
        description: "跟踪早期科技公司及产品，参与访谈和深度文章整理。",
        works: [
          {
            id: "zp-a16z-openai-computer-use",
            title: "深度｜a16z对谈OpenAI产品负责人：Astra之后，Computer Use真正的杀招，藏在被忽略的那2%里",
            url: "https://mp.weixin.qq.com/s/M8SINitZJx-dBl9kQs2kHQ",
            byline: "主编",
            meta: "Z Potentials 公众号 · 2026-11-08",
            reads: {
              value: "1.8 万",
              unit: "阅读",
              asOf: "截至 2026-11-08",
            },
          },
        ],
      },
      {
        id: "insta360-speech-algorithm",
        time: "2026 年 2 月 - 2026 年 6 月",
        company: "影石 Insta360",
        role: "语音算法实习生",
        meta: "中国深圳",
        description:
          "开发端到端语音意图识别模型，可部署在设备端，直接从语音判断用户想执行的操作。另协助开展语音大模型评测。",
        works: [],
      },
      {
        id: "amphion-r-and-d",
        time: "2025 年 6 月 - 2025 年 9 月",
        company: "安菲翁 Amphion Technology",
        role: "研发实习生",
        meta: "中国深圳",
        description: "为语音克隆应用开发语音合成（TTS）模型，协助将模型接入视频翻译服务。",
        works: [],
      },
    ],
    getCvInternships: [
      {
        id: "iosf-ventures-ai-investment",
        role: "IOSF Ventures · AI 投资实习生",
        detail: "中国深圳 · 2026 年 11 月 - 至今",
      },
      {
        id: "z-potentials-research",
        role: "Z Potentials · 实习生",
        detail: "远程办公 · 2026 年 10 月 - 至今",
      },
      {
        id: "insta360-speech-algorithm",
        role: "影石Insta360 · 语音算法实习生",
        detail: "中国深圳 · 2026 年 2 月 - 2026 年 6 月",
      },
      {
        id: "amphion-r-and-d",
        role: "安菲翁科技有限公司 · 研发实习生",
        detail: "中国深圳 · 2025 年 6 月 - 2025 年 9 月",
      },
    ],
    getHomePublications: [
      {
        id: "voxprivacy",
        venue: "ICLR 2026",
        credit: "第二作者",
        title: "VoxPrivacy · 多人对话中的隐私评测",
        description:
          "当说话人发生变化时，模型能否遵守上一位用户的保密要求？我们用多用户语音对话评测模型泄露个人信息的风险。",
        paperUrl: "https://arxiv.org/abs/2601.19956",
        demo: {
          url: "https://jensenyx.github.io/VoxPrivacy.github.io/",
          label: "项目与演示",
        },
      },
      {
        id: "voxsafebench",
        venue: "IEEE/ACM TASLP",
        credit: "已录用 · 第二作者",
        title: "VoxSafeBench · 说话人、语气和环境如何影响模型回答",
        description:
          "即使文字内容相同，说话人、语气和环境也可能改变合适的回应。我们评测模型能否在必要时利用这些线索，同时避免无关的声音差异影响判断。",
        paperUrl: "https://arxiv.org/abs/2604.14548",
        demo: {
          url: "https://amphionteam.github.io/VoxSafeBench_demopage/",
          label: "演示页面",
        },
      },
      {
        id: "dialoggraph-llm",
        venue: "ECAI 2025 · Oral",
        credit: "第一作者",
        title: "DialogGraph-LLM · 面向端到端音频对话意图识别的图增强大语言模型",
        description: "提出图增强框架，用于端到端语音对话意图识别。",
        paperUrl: "https://arxiv.org/abs/2511.11000",
      },
      {
        id: "msmt-fn",
        venue: "ADMA 2025",
        credit: "第一作者",
        title: "MSMT-FN · 面向营销音频分类的多片段多任务融合网络",
        description: "提出 MSMT-FN 用于营销通话态度分类，相比既有基线取得更优结果。",
        paperUrl: "https://arxiv.org/abs/2511.11006",
      },
    ],
    getCvPublications: [
      {
        id: "voxprivacy",
        title: "VoxPrivacy：评估语音语言模型交互隐私的基准",
        permalink: "https://arxiv.org/abs/2601.19956",
        venue: "ICLR 2026",
        date: "2026-01-01",
        paperUrl: "https://arxiv.org/abs/2601.19956",
      },
      {
        id: "voxsafebench",
        title: "VoxSafeBench：不仅评估说了什么，也评估谁、如何以及在何处表达",
        permalink: "https://arxiv.org/abs/2604.14548",
        venue: "IEEE/ACM Transactions on Audio, Speech, and Language Processing",
        date: "2026-04-01",
        paperUrl: "https://arxiv.org/abs/2604.14548",
      },
      {
        id: "dialoggraph-llm",
        title: "DialogGraph-LLM：面向端到端音频对话意图识别的图增强大语言模型",
        permalink: "https://arxiv.org/abs/2511.11000",
        venue: "ECAI 2025 · Oral",
        date: "2025-06-01",
        paperUrl: "https://arxiv.org/abs/2511.11000",
      },
      {
        id: "msmt-fn",
        title: "MSMT-FN：面向营销音频分类的多片段多任务融合网络",
        permalink: "https://arxiv.org/abs/2511.11006",
        venue: "ADMA 2025",
        date: "2025-01-01",
        paperUrl: "https://arxiv.org/abs/2511.11006",
      },
    ],
    getPublicationArchive: [
      {
        id: "voxprivacy",
        title: "VoxPrivacy：评估语音语言模型交互隐私的基准",
        permalink: "https://arxiv.org/abs/2601.19956",
        venue: "ICLR 2026",
        date: "2026-01-01",
        excerpt: "提出面向多用户场景的基准，用于衡量语音语言模型的交互隐私风险。",
        paperUrl: "https://arxiv.org/abs/2601.19956",
        category: "conferences",
      },
      {
        id: "voxsafebench",
        title: "VoxSafeBench：不仅评估说了什么，也评估谁、如何以及在何处表达",
        permalink: "https://arxiv.org/abs/2604.14548",
        venue: "IEEE/ACM Transactions on Audio, Speech, and Language Processing",
        date: "2026-04-01",
        excerpt: "提出用于评估语音语言模型社会对齐能力的基准，覆盖安全、公平与隐私维度。",
        paperUrl: "https://arxiv.org/abs/2604.14548",
        category: "conferences",
      },
      {
        id: "dialoggraph-llm",
        title: "DialogGraph-LLM：面向端到端音频对话意图识别的图增强大语言模型",
        permalink: "https://arxiv.org/abs/2511.11000",
        venue: "ECAI 2025 · Oral",
        date: "2025-06-01",
        excerpt: "提出图增强框架，用于端到端语音对话意图识别。",
        paperUrl: "https://arxiv.org/abs/2511.11000",
        category: "conferences",
      },
      {
        id: "msmt-fn",
        title: "MSMT-FN：面向营销音频分类的多片段多任务融合网络",
        permalink: "https://arxiv.org/abs/2511.11006",
        venue: "ADMA 2025",
        date: "2025-01-01",
        excerpt: "提出 MSMT-FN 用于营销通话态度分类，相比既有基线取得更优结果。",
        paperUrl: "https://arxiv.org/abs/2511.11006",
        category: "conferences",
      },
    ],
  },
} as const;

const selectorCases = [
  { name: "getHomeEducation", run: getHomeEducation },
  { name: "getCvEducation", run: getCvEducation },
  { name: "getIncomingEducation", run: getIncomingEducation },
  { name: "getHomeInternships", run: getHomeInternships },
  { name: "getCvInternships", run: getCvInternships },
  { name: "getHomePublications", run: getHomePublications },
  { name: "getCvPublications", run: getCvPublications },
  { name: "getPublicationArchive", run: getPublicationArchive },
] as const;

function withoutIncomingSummary(record: EducationRecord): EducationRecord {
  const { incomingSummary: _incomingSummary, ...recordWithoutSummary } = record;
  return recordWithoutSummary;
}

function withTemporaryEducationRecords(records: readonly EducationRecord[], assertion: () => void) {
  const mutableEducationRecords = educationRecords as EducationRecord[];
  const originalRecords = mutableEducationRecords.slice();
  mutableEducationRecords.splice(0, mutableEducationRecords.length, ...records);
  try {
    assertion();
  } finally {
    mutableEducationRecords.splice(0, mutableEducationRecords.length, ...originalRecords);
  }
}

describe("profile content", () => {
  it("keeps stable unique record ids and supported publication categories", () => {
    const records = [...educationRecords, ...internshipRecords, ...publicationRecords];
    expect(new Set(records.map(({ id }) => id)).size).toBe(records.length);
    expect(publicationCategoryOrder).toEqual(["conferences", "manuscripts", "books"]);
    publicationRecords.forEach(({ category, paperUrl }) => {
      expect(publicationCategoryOrder).toContain(category);
      expect(paperUrl).toMatch(/^https:\/\//);
    });
  });

  it.each(locales)("provides every localized field for %s", (locale) => {
    for (const record of educationRecords) {
      expect(record.period[locale]).toBeTruthy();
      expect(record.institution[locale]).toBeTruthy();
      expect(record.degree[locale]).toBeTruthy();
      if (record.description) expect(record.description[locale]).toBeTruthy();
      expect(record.courses.length).toBeGreaterThan(0);
      record.courses.forEach((course) => expect(course.name[locale]).toBeTruthy());
    }
    for (const record of internshipRecords) {
      expect(record.period[locale]).toBeTruthy();
      expect(record.company[locale]).toBeTruthy();
      expect(record.role[locale]).toBeTruthy();
      expect(record.location[locale]).toBeTruthy();
      expect(record.description[locale]).toBeTruthy();
    }
    for (const record of publicationRecords) {
      expect(record.venue[locale]).toBeTruthy();
      expect(record.title[locale]).toBeTruthy();
      expect(record.description[locale]).toBeTruthy();
    }
  });

  it.each(locales)("returns exact selector fixtures for %s", (locale) => {
    for (const { name, run } of selectorCases) {
      expect(run(locale)).toEqual(selectorFixtures[locale][name]);
    }
  });

  it("keeps the homepage master's degree expanded while the English CV stays compact", () => {
    expect(getHomeEducation("en")[0].meta).toBe("Master of Science in Data Science");
    expect(getCvEducation("en")[0].detail).toBe("M.Sc. in Data Science · September 2026 — June 2028");
  });

  it("throws when no incoming summary is configured", () => {
    withTemporaryEducationRecords(
      educationRecords.map((record) => withoutIncomingSummary(record)),
      () => {
        expect(() => getIncomingEducation("en")).toThrowError("Missing incoming education summary.");
      }
    );
  });

  it("throws when multiple incoming summaries are configured", () => {
    withTemporaryEducationRecords(
      [
        educationRecords[0],
        {
          ...educationRecords[1],
          incomingSummary: {
            label: { en: "Incoming 2025", zh: "2025 年入学" },
            value: {
              en: "South China Normal University · B.Eng. in Software Engineering",
              zh: "华南师范大学 · 软件工程工学学士",
            },
          },
        },
      ],
      () => {
        expect(() => getIncomingEducation("en")).toThrowError(
          "Expected exactly one incoming education summary."
        );
      }
    );
  });
});
