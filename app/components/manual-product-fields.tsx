"use client";

import { useState } from "react";
import { manualModels, manualProducts, type ManualProduct } from "../../lib/equipment-manuals";
import type { OurSolutionLocale } from "../../lib/our-solution/market";

export function ManualProductFields({locale, initialProduct, initialVersion, model, plus}: {
  locale: OurSolutionLocale; initialProduct: ManualProduct; initialVersion: string; model?: string; plus: boolean;
}) {
  const [product, setProduct] = useState(initialProduct);
  const t = (en: string, zh: string, ja: string) => locale === "zh-TW" ? zh : locale === "ja-JP" ? ja : en;
  return <>
    <label>{t("Product", "產品", "製品")}
      <select name="product" value={product.id} onChange={event => {
        const next = manualProducts.find(item => item.id === event.target.value);
        if (next) setProduct(next);
      }}>
        {manualProducts.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
      </select>
    </label>
    <label>{t("Equipment version", "設備版本", "設備バージョン")}
      <select key={product.id} name="version" defaultValue={product.id === initialProduct.id ? initialVersion : product.versions[0]}>
        {product.versions.map(version => <option key={version}>{version}</option>)}
      </select>
    </label>
    {product.id === "pv-circulator" && <>
      <label>{t("Base model", "基礎機型", "基本機種")}
        <select name="model" defaultValue={model?.toLowerCase() ?? ""}>
          <option value="">{t("All models", "所有機型", "すべての機種")}</option>
          {manualModels.map(m => <option value={m.toLowerCase()} key={m}>{m}</option>)}
        </select>
      </label>
      <label className="pv-manual-plus"><input type="checkbox" name="plus" value="1" defaultChecked={plus} /> PLUS</label>
    </>}
  </>;
}
