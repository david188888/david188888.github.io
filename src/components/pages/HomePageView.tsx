import Link from "next/link";
import "@/components/home/editorial.css";
import { InternshipIllustration } from "@/components/home/InternshipIllustration";
import { EditorialMasthead } from "@/components/home/EditorialMasthead";
import { EditorialFooter } from "@/components/home/EditorialFooter";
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
    investing: "开展早期 AI 项目尽调，独立撰写投资报告",
    speech: "开发端侧语音意图识别模型，参与语音大模型评测",
    focus: "当前关注",
    interests: "企业战略、战略投资与 AI 商业化",
    study: "数据科学硕士在读 · 2028 届",
    papers: "论文",
    project: "开源项目",
    cv: "个人简历",
    email: "联系我",
    experienceTitle: "实习经历",
    experienceNote: "有些想法，几行字说不完。我正慢慢把它们写成手记。",
    currentBadge: "现任",
    researchTitle: "论文研究",
    researchDescription:
      "我最初研究如何从通话中识别客户的购买意图。后来，我主导搭建了中英双语评测基准，检验语音助手能否根据说话人和对话场景判断何时该保密、何时该提示风险。",
    paperLabel: "阅读论文 ↗",
    educationTitle: "教育背景",
    projectsTitle: "项目与开源",
    projectKicker: "A 股研究工具 · 开源扩展",
    projectDetail: "项目详情与演示 →",
    upstreamLabel: "上游项目 ↗",
    openSourceKicker: "开源贡献",
  },
  en: {
    investing: "Conduct due diligence on early-stage AI companies and author investment reports.",
    speech: "Developed an on-device speech intent model and helped evaluate speech LLMs.",
    focus: "Focus",
    interests: "Corporate strategy, investing and AI commercialization",
    study: "MSc Data Science, 2028",
    papers: "Paper",
    project: "Open source",
    cv: "Résumé",
    email: "Contact me",
    experienceTitle: "Experience",
    experienceNote: "Some thoughts need more than a few lines. I’m writing them down, little by little.",
    currentBadge: "Present",
    researchTitle: "Selected papers",
    researchDescription:
      "I first studied how to infer a customer’s intent to buy from a sales call. I led the development of benchmarks in Chinese and English that test whether voice assistants use cues about the speaker and setting to decide when to keep information private or flag a risk.",
    paperLabel: "Read paper ↗",
    educationTitle: "Education",
    projectsTitle: "Projects and open source",
    projectKicker: "A-share research · Open-source extension",
    projectDetail: "Project details and demo →",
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
  const slugs = getPublishedPosts(locale).map((post) => post.slug);
  const featuredPaper = papers.find((paper) => paper.id === "voxprivacy");
  const projectHref = localizedHref(tradingAgentsProject.detailHref, locale);
  const highlights = [
    { id: "iosf-ventures-ai-investment", detail: copy.investing },
    { id: "insta360-speech-algorithm", detail: copy.speech },
  ];

  return (
    <div className="ed-root ed-home" lang={zh ? "zh-CN" : "en"}>
      <script dangerouslySetInnerHTML={{ __html: editorialThemeScript }} />
      <div className="ed-site">
        <EditorialMasthead locale={locale} />
        <main>
          <section className="intro" aria-labelledby="profile-name">
            <div className="identity">
              <h1 id="profile-name">{authorConfig.nameLocalized[locale]}</h1>
              <p className="study">
                <span>{zh ? education[0].title : "CUHK-Shenzhen"}</span>
                <span>{copy.study}</span>
              </p>
            </div>
            <ProfilePortrait />
            <p className="focus"><span className="sr-only">{copy.focus} </span>{copy.interests}</p>
            <dl className="roles">
              {highlights.map(({ id, detail }) => {
                const item = internships.find((record) => record.id === id);
                return item && (
                  <div key={id}>
                    <dt><Link href={`#${id}`}>{item.company}</Link></dt>
                    <dd>{detail}</dd>
                  </div>
                );
              })}
            </dl>
            <nav className="contact" aria-label={zh ? "个人链接" : "Profile links"}>
              <div className="actions">
                <a className="contact-primary" href={`/files/Resume_${locale}.pdf`} target="_blank" rel="noopener">
                  {copy.cv}<span aria-hidden="true">↗</span>
                </a>
                <Link href="#contact">{copy.email}<span aria-hidden="true">↓</span></Link>
              </div>
              <div className="networks">
                <a href={`https://github.com/${authorConfig.github}`} target="_blank" rel="noopener">
                  GitHub<span aria-hidden="true">↗</span>
                </a>
                <a aria-label="Google Scholar" href={authorConfig.googlescholar} target="_blank" rel="noopener">
                  Scholar<span aria-hidden="true">↗</span>
                </a>
              </div>
            </nav>
          </section>
          <section className="selected-work" id="featured" aria-labelledby="featured-title">
            <header>
              <h2 id="featured-title">{zh ? "代表作" : "Selected work"}</h2>
              <Link href={localizedHref("/insights/", locale)}>{zh ? "全部文章" : "All writing"} →</Link>
            </header>
            <LatestInsightCarousel locale={locale} publishedSlugs={slugs} />
            {featuredPaper && (
              <Link href={`#${featuredPaper.id}`} className="selection">
                <span className="category">{copy.papers}</span>
                <div>
                  <h3>{featuredPaper.title}</h3>
                  <p>{featuredPaper.venue}</p>
                </div>
                <span className="go" aria-hidden="true">↓</span>
              </Link>
            )}
            <Link href={projectHref} className="selection">
              <span className="category">{copy.project}</span>
              <div>
                <h3>{tradingAgentsProject.name}</h3>
                <p>{tradingAgentsProject.featured[locale]}</p>
              </div>
              <span className="go" aria-hidden="true">→</span>
            </Link>
          </section>
          <section id="experience" className="chapter" aria-labelledby="experience-title">
            <header className="chapter-head">
              <h2 id="experience-title">{copy.experienceTitle}</h2>
              <p className="internship-aside">
                <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none"
                  stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 18.5 6 8l8-2 4 4-2 8-13 0.5ZM14 6l3-3 4 4-3 3M3 18.5l6.2-5.3" />
                  <circle cx="10.5" cy="12" r="1.6" />
                  <path d="M3 18.5c-3 5 10 0 18 2.5" />
                </svg>
                <span>{copy.experienceNote}</span>
              </p>
            </header>
            <div className="record-list">
              <div className="internship-notes">
                {notes.map(({ id, company, role, slug, time, meta, description }) => (
                  <article className="internship-card" id={id} key={id} aria-labelledby={`${id}-company`}>
                    <header>
                      <div>
                        <h3 id={`${id}-company`}>{company}</h3>
                        <p>{role}</p>
                      </div>
                      <InternshipIllustration slug={slug} />
                    </header>
                    <p className="note-period">{time} · {meta}</p>
                    <p className="note-summary">{description}</p>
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

          <section id="research" className="chapter" aria-labelledby="research-title">
            <header className="chapter-head">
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

          <section id="projects" className="chapter" aria-labelledby="projects-title">
            <header className="chapter-head">
              <h2 id="projects-title">{copy.projectsTitle}</h2>
            </header>
            <div>
              <article className="project-feature">
                <p className="project-kicker">{copy.projectKicker}</p>
                <h3 className="project-name">{tradingAgentsProject.name}</h3>
                <p className="project-summary">{tradingAgentsProject.summary[locale]}</p>
                <div className="project-actions">
                  <Link href={projectHref}>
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

          <section id="education" className="chapter" aria-labelledby="education-title">
            <header className="chapter-head">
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
        </main>
        <EditorialFooter locale={locale} home />
      </div>
    </div>
  );
}
