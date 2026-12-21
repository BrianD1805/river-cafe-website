import type { Metadata } from "next";
import Image from "next/image";
import EventGallery from "./event-gallery";

export const metadata: Metadata = {
  title: "The River Café | Events",
  description: "Host a private catered event, cocktail party or à la carte function at The River Café in Karura Forest, Nairobi.",
};

const eventTypes = [
  {
    title: "Catering",
    type: "Seated private function",
    capacity: "25–150 guests seated",
    description: "Planning a private catered function at The River Café? Complete the enquiry form and our team will get back to you.",
    image: "/images/events/events-catering.webp",
    href: "/private-function",
  },
  {
    title: "Cocktail",
    type: "Standing private function",
    capacity: "Up to 450 guests standing",
    description: "For your next cocktail party at The River Café, complete the enquiry form and our team will get back to you.",
    image: "/images/events/events-cocktail.webp",
    href: "/private-cocktail-function",
  },
  {
    title: "Catering à la carte",
    type: "Seated private function",
    capacity: "Up to 80 guests seated",
    description: "For an à la carte private function at The River Café, complete the enquiry form and our team will get back to you.",
    image: "/images/events/events-a-la-carte.webp",
    href: "/newpage",
  },
];

export default function EventsPage() {
  return (
    <>
      <section className="events-page-hero" aria-labelledby="events-page-title">
        <Image
          src="/images/events/events-hero.webp"
          alt=""
          fill
          sizes="(max-width: 959px) 100vw, 82vw"
          unoptimized
          priority
          className="events-page-hero-image"
        />
        <h1 id="events-page-title">Events</h1>
      </section>

      <section className="events-page-offers section" aria-labelledby="events-page-intro">
        <div className="section-inner events-page-inner">
          <div className="events-page-intro">
            <h2 id="events-page-intro">Let The River Café host your next private function.</h2>
            <p>Our experience helps make your event memorable.</p>
            <p className="events-page-hours">Private functions are available Monday to Friday, outside normal restaurant opening hours only.</p>
          </div>

          <div className="events-page-cards">
            {eventTypes.map(event => (
              <article className="events-page-card" key={event.href}>
                <div className="events-page-card-image">
                  <Image src={event.image} alt="" fill unoptimized sizes="(max-width: 639px) 100vw, (max-width: 1120px) 45vw, 30vw" />
                </div>
                <div className="events-page-card-content">
                  <h3>{event.title}</h3>
                  <p className="events-page-card-type">{event.type}</p>
                  <p className="events-page-card-capacity">{event.capacity}</p>
                  <p className="events-page-card-description">{event.description}</p>
                  <a href={event.href} className="events-page-form-link" aria-label={`Enquiry form: ${event.title}`}>Enquiry form</a>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="events-page-gallery section" aria-labelledby="events-gallery-title">
        <div className="section-inner events-page-inner">
          <h2 id="events-gallery-title" className="section-heading">Recent Events Gallery</h2>
          <EventGallery />
        </div>
      </section>
    </>
  );
}
