export const valuation = {
  zh: {
    summary: "查看测算假设与过程",
    steps: [
      ["初始假设", "按 100 亿美元投后估值进入，持有 7 年，后续融资稀释 20%。"],
      ["退出估值", "100 亿 × 5 ÷（1 − 20%）＝ 625 亿美元"],
      ["年收入", "按退出时估值为年收入的 10 倍计算，625 亿 ÷ 10 ＝ 62.5 亿美元。"],
      ["年交易额", "若每笔交易均收取 2% 佣金，62.5 亿 ÷ 2% ＝ 3,125 亿美元。"],
    ],
    note: "这是我在 2026 年 11 月用公开资料做的情景测算。佣金率、稀释比例和退出倍数均为假设。如果只有一部分订单能收佣金，所需的交易额还会更高。",
  },
  en: {
    summary: "View assumptions and calculations",
    steps: [
      ["Entry", "A $10 billion post-money valuation, seven years of ownership and 20% dilution."],
      ["Exit value", "$10B × 5 ÷ (1 − 20%) = $62.5B"],
      ["Revenue", "At 10× annual revenue, $62.5B ÷ 10 = $6.25B."],
      ["Volume", "With a 2% commission on all transactions, $6.25B ÷ 2% = $312.5B."],
    ],
    note: "This November 2026 scenario uses public information. I assumed the commission, dilution and exit multiple. If only some orders earn commissions, the volume required is higher.",
  },
} as const;

export const featuredResearch = [
  {
    slug: "2026-12-14-legal-ai-value-mapping",
    zh: {
      tab: "行业研究",
      line1: "AI 让法律服务变便宜，",
      line2: "省下的钱归谁？",
      claim: "Harvey 所在的 Harness 层收入涨得最快，护城河却最弱。",
      explanation:
        "长期能留住价值的，是离结果最近、能把律师办案经验沉淀成机器可调用知识的环节。中国律所不能引进外部资本，我最看好持牌调解加科技的批量纠纷处置。",
      method: "价值链拆解",
      evidence: "我把中美 Legal AI 拆成五层，逐层看谁在收钱、能守住多少，并用知识捕获衡量每层的长期潜力。",
      cta: "阅读 Legal AI 研究",
    },
    en: {
      tab: "Industry",
      line1: "AI makes legal work cheaper.",
      line2: "Who keeps the savings?",
      claim: "The Harness layer, home to Harvey and Legora, is growing fastest but has the weakest moat.",
      explanation:
        "Lasting value goes to whoever sits closest to outcomes and turns lawyers’ case experience into knowledge machines can use. In China, where law firms can’t take outside capital, I’m most interested in licensed mediation plus technology for high-volume disputes.",
      method: "Value chain",
      evidence:
        "I split Legal AI in the U.S. and China into five layers, tracked who gets paid at each, and used knowledge capture to judge each layer’s long-term potential.",
      cta: "Read the Legal AI study",
    },
  },
  {
    slug: "2026-11-01-instinct-personal-agent-valuation",
    valuation,
    zh: {
      tab: "投资判断",
      line1: "用户愿意让 AI 订票，",
      line2: "Instinct 就值 100 亿美元吗？",
      claim: "我看好个人助手成为交易入口，但认为当时的估值过高。",
      explanation:
        "用户愿意让助手订票，商家未必愿意付佣金。即使能收佣金，每单收入能覆盖推理、支付和客服成本吗？",
      method: "估值反推",
      evidence: "按文中的假设，要实现 5 倍投资回报，退出时的年交易额需达到 3,125 亿美元。",
      cta: "阅读估值分析",
    },
    en: {
      tab: "Investing",
      line1: "Is Instinct worth $10 billion",
      line2: "if AI can book a ticket?",
      claim:
        "Personal assistants could become a new way to buy things, but I thought the valuation was too high.",
      explanation:
        "A traveler may let an assistant book a ticket. Will a merchant pay enough commission to cover inference, payment and support costs?",
      method: "Valuation",
      evidence:
        "Under my assumptions, a 5× return would require $312.5 billion in annual transaction volume at exit.",
      cta: "Read the valuation",
    },
  },
  {
    slug: "2026-09-19-ai-era-organizational-coordination",
    zh: {
      tab: "商业分析",
      line1: "每个人都用上了 AI，",
      line2: "团队为什么还在等？",
      claim: "企业协作的机会藏在两个人交接任务的那一刻。",
      explanation:
        "我在实习中看到，产品经理和研发各自用上了 AI，双方仍要反复转述需求、补全信息、确认交付标准。",
      method: "竞争格局",
      evidence: "模型公司擅长执行任务，协作平台掌握组织关系和权限。谁能让一项任务跨团队可靠交付？",
      cta: "阅读企业协作分析",
    },
    en: {
      tab: "Business",
      line1: "Everyone has AI tools.",
      line2: "Why is the team still waiting?",
      claim: "I see an opportunity in the handoff between two people.",
      explanation:
        "During my internship, product managers and engineers used AI but still had to restate requirements, fill gaps and agree on what to deliver.",
      method: "Competition",
      evidence:
        "Model providers can execute tasks. Collaboration platforms know who has access and how teams work. Who can get a task across the finish line?",
      cta: "Read the analysis",
    },
  },
  {
    slug: "2026-09-16-speech-llm-speech-grounding-gap",
    zh: {
      tab: "技术研究",
      line1: "语音助手认出了说话人，",
      line2: "就能守住秘密吗？",
      claim: "模型听得出换了人，仍可能透露上一位用户的秘密。",
      explanation: "我参与的两项合作研究让我更关注一个问题，模型听出声音里的线索后，能否据此调整回答？",
      method: "产品评测",
      evidence: "我会把“能否区分说话人”和“是否遵守信息披露边界”分开测试。",
      cta: "阅读语音安全研究",
    },
    en: {
      tab: "Technology",
      line1: "A voice assistant knows who’s speaking.",
      line2: "Can it keep a secret?",
      claim: "A model may detect a change of speaker and still disclose the previous user’s secrets.",
      explanation:
        "Two studies I worked on raised a question for me. When models hear a cue, do they change their response accordingly?",
      method: "Evaluation",
      evidence:
        "I would test speaker recognition separately from whether a model respects limits on what it can disclose.",
      cta: "Read the research",
    },
  },
  {
    slug: "2026-09-05-ai-chip-infrastructure-token-economics",
    zh: {
      tab: "产业链",
      line1: "AI 推理需求增长，",
      line2: "利润会留在哪一环？",
      claim: "更多调用能带来算力需求，扩产方却未必都能获利。",
      explanation: "如果新建的数据中心迟迟无法充分利用，设备和融资成本就会侵蚀新增收入。",
      method: "分析方法",
      evidence:
        "我沿着模型、芯片、数据中心和电力逐层拆解成本，看谁能降低每项任务的交付成本，谁能保住定价权。",
      cta: "阅读推理算力研究",
    },
    en: {
      tab: "Supply chain",
      line1: "AI inference is growing.",
      line2: "Who keeps the profits?",
      claim: "Rising compute demand doesn’t guarantee a return on new capacity.",
      explanation: "If new data centers sit underused, equipment and financing costs will eat into revenue.",
      method: "Approach",
      evidence:
        "I track costs across models, chips, data centers and power to see who can cut costs per task while retaining pricing power.",
      cta: "Read the study",
    },
  },
] as const;
