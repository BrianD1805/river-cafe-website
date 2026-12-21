"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent, TouchEvent } from "react";
import photos from "./event-gallery-data.json";

export default function EventGallery() {
  const [selected, setSelected] = useState<number | null>(null);
  const viewer = useRef<HTMLDialogElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const lastTrigger = useRef<HTMLButtonElement | null>(null);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const photo = selected === null ? null : photos[selected];

  useEffect(() => {
    const dialog = viewer.current;
    if (photo && dialog && !dialog.open) {
      dialog.showModal();
      closeButton.current?.focus();
    } else if (!photo && dialog?.open) {
      dialog.close();
    }
  }, [photo]);

  function closeViewer() {
    if (viewer.current?.open) viewer.current.close();
    setSelected(null);
  }

  function step(delta: number) {
    setSelected(current => current === null ? null : (current + delta + photos.length) % photos.length);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      step(event.key === "ArrowLeft" ? -1 : 1);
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
      <div className="events-gallery-grid">
        {photos.map((item, index) => (
          <button
            key={item.id}
            className="events-gallery-photo"
            type="button"
            aria-label={`View event photo ${index + 1} of ${photos.length}: ${item.alt}`}
            aria-haspopup="dialog"
            onClick={event => {
              lastTrigger.current = event.currentTarget;
              setSelected(index);
            }}
          >
            <span className="events-gallery-tile">
            <Image
              src={item.src}
              alt={item.alt}
              width={item.width}
              height={item.height}
              unoptimized
              loading="lazy"
            />
            </span>
          </button>
        ))}
      </div>

      <dialog
        ref={viewer}
        className="gallery-viewer events-gallery-viewer"
        aria-label="Event photo viewer"
        onKeyDown={handleKeyDown}
        onCancel={event => { event.preventDefault(); closeViewer(); }}
        onClose={() => {
          setSelected(null);
          lastTrigger.current?.focus();
        }}
      >
        {photo && selected !== null && (
          <>
            <div className="viewer-top">
              <span className="viewer-counter" aria-live="polite">{selected + 1} / {photos.length}</span>
              <button ref={closeButton} type="button" className="viewer-button viewer-close" onClick={closeViewer} aria-label="Close photo viewer">×</button>
            </div>
            <div className="viewer-stage" onTouchStart={handleTouchStart} onTouchEnd={handleTouchEnd}>
              <Image key={photo.id} src={photo.src} alt={photo.alt} width={photo.width} height={photo.height} unoptimized loading="eager" className="viewer-image" />
            </div>
            <div className="viewer-bottom">
              <button type="button" className="viewer-button" aria-label="Previous photo" onClick={() => step(-1)}>‹</button>
              <button type="button" className="viewer-button" aria-label="Next photo" onClick={() => step(1)}>›</button>
            </div>
          </>
        )}
      </dialog>
    </>
  );
}
