import Image from "next/image";
import Reviews from "./components/reviews";
import { events, menuHighlights, siteHref } from "./site-links";

export default function Home() {
  return (
    <>
      <section className="hero" aria-labelledby="home-title">
        <Image src="/images/hero.jpg" alt="Bicycles outside The River Café in Karura Forest" fill unoptimized preload sizes="100vw" className="hero-image" />
        <div className="hero-shade" aria-hidden="true" />
        <h1 id="home-title">Welcome to <span>The River Café</span></h1>
      </section>

      <section className="about section" id="about" aria-labelledby="about-heading">
        <div className="section-inner">
          <h2 className="section-heading" id="about-heading">About Us</h2>
          <div className="about-copy">
            <p>The River Café is located inside Karura Forest, one of the world’s largest urban forests. It is accessed from Limuru road, across from the Belgian Embassy in Nairobi.</p>
            <div className="mobile-about-photo">
              <Image src="/images/about-forest.jpg" alt="The River Café set in Karura Forest" width={625} height={353} unoptimized />
            </div>
            <p>The River Café is an al fresco, all-day dining restaurant boasting panoramic forest views, with wide, open spaces and high ceilings. It is simple and welcoming, incorporating a menu that takes advantage of Kenya’s wonderful produce. The menu features continental, à la carte fare including an all-day breakfast.</p>
            <div className="mobile-about-photo">
              <Image src="/images/about-restaurant.jpg" alt="Chefs preparing food in The River Café kitchen" width={1920} height={1280} unoptimized />
            </div>
            <p>The River Café is the perfect place to experience a small part of Kenya’s natural beauty - guests can bird watch, take guided colobus monkey walks, or just sit back to enjoy an intimate lunch followed by a walk or bike ride in the expansive forest. There is simply nowhere like it in Nairobi.</p>
            <p className="about-welcome">Welcome to The River Café – Karura.</p>
          </div>
        </div>
      </section>

      <section className="menu-section section" id="menu" aria-labelledby="menu-heading">
        <div className="section-inner">
          <h2 className="section-heading" id="menu-heading">Our Menu</h2>
          <div className="menu-grid">
            {menuHighlights.map(item => (
              <a className="image-card menu-card" href={siteHref(item.path)} key={item.path}>
                <div className="menu-image">
                  <Image src={item.image} alt={item.alt} fill unoptimized sizes="(max-width: 599px) 90vw, (max-width: 959px) 30vw, 26vw" />
                </div>
                <div className="card-label"><h3>{item.title}</h3><span aria-hidden="true" className="card-arrow">→</span></div>
              </a>
            ))}
          </div>
        </div>
      </section>

      <Reviews />

      <section className="events-section section" id="events" aria-labelledby="events-heading">
        <div className="section-inner">
          <h2 className="section-heading" id="events-heading">Let us make your next event memorable.</h2>
          <p className="events-intro">We have what it takes to host your event</p>
          <div className="event-list">
            {events.map(item => (
              <a href={siteHref(item.path)} key={item.title} className="image-card event-card">
                <div className="event-image">
                  <Image src={item.image} alt={item.alt} fill unoptimized sizes="(max-width: 959px) 92vw, 74vw" />
                </div>
                <div className="event-label">
                  <div><h3>{item.title}</h3><p>{item.description}</p></div>
                  <span aria-hidden="true" className="card-arrow">→</span>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      <div className="evening-image">
        <Image src="/images/event-evening.jpeg" alt="The River Café prepared for an evening event" fill unoptimized sizes="100vw" />
      </div>
    </>
  );
}
