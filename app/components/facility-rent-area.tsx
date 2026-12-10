import type { EconomicsView } from "../../lib/our-solution-data";

export function FacilityRentArea({
  footprint,
  locale,
}: {
  footprint: EconomicsView["solutions"][number]["facilityFootprint"];
  locale: "en-US" | "ja-JP" | "zh-TW";
}) {
  const chinese = locale === "zh-TW";
  const japanese = locale === "ja-JP";
  const { storageM2 } = footprint;
  const format = new Intl.NumberFormat(locale, { maximumFractionDigits: japanese ? 0 : 1 });
  const specification = locale === "ja-JP" ? "/ja/pv-circulator/#specification" : locale === "zh-TW" ? "/zh/pv-circulator/#specification" : "/pv-circulator/#specification";
  return (
    <div className="os-facility-rent-area">
      <p>
        <strong>{format.format(storageM2)}</strong>
        <span>m² · {chinese ? "模型中的面板存放區" : japanese ? "モデル上のパネル保管面積" : "Panel storage in the rent model"}</span>
      </p>
      <small>
        {chinese
          ? <>設備尺寸見 <a href={specification}>PV Circulator 規格</a>。此模型的面板存放區為 {format.format(storageM2)} m²。</>
          : japanese
          ? <>設備寸法は <a href={specification}>PV Circulator の仕様</a> を参照してください。このモデルのパネル保管面積は {format.format(storageM2)} m² です。</>
          : <>Equipment dimensions are on the <a href={specification}>PV Circulator specification</a>. Panel storage in this model is {format.format(storageM2)} m².</>}
      </small>
    </div>
  );
}
