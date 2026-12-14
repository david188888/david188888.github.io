import Link from "next/link";
import "@/components/home/editorial.css";
import { EditorialMasthead } from "@/components/home/EditorialMasthead";
import { editorialThemeScript } from "@/components/home/editorialTheme";
import { tradingAgentsProject } from "@/config/projects";
import { localizedHref } from "@/i18n/links";
import { defaultLocale, type Locale } from "@/i18n/locales";

interface TradingAgentsPageViewProps {
  locale?: Locale;
}

const copy = {
  zh: {
    kicker: "开源项目 / A 股研究",
    subtitle: "一份能逐条查证的公司研报",
    repository: "我的项目仓库 ↗",
    upstream: "上游项目 ↗",
    demoLabel: "25 秒项目演示",
    caption: "沃尔核材（002130.SZ） · 2026 年 12 月 13 日实际运行录屏，中文界面，英文旁白与字幕。",
    exampleTitle: "新产品开始试产，离盈利还有多远？",
    exampleIntro: "沃尔核材的高速通信线业务在增长。要判断新产品能贡献多少利润，得先弄清楚增长来自哪一代产品。",
    findings: [
      { title: "已经量产的是哪一代？", body: "研报引用的资料显示，当时稳定量产的是现有一代高速线。" },
      { title: "为什么还不能判断利润会增长？", body: "新一代高速线还在试产，客户会下多少订单尚不清楚。同期存货增长快于收入，回款情况也值得关注。" },
      { title: "哪些证据有助于判断盈利前景？", body: "客户确认和批量订单有助于验证需求，库存周转和回款情况则反映销售转化为现金的进度。" },
    ],
    extensionTitle: "A 股投研与证据核查",
    extensionIntro: "基于 TauricResearch/TradingAgents 的多智能体框架，扩展 A 股公司研究流程，引入独立的投资假设核查机制，并将研报中的关键判断与原始资料关联。",
    steps: [
      { title: "分别分析", body: "三个智能体分别分析公司经营、重要公告和市场表现，在互不查看初稿的情况下独立形成判断。" },
      { title: "寻找反例", body: "由独立的智能体查找反证，提出其他可能的解释。原有判断经复核后可保留、修订或撤回。" },
      { title: "回查原文", body: "展开「查看保存依据」可以读到保存的资料片段和来源。报告也会列出研究限制和后续核查事项。证据不足时，系统可以暂不评级。" },
    ],
    architectureSource: "查看研究流程和代码说明 ↗",
    attributionPrefix: "部分 A 股数据接口参考 ",
    attributionSuffix: "。",
    note: "项目仅用于研究，不构成投资建议。",
    backToProjects: "← 返回项目与开源",
    footerNote: "行业分析和洞察与个人网站 · © 2026",
  },
  en: {
    kicker: "Open source / Chinese A-shares",
    subtitle: "An equity report you can check, claim by claim",
    repository: "My repository ↗",
    upstream: "Original project ↗",
    demoLabel: "25-second demo",
    caption: "Woer Heat-Shrinkable Material (002130.SZ) · Recorded on 13 December 2026 with a Chinese interface and English narration and captions.",
    exampleTitle: "How far is a new cable from turning a profit?",
    exampleIntro: "The report on Woer distinguishes between two generations of high-speed cables.",
    findings: [
      { title: "Which cables were already in production?", body: "The company was producing the existing generation at scale, and its high-speed communications cable business was growing." },
      { title: "Why was the profit outlook still unclear?", body: "The next generation was still in pilot testing, with future order volumes unclear. Inventory was also growing faster than revenue." },
      { title: "What evidence would clarify the outlook?", body: "Look for customer confirmations and volume orders, then check whether the company sells its inventory and collects payment." },
    ],
    extensionTitle: "A-share research and evidence verification",
    extensionIntro: "I extended the TauricResearch/TradingAgents framework for Chinese A-shares, adding an independent review of investment assumptions and linking key findings to their sources.",
    steps: [
      { title: "Independent analysis", body: "Three AI analysts review business performance, company announcements and market activity separately. Each writes a first assessment without seeing the other drafts." },
      { title: "A second opinion", body: "For claims that need review, another AI looks for counterevidence and alternative explanations. The original analyst can respond, revise or withdraw the claim." },
      { title: "Source checks", body: "Expand the evidence under a finding to see saved excerpts and sources. The report lists limitations and follow-up questions. It can withhold a rating when evidence is thin." },
    ],
    architectureSource: "Explore the research workflow and code ↗",
    attributionPrefix: "Some A-share data adapters draw on ",
    attributionSuffix: ".",
    note: "For research only. The report is not investment advice.",
    backToProjects: "← Back to projects",
    footerNote: "Industry analysis, insights and personal website · © 2026",
  },
};

