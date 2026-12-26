"use client";

import { useEffect, useRef, useState } from "react";
import type { Locale } from "@/i18n/locales";

/** Enhance existing Markdown figures. Without JavaScript they still open their original files. */
export function ReadingFigures({ locale }: { locale: Locale }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const image = useRef<HTMLImageElement>(null);
  const [enlarged, setEnlarged] = useState(false);
  const zh = locale === "zh";

  useEffect(() => {
    const body = dialog.current?.parentElement?.querySelector(".insight-body");
    if (!body) return;
    const wide = body.querySelectorAll<HTMLElement>(".insight-table, .supply-chain-diagram-scroll");
    function measure() {
      for (const element of wide) {
        const overflow = element.scrollWidth > element.clientWidth + 1;
        const table = element.classList.contains("insight-table");
        element.tabIndex = overflow ? 0 : -1;
        element.setAttribute("aria-label", table ? (zh ? "数据表" : "Data table") : (zh ? "图示" : "Diagram"));
        if (overflow) {
          element.dataset.hint = table
            ? (zh ? "左右滑动查看完整表格 ↔" : "Scroll sideways for the full table ↔")
            : (zh ? "左右滑动查看完整图示 ↔" : "Scroll sideways for the full diagram ↔");
        } else {
          delete element.dataset.hint;
        }
      }
    }
    function view(event: Event) {
      if (!(event instanceof MouseEvent) || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>(".insight-chart a") : null;
      const original = link && link.querySelector("img");
      if (!original || !image.current || !dialog.current) return;
      event.preventDefault();
      image.current.src = original.currentSrc || original.src;
      image.current.alt = original.alt;
      dialog.current.showModal();
    }

    const observer = new ResizeObserver(measure);
    for (const element of wide) observer.observe(element);
    measure();
    body.addEventListener("click", view);
    return () => {
      observer.disconnect();
      body.removeEventListener("click", view);
    };
  }, [zh]);

  return (
    <dialog className="chart-viewer" ref={dialog} aria-label={zh ? "查看大图" : "Figure viewer"}
      onClose={() => setEnlarged(false)}
      onClick={(event) => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
      <form method="dialog">
        <button aria-label={zh ? "关闭大图" : "Close figure"}>×</button>
      </form>
      <button type="button" className="zoom" aria-pressed={enlarged}
        aria-label={zh ? "原图尺寸" : "Original size"} onClick={() => setEnlarged(!enlarged)}>
        <img ref={image} alt="" />
      </button>
    </dialog>
  );
}
