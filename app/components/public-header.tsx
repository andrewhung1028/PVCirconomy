"use client";

import { businessCaseHref, marketNames, localizedPublicPath, ourSolutionLocales, publicSolutionMarkets, solutionHref, type OurSolutionLocale, type PublicSolutionMarket } from "../../lib/our-solution/market";
import { rememberPublicPreference } from "../../lib/our-solution/public-preference";

const languageNames = { "en-US": "English", "ja-JP": "日本語", "zh-TW": "繁體中文" };

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AssistantBar, PanelClose } from "./site-utilities";
import "./review-home.css";

type HeaderPanel = "account" | "region" | "navigation" | "equipment" | "company";
type HomeSection = "recycling" | "pricing" | "delivery" | "traceability";

const aboutTopic = {
  href: "/about-us/",
  title: "About us",
  paragraphs: [
    "PV Circonomy grew out of a research team at National University of Tainan.",
    "Learn how our work in solar panel recycling began and why we believe recovering valuable materials can accelerate the transition to renewable energy.",
  ],
};

const equipmentCopy = {
  "en-US": {
    solution: ["Our Solution", "See how owners pay less, recyclers earn more, and recovered materials stay in circulation.", "Follow a retired panel from pickup to its next use. Find out what owners, recyclers, material users and communities gain at each step."],
    businesscase: ["Business Case", "Model the economics of a PV recycling line for your region: processing fee, material revenue, operating cost and annual EBITDA for PV Circulator, shredding and thermal-processing routes.", "Results are estimates based on published operating assumptions; you can request a follow-up after running your case."],
    circulator: ["PV Circulator", "Automated, layer-by-layer PV recycling for cleaner material streams, lower downstream processing and more value from each panel.", "Explore performance, output quality, feedstock, configurations and facility-planning specifications."],
    upcycling: ["Upcycling", "Explore the next use of materials recovered from end-of-life solar panels.", "Material specifications, available applications and supporting evidence will be added after confirmation."],
    easycycle: ["EasyCycle", "EasyCycle brings your recycling records and environmental data together to support project closeout, reporting and sustainability communications."],
  },
  "ja-JP": {
    solution: ["ソリューション", "パネル所有者の負担を抑え、リサイクル事業者の収益を高めながら、回収材料を循環させる仕組みをご紹介します。", "今後増加する使用済みパネルへの対応から、PV Circulator、材料のアップサイクル、EasyCycle まで。太陽光パネルの資源循環にどう関われるかをご覧ください。"],
    businesscase: ["事業収支の試算", "地域の条件に合わせて太陽光パネルのリサイクル事業を試算できます。PV Circulator、破砕法、熱処理法の処理料金、材料売却収入、運営費、年間 EBITDA を比較できます。", "結果は公開されている運転条件に基づく試算です。試算後に個別相談をお申し込みいただけます。"],
    circulator: ["PV Circulator", "太陽光パネルを層ごとに自動で分離します。回収材料への異物混入を抑え、後工程の負担を減らし、パネル1枚当たりの回収価値を高めます。", "処理性能、回収物の品質、処理対象、設備構成、設置計画に必要な仕様をご確認ください。"],
    upcycling: ["アップサイクル", "使用済み太陽光パネルから回収した材料の新たな用途をご紹介します。", "材料の仕様、利用可能な用途、裏付け資料は確認後に掲載します。"],
    easycycle: ["EasyCycle", "EasyCycle は、リサイクル記録と環境データを一元管理し、プロジェクトの完了手続き、各種報告、サステナビリティに関する情報開示を支援します。"],
  },
  "zh-TW": {
    solution: ["解決方案", "降低面板所有者的負擔，提高回收業者收益，並讓回收材料持續循環。"],
    businesscase: ["營運試算", "依營運地區比較處理費、材料收入、營運成本及年度 EBITDA。"],
    circulator: ["PV Circulator", "逐層自動分離太陽能板，回收乾淨材料並減少後續處理。"],
    upcycling: ["材料再利用", "探索使用後太陽能板回收材料的新用途。"],
    easycycle: ["EasyCycle", "整合回收紀錄與環境資料，支援專案結案與永續揭露。"],
  },
};

function Mark() {
  return (
    <img
      className="pv-brand-mark"
      width="48"
      height="24"
      src="/images/pv-infinity.svg"
      alt=""
      aria-hidden="true"
    />
  );
}

