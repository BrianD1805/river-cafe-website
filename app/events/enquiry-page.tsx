import Image from "next/image";
import EventEnquiryForm from "./event-enquiry-form";
import type { EventEnquiryConfig } from "./enquiry-config";

export default function EventEnquiryPage({ config }: { config: EventEnquiryConfig }) {
  return (
    <>
      <section className="events-page-hero event-enquiry-hero" aria-labelledby="event-title">
        <Image src={config.image} alt="" fill sizes="(max-width: 959px) 100vw, 82vw" unoptimized preload className="events-page-hero-image" />
        <h1 id="event-title">{config.title}</h1>
      </section>
      <section className="event-enquiry-section section" aria-labelledby="event-enquiry-heading">
        <div className="section-inner event-enquiry-inner">
          <a href="/events" className="event-enquiry-back">Back to events</a>
          <div className="event-enquiry-intro">
            <h2>{config.summary}</h2>
            <p className="event-enquiry-capacity">{config.capacity}</p>
            <p className="events-page-hours">Private functions are available Monday to Friday, outside normal restaurant opening hours only.</p>
          </div>
          <div className="contact-form-panel event-enquiry-panel">
            <h2 id="event-enquiry-heading">{config.formTitle}</h2>
            <p className="contact-form-intro">Tell us about your event and we will get back to you.</p>
            <EventEnquiryForm config={config} />
          </div>
        </div>
      </section>
    </>
  );
}
