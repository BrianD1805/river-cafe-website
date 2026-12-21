import ComingSoon, { comingSoonMetadata } from "../components/coming-soon";

export const metadata = comingSoonMetadata("Catering");

export default function Page() {
  return <ComingSoon title="Catering" />;
}
