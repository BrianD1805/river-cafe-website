import ComingSoon, { comingSoonMetadata } from "../components/coming-soon";

export const metadata = comingSoonMetadata("Gallery");

export default function Page() {
  return <ComingSoon title="Gallery" />;
}
