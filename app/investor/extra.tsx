"use client";

import { useEffect, useRef, type ReactNode } from "react";
import s from "./overview.module.css";

// Keep direct links to former chapters usable when the content is folded.
export function Extra({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  const ref = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    function reveal() {
      const box = ref.current;
      const target = document.getElementById(location.hash.slice(1));
      if (!box || !target || !box.contains(target)) return;
      box.open = true;
      if (target instanceof HTMLDetailsElement) target.open = true;
      requestAnimationFrame(() => target.scrollIntoView({ block: "start" }));
    }
    reveal();
    window.addEventListener("hashchange", reveal);
    return () => window.removeEventListener("hashchange", reveal);
  }, []);
  return <details ref={ref} className={s.extra} onToggle={event => {
    if (!event.currentTarget.open) event.currentTarget.querySelectorAll("video").forEach(video => video.pause());
  }}>
    <summary>{title}</summary>
    <div className={s.extraBody} id={id}>{children}</div>
  </details>;
}
