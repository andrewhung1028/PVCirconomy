import Link from "next/link";
import type { ProcessGuideEntry } from "../../lib/process-guide-entry";
import s from "./process-guide.module.css";

export function Download({ guide }: { guide: ProcessGuideEntry }) {
  return <a className={s.download} href={guide.pdf} download>
    {guide.download}
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <path d="M10 1v12m-5-5 5 5 5-5M2 13v5h16v-5"/>
    </svg>
  </a>;
}

export function GuideEntry({ guide }: { guide: ProcessGuideEntry }) {
  return <div className={s.entry}>
    <div className={s.samples} aria-hidden="true">
      {["pvc-material-glass", "pvc-material-cells", "pvc-plus-coarse"].map(image =>
        <img key={image} src={"/images/" + image + ".webp"} alt="" />)}
    </div>
    <div className={s.description}>
      <h2><Link href={guide.href}>{guide.title}</Link></h2>
      <p>{guide.summary}</p>
    </div>
    <div className={s.actions}>
      <Link className={s.read} href={guide.href}>{guide.read}
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <path d="M1 10h17m-7-7 7 7-7 7"/>
        </svg>
      </Link>
      <Download guide={guide} />
    </div>
  </div>;
}
