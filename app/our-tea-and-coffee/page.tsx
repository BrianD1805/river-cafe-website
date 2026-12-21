import ComingSoon, { comingSoonMetadata } from "../components/coming-soon";

export const metadata = comingSoonMetadata("Tea & Coffee");

export default function Page() {
  return <ComingSoon title="Tea & Coffee" />;
}
