"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import type { StaffRole } from "../../../../server/auth/roles";
import { saveUser } from "./actions";
import { roles } from "./roles";

type User = {email: string; role: StaffRole; simulator: boolean; revision: number};
type Edit = {user: User | null; simulatorOnly?: false} | {user: User; simulatorOnly: true};

function Editor({user, simulatorOnly, close}: Edit & {close: () => void}) {
  const [email, setEmail] = useState(user?.email ?? "");
  const [role, setRole] = useState<StaffRole>(user?.role ?? "denied");
  const [simulator, setSimulator] = useState(simulatorOnly ? !user.simulator : user?.simulator ?? false);
  const [error, action, busy] = useActionState(saveUser, "");
  const ref = useRef<HTMLDialogElement>(null);
  const unchanged = user ? role === user.role && simulator === user.simulator : role === "denied" && !simulator;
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
      <h2 id="editor-heading">{simulatorOnly ? "變更模擬器權限" : user ? "編輯使用者" : "新增使用者"}</h2>
      <input name="permissionsVersion" type="hidden" value="2" />
      <input name="revision" type="hidden" value={user?.revision ?? 0} />
      <label>Microsoft 公司信箱
        <input name="email" type="email" autoComplete="off" required maxLength={254}
          readOnly={!!user} value={email} onChange={e => setEmail(e.target.value)} placeholder="name@pvcirconomy.com" />
      </label>
      {simulatorOnly ? <>
        <input name="role" type="hidden" value={user.role} />
        <p>後台角色維持「{roles[user.role].label}」。</p>
      </> : <>
        <label>後台角色
          <select name="role" value={role} onChange={e => setRole(e.target.value as StaffRole)}>
            {Object.entries(roles).map(([key, info]) =>
              <option key={key} value={key}>{info.label}</option>)}
          </select>
        </label>
        <p aria-live="polite">{roles[role].description}</p>
        {role === "admin" && user?.role !== "admin" && <label className="users-confirm">
          <input name="confirmAdmin" type="checkbox" value="yes" required /> 我確認要授予完整管理權限
        </label>}
      </>}
      <label className="users-simulator">
        <input type="checkbox" name="simulator" value="yes" checked={simulator}
          onChange={e => setSimulator(e.target.checked)} />
        允許登入 PV Circulator 模擬器
      </label>
      {!user && unchanged && <p>若只需使用模擬器，勾選上方選項即可。</p>}
      {error && <p role="alert">{error}</p>}
      <div className="pa-actions">
        <button type="button" disabled={busy} onClick={close}>取消</button>
        <button className="pa-primary" disabled={busy || unchanged}>
          {busy ? "儲存中…" : "儲存權限"}
        </button>
      </div>
    </form>
  </dialog>;
}

export function Directory({users, current}: {users: User[]; current: string}) {
  const [editing, edit] = useState<Edit>();
  const [query, search] = useState("");
  const matches = users.filter(u => u.email.includes(query.trim().toLowerCase()));
  return <>
    <div className="users-tools">
      <input aria-label="搜尋公司信箱" type="search" placeholder="搜尋公司信箱" value={query} onChange={e => search(e.target.value)} />
      <button className="pa-primary" onClick={() => edit({user:null})}>新增使用者</button>
    </div>
    <div className="users-head" aria-hidden="true"><span>Microsoft 公司信箱</span><span>後台角色</span><span>模擬器</span><span>操作</span></div>
    <ul aria-label="後台使用者">
      {matches.map(u => <li className="users-row" key={u.email}>
        <span>{u.email}</span><span>{roles[u.role].label}</span>
        <label className="users-toggle">
          <input type="checkbox" aria-label={`模擬器 ${u.email}`} checked={u.simulator} aria-haspopup="dialog"
            onChange={() => edit({user:u, simulatorOnly:true})} />
          <span>模擬器</span>
        </label>
        {u.email === current ? <small>目前帳號</small> :
          <button aria-label={`編輯 ${u.email}`} onClick={() => edit({user:u})}>編輯</button>}
      </li>)}
    </ul>
    {!matches.length && <p role="status">查無符合的公司信箱。</p>}
    {editing && <Editor {...editing} close={() => edit(undefined)} />}
  </>;
}
