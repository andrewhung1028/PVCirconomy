"use client";

import { translate, type OurSolutionLocale } from "../../lib/i18n/narrative";
import { useEffect, useRef, useState } from "react";
import s from "./supply.module.css";

const duration = 19;
const clock = (seconds: number) => "0:" + String(Math.floor(seconds)).padStart(2, "0");

export function MobileFilm({ locale = "en-US" }: { locale?: OurSolutionLocale }) {
  const t = translate(locale);
  const video = useRef<HTMLVideoElement>(null);
  const [failed, setFailed] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const [time, setTime] = useState(0);

  useEffect(() => {
    const player = video.current;
    if (!player) return;
    // Keep the controls below the picture except in full screen.
    const syncControls = () => { player.controls = document.fullscreenElement === player; };
    syncControls();
    document.addEventListener("fullscreenchange", syncControls);

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let resume = true;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio >= 0.6 && resume && !motion.matches) {
        resume = false;
        player.play().catch(() => { /* The viewer can still start playback manually. */ });
      } else if (!entry.isIntersecting && !player.paused && !document.fullscreenElement) {
        player.pause();
        resume = true;
      }
    }, { threshold: [0, 0.6] });
    observer.observe(player);
    return () => {
      observer.disconnect();
      document.removeEventListener("fullscreenchange", syncControls);
    };
  }, [failed]);

  function toggle() {
    const player = video.current;
    if (!player) return;
    if (player.paused) player.play().catch(() => { if (player.error) setFailed(true); });
    else player.pause();
  }

  function expand() {
    const player = video.current as (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | null;
    if (player?.requestFullscreen) void player.requestFullscreen();
    else player?.webkitEnterFullscreen?.();
  }

  if (failed) return <img className={s.machine} loading="lazy" src="/images/pv-circulator-mobile.webp" alt={t("PV Circulator Mobile with its side doors open at a solar farm")} />;

  return <>
    <video
      ref={video}
      className={s.film}
      src="/videos/pv-circulator-mobile.mp4"
      poster="/images/pv-circulator-mobile.webp"
      muted={muted} playsInline controls preload="none"
      aria-label={t("PV Circulator Mobile arrives at a solar farm. Panels move forward as the milling heads sweep from side to side, exposing the gray cell backs and then clear glass. The line stacks the intact sheets.")}
      onClick={event => { if (!event.currentTarget.controls) toggle(); }}
      onTimeUpdate={event => setTime(event.currentTarget.currentTime)}
      onVolumeChange={event => setMuted(event.currentTarget.muted)}
      onPlay={() => setPlaying(true)}
      onPause={() => setPlaying(false)}
      onError={() => setFailed(true)}
    />
    <div className={s.playback} role="group" aria-label={t("PV Circulator Mobile video controls")}>
      <button type="button" aria-label={playing ? t("Pause") : time >= duration ? t("Replay") : t("Play")} onClick={toggle}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d={playing ? "M5 4h5v16H5zM14 4h5v16h-5z" : "M6 3v18l15-9z"} /></svg>
      </button>
      <input aria-label={t("Video position")} type="range" min={0} max={duration} step={0.1} value={time}
        aria-valuetext={clock(time)} onChange={event => { if (video.current) video.current.currentTime = event.currentTarget.valueAsNumber; }} />
      <span>{clock(time)} / {clock(duration)}</span>
      <button type="button" aria-label={muted ? t("Unmute") : "Mute"} onClick={() => setMuted(!muted)}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path fill="currentColor" d="M2 9h4l6-5v16l-6-5H2z" />
          <path fill="none" stroke="currentColor" strokeWidth="2" d={muted ? "M16 9l6 6m0-6-6 6" : "M15 8q4 4 0 8m3-11q7 7 0 14"} />
        </svg>
      </button>
      <button type="button" aria-label={t("Full screen")} onClick={expand}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" strokeWidth="2" d="M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6" /></svg>
      </button>
    </div>
  </>;
}
