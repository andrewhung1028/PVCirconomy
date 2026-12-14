"use client";

import { useRef, useState } from "react";
import s from "./line-tour.module.css";

const stops = [
  { frame: 0, name: "Full line", text: "Follow one glass-backsheet panel through the seven stations of PV Circulator Premium." },
  { frame: 96, name: "Infeed", text: "With the cables removed, the lift feeds one panel at a time, glass side down." },
  { frame: 139, name: "Measurement", text: "A camera locates the junction box. Sensors measure the panel so the tools can align with it." },
  { frame: 175, name: "Junction box", text: "A moving head positions a shear at the base of the junction box and separates it for collection." },
  { frame: 203, name: "Aluminum frame", text: "The line holds the panel in place while hydraulic tools release the four aluminum rails in sequence." },
  { frame: 255, name: "Backsheet", text: "The first milling pass removes the polymer backsheet. A hood collects the chips separately." },
  { frame: 443, name: "Cells and EVA", text: "The second pass separates the cells and EVA from the glass. Sorting by particle size isolates the silver-bearing cell powder for further refining." },
  { frame: 623, name: "Glass output", text: "The line cleans and stacks the glass sheets. Keeping glass out of the cell powder concentrates the silver." },
];

const frameRate = 24;

export function LineTour() {
  const film = useRef<HTMLVideoElement>(null);
  const [active, setActive] = useState(0);
  const [error, setError] = useState(false);

  function playStep(i: number) {
    const player = film.current;
    if (!player) return;
    player.currentTime = stops[i].frame / frameRate;
    setActive(i);
    player.play().catch(e => {
      if (e.name === "NotSupportedError") setError(true);
    });
  }

  return (
    <figure className={s.tour}>
      {error ? (
        <img src="/images/home-circulator.webp" alt="Inside PV Circulator at the milling station" />
      ) : (
        <video
          ref={film}
          controls
          playsInline
          preload="none"
          aria-label="PV Circulator Premium. 30-second 3D animation of all seven stations."
          src="/videos/pv-circulator-premium-3d.mp4"
          poster="/images/pv-circulator-premium-tour.webp"
          onError={() => setError(true)}
          onEnded={({currentTarget}) => {
            setActive(0);
            currentTarget.load();
          }}
          onTimeUpdate={({currentTarget}) => {
            const time = currentTarget.currentTime;
            setActive(stops.reduce((last, step, i) => time + 0.001 >= step.frame / frameRate ? i : last, 0));
          }}
        >
          <track kind="captions" srcLang="en" label="English" src="/videos/pv-circulator-premium-3d.vtt" />
        </video>
      )}
      <figcaption>
        <div className={s.caption}>
          <strong>PV Circulator Premium</strong>
          <span>3D animation · 30s</span>
        </div>
        {!error && <div className={s.seek} role="group" aria-label="Play from a station">
          {stops.map(({name}, i) => (
            <button key={name} type="button" aria-pressed={i === active}
              aria-label={i ? `Play station ${i}. ${name}` : "Play from the start"}
              title={name} onClick={() => playStep(i)}>
              {i ? "0" + i : "All"}
            </button>
          ))}
        </div>}
        {error ? <ol>{stops.slice(1).map(step => <li key={step.name}>{step.text}</li>)}</ol> :
          <div className={s.step}>
            <b>{stops[active].name}</b> {stops[active].text}
          </div>}
      </figcaption>
    </figure>
  );
}
