"use client";

import { useId, useState } from "react";
import Image from "next/image";
import { ArrowUpRight, Image as ImageIcon } from "lucide-react";
import { AladinSurveyViewer } from "@/components/aladin-survey-viewer";
import { ObserverLocation } from "@/components/observer-location";
import {
  deepSpaceImages,
  allSkySurvey,
  highDetailSurvey,
  skyAtlasUrl,
  skySurveyCoversTarget,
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

const skyViewers = [
  {
    id: "aladin",
    name: "Aladin Lite",
    title: "Aladin Lite sky atlas",
    description: "Pan and zoom through archived sky surveys in visible or near-infrared light.",
  },
  {
    id: "stellarium",
    name: "Stellarium Web",
    title: "Stellarium Web planetarium",
    url: "https://stellarium.com/sky/",
    description: "Set a location and time to see which stars, constellations, and planets are above the horizon.",
  },
  {
    id: "wwt",
    name: "WorldWide Telescope",
    title: "WorldWide Telescope research viewer",
    url: "https://web.wwtassets.org/research/latest/",
    description: "Explore the sky through astronomical imagery and compare different survey layers.",
  },
];

export function DeepSkyAtlas() {
  const [viewer, setViewer] = useState(skyViewers[0]);
  const [target, setTarget] = useState(0);
  const [survey, setSurvey] = useState(highDetailSurvey);
  const [showLabels, setShowLabels] = useState(true);
  const [location, setLocation] = useState(null);
  const [finding, setFinding] = useState(false);
  const [locationError, setLocationError] = useState("");
  const isAladin = viewer.id === "aladin";
  const isStellarium = viewer.id === "stellarium";
  const activeSurvey = skySurveys[survey];
  const highDetailAvailable = skySurveyCoversTarget(highDetailSurvey, target);
  let viewerUrl = viewer.url ?? skyAtlasUrl(target, survey);
  if (isStellarium && location) {
    const url = new URL(viewerUrl);
    url.searchParams.set("lat", location.latitude.toFixed(3));
    url.searchParams.set("lng", location.longitude.toFixed(3));
    viewerUrl = url.href;
  }

  function chooseTarget(nextTarget) {
    setTarget(nextTarget);
    if (!skySurveyCoversTarget(survey, nextTarget)) setSurvey(allSkySurvey);
  }

  function requestLocation() {
    setLocationError("");
    if (!navigator.geolocation) {
      setLocationError("Location is unavailable. Choose your city in Stellarium.");
      return;
    }
    setFinding(true);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setLocation({
          latitude: Number(coords.latitude.toFixed(3)),
          longitude: Number(coords.longitude.toFixed(3)),
        });
        setFinding(false);
      },
      (error) => {
        setLocationError(error.code === 1
          ? "Location access was denied. Choose your city in Stellarium."
          : "Your location could not be found. Try again or choose your city in Stellarium.");
        setFinding(false);
      },
      { timeout: 10000 },
    );
  }
  return (
    <section
      id="atlas"
      className="deep-space-section atlas-section"
      aria-labelledby="atlas-title"
    >
      <h1 id="atlas-title">Interactive sky atlas</h1>
      <div className="atlas-viewer-bar">
        <div className="atlas-viewer-options" role="group" aria-label="Sky viewer">
          {skyViewers.map((option) => (
            <button
              key={option.id}
              type="button"
              aria-pressed={viewer === option}
              aria-controls="sky-viewer-frame"
              onClick={() => setViewer(option)}
            >
              {option.name}
            </button>
          ))}
        </div>
        <a
          className="feature-link"
          href={viewerUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          Open {viewer.name} <ArrowUpRight size={14} aria-hidden="true" />
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      </div>
      <p>{viewer.description}</p>
      {isAladin && (
        <div className="atlas-controls">
          <label className="deep-space-select">
            Starting target
            <select
              value={target}
              onChange={(event) => chooseTarget(Number(event.target.value))}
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
                <option key={id} value={index} disabled={!skySurveyCoversTarget(index, target)}>
                  {name}
                </option>
              ))}
            </select>
          </label>
          <label className="atlas-label-toggle">
            <input
              type="checkbox"
              checked={showLabels}
              onChange={(event) => setShowLabels(event.target.checked)}
            />
            Label OpenSky targets
          </label>
        </div>
      )}
      {isAladin && !highDetailAvailable && (
        <p className="atlas-survey-note">DSS2 and 2MASS cover this southern target.</p>
      )}
      {isStellarium && (
        <ObserverLocation
          location={location}
          finding={finding}
          error={locationError}
          onRequest={requestLocation}
          onClear={() => { setLocation(null); setLocationError(""); }}
        />
      )}
      {isAladin ? (
        <AladinSurveyViewer target={target} survey={survey} showLabels={showLabels} hostedUrl={viewerUrl} />
      ) : (
        <iframe
          key={viewer.id}
          id="sky-viewer-frame"
          className="sky-atlas-frame"
          title={viewer.title}
          src={viewerUrl}
          loading="eager"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />
      )}
      {isAladin && (
        <>
          <p className="atlas-target-note" aria-live="polite">{skyTargets[target].detail}</p>
          {activeSurvey.reference && (
            <p className="atlas-survey-note">
              Pan-STARRS covers skies north of about 30° south. DSS2 fills gaps in the optical view.{" "}
              <a className="feature-link" href={activeSurvey.reference} target="_blank" rel="noopener noreferrer">
                {activeSurvey.credit}
              </a>
            </p>
          )}
        </>
      )}
      <p className="sky-atlas-note">
        If the atlas has trouble loading, try the{" "}
        <a className="feature-link" href="#archive">telescope image archive</a>.
      </p>
    </section>
  );
}

export function EmbeddedView({
  title,
  src,
  openLabel,
  closeLabel,
}) {
  const [open, setOpen] = useState(false);
  const panelId = useId();

  return (
    <>
      <button
        type="button"
        className="button primary"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen(!open)}
      >
        {open ? closeLabel : openLabel}
      </button>
      <div id={panelId} hidden={!open}>
        {open && (
          <iframe
            className="deep-space-player"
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
