"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Locale } from "@/i18n/locales";

export interface LatestInsightCard {
  slug: string;
  title: string;
  openingParagraphHtml: string;
  date?: string;
  tags: string[];
  href: string;
}

interface LatestInsightCarouselProps {
  locale: Locale;
  cards: readonly LatestInsightCard[];
  featureLabel: string;
  insightsHref: string;
}

function splitTitle(title: string): [string, string | null] {
  const match = title.match(/^([^：:]{1,40}[：:])([\s\S]+)$/);
  if (!match) return [title, null];
  return [match[1], match[2].trim()];
}

const carouselCopy = {
  en: {
    label: "Latest memos",
    previous: "Previous article",
    next: "Next article",
    thesisLabel: "Core Thesis",
    readMemo: "Read full memo",
    browseAll: (count: number) => `Browse all ${count} memos`,
  },
  zh: {
    label: "最新思考",
    previous: "上一篇文章",
    next: "下一篇文章",
    thesisLabel: "核心判断",
    readMemo: "阅读这篇备忘录",
    browseAll: (count: number) => `全部行业思考（${count} 篇）`,
  },
} as const;

const AUTO_ADVANCE_MS = 12000;

/**
 * Auto-advances so the latest writing stays in view, pauses while the reader
 * focuses or hovers the carousel, and never rotates under
 * prefers-reduced-motion.
 */
export function LatestInsightCarousel({
  locale,
  cards,
  featureLabel,
  insightsHref,
}: LatestInsightCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [focusPaused, setFocusPaused] = useState(false);
  const [hoverPaused, setHoverPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const copy = carouselCopy[locale];
  const count = cards.length;
  const hasMultiple = count > 1;
  const isPaused = focusPaused || hoverPaused || reducedMotion;

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePreference = () => setReducedMotion(media.matches);
    updatePreference();
    media.addEventListener("change", updatePreference);
    return () => media.removeEventListener("change", updatePreference);
  }, []);

  useEffect(() => {
    if (!hasMultiple || isPaused) return;
    const timer = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % count);
    }, AUTO_ADVANCE_MS);
    return () => window.clearInterval(timer);
  }, [count, hasMultiple, isPaused]);

  if (count === 0) return null;

  const activeCard = cards[activeIndex] ?? cards[0];

  const move = (offset: number) => {
    setActiveIndex((current) => (current + offset + count) % count);
  };

  return (
    <section
      className={`latest-insight-carousel${isPaused ? " is-paused" : ""}`}
      aria-label={copy.label}
      aria-roledescription="carousel"
      onMouseEnter={() => setHoverPaused(true)}
      onMouseLeave={() => setHoverPaused(false)}
      onFocusCapture={() => setFocusPaused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFocusPaused(false);
      }}
    >
      <div className="carousel-head">
        <p className="section-label">{featureLabel}</p>
        {hasMultiple ? (
          <div className="carousel-controls" aria-label={copy.label}>
            <p className="carousel-counter" aria-live="off">
              {activeIndex + 1} / {count}
            </p>
            <button type="button" onClick={() => move(-1)} aria-label={copy.previous}>
              <span aria-hidden="true">←</span>
            </button>
            <button type="button" onClick={() => move(1)} aria-label={copy.next}>
              <span aria-hidden="true">→</span>
            </button>
          </div>
        ) : null}
      </div>

      <div className="latest-insight-viewport">
        <div
          className="latest-insight-track"
          style={{ transform: `translateX(-${activeIndex * 100}%)` }}
        >
          {cards.map((card, index) => {
            const [titleHead, titleSubject] = splitTitle(card.title);
            const isActive = index === activeIndex;
            return (
              <article
                className="latest-insight-slide"
                key={card.slug}
                aria-hidden={!isActive}
                aria-label={`${index + 1} / ${count}`}
              >
                <div className="feature-meta">
                  <span>{card.tags.join(" · ")}</span>
                  {card.date ? <time dateTime={card.date}>{card.date.replaceAll("-", ".")}</time> : null}
                </div>
                <h2 id={index === 0 ? "feature-title" : undefined}>
                  <Link className="slide-link" href={card.href} tabIndex={isActive ? 0 : -1}>
                    <span>{titleHead}</span>
                    {titleSubject ? <span className="subject">{titleSubject}</span> : null}
                  </Link>
                </h2>
                <div className="insight-thesis">
                  <span className="insight-thesis-label">{copy.thesisLabel}</span>
                  <p dangerouslySetInnerHTML={{ __html: card.openingParagraphHtml }} />
                </div>
              </article>
            );
          })}
        </div>
      </div>

      <div className="carousel-foot">
        <Link className="read-primary" href={activeCard.href}>
          <span>{copy.readMemo}</span>
          <span aria-hidden="true">→</span>
        </Link>
        <Link className="read-all" href={insightsHref}>
          {copy.browseAll(count)} <span aria-hidden="true">↗</span>
        </Link>
      </div>
      {hasMultiple ? (
        <div className="carousel-progress-track" aria-hidden="true">
          <div className="carousel-progress-bar" key={activeIndex} />
        </div>
      ) : null}
    </section>
  );
}
