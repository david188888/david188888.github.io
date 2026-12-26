import Link from "next/link";
import "@/components/home/editorial.css";
import { InternshipIllustration } from "@/components/home/InternshipIllustration";
import { EditorialMasthead } from "@/components/home/EditorialMasthead";
import { EditorialPaletteNote } from "@/components/home/EditorialPaletteNote";
import { LatestInsightCarousel } from "@/components/home/LatestInsightCarousel";
import { editorialThemeScript } from "@/components/home/editorialTheme";
import { authorConfig } from "@/config/author";
import { ProfilePortrait } from "@/components/home/ProfilePortrait";
import { getOpenSourceProjects, tradingAgentsProject } from "@/config/projects";
import { getHomeEducation, getHomeInternships, getHomePublications, getInternshipNotes } from "@/config/profile";
import { localizedHref } from "@/i18n/links";
import { defaultLocale, type Locale } from "@/i18n/locales";
import { getPublishedPosts } from "@/lib/content/posts";

interface HomePageViewProps {
  locale?: Locale;
}

const homeCopy = {
  zh: {
    investment: "投资研究",
    investing: "开展早期 AI 项目尽调，独立撰写投资报告",
    engineering: "模型研发",
    speech: "开发端侧语音意图识别模型，参与语音大模型评测",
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
      "与港中深语音团队合作，主导搭建中英双语评测基准，评估 Gemini、GPT-4o 和 Qwen-Omni 等模型在语音交互中的隐私保护与安全表现。",
    paperLabel: "阅读论文 ↗",
    educationTitle: "教育背景",
    projectsTitle: "项目与开源",
    projectsDescription: "聚焦多智能体投研与证据核查，支持从研究结论回溯原始资料。",
    projectKicker: "A 股研究工具 · 开源扩展",
    summary:
      "基于 TauricResearch/TradingAgents 扩展 A 股研报生成流程，设计财务分析、估值与风险评估任务，引入独立智能体核查投资假设、检索反证并提出替代解释。",
    projectCaption: "沃尔核材研究 · 查看 25 秒演示",
    projectDetail: "项目详情 →",
    upstreamLabel: "上游项目 ↗",
    openSourceKicker: "开源贡献",
  },
  en: {
    investment: "Investing",
    investing: "Conduct due diligence on early-stage AI companies and author investment reports.",
    engineering: "Speech AI",
    speech: "Developed an on-device speech intent model and helped evaluate speech LLMs.",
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
      "In collaboration with the speech team at CUHK-Shenzhen, I led the development of Chinese and English benchmarks to evaluate privacy and safety in speech models including Gemini, GPT-4o and Qwen-Omni.",
    paperLabel: "Read paper ↗",
    educationTitle: "Education",
    projectsTitle: "Projects and open source",
    projectsDescription:
      "Multi-agent equity research with source verification for individual claims.",
    projectKicker: "A-share research · Open-source extension",
    summary:
      "Extended TauricResearch/TradingAgents for Chinese A-share research. Designed workflows for financial analysis, valuation and risk assessment, with a separate agent to test investment assumptions against counterevidence and alternative explanations.",
    projectCaption: "Woer Heat-Shrinkable Material · Watch the 25-second demo",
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
  const notes = getInternshipNotes(locale);
  const otherInternships = internships.filter((item) => !notes.some((note) => note.id === item.id));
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
              aria-label={zh ? "个人介绍与观察和思考" : "Profile and featured analysis"}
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
                <div className="target">
                  <span>{copy.focus}</span>
                  <p>{copy.interests}</p>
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
                            <Link href={"#" + id}>{item.company}</Link>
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
                          <Link key={paper.id} href={"#" + paper.id}>
                            <strong>{paper.id === "voxprivacy" ? "VoxPrivacy" : "VoxSafeBench"}</strong>
                            <span>{paper.venue}</span>
                            <i aria-hidden="true">↓</i>
                          </Link>
                        ))}
                    </div>
                  </div>
                  <div className="project-list">
                    <span className="label">{copy.project}</span>
                    <Link href="#projects">
                      <strong>{tradingAgentsProject.name}</strong>
                      <span>{copy.reports}</span>
                      <i aria-hidden="true">↓</i>
                    </Link>
                  </div>
                </div>
                <div className="profile-footer">
                  <nav className="contact" aria-label={zh ? "个人链接" : "Profile links"}>
                    <a
                      className="contact-primary"
                      href={zh ? "/files/Resume_zh.pdf" : "/files/Resume_en.pdf"}
                      target="_blank"
                      rel="noopener"
                    >
                      {copy.cv} ↗
                    </a>
                    <Link href="#contact">{copy.email} ↓</Link>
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
              {zh && <span className="chapter-label">EXPERIENCE</span>}
              <h2 id="experience-title">{copy.experienceTitle}</h2>
            </header>
            <div className="record-list">
              <div className="internship-notes">
                {notes.map((note) => (
                  <article className="internship-card" id={note.id} key={note.id}>
                    <Link
                      href={localizedHref(`/experience/${note.slug}/`, locale)}
                      aria-labelledby={`${note.id}-company ${note.id}-title ${note.id}-open`}
                    >
                      <header>
                        <div>
                          <h3 id={`${note.id}-company`}>{note.company}</h3>
                          <p>{note.role}</p>
                        </div>
                        <InternshipIllustration slug={note.slug} />
                      </header>
                      <p className="note-period">{note.time} · {note.meta}</p>
                      <p className="note-title" id={`${note.id}-title`}>{note.title}</p>
                      <p className="note-summary">{note.summary}</p>
                      <span className="note-open" id={`${note.id}-open`}>
                        {zh ? "阅读实习手记" : "Read my notes"} <span aria-hidden="true">→</span>
                      </span>
                    </Link>
                  </article>
                ))}
              </div>
              {otherInternships.map((item) => {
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
                          ? "TradingAgents 沃尔核材研究演示封面"
                          : "TradingAgents demo for Woer Heat-Shrinkable Material"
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
                const [venueMain, ...venueQualParts] = [paper.venue, paper.credit]
                  .filter(Boolean)
                  .join(" · ")
                  .split(" · ");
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
              <a href={`mailto:${authorConfig.email[locale]}`}>
                {authorConfig.email[locale]} <span aria-hidden="true">↗</span>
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
