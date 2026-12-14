"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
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

function Valuation({ model, onOpen }: { model: (typeof valuation)[Locale]; onOpen: (open: boolean) => void }) {
  return (
    <details className="model" onToggle={(event) => onOpen(event.currentTarget.open)}>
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

// Remount the progress line on article changes without moving keyboard focus.
function SlideProgress({ running, advance }: { running: boolean; advance: () => void }) {
  return (
    <span className="carousel-track" aria-hidden="true">
      <span
        style={{ animationPlayState: running ? "running" : "paused" }}
        onAnimationEnd={advance}
      />
    </span>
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
  const container = useRef<HTMLElement>(null);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [visible, setVisible] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const running = visible && !reducedMotion && !hovered && !focused && !expanded;
  const advance = useCallback(() => setActive((i) => (i + 1) % count), [count]);
  function select(index: number) {
    if (index === active) return;
    setExpanded(false);
    setActive(index);
  }

  useEffect(() => {
    if (count < 2 || !container.current) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotion = () => setReducedMotion(motion.matches);
    syncMotion();
    let inView = false;
    const syncVisibility = () => setVisible(inView && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.intersectionRatio >= 0.4;
      syncVisibility();
    }, { threshold: 0.4 });
    observer.observe(container.current);
    document.addEventListener("visibilitychange", syncVisibility);
    motion.addEventListener("change", syncMotion);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", syncVisibility);
      motion.removeEventListener("change", syncMotion);
    };
  }, [count]);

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
      ref={container}
      className="insight-wrap"
      id="insights"
      onFocus={(event) => setFocused(event.target.matches(":focus-visible"))}
      onBlur={() => setFocused(false)}
      aria-label={label}
      aria-roledescription={zh ? "轮播" : "carousel"}
    >
      <div className="carousel-head">
        <p className="section-label">
          {label}
          <span>／</span>
          <small>{zh ? "精选" : "Featured"}</small>
        </p>
        {count > 1 && (
          <SlideProgress key={selected.slug} running={running} advance={advance} />
        )}
        <div className="carousel-controls">
          <span className="carousel-counter">
            {pad(active + 1)} / {pad(count)}
          </span>
          <button
            aria-label={zh ? "上一篇" : "Previous article"}
            onClick={() => select((active + count - 1) % count)}
          >
            ←
          </button>
          <button aria-label={zh ? "下一篇" : "Next article"} onClick={() => select((active + 1) % count)}>
            →
          </button>
        </div>
      </div>
      <div className="modes" role="group" aria-label={zh ? "研究视角" : "Topics"}>
        {cards.map((card, i) => (
          <button key={card.slug} aria-pressed={active === i} onClick={() => select(i)}>
            {card[locale].tab}
          </button>
        ))}
        <Wave index={active} />
      </div>
      <div
        id="reading"
        aria-live={running ? "off" : "polite"}
        onPointerEnter={(event) => setHovered(event.pointerType === "mouse")}
        onPointerLeave={() => setHovered(false)}
      >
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
              {"valuation" in card && (
                <Valuation
                  key={card === selected ? "active" : "hidden"}
                  model={card.valuation[locale]}
                  onOpen={setExpanded}
                />
              )}
            </article>
          );
        })}
      </div>
      <div
        className="carousel-foot"
        onPointerEnter={(event) => setHovered(event.pointerType === "mouse")}
        onPointerLeave={() => setHovered(false)}
      >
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
