import { parties, type Agreement } from "../../lib/mutual-nda";
import "./nda.css";

export function AgreementText({ agreement: a }: { agreement: Agreement }) {
  return (
    <article className="nda-document" lang="en">
      <header>
        <h2>Mutual Non-Disclosure Agreement</h2>
        <span>{a.version}</span>
      </header>
      <dl>
        {parties(a).map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      {a.clauses.map(([heading, body]) => (
        <div key={heading}>
          <h3>{heading}</h3>
          {body.map((line, n) => (
            <p key={n}>{line}</p>
          ))}
        </div>
      ))}
    </article>
  );
}
