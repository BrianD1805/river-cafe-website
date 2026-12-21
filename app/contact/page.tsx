import type { Metadata } from "next";
import Image from "next/image";
import ContactForm from "./contact-form";

export const metadata: Metadata = {
  title: "The River Café | Contact Us",
  description: "Contact The River Café in Karura Forest, Nairobi. Find our opening hours, telephone number, email address and directions, or send us a message.",
};

const directions = "https://www.google.com/maps/search/?api=1&query=The%20River%20Cafe%20Karura%20Forest%20Nairobi%20Kenya";

export default function ContactPage() {
  return (
    <section className="contact-section section" aria-labelledby="contact-title">
      <div className="section-inner contact-inner">
        <h1 id="contact-title">Contact Us</h1>

        <a className="contact-form-jump" href="#contact-message-panel">Send a message</a>
        <div className="contact-grid">
          <div className="contact-info">
            <div className="contact-photo">
              <Image
                src="/images/gallery/thumbs/gallery-01.webp"
                alt="The River Café's open-air dining terrace in Karura Forest"
                fill
                sizes="(max-width: 760px) 100vw, (max-width: 959px) 50vw, 38vw"
                unoptimized
                priority
              />
            </div>
            <div className="contact-info-body">
              <h2>Get in touch</h2>
              <dl className="contact-details">
                <div className="contact-detail">
                  <dt>Email</dt>
                  <dd><a href="mailto:supervisor@therivercafekarura.com">supervisor@therivercafekarura.com</a></dd>
                </div>
                <div className="contact-detail">
                  <dt>Call</dt>
                  <dd><a href="tel:+254725969891">+254 725 969 891</a></dd>
                </div>
                <div className="contact-detail">
                  <dt>Opening hours</dt>
                  <dd>Monday – Sunday<br />7:30 am – 6:30 pm</dd>
                </div>
                <div className="contact-detail">
                  <dt>Location</dt>
                  <dd>
                    Inside Karura Forest,<br />
                    off Limuru Road<br />
                    Nairobi, Kenya
                    <a className="contact-directions" href={directions} target="_blank" rel="noopener noreferrer">Get directions</a>
                  </dd>
                </div>
                <div className="contact-detail">
                  <dt>Postal address</dt>
                  <dd>P.O. Box 9415<br />GPO Nairobi<br />00100</dd>
                </div>
              </dl>
            </div>
          </div>

          <div className="contact-form-panel" id="contact-message-panel">
            <h2 id="contact-form-heading">Send us a message</h2>
            <p className="contact-form-intro">We would love to hear from you.</p>
            <ContactForm />
          </div>
        </div>
      </div>
    </section>
  );
}
