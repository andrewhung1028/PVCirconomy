import { createElement, Fragment, type ReactNode } from "react";
import { localizedPublicPath, type OurSolutionLocale } from "../our-solution/market";
import ja from "./narrative-ja.json";
import zh from "./narrative-zh.json";

export { localizedPublicPath as localHref, type OurSolutionLocale };

// Messages may reorder inline links, emphasis and numbers across languages.
export function translate(locale: OurSolutionLocale) {
  const messages: Record<string, string> = locale === "zh-TW" ? zh : locale === "ja-JP" ? ja : {};
  function t(message: string, ...values: (string | number)[]): string;
  function t(message: string, ...values: ReactNode[]): ReactNode;
  function t(message: string, ...values: ReactNode[]): ReactNode {
    const pattern = Object.hasOwn(messages, message) ? messages[message] : message;
    if (!values.length) return pattern;
    if (values.every(value => typeof value === "string" || typeof value === "number")) {
      return pattern.replace(/\{(\d+)\}/g, (_, index) => String(values[Number(index)]));
    }
    return pattern.split(/\{(\d+)\}/g).map((part, i) =>
      i % 2 ? createElement(Fragment, { key: i }, values[Number(part)]) : part
    );
  }
  return t;
}
