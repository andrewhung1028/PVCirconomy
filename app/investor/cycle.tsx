import s from "./cycle.module.css";

export function SolarCycle() {
  const src = "/images/solar-circular-economy.png";
  return (
    <a className={s.original} href={src} target="_blank" rel="noopener noreferrer"
      aria-label="Open the full-size solar circular economy diagram in a new tab">
      <img width={1536} height={1024} src={src} loading="lazy" alt="Solar circular economy: renewable energy, recycling and recovery, high-value reuse and carbon reduction." />
    </a>
  );
}
