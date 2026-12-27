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
        time: "September 2026 — July 2028 (expected)",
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
        description: "GPA 4.06 (top 10%)",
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
        detail: "M.Sc. in Data Science · September 2026 — July 2028 (expected)",
      },
      {
        id: "scnu-beng",
        school: "South China Normal University",
        detail: "B.Eng. in Software Engineering · GPA 4.06 (top 10%)",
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
          "Conduct due diligence on early-stage companies in AI infrastructure, vertical applications and smart hardware. Independently write sector research and investment reports. Assess competitive advantages through product comparisons and founder interviews. Analyze revenue quality and growth assumptions, and estimate the maximum entry valuation for a target return after dilution.",
        works: [],
      },
      {
        id: "z-potentials-research",
        time: "Oct 2026 - Present",
        company: "Z Potentials",
        role: "Z Explorer Intern, AI Industry Research",
        meta: "Remote",
        description:
          "Pitch and write long-form WeChat features on emerging AI technologies and products, drawing on public interviews and international reporting.",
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
              value: "19,000",
              unit: "reads",
              asOf: "as of 2026-12-22",
            },
          },
          {
            id: "zp-cathie-wood-ai-growth",
            title: "喝点VC｜木头姐：AI不会以泡沫收场，预计未来五年全球实际GDP增速将升至7%至8%",
            url: "https://mp.weixin.qq.com/s/amHxzuaZ9wl4SVRPpAdJvA",
            byline: "Byline",
            meta: "Z Potentials WeChat · 2026-12-22",
            summary:
              "Cathie Wood argues that the AI boom won’t end in a bubble and predicts that global real GDP growth will rise to 7%–8% within five years.",
            reads: {
              value: "18,000",
              unit: "reads",
              asOf: "as of 2026-12-26",
            },
          },
        ],
      },
      {
        id: "insta360-speech-algorithm",
        time: "Feb 2026 - Jun 2026",
        company: "Insta360",
        role: "Speech Algorithm Intern, Research Institute",
        meta: "Shenzhen, China",
        description:
          "Developed an end-to-end model that interprets voice commands directly on drones. Trained and compared models under compute and latency constraints. Contributed to the evaluation framework for large speech models and helped build an internal benchmark for visual question answering.",
        works: [],
      },
      {
        id: "amphion-r-and-d",
        time: "Jun 2025 - Sep 2025",
        company: "Amphion Technology Co., Ltd",
        role: "R&D Intern",
        meta: "Shenzhen, China",
        description:
          "Helped train and evaluate text-to-speech models for personalized voice cloning. Developed a multi-speaker transcription service for a video translation product.",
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
        role: "Z Potentials · Z Explorer Intern, AI Industry Research",
        detail: "Remote · Oct 2026 - Present",
      },
      {
        id: "insta360-speech-algorithm",
        role: "Insta360 · Speech Algorithm Intern, Research Institute",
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
        title: "VoxPrivacy: A Benchmark for Evaluating Interactional Privacy of Speech Language Models",
        description:
          "When several people share a voice assistant, can it tell what to keep private without being asked? On the Chinese version of this task, fine-tuning raised Kimi-Audio’s accuracy from 51.6% to 82.9%.",
        paperUrl: "https://arxiv.org/abs/2601.19956",
        demo: {
          url: "https://jensenyx.github.io/VoxPrivacy.github.io/",
          label: "Project & demos",
        },
      },
      {
        id: "voxsafebench",
        venue: "IEEE/ACM TASLP",
        title: "VoxSafeBench: Not Just What Is Said, but Who, How, and Where",
        description:
          "The benchmark tests safety, fairness and privacy across 22 bilingual tasks. Asked to distinguish child from adult voices, Qwen3-Omni was 90% accurate. When answering the same recorded questions, it cited the speaker’s age in a warning or refusal just 0.5% of the time.",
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
          "I used a graph to capture who spoke when and how utterances related to one another, then applied semi-supervised learning to infer intent. Removing the graph module lowered accuracy on the MarketCalls purchase intent task by 8.93 percentage points.",
        paperUrl: "https://arxiv.org/abs/2511.11000",
      },
      {
        id: "msmt-fn",
        venue: "ADMA 2025",
        credit: "First author",
        title: "Multi-segment Multitask Fusion Network for Marketing Audio Classification",
        description:
          "I split sales calls into segments and trained a multi-task model to infer purchase intent from the audio and transcripts. Removing pauses from the recordings lowered accuracy on all four MarketCalls classification tasks.",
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
        excerpt: "DialogGraph-LLM models speaker changes and conversational context as a graph and uses semi-supervised learning to identify intent across dialogue turns.",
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
          "MSMT-FN combines speech and text features across segments of a sales call and uses multi-task learning to identify purchase intent.",
        paperUrl: "https://arxiv.org/abs/2511.11006",
        category: "conferences",
      },
    ],
  },
  zh: {
    getHomeEducation: [
      {
        id: "cuhksz-msc-data-science",
        time: "2026 年 9 月 — 2028 年 7 月（预计）",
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
        meta: "软件工程学士",
        description: "GPA 4.06（前 10%）",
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
        detail: "数据科学理学硕士 · 2026 年 9 月 — 2028 年 7 月（预计）",
      },
      {
        id: "scnu-beng",
        school: "华南师范大学",
        detail: "软件工程学士 · GPA 4.06（前 10%）",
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
          "聚焦 AI 基础设施、垂直应用与智能硬件，开展行业研究与早期项目尽调，独立撰写行业研究及投资报告。结合产品横评与创始人访谈，评估产品差异化与竞争壁垒。围绕收入质量、增长假设与股权稀释开展投资分析，测算目标回报下的入股估值上限。",
        works: [],
      },
      {
        id: "z-potentials-research",
        time: "2026 年 10 月 - 至今",
        company: "Z Potentials",
        role: "Z Explorer 实习生 · AI 行业研究",
        meta: "远程办公",
        description: "跟踪前沿 AI 技术与产品动态，基于海外公开访谈和行业报道策划选题，撰写公众号深度文章。",
        works: [
          {
            id: "zp-a16z-openai-computer-use",
            title: "深度｜a16z对谈OpenAI产品负责人：Astra之后，Computer Use真正的杀招，藏在被忽略的那2%里",
            url: "https://mp.weixin.qq.com/s/M8SINitZJx-dBl9kQs2kHQ",
            byline: "主编",
            meta: "Z Potentials 公众号 · 2026-11-08",
            reads: {
              value: "1.9 万",
              unit: "阅读",
              asOf: "截至 2026-12-22",
            },
          },
          {
            id: "zp-cathie-wood-ai-growth",
            title: "喝点VC｜木头姐：AI不会以泡沫收场，预计未来五年全球实际GDP增速将升至7%至8%",
            url: "https://mp.weixin.qq.com/s/amHxzuaZ9wl4SVRPpAdJvA",
            byline: "主编",
            meta: "Z Potentials 公众号 · 2026-12-22",
            reads: {
              value: "1.8 万",
              unit: "阅读",
              asOf: "截至 2026-12-26",
            },
          },
        ],
      },
      {
        id: "insta360-speech-algorithm",
        time: "2026 年 2 月 - 2026 年 6 月",
        company: "影石 Insta360",
        role: "研究院 · 语音算法实习生",
        meta: "中国深圳",
        description:
          "面向无人机端侧部署场景，开发端到端语音意图识别模型，在算力与时延约束下完成模型训练与多方案评测。参与语音大模型评测体系设计，协助搭建图文问答场景的内部评测基准。",
        works: [],
      },
      {
        id: "amphion-r-and-d",
        time: "2025 年 6 月 - 2025 年 9 月",
        company: "安菲翁科技有限公司",
        role: "研发实习生",
        meta: "中国深圳",
        description: "参与语音克隆与语音合成模型的训练及评测，实现个性化音色定制。为视频翻译产品开发多说话人语音识别服务。",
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
        role: "Z Potentials · Z Explorer 实习生 · AI 行业研究",
        detail: "远程办公 · 2026 年 10 月 - 至今",
      },
      {
        id: "insta360-speech-algorithm",
        role: "影石 Insta360 · 研究院 · 语音算法实习生",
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
        title: "VoxPrivacy · 多人对话中的隐私评测",
        description:
          "多人共用语音助手时，即使用户没有明确要求保密，助手能否判断哪些信息不该告诉别人？在这项中文任务中，微调后 Kimi-Audio 的判断准确率从 51.6% 提升至 82.9%。",
        paperUrl: "https://arxiv.org/abs/2601.19956",
        demo: {
          url: "https://jensenyx.github.io/VoxPrivacy.github.io/",
          label: "项目与演示",
        },
      },
      {
        id: "voxsafebench",
        venue: "IEEE/ACM TASLP",
        title: "VoxSafeBench · 语音模型安全评测",
        description:
          "22 项中英双语任务覆盖安全、公平和隐私。直接问 Qwen3-Omni 说话人是儿童还是成人，它的判断准确率为 90%。让它回答同一组录音里的问题时，只有 0.5% 的回答明确提到说话人是儿童，并给出安全提醒或拒绝作答。",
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
        title: "DialogGraph-LLM · 对话意图识别",
        description: "我用图结构表示多轮对话中的发言顺序、说话人和语义联系，再用半监督学习识别意图。移除对话图模块后，模型在 MarketCalls 上识别购买意向的准确率下降了 8.93 个百分点。",
        paperUrl: "https://arxiv.org/abs/2511.11000",
      },
      {
        id: "msmt-fn",
        venue: "ADMA 2025",
        credit: "第一作者",
        title: "MSMT-FN · 从通话中识别购买意向",
        description: "我把营销通话分成多个片段，训练多任务模型结合录音和转写文本判断客户的购买意向。去掉录音中的停顿后，模型在 MarketCalls 四项分类任务上的准确率都下降了。",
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
        excerpt: "以图结构建模多轮对话中的说话人切换与上下文关系，结合半监督学习识别用户意图。",
        paperUrl: "https://arxiv.org/abs/2511.11000",
        category: "conferences",
      },
      {
        id: "msmt-fn",
        title: "MSMT-FN：面向营销音频分类的多片段多任务融合网络",
        permalink: "https://arxiv.org/abs/2511.11006",
        venue: "ADMA 2025",
        date: "2025-01-01",
        excerpt: "对营销通话进行分段建模，融合语音与文本特征，通过多任务学习识别客户购买意向。",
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
    expect(getCvEducation("en")[0].detail).toBe("M.Sc. in Data Science · September 2026 — July 2028 (expected)");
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
