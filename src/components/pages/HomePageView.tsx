import Link from "next/link";
import "@/components/home/editorial.css";
import { EditorialMasthead } from "@/components/home/EditorialMasthead";
import { EditorialPaletteNote } from "@/components/home/EditorialPaletteNote";
import { LatestInsightCarousel } from "@/components/home/LatestInsightCarousel";
import { editorialThemeScript } from "@/components/home/editorialTheme";
import { authorConfig } from "@/config/author";
import { ProfilePortrait } from "@/components/home/ProfilePortrait";
import { getOpenSourceProjects, tradingAgentsProject } from "@/config/projects";
import { getHomeEducation, getHomeInternships, getHomePublications } from "@/config/profile";
import { localizedHref } from "@/i18n/links";
import { defaultLocale, type Locale } from "@/i18n/locales";
import { getPublishedPosts } from "@/lib/content/posts";

interface HomePageViewProps {
  locale?: Locale;
}

const homeCopy = {
  zh: {
    investment: "投资研究",
    investing: "研究 AI垂直应用与Agent Infra方向，参与公司尽调",
    engineering: "模型研发",
    speech: "研发语音意图识别模型与语音大模型评测",
    focus: "当前关注",
    interests: "企业战略、战略投资与 AI 商业化",
    study: "数据科学硕士在读 · 2028 届",
    papers: "论文研究",
    project: "开源项目",
    reports: "多智能体研报生成",
    cv: "查看简历",
    email: "联系我",
    experienceTitle: "实习经历",
    currentBadge: "现任",
    researchTitle: "论文研究",
    researchDescription:
      "我与港中深语音团队合作，研究多人对话中的隐私保护，以及语音大模型在不同场景下的安全、公平与隐私表现。",
    paperLabel: "阅读论文 ↗",
    educationTitle: "教育背景",
    projectsTitle: "项目与开源",
    projectsDescription: "什么证据会让我改变判断？我把查找反例这一步做进了研究工具。",
    projectKicker: "多智能体研报生成 · 开源扩展",
    summary:
      "我基于 TauricResearch/TradingAgents 扩展了研报生成流程。多个智能体分别分析公司经营、重大事件和市场表现，另一个智能体专门寻找反例。读者可以从研报中的结论回查证据，也能看到哪些分歧尚未解决。",
    projectCaption: "研报示例 · 查看估值依据与事实来源",
    projectDetail: "项目详情 →",
    upstreamLabel: "上游项目 ↗",
    openSourceKicker: "开源贡献",
  },
  en: {
    investment: "Investing",
    investing: "I research AI compute and agents and support due diligence.",
    engineering: "Speech AI",
    speech: "I built a model that can infer intent from speech on a device.",
    focus: "Focus",
    interests: "Corporate strategy, investing and AI commercialization",
    study: "MSc Data Science, 2028",
    papers: "Papers",
    project: "Project",
    reports: "Equity reports",
    cv: "View CV",
    email: "Contact me",
    experienceTitle: "Experience",
    currentBadge: "Present",
    researchTitle: "Selected papers",
    researchDescription:
      "With the speech team at CUHK-Shenzhen, I studied privacy in multi-user conversations and tested how speech models handle safety, fairness and privacy across different settings.",
    paperLabel: "Read paper ↗",
    educationTitle: "Education",
    projectsTitle: "Projects and open source",
    projectsDescription:
      "What evidence would change my mind? I built a step into my research process to look for counterexamples.",
    projectKicker: "Multi-agent research reports · Open-source extension",
    summary:
      "I extended TauricResearch/TradingAgents to generate equity research reports. Separate agents analyze the business, major events and market data. Another looks for counterexamples. Readers can trace conclusions to their sources and see where the agents still disagree.",
    projectCaption: "Sample report · Valuation assumptions and sources",
    projectDetail: "Project details →",
    upstreamLabel: "Upstream project ↗",
    openSourceKicker: "Open-source contribution",
  },
};

