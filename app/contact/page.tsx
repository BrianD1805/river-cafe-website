import ComingSoon, { comingSoonMetadata } from "../components/coming-soon";

export const metadata = comingSoonMetadata("Contact");

export default function Page() {
  return <ComingSoon title="Contact" />;
}
