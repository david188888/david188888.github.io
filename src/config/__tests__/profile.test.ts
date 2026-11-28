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
        id: "scnu-beng",
        time: "Bachelor's Degree",
        title: "South China Normal University",
        meta: "B.Eng. in Software Engineering",
        description: "Overall GPA: 4.06.",
        courses: [
          { name: "Python Data Analysis and Applications", score: 99 },
          { name: "Software Process and Management", score: 95 },
          { name: "Probability Theory and Mathematical Statistics", score: 99 },
          { name: "Data Structures and Algorithms", score: 99 },
        ],
      },
      {
        id: "cuhksz-msc-data-science",
        time: "September 2026 — June 2028",
        title: "The Chinese University of Hong Kong, Shenzhen",
        meta: "Master of Science in Data Science",
        description: null,
        courses: [
          { name: "Optimization" },
          { name: "Machine Learning" },
          { name: "Data Mining" },
          { name: "Market Microstructure and Algorithmic Trading" },
          { name: "Blockchain" },
        ],
      },
    ],
    getCvEducation: [
      {
        id: "scnu-beng",
        school: "South China Normal University",
        detail: "B.Eng. in Software Engineering · GPA: 4.06",
      },
      {
        id: "cuhksz-msc-data-science",
        school: "The Chinese University of Hong Kong, Shenzhen",
        detail: "M.Sc. in Data Science · September 2026 — June 2028",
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
        title: "IOSF Ventures · AI Investment Intern",
        meta: "Shenzhen, China",
        description:
          "AI-frontier research and investment support at IOSF Ventures, the AI arm of IOSG Ventures: mapping the compute, agent-infrastructure, and agent-application layers, and testing those theses through company due diligence, founder calls, and investment memos.",
        works: [],
      },
      {
        id: "z-potentials-research",
        time: "Oct 2026 - Present",
        title: "Z Potentials · Intern",
        meta: "Remote",
        description:
          "Participated in industry and company research focused on early-stage technology ventures, covering in-depth article synthesis, interviews, and industry and product research.",
        works: [
          {
            id: "zp-a16z-openai-computer-use",
            title: "深度｜a16z对谈OpenAI产品负责人：Astra之后，Computer Use真正的杀招，藏在被忽略的那2%里",
            url: "https://mp.weixin.qq.com/s/M8SINitZJx-dBl9kQs2kHQ",
            byline: "Byline",
            meta: "Z Potentials WeChat · 2026-11-08",
            summary:
              "Chinese long-form piece on a16z's conversation with OpenAI's product lead about Computer Use, published on Z Potentials' WeChat account.",
            reads: { value: "18,000", unit: "reads", asOf: "as of 2026-11-08" },
          },
        ],
      },
      {
        id: "insta360-speech-algorithm",
        time: "Feb 2026 - Jun 2026",
        title: "Insta360 · Speech Algorithm Intern",
        meta: "Shenzhen, China",
        description:
          "Developing production-grade speech algorithms and optimizing low-latency model inference for voice applications.",
        works: [],
      },
      {
        id: "amphion-r-and-d",
        time: "Jun 2025 - Sep 2025",
        title: "Amphion Technology Co., Ltd · R&D Intern",
        meta: "Shenzhen, China",
        description:
          "Developed core algorithms for a voice-cloning application and supported backend model integration for video translation.",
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
        venue: "ICLR 2026 · Poster",
        authorship: "Second author",
        title: "VoxPrivacy: A Benchmark for Evaluating Interactional Privacy of Speech Language Models",
        description:
          "Introduced a multi-user benchmark for measuring interactional privacy risks in speech-language models.",
        paperUrl: "https://arxiv.org/abs/2601.19956",
        demo: { url: "https://jensenyx.github.io/VoxPrivacy.github.io/", label: "Project & demos" },
      },
      {
        id: "voxsafebench",
        venue: "NeurIPS 2026 · Under Review",
        authorship: "Second author",
        title: "VoxSafeBench: Not Just What Is Said, but Who, How, and Where",
        description:
          "Introduced a benchmark for evaluating social alignment in speech language models across safety, fairness, and privacy dimensions.",
        paperUrl: "https://arxiv.org/abs/2604.14548",
        demo: { url: "https://amphionteam.github.io/VoxSafeBench_demopage/", label: "Demo page" },
      },
      {
        id: "dialoggraph-llm",
        venue: "ECAI 2025 · Oral",
        authorship: "First author",
        title: "DialogGraph-LLM: Graph-Informed LLMs for End-to-End Audio Dialogue Intent Recognition",
        description:
          "Proposed a graph-informed framework for end-to-end intent recognition in spoken dialogue.",
        paperUrl: "https://arxiv.org/abs/2511.11000",
      },
      {
        id: "msmt-fn",
        venue: "ADMA 2025 · Poster",
        authorship: "First author",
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
        venue: "ICLR 2026 · Poster",
        date: "2026-01-01",
        excerpt: "Second author.",
        paperUrl: "https://arxiv.org/abs/2601.19956",
      },
      {
        id: "voxsafebench",
        title: "VoxSafeBench: Not Just What Is Said, but Who, How, and Where",
        permalink: "https://arxiv.org/abs/2604.14548",
        venue: "NeurIPS 2026 · Under Review",
        date: "2026-04-01",
        excerpt: "Second author.",
        paperUrl: "https://arxiv.org/abs/2604.14548",
      },
      {
        id: "dialoggraph-llm",
        title: "DialogGraph-LLM: Graph-Informed LLMs for End-to-End Audio Dialogue Intent Recognition",
        permalink: "https://arxiv.org/abs/2511.11000",
        venue: "ECAI 2025 · Oral",
        date: "2025-06-01",
        excerpt: "First author.",
        paperUrl: "https://arxiv.org/abs/2511.11000",
      },
      {
        id: "msmt-fn",
        title: "Multi-segment Multitask Fusion Network for Marketing Audio Classification",
        permalink: "https://arxiv.org/abs/2511.11006",
        venue: "ADMA 2025 · Poster",
        date: "2025-01-01",
        excerpt: "First author.",
        paperUrl: "https://arxiv.org/abs/2511.11006",
      },
    ],
    getPublicationArchive: [
      {
        id: "voxprivacy",
        title: "VoxPrivacy: A Benchmark for Evaluating Interactional Privacy of Speech Language Models",
        permalink: "https://arxiv.org/abs/2601.19956",
        venue: "ICLR 2026 · Poster",
        date: "2026-01-01",
        excerpt:
          "Introduced a multi-user benchmark for measuring interactional privacy risks in speech-language models; second author.",
        paperUrl: "https://arxiv.org/abs/2601.19956",
        category: "conferences",
      },
      {
        id: "voxsafebench",
        title: "VoxSafeBench: Not Just What Is Said, but Who, How, and Where",
        permalink: "https://arxiv.org/abs/2604.14548",
        venue: "NeurIPS 2026 · Under Review",
        date: "2026-04-01",
        excerpt:
          "Introduced a benchmark for evaluating social alignment in speech language models across safety, fairness, and privacy dimensions; second author.",
        paperUrl: "https://arxiv.org/abs/2604.14548",
        category: "conferences",
      },
      {
        id: "dialoggraph-llm",
        title: "DialogGraph-LLM: Graph-Informed LLMs for End-to-End Audio Dialogue Intent Recognition",
        permalink: "https://arxiv.org/abs/2511.11000",
        venue: "ECAI 2025 · Oral",
        date: "2025-06-01",
        excerpt:
          "Proposed a graph-informed framework for end-to-end intent recognition in spoken dialogue; first author.",
        paperUrl: "https://arxiv.org/abs/2511.11000",
        category: "conferences",
      },
      {
        id: "msmt-fn",
        title: "Multi-segment Multitask Fusion Network for Marketing Audio Classification",
        permalink: "https://arxiv.org/abs/2511.11006",
        venue: "ADMA 2025 · Poster",
        date: "2025-01-01",
        excerpt:
          "Proposed MSMT-FN for marketing-call attitude classification, achieving stronger results than prior baselines; first author.",
        paperUrl: "https://arxiv.org/abs/2511.11006",
        category: "conferences",
      },
    ],
  },
  zh: {
    getHomeEducation: [
      {
        id: "scnu-beng",
        time: "本科",
        title: "华南师范大学",
        meta: "软件工程工学学士（双学位）",
        description: "综合 GPA：4.06",
        courses: [
          { name: "Python程序设计基础", score: 99 },
          { name: "软件过程与管理", score: 95 },
          { name: "自然语言处理", score: 99 },
          { name: "数据挖掘与可视化", score: 99 },
        ],
      },
      {
        id: "cuhksz-msc-data-science",
        time: "2026 年 9 月 — 2028 年 6 月",
        title: "香港中文大学（深圳）",
        meta: "数据科学理学硕士",
        description: null,
        courses: [
          { name: "最优化" },
          { name: "机器学习" },
          { name: "数据挖掘" },
          { name: "市场微观结构与算法交易" },
          { name: "区块链" },
        ],
      },
    ],
    getCvEducation: [
      {
        id: "scnu-beng",
        school: "华南师范大学",
        detail: "软件工程工学学士（双学位） · GPA：4.06",
      },
      {
        id: "cuhksz-msc-data-science",
        school: "香港中文大学（深圳）",
        detail: "数据科学理学硕士 · 2026 年 9 月 — 2028 年 6 月",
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
        title: "IOSF Ventures · AI 投资实习生",
        meta: "中国深圳",
        description:
          "在 IOSF Ventures（IOSG Ventures 旗下 AI 前沿基金）参与行业研究与投资支持：梳理算力、Agent 基础设施与 Agent 应用三层的机会，并通过公司尽职调查、创始人访谈与投资备忘录检验判断。",
        works: [],
      },
      {
        id: "z-potentials-research",
        time: "2026 年 10 月 - 至今",
        title: "Z Potentials · 实习生",
        meta: "远程办公",
        description: "围绕早期科技创业方向参与行业与公司研究，研究范围涵盖深度文章整理、访谈及行业和产品研究",
        works: [
          {
            id: "zp-a16z-openai-computer-use",
            title: "深度｜a16z对谈OpenAI产品负责人：Astra之后，Computer Use真正的杀招，藏在被忽略的那2%里",
            url: "https://mp.weixin.qq.com/s/M8SINitZJx-dBl9kQs2kHQ",
            byline: "主编",
            meta: "Z Potentials 公众号 · 2026-11-08",
            summary: undefined,
            reads: { value: "1.8 万", unit: "阅读", asOf: "截至 2026-11-08" },
          },
        ],
      },
      {
        id: "insta360-speech-algorithm",
        time: "2026 年 2 月 - 2026 年 6 月",
        title: "影石Insta360 · 语音算法实习生",
        meta: "中国深圳",
        description: "参与生产级语音算法开发，并针对语音应用优化低时延模型推理能力。",
        works: [],
      },
      {
        id: "amphion-r-and-d",
        time: "2025 年 6 月 - 2025 年 9 月",
        title: "安菲翁科技有限公司 · 研发实习生",
        meta: "中国深圳",
        description: "为语音克隆应用开发核心算法，并支持视频翻译场景中的后端模型集成。",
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
        venue: "ICLR 2026 · 海报",
        authorship: "第二作者",
        title: "VoxPrivacy：评估语音语言模型交互隐私的基准",
        description: "提出面向多用户场景的基准，用于衡量语音语言模型的交互隐私风险。",
        paperUrl: "https://arxiv.org/abs/2601.19956",
        demo: { url: "https://jensenyx.github.io/VoxPrivacy.github.io/", label: "项目与演示" },
      },
      {
        id: "voxsafebench",
        venue: "NeurIPS 2026 · 审稿中",
        authorship: "第二作者",
        title: "VoxSafeBench：不仅评估说了什么，也评估谁、如何以及在何处表达",
        description: "提出用于评估语音语言模型社会对齐能力的基准，覆盖安全、公平与隐私维度。",
        paperUrl: "https://arxiv.org/abs/2604.14548",
        demo: { url: "https://amphionteam.github.io/VoxSafeBench_demopage/", label: "演示页面" },
      },
      {
        id: "dialoggraph-llm",
        venue: "ECAI 2025 · 口头报告",
        authorship: "第一作者",
        title: "DialogGraph-LLM：面向端到端音频对话意图识别的图增强大语言模型",
        description: "提出图增强框架，用于端到端语音对话意图识别。",
        paperUrl: "https://arxiv.org/abs/2511.11000",
      },
      {
        id: "msmt-fn",
        venue: "ADMA 2025 · 海报",
        authorship: "第一作者",
        title: "MSMT-FN：面向营销音频分类的多片段多任务融合网络",
        description: "提出 MSMT-FN 用于营销通话态度分类，相比既有基线取得更优结果。",
        paperUrl: "https://arxiv.org/abs/2511.11006",
      },
    ],
    getCvPublications: [
      {
        id: "voxprivacy",
        title: "VoxPrivacy：评估语音语言模型交互隐私的基准",
        permalink: "https://arxiv.org/abs/2601.19956",
        venue: "ICLR 2026 · 海报",
        date: "2026-01-01",
        excerpt: "第二作者。",
        paperUrl: "https://arxiv.org/abs/2601.19956",
      },
      {
        id: "voxsafebench",
        title: "VoxSafeBench：不仅评估说了什么，也评估谁、如何以及在何处表达",
        permalink: "https://arxiv.org/abs/2604.14548",
        venue: "NeurIPS 2026 · 审稿中",
        date: "2026-04-01",
        excerpt: "第二作者。",
        paperUrl: "https://arxiv.org/abs/2604.14548",
      },
      {
        id: "dialoggraph-llm",
        title: "DialogGraph-LLM：面向端到端音频对话意图识别的图增强大语言模型",
        permalink: "https://arxiv.org/abs/2511.11000",
        venue: "ECAI 2025 · 口头报告",
        date: "2025-06-01",
        excerpt: "第一作者。",
        paperUrl: "https://arxiv.org/abs/2511.11000",
      },
      {
        id: "msmt-fn",
        title: "MSMT-FN：面向营销音频分类的多片段多任务融合网络",
        permalink: "https://arxiv.org/abs/2511.11006",
        venue: "ADMA 2025 · 海报",
        date: "2025-01-01",
        excerpt: "第一作者。",
        paperUrl: "https://arxiv.org/abs/2511.11006",
      },
    ],
    getPublicationArchive: [
      {
        id: "voxprivacy",
        title: "VoxPrivacy：评估语音语言模型交互隐私的基准",
        permalink: "https://arxiv.org/abs/2601.19956",
        venue: "ICLR 2026 · 海报",
        date: "2026-01-01",
        excerpt: "提出面向多用户场景的基准，用于衡量语音语言模型的交互隐私风险；第二作者。",
        paperUrl: "https://arxiv.org/abs/2601.19956",
        category: "conferences",
      },
      {
        id: "voxsafebench",
        title: "VoxSafeBench：不仅评估说了什么，也评估谁、如何以及在何处表达",
        permalink: "https://arxiv.org/abs/2604.14548",
        venue: "NeurIPS 2026 · 审稿中",
        date: "2026-04-01",
        excerpt: "提出用于评估语音语言模型社会对齐能力的基准，覆盖安全、公平与隐私维度；第二作者。",
        paperUrl: "https://arxiv.org/abs/2604.14548",
        category: "conferences",
      },
      {
        id: "dialoggraph-llm",
        title: "DialogGraph-LLM：面向端到端音频对话意图识别的图增强大语言模型",
        permalink: "https://arxiv.org/abs/2511.11000",
        venue: "ECAI 2025 · 口头报告",
        date: "2025-06-01",
        excerpt: "提出图增强框架，用于端到端语音对话意图识别；第一作者。",
        paperUrl: "https://arxiv.org/abs/2511.11000",
        category: "conferences",
      },
      {
        id: "msmt-fn",
        title: "MSMT-FN：面向营销音频分类的多片段多任务融合网络",
        permalink: "https://arxiv.org/abs/2511.11006",
        venue: "ADMA 2025 · 海报",
        date: "2025-01-01",
        excerpt: "提出 MSMT-FN 用于营销通话态度分类，相比既有基线取得更优结果；第一作者。",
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
      expect(record.authorship[locale]).toBeTruthy();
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
    expect(getHomeEducation("en")[1].meta).toBe("Master of Science in Data Science");
    expect(getCvEducation("en")[1].detail).toBe(
      "M.Sc. in Data Science · September 2026 — June 2028"
    );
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
        {
          ...educationRecords[0],
          incomingSummary: {
            label: { en: "Incoming 2025", zh: "2025 年入学" },
            value: {
              en: "South China Normal University · B.Eng. in Software Engineering",
              zh: "华南师范大学 · 软件工程工学学士",
            },
          },
        },
        educationRecords[1],
      ],
      () => {
        expect(() => getIncomingEducation("en")).toThrowError(
          "Expected exactly one incoming education summary."
        );
      }
    );
  });
});
