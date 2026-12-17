import type { OurSolutionLocale, PublicSolutionMarket } from "./our-solution/market";
import { processGuideEntry } from "./process-guide-entry";
import { defaultEquipmentQuantitative } from "./equipment-quantitative";
import { defaultEquipmentConfigurations, equipmentConfigurationLabels, equipmentFootprint, equipmentVariants } from "./equipment-configurations";

export const guidePageCount = 6;

// The PLUS side view (pvc_specs_pluss.png) shows three sections. Plan for
// that illustrated configuration without changing the site-wide catalog.
const plusSectionsMm = [2800, 1659.5, 2767.5];
const plusLengthMm = plusSectionsMm.reduce((sum, length) => sum + length, 0);

// Keep the PDF and reader on the same published snapshot. Use the public
// specification page's operating zone, not a project-specific installation plan.
function planningModels(locale: OurSolutionLocale) {
  const { mou } = defaultEquipmentQuantitative;
  const area = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 });
  return equipmentVariants.map(key => {
    const base = defaultEquipmentConfigurations[key];
    const spec = key === "plus"
      ? { ...base, values: { ...base.values, "Equipment length": `${plusLengthMm} mm` } }
      : base;
    const footprint = equipmentFootprint(spec);
    if (!footprint) throw new Error(`Missing dimensions for ${key}`);
    const mm = [spec.values["Equipment length"], spec.values["Equipment width"], spec.values["Equipment height"]]
      .map(value => Number(value.replace(/,| mm/g, "")));
    return {
      key,
      label: equipmentConfigurationLabels[key],
      dimensions: mm.map(n => n / 1000).join(" × ") + " m",
      drawingSize: mm.map(n => area.format(n)).join(" × ") + " mm",
      footprint: area.format(footprint.equipmentArea) + " m²",
      operating: [footprint.operatingLength, footprint.operatingWidth].map(n => Number(n.toFixed(3))).join(" × ") + " m",
      area: area.format(footprint.operatingArea) + " m²",
      // FAQ p. 14 lists PLUS separately. Main-line nameplate totals match the published MOU.
      power: (key === "plus" ? spec.electrical.referenceRatedKw : mou[`${key}InstalledKw`]) + " kW",
      air: (key === "plus" ? 50 : mou.compressedAirLpm) + " L/min",
    };
  });
}

