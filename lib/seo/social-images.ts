export const socialImageSize = { width: 1200, height: 630 };

export const socialImages = {
  default: {
    file: "pvcirconomy.png",
    lines: ["Solar panel recycling.", "Stay compliant &", "Pay less."],
  },
  "/pv-circulator/": {
    file: "pv-circulator.png",
    lines: ["Separate more.", "Preserve more value."],
  },
  "/business-case/": {
    file: "business-case.png",
    lines: ["What if you treat PV", "in-house?"],
  },
} as const;
