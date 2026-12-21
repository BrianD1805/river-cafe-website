import ComingSoon, { comingSoonMetadata } from "../components/coming-soon";

export const metadata = comingSoonMetadata("Playground Safety");

export default function Page() {
  return <ComingSoon title="Playground Safety" />;
}
