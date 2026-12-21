import { randomBytes } from "node:crypto";
import { internalBookPath, type InternalBook } from "../../lib/internal-manuals";
import { privateHeaders } from "./internal";
import { escapeText as esc, ReviewDocument } from "./review-document";
import { recentEdits } from "./review-store";

const editorCss = `
body{font:16px/1.65 system-ui,sans-serif;margin:0 auto;padding:1.5rem;max-width:58rem;color:#202427}
a{color:#174f71}nav{display:flex;flex-wrap:wrap;gap:.9rem}label,textarea{display:block}textarea{box-sizing:border-box;width:100%;padding:.65rem;font:inherit;margin:.3rem 0 1rem}
button{font:inherit;padding:.45rem 1rem;cursor:pointer}button:focus-visible,a:focus-visible,textarea:focus-visible{outline:3px solid #246b9b;outline-offset:2px}
.edit-link{font-size:.85rem;font-weight:500;white-space:nowrap} .notice{padding:.6rem 1rem;background:#e9f3f8}pre{font:inherit;white-space:pre-wrap;overflow-wrap:anywhere}
@media print{.edit-link,.review-tools{display:none}}
`;
const titles = {site: "場地準備指南", installation: "安裝手冊", operation: "操作手冊"};

function htmlResponse(html: string, status = 200, form = false) {
  const headers = new Headers(privateHeaders);
  headers.set("Content-Type", "text/html; charset=utf-8");
  if (form) {
    headers.set("Referrer-Policy", "same-origin");
    headers.set("Content-Security-Policy", privateHeaders["Content-Security-Policy"].replace("form-action 'none'", "form-action 'self'"));
  }
  return new Response(html, {status, headers});
}

const readerLayout = `
.manual-warning {
  color: #713300;
  background: #fff3df;
  border-inline-start: 4px solid #b85900;
  padding: .75rem 1rem;
  margin-inline: 0;
}
.manual-warning > :first-child { margin-block-start: 0 }
.manual-warning > :last-child { margin-block-end: 0 }
@media screen {
  .manual-sidebar { display: none }
  body > details > ul { max-height: 55vh; overflow-y: auto }
  main { min-width: 0; --chapter-gap: 192px; --divider-gap: 24px }
  main :is(h1, h2, h3)[id] { scroll-margin-top: 1rem }
  main > h1:not(:first-child) { margin-block-start: var(--chapter-gap); position: relative }
  main > :not(hr) + h1::before,
  main:not(:has(> hr:last-child))::after {
    content: "";
    display: block;
    border-block-start: 1px solid #aeb3b0;
  }
  main > :not(hr) + h1::before {
    position: absolute;
    inset-inline: 0;
    inset-block-start: calc(var(--divider-gap) - var(--chapter-gap));
  }
  main::after { margin-block-start: var(--divider-gap) }
  main > hr:is(:has(+ h1), :last-child) {
    border: 0;
    border-block-start: 1px solid #aeb3b0;
    margin-block: var(--divider-gap) 0;
  }
  main > h2 { margin-block-start: 54px }
  main table:has(+ p) { margin-block-end: 32px }
  main :is(p, table) + table { margin-block-start: 32px }
  /* Some editions store the image and its caption in consecutive paragraphs. */
  main :is(figure, p:has(> img)) + :is(figure, p:has(> img)),
  main p:has(> img) + p:has(> em) + :is(figure, p:has(> img)),
  main img + img { margin-block-start: 32px }
  main blockquote { margin-block: 32px }
}
@media screen and (min-width: 900px) {
  body:has(.manual-sidebar) {
    display: grid;
    grid-template-columns: clamp(14rem, 25%, 20rem) minmax(0, 1fr);
    column-gap: clamp(1.5rem, 3vw, 3rem);
    max-width: 83rem;
  }
  body > :is(nav, aside, .notice) { grid-column: 1 / -1 }
  body > details { display: none }
  body > .manual-sidebar {
    display: block;
    grid-column: 1;
    position: sticky;
    top: 1rem;
    align-self: start;
    max-height: calc(100dvh - 2rem);
    overflow-y: auto;
    padding: 1rem 1.25rem;
    background: #f5f5f3;
    border-inline-end: 1px solid #d4d7d5;
    scrollbar-width: thin;
  }
  .manual-sidebar ul { list-style: none; margin: .75rem 0 0; padding: 0 }
  .manual-sidebar li { margin: 0; border-top: 1px solid #d4d7d5 }
  .manual-sidebar a { display: block; margin: 0; padding: .5rem .125rem; color: inherit; text-decoration: none }
  .manual-sidebar a:hover, .manual-sidebar a:focus-visible { text-decoration: underline }
  main { grid-column: 2 }
  main > h1:first-child { margin-top: 0 }
}
@media screen and (max-width: 899px) {
  main table { display: block; overflow-x: auto }
}
@media print {
  .manual-warning { color: black; background: transparent; border-color: black }
  .manual-sidebar { display: none }
  main > h1:not(:first-child) { break-before: page; margin-block-start: 0 }
}
`;

