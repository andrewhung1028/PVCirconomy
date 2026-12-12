'use client';
import { FormEvent, useEffect, useState } from 'react';
import { Shell } from '../components/marketing';
import { defaultSettings, readSettings, safeHref, saveSettings, SiteSettings, siteHref } from '../components/site-settings';
export default function Settings() {
  const [values, setValues] = useState<SiteSettings>(defaultSettings); const [status, setStatus] = useState('');
  useEffect(() => setValues(readSettings()), []);
  function update<K extends keyof SiteSettings>(key: K, value: SiteSettings[K]) { setValues(v => ({ ...v, [key]: value })); setStatus(''); }
  function submit(e: FormEvent) { e.preventDefault(); if (!safeHref(values.announcementHref)) { setStatus('Enter a site path (such as /shop) or a valid HTTPS URL.'); return; } try { saveSettings(values); setStatus('Saved. Your settings are now applied to this browser preview.'); } catch { setStatus('Unable to save settings. Check your browser storage and privacy settings.'); } }
  function reset() { setValues({ ...defaultSettings }); setStatus('Defaults loaded. Select Save settings to apply them.'); }
  return <Shell><section className="pc-settings pc-wrap" lang="en"><p className="pc-eyebrow">SYSTEM SETTINGS / WEBSITE PREVIEW</p><h1>System settings</h1><p className="pc-settings-intro">Manage the announcement and support entry. Preview settings persist in this browser after a reload. They do not sync across devices or update the production configuration.</p><form onSubmit={submit} className="pc-settings-form"><fieldset><legend>Announcement bar</legend><label className="pc-switch-row"><span><strong>Show announcement</strong><small>Display above the main navigation</small></span><input type="checkbox" checked={values.announcementEnabled} onChange={e => update('announcementEnabled', e.target.checked)}/></label><label>Announcement text <input value={values.announcementText} maxLength={140} required onChange={e => update('announcementText', e.target.value)}/><small>{values.announcementText.length} / 140</small></label><div className="pc-form-pair"><label>Link label<input value={values.announcementLinkText} maxLength={40} onChange={e => update('announcementLinkText', e.target.value)} placeholder="Leave blank to hide the link"/></label><label>Link URL<input value={values.announcementHref} required onChange={e => update('announcementHref', e.target.value)} placeholder="/shop?type=recycling"/></label></div><div className="pc-setting-preview"><span>Announcement preview {values.announcementEnabled ? '' : '(currently hidden)'}</span><div className="pc-announcement"><span>{values.announcementText}</span>{values.announcementLinkText && <a href={siteHref(safeHref(values.announcementHref) || '/shop?type=recycling')}>{values.announcementLinkText} ↗</a>}</div></div></fieldset><fieldset><legend>AI Support</legend><label className="pc-switch-row"><span><strong>Show support bar</strong><small>Provide support guidance and a recycling booking link</small></span><input type="checkbox" checked={values.assistantEnabled} onChange={e => update('assistantEnabled', e.target.checked)}/></label><AssistantStatus /></fieldset><div className="pc-actions"><button type="submit" className="pc-button">Save settings</button><button type="button" className="pc-button pc-button-secondary" onClick={reset}>Restore defaults</button></div><p className="pc-settings-status" role="status">{status}</p></form></section></Shell>;
}

function AssistantStatus() {
  const [status, setStatus] = useState("Checking…");
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/assistant/", { cache: "no-store", signal: controller.signal })
      .then(response => response.ok ? response.json() : null)
      .then(data => {
        if (typeof data?.enabled !== "boolean") throw new Error();
        setStatus(data.enabled ? "Configured" : "Not connected");
      })
      .catch(() => {
        if (!controller.signal.aborted) setStatus("Status unavailable");
      });
    return () => controller.abort();
  }, []);

  return <>
    <div className="pc-connection-state" role="status">
      <span className="pc-connection-dot" />OpenAI API: {status}
    </div>
    <p className="pc-fine">
      This status reflects the server configuration. It does not test live responses.
      When AI is unavailable, the website guide uses local rules.
      The preview switch controls visibility only. Do not enter API keys here.
    </p>
  </>;
}
