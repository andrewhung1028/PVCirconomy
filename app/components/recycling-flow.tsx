import type { OurSolutionLocale } from "../../lib/our-solution/market";
import { RecyclingFlowGeometry } from "./recycling-flow-geometry";

// Positions use the source document's coordinate system. The technical
// annotations and original font data are absent from the customer asset.
export function RecyclingFlow({ locale, title }: { locale: OurSolutionLocale; title: string }) {
  const t = (en: string, zh: string, ja: string) => locale === "zh-TW" ? zh : locale === "ja-JP" ? ja : en;
  const ink = "#151719", muted = "#45535b";
  const label = (x: number, y: number, value: string, size = 16, color = ink, align: "middle" | "start" | "end" = "middle", weight = 700) => {
    const lines = value.split("|");
    return <text x={x} y={y} fill={color} textAnchor={align} fontWeight={weight} fontSize={size}>
      {lines.map((line, i) => <tspan key={i} x={x} y={y + (i - (lines.length - 1) / 2) * size * 1.21 + size * .34}>{line}</tspan>)}
    </text>;
  };
  const product = (x: number, y: number, text: string, size = 15) => label(x, y, text, size, "#fff");
  const notes = [
    [t("Intact panels", "完整單玻板", "破損のないバックシート型"),
     t("Basic and Premium recover intact glass,|cell powder and an EVA and copper mix.|Economic stops after backsheet removal.",
       "Basic 與 Premium 可保留整片玻璃，並回收|電池粉和 EVA 銅帶混合料。Economic 剝離|背板後即出料。",
       "Basic と Premium は板ガラス、セル粉末、|EVA と銅リボンの混合物を回収します。|Economic はバックシート除去後に排出します。")],
    [t("Broken and glass-glass panels", "破損單玻板與雙玻板", "破損品と両面ガラス型"),
     t("Broken panels enter PLUS after backsheet|removal. Glass-glass panels enter PLUS|immediately after frame removal.",
       "破損單玻板先剝離背板，再將破片送入 PLUS。|雙玻板拆下鋁框後直接送入 PLUS。",
       "破損品はバックシートを剥がしてから、両面|ガラス型はフレームを外した直後に PLUS に|送ります。")],
    [t("Optional sorting", "混合料再分選", "混合物の追加選別"),
     t("The EVA and copper mix can be sold as|collected or sent to PLUS for further sorting.",
       "EVA 與銅帶可直接以混合料出售，或送入|PLUS 再分選。", "EVA と銅リボンは混合物のまま販売するか、|PLUS でさらに選別できます。")],
    [t("Material grades", "出料等級", "回収物の等級"),
     t("All PLUS outputs are secondary grade.|Store each material in a separate lot.",
       "PLUS 出料均為次級料，|請依材料種類分批存放。",
       "PLUS の回収物はすべて二次グレードです。|種類別に分けて保管します。")],
  ];
  return <svg xmlns="http://www.w3.org/2000/svg" viewBox="100 90 1730 976" role="img"
    aria-label={title} lang={locale} fontFamily="Arial, sans-serif">
    <title>{title}</title>
    <RecyclingFlowGeometry/>
    <g>
      {label(118, 112, t("Manual pre-treatment", "人工前處理", "手作業による前処理"), 21, "#484848", "start")}
      {label(314, 159, t("Retired|panel", "退役板", "使用済み|パネル"))}
      {label(314, 248, t("IQC", "檢查", "検査"), 15)}
      {label(222, 234, t("Manual removal", "需手動拆除", "手動で取り外し"), 14, muted)}
      {label(173, 336, t("Remove|JB & cables", "拆接線盒|與電纜", "接続箱と|ケーブルを外す"), 14)}
      {label(314, 336, t("Cut cables", "剪除電纜", "ケーブル|切断"))}
      {product(173, 425, t("JB & cables", "接線盒與電纜", "接続箱と|ケーブル"))}
      {label(311, 425, t("Palletize", "堆放棧板", "パレット積み"))}
      {label(120, 493, t("Incoming inspection", "進料檢查", "受入検査"), 18, ink, "start")}
      {label(120, 545, t("Check panel type and condition. Use the|JB Removal Tool before infeed or let Premium|remove the junction box (JB) automatically.",
        "確認板型與破損情況。進料前可用|JB Removal Tool 拆下接線盒，或由|Premium 產線自動拆除。",
        "パネルの種類と破損を確認します。接続箱は|投入前に JB Removal Tool で取り外すか、|Premium で自動的に取り外します。"), 16, muted, "start", 400)}
    </g>
    <g>
      {label(561, 113, t("Standard PV Circulator line", "PV Circulator 標準產線", "PV Circulator 標準ライン"), 21, "#216eaa", "start")}
      {label(666, 211, t("Infeed", "進料", "投入"))}
      {label(803, 212, t("Measure", "量測", "測定"))}
      {label(939, 211, t("ID", "辨識", "識別"), 15)}
      {label(1074, 212, t("Remove JB", "拆接線盒", "接続箱除去"), 15)}
      {label(940, 270, t("Measurement, identification and automatic JB removal on Premium", "Premium 具備量測、辨識與自動拆接線盒功能", "測定・識別・接続箱の自動除去は Premium に搭載"), 14, muted, "middle", 400)}
      {product(1074, 146, t("Junction|box", "接線盒", "接続箱"))}
      {label(1210, 212, t("Remove|frame", "拆框", "フレーム|除去"))}
      {product(1210, 146, t("Aluminum|frame", "鋁框", "アルミ|フレーム"))}
      {label(1346, 212, t("Delamination|1", "第一階段|剝離背板", "一次剥離|バックシート"), 15)}
      {product(1345, 146, t("Backsheet", "背板", "バック|シート"))}
      {label(1501, 195, t("Intact", "完整單玻板", "破損なし"), 15, muted)}
      {label(1501, 307, t("Delamination|2", "第二階段|分離電池片", "二次剥離|セルと EVA"), 15)}
      {label(1501, 390, t("Clean glass|& discharge", "玻璃清潔|與出料", "ガラス清掃|搬出"), 15)}
      {product(1501, 472, t("Intact|glass", "整片玻璃", "板ガラス"))}
      {label(1672, 308, t("Sort", "分選", "選別"), 15)}
      {product(1672, 212, t("Ag-bearing|cell powder", "含銀電池粉", "銀含有|セル粉末"))}
      {product(1672, 472, t("EVA & Cu|ribbon", "EVA 與銅帶", "EVA と|銅リボン"))}
      {label(1198, 494, t("Glass-glass panels after frame removal", "雙玻板拆框後送入 PLUS", "両面ガラス型はフレーム除去後に PLUS へ"), 16, muted, "end")}
      {label(1335, 575, t("Broken panels after backsheet removal", "破損單玻板剝離背板後送入 PLUS", "破損品はバックシート除去後に PLUS へ"), 16, muted, "end")}
    </g>
    <g>
      {label(1024, 645, t("PLUS · Crushing and sorting", "PLUS 擴充模組 · 破碎與分選", "PLUS 拡張モジュール · 破砕と選別"), 21, "#68419b", "start")}
      {label(1657, 661, t("Optional", "可選路徑", "任意"), 14, muted, "end")}
      {label(666, 814, t("PLUS|infeed", "PLUS 進料", "PLUS 投入"))}
      {label(803, 814, t("Fragment|buffer", "破片暫存", "破片の|一時保管"))}
      {label(941, 814, t("Coarse|crushing", "粗碎", "粗破砕"))}
      {label(1074, 814, t("Size", "篩分", "分級"), 15)}
      {label(1212, 814, t("Fine|crushing", "細碎", "細破砕"))}
      {label(1368, 815, t("Metal", "選銅", "銅分離"), 14)}
      {label(1539, 816, t("Sort", "分選", "選別"), 15)}
      {label(1212, 932, t("Size", "篩分", "分級"), 15)}
      {product(1672, 732, t("Copper|ribbon", "銅帶", "銅リボン"))}
      {product(1672, 816, "EVA", 17)}
      {product(1672, 932, t("Ag-bearing|fines", "含銀細粉", "銀含有微粉"))}
      {product(1074, 1025, t("Glass|cullet", "玻璃碎料", "ガラス|カレット"))}
      {product(1213, 1025, t("Glass|fines", "玻璃細粉", "ガラス微粉"))}
    </g>
    <g>
      {label(120, 656, t("Process notes", "流程說明", "工程のポイント"), 22, ink, "start")}
      {notes.map(([heading, body], index) => {
        const y = [700, 806, 909, 993][index];
        return <g key={heading}>
          {label(120, y, heading, 17, ink, "start")}
          {label(120, y + 25 + (body.split("|").length - 1) * 9.7, body, 16, ink, "start", 400)}
        </g>;
      })}
    </g>
  </svg>;
}
