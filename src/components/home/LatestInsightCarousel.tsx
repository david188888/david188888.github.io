"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { featuredResearch } from "@/config/featuredResearch";
import { localizedHref } from "@/i18n/links";
import type { Locale } from "@/i18n/locales";

interface Props {
  locale: Locale;
  publishedSlugs: string[];
}

const pad = (value: number) => String(value).padStart(2, "0");

export function LatestInsightCarousel({ locale, publishedSlugs }: Props) {
  const zh = locale === "zh";
  const cards = featuredResearch.filter((card) => publishedSlugs.includes(card.slug));
  const count = cards.length;
  const [active, setActive] = useState(0);
  const [backward, setBackward] = useState(false);
  const [visible, setVisible] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [touching, setTouching] = useState(false);
  const root = useRef<HTMLElement>(null);
  const start = useRef<{ x: number; y: number } | null>(null);
  const swiped = useRef(false);

  useEffect(() => {
    if (!root.current || count < 2) return;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    let onScreen = false;
    const sync = () => {
      setVisible(onScreen && !document.hidden);
      setReduced(media.matches);
    };
    const observer = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting && entry.intersectionRatio >= 0.3;
      sync();
    }, { threshold: [0, 0.3] });
    observer.observe(root.current);
    sync();
    media.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      media.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [count]);

  if (!count) return null;
  const running = visible && !reduced && !paused && !hovered && !focused && !touching;
  const toggleLabel = paused
    ? (zh ? "继续轮播" : "Play carousel")
    : (zh ? "暂停轮播" : "Pause carousel");

  function select(index: number, backwards = index < active) {
    setBackward(backwards);
    setActive((index + count) % count);
  }

  return (
    <section
      className="essays"
      ref={root}
      aria-label={zh ? "精选文章" : "Selected writing"}
      aria-roledescription={zh ? "轮播" : "carousel"}
      onFocus={(event) => setFocused(event.target.matches(":focus-visible:not(.speed)"))}
      onBlur={() => setFocused(false)}
    >
      <div className="cycle-tools">
        <span className="category">{zh ? "精选文章" : "Essays"}</span>
        <div className="topics" role="group" aria-label={zh ? "研究视角" : "Topics"}>
          {cards.map((card, index) => (
            <button
              type="button"
              key={card.slug}
              aria-pressed={index === active}
              aria-controls={`essay-${card.slug}`}
              onClick={() => select(index)}
              onKeyDown={(event) => {
                const { key } = event;
                if (event.metaKey || event.ctrlKey || event.altKey) return;
                if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(key)) return;
                event.preventDefault();
                const back = key === "ArrowLeft" || key === "Home";
                const next = key === "Home" ? 0 : key === "End" ? count - 1 : (index + (back ? -1 : 1) + count) % count;
                select(next, back);
                event.currentTarget.parentElement?.querySelectorAll("button")[next].focus();
              }}
            >
              {card[locale].tab}
              {/* The underline is the clock. Pausing it preserves the remaining reading time. */}
              {index === active && count > 1 && !reduced && (
                <span
                  className="carousel-track"
                  aria-hidden="true"
                  style={{ animationPlayState: running ? "running" : "paused" }}
                  onAnimationEnd={() => select(active + 1)}
                />
              )}
            </button>
          ))}
        </div>
        {count > 1 && (
          <div className="turns">
            <button type="button" aria-label={zh ? "上一篇" : "Previous article"} onClick={() => select(active - 1)}>
              <svg viewBox="0 0 20 20" aria-hidden="true"><path d="m12 4-6 6 6 6" /></svg>
            </button>
            <span className="count" aria-hidden="true">{pad(active + 1)} / {pad(count)}</span>
            <button type="button" aria-label={zh ? "下一篇" : "Next article"} onClick={() => select(active + 1)}>
              <svg viewBox="0 0 20 20" aria-hidden="true"><path d="m8 4 6 6-6 6" /></svg>
            </button>
            {!reduced && (
              <button type="button" className="speed" aria-label={toggleLabel} title={toggleLabel} onClick={() => setPaused(!paused)}>
                <svg viewBox="0 0 20 20" aria-hidden="true">
                  {paused ? <path fill="currentColor" d="m6 4 9 6-9 6Z" /> : <path d="M7 4.5v11m6-11v11" />}
                </svg>
              </button>
            )}
          </div>
        )}
      </div>
      <div
        className="essay-stage"
        aria-live={running ? "off" : "polite"}
        data-backward={backward || undefined}
        onPointerEnter={(event) => setHovered(event.pointerType === "mouse")}
        onPointerLeave={() => setHovered(false)}
        onTouchStart={({ touches }) => {
          swiped.current = false;
          start.current = touches.length === 1 ? { x: touches[0].clientX, y: touches[0].clientY } : null;
          setTouching(true);
        }}
        onTouchCancel={() => { start.current = null; setTouching(false); }}
        onTouchEnd={({ changedTouches }) => {
          setTouching(false);
          if (!start.current) return;
          const dx = changedTouches[0].clientX - start.current.x;
          const dy = changedTouches[0].clientY - start.current.y;
          start.current = null;
          if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy) * 1.4) {
            swiped.current = true;
            select(active + (dx < 0 ? 1 : -1));
          }
        }}
        onClickCapture={(event) => {
          if (swiped.current && event.detail > 0) {
            event.preventDefault();
            swiped.current = false;
          }
        }}
      >
        {cards.map((card, index) => (
          <article
            key={card.slug}
            id={`essay-${card.slug}`}
            aria-hidden={index !== active}
            aria-label={`${index + 1} / ${count}`}
          >
            <Link href={localizedHref(`/insights/${card.slug}/`, locale)} tabIndex={index === active ? 0 : -1}>
              <div>
                <h3>{zh ? card.zh.title.split(/(?<=，)/).map((phrase) => (
                  <span key={phrase} className="title-phrase">{phrase}</span>
                )) : card.en.title}</h3>
                <p>{card[locale].claim}</p>
              </div>
              <span aria-hidden="true" className="go">→</span>
            </Link>
          </article>
        ))}
      </div>
    </section>
  );
}
