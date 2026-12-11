import Link from "next/link";
import "@/components/home/editorial.css";
import { EditorialMasthead } from "@/components/home/EditorialMasthead";
import { EditorialPaletteNote } from "@/components/home/EditorialPaletteNote";
import { LatestInsightCarousel } from "@/components/home/LatestInsightCarousel";
import { editorialThemeScript } from "@/components/home/editorialTheme";
import { authorConfig } from "@/config/author";
import { getInsightContent } from "@/config/insights";
import {
  getCompetitionRecords,
  getOpenSourceProjects,
  tradingAgentsProject,
} from "@/config/projects";
import {
  getHomeEducation,
  getHomeInternships,
  getHomePublications,
} from "@/config/profile";
import { localizedHref } from "@/i18n/links";
import { defaultLocale, type Locale } from "@/i18n/locales";
import { getOpeningParagraphHtml, getPublishedPosts } from "@/lib/content/posts";

interface HomePageViewProps {
  locale?: Locale;
}

interface HomeLinkCopy {
  contact: string;
  cv: string;
  github: string;
  googleScholar: string;
  email: string;
}

interface SignalRowCopy {
  label: string;
  primary: string;
  secondary?: string;
}

interface LensStepCopy {
  no: string;
  name: string;
  desc: string;
}

interface HomeCopy {
  profileSummary: string;
  signals: readonly SignalRowCopy[];
  links: HomeLinkCopy;
  availabilityLabel: string;
  availabilityAriaLabel: string;
  availabilityBody: string;
  featureLabel: string;
  fallbackCta: string;
  lensKicker: string;
  lensSub: string;
  lensSteps: readonly LensStepCopy[];
  experienceTitle: string;
  experienceDescription: string;
  currentBadge: string;
  researchTitle: string;
  researchDescription: string;
  paperLabel: string;
  educationTitle: string;
  educationDescription: string;
  coursesLabel: string;
  projectsTitle: string;
  projectsDescription: string;
  projectKicker: string;
  projectCaption: string;
  projectDetail: string;
  upstreamLabel: string;
  openSourceKicker: string;
  competitionsKicker: string;
  competitionsTitle: string;
  repositoryLabel: string;
  reportLabel: string;
  closingInvite: string;
  footerNote: string;
}