function Arrow() {
  return (
    <svg width="20" height="16" viewBox="0 0 24 20" fill="none" aria-hidden="true">
      <path d="M1 10h21M14 2l8 8-8 8" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

function HeaderIcon({ kind }: { kind: "support" | "region" | "account" }) {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="9" />
    {kind === "support" && <><path d="M9.5 9a2.5 2.5 0 1 1 4 2c-1 .7-1.5 1.2-1.5 2.5" /><path d="M12 16.5h.01" /></>}
    {kind === "region" && <><ellipse cx="12" cy="12" rx="4" ry="9" /><path d="M3.5 9h17m-17 6h17" /></>}
    {kind === "account" && <><circle cx="12" cy="9" r="2.8" /><path d="M6.7 19c.6-2.8 2.4-4.3 5.3-4.3s4.7 1.5 5.3 4.3" /></>}
  </svg>;
}

export function PublicHeader({
  solid = false,
  onHomeJump,
  assistant = true,
  assistantInlineLinks = false,
  assistantTechnologyAnchor = "#technology",
  locale = "en-US",
  solutionMarket,
  languagePath,
  languageQuery = "",
  disableRecycling = false,
}: {
  solid?: boolean;
  onHomeJump?: (section: HomeSection) => void;
  assistant?: boolean;
  assistantInlineLinks?: boolean;
  assistantTechnologyAnchor?: string;
  locale?: OurSolutionLocale;
  solutionMarket?: PublicSolutionMarket;
  languageHref?: string;
  languagePath?: `/${string}`;
  languageQuery?: string;
  disableRecycling?: boolean;
  showMarketPicker?: boolean;
  marketPath?: "/solutions/" | "/business-case/";
}) {
  const isJapanese = locale === "ja-JP";
  const isChinese = locale === "zh-TW";
  const label = (english: string, japanese: string, chinese: string) => isChinese ? chinese : isJapanese ? japanese : english;
  const recyclingLabel = label("Recycling", "リサイクル", "回收");
  const shopLabel = label("Shop", "ショップ", "商店");
  const shopUnavailable = label("Coming soon", "準備中", "準備中");
  const recyclingUnavailable = label("Unavailable in this market", "この市場ではご利用いただけません", "此市場尚未提供回收服務");
  const recyclingDisabled = (solutionMarket ?? (isJapanese ? "JP" : "US")) !== "US" || disableRecycling;
  const monthlyVolume = new URLSearchParams(languageQuery).get("panelsPerMonth");
  const volumeQuery = monthlyVolume && /^\d+$/.test(monthlyVolume) ? "&panelsPerMonth=" + monthlyVolume : "";
  const solutionLink = solutionMarket ? solutionHref(locale, solutionMarket) + volumeQuery : localizedPublicPath(locale, "/solutions/");
  const investorTopic = {
    href: localizedPublicPath(locale, "/investor/"),
    title: label("Investors", "投資家情報", "投資人專區"),
    paragraphs: [
      label("See how PV Circonomy earns revenue from recycling and equipment sales, and how material offtake can lead to repeat orders.", "リサイクルと設備販売による収益の仕組みと、回収材の買い取りが継続受注につながる理由をご紹介します。", "瞭解回收與設備銷售如何帶來營收，以及材料收購如何促成重複訂單。"),
      label("Explore our growth plans, review operating assumptions and request investor materials.", "成長計画や試算の前提をご確認いただき、投資家向け資料をご請求いただけます。", "查看成長計畫與營運假設，並索取投資人資料。"),
    ],
  };
  const homeHref = localizedPublicPath(locale, "/");
  const productPrefix = locale === "zh-TW" ? "/zh" : isJapanese ? "/ja" : "";
  const currentMarket = solutionMarket ?? (isJapanese ? "JP" : "US");
  const supportHref = `${localizedPublicPath(locale, "/support/")}?market=${currentMarket}`;
  const selectionHref = (language: OurSolutionLocale, market: PublicSolutionMarket) => {
    if (!languagePath) return solutionHref(language, market);
    const params = new URLSearchParams(languageQuery);
    if (market !== currentMarket) params.delete("region");
    params.set("market", market);
    return `${localizedPublicPath(language, languagePath)}?${params}`;
  };
  const [account, setAccount] = useState<{ email: string; name: string; role: string } | null>(null);
  const [googleReady, setGoogleReady] = useState(false);
  const [accountStatus, setAccountStatus] = useState("");
  const [panel, setPanel] = useState<HeaderPanel | null>(null);
  const navigationLabel = label("Site navigation", "サイトナビゲーション", "網站導覽");
  const companyLabel = label("Company", "会社情報", "公司資訊");
  const [solutionTitle, ...solutionParagraphs] = equipmentCopy[locale].solution;
  const [businessCaseTitle, ...businessCaseParagraphs] = isChinese && languagePath === "/pv-circulator/"
    ? ["營運試算", "依營運地區比較回收費、材料收入、營運成本及年度 EBITDA。"]
    : equipmentCopy[locale].businesscase;
  const companyTopics = [
    aboutTopic,
    { href: solutionLink, title: solutionTitle, paragraphs: solutionParagraphs },
    {
      href: solutionMarket ? businessCaseHref(locale, solutionMarket) + volumeQuery : `${productPrefix}/business-case/`,
      title: businessCaseTitle,
      paragraphs: businessCaseParagraphs,
    },
    investorTopic,
  ];
  const [companyIndex, setCompanyIndex] = useState(0);
  const companyTopic = companyTopics[companyIndex];
  const equipmentTopics = [
    ["circulator", `${productPrefix}/pv-circulator/${solutionMarket ? `?market=${solutionMarket}${volumeQuery}` : ""}`],
    ["upcycling", `${productPrefix}/material-upcycling/`],
    ["easycycle", `${productPrefix}/easycycle/`],
  ] as const;
  const [equipmentTopic, setEquipmentTopic] = useState<(typeof equipmentTopics)[number][0]>("circulator");
  const [equipmentTitle, ...equipmentParagraphs] = equipmentCopy[locale][equipmentTopic];
  const header = useRef<HTMLElement>(null);
  const panelOpener = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    fetch("/api/auth/session/", { cache: "no-store" })
      .then((response) => response.json())
      .then((data) => {
        setAccount(data.user);
        setGoogleReady(Boolean(data.googleConfigured));
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const closeOutside = (event: PointerEvent) => {
      if (!header.current?.contains(event.target as Node)) setPanel(null);
    };
    const mobile = window.matchMedia("(max-width: 760px)");
    const closeNavigation = () => setPanel(value => {
      if (mobile.matches && (value === "equipment" || value === "company")) return null;
      if (!mobile.matches && value === "navigation") return null;
      return value;
    });
    document.addEventListener("pointerdown", closeOutside);
    mobile.addEventListener("change", closeNavigation);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      mobile.removeEventListener("change", closeNavigation);
    };
  }, []);

  function togglePanel(name: HeaderPanel, opener: HTMLButtonElement) {
    panelOpener.current = opener;
    if (name === "company") setCompanyIndex(0);
    setPanel(value => value === name ? null : name);
  }

  function closeAll() {
    setPanel(null);
  }

  function dismissPanel() {
    closeAll();
    panelOpener.current?.focus();
  }

  function goHome(section: HomeSection) {
    closeAll();
    if (onHomeJump) onHomeJump(section);
  }

  async function logout() {
    try {
      const response = await fetch("/api/auth/logout/", { method: "POST" });
      if (!response.ok) throw new Error();
      location.reload();
    } catch {
      setAccountStatus(label("Sign out could not be completed. Please retry.", "ログアウトできませんでした。もう一度お試しください。", "登出未完成，請再試一次。"));
    }
  }

  return (
    <header
      ref={header}
      className={`pv-header${solid ? " pv-header-solid" : ""}`}
      onKeyDown={(event) => {
        if (panel && event.key === "Escape") dismissPanel();
      }}
    >
      <Link
        href={homeHref}
        className="pv-brand"
        onClick={closeAll}
        aria-label={label("PV Circonomy home", "PV Circonomy 日本語サイト", "PV Circonomy 繁體中文")}
        onNavigate={() => {
          if (window.location.pathname === homeHref) window.scrollTo({ top: 0 });
        }}
      >
        <Mark />
        <span>PV Circonomy</span>
      </Link>

      <div className="pv-header-right">
        <nav className="pv-topnav" aria-label={label("Company navigation", "サイトナビゲーション", "網站導覽")}>
          {recyclingDisabled ? (
            <button type="button" className="pv-nav-disabled" disabled title={recyclingUnavailable}>
              {recyclingLabel}
            </button>
          ) : <Link
            href="/recycling/"
            onClick={(event) => {
              if (!onHomeJump) return;
              event.preventDefault();
              goHome("recycling");
            }}
          >
            {recyclingLabel}
          </Link>}
          <button
            type="button"
            aria-expanded={panel === "equipment"}
            aria-controls="pv-company-panel"
            onClick={event => togglePanel("equipment", event.currentTarget)}
          >
            PV Circulator
          </button>
          <button
            type="button"
            aria-expanded={panel === "company"}
            aria-controls="pv-company-panel"
            onClick={event => togglePanel("company", event.currentTarget)}
          >
            {companyLabel}
          </button>
          <button type="button" className="pv-nav-disabled" disabled title={shopUnavailable}>{shopLabel}</button>
        </nav>
        <div className="pv-header-tools">
        {assistant && <AssistantBar inlineLinks={assistantInlineLinks} technologyAnchor={assistantTechnologyAnchor} onOpen={closeAll} actionLabel={label("AI assistant", "AI アシスタント", "AI 助手")} />}
        <Link className="pv-icon-button" href={supportHref} title={label("Support", "サポート", "支援中心")} aria-label={label("Support", "サポート", "支援中心")} onClick={closeAll}>
          <HeaderIcon kind="support" />
        </Link>
        <button type="button" className="pv-icon-button" title={label("Language and market", "言語と市場", "語言與市場")}
          aria-label={label("Language and market", "言語と市場", "語言與市場")} aria-controls="pv-region-panel" aria-expanded={panel === "region"}
          onClick={event => togglePanel("region", event.currentTarget)}>
          <HeaderIcon kind="region" />
        </button>
        <button
          className="pv-menu pv-icon-button"
          title={label("Account", "アカウント", "帳戶")}
          type="button"
          aria-expanded={panel === "account"}
          aria-controls="pv-account-menu"
          onClick={event => togglePanel("account", event.currentTarget)}
        >
          <HeaderIcon kind="account" />
          <span className="pv-icon-label">
            {panel === "account" ? label("Close account menu", "アカウントを閉じる", "關閉帳戶選單") : label("Open account menu", "アカウントを開く", "開啟帳戶選單")}
          </span>
        </button>
        <button
          type="button"
          className="pv-navigation-toggle"
          aria-label={navigationLabel}
          aria-expanded={panel === "navigation"}
          aria-controls="pv-mobile-menu"
          onClick={event => togglePanel("navigation", event.currentTarget)}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <path d={panel === "navigation" ? "M5 5l14 14M19 5 5 19" : "M2 5h20M2 12h20M2 19h20"} />
          </svg>
        </button>
        </div>
      </div>

      {panel === "navigation" && (
        <>
          <button
            type="button"
            className="pv-navigation-backdrop"
            aria-label={label("Close navigation", "メニューを閉じる", "關閉網站導覽")}
            tabIndex={-1}
            onClick={dismissPanel}
          />
          <nav id="pv-mobile-menu" className="pv-header-panel pv-mobile-nav" aria-label={navigationLabel}>
            {recyclingDisabled ? (
              <button type="button" className="pv-nav-disabled" disabled>
                {recyclingLabel} <small>{recyclingUnavailable}</small>
              </button>
            ) : (
              <Link href="/recycling/" onClick={closeAll}>{recyclingLabel}</Link>
            )}
            <details>
              <summary>PV Circulator</summary>
              {equipmentTopics.map(([id, href]) => (
                <Link key={id} href={href} onClick={closeAll}>{equipmentCopy[locale][id][0]}</Link>
              ))}
            </details>
            <details>
              <summary>{companyLabel}</summary>
              {companyTopics.map(({ href, title }) => (
                <Link key={href} href={href} onClick={closeAll}>{title}</Link>
              ))}
            </details>
            <button type="button" className="pv-nav-disabled" disabled>{shopLabel} <small>{shopUnavailable}</small></button>
          </nav>
        </>
      )}

      {panel === "region" && <div id="pv-region-panel" className="pv-header-panel pv-region-panel">
        <PanelClose label={label("Close language and market menu", "言語と市場のメニューを閉じる", "關閉語言與市場選單")} onClose={dismissPanel} />
        <nav aria-label={label("Language", "言語", "語言")}>
          <h2>{label("Language", "言語", "語言")}</h2>
          {ourSolutionLocales.map(language => <Link key={language}
            href={selectionHref(language, currentMarket)} hrefLang={language}
            aria-current={language === locale ? "true" : undefined} onClick={() => { rememberPublicPreference(language, currentMarket); closeAll(); }}>{languageNames[language]}</Link>)}
        </nav>
        <nav aria-label={label("Market", "市場", "市場")}>
          <h2>{label("Market", "市場", "市場")}</h2>
          {publicSolutionMarkets.map(market => <Link key={market}
            href={selectionHref(locale, market)}
            aria-current={market === currentMarket ? "true" : undefined} onClick={() => { rememberPublicPreference(locale, market); closeAll(); }}>{marketNames[locale][market]}</Link>)}
        </nav>
      </div>}

      {(panel === "equipment" || panel === "company") && (
        <div id="pv-company-panel" className="pv-header-panel is-equipment">
          <PanelClose
            label={panel === "equipment"
              ? label("Close PV Circulator information", "PV Circulator の情報を閉じる", "關閉 PV Circulator 資訊")
              : label("Close company information", "会社情報を閉じる", "關閉公司資訊")}
            onClose={dismissPanel}
          />
          {panel === "equipment" ? (
            <>
              <nav className="pv-company-topics" aria-label={label("PV Circulator information", "PV Circulator の関連情報", "PV Circulator 相關資訊")}>
                {equipmentTopics.map(([id, href]) => (
                  <Link
                    key={id}
                    href={href}
                    data-preview-active={equipmentTopic === id}
                    onMouseEnter={() => setEquipmentTopic(id)}
                    onFocus={() => setEquipmentTopic(id)}
                    onClick={closeAll}
                  >
                    {equipmentCopy[locale][id][0]}
                  </Link>
                ))}
              </nav>
              <div className="pv-company-content" aria-live="polite">
                <h2>{equipmentTitle}</h2>
                {equipmentParagraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
              </div>
            </>
          ) : (
            <>
              <nav className="pv-company-topics" aria-label={label("Company information", "会社情報", "公司資訊")}>
                {companyTopics.map((topic, index) => (
                  <Link
                    key={topic.href}
                    href={topic.href}
                    data-preview-active={companyTopic === topic}
                    onMouseEnter={() => setCompanyIndex(index)}
                    onFocus={() => setCompanyIndex(index)}
                    onClick={closeAll}
                  >
                    {topic.title}
                    {topic === investorTopic && (
                      <svg width="16" height="14" viewBox="0 0 16 14" aria-hidden="true">
                        <path d="M4 12 14 2M5 2h9v9" fill="none" stroke="currentColor" strokeWidth="1.5" />
                      </svg>
                    )}
                  </Link>
                ))}
              </nav>
              <div className="pv-company-content" aria-live="polite">
                <h2>{companyTopic.title}</h2>
                {companyTopic.paragraphs.map(text => <p key={text}>{text}</p>)}
              </div>
            </>
          )}
        </div>
      )}

      {panel === "account" && (
        <div id="pv-account-menu" className="pv-header-panel pv-account-panel">
          <PanelClose label={label("Close account panel", "アカウントパネルを閉じる", "關閉帳戶面板")} onClose={dismissPanel} />
          <h2>{label("Account", "アカウント", "帳戶")}</h2>
          {account ? (
            <>
              <p>{account.name}<br />{account.email}</p>
              {account.role === "staff" && <Link className="pv-button" href="/admin/orders/">{label("Company dashboard", "管理画面", "管理後台")} <Arrow /></Link>}
              <button className="pv-text-button" type="button" onClick={logout}>{label("Sign out", "ログアウト", "登出")}</button>
            </>
          ) : (
            <>
              <p>{label("Log in or sign up to use your details for quotations and delivery.", "お見積もりや配送に登録情報を使用するには、ログインまたは新規登録してください。", "登入或註冊後，可在報價與配送時使用已保存的資料。")}</p>
              {googleReady ? (
                <a className="pv-button" href="/api/auth/google/login/">{label("Continue with Google", "Google で続行", "使用 Google 繼續")} <Arrow /></a>
              ) : (
                <>
                  <button className="pv-button" type="button" disabled>{label("Continue with Google", "Google で続行", "使用 Google 繼續")}</button>
                  <p className="pv-note">{label("Google sign-up will be available once setup is complete. You can still get a quotation without an account.", "設定が完了すると Google で登録できるようになります。お見積もりはアカウントなしでもご利用いただけます。", "Google 註冊功能準備中。目前可直接試算報價。")}</p>
                </>
              )}
              <p className="pv-note">{label("New here? Your first Google sign-in creates your account.", "初めて Google でログインすると、アカウントが作成されます。", "首次以 Google 登入時會自動建立帳戶。")}</p>
              <a className="pv-text-button" href="/api/auth/microsoft/login/">{label("Log in with Microsoft", "Microsoft でログイン", "使用 Microsoft 登入")}</a>
            </>
          )}
          {accountStatus && <p role="status">{accountStatus}</p>}
        </div>
      )}
    </header>
  );
}
