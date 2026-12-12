"use client";

import type { PointerEvent } from "react";

function reset(event: PointerEvent<HTMLDivElement>) {
  const style = event.currentTarget.style;
  style.removeProperty("--px");
  style.removeProperty("--py");
}

function tilt(event: PointerEvent<HTMLDivElement>) {
  if (event.pointerType !== "mouse") return;
  const el = event.currentTarget;
  const box = el.getBoundingClientRect();
  el.style.setProperty("--px", String((2 * (event.clientX - box.left)) / box.width - 1));
  el.style.setProperty("--py", String((2 * (event.clientY - box.top)) / box.height - 1));
}

export function ProfilePortrait() {
  return (
    <div className="portrait" onPointerMove={tilt} onPointerLeave={reset} onPointerCancel={reset}>
      <div className="relief">
        <div className="silhouette">
          <img alt="" width={522} height={482} src="/images/david-liu.png" draggable={false} />
        </div>
      </div>
    </div>
  );
}