export function TradingAgentsPageView({ locale = defaultLocale }: TradingAgentsPageViewProps) {
  const text = copy[locale];

  return (
    <div className="ed-root">
      <script dangerouslySetInnerHTML={{ __html: editorialThemeScript }} />
      <div className="ed-site">
        <EditorialMasthead locale={locale} variant="project" />
        <main>
          <div className="ta-intro">
            <header className="detail-hero">
              <p className="project-kicker">{text.kicker}</p>
              <h1>{tradingAgentsProject.name}</h1>
              <h2>{text.subtitle}</h2>
              <p className="detail-intro">{tradingAgentsProject.description[locale]}</p>
              <div className="project-actions">
                <a href={tradingAgentsProject.repositoryUrl} target="_blank" rel="noopener noreferrer">
                  {text.repository}
                </a>
                <a href={tradingAgentsProject.upstreamUrl} target="_blank" rel="noopener noreferrer">
                  {text.upstream}
                </a>
              </div>
            </header>
            <figure className="project-image detail-image project-demo">
              <p className="project-kicker">{text.demoLabel}</p>
              <video
                controls
                playsInline
                preload="metadata"
                poster={tradingAgentsProject.screenshot}
                aria-label={text.caption}
                aria-describedby="tradingagents-demo-caption"
              >
                <source src={tradingAgentsProject.demoVideo} type="video/mp4" />
                {text.caption}
              </video>
              <figcaption id="tradingagents-demo-caption">
                {text.caption} {locale === "zh" ? "音乐：" : "Music: "}
                <a href="https://ende.app/" target="_blank" rel="noopener noreferrer">Sascha Ende / Ende.app</a>
                {" · Happy Beats Business Moves Vol. 11."}
              </figcaption>
            </figure>
          </div>
          <div className="detail-content ta-detail">
            <section className="detail-section">
              <h2>{text.exampleTitle}</h2>
              <p>{text.exampleIntro}</p>
              <dl className="ta-example-list">
                {text.findings.map((finding) => (
                  <div key={finding.title}>
                    <dt>{finding.title}</dt>
                    <dd>{finding.body}</dd>
                  </div>
                ))}
              </dl>
            </section>
            <section className="detail-section">
              <h2>{text.extensionTitle}</h2>
              <p>{text.extensionIntro}</p>
              <ol className="ta-steps">
                {text.steps.map((step) => (
                  <li key={step.title}>
                    <h3>{step.title}</h3>
                    <p>{step.body}</p>
                  </li>
                ))}
              </ol>
              <p className="ta-source-link">
                <a href={tradingAgentsProject.repositoryUrl + "/blob/main/ARCHITECTURE.md"} target="_blank" rel="noopener noreferrer">
                  {text.architectureSource}
                </a>
              </p>
            </section>
            <div className="detail-note ta-attribution">
              <p>
                {text.attributionPrefix}
                <a href="https://github.com/simonlin1212/a-stock-data" target="_blank" rel="noopener noreferrer">Simon Lin / a-stock-data</a>
                {text.attributionSuffix}
              </p>
              <p>{text.note}</p>
            </div>
          </div>
        </main>
        <footer className="foot">
          <div>
            <Link href={localizedHref("/#projects", locale)}>{text.backToProjects}</Link>
          </div>
          <p className="foot-note">{text.footerNote}</p>
        </footer>
      </div>
    </div>
  );
}
