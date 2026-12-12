"use client";

import Link from "next/link";
import { useState } from "react";
import { featuredResearch, type valuation } from "@/config/featuredResearch";
import { localizedHref } from "@/i18n/links";
import type { Locale } from "@/i18n/locales";

function Wave({ index }: { index: number }) {
  return (
    <svg viewBox="0 0 160 34" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth=".6">
      {Array.from({ length: 17 }, (_, i) => {
        const t = (i - 8) / 8;
        const path = Array.from({ length: 161 }, (_, x) => {
          const a = x / 160;
          const y =
            17 +
            Math.sin(a * Math.PI) ** 2 *
              (10 + 4 * Math.cos(12 * a)) *
              Math.sin((13 + index * 2.6) * a + t * 1.8) +
            t * 1.6;
          return (x ? "L" : "M") + x + "," + y.toFixed(2);
        }).join("");
        return <path key={i} d={path} opacity=".67" />;
      })}
    </svg>
  );
}

function Valuation({ model }: { model: (typeof valuation)[Locale] }) {
  return (
    <details className="model">
      <summary>{model.summary}</summary>
      <dl>
        {model.steps.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <p>{model.note}</p>
    </details>
  );
}

interface Props {
  locale: Locale;
  posts: { slug: string; date?: string }[];
}

export function LatestInsightCarousel({ locale, posts }: Props) {
  const [active, setActive] = useState(0);
  const zh = locale === "zh";
  const allHref = localizedHref("/insights/", locale);
  const label = zh ? "深度研究" : "In-depth research";
  const cards = featuredResearch.filter((card) => posts.some((post) => post.slug === card.slug));
  const count = cards.length;
  if (!count)
    return (
      <div id="insights" className="insight-wrap">
        <Link href={allHref}>{label} ↗</Link>
      </div>
    );
  const selected = cards[active] ?? cards[0];
  const date = posts.find((post) => post.slug === selected.slug)?.date;
  const pad = (n: number) => String(n).padStart(2, "0");
  return (
    <section
      className="insight-wrap"
      id="insights"
      aria-label={label}
      aria-roledescription={zh ? "轮播" : "carousel"}
    >
      <div className="carousel-head">
        <p className="section-label">
          {label}
          <span>／</span>
          <small>{zh ? "精选" : "Featured"}</small>
        </p>
        <div className="carousel-controls">
          <span className="carousel-counter">
            {pad(active + 1)} / {pad(count)}
          </span>
          <button
            aria-label={zh ? "上一篇" : "Previous article"}
            onClick={() => setActive((active + count - 1) % count)}
          >
            ←
          </button>
          <button aria-label={zh ? "下一篇" : "Next article"} onClick={() => setActive((active + 1) % count)}>
            →
          </button>
        </div>
      </div>
      <div className="modes" role="group" aria-label={zh ? "研究视角" : "Topics"}>
        {cards.map((card, i) => (
          <button key={card.slug} aria-pressed={active === i} onClick={() => setActive(i)}>
            {card[locale].tab}
          </button>
        ))}
        <Wave index={active} />
      </div>
      <div id="reading" aria-live="polite">
        {cards.map((card) => {
          const copy = card[locale];
          return (
            <article key={card.slug} hidden={card !== selected}>
              <h2>
                <Link href={localizedHref("/insights/" + card.slug + "/", locale)}>
                  {copy.line1}
                  <br />
                  {copy.line2}
                </Link>
              </h2>
              <div className="insight-thesis">
                <span className="insight-thesis-label">{zh ? "我的判断" : "My take"}</span>
                <p>
                  <strong>{copy.claim}</strong> {copy.explanation}
                </p>
              </div>
              <p className="method">
                <b>{copy.method}</b>
                {copy.evidence}
              </p>
              {"valuation" in card && <Valuation model={card.valuation[locale]} />}
            </article>
          );
        })}
      </div>
      <div className="carousel-foot">
        <div>
          <Link className="read-primary" href={localizedHref("/insights/" + selected.slug + "/", locale)}>
            {selected[locale].cta}
            <span aria-hidden="true">→</span>
          </Link>
          {date && <time dateTime={date}>{date.replaceAll("-", ".")}</time>}
        </div>
        <Link className="read-all" href={allHref}>
          {zh ? "全部深度研究" : "All research"} ↗
        </Link>
      </div>
    </section>
  );
}
