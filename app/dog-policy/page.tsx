import ComingSoon, { comingSoonMetadata } from "../components/coming-soon";

export const metadata = comingSoonMetadata("Dog Policy");

export default function Page() {
  return <ComingSoon title="Dog Policy" />;
}
