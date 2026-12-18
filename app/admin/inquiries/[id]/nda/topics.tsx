"use client";

import { useActionState, useState, type ReactNode } from "react";
import { ndaTopics, topicParagraphs, type NdaTopic } from "../../../../../lib/nda-topics";
import { manageNda } from "./actions";
import "./topics.css";

export function TopicEditor({ caseId, digest, saved, suggested, children }: {
  caseId: string;
  digest: string;
  saved: NdaTopic[];
  suggested: NdaTopic[];
  children: ReactNode;
}) {
  const [error, submit, busy] = useActionState(manageNda.bind(null, caseId), "");
  const [selected, setSelected] = useState(saved);
  const dirty = selected.length !== saved.length || saved.some((id) => !selected.includes(id));
  const missing = ndaTopics.filter(({ id }) => suggested.includes(id) && !selected.includes(id));
  const paragraphs = topicParagraphs(selected);
  return (
    <>
      <form className="nda-topics" action={submit}>
        <input type="hidden" name="action" value="topics" />
        <input type="hidden" name="digest" value={digest} />
        <div className="nda-row">
          <h2 id="nda-topic-title">合作標籤</h2>
          <span role="status">{dirty ? "尚未儲存" : saved.length ? "已儲存" : "通用範本"} · 已選 {selected.length} 項</span>
        </div>
        <p>可複選。第 4.3 條會列出本案的保密資料範例，原有保密範圍不變。選取標籤不代表授予代理權或承諾交易。</p>
        <div className="nda-topic-list" role="group" aria-labelledby="nda-topic-title">
          {ndaTopics.map(({ id, label, english }) => (
            <label key={id}>
              <input type="checkbox" name="topic" value={id} checked={selected.includes(id)} disabled={busy}
                onChange={(e) => setSelected(e.target.checked ? [...selected, id] : selected.filter((v) => v !== id))} />
              <span>{label} <small lang="en">{english}</small></span>
            </label>
          ))}
        </div>
        {!!missing.length && (
          <div className="nda-topic-suggest">
            MOU 建議加入{missing.map((t) => "「" + t.label + "」").join("、")}
            <button type="button" disabled={busy} onClick={() => setSelected([...selected, ...missing.map((t) => t.id)])}>
              加入建議
            </button>
          </div>
        )}
        {!!paragraphs.length && (
          <details key={dirty ? "preview" : "saved"} open={dirty}>
            <summary>第 4.3 條英文{dirty ? "預覽" : "內容"}</summary>
            <div lang="en">{paragraphs.map((line) => <p key={line}>{line}</p>)}</div>
          </details>
        )}
        {dirty && (
          <>
            <p>{!selected.length && "將移除第 4.3 條並恢復通用範本。"}儲存後即可核對全文、下載 PDF 或送簽。儲存不會寄信。</p>
            <div className="nda-buttons">
              <button type="submit" disabled={busy} className="pa-primary">{busy ? "儲存中…" : "儲存標籤並更新草稿"}</button>
              <button type="button" disabled={busy} onClick={() => setSelected(saved)}>取消變更</button>
            </div>
            {error && <p role="alert">{error} <a href={`/admin/inquiries/${caseId}/nda/`}>重新整理</a></p>}
          </>
        )}
      </form>
      {!dirty && children}
    </>
  );
}
