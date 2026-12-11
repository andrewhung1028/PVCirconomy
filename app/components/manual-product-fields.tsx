"use client";

import { useState } from "react";
import { manualModels, manualProducts, type ManualProduct } from "../../lib/equipment-manuals";
import { marketNames, publicSolutionMarkets, type OurSolutionLocale } from "../../lib/our-solution/market";
import { euCountries } from "../../lib/our-solution/public-preference";

export function ManualProductFields({locale, initialProduct, initialVersion, destination}: {
  locale: OurSolutionLocale; initialProduct: ManualProduct; initialVersion: string; destination: string;
}) {
  const [region, setRegion] = useState(destination);
  const [productId, setProductId] = useState(initialProduct.id);
  const [selectedVersion, setVersion] = useState(initialVersion);
  const market = euCountries.has(region) ? "EU" : publicSolutionMarkets.find(m => m === region);
  const availableProducts = manualProducts.filter(item => market && item.markets.includes(market));
  const product = availableProducts.find(item => item.id === productId) ?? availableProducts[0];
  const config = product?.configurations.find(item => item.version === selectedVersion) ?? product?.configurations[0];
  const names = new Intl.DisplayNames([locale], { type: "region" });
  const t = (en: string, zh: string, ja: string) => locale === "zh-TW" ? zh : locale === "ja-JP" ? ja : en;
  return <>
    <label>{t("Installation country / market", "安裝國家／市場", "設置国・市場")}
      <select name="region" value={region} onChange={event => setRegion(event.target.value)}>
        {publicSolutionMarkets.map(m => <option key={m} value={m} disabled={!manualProducts.some(item => item.markets.includes(m))}>{marketNames[locale][m]}</option>)}
        <optgroup label={t("EU member states", "歐盟成員國", "EU 加盟国")}>
          {[...euCountries].sort((a,b) => names.of(a)!.localeCompare(names.of(b)!, locale)).map(code => <option key={code} value={code}>{names.of(code)}</option>)}
        </optgroup>
      </select>
    </label>
    <label>{t("Product", "產品", "製品")}
      <select name="product" value={product?.id ?? ""} disabled={!product} onChange={event => setProductId(event.target.value as ManualProduct["id"])}>
        {!product && <option value="">—</option>}
        {manualProducts.map(item => <option key={item.id} value={item.id} disabled={!availableProducts.includes(item)}>{item.name}</option>)}
      </select>
    </label>
    <label>{t("Version", "版本", "バージョン")}
      <select name="version" value={config?.version ?? ""} disabled={!product} onChange={event => setVersion(event.target.value)}>
        {product?.configurations.map(item => <option key={item.version}>{item.version}</option>)}
        {product?.disabledVersions.map(version => <option key={version} disabled>{version}</option>)}
      </select>
    </label>
    {product?.id === "pv-circulator" && <>
      <label>{t("Base model", "基礎機型", "基本機種")}
        <select key={config?.model} name="model" defaultValue={config?.model?.toLowerCase()}>
          {manualModels.map(m => <option value={m.toLowerCase()} key={m} disabled={m !== config?.model}>{m}</option>)}
        </select>
      </label>
      <label className="pv-manual-plus"><input type="checkbox" name="plus" value="1" disabled /> PLUS</label>
    </>}
    <button type="submit" className="pv-button" disabled={!product}>{t("Apply", "套用", "適用")}</button>
  </>;
}
