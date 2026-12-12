import { readFileSync } from "node:fs";
import { join } from "node:path";
import { marked, Renderer } from "marked";

type Policy = "privacy-policy" | "cookie-policy" | "terms-and-conditions";

class PolicyRenderer extends Renderer {
  heading(token: Parameters<Renderer["heading"]>[0]) {
    const id = token.text.toLowerCase().replace(/[^a-z0-9 -]/g, "").replace(/ /g, "-");
    const tag = "h" + token.depth;
    return `<${tag} id="${id}">${this.parser.parseInline(token.tokens)}</${tag}>\n`;
  }

  table(token: Parameters<Renderer["table"]>[0]) {
    return `<div role="region" aria-label="Scrollable table" tabindex="0">${super.table(token)}</div>\n`;
  }
}

export function LegalDocument({ slug }: { slug: Policy }) {
  // Only render reviewed Markdown shipped in the repository.
  const source = readFileSync(join(process.cwd(), "app/(legal)", slug, "policy.md"), "utf8");
  const html = marked.parse(source, { async: false, renderer: new PolicyRenderer() });
  return <article dangerouslySetInnerHTML={{ __html: html }} />;
}
