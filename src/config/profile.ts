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

interface InternshipNote {
  title: string;
  summary: string;
  lead: string;
  sections: readonly {
    heading: string;
    paragraphs: readonly string[];
    example?: readonly (readonly [label: string, explanation: string])[];
    takeaway?: string;
    reading?: { href: string; label: string };
  }[];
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
  note?: { slug: string } & Record<Locale, InternshipNote>;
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
    note: {
      slug: "iosf",
      zh: {
        title: "从行业研究到投资判断",
        summary: "研究 AI 基础设施和垂直应用，参与早期项目尽调，独立撰写行业研究报告和投资备忘录。",
        lead: "在 IOSF，我参与早期 AI 项目尽调，主要工作包括产品横评、创始人及客户访谈和财务数据核查。我独立完成了中美法律 AI 行业研究，也为一个 AI 基础设施项目撰写了中英双语投资备忘录，提出投资建议。",
        sections: [
          {
            heading: "定价与收益分配",
            paragraphs: [
              "AI 带来的效率提升能否转化为软件公司的收入，很大程度上取决于它的定价方式。",
              "研究中美法律 AI 时，我比较了律所和软件公司的收费方式。AI 缩短办案时间后，如果律所按小时收费，客户可能少付律师费。如果按件收费，律所则能降低单案成本。若软件公司按席位收费，即使律师承接了更多案件，软件收入也未必随之增长。",
            ],
            reading: { href: "/insights/2026-12-14-legal-ai-value-mapping/", label: "阅读我的中美法律 AI 行业研究" },
          },
          {
            heading: "从复购看竞争优势",
            paragraphs: [
              "判断平台能否维持竞争优势时，我更关注客户在首次交易后仍愿意为哪些服务付费。",
              "横评几款 AI 采购平台时，我用相同的采购需求询价，发现各家报价涵盖的服务和风险差异很大。",
            ],
            example: [
              ["供应商匹配", "平台协助寻找工厂，买家自行协商运输、交期和售后条款。"],
              ["采购与交付", "报价包含运费和关税，平台还承担延期和售后风险。"],
            ],
            takeaway: "买家再次采购时，已经可以直接联系工厂。此时，平台承担的交付风险可能比最初的撮合服务更有价值。",
          },
          {
            heading: "创始人访谈的重点",
            paragraphs: [
              "访谈时间有限，我优先核实可能改变投资判断的疑点，尤其是产品实测与创始人描述之间的差异。",
              "测试采购平台时，我发出询价后迟迟没有收到工厂回复。访谈中，我追问了原因和平台自动议价的实际流程。哪些环节仍需人工跟进，直接影响我对新增订单所需人力的判断。",
            ],
          },
          {
            heading: "检验投资假设",
            paragraphs: [
              "从目标回报倒推公司需要达到的经营规模后，我会优先验证对结果影响最大、证据又最薄弱的假设。",
              "撰写投资备忘录时，我起初将一家公司的盈利模式理解为收入分成。补充财务资料显示，公司的毛利实际来自转售差价。售价不变时，预测的毛利率能否实现，取决于上游能否持续提供更高的采购折扣。由于缺少支持这一假设的证据，我降低了对项目的预期，并列出重新评估的条件。",
            ],
          },
        ],
      },
      en: {
        title: "From industry research to an investment thesis",
        summary: "I help evaluate early-stage AI companies and write sector reports and investment memos.",
        lead: "At IOSF, I compare competing products, review financial data and participate in founder and customer interviews as part of early-stage due diligence. I wrote a study of legal AI in China and the US and a bilingual investment memo with my recommendation on an AI infrastructure company.",
        sections: [
          {
            heading: "Pricing and efficiency gains",
            paragraphs: [
              "A software vendor’s pricing model largely determines whether the time its customers save with AI translates into revenue.",
              "In my study of legal AI in China and the US, I compared how law firms and software vendors charge. Fewer billable hours can lower a client’s legal fees. With a fixed fee, the firm can reduce its cost per case. A vendor charging per seat may earn no additional revenue even if each lawyer handles more cases.",
            ],
            reading: { href: "/insights/2026-12-14-legal-ai-value-mapping/", label: "Read my study of legal AI in China and the US" },
          },
          {
            heading: "Repeat purchases and competitive advantage",
            paragraphs: [
              "To assess a platform’s competitive advantage, I look at which services customers are still willing to pay for after the first transaction.",
              "I sent the same sourcing requests through several AI procurement platforms. The quotes varied in the services and risks each platform took on.",
            ],
            example: [
              ["Supplier matching", "The platform finds a factory. The buyer negotiates shipping, delivery dates and after-sales support."],
              ["Procurement and delivery", "The price includes freight and duties. The platform assumes responsibility for delays and after-sales issues."],
            ],
            takeaway: "By the second order, buyers can contact the factory directly. At that point, having the platform take on delivery risk may be worth more than the initial introduction.",
          },
          {
            heading: "Priorities for founder interviews",
            paragraphs: [
              "I focus interviews on uncertainties that could change my assessment, especially when a product test differs from the founder’s account.",
              "When a factory failed to respond to my request for a quote, I asked the founder why and how automated negotiation worked in practice. Identifying the steps that still required manual follow-up helped me assess the work involved in each additional order.",
            ],
          },
          {
            heading: "Testing the investment thesis",
            paragraphs: [
              "Working backward from a target return helps me identify how large the business needs to become and which assumptions most need supporting evidence.",
              "While writing an investment memo, I reviewed additional financial statements and found that the company earned a resale margin. I had initially assumed a revenue share. At a fixed selling price, the projected gross margin depended on suppliers offering larger discounts over time. The evidence was limited, so I revised my expectations downward and specified what would warrant another review.",
            ],
          },
        ],
      },
    },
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
        reads: { count: 18000, asOf: "2026-12-26" },
      },
    ],
  },
  {
    id: "insta360-speech-algorithm",
    period: { en: "Feb 2026 - Jun 2026", zh: "2026 年 2 月 - 2026 年 6 月" },
    company: { en: "Insta360", zh: "影石 Insta360" },
    role: { en: "Speech Algorithm Intern, Research Institute", zh: "研究院 · 语音算法实习生" },
    location: { en: "Shenzhen, China", zh: "中国深圳" },
    note: {
      slug: "insta360",
      zh: {
        title: "语音模型的选型与评测",
        summary: "为无人机开发端侧语音意图识别模型，参与云端大模型评测，协助搭建图文问答评测基准。",
        lead: "在影石研究院，我为无人机实现并评测了三种语音指令识别方案，其中的端到端模型可以直接从语音中识别动作和参数。我还针对同声传译任务微调了语音大模型，并协助搭建云端大模型的图文问答评测基准。",
        sections: [
          {
            heading: "识别精度与响应速度",
            paragraphs: [
              "在算力和存储空间有限的设备上，我更愿意把计算资源用来减少影响操作结果的错误。识别精度的提升需要结合响应时间一起衡量。",
              "测试无人机语音指令时，我发现转写错误很难在后续的意图识别环节纠正。以「请在三秒后拍照」为例，漏掉「请」不影响拍摄，听错「三秒」却会改变拍摄时机。在满足时延要求的方案中，我优先考虑能准确识别动作和关键参数的模型。",
            ],
          },
          {
            heading: "训练数据的覆盖范围",
            paragraphs: [
              "训练数据既要覆盖同一意图的不同表达，也要体现相同词语在不同指令中的含义。",
              "我在训练中发现，当模型需要区分较多指令时，大量增加合成语音的效果并不理想。以拍摄为例，「三秒」在两条指令中对应不同的参数。",
            ],
            example: [
              ["三秒后拍照", "「三秒」表示拍照前的等待时间。"],
              ["录三秒视频", "「三秒」表示视频的录制时长。"],
            ],
            takeaway: "扩充训练集时，我会优先补齐缺失的动作与参数组合。",
          },
          {
            heading: "同传中的指令识别",
            paragraphs: [
              "语音模型要根据设备当前的工作模式理解用户意图。微调数据也要覆盖用户在任务中途发出控制指令的情况。",
              "调试同传模型时，我发现模型有时会直接回答本该翻译的问题。例如，用户问「车站在哪儿」，模型应将问句翻译给对方。用户说「退出同传」时，模型则需要识别出设备控制指令，结束翻译。",
            ],
          },
          {
            heading: "云端模型的场景评测",
            paragraphs: [
              "云端大模型的评测标准应取决于用户要完成的任务。除了判断回答是否准确，我还关注关键信息是否完整、表达是否简明。",
              "我们在公开测试集之外补充了旅行场景的图文问答。例如，用户拍下路牌问路，模型即使读对了地名，也需要简明地指出方向。把图中的文字、物体和方位分别标注后，再对照模型的回答，就更容易区分识图错误和关键信息遗漏。",
            ],
          },
        ],
      },
      en: {
        title: "Selecting and evaluating speech models",
        summary: "I developed an on-device speech model for drones and helped build a visual question answering benchmark for cloud models.",
        lead: "At Insta360’s research institute, I implemented and tested three approaches to voice control for drones. One was an end-to-end model that extracted actions and parameters directly from speech. I also fine-tuned a speech model for simultaneous interpretation and helped build a visual question answering benchmark for cloud models.",
        sections: [
          {
            heading: "Accuracy and response time",
            paragraphs: [
              "On a device with limited memory and processing power, I weigh the cost of higher accuracy against the errors it prevents. The most important errors are those that change what the device does.",
              "In my drone tests, I found that transcription errors were hard to correct once the system began extracting commands from text. In “Please take a photo in three seconds,” missing “please” has little effect. Mishearing “three” changes when the shutter fires. Among approaches that met the latency requirement, I prioritized accuracy on actions and key parameters.",
            ],
          },
          {
            heading: "Training data coverage",
            paragraphs: [
              "Training data needs to cover different ways of expressing the same intent as well as different meanings of the same words.",
              "In my experiments, adding large amounts of synthetic speech had limited value when the model had to recognize many types of commands. Two camera instructions illustrate the distinction.",
            ],
            example: [
              ["Take a photo in three seconds", "Three seconds is the delay before the shutter fires."],
              ["Record a three-second video", "Three seconds is the length of the recording."],
            ],
            takeaway: "When expanding a training set, I prioritize missing combinations of actions and parameters.",
          },
          {
            heading: "Commands during interpretation",
            paragraphs: [
              "Fine-tuning data should reflect the device’s operating mode and the user’s intent, including cases where a user interrupts a task to control the device.",
              "While fine-tuning a model for simultaneous interpretation, I noticed that it sometimes answered questions it should have translated. In interpreter mode, “Where’s the station?” should be translated for the other speaker. “Exit interpreter mode” is a command to stop translating.",
            ],
          },
          {
            heading: "Evaluating cloud models on real tasks",
            paragraphs: [
              "The user’s task determines how I evaluate a cloud model. I look for an accurate, concise answer that includes all the information needed to act.",
              "We supplemented public benchmarks with visual questions travelers might ask. For someone using a photo of a road sign to find their way, a useful answer gives a clear, concise direction. Comparing the answer with labels for text, objects and their positions helped distinguish errors in reading the image from omissions in the response.",
            ],
          },
        ],
      },
    },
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
      en: "When several people share a voice assistant, can it tell what to keep private without being asked? On the Chinese version of this task, fine-tuning raised Kimi-Audio’s accuracy from 51.6% to 82.9%.",
      zh: "多人共用语音助手时，即使用户没有明确要求保密，助手能否判断哪些信息不该告诉别人？在这项中文任务中，微调后 Kimi-Audio 的判断准确率从 51.6% 提升至 82.9%。",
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
    homeTitle: { zh: "VoxSafeBench · 语音模型安全评测" },
    title: {
      en: "VoxSafeBench: Not Just What Is Said, but Who, How, and Where",
      zh: "VoxSafeBench：不仅评估说了什么，也评估谁、如何以及在何处表达",
    },
    homeDescription: {
      en: "The benchmark tests safety, fairness and privacy across 22 bilingual tasks. Asked to distinguish child from adult voices, Qwen3-Omni was 90% accurate. When answering the same recorded questions, it cited the speaker’s age in a warning or refusal just 0.5% of the time.",
      zh: "22 项中英双语任务覆盖安全、公平和隐私。直接问 Qwen3-Omni 说话人是儿童还是成人，它的判断准确率为 90%。让它回答同一组录音里的问题时，只有 0.5% 的回答明确提到说话人是儿童，并给出安全提醒或拒绝作答。",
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
    homeTitle: { zh: "DialogGraph-LLM · 对话意图识别" },
    title: {
      en: "DialogGraph-LLM: Graph-Informed LLMs for End-to-End Audio Dialogue Intent Recognition",
      zh: "DialogGraph-LLM：面向端到端音频对话意图识别的图增强大语言模型",
    },
    homeDescription: {
      en: "I used a graph to capture who spoke when and how utterances related to one another, then applied semi-supervised learning to infer intent. Removing the graph module lowered accuracy on the MarketCalls purchase intent task by 8.93 percentage points.",
      zh: "我用图结构表示多轮对话中的发言顺序、说话人和语义联系，再用半监督学习识别意图。移除对话图模块后，模型在 MarketCalls 上识别购买意向的准确率下降了 8.93 个百分点。",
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
    homeTitle: { zh: "MSMT-FN · 从通话中识别购买意向" },
    title: {
      en: "Multi-segment Multitask Fusion Network for Marketing Audio Classification",
      zh: "MSMT-FN：面向营销音频分类的多片段多任务融合网络",
    },
    homeDescription: {
      en: "I split sales calls into segments and trained a multi-task model to infer purchase intent from the audio and transcripts. Removing pauses from the recordings lowered accuracy on all four MarketCalls classification tasks.",
      zh: "我把营销通话分成多个片段，训练多任务模型结合录音和转写文本判断客户的购买意向。去掉录音中的停顿后，模型在 MarketCalls 四项分类任务上的准确率都下降了。",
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

function internshipOverview(record: InternshipRecord, locale: Locale) {
  return {
    id: record.id,
    time: localized(record.period, locale),
    company: record.homeCompany?.[locale] ?? localized(record.company, locale),
    role: localized(record.role, locale),
    meta: localized(record.location, locale),
    description: localized(record.description, locale),
  };
}

export function getInternshipNotes(locale: Locale) {
  return internshipRecords.flatMap((record) => {
    if (!record.note) return [];
    return [{ ...internshipOverview(record, locale), slug: record.note.slug, ...record.note[locale] }];
  });
}

export function getHomeInternships(locale: Locale) {
  return internshipRecords.map((record) => ({
    ...internshipOverview(record, locale),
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
