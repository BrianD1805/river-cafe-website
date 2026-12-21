"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent, TouchEvent } from "react";
import photographs from "./gallery-data.json";

const categories = ["All photos", "The Café", "Food & Drink", "Outdoors"] as const;
type Category = (typeof categories)[number];

export default function Gallery() {
  const [category, setCategory] = useState<Category>("All photos");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const viewer = useRef<HTMLDialogElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const lastTrigger = useRef<HTMLButtonElement | null>(null);
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  const visiblePhotos = category === "All photos" ? photographs : photographs.filter(photo => photo.category === category);
  const activeIndex = visiblePhotos.findIndex(photo => photo.id === selectedId);
  const activePhoto = visiblePhotos[activeIndex];

  useEffect(() => {
    const dialog = viewer.current;
    if (activePhoto && dialog && !dialog.open) {
      dialog.showModal();
      closeButton.current?.focus();
    } else if (!activePhoto && dialog?.open) {
      dialog.close();
    }
  }, [activePhoto]);

  function openPhoto(id: string, trigger: HTMLButtonElement) {
    lastTrigger.current = trigger;
    setSelectedId(id);
  }

  function closeViewer() {
    if (viewer.current?.open) viewer.current.close();
    setSelectedId(null);
  }

  function step(delta: number) {
    setSelectedId(previous => {
      const index = visiblePhotos.findIndex(photo => photo.id === previous);
      if (index < 0) return null;
      return visiblePhotos[(index + delta + visiblePhotos.length) % visiblePhotos.length].id;
    });
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      step(-1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      step(1);
    }
  }

  function handleTouchStart(event: TouchEvent<HTMLDivElement>) {
    const touch = event.touches[0];
    touchStart.current = touch ? { x: touch.clientX, y: touch.clientY } : null;
  }

  function handleTouchEnd(event: TouchEvent<HTMLDivElement>) {
    const start = touchStart.current;
    const touch = event.changedTouches[0];
    touchStart.current = null;
    if (!start || !touch) return;
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy)) step(dx < 0 ? 1 : -1);
  }

  return (
    <>
      <div className="gallery-controls">
        <div className="gallery-filters" role="group" aria-label="Filter gallery photographs">
          {categories.map(item => (
            <button type="button" key={item} aria-pressed={category === item} onClick={() => setCategory(item)}>
              {item}
            </button>
          ))}
        </div>
        <p className="gallery-count" role="status">{visiblePhotos.length} {visiblePhotos.length === 1 ? "photo" : "photos"}</p>
      </div>

      <div className="gallery-masonry">
        {visiblePhotos.map((photo, index) => (
          <button
            type="button"
            key={photo.id}
            data-photo-id={photo.id}
            className="gallery-photo"
            aria-label={`View photo: ${photo.alt}`}
            aria-haspopup="dialog"
            onClick={event => openPhoto(photo.id, event.currentTarget)}
          >
            <Image
              src={photo.thumbnail}
              alt={photo.alt}
              width={photo.thumbnailWidth}
              height={photo.thumbnailHeight}
              unoptimized
              loading={index < 3 ? "eager" : "lazy"}
            />
            <span className="gallery-photo-expand" aria-hidden="true">+</span>
          </button>
        ))}
      </div>

      <dialog
        ref={viewer}
        className="gallery-viewer"
        aria-label="Photo viewer"
        onKeyDown={handleKeyDown}
        onCancel={event => { event.preventDefault(); closeViewer(); }}
        onClose={() => {
          setSelectedId(null);
          lastTrigger.current?.focus();
        }}
      >
        {activePhoto && (
          <>
            <div className="viewer-top">
              <span className="viewer-counter" aria-live="polite">{activeIndex + 1} / {visiblePhotos.length}</span>
              <button ref={closeButton} type="button" className="viewer-button viewer-close" onClick={closeViewer} aria-label="Close photo viewer">×</button>
            </div>
            <div className="viewer-stage" onTouchStart={handleTouchStart} onTouchEnd={handleTouchEnd}>
              <Image
                key={activePhoto.id}
                src={activePhoto.src}
                alt={activePhoto.alt}
                width={activePhoto.width}
                height={activePhoto.height}
                unoptimized
                loading="eager"
                className="viewer-image"
              />
            </div>
            <div className="viewer-bottom">
              <button type="button" className="viewer-button" aria-label="Previous photo" onClick={() => step(-1)}>‹</button>
              <p className="viewer-caption" aria-live="polite">{activePhoto.alt}</p>
              <button type="button" className="viewer-button" aria-label="Next photo" onClick={() => step(1)}>›</button>
            </div>
          </>
        )}
      </dialog>
    </>
  );
}
