import type { Metadata } from "next";
import Gallery from "./gallery";

export const metadata: Metadata = {
  title: "The River Café | Gallery",
  description: "Photographs of The River Café, our food, drinks and the surroundings of Karura Forest in Nairobi.",
};

export default function GalleryPage() {
  return (
    <>
      <section className="gallery-section section" aria-labelledby="gallery-title">
        <div className="section-inner gallery-inner">
          <h1 id="gallery-title">Gallery</h1>
          <Gallery />
        </div>
      </section>
      <section className="gallery-mailing section" aria-labelledby="gallery-mailing-heading">
        <div className="section-inner gallery-mailing-inner">
          <h2 id="gallery-mailing-heading">Join our mailing list</h2>
          <p>If you are interested in receiving information on The River Café from time to time please join our mailing list and we will keep you updated.</p>
          <a href="https://eepurl.com/dKVBLI" target="_blank" rel="noopener noreferrer" className="gallery-mailing-link">Mailing List</a>
        </div>
      </section>
    </>
  );
}
