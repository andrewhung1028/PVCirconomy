import type { OurSolutionLocale, PublicSolutionMarket } from "./our-solution/market";
import { processGuideEntry } from "./process-guide-entry";
import { defaultEquipmentQuantitative } from "./equipment-quantitative";
import { defaultEquipmentConfigurations, equipmentConfigurationLabels, equipmentFootprint, equipmentVariants } from "./equipment-configurations";

export const guidePageCount = 3;

// Keep the PDF and reader on the same published snapshot. Use the public
// specification page's operating zone, not a project-specific installation plan.
function planningModels(locale: OurSolutionLocale) {
  const { mou } = defaultEquipmentQuantitative;
  const area = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 });
  return equipmentVariants.map(key => {
    const spec = defaultEquipmentConfigurations[key];
    const footprint = equipmentFootprint(spec);
    if (!footprint) throw new Error(`Missing dimensions for ${key}`);
    const size = [spec.values["Equipment length"], spec.values["Equipment width"], spec.values["Equipment height"]]
      .map(value => Number(value.replace(/,| mm/g, "")) / 1000);
    return {
      label: equipmentConfigurationLabels[key],
      dimensions: size.join(" × ") + " m",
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
// Follow the product page for glass purity and glass content in cell powder.
export function processGuide(locale: OurSolutionLocale, market: PublicSolutionMarket) {
  const t = (en: string, zh: string, ja: string) => locale === "zh-TW" ? zh : locale === "ja-JP" ? ja : en;
  const entry = processGuideEntry(locale, market);
  const { claims } = defaultEquipmentQuantitative;
  const purity = (n: number) => t(`Purity >${n}%`, `純度 >${n}%`, `純度 >${n}%`);
  return {
    ...entry,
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
    layerCaption: t("Layers of a glass-backsheet panel", "單玻太陽能板的分層結構", "バックシート型パネルの層構成"),
    flowTitle: t("Recycling process flow", "太陽能板回收流程圖", "リサイクル工程図"),
    steps: [
      [t("Inspect panels", "來料檢查", "受入検査"),
       t("Check the panel structure and look for broken glass.", "確認板型、尺寸及玻璃是否破損。", "パネルの構造、寸法とガラスの破損を確認します。")],
      [t("Remove cables", "剪除線纜", "ケーブル切断"),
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
    routes: [
      [t("Basic & Premium", "Basic 與 Premium", "Basic・Premium"),
       t("Clean the glass and separate cell powder from the EVA and copper mix.", "清潔整片玻璃，分出電池粉與 EVA 銅帶混合料。", "板ガラスを清掃し、セル粉末と EVA・銅リボンの混合物を選別します。")],
      [t("PLUS · Crushing and sorting", "PLUS 破碎與分選", "PLUS で破砕・選別"),
       t("Separate glass cullet, glass fines, silver-bearing fines, copper ribbon and EVA.", "分別回收玻璃碎料、玻璃細粉、含銀細粉、銅帶及 EVA。", "ガラスカレット、ガラス微粉、銀を含む微粉、銅リボン、EVA を回収します。")],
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
      "Purity is the share of a material in the collected output. These reference values depend on the panels and separation stages. Confirm each lot against the buyer’s specifications.",
      "純度指特定材料在該批出料中的占比。以下為品質參考值，實際結果依板型與分選配置而異，交貨前請依買方規格檢驗各批材料。",
      "純度は回収物に占める対象素材の割合です。以下は参考値で、パネルや選別工程により変わります。出荷前にロットごとに買い手の規格と照合します。"),
    early: t("Separate collections", "前段分類回收", "前処理と分離工程での回収物"),
    earlyItems: t(
      "Aluminum frames have a reference purity above 99% and backsheets above 90%. Junction boxes and cables each exceed 99% by component, not by metal content.",
      "鋁框純度 >99%，背板純度 >90%。接線盒與線纜各自的回收物中，該零組件占比均 >99%。此比例按零組件計算，與金屬純度不同。",
      "アルミフレームの純度は 99% 超、バックシートは 90% 超です。接続箱とケーブルはそれぞれ回収物の 99% 超を対象部品が占めます。これは部品の割合で、金属純度とは異なります。"),
    lines: [
      {
        id: "standard", title: t("Intact panels · Basic & Premium", "完整單玻板 · Basic 與 Premium", "バックシート型 · Basic・Premium"),
        text: t("Layer separation preserves the glass sheet and concentrates silver in the cell powder.", "逐層分離可保留整片玻璃，並將含銀的電池材料集中回收。", "層ごとに分けることでガラスを一枚のまま保ち、銀を含むセル粉末を回収します。"),
        photo: "pvc-material-cells.webp",
        caption: t("Silver-bearing cell powder", "含銀電池粉", "銀を含むセル粉末"),
        items: [
          [t("Intact glass", "整片玻璃", "板ガラス"), purity(claims.glassPurityPercent),
           t("The cleaned sheet goes to glass recycling.", "清潔後整片送往玻璃回收端。", "清掃したガラスを一枚のまま再資源化事業者に引き渡します。")],
          [t("Cell powder", "電池粉", "セル粉末"), t("Silver >1%", "含銀量 >1%", "銀含有率 >1%"),
           t(`Glass content is below ${claims.glassInCellPowderPercent}%. A downstream refiner can extract the silver from the silicon-rich powder.`, `玻璃含量 <${claims.glassInCellPowderPercent}%。富含矽的電池粉可送往精煉端提銀。`, `ガラス含有率は ${claims.glassInCellPowderPercent}% 未満です。シリコンを含む粉末から後工程で銀を回収できます。`)],
          [t("EVA and copper ribbon", "EVA 與銅帶", "EVA と銅リボン"), t("Mixed", "混合料", "混合物"),
           t("Sell the mixture together or send it to PLUS for further sorting.", "可直接以混合料出售，或送入 PLUS 再分選。", "混合物のまま販売するか、PLUS でさらに選別します。")],
        ],
      },
      {
        id: "plus", title: t("Broken and glass-glass panels · PLUS", "破損單玻板與雙玻板 · PLUS", "破損品・両面ガラス型 · PLUS"),
        text: t("PLUS produces secondary-grade materials. Collect and store each fraction separately.", "PLUS 出料均為次級料，依種類分批收集、存放。", "PLUS の回収物はすべて二次グレードです。種類ごとにロットを分けて保管します。"),
        photo: "pvc-plus-coarse.webp",
        caption: t("Glass cullet", "玻璃碎料", "ガラスカレット"),
        items: [
          [t("Glass cullet", "玻璃碎料", "ガラスカレット"), purity(99),
           t("Larger glass fragments are collected separately.", "分選後單獨收集較大的玻璃碎片。", "大きなガラス片を分けて回収します。")],
          [t("Glass fines", "玻璃細粉", "ガラス微粉"), purity(90),
           t("Keep fine glass particles separate from silver-bearing glass and silicon fines.", "玻璃細粉與含銀的玻璃、矽混合細粉分開回收。", "銀を含むガラスとシリコンの混合微粉とは別に回収します。")],
          [t("Copper ribbon and EVA", "銅帶與 EVA", "銅リボンと EVA"), t("Separated", "分開回收", "分別回収"),
           t("PLUS separates copper ribbon from EVA. Check the quality of each lot individually.", "分選後分別回收，依批次確認各自品質。", "銅リボンと EVA を分離し、各ロットの品質を確認します。")],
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
      "PLUS is an add-on. Confirm the combined layout, service access, door clearances and floor loads against the project drawings before installation.",
      "PLUS 為加裝模組。實際配置、維修淨空、門扇開啟空間及地板承載，請依專案安裝圖確認。",
      "PLUS は追加モジュールです。組み合わせた配置、保守や扉の開閉に必要な空間、床荷重は案件ごとの据付図で確認してください。"),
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
