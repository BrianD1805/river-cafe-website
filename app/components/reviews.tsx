"use client";

import Image from "next/image";
import { useState } from "react";

export const reviews = [
  {
    title: "Beautiful location and lovely food.",
    body: "We had lunch here between business meetings with overseas guests and really enjoyed the beautiful location and food. The menu is simple with good choices and well executed. Service is efficient. Lovely lunch spot if in the area.",
    author: "Dsbali, Dubai",
  },
  {
    title: "A lovely place for lunch in the Karura Forest.",
    body: "A restaurant in the middle of the Karura Forest, famous for having been saved from development by the Nobel Pirze winner Prof Wangari Mathai. The menu has a wide variety and the food is very good. The food is matched well by attentive service and a good variety of drinks. It is a favourite place for people who go for a walk and then come here for brunch/lunch in these peaceful surroundings.",
    author: "CossyWombat, Diani Beach, Kenya",
  },
  {
    title: "Oasis in the forest.",
    body: "Karura forest is a gem for those living in Nairobi. Miles of forest walks and cycle rides await and what better way to relax afterwards than in the River Cafe.",
    author: "Andrew D, Tenterden, United Kingdom",
  },
  {
    title: "Great food, great service,",
    body: "Great food, great service, great staff. amazing scenery... what can I say... Asante Sana. I came with a big group and you managed to cater to all of us speedily and efficiently. Kudos, Good job!",
    author: "Mogusu Angela, via Facebook",
  },
  {
    title: "The best service",
    body: "The best service I have recieved today! It was a cold morning, we were given blankets and sweet looking jikos to keep warm! The food was amazing and service was good too.",
    author: "Nutan Shah, via Facebook",
  },
];

export default function Reviews() {
  const [index, setIndex] = useState(0);
  const review = reviews[index];
  const step = (delta: number) => setIndex(previous => (previous + delta + reviews.length) % reviews.length);
  return (
    <section className="reviews-section" aria-label="Guest reviews" id="reviews">
      <Image src="/images/reviews.jpg" alt="" fill unoptimized className="reviews-background" sizes="100vw" />
      <div className="reviews-overlay" aria-hidden="true" />
      <div className="reviews-inner">
        <span className="quotation-mark" aria-hidden="true">“</span>
        <div className="review-content" aria-live="polite" aria-atomic="true">
          <figure className="review">
            <blockquote>
              <h2>{review.title}</h2>
              <p>{review.body}</p>
            </blockquote>
            <figcaption>{review.author}</figcaption>
          </figure>
        </div>
        <div className="review-controls" aria-label="Review slide controls">
          <button type="button" className="review-arrow" aria-label="Previous review" onClick={() => step(-1)}>‹</button>
          <div className="review-dots">
            {reviews.map((item, position) => (
              <button type="button" key={item.author} aria-label={`Show review ${position + 1} of ${reviews.length}`} aria-pressed={index === position} onClick={() => setIndex(position)}><span /></button>
            ))}
          </div>
          <button type="button" className="review-arrow" aria-label="Next review" onClick={() => step(1)}>›</button>
        </div>
      </div>
    </section>
  );
}
