"use client";

import { useRef, useState } from "react";
import s from "./line-tour.module.css";

const stops = [
  { at: 0, animationFrame: 0, name: "Full line", text: "Follow one glass-backsheet panel through the seven stations of PV Circulator Premium." },
  { at: 4, animationFrame: 96, name: "Infeed", text: "With the cables removed, the lift feeds one panel at a time, glass side down." },
  { at: 9, animationFrame: 139, name: "Measurement", text: "A camera locates the junction box. Sensors measure the panel so the tools can align with it." },
  { at: 14, animationFrame: 175, name: "Junction box", text: "A moving head positions a shear at the base of the junction box and separates it for collection." },
  { at: 19, animationFrame: 203, name: "Aluminum frame", text: "The line holds the panel in place while hydraulic tools release the four aluminum rails in sequence." },
  { at: 25, animationFrame: 255, name: "Backsheet", text: "The first milling pass removes the polymer backsheet. A hood collects the chips separately." },
  { at: 35, animationFrame: 443, name: "Cells and EVA", text: "The second pass separates the cells and EVA from the glass. Sorting by particle size isolates the silver-bearing cell powder for further refining." },
  { at: 49, animationFrame: 623, name: "Glass output", text: "The line cleans and stacks the glass sheets. Keeping glass out of the cell powder concentrates the silver." },
];

const editions = [
  { file: "tour", name: "Full tour · 54s", description: "Operating footage and 3D illustrations of the seven stations." },
  { file: "3d", name: "3D only · 30s", description: "Animated overview of the seven stations." },
];

export function LineTour() {
  const film = useRef<HTMLVideoElement>(null);
  const [active, setActive] = useState(0);
  const [error, setError] = useState(false);

  const [edition, setEdition] = useState(0);
  const [playOnSwitch, setPlayOnSwitch] = useState(false);
  const src = "/videos/pv-circulator-premium-" + editions[edition].file;

  function start(step: typeof stops[number]) {
    return edition === 0 ? step.at : step.animationFrame / 24;
  }

  function playStep(i: number) {
    const player = film.current;
    if (!player) return;
    player.currentTime = start(stops[i]);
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
          key={src}
          ref={film}
          autoPlay={playOnSwitch}
          controls
          playsInline
          preload="none"
          aria-label={"PV Circulator Premium. " + editions[edition].description}
          src={src + ".mp4"}
          poster="/images/pv-circulator-premium-tour.webp"
          onError={() => setError(true)}
          onTimeUpdate={({currentTarget}) => {
            const time = currentTarget.currentTime;
            setActive(stops.reduce((last, step, i) => time + 0.001 >= start(step) ? i : last, 0));
          }}
        >
          <track kind="captions" srcLang="en" label="English" src={src + ".vtt"} />
        </video>
      )}
      <figcaption>
        <div className={s.caption}>
          <strong>PV Circulator Premium</strong>
          <div role="group" aria-label="Video version" className={s.editions}>
            {editions.map(({file, name}, i) => (
              <label key={file}>
                <input type="radio" name="line-tour" checked={i === edition} onChange={() => {
                  setPlayOnSwitch(true);
                  setError(false);
                  setActive(0);
                  setEdition(i);
                }} />
                {name}
              </label>
            ))}
          </div>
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
