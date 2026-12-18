"use client";

import { useActionState, useState, type ReactNode } from "react";
import { ndaTopics, topicParagraphs, topicRecitals, type NdaTopic } from "../../../../../lib/nda-topics";
import { manageNda } from "./actions";
import "./topics.css";

export function TopicEditor({ caseId, digest, saved, isDefault, children }: {
  caseId: string;
  digest: string;
  saved: NdaTopic[];
  isDefault: boolean;
  children: ReactNode;
}) {
  const [error, submit, busy] = useActionState(manageNda.bind(null, caseId), "");
  const [selected, setSelected] = useState(saved);
  const dirty = selected.length !== saved.length || saved.some((id) => !selected.includes(id));
  const recitals = topicRecitals(selected);
  const paragraphs = topicParagraphs(selected);
  return (
    <>
      <form className="nda-topics" action={submit}>
        <input type="hidden" name="action" value="topics" />
        <input type="hidden" name="digest" value={digest} />
        <div className="nda-row">
          <h2 id="nda-topic-title">合作標籤</h2>
          <span role="status">{dirty ? "尚未儲存" : isDefault ? "預設" : saved.length ? "已儲存" : "通用範本"} · 已選 {selected.length} 項</span>
        </div>
        <p>可複選。前言會列出選定的合作事項，第 4.3 條會列出相應的保密資料範例。</p>
        <div className="nda-topic-list" role="group" aria-labelledby="nda-topic-title">
          {ndaTopics.map(({ id, label, english }) => (
            <button
              key={id}
              type="button"
              disabled={busy}
              aria-pressed={selected.includes(id)}
              onClick={() => setSelected((prev) => prev.includes(id) ? prev.filter((v) => v !== id) : [...prev, id])}
            >
              {label} <small lang="en">{english}</small>
            </button>
          ))}
        </div>
        {selected.map((id) => <input key={id} type="hidden" name="topic" value={id} />)}
        {dirty && (
          <div className="nda-topic-preview" lang="en">
            <h3>RECITALS</h3>
            {recitals.map((line) => <p key={line}>{line}</p>)}
            {paragraphs.length > 0 && <h3>ARTICLE 4 - SCOPE OF CONFIDENTIAL INFORMATION</h3>}
            {paragraphs.map((line) => <p key={line}>{line}</p>)}
          </div>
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
