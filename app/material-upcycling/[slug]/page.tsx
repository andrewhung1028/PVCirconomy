import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Metadata } from "next";
import Link from "next/link";
import localFont from "next/font/local";
import { notFound } from "next/navigation";
import { marked } from "marked";
import { PublicHeader } from "../../components/public-header";
import { materials } from "../materials";
import "../../components/review-home.css";
import "./detail.css";

const manrope = localFont({src:"../../../public/fonts/Manrope-Variable.ttf", weight:"400 800"});
export const dynamicParams = false;
export const generateStaticParams = () => materials.map(({slug}) => ({slug}));
type Props = { params: Promise<{slug:string}> };

function materialPage(slug: string) {
  const material = materials.find(item => item.slug === slug);
  if (!material) notFound();
  const text = readFileSync(join(process.cwd(),"content/materials",material.source),"utf8");
  const field = (label: string) => {
    const value = text.split("**"+label+":** ")[1]?.split("\n")[0].trim();
    if (!value) throw new Error("Missing "+label+" in "+material.source);
    return value;
  };
  const action = (key: string) => {
    const [label, target] = field(key).split(" → ");
    const href = target.match(/\/[a-z/-]+\//)?.[0];
    if (!href) throw new Error("Invalid link in "+material.source);
    return { label, href: href === "/contact/" ? `/solutions/inquiry/?topic=materials&material=${material.slug}` : href };
  };
  return { ...material, field, action, body:text.slice(text.indexOf("## Technical Principle")) };
}

export async function generateMetadata({params}:Props):Promise<Metadata> {
  const {field,slug,image}=materialPage((await params).slug);
  const description=field("Meta description");
  const url="/material-upcycling/"+slug+"/";
  return { title:field("Title tag"), description, keywords:field("Primary keywords").split(", "),
    alternates:{canonical:url}, openGraph:{title:field("Open Graph title"),description,url,images:["/images/materials/"+image]} };
}

export default async function Detail({params}:Props) {
  const {field,action,title,image,body}=materialPage((await params).slug);
  const inquiry=action("CTA button");
  const content=body.replace(/^\*\*CTA button:.*$/m, "["+inquiry.label+" →]("+inquiry.href+")\n");
  // Only locally maintained Markdown is rendered at build time.
  const html=marked.parse(content,{async:false});
  return <div className={manrope.className}>
    <div className="pv-review pv-light-nav mat-detail">
      <PublicHeader solid />
      <main>
        <div className="mat-hero">
          <div>
            <Link href="/#economics">{field("Eyebrow")}</Link>
            <h1>{title}</h1>
            <p className="mat-sub">{field("Subheadline")}</p>
            <p>{field("Core proposition")}</p>
            <nav aria-label="Material inquiries">
              {["Primary CTA","Secondary CTA"].map(key=>{
                const {label,href}=action(key);
                return <Link key={key} href={href}>{label} →</Link>;
              })}
            </nav>
          </div>
          <img src={"/images/materials/"+image} alt={title}/>
        </div>
        {/* biome-ignore lint/security/noDangerouslySetInnerHtml: trusted static Markdown bundled with the site */}
        <article className="mat-content" dangerouslySetInnerHTML={{__html:html}}/>
      </main>
    </div>
  </div>;
}