export function HomePageView({ locale = defaultLocale }: HomePageViewProps) {
  const copy = homeCopy[locale];
  const zh = locale === "zh";
  const education = getHomeEducation(locale);
  const internships = getHomeInternships(locale);
  const papers = getHomePublications(locale);
  const openSource = getOpenSourceProjects(locale);
  const posts = getPublishedPosts(locale).map(({ slug, date }) => ({ slug, date }));
  const highlights = [
    {
      id: "iosf-ventures-ai-investment",
      label: copy.investment,
      detail: copy.investing,
      icon: (
        <svg aria-hidden="true" viewBox="0 0 32 22">
          <path d="M2 19h28M4 14l8-7 6 4 10-9m-6 0h6v6" />
          <path opacity=".55" d="M6 17v-1m6 1v-6m6 6v-2m6 2V10" />
        </svg>
      ),
    },
    {
      id: "insta360-speech-algorithm",
      label: copy.engineering,
      detail: copy.speech,
      icon: (
        <svg aria-hidden="true" viewBox="0 0 32 22">
          <path d="M1 10v2m3-5v8m3-11v14m3-16v18m3-13v8m3-6v4m3-8v12m3-14v16m3-13v10m3-8v6m3-4v2" />
        </svg>
      ),
    },
  ];
  return (
    <div className="ed-root ed-home" lang={zh ? "zh-CN" : "en"}>
      <script dangerouslySetInnerHTML={{ __html: editorialThemeScript }} />
      <div className="ed-site">
        <EditorialMasthead locale={locale} />
        <main>
          <div className="home-hero">
            <section
              className="home-hero-frame"
              aria-label={zh ? "个人介绍与深度研究" : "Profile and featured analysis"}
            >
              <aside className="profile" aria-labelledby="profile-name">
                <div className="identity">
                  <ProfilePortrait />
                  <div className="caption">
                    <h1 id="profile-name">{authorConfig.nameLocalized[locale]}</h1>
                    <p>{zh ? education[0].title : "CUHK-Shenzhen"}</p>
                    <p className="study">{copy.study}</p>
                  </div>
                </div>
                <dl className="focus-areas">
                  {highlights.map(({ id, label, detail, icon }) => {
                    const item = internships.find((record) => record.id === id);
                    return (
                      item && (
                        <div key={id}>
                          <dt>
                            {icon}
                            {label}
                          </dt>
                          <dd>
                            <a href={"#" + id}>{item.company}</a>
                            {detail}
                          </dd>
                        </div>
                      )
                    );
                  })}
                </dl>
                <div className="work-index">
                  <div className="bench-list">
                    <span className="label">{copy.papers}</span>
                    <div>
                      {papers
                        .filter((p) => p.id === "voxprivacy" || p.id === "voxsafebench")
                        .map((paper) => (
                          <a key={paper.id} href={"#" + paper.id}>
                            <strong>{paper.id === "voxprivacy" ? "VoxPrivacy" : "VoxSafeBench"}</strong>
                            <span>{paper.venue}</span>
                            <i aria-hidden="true">↓</i>
                          </a>
                        ))}
                    </div>
                  </div>
                  <div className="project-list">
                    <span className="label">{copy.project}</span>
                    <a href="#projects">
                      <strong>{tradingAgentsProject.name}</strong>
                      <span>{copy.reports}</span>
                      <i aria-hidden="true">↓</i>
                    </a>
                  </div>
                </div>
                <div className="profile-footer">
                  <div className="target">
                    <span>{copy.focus}</span>
                    <p>{copy.interests}</p>
                  </div>
                  <nav className="contact" aria-label={zh ? "个人链接" : "Profile links"}>
                    <a
                      className="contact-primary"
                      href={zh ? "/files/Resume_zh.pdf" : "/files/Resume_en.pdf"}
                      target="_blank"
                      rel="noopener"
                    >
                      {copy.cv} ↗
                    </a>
                    <a href="#contact">{copy.email} ↓</a>
                    <a href={"https://github.com/" + authorConfig.github} target="_blank" rel="noopener">
                      GitHub ↗
                    </a>
                    <a
                      aria-label="Google Scholar"
                      href={authorConfig.googlescholar}
                      target="_blank"
                      rel="noopener"
                    >
                      Scholar ↗
                    </a>
                  </nav>
                </div>
              </aside>
              <LatestInsightCarousel locale={locale} posts={posts} />
            </section>
          </div>
          <section id="experience" className="chapter" aria-labelledby="experience-title">
            <header className="chapter-head">
              <span className="chapter-label">EXPERIENCE</span>
              <h2 id="experience-title">{copy.experienceTitle}</h2>
            </header>
            <div className="record-list">
              {internships.map((item) => {
                const isCurrent = item.time.includes("至今") || item.time.includes("Present");
                return (
                  <article className="experience-row" key={item.id} id={item.id}>
                    <div>
                      <div className="record-org-wrap">
                        <h3 className="record-org">{item.company}</h3>
                        {isCurrent ? <span className="badge-current">{copy.currentBadge}</span> : null}
                      </div>
                      <p className="record-period">{item.time}</p>
                    </div>
                    <div>
                      <p className="record-role">{item.role}</p>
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
                                  <span aria-hidden="true">·</span>
                                  <span>{work.meta}</span>
                                </p>
                                <a
                                  className="record-work-title"
                                  href={work.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  lang="zh-CN"
                                >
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
                <p className="project-summary">{copy.summary}</p>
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
                          ? "TradingAgents 历史研报样例中的估值依据与证据"
                          : "Valuation assumptions and evidence from a sample TradingAgents report"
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
                    <h3>
                      <a href={project.projectUrl} target="_blank" rel="noopener noreferrer">
                        {project.name} ↗
                      </a>
                    </h3>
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
                const [venueMain, ...venueQualParts] = [paper.venue, paper.credit].join(" · ").split(" · ");
                const venueQual = venueQualParts.join(" · ");
                return (
                  <article className="research-row" key={paper.id} id={paper.id}>
                    <div className="paper-meta">
                      <span className="paper-venue">
                        {venueQual ? (
                          <>
                            <span>{venueMain}</span>
                            <span className="paper-venue-qual"> · {venueQual}</span>
                          </>
                        ) : (
                          venueMain
                        )}
                      </span>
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
                        <a
                          className="paper-link"
                          href={paper.demo.url}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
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
            </header>
            <div className="education-grid">
              {education.map((item) => (
                <article className="education-entry" key={item.id}>
                  <span className="degree-label">{item.time}</span>
                  <h3 className="school">{item.title}</h3>
                  <p className="degree">{item.meta}</p>
                </article>
              ))}
            </div>
          </section>

          <section id="contact" className="closing" aria-labelledby="contact-title">
            <h2 id="contact-title" className="slogan">
              {copy.email}
            </h2>
            <div className="closing-links">
              <a href={`mailto:${authorConfig.email}`}>
                {authorConfig.email} <span aria-hidden="true">↗</span>
              </a>
            </div>
          </section>
        </main>
        <footer className="foot">
          <EditorialPaletteNote locale={locale} />
          <p className="foot-note">© 2026 {authorConfig.nameLocalized[locale]}</p>
        </footer>
      </div>
    </div>
  );
}
