"use client";
import { useActionState } from "react";
import { newNda } from "./actions";

export function CreateNda() {
  const [error, submit, busy] = useActionState(newNda, "");
  return (
    <form action={submit} className="nda-create">
      <div className="nda-fields">
        <label>
          對方公司法定全名
          <input required name="company" maxLength={180} autoComplete="off" />
        </label>
        <label>
          公司通知地址
          <input required name="address" maxLength={300} autoComplete="off" />
        </label>
        <label>
          授權簽署人姓名
          <input required name="contact" maxLength={120} autoComplete="off" />
        </label>
        <label>
          職稱
          <input required name="title" maxLength={120} autoComplete="off" />
        </label>
        <label>
          簽署人電子信箱
          <input required name="email" type="email" maxLength={254} autoComplete="off" />
        </label>
        <label>
          合作專案與範圍（英文）
          <input required name="subject" maxLength={300} placeholder="PV Circulator distribution in France" />
        </label>
      </div>
      <p>乙方為 PV Circonomy Company。建立草稿後可檢視英文全文，確認後再寄出邀請。</p>
      <button disabled={busy} className="pa-primary">
        {busy ? "儲存中…" : "建立並預覽 NDA"}
      </button>
      {error && <p role="alert">{error}</p>}
    </form>
  );
}
