import ComingSoon, { comingSoonMetadata } from "../components/coming-soon";

export const metadata = comingSoonMetadata("Events");

export default function Page() {
  return <ComingSoon title="Events" />;
}
