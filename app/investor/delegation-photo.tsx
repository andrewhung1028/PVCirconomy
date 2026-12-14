import s from "./delegation-photo.module.css";

export function DelegationPhoto() {
  const src = "/images/cfee-taiwan-visit.jpg";
  return (
    <>
      <a className={s.original} href={src} target="_blank" rel="noopener noreferrer"
        aria-label="Open the full-size photo of the CFEE visit to Taiwan in a new tab">
        <img width={2016} height={1258} src={src} loading="lazy" alt="CFEE delegates and the PV Circonomy team in front of the PV Circulator line in Taiwan." />
      </a>
      <figcaption className={s.caption}>Delegates from the California Foundation on the Environment and the Economy (CFEE) visit PV Circonomy in Taiwan.</figcaption>
    </>
  );
}
