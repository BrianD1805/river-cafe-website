import ComingSoon, { comingSoonMetadata } from "../components/coming-soon";

export const metadata = comingSoonMetadata("À la carte");

export default function Page() {
  return <ComingSoon title="À la carte" />;
}
