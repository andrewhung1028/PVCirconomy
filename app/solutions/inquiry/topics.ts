export const topics = {
  materials: {
    title: "Discuss material sourcing",
    prompt: "Which materials do you need?",
    guidance: "Tell us what you want to make, the grade and volume you need, and where you would take delivery. We can discuss potential sources and the tests your application requires.",
  },
  deployment: {
    title: "Discuss local deployment",
    prompt: "What do you want to build locally?",
    guidance: "Tell us about your region, the panels you expect to retire and the role you would like to play. We can explore local processing, collection and markets for recovered materials.",
  },
  recycling: {
    title: "Ask about local recycling",
    prompt: "Which panels are you retiring?",
    guidance: "Share the site location, number of panels, condition and expected removal date. We can check which recycling options are available near you.",
  },
  offtake: {
    title: "Discuss material offtake",
    prompt: "What materials do you expect to recover?",
    guidance: "Tell us about your recycling site, expected output, batch sizes and available test results. We can discuss eligibility, minimum quantities and pricing for your market.",
  },
};

export type Topic = keyof typeof topics;
export function isTopic(value: unknown): value is Topic {
  return typeof value === "string" && Object.hasOwn(topics, value);
}
