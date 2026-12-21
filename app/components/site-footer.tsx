import { siteHref } from "../site-links";

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <p className="copyright">Copyright The River Café Limited 2025</p>
        <p className="credit">Website Design: <a href="https://nilewebsites.africa/" target="_blank" rel="noopener noreferrer">Nile Websites</a></p>
        <nav className="footer-nav" aria-label="Policies">
          <a href={siteHref("/dog-policy")}>Dog Policy</a>
          <a href={siteHref("/playground-safety")}>Playground Safety</a>
        </nav>
        <p className="uber-notice">Please note anyone requesting an uber should ensure it is requested before 5:45pm.</p>
      </div>
    </footer>
  );
}
