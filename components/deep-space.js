"use client";

import { useId, useState } from "react";
import Image from "next/image";
import { ArrowUpRight, Image as ImageIcon } from "lucide-react";
import {
  deepSpaceImages,
  skyAtlasUrl,
  skySurveys,
  skyTargets,
} from "@/lib/telescopes/deep-space";

export function DeepSpaceArchive() {
  const [selection, setSelection] = useState(0);
  const entry = deepSpaceImages[selection];
  return (
    <section
      id="archive"
      className="deep-space-section"
      aria-labelledby="archive-title"
    >
      <h2 id="archive-title">Telescope image archive</h2>
      <div className="archive-layout">
        <ArchiveImage key={entry.id} entry={entry} />
        <div className="archive-controls">
          <h3>Choose an observation</h3>
          <div
            className="archive-options"
            role="group"
            aria-label="Choose an image"
          >
            {deepSpaceImages.map((image, index) => (
              <button
                key={image.id}
                type="button"
                aria-pressed={selection === index}
                onClick={() => setSelection(index)}
              >
                <ImageIcon size={18} aria-hidden="true" />
                <span>{image.name}<small>{image.telescope}</small></span>
              </button>
            ))}
          </div>
          <p>{entry.description}</p>
          <a
            className="feature-link"
            href={entry.source}
            target="_blank"
            rel="noopener noreferrer"
          >
            Original image and downloads{" "}
            <ArrowUpRight size={14} aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}

function ArchiveImage({ entry }) {
  const [failed, setFailed] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  return (
    <figure className="archive-image">
      {failed ? (
        <p role="status">
          Image unavailable. Open the original image using the link alongside
          this viewer.
        </p>
      ) : (
        <>
          <div
            className="archive-viewport"
            data-zoomed={zoomed}
            role={zoomed ? "region" : undefined}
            aria-label={zoomed ? "Zoomed telescope image" : undefined}
            tabIndex={zoomed ? 0 : undefined}
          >
            <Image
              src={entry.image}
              alt={entry.alt}
              width={entry.width}
              height={entry.height}
              unoptimized
              onError={() => setFailed(true)}
            />
          </div>
          <button
            type="button"
            className="button secondary archive-zoom"
            aria-pressed={zoomed}
            onClick={() => setZoomed(!zoomed)}
          >
            {zoomed ? "Fit image" : "Zoom image"}
          </button>
        </>
      )}
      <figcaption>
        <strong>{entry.name}</strong>
        <a href={entry.source} target="_blank" rel="noopener noreferrer">
          {entry.credit}
        </a>
      </figcaption>
    </figure>
  );
}

export function DeepSkyAtlas() {
  const [target, setTarget] = useState(0);
  const [survey, setSurvey] = useState(0);
  const atlasUrl = skyAtlasUrl(target, survey);
  return (
    <section
      id="atlas"
      className="deep-space-section"
      aria-labelledby="atlas-title"
    >
      <h2 id="atlas-title">Interactive sky atlas</h2>
      <p>
        Pan and zoom through archived sky surveys. Choose a target and compare
        how it appears in visible or near-infrared light.
      </p>
      <div className="atlas-controls">
        <label className="deep-space-select">
          Starting target
          <select
            value={target}
            onChange={(event) => setTarget(Number(event.target.value))}
          >
            {skyTargets.map(({ name }, index) => (
              <option key={name} value={index}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <label className="deep-space-select">
          Sky survey
          <select
            value={survey}
            onChange={(event) => setSurvey(Number(event.target.value))}
          >
            {skySurveys.map(({ id, name }, index) => (
              <option key={id} value={index}>
                {name}
              </option>
            ))}
          </select>
        </label>
      </div>
      <p className="atlas-target-note" aria-live="polite">{skyTargets[target].detail}</p>
      <EmbeddedView
        title="Aladin Lite sky atlas"
        src={atlasUrl}
        openLabel="Load sky atlas"
        closeLabel="Close sky atlas"
        className="sky-atlas-frame"
        requiresWebGL
      />
      <a
        className="feature-link"
        href={atlasUrl}
        target="_blank"
        rel="noopener noreferrer"
      >
        Open in Aladin Lite <ArrowUpRight size={14} aria-hidden="true" />
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    </section>
  );
}

export function EmbeddedView({
  title,
  src,
  openLabel,
  closeLabel,
  className = "deep-space-player",
  requiresWebGL = false,
}) {
  const [view, setView] = useState("closed");
  const open = view !== "closed";
  const panelId = useId();

  function toggle() {
    if (open) {
      setView("closed");
      return;
    }
    const supported =
      !requiresWebGL || document.createElement("canvas").getContext("webgl2");
    setView(supported ? "ready" : "unsupported");
  }

  return (
    <>
      <button
        type="button"
        className="button primary"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={toggle}
      >
        {open ? closeLabel : openLabel}
      </button>
      <div id={panelId} hidden={!open}>
        {view === "unsupported" && (
          <p className="sky-atlas-note" role="status">
            The atlas needs WebGL2.{" "}
            <a className="feature-link" href="#archive">
              View and zoom the telescope images
            </a>{" "}
            in the archive.
          </p>
        )}
        {view === "ready" && (
          <iframe
            className={className}
            title={title}
            src={src}
            referrerPolicy="strict-origin-when-cross-origin"
            allow="encrypted-media; picture-in-picture"
            allowFullScreen
          />
        )}
      </div>
    </>
  );
}