export function readerPage(book: InternalBook, source: string, editMode: boolean, saved: boolean) {
  const tagged = source.replace(/<blockquote>(?=\s*<p>\s*<strong>\s*(?:⚠️?\s*)?【警告\s*[／/]\s*WARNING】)/gi, '<blockquote class="manual-warning">');
  const html = editMode ? new ReviewDocument(tagged).markEditable() : tagged;
  const tools = editMode ? '<a href="?">結束編輯</a>' : '<a href="?edit=1">編輯審議稿</a>';
  const message = saved ? '<p class="review-tools notice" role="status">已儲存至內部審議稿。</p>' : "";
  const reader = html.replace("</style>", editorCss + readerLayout + "</style>").replace("</nav>",
    tools + ' <a href="?history=1">修訂紀錄</a></nav>' + message);
  // Both navigation modes use the links stored with this edition, including edited titles.
  const layout = reader.replace(/<details><summary>([^<]+)<\/summary>(<ul>[\s\S]*?<\/ul>)<\/details>/,
    (mobile, title, links) => `<nav class="manual-sidebar" aria-label="手冊目錄"><strong>${title}</strong>${links}</nav>${mobile}`);
  if (book !== "operation" || !layout.includes('class="manual-step22"')) return htmlResponse(layout);

  // Only the reader's own bundle can run. Draft HTML and edited text never supply scripts.
  const nonce = randomBytes(18).toString("base64");
  const script = `<script defer nonce="${nonce}" src="/manual-viewer.js"></script>`;
  const response = htmlResponse(layout.replace("</head>", script + "</head>"));
  response.headers.set("Content-Security-Policy",
    privateHeaders["Content-Security-Policy"] + `; script-src 'nonce-${nonce}'; connect-src 'self'`);
  return response;
}

function page(book: InternalBook, heading: string, body: string, status = 200, form = false) {
  const path = internalBookPath(book);
  return htmlResponse(`<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${heading} · ${titles[book]}</title><style>${editorCss}</style></head><body>
    <nav><a href="${path}">閱讀${titles[book]}</a><a href="?edit=1">選擇段落</a><a href="?history=1">修訂紀錄</a></nav>
    <main><h1>${heading}</h1>${body}</main></body></html>`, status, form);
}

export function editPage(book: InternalBook, source: string, index: number, submitted?: string[]) {
  const doc = new ReviewDocument(source);
  const block = doc.blocks[index];
  if (!block?.segments.length) return page(book, "找不到此段落", "<p>請返回手冊重新選擇。</p>", 404);
  const conflict = submitted !== undefined;
  const fields = block.segments.map((segment, i) => {
    const label = block.segments.length === 1 ? "段落文字" : "文字 " + (i + 1);
    return `<label>${label}<textarea name="text" rows="3" maxlength="12000" required>${esc(segment.value)}</textarea></label>`;
  }).join("");
  const pending = conflict ? `<p class="notice" role="alert">這段內容已更新，您的修改尚未儲存。請將要保留的文字合併到下方最新版，再儲存。</p>
    <h2>您剛才的修改</h2><pre>${esc(submitted.join(""))}</pre><h2>目前版本</h2>` : "";
  return page(book, "編輯審議稿", `<p>${esc(block.section || titles[book])}</p>${pending}
    <form method="post" action="${internalBookPath(book)}"><input type="hidden" name="block" value="${index}">
    <input type="hidden" name="base" value="${doc.fingerprint(index)}">${fields}
    <button type="submit">儲存修改</button> <a href="?edit=1#edit-${index}">取消</a></form>`, conflict ? 409 : 200, true);
}

export async function historyPage(book: InternalBook) {
  const edits = await recentEdits(book);
  const entries = edits.map(row => {
    const time = new Date(row.edited_at).toLocaleString("zh-TW", {timeZone: "Asia/Taipei", hour12: false});
    return `<li><details><summary>${esc(row.section_title || titles[book])} · ${esc(row.staff_email)} · ${esc(time)}（台北）</summary>
      <h3>修改前</h3><pre>${esc(row.previous_text)}</pre><h3>修改後</h3><pre>${esc(row.revised_text)}</pre></details></li>`;
  }).join("");
  return page(book, "修訂紀錄", entries ? "<p>最近 50 筆以內的修改</p><ol>" + entries + "</ol>" : "<p>目前尚無同仁修改本冊。</p>");
}
