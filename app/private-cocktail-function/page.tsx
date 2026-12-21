import ComingSoon, { comingSoonMetadata } from "../components/coming-soon";

export const metadata = comingSoonMetadata("Cocktail");

export default function Page() {
  return <ComingSoon title="Cocktail" />;
}
