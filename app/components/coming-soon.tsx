import type { Metadata } from "next";
import Link from "next/link";

export function comingSoonMetadata(title: string): Metadata {
  return {
    title: `The River Café | ${title}`,
    robots: { index: false, follow: false },
  };
}

type ComingSoonProps = {
  title: string;
  anchors?: string[];
};

export default function ComingSoon({ title, anchors = [] }: ComingSoonProps) {
  return (
    <section className="coming-soon-section" aria-labelledby="coming-soon-title">
      <div className="coming-soon-panel">
        {anchors.map(anchor => <span className="coming-soon-anchor" id={anchor} key={anchor} aria-hidden="true" />)}
        <h1 id="coming-soon-title">{title}</h1>
        <span className="coming-soon-divider" aria-hidden="true" />
        <p className="coming-soon-message">Coming Soon</p>
        <Link className="coming-soon-home" href="/">Back to Home</Link>
      </div>
    </section>
  );
}
