"use client";

import { useEffect, useRef, useState } from "react";
import { allSkySurvey, highDetailSurvey, skySurveys, skyTargets } from "@/lib/telescopes/deep-space";

export function AladinSurveyViewer({ target, survey, showLabels, hostedUrl }) {
  const frame = useRef(null);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    if (status !== "loading") return;
    const timeout = window.setTimeout(() => setStatus("failed"), 25000);
    return () => window.clearTimeout(timeout);
  }, [status]);

  useEffect(() => {
    if (status === "failed") return;
    function sendSettings() {
      // The sandbox makes the frame's origin opaque. This message only contains sky presets.
      frame.current?.contentWindow?.postMessage({
        type: "opensky-aladin-settings",
        settings: {
          target: skyTargets[target],
          survey: skySurveys[survey].source,
          overviewSurvey: skySurveys[allSkySurvey].source,
          detailSurvey: skySurveys[highDetailSurvey].source,
          showLabels,
          targets: skyTargets,
        },
      }, "*");
    }
    function receiveStatus(event) {
      if (
        event.source !== frame.current?.contentWindow ||
        event.origin !== "null" ||
        event.data?.type !== "opensky-aladin-status"
      ) return;
      if (event.data.status === "request-settings") sendSettings();
      if (event.data.status === "ready") setStatus("ready");
      if (event.data.status === "failed") setStatus("failed");
    }
    window.addEventListener("message", receiveStatus);
    sendSettings();
    return () => window.removeEventListener("message", receiveStatus);
  }, [target, survey, showLabels, status]);

  const fallback = status === "failed";
  return (
    <div className="atlas-frame-wrap">
      <iframe
        key={fallback ? "hosted" : "integrated"}
        ref={frame}
        id="sky-viewer-frame"
        className="sky-atlas-frame"
        title="Aladin Lite sky atlas"
        src={fallback ? hostedUrl : "/aladin-viewer.html"}
        loading="eager"
        sandbox={fallback ? undefined : "allow-scripts"}
        referrerPolicy="strict-origin-when-cross-origin"
        allowFullScreen
      />
      {status === "loading" && <p className="atlas-loading" role="status">Loading Aladin Lite…</p>}
      {fallback && (
        <p className="sky-atlas-note" role="status">
          Using the hosted Aladin viewer. The atlas link above also opens it in a new tab.
        </p>
      )}
    </div>
  );
}