const homeCopy: Record<Locale, HomeCopy> = {
  en: {
    profileSummary:
      "I work between AI research and early-stage investing, focusing on how AI blends into everyday life and edge devices to create lasting real-world value.",
    signals: [
      {
        label: "Currently",
        primary: "IOSF Ventures",
        secondary: "AI Investment & Industry Research",
      },
      {
        label: "Research",
        primary: "Speech LLM safety & dialogue intent",
        secondary: "ICLR / TASLP",
      },
      {
        label: "AI & Agents",
        primary: "Multi-agent research system (TradingAgents)",
      },
    ],
    links: {
      contact: "Get in touch",
      cv: "View CV",
      github: "GitHub",
      googleScholar: "Google Scholar",
      email: "Contact me",
    },
    availabilityLabel: "Open to opportunities",
    availabilityAriaLabel: "Open to opportunities",
    availabilityBody:
      "VC / CVC investment research, AI product & strategy roles, and conversations with builders.",
    featureLabel: "Industry Memos · Latest memo",
    fallbackCta: "Browse all Industry Memos",
    lensKicker: "INVESTMENT LENS",
    lensSub: "Three questions I stress-test across every technology and company.",
    lensSteps: [
      {
        no: "01",
        name: "Technology Shift",
        desc: "What capability, cost structure, or interaction model has changed structurally?",
      },
      {
        no: "02",
        name: "Product & Commercialization",
        desc: "How does it enter real workflows with unit economics that actually clear?",
      },
      {
        no: "03",
        name: "Value Redistribution",
        desc: "Where do bargaining power, distribution, and profit pools move along the chain?",
      },
    ],
    experienceTitle: "Experience",
    experienceDescription: "From production speech engineering to frontier AI venture investing.",
    currentBadge: "Present",
    researchTitle: "Selected Research",
    researchDescription: "Speech-language-model safety, interactional privacy, and spoken dialogue intelligence.",
    paperLabel: "Read the paper ↗",
    educationTitle: "Education",
    educationDescription: "Academic training in data science and software engineering.",
    coursesLabel: "Coursework",
    projectsTitle: "Projects and Open Source",
    projectsDescription: "Turning research methods into tools, upstream Agent PRs, and quantitative modeling.",
    projectKicker: "Featured build · AI equity research workbench",
    projectCaption:
      "Actual workspace screenshot · valuation basis and supporting evidence. Click to open the project overview.",
    projectDetail: "Project details →",
    upstreamLabel: "Upstream project ↗",
    openSourceKicker: "Open-source contribution",
    competitionsKicker: "Competitions & Modeling",
    competitionsTitle: "Mathematical modeling",
    repositoryLabel: "View repository ↗",
    reportLabel: "Read report (PDF) ↗",
    closingInvite:
      "Currently open to AI VC/CVC investing, AI product/strategy, or research internships and roles—and always happy to trade notes with founders and builders.",
    footerNote: "Industry analysis, insights and personal website · © 2026",
  },
  zh: {
    profileSummary:
      "我在 AI 研究与早期投资之间工作，关注 AI 如何融入日常生活与端侧设备，寻找技术走进真实生活后的长期机会。",
    signals: [
      {
        label: "当前经历",
        primary: "IOSF Ventures",
        secondary: "AI 投资与行业研究",
      },
      {
        label: "科研经历",
        primary: "语音大模型安全基准、意图识别",
        secondary: "ICLR / TASLP",
      },
      {
        label: "AI & Agent",
        primary: "多 Agent 投研系统（TradingAgents）",
      },
    ],
    links: {
      contact: "联系交流",
      cv: "查看简历",
      github: "GitHub",
      googleScholar: "Google Scholar",
      email: "联系我",
    },
    availabilityLabel: "当前开放机会",
    availabilityAriaLabel: "当前开放机会",
    availabilityBody:
      "VC / CVC 投资研究、AI 产品与战略实习/全职，以及一线技术与创业交流。",
    featureLabel: "行业思考 · 最新备忘录",
    fallbackCta: "查看全部行业思考",
    lensKicker: "投资与研究视角",
    lensSub: "我看所有技术与公司时反复验证的三层问题。",
    lensSteps: [
      { no: "01", name: "技术变化", desc: "什么能力、成本或交互方式出现结构性跃迁，而不只是参数微调。" },
      { no: "02", name: "产品与商业化", desc: "它如何进入真实工作流，单位经济能否跑通，而不是停留在 Demo。" },
      { no: "03", name: "价值重新分配", desc: "产业链的议价权、分发位置与利润池，因此会流向哪一层玩家。" },
    ],
    experienceTitle: "实习经历",
    experienceDescription: "从语音算法研发到 AI 前沿投资研究，在技术与资本交汇的一线做判断。",
    currentBadge: "现任",
    researchTitle: "论文研究",
    researchDescription: "围绕语音语言模型安全、交互隐私与端到端语音对话智能的学术研究。",
    paperLabel: "阅读论文 ↗",
    educationTitle: "教育背景",
    educationDescription: "数据科学与软件工程的系统训练，支撑对技术细节与定量分析的判断。",
    coursesLabel: "核心课程",
    projectsTitle: "项目与开源",
    projectsDescription: "把投资研究方法工程化：自己搭研究工具、给一线 Agent 项目提 PR，并用建模打比赛。",
    projectKicker: "代表工程 · 基于开源框架扩展的 AI 投研工作台",
    projectCaption: "实际工作台截图 · 估值依据与事实证据。点击查看项目介绍。",
    projectDetail: "项目详情 →",
    upstreamLabel: "上游项目 ↗",
    openSourceKicker: "开源贡献",
    competitionsKicker: "竞赛与建模",
    competitionsTitle: "数学建模实践",
    repositoryLabel: "查看参赛仓库 ↗",
    reportLabel: "阅读报告（PDF）↗",
    closingInvite:
      "目前正在寻找 AI 投资（VC / CVC）、AI 产品与战略或算法研究相关实习与工作机会；如果你在做 AI 基础设施、Agent 应用，或对同一条产业链有不同看法，也非常欢迎发邮件认识一下。",
    footerNote: "行业分析和洞察与个人网站 · © 2026",
  },
};

const sharedCopy = {
  en: {
    projects: {
      summary:
        "A local A-share research workbench built on TauricResearch/TradingAgents. Operating, event and market specialists develop hypotheses for independent challenge and synthesis. Saved evidence keeps conclusions and uncertainties traceable; the project is for research only.",
    },
  },
  zh: {
    projects: {
      summary:
        "基于 TauricResearch/TradingAgents 的本地 A 股研究工作台。经营、事件、市场专项形成假设，由独立挑战与综合角色审查；保存的证据让结论与不确定性可以追溯，项目仅用于研究。",
    },
  },
} as const;

