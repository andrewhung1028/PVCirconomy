import { agreementDetails, ndaMailto, type Agreement } from "../../lib/mutual-nda";
import "./nda.css";

export function AgreementText({ agreement: a }: { agreement: Agreement }) {
  const { blocks, rows } = agreementDetails(a);
  return (
    <article className="nda-document" lang="en">
      <header>
        <h2>Mutual Non-Disclosure Agreement</h2>
        <span>{a.version}</span>
      </header>
      {blocks.map(({ label, company, address, contact, email }) => (
        <section className="nda-party" key={label}>
          <h3>{label}</h3>
          <strong>{company}</strong>
          {address && <div>{address}</div>}
          <div>{contact}</div>
          <a href={ndaMailto(email)}>{email}</a>
        </section>
      ))}
      <dl>
        {rows.map(([label, value]) => (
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
