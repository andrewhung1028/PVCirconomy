"use client";

import { useActionState, type ReactNode } from "react";
import { manageNda } from "./actions";

const labels = {
  invite: "寄送 NDA 邀請",
  sign: "代表我方簽署並寄送 PDF",
  withdraw: "撤回邀請",
  deliver: "重新寄送已簽 PDF",
  notify: "補寄內部會簽通知",
};

export function Operation({
  caseId,
  action,
  id,
  digest,
  confirm,
  children,
}: {
  caseId: string;
  action: keyof typeof labels;
  id?: string;
  digest?: string;
  confirm: string;
  children?: ReactNode;
}) {
  const [error, submit, busy] = useActionState(manageNda.bind(null, caseId), "");
  return (
    <form action={submit}>
      <input type="hidden" name="action" value={action} />
      <input type="hidden" name="id" value={id ?? ""} />
      <input type="hidden" name="digest" value={digest ?? ""} />
      {children}
      <label className="nda-check">
        <input type="checkbox" name="confirm" value="yes" required />
        {confirm}
      </label>
      <button disabled={busy} className={action === "withdraw" ? "" : "pa-primary"}>
        {busy ? "處理中…" : labels[action]}
      </button>
      {error && (
        <p role="alert">
          {error}　<a href={`/admin/inquiries/${caseId}/nda/`}>重新整理</a>
        </p>
      )}
    </form>
  );
}