export function HomePageView({ locale = defaultLocale }: HomePageViewProps) {
  const copy = homeCopy[locale];
  const resumePdfHref = locale === "zh" ? "/files/Resume_zh.pdf" : "/files/Resume_en.pdf";
  const summary = sharedCopy[locale].projects.summary;
  const links = copy.links;
  const education = getHomeEducation(locale);
  const internships = getHomeInternships(locale);
  const papers = getHomePublications(locale);
  const openSource = getOpenSourceProjects(locale);
  const competitions = getCompetitionRecords(locale);
  const { featuredInsight } = getInsightContent(locale);
  const latestPosts = getPublishedPosts(locale).slice(0, 5);
  const latestCards = latestPosts.map((post) => ({
    slug: post.slug,
    title: post.title,
    openingParagraphHtml: getOpeningParagraphHtml(post.body),
    date: post.date,
    tags: post.tags,
    href: localizedHref(`/insights/${post.slug}/`, locale),
  }));
  const insightsHref = localizedHref("/insights/", locale);

  return (
    <div className="ed-root">
      <script dangerouslySetInnerHTML={{ __html: editorialThemeScript }} />
      <div className="ed-site">
        <EditorialMasthead locale={locale} />
        <main>
          <div className="home-hero">
            <section
              className="home-hero-frame"
              aria-label={locale === "zh" ? "个人简介与最新文章" : "Profile and latest writing"}
            >
              <aside className="profile" aria-labelledby="profile-name">
                <div className="profile-name-window">
                  <h1 className="profile-greeting" id="profile-name">
                    <span className="profile-name">{authorConfig.nameLocalized[locale]}</span>
                  </h1>
                </div>
                <p className="profile-copy">{copy.profileSummary}</p>
                <ul className="profile-signals">
                  {copy.signals.map((signal) => (
                    <li key={signal.label}>
                      <span className="signal-label">{signal.label}</span>
                      <span className="signal-value">
                        {signal.primary}
                        {signal.secondary ? (
                          <>
                            {" "}
                            <em>· {signal.secondary}</em>
                          </>
                        ) : null}
                      </span>
                    </li>
                  ))}
                </ul>
                <div className="profile-footer">
                  <nav className="contact" aria-label={locale === "zh" ? "个人链接" : "Profile links"}>
                    <a className="contact-primary" href="#contact">
                      {links.contact} <span aria-hidden="true">↓</span>
                    </a>
                    <a href={resumePdfHref} target="_blank" rel="noopener">
                      {links.cv} <span aria-hidden="true">↗</span>
                    </a>
                    <a href={`https://github.com/${authorConfig.github}`} target="_blank" rel="noopener">
                      {links.github} <span aria-hidden="true">↗</span>
                    </a>
                    {authorConfig.googlescholar && (
                      <a href={authorConfig.googlescholar} target="_blank" rel="noopener">
                        {links.googleScholar} <span aria-hidden="true">↗</span>
                      </a>
                    )}
                  </nav>
                  <div className="profile-availability" role="note" aria-label={copy.availabilityAriaLabel}>
                    <div className="availability-head">
                      <span className="availability-beacon" aria-hidden="true" />
                      <span>{copy.availabilityLabel}</span>
                    </div>
                    <p className="availability-body">{copy.availabilityBody}</p>
                  </div>
                </div>
              </aside>

              <div className="insight-wrap" id="insights">
                {latestCards.length > 0 ? (
                  <LatestInsightCarousel
                    locale={locale}
                    cards={latestCards}
                    featureLabel={copy.featureLabel}
                    insightsHref={insightsHref}
                  />
                ) : (
                  <article className="feature" aria-labelledby="feature-title">
                    <div className="feature-meta">
                      <strong>{copy.featureLabel}</strong>
                    </div>
                    <h2 id="feature-title">
                      <span>{featuredInsight.title}</span>
                    </h2>
                    <p className="excerpt">{featuredInsight.description}</p>
                    <Link className="read" href={insightsHref}>
                      <span>{copy.fallbackCta}</span>
                      <span aria-hidden="true">→</span>
                    </Link>
                  </article>
                )}
              </div>
            </section>

            <section className="lens-bridge" aria-label={locale === "zh" ? "投资视角" : "Investment lens"}>
              <div className="lens-heading">
                <p className="lens-kicker">{copy.lensKicker}</p>
                <p className="lens-sub">{copy.lensSub}</p>
              </div>
              <ol className="lens-flow">
                {copy.lensSteps.map((step) => (
                  <li className="lens-step" key={step.no}>
                    <p className="lens-no" aria-hidden="true">
                      {step.no}
                    </p>
                    <p className="lens-name">{step.name}</p>
                    <p className="lens-desc">{step.desc}</p>
                  </li>
                ))}
              </ol>
            </section>
          </div>

          <section id="experience" className="chapter" aria-labelledby="experience-title">
            <header className="chapter-head">
              <span className="chapter-label">EXPERIENCE</span>
              <h2 id="experience-title">{copy.experienceTitle}</h2>
              <p>{copy.experienceDescription}</p>
            </header>
            <div className="record-list">
              {internships.map((item) => {
                const [company, ...roleParts] = item.title.split(" · ");
                const role = roleParts.join(" · ") || item.title;
                const isCurrent = item.time.includes("至今") || item.time.includes("Present");
                return (
                  <article className="experience-row" key={item.id}>
                    <div>
                      <div className="record-org-wrap">
                        <h3 className="record-org">{company}</h3>
                        {isCurrent ? <span className="badge-current">{copy.currentBadge}</span> : null}
                      </div>
                      <p className="record-period">{item.time}</p>
                    </div>
                    <div>
                      <p className="record-role">{role}</p>
                      <p className="record-description">{item.description}</p>
                      {item.works.length > 0 ? (
                        <ul className="record-works">
                          {item.works.map((work) => (
                            <li className="record-work" key={work.id}>
                              {work.reads ? (
                                <p className="record-work-stat">
                                  <strong>{work.reads.value}</strong>
                                  <span>{work.reads.unit}</span>
                                </p>
                              ) : null}
                              <div>
                                <p className="record-work-meta">
                                  <span className="record-work-byline">{work.byline}</span>
                                  <span>{work.meta}</span>
                                </p>
                                <a className="record-work-title" href={work.url} target="_blank" rel="noopener noreferrer" lang="zh-CN">
                                  {work.title}
                                </a>
                                {work.summary ? <p className="record-work-summary">{work.summary}</p> : null}
                                {work.reads ? <p className="record-work-asof">{work.reads.asOf}</p> : null}
                              </div>
                            </li>
                          ))}
                        </ul>
                      ) : null}
                      <p className="record-location">{item.meta}</p>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>

          <section id="research" className="chapter" aria-labelledby="research-title">
            <header className="chapter-head">
              <span className="chapter-label">SELECTED RESEARCH</span>
              <h2 id="research-title">{copy.researchTitle}</h2>
              <p>{copy.researchDescription}</p>
            </header>
            <div className="record-list">
              {papers.map((paper) => {
                const isHighlight =
                  paper.venue.includes("ICLR") ||
                  paper.venue.includes("Oral") ||
                  paper.venue.includes("TASLP");
                return (
                  <article className="research-row" key={paper.id}>
                    <div className="paper-meta">
                      <span className={`paper-venue${isHighlight ? " is-highlight" : ""}`}>{paper.venue}</span>
                      <span className="authorship">{paper.authorship}</span>
                    </div>
                    <h3 className="paper-title">
                      <a href={paper.paperUrl} target="_blank" rel="noopener noreferrer">
                        {paper.title}
                      </a>
                    </h3>
                    <p className="record-description">{paper.description}</p>
                    <div className="paper-actions">
                      <a
                        className="paper-link"
                        href={paper.paperUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {copy.paperLabel}
                      </a>
                      {paper.demo ? (
                        <a className="paper-link" href={paper.demo.url} target="_blank" rel="noopener noreferrer">
                          {paper.demo.label} ↗
                        </a>
                      ) : null}
                    </div>
                  </article>
                );
              })}
            </div>
          </section>

          <section id="education" className="chapter" aria-labelledby="education-title">
            <header className="chapter-head">
              <span className="chapter-label">EDUCATION</span>
              <h2 id="education-title">{copy.educationTitle}</h2>
              <p>{copy.educationDescription}</p>
            </header>
            <div className="education-grid">
              {education.map((item) => (
                <article className="education-entry" key={item.id}>
                  <span className="degree-label">{item.time}</span>
                  <h3 className="school">{item.title}</h3>
                  <p className="degree">{item.meta}</p>
                  {item.description ? <p className="education-detail">{item.description}</p> : null}
                  <p className="courses-label">{copy.coursesLabel}</p>
                  <ul className="education-courses">
                    {item.courses.map((course) => (
                      <li key={course.name}>
                        <span>{course.name}</span>
                        {course.score !== undefined ? (
                          <span className="course-score" aria-label={`${course.score} points`}>
                            {course.score}
                          </span>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </section>

          <section id="projects" className="chapter" aria-labelledby="projects-title">
            <header className="chapter-head">
              <span className="chapter-label">PROJECTS &amp; OPEN SOURCE</span>
              <h2 id="projects-title">{copy.projectsTitle}</h2>
              <p>{copy.projectsDescription}</p>
            </header>
            <div>
              <article className="project-feature">
                <p className="project-kicker">{copy.projectKicker}</p>
                <h3 className="project-name">{tradingAgentsProject.name}</h3>
                <p className="project-summary">{summary}</p>
                <figure className="project-image">
                  <Link
                    href={localizedHref(tradingAgentsProject.detailHref, locale)}
                    aria-label={`${tradingAgentsProject.name} ${copy.projectDetail}`}
                  >
                    <img
                      src={tradingAgentsProject.screenshot}
                      width={tradingAgentsProject.screenshotWidth}
                      height={tradingAgentsProject.screenshotHeight}
                      loading="lazy"
                      alt={
                        locale === "zh"
                          ? "TradingAgents 项目演示封面：当前 Reader 展示保存的历史研究记录"
                          : "TradingAgents demo poster: the current Reader displays a saved historical research record"
                      }
                    />
                  </Link>
                  <figcaption>{copy.projectCaption}</figcaption>
                </figure>
                <div className="project-actions">
                  <Link href={localizedHref(tradingAgentsProject.detailHref, locale)}>
                    {copy.projectDetail}
                  </Link>
                  <a href={tradingAgentsProject.repositoryUrl} target="_blank" rel="noopener noreferrer">
                    GitHub ↗
                  </a>
                  <a href={tradingAgentsProject.upstreamUrl} target="_blank" rel="noopener noreferrer">
                    {copy.upstreamLabel}
                  </a>
                </div>
              </article>

              {openSource.map((project) => (
                <article className="project-group" key={project.id}>
                  <p className="project-kicker">{copy.openSourceKicker}</p>
                  <div className="project-group-heading">
                    <h3><a href={project.projectUrl} target="_blank" rel="noopener noreferrer">{project.name} ↗</a></h3>
                    {project.stars ? (
                      <a className="project-stars" href={`${project.projectUrl}/stargazers`} target="_blank" rel="noopener noreferrer">
                        <span>★ {project.stars.count.toLocaleString("en-US")} stars</span>
                        <span className="stars-date">{locale === "zh" ? "截至" : "as of"} {project.stars.asOf}</span>
                      </a>
                    ) : null}
                  </div>
                  <p className="project-group-lead">{project.lead}</p>
                  <ul className="contribution-list">
                    {project.contributions.map((contribution) => (
                      <li key={contribution.id}>
                        <a href={contribution.pullRequestUrl} target="_blank" rel="noopener noreferrer">
                          #{contribution.id.split("-").at(-1)} ↗
                        </a>
                        <span>{contribution.summary}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              ))}

              <div className="project-group">
                <p className="project-kicker">{copy.competitionsKicker}</p>
                <h3>{copy.competitionsTitle}</h3>
                {competitions.map((competition) => (
                  <article className="contest" key={competition.id}>
                    <div className="contest-head">
                      <h4>{competition.name}</h4>
                      <p className="contest-award">
                        {competition.award} · {competition.awardTopPercent}
                      </p>
                    </div>
                    {competition.topic ? (
                      <p className="contest-description">{competition.topic}</p>
                    ) : null}
                    <div className="contest-actions">
                      <a href={competition.reportUrl} target="_blank" rel="noopener noreferrer">
                        {copy.reportLabel}
                      </a>
                      {competition.repositoryUrl ? (
                        <a href={competition.repositoryUrl} target="_blank" rel="noopener noreferrer">
                          {copy.repositoryLabel}
                        </a>
                      ) : null}
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>

          <section id="contact" className="closing" aria-labelledby="contact-title">
            <div>
              <h2 id="contact-title" className="slogan">
                <span>Be hungry,</span>
                <span className="slogan-em">bet on yourself</span>
              </h2>
            </div>
            <p className="closing-invite">{copy.closingInvite}</p>
            <div className="closing-links">
              <span className="closing-label">{links.email}</span>
              <a href={`mailto:${authorConfig.email}`}>
                {authorConfig.email} <span aria-hidden="true">↗</span>
              </a>
            </div>
          </section>
        </main>
        <footer className="foot">
          <EditorialPaletteNote locale={locale} />
          <p className="foot-note">{copy.footerNote}</p>
        </footer>
      </div>
    </div>
  );
}
