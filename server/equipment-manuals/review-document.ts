import { createHash } from "node:crypto";
import { parse, type DefaultTreeAdapterTypes as Tree } from "parse5";

export function escapeText(value: string) {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
}

export function digest(value: string) {
  return createHash("sha256").update(value).digest("hex");
}

type Segment = { start: number; end: number; value: string };
type Block = { element: Tree.Element; segments: Segment[]; section: string };
type Replacement = { start: number; end: number; value: string };
const editable = new Set(["p", "li", "td", "th", "dt", "dd", "figcaption", "h1", "h2", "h3", "h4", "h5", "h6"]);

function replaceRanges(source: string, replacements: Replacement[]) {
  let cursor = 0;
  const chunks: string[] = [];
  for (const {start, end, value} of replacements.sort((a, b) => a.start - b.start)) {
    chunks.push(source.slice(cursor, start), value);
    cursor = end;
  }
  return chunks.join("") + source.slice(cursor);
}

export class ReviewDocument {
  readonly blocks: Block[] = [];
  private readonly contentsLinks: Tree.Element[] = [];

  constructor(readonly source: string) {
    let section = "";
    const visit = (node: Tree.Node, inMain: boolean, parentBlock?: Block) => {
      if ("value" in node && node.sourceCodeLocation && parentBlock && node.value.trim()) {
        const {startOffset, endOffset} = node.sourceCodeLocation;
        parentBlock.segments.push({start: startOffset, end: endOffset, value: node.value});
      }
      if (!("childNodes" in node)) return;
      let block = parentBlock;
      if ("tagName" in node) {
        inMain ||= node.tagName === "main";
        if (!inMain && node.tagName === "a") this.contentsLinks.push(node);
        if (inMain && editable.has(node.tagName) && node.sourceCodeLocation?.startTag) {
          block = {element: node, segments: [], section};
          this.blocks.push(block);
        }
      }
      for (const child of node.childNodes) visit(child, inMain, block);
      if (block && block.element === node && /^h[1-3]$/.test(block.element.tagName)) {
        section = block.segments.map(s => s.value).join("");
        block.section = section;
      }
    };
    visit(parse(source, {sourceCodeLocationInfo: true}), false);
  }

  fingerprint(index: number) {
    const block = this.blocks[index];
    return digest(JSON.stringify([index, block.element.tagName, ...block.segments.map(s => s.value)]));
  }

  markEditable() {
    const links: Replacement[] = [];
    this.blocks.forEach((block, index) => {
      if (!block.segments.length) return;
      const at = block.element.sourceCodeLocation!.startTag!.endOffset;
      links.push({start: at, end: at, value: '<a class="edit-link" id="edit-' + index + '" href="?block=' + index + '">編輯</a> '});
    });
    return replaceRanges(this.source, links);
  }

  update(index: number, values: string[]) {
    const block = this.blocks[index];
    const changes = block.segments.map((s, i) => ({...s, value: escapeText(values[i])}));
    const id = block.element.attrs.find(a => a.name === "id")?.value;
    if (id && /^h[1-6]$/.test(block.element.tagName)) {
      for (const link of this.contentsLinks) {
        const href = link.attrs.find(a => a.name === "href")?.value;
        const loc = link.sourceCodeLocation;
        if (href === "#" + encodeURIComponent(id) || href === "#" + id) {
          if (loc?.startTag && loc.endTag) changes.push({start: loc.startTag.endOffset, end: loc.endTag.startOffset, value: escapeText(values.join(""))});
        }
      }
    }
    return replaceRanges(this.source, changes);
  }
}
