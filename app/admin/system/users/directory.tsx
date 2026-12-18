"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import type { StaffRole } from "../../../../server/auth/roles";
import { saveUser } from "./actions";
import { roles } from "./roles";

type User = {email: string; role: StaffRole; revision: number};

function Editor({user, close}: {user: User | null; close: () => void}) {
  const [role, setRole] = useState<StaffRole>(user?.role ?? "viewer");
  const [error, action, busy] = useActionState(saveUser, "");
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return <dialog ref={ref} aria-labelledby="editor-heading" onCancel={e => {
    e.preventDefault();
    if (!busy) close();
  }}>
    <form action={action}>
      <h2 id="editor-heading">{user ? "編輯使用者" : "新增使用者"}</h2>
      <input name="revision" type="hidden" value={user?.revision ?? 0} />
      <label>Microsoft 公司信箱
        <input name="email" type="email" autoComplete="off" required maxLength={254}
          readOnly={!!user} defaultValue={user?.email} placeholder="name@pvcirconomy.com" />
      </label>
      <label>後台角色
        <select name="role" value={role} onChange={e => setRole(e.target.value as StaffRole)}>
          {Object.entries(roles).map(([key, info]) => !user && key === "denied" ? null :
            <option key={key} value={key}>{info.label}</option>)}
        </select>
      </label>
      <p aria-live="polite">{roles[role].description}</p>
      {role === "admin" && <label className="users-confirm">
        <input name="confirmAdmin" type="checkbox" value="yes" required /> 我確認要授予完整管理權限
      </label>}
      {error && <p role="alert">{error}</p>}
      <div className="pa-actions">
        <button type="button" disabled={busy} onClick={close}>取消</button>
        <button className="pa-primary" disabled={busy || role === user?.role}>
          {busy ? "儲存中…" : role === "denied" ? "停用後台權限" : "儲存權限"}
        </button>
      </div>
    </form>
  </dialog>;
}

export function Directory({users, current}: {users: User[]; current: string}) {
  const [editing, edit] = useState<User | null | undefined>(undefined);
  const [query, search] = useState("");
  const matches = users.filter(u => u.email.includes(query.trim().toLowerCase()));
  return <>
    <div className="users-tools">
      <input aria-label="搜尋公司信箱" type="search" placeholder="搜尋公司信箱" value={query} onChange={e => search(e.target.value)} />
      <button className="pa-primary" onClick={() => edit(null)}>新增使用者</button>
    </div>
    <div className="users-head" aria-hidden="true"><span>Microsoft 公司信箱</span><span>後台角色</span><span>操作</span></div>
    <ul aria-label="後台使用者">
      {matches.map(u => <li className="users-row" key={u.email}>
        <span>{u.email}</span><span>{roles[u.role].label}</span>
        {u.email === current ? <small>目前帳號</small> :
          <button aria-label={`編輯 ${u.email}`} onClick={() => edit(u)}>編輯</button>}
      </li>)}
    </ul>
    {!matches.length && <p role="status">查無符合的公司信箱。</p>}
    {editing !== undefined && <Editor user={editing} close={() => edit(undefined)} />}
  </>;
}
