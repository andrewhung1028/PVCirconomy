export const metadata = {
  title: "Cookie Policy | PV Circonomy",
  description: "Cookies, browser storage, analytics and how to manage your settings.",
};

export default function CookiePolicy() {
  return <>
    <h1>Cookie Policy</h1>
    <time dateTime="2026-12-12">Last updated December 12, 2026</time>
    <p>Cookies are small records your browser sends back to a site. Local storage and session storage keep information in the browser for use by page features. Which entries you see depends on the features you use.</p>
    <h2>Sign-in and preferences</h2>
    <p><code>pv_google_state</code> and <code>pv_microsoft_state</code> help verify a sign-in request and expire within 10 minutes.</p>
    <p><code>pv_customer_session</code> and <code>pv_staff_session</code> keep authorized customers and staff signed in for up to 8 hours.</p>
    <p><code>pv_public_preference</code> remembers language and market choices for up to one year.</p>
    <h2>Browser storage</h2>
    <p>If you choose to remember your equipment inquiry contact details, <code>pv-equipment-inquiry-contact-v1</code> keeps them in local storage across visits. Clear the option or delete site data to remove the saved details. Avoid this option on shared devices.</p>
    <p>Entries beginning with <code>pv-inquiry-contact:</code> can transfer contact information from the business case calculator to an inquiry for up to 30 minutes. <code>pv-delivery-quotation</code> helps carry a quotation into delivery planning. Session storage normally clears when you close the tab.</p>
    <p>Site preview settings may be saved locally under <code>pvcirconomy:site-settings:v1</code> until cleared.</p>
    <h2>Analytics and external sites</h2>
    <p>We use <a href="https://vercel.com/docs/analytics/privacy-policy">Vercel Web Analytics</a> for cookieless traffic measurement. We remove query strings and fragments from page URLs sent to analytics. Services you visit through external links have their own privacy and cookie settings.</p>
    <h2>Manage your choices</h2>
    <p>Use your browser’s privacy settings to block cookies or remove stored data for this site. You may need to sign in again, reselect a market or re-enter form details. For requests about information already submitted, see our <a href="/privacy-policy/">Privacy Policy</a>.</p>
  </>;
}
