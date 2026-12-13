import { permanentRedirect } from "next/navigation";

export default function LegacyInvestorsPage() {
  permanentRedirect("/investor/");
}