// Customer reference values from the PV Circulator FAQ, pp. 9–10 and 13–16.
// Use the product page's purity figure for intact glass only.
export function processGuide(locale: OurSolutionLocale, market: PublicSolutionMarket) {
  const t = (en: string, zh: string, ja: string) => locale === "zh-TW" ? zh : locale === "ja-JP" ? ja : en;
  const entry = processGuideEntry(locale, market);
  const { claims } = defaultEquipmentQuantitative;
  const purity = (n: number) => t(`Purity >${n}%`, `純度 >${n}%`, `純度 >${n}%`);
  return {
    ...entry,
    construction: t(
      "From front to back, a typical solar panel has a glass cover, an encapsulant layer, solar cells connected by copper ribbon, a second encapsulant layer and a rear cover. The diagrams show EVA as the encapsulant.",
      "太陽能板由正面往背面依序是正面玻璃、封裝層、以銅帶串接的電池片、另一層封裝材料，以及保護背面的背板或玻璃。圖中以 EVA 為封裝材料。",
      "太陽光パネルは表面から順に、ガラス、封止材、銅リボンでつないだセル、もう一層の封止材、背面を保護するシートまたはガラスで構成されます。図では封止材に EVA を用いた例を示しています。"),
    backsheetHistory: t(
      "Early single-glass panels often used a white TPT backsheet (Tedlar/PET/Tedlar). Later, manufacturers used rear glass so bifacial cells could also receive light from behind. Because rear glass can break during production and reduce yield, some newer designs use a transparent backsheet with PVF film instead.",
      "早期單玻板多採用白色 TPT 背板（Tedlar/PET/Tedlar）。後來為了讓雙面電池片也能從背面受光，部分廠商改用背面玻璃，形成雙玻結構。由於背面玻璃在生產過程中容易破損，造成較大的生產損耗，近年也有廠商改用含透明 PVF 薄膜的透光背板。",
      "初期の片面ガラス型には白い TPT バックシート（Tedlar/PET/Tedlar）が多く使われました。その後、両面受光セルの裏側にも光を届けるため、背面にもガラスを使う構造が普及しました。製造時のガラス破損による歩留まりの低下を抑えるため、近年は透明な PVF フィルムを使ったバックシートを採用する例もあります。"),
    lead: t(
      "PV Circulator separates intact glass-backsheet panels layer by layer. Basic and Premium recover the front glass in one piece. Broken panels and glass-glass panels follow a different route through PLUS.",
      "Basic 與 Premium 可逐層分離完整的單玻太陽能板，保留整片正面玻璃。破損的單玻板和雙玻板則轉入 PLUS 擴充模組，經破碎與分選回收材料。",
      "Basic と Premium は破損のないバックシート型パネルを層ごとに分離し、表面ガラスを一枚のまま回収します。破損したパネルや両面ガラスパネルは、PLUS 拡張モジュールで破砕・選別します。"),
    layers: [
      t("Front glass", "正面玻璃", "表面ガラス"),
      t("EVA film", "EVA 封裝層", "EVA 封止材"),
      t("Cells & ribbon", "電池片與銅帶", "セルと銅リボン"),
      t("Backsheet", "背板", "バックシート"),
    ],
    layerCaption: t("Layers of a solar panel", "太陽能板的分層結構", "太陽光パネルの層構成"),
    singleGlass: t("Single-glass panel", "單玻太陽能板", "片面ガラス型（バックシート型）"),
    doubleGlass: t("Glass-glass panel", "雙玻太陽能板", "両面ガラス型"),
    rearGlass: t("Rear glass", "背面玻璃", "背面ガラス"),
    // Inside PV Circulator, episodes 01–06, and PV Circulator FAQ pp. 3–4.
    // The concentration ratio is a mass balance, separate from the sample assay.
    principlesTitle: t("How PV Circulator separates the layers", "PV Circulator 的製程原理", "PV Circulator の分離原理"),
    // Inside PV Circulator 01/06 (LinkedIn 7536988144127168512) and the PV Circulator FAQ, pp. 3–5 and 15–18.
    localProcessing: t(
      "Solar panels installed around the same time along a distribution feeder often retire together. PV Circulator’s compact modules are quick to assemble and dismantle. Crews can move the equipment to each site or nearby collection point, saving customers the cost of hauling whole panels long distances.",
      "太陽光電案場常沿配電饋線建置。同一條饋線上同期併網的太陽能板，往往也會集中退役。PV Circulator 占地小，採用可快速拆裝的模組化設計。將設備移到案場或鄰近的集運點就近回收，可減少整片太陽能板的長途運輸，降低客戶的運輸成本。",
      "同じ配電線に同時期に接続された太陽光パネルは、撤去時期も重なりがちです。PV Circulator は省スペースで、短時間で組み立て・解体できるモジュール式です。設備を発電所や近くの集積所に移すことで、パネルを長距離輸送する費用を抑えられます。"),
    siteNeeds: t(
      "Dry separation requires no heating or process water, reducing energy use and reliance on site utilities. Separating the layers helps recover more material.",
      "常溫乾式製程無須加熱，也不用製程水，可降低能耗，減少對現場公用設施的依賴。逐層分離則有助於提高材料回收率。",
      "常温の乾式工程は加熱も工程用水も不要で、エネルギー消費と現場の用役設備への依存を抑えます。層ごとの分離で材料の回収率向上を図ります。"),
    // OECD ENV/CBC/MONO(2021)25, pp. 18–20. PVDF contains –CF₂–. PVF is excluded in Fig. 6.
    // https://one.oecd.org/document/ENV/CBC/MONO(2021)25/En/pdf
    // https://www.epa.gov/pfas/pfas-explained and PV Circulator FAQ p. 25 on backsheet handling.
    backsheetHandling: t(
      "Some backsheets contain PVDF, a persistent polymer that meets the OECD definition of PFAS. Collecting these backsheets separately helps prevent releases to the environment. Keeping them apart from the intact glass and other materials reduces the amount and cost of mixed waste treatment.",
      "部分背板含有聚偏二氟乙烯（PVDF）。依 OECD 定義，PVDF 屬於 PFAS，在環境中不易分解。單獨回收背板並保留整片玻璃，可避免含氟材料混入其他回收料。集中管理含氟背板有助於降低環境逸散風險，也能減少需要二次處理的混合料，降低處理成本。",
      "一部のバックシートに使われるポリフッ化ビニリデン（PVDF）は、OECD の定義で PFAS に該当し、環境中で分解されにくい物質です。バックシートを分別回収して管理し、ガラスを割らずに取り出すことで、環境への流出リスクを抑え、混合物の二次処理量と費用を減らせます。"),
    // Inside PV Circulator 03–04 and PV Circonomy’s LinkedIn post on silver recovery (7533226587782123520).
    recoveryValue: t(
      "Mechanical separation at room temperature in Basic and Premium helps preserve the chemical form of silver in the cell contacts. Silver concentrates in the silicon powder, so refiners process less material for the same amount of silver.",
      "Basic 與 Premium 在常溫下以機械方式分離各層，有助於保留電極中銀的原有化學形態。銀濃縮在矽粉中，精煉廠只需處理較少的物料就能提取等量的銀，讓回收更具經濟效益。",
      "Basic と Premium は常温で機械的に各層を分離し、セル電極の銀を元の化学形態で回収します。銀がシリコン粉末に濃縮され、同量の銀を得るために精錬する原料が減り、採算性が高まります。"),
    ambientTitle: t("Milling at room temperature", "常溫銑削", "常温での切削"),
    ambient: t(
      "PV Circulator mills intact single-glass panels layer by layer without chemicals. Airflow collects the material and removes heat so the EVA stays cool and does not stick to the tools.",
      "PV Circulator 以機械方式逐層銑削完整的單玻板，無須使用化學藥劑。內建氣流一邊收集銑下的材料，一邊帶走熱量，避免 EVA 受熱軟化後黏附刀具。",
      "PV Circulator は薬剤を使わず、破損のない片面ガラス型パネルを一層ずつ削ります。気流で切削くずを回収しながら熱を逃がし、EVA が軟化して刃物に付着するのを防ぎます。"),
    millingAlt: t("Milling heads removing the white backsheet", "銑削頭正在去除白色背板", "白いバックシートを削り取る切削ヘッド"),
    millingCaption: t("The first pass removes the white backsheet to expose the EVA.", "第一道銑削去除白色背板，露出下方的封裝層。", "最初の切削で白いバックシートを除去すると、下の封止材が現れます。"),
    separation: [
      [t("First pass", "第一道銑削", "一次切削"), t("Remove the backsheet", "單獨回收背板", "バックシートの単独回収"),
       t("The backsheet is typically a thermoplastic. The EVA that encapsulates the cells is a crosslinked thermoset. Milling off the backsheet first keeps the two plastics separate so each retains its value for reuse.",
         "背板通常為熱塑性材料，包覆電池片的 EVA 經交聯後則屬於熱固性材料。先單獨銑除背板，避免兩種塑膠混在一起，回收的物料才有再利用的經濟價值。",
         "バックシートは通常、熱可塑性樹脂で、セルを包む架橋 EVA は熱硬化性樹脂です。先にバックシートだけを削り取り、両者が混ざらないようにすることで、それぞれの再生原料としての価値を保ちます。")],
      [t("Second pass", "第二道銑削", "二次切削"), t("Separate cells from EVA", "分離電池片與 EVA", "セルと EVA の分離"),
       t("Basic and Premium then mill the cells and the EVA on both sides. Silicon fractures at about 0.1% elongation, while EVA can stretch over 400%. The silicon breaks into fine powder and the EVA stays in larger pieces.",
         "Basic 與 Premium 接著銑削電池片和上下兩層 EVA。矽電池片伸長約 0.1% 就會斷裂，EVA 的斷裂伸長率則可超過 400%。因此，矽會碎成細粉，EVA 則保留為較大的碎片。",
         "Basic と Premium では、セルとその両面の EVA を削ります。シリコンセルは約 0.1% の伸びで破断しますが、EVA の破断伸びは 400% を超えることがあります。切削すると、シリコンは微粉になり、EVA は大きな片として残ります。")],
      [t("Sorting", "篩分與氣流分選", "ふるい分けと風力選別"), t("Concentrate the silver", "回收含銀矽粉", "銀を含むシリコン粉末の回収"),
       t("After milling, EVA pieces can be over 1,000 times the size of silicon particles. Screens and airflow separate the fine powder from EVA and copper ribbon. Silver from the cell contacts stays with the powder. Keeping the front glass intact prevents glass fragments from diluting it.",
         "銑削後，EVA 碎片的粒徑可達矽粉的 1,000 倍以上。透過篩分與氣流分選，矽粉與較粗的 EVA、銅帶分開，電池片電極中的銀則隨矽粉集中回收。正面玻璃保持完整，可避免玻璃碎屑混入矽粉。",
         "切削後の EVA 片の粒径はシリコン微粉の 1,000 倍以上になることがあります。ふるいと気流で微粉を EVA 片や銅リボンから分けると、セルの電極に含まれる銀は微粉中に濃縮されます。表面ガラスを割らずに回収するため、ガラス片の混入を防げます。")],
    ],
    results: [
      ["≈23×", t("Calculated silver concentration in silicon powder relative to shredded laminate, by mass", "矽粉與層壓板破碎混合料的銀濃度比（依重量推算）", "積層材を一括破砕した混合物に対するシリコン粉末の銀濃度の理論比（質量基準）")],
      ["1.5%", t("Silver by weight measured in a recovered silicon powder sample", "回收矽粉樣品的實測含銀量（重量比）", "回収したシリコン粉末試料の銀含有率（質量比の実測値）")],
      ["99.3%", t("Material recovery by weight for one intact panel in an SGS-witnessed test", "材料重量回收率（SGS 見證，測試一片完整太陽能板）", "SGS 立ち会い試験での破損のないパネル 1 枚の材料回収率（質量比）")],
    ],
    traceTitle: t("On-site recycling and batch tracking", "就地回收與批次追溯", "現地での回収とロット追跡"),
    trace: t(
      "Basic and Premium clean and discharge the glass in one piece on site. With traceability enabled, each batch has a recycling passport that records processing steps, material destinations, recovery and carbon emissions.",
      "Basic 與 Premium 在同一條產線上完成玻璃清潔與整片出料。啟用追溯功能後，每批都有一份回收履歷，記錄處理流程、各類材料的去向、回收量與碳排放量。",
      "Basic と Premium は同じラインでガラスを清掃し、一枚のまま排出します。トレーサビリティ機能を使うと、処理工程、回収物の行き先、回収量、CO₂ 排出量をロットごとのリサイクルパスポートに記録できます。"),
    equipmentTitle: t("PV Circulator models and the PLUS module", "PV Circulator 機型與 PLUS 粉碎模組", "PV Circulator の機種と PLUS 破砕モジュール"),
    toolKind: t("Standalone pre-treatment tool", "獨立式前處理工具", "独立型の前処理工具"),
    toolUse: t(
      "For Economic and Basic, use this separately purchased tool to remove the junction box before feeding the panel into the line. Premium has a built-in removal station.",
      "搭配 Economic 或 Basic 時，可另購 JB Removal Tool，在太陽能板進料前拆下接線盒。Premium 已內建自動拆除功能，無須另購。",
      "Economic と Basic では、別売の JB Removal Tool でパネル投入前に接続箱を取り外します。Premium は自動取り外し機構を内蔵しているため、別途購入する必要はありません。"),
    toolVideo: t("Junction box and cable removal", "接線盒與電纜拆除示範", "接続箱とケーブルの取り外し実演"),
    watchDemo: t("Watch demo", "觀看操作影片", "実演動画を見る"),
    captionLanguage: t("English", "繁體中文", "日本語"),
    toolCaptions: t("jb-removal-demo.vtt", "jb-removal-demo.zh.vtt", "jb-removal-demo.ja.vtt"),
    // PV Circulator FAQ, rapid deployment and relocation. Inside PV Circulator 01/06.
    modularDesign: t(
      "PV Circulator’s modular design lets operators size the line to the number of retiring panels. Crews can quickly install the stations, take them apart after the job and reassemble them at the next site.",
      "PV Circulator 採用模組化設計，可依案場的退役板數量調整產線規模。各工作站可快速安裝與拆解，作業完成後即可移往下一個案場重新組裝。",
      "PV Circulator はモジュール式で、撤去するパネルの枚数に応じてラインの規模を調整できます。各装置を短時間で設置・解体でき、作業後は次の現場に移して再び組み立てられます。"),
    drawingNote: t(
      "Dimensions are length × width × height in millimeters. Each view has its own scale.",
      "尺寸依長 × 寬 × 高排列，單位為毫米（mm）。各圖比例不同，請以標示尺寸為準。",
      "寸法は長さ × 幅 × 高さの順で、単位は mm です。図ごとに縮尺が異なります。"),
    views: t("Side and end views", "側視圖與端視圖", "側面図と端面図"),
    plusView: t("Side view showing internal components", "內部結構側視圖", "内部構造の側面図"),
    plusSections: t("Section lengths from left to right", "分段長度（由左至右）", "各部の長さ（左から）"),
    plusLengths: plusSectionsMm.map(n => n.toLocaleString(locale)).join(" + ") + " mm",
    enlarge: t("Enlarge drawing", "放大尺寸圖", "寸法図を拡大"),
    modelDetails: {
      economic: t("Removes the aluminum frame and backsheet. The cells and glass stay together.",
        "拆除鋁框、剝離背板後出料，電池片與玻璃仍保持貼合。",
        "アルミフレームとバックシートを取り外し、セルとガラスが接着した状態で排出します。"),
      basic: t("Adds cell and EVA separation and glass cleaning to recover intact glass.",
        "比 Economic 多了電池片與 EVA 分離、玻璃清潔兩道製程，可回收整片玻璃。",
        "Economic の工程にセル・EVA の分離とガラス清掃を加え、板ガラスを一枚のまま回収します。"),
      premium: t("Adds automatic panel measurement, identification and junction box removal to Basic.",
        "在 Basic 的製程前端加入自動量測、板型辨識與接線盒拆除功能。",
        "Basic の前工程にパネルの自動測定、識別、接続箱の取り外しを加えています。"),
      plus: t("Crushes and sorts broken and glass-glass panels. All three lines can use this add-on.",
        "三種主線均可加裝。透過粉碎與分選，回收破損單玻板和雙玻板的材料。",
        "全機種に追加できるモジュールです。破損したパネルや両面ガラス型を破砕・選別します。"),
    },
    flowTitle: t("Recycling process flow", "太陽能板回收流程圖", "リサイクル工程図"),
    zoom: t("Enlarge flowchart", "放大流程圖", "工程図を拡大"),
    shrink: t("Fit to page", "顯示全圖", "全体を表示"),
    textView: t("Read the process steps", "展開製程步驟說明", "工程の説明を読む"),
    steps: [
      [t("Inspect panels", "來料檢查", "受入検査"),
       t("Check the panel structure and look for broken glass.", "確認板型、尺寸及玻璃是否破損。", "パネルの構造、寸法とガラスの破損を確認します。")],
      [t("Remove cables", "剪除電纜", "ケーブル切断"),
       t("Remove the junction box before infeed or automatically on Premium.", "先拆除接線盒，或由 Premium 進料後自動拆除。", "接続箱は投入前に外すか、Premium で自動的に取り外します。")],
      [t("Remove the frame", "進料與拆框", "投入とフレーム除去"),
       t("Premium also identifies and measures each panel before frame removal.", "Premium 會在拆除鋁框前，逐片辨識並量測。", "Premium ではフレームを外す前にパネルを識別・測定します。")],
    ],
    panels: [
      [t("Intact glass-backsheet", "完整單玻板", "破損のないバックシート型"),
       t("Peel off the backsheet. Basic and Premium separate cells and EVA from the glass.", "剝離背板。Basic 和 Premium 再將電池片、EVA 與玻璃分離。", "バックシートを剥がします。Basic と Premium ではさらにセルと EVA をガラスから分離します。")],
      [t("Broken glass-backsheet", "破損單玻板", "破損したバックシート型"),
       t("Peel off the backsheet, then feed the fragments into PLUS.", "先剝離背板，再將破片送入 PLUS。", "バックシートを剥がし、破片を PLUS に送ります。")],
      [t("Glass-glass", "雙玻板", "両面ガラス型"),
       t("Both faces are glass. Feed the panel directly into PLUS after frame removal.", "正反面都是玻璃，拆框後直接送入 PLUS。", "両面がガラスのため、フレームを外して直接 PLUS に送ります。")],
    ],
    scope: t(
      "Economic removes the frame and backsheet, then discharges the panel. It does not separate the cells or clean the glass. PLUS can be added to any of the three lines.",
      "Economic 拆框、剝離背板後即出料，未包含電池片分離和玻璃清潔。三種主線均可加裝 PLUS。",
      "Economic はフレームとバックシートを取り除いて排出します。セル分離とガラス清掃は含みません。全機種に PLUS を追加できます。"),
    fit: t(
      "For intact crystalline silicon glass-backsheet panels, the length range is 1,525–2,500 mm, width 915–1,150 mm and weight up to 50 kg. Check broken and glass-glass panels separately.",
      "完整晶矽單玻板適用長度 1,525–2,500 mm、寬度 915–1,150 mm，單片最重 50 kg。破損單玻板與雙玻板需另行確認。",
      "破損のない結晶シリコンのバックシート型は長さ 1,525～2,500 mm、幅 915～1,150 mm、重量 50 kg 以下が対象です。破損品と両面ガラス型は個別に確認します。"),
    outputsTitle: t("Recovered materials and quality", "回收材料與出料品質", "回収物の種類と品質"),
    basis: t(
      "Purity is the share of a material in the collected output. Confirm each lot against the buyer’s specifications.",
      "純度指特定材料在該批出料中的占比。交貨前請依買方規格檢驗各批材料。",
      "純度は回収物に占める対象素材の割合です。出荷前にロットごとに買い手の規格と照合します。"),
    early: t("Pre-treatment recovery", "前處理回收", "前処理での回収"),
    earlyItems: t(
      "Cut the cables and remove the junction box. Use the JB Removal Tool for manual removal.",
      "剪除電纜並拆下接線盒。手動拆除接線盒時，可使用 JB Removal Tool。",
      "ケーブルを切断し、接続箱を取り外します。手作業では JB Removal Tool を使用できます。"),
    lines: [
      {
        id: "standard", title: t("Intact panels · Basic & Premium", "完整單玻板 · Basic 與 Premium", "バックシート型 · Basic・Premium"),
        text: t("Layer separation preserves the glass sheet and concentrates silver in the cell powder.", "逐層分離可保留整片玻璃，並將含銀的電池材料集中回收。", "層ごとに分けることでガラスを一枚のまま保ち、銀を含むセル粉末を回収します。"),
        photos: [
          { src: entry.glassPhoto, caption: entry.glassCaption },
          {
            src: "materials/recycled-glass-detail.webp",
            caption: t("Glass cleaned with an adhesive removal wheel (illustration)",
              "除膠輪處理後的玻璃表面（示意）",
              "接着剤除去ホイール処理後のガラス面（イメージ）"),
          },
        ],
        items: [
          [t("Junction box", "接線盒", "接続箱"), null,
           t("Collect junction boxes and cables separately.", "接線盒與電纜分開收集。", "接続箱とケーブルは分けて回収します。")],
          [t("Aluminum frame", "鋁框", "アルミフレーム"), null,
           t("Frame removal keeps the glass intact and leaves no glass on the frame.",
             "拆框時保持玻璃完整，鋁框上不會殘留玻璃。",
             "ガラスを割らずにフレームを外すため、アルミフレームにガラス片が残りません。")],
          [t("Backsheet", "背板", "バックシート"), null,
           t("The first separation stage peels off the polymer backsheet.", "第一階段剝離單玻板背面的高分子背板。", "一次剥離で樹脂製バックシートを剥がします。")],
          [t("Cell powder", "電池粉", "セル粉末"), t("Silver >1%", "含銀量 >1%", "銀含有率 >1%"),
           t("The cell powder contains no glass. Silver is concentrated in the silicon powder.",
             "電池粉不含玻璃，銀濃縮在矽粉中。",
             "セル粉末にはガラスが含まれず、銀はシリコン粉末中に濃縮されます。")],
          [t("EVA and copper ribbon", "EVA 與銅帶", "EVA と銅リボン"), t("Mixed", "混合料", "混合物"),
           t("Sell the mixture together or send it to PLUS for further sorting.", "可直接以混合料出售，或送入 PLUS 再分選。", "混合物のまま販売するか、PLUS でさらに選別します。")],
          [t("Intact glass", "整片玻璃", "板ガラス"), purity(claims.glassPurityPercent),
           t("The cleaned sheet goes to glass recycling.", "清潔後整片送往玻璃回收端。", "清掃したガラスを一枚のまま再資源化事業者に引き渡します。")],
        ],
      },
      {
        id: "plus", title: t("Broken and glass-glass panels · PLUS", "破損單玻板與雙玻板 · PLUS", "破損品・両面ガラス型 · PLUS"),
        text: t("PLUS produces secondary-grade materials. Collect and store each fraction separately.", "PLUS 出料均為次級料，依種類分批收集、存放。", "PLUS の回収物はすべて二次グレードです。種類ごとにロットを分けて保管します。"),
        photos: [
          { src: "pvc-plus-fine.webp", caption: t("Glass cullet", "玻璃碎料", "ガラスカレット") },
        ],
        items: [
          [t("Glass cullet", "玻璃碎料", "ガラスカレット"), null,
           t("Larger glass fragments are collected separately.", "分選後單獨收集較大的玻璃碎片。", "大きなガラス片を分けて回収します。")],
          [t("Glass fines", "玻璃細粉", "ガラス微粉"), null,
           t("Keep fine glass particles separate from silver-bearing glass and silicon fines.", "玻璃細粉與含銀的玻璃、矽混合細粉分開回收。", "銀を含むガラスとシリコンの混合微粉とは別に回収します。")],
          [t("Silver-bearing fines", "含銀細粉", "銀含有微粉"), null,
           t("A 50 μm sieve increases the silver concentration in the silicon powder.",
             "將粉末過篩至 50 微米，提高矽粉中的銀含量。",
             "目開き 50 μm のふるいで粉末を分級し、シリコン粉末中の銀の含有率を高めます。")],
          [t("Copper ribbon", "銅帶", "銅リボン"), null,
           t("An eddy current separator recovers the copper ribbon.",
             "使用渦電流分選，從混合料中分離出銅帶。",
             "渦電流選別で混合物から銅リボンを回収します。")],
          ["EVA", null,
           t("Air separation uses differences in density to isolate EVA.",
             "利用材料間的密度差，以氣流分選出 EVA。",
             "材料の密度差を利用し、風力選別で EVA を分離します。")],
        ],
      },
    ],
    planTitle: t("Equipment and site planning", "設備尺寸與場地規劃", "設備寸法と設置計画"),
    planIntro: t(
      "For an initial estimate, allow 1.5 m around all four sides of the machine. Reserve additional space for incoming pallets, sorted materials, dust collection and forklift routes.",
      "初估作業區時，機身四周各預留 1.5 m。進料棧板、出料分類暫存、集塵設備及堆高機通道需另留空間。",
      "作業エリアの目安は機体の四方に各 1.5 m を加えた広さです。搬入パレット、回収物の仮置き、集じん機、フォークリフトの通路には別途スペースが必要です。"),
    zones: [
      t("Panel staging", "進料暫存", "搬入・仮置き"),
      t("Operating area", "設備作業區", "作業エリア"),
      t("Sorted outputs", "出料分區", "回収物の保管"),
      t("Forklift aisle", "堆高機通道", "フォークリフト通路"),
    ],
    planCaption: t(
      "Premium example, top view. The shaded operating area excludes storage and traffic aisles. Diagram not to scale.",
      "Premium 平面配置示意。灰色作業區不含暫存區及搬運通道，圖示未按比例繪製。",
      "Premium の平面配置例です。灰色の作業エリアに仮置き場と搬送通路は含みません。縮尺は模式的です。"),
    headings: [
      t("Model", "機型", "機種"),
      t("Machine L × W × H", "機身長 × 寬 × 高", "機体長 × 幅 × 高さ"),
      t("Operating area", "作業區長 × 寬", "作業エリアの長さ × 幅"),
      t("Installed power", "裝機功率", "設備容量"),
      t("Air at 8 bar", "壓縮空氣 8 bar", "圧縮空気 8 bar"),
    ],
    models: planningModels(locale),
    note: t(
      "The PLUS estimate covers all three sections in the drawing. Confirm the combined layout, service access, door clearances and floor loads against the project drawings before installation.",
      "PLUS 的作業區依圖示三段模組的總長估算。實際配置、維修淨空、門扇開啟空間及地板承載，請依專案安裝圖確認。",
      "PLUS の作業エリアは図に示した 3 区間の全長に基づく目安です。配置、保守や扉の開閉に必要な空間、床荷重は案件ごとの据付図で確認してください。"),
    siteCheck: t(
      "For a layout review, share a floor plan with column positions, door sizes, clear ceiling height and loading access.",
      "規劃廠房時，請提供標有樑柱位置、門寬門高、室內淨高及裝卸動線的平面圖，方便確認配置。",
      "レイアウトの確認には、柱の位置、出入口の幅と高さ、有効天井高、荷役動線を示した平面図をご用意ください。"),
    utilitiesTitle: t("Site utilities", "水電氣與集塵需求", "用水・電源・圧縮空気と集じん"),
    utilities: [
      [t("Process water", "製程用水", "工程用水"),
       t("Dry mechanical separation requires no process water, heat treatment or chemicals.", "採乾式機械分離，無須製程用水、熱處理或化學藥劑。", "乾式の機械分離のため、工程用水、熱処理、薬剤は不要です。")],
      [t("Electricity", "供電", "電源"),
       t("Standard supply is 380 V, three-phase, five-wire, 60 Hz. Confirm local voltage and frequency. Installed kW is the sum of equipment ratings.", "標準為 380 V、三相五線、60 Hz，需核對當地電源。裝機功率為設備額定功率總和。", "標準電源は 380 V、三相 5 線式、60 Hz です。現地の電圧と周波数をご確認ください。設備容量は定格電力の合計です。")],
      [t("Compressed air", "壓縮空氣", "圧縮空気"),
       t("Allow 400 L/min at 8 bar per base line and another 50 L/min at 8 bar for PLUS.", "每條主線需 400 L/min，加裝 PLUS 另需 50 L/min，供氣壓力均為 8 bar。", "主ラインは 8 bar で 400 L/min、PLUS には同じ圧力でさらに 50 L/min が必要です。")],
      [t("Dust collection", "集塵", "集じん"),
       t("Provide space for extraction ducts, filter access and separate powder containers.", "為集塵管線、濾材更換及粉料分區收集預留空間。", "集じん配管、フィルター交換、粉末の分別回収容器に必要な場所を確保します。")],
    ],
    ask: t("Discuss a site layout", "洽詢場地規劃", "設置計画を相談する"),
    contact: entry.support + "#contact",
  };
}
export type ProcessGuide = ReturnType<typeof processGuide>;
