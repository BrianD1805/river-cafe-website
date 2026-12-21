import ComingSoon, { comingSoonMetadata } from "../components/coming-soon";

export const metadata = comingSoonMetadata("Menu");

export default function Page() {
  return <ComingSoon title="Menu" anchors={["Breakfast", "Lunch", "Drinks"]} />;
}
