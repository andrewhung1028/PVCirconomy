import { localizedPublicPath, type OurSolutionLocale, type PublicSolutionMarket } from "./our-solution/market";

export const processPath = "/support/pv-circulator-process/";

export function processGuide(locale: OurSolutionLocale, market: PublicSolutionMarket) {
  const t = (en: string, zh: string, ja: string) => locale === "zh-TW" ? zh : locale === "ja-JP" ? ja : en;
  const audience = t("Support", "支援中心", "サポート");
  const standard = t("Standard line", "標準產線", "標準ライン");
  const plus = t("PLUS module", "PLUS 擴充模組", "PLUS 拡張モジュール");
  return {
    audience,
    title: t("PV Circulator recycling process", "PV Circulator 製程介紹", "PV Circulator のリサイクル工程"),
    summary: t(
      "See how panel construction and damage affect the recycling process and the materials you can recover.",
      "從太陽能板的結構與破損狀況，了解適用的處理流程與可回收的材料。",
      "パネルの構造や破損の状態に応じて、処理工程と回収できる素材がどう変わるかを紹介します。"),
    read: t("Read online", "線上閱讀", "オンラインで読む"),
    download: t("Download PDF", "下載 PDF", "PDF をダウンロード"),
    href: localizedPublicPath(locale, processPath) + "?market=" + market,
    pdf: "/documents/PV-Circulator-Process-" + locale + ".pdf",
    support: localizedPublicPath(locale, "/support/") + "?market=" + market,
    keywords: "PV Circulator PLUS recycling process flow panel module broken double glass glass-glass backsheet standard line materials diagram guide PDF 製程 介紹 流程 流程圖 回收材料 太陽能板 板型 單玻 雙玻 破損 破片 電池粉 銀 銅帶 玻璃 背板 EVA リサイクル 工程 パネル 両面ガラス 破損 素材 回収",
    lead: t(
      "PV Circulator separates intact glass-backsheet panels layer by layer to recover the front glass in one piece. Broken panels and glass-glass panels follow a different route through PLUS.",
      "完整的單玻太陽能板可逐層分離，保留整片正面玻璃。破損的單玻板和雙玻板則轉入 PLUS 擴充模組，經破碎與分選回收材料。",
      "裏面にバックシートを使う破損のないパネルは、層ごとに分離し、表面ガラスを一枚のまま回収します。破損したパネルや両面ガラスパネルは、PLUS 拡張モジュールで破砕・選別します。"),
    layers: [
      t("Front glass", "正面玻璃", "表面ガラス"),
      t("EVA film", "EVA 封裝層", "EVA 封止材"),
      t("Cells & ribbon", "電池片與銅帶", "セルと銅リボン"),
      t("Backsheet", "背板", "バックシート"),
    ],
    layerCaption: t("Layers of a glass-backsheet panel", "單玻太陽能板的分層結構", "バックシート型パネルの層構成"),
    startTitle: t("Preparing the panels", "進料與前處理", "受け入れと前処理"),
    start: t(
      "We check the panel type and condition on arrival. We then cut the cables. The junction box can be removed during preparation or automatically on the Premium line. The line measures and identifies each panel, then removes the aluminum frame.",
      "進料前先檢查板型與破損情況，並剪除線纜。接線盒可在前處理時拆除，Premium 產線也可自動拆除接線盒。進料後，產線逐片量測、辨識，再拆下鋁框。",
      "受け入れ時にパネルの種類と破損の有無を確認し、ケーブルを切断します。接続箱は前処理で取り外すか、Premium のライン上で自動的に取り外します。投入後はパネルを一枚ずつ測定・識別し、アルミフレームを外します。"),
    early: t("Collected separately", "分開回收", "分別回収"),
    earlyItems: t("Junction boxes, cables, aluminum frames and removed backsheets.", "接線盒與線纜、鋁框，以及後續拆下的背板。", "接続箱とケーブル、アルミフレーム、後の工程で剥がしたバックシート。"),
    routesTitle: t("Which route does each panel follow?", "不同板型怎麼處理？", "パネルごとの処理方法"),
    columns: [t("Panel type", "板型", "パネルの種類"), t("After frame removal", "拆框後的處理", "フレームを外した後の工程"), t("Processing route", "處理路徑", "処理ライン")],
    rows: [
      [t("Intact glass-backsheet", "完整單玻板", "破損のないバックシート型"),
       t("Remove the backsheet, then separate the cells and EVA from the glass.", "先剝離背板，再將電池片與 EVA 封裝層從玻璃上分離。", "バックシートを剥がし、ガラスからセルと EVA 封止材を分離します。"), standard],
      [t("Broken glass-backsheet", "破損單玻板", "破損したバックシート型"),
       t("Remove the backsheet before transferring the fragments to PLUS.", "先剝離背板，再將破片送入 PLUS。", "バックシートを剥がし、破片を PLUS に送ります。"), plus],
      [t("Glass-glass", "雙玻板", "両面ガラス型"),
       t("Glass covers both sides, so the panel goes straight to PLUS.", "正反兩面都是玻璃，拆框後直接送入 PLUS。", "両面がガラスのため、そのまま PLUS に送ります。"), plus],
    ],
    scope: t(
      "These routes cover crystalline silicon panels. Confirm the panel type and equipment configuration with our team before processing.",
      "以上流程適用於晶矽太陽能板。處理前，請與我們確認板型與設備配置。",
      "対象は結晶シリコン系パネルです。処理前にパネルの種類と設備構成を当社にご確認ください。"),
    outputsTitle: t("Recovered materials", "可回收的材料", "回収できる素材"),
    lines: [
      {
        id: "standard", title: standard,
        text: t(
          "After separation, the line cleans the glass and sorts the remaining material into cell powder and a mix of EVA and copper ribbon.",
          "逐層分離後，產線清潔玻璃，再將剩餘材料分成含銀電池粉，以及混有銅帶的 EVA。",
          "層ごとに分離した後、ガラスを清掃し、残りを銀を含むセル粉末と、EVA と銅リボンの混合物に分けます。"),
        photo: "pvc-material-cells.webp",
        caption: t("Silver-bearing cell powder", "含銀電池粉", "銀を含むセル粉末"),
        items: [
          [t("Intact glass", "整片玻璃", "板状ガラス"), t("The cleaned sheet goes to glass recycling.", "清潔後的玻璃保留整片形態，送往玻璃回收端。", "一枚のまま回収したガラスをガラスリサイクル事業者に引き渡します。")],
          [t("Cell powder", "電池粉", "セル粉末"), t("The powder contains silver and silicon. A downstream refiner can recover the silver.", "電池粉含有銀與矽，後續可交由精煉端提取銀。", "銀とシリコンを含む粉末です。後工程で精錬して銀を回収できます。")],
          [t("EVA and copper ribbon", "EVA 與銅帶混合料", "EVA と銅リボンの混合物"), t("The mixture can be sold together or sent to PLUS for further separation.", "可直接以混合料出售，或送入 PLUS 進一步分選。", "混合物のまま販売するか、PLUS でさらに選別できます。")],
        ],
      },
      {
        id: "plus", title: plus,
        text: t(
          "PLUS crushes and sorts broken and glass-glass panels. All materials recovered through PLUS are secondary grade and are kept in separate lots.",
          "PLUS 將破損單玻板與雙玻板破碎、分選。回收物均為次級料，依種類分批存放。",
          "PLUS は破損したバックシート型パネルと両面ガラスパネルを破砕・選別します。回収物はすべて二次グレードで、種類ごとにロットを分けて保管します。"),
        photo: "pvc-plus-coarse.webp",
        caption: t("Glass cullet", "玻璃碎料", "ガラスカレット"),
        items: [
          [t("Glass cullet and glass fines", "玻璃碎料與玻璃細粉", "ガラスカレットとガラス微粉"), t("Sorting separates larger glass fragments from finer glass particles.", "依顆粒大小，分開收集玻璃碎料與玻璃細粉。", "ガラスを粒の大きさで分け、カレットと微粉を別々に回収します。")],
          [t("Silver-bearing fines", "含銀細粉", "銀を含む微粉"), t("The glass and silicon fines that contain silver are collected separately.", "含銀的玻璃與矽混合細粉，會與玻璃細粉分開回收。", "銀を含むガラスとシリコンの混合微粉を、ガラス微粉とは別に回収します。")],
          [t("Copper ribbon and EVA", "銅帶與 EVA", "銅リボンと EVA"), t("PLUS separates the copper ribbon from the EVA so each can be collected on its own.", "經分選後，銅帶與 EVA 封裝材料可各自回收。", "銅リボンと EVA 封止材を分離し、それぞれ回収します。")],
        ],
      },
    ],
    ask: t("Ask about your panels", "洽詢適用板型", "対応パネルについて相談する"),
    contact: localizedPublicPath(locale, "/support/") + "?market=" + market + "#contact",
  };
}
export type ProcessGuide = ReturnType<typeof processGuide>;
