"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Pause, Play, X } from "lucide-react";
import { resourceHref } from "@/lib/resources";
import compactTexture from "@/public/images/earth-blue-marble-1536.jpg";
import detailedTexture from "@/public/images/earth-blue-marble-4096.jpg";
import { createEarthRenderer, earthPoint, earthScale, projectPoint, toRadians } from "./earth-renderer";

const FULL_TURN = 2 * Math.PI;
const fallbackTexture = "/images/earth-blue-marble.jpg";
const toTurn = (angle) => ((angle % FULL_TURN) + FULL_TURN) % FULL_TURN;

function groupLocations(telescopes, launches) {
  const groups = new Map();
  for (const [type, records] of [["telescope", telescopes], ["launch", launches]]) {
    for (const record of records) {
      const { latitude, longitude } = record;
      if (!Number.isFinite(latitude) || !Number.isFinite(longitude) ||
          Math.abs(latitude) > 90 || Math.abs(longitude) > 180) continue;
      const key = `${type}:${latitude.toFixed(3)},${longitude.toFixed(3)}`;
      if (!groups.has(key)) groups.set(key, {
        key, type, latitude, longitude,
        name: type === "launch" ? /^(unknown pad|to be announced)$/i.test(record.pad) ? record.location : record.pad || record.location : record.locationName,
        resources: [],
      });
      groups.get(key).resources.push({
        name: record.name,
        href: resourceHref({ resourceType: type, resourceId: record.id }),
      });
    }
  }
  return [...groups.values()];
}

export function EarthScene({ telescopes, launches, demo }) {
  const locations = useMemo(() => groupLocations(telescopes, launches), [telescopes, launches]);
  const mount = useRef(null);
  const markers = useRef(new Map());
  const angle = useRef(toTurn(-16 * toRadians));
  const motion = useRef({ paused: false, hover: false });
  const redraw = useRef(() => {});
  const closeButton = useRef(null);
  const opener = useRef(null);
  const [paused, setPaused] = useState(false);
  const [status, setStatus] = useState("loading");
  const [selected, setSelected] = useState(null);

  function pause(value) {
    motion.current.paused = value;
    setPaused(value);
    redraw.current();
  }

  function select(location, element) {
    opener.current = element;
    angle.current = toTurn(-Math.PI / 2 - location.longitude * toRadians);
    setSelected(location);
    pause(true);
  }

  function close() {
    setSelected(null);
    opener.current?.focus();
  }

  function turn(direction) {
    angle.current = toTurn(angle.current + direction * Math.PI / 6);
    setSelected(null);
    pause(true);
  }

  useEffect(() => {
    if (selected) closeButton.current?.focus({ preventScroll: true });
  }, [selected]);

  useEffect(() => {
    const host = mount.current;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const points = locations.map(({ key, latitude, longitude }) => ({
      key, point: earthPoint(latitude, longitude),
    }));
    let disposed = false;
    let renderer;
    let frame = 0;
    let lastFrame = null;
    let renderedAngle;
    let dirty = true;
    let visible = true;
    let cleanup = () => {};

    function animate() {
      return visible && !document.hidden && !motion.current.paused && !motion.current.hover;
    }

    function requestDraw() {
      if (renderer && !frame && visible && !document.hidden) {
        frame = requestAnimationFrame(draw);
      }
    }
    redraw.current = requestDraw;

    function draw(now) {
      frame = 0;
      const moving = animate();
      const elapsed = lastFrame === null ? 0 : now - lastFrame;
      if (moving && lastFrame !== null && elapsed < renderer.frameInterval && !dirty) {
        requestDraw();
        return;
      }
      if (moving) angle.current = toTurn(angle.current + Math.min(elapsed, 48) * 0.000065);
      lastFrame = moving ? now : null;

      if (dirty || renderedAngle !== angle.current) {
        renderer.draw(angle.current);
        const cosine = Math.cos(angle.current);
        const sine = Math.sin(angle.current);
        for (const { key, point } of points) {
          const button = markers.current.get(key);
          if (!button) continue;
          const [x, y, z] = projectPoint(point, cosine, sine);
          button.hidden = z <= 0.08;
          if (!button.hidden) {
            button.style.left = (50 + x * 50 / earthScale) + "%";
            button.style.top = (50 - y * 50 / earthScale) + "%";
          }
        }
        renderedAngle = angle.current;
        dirty = false;
      }
      if (moving) requestDraw();
    }

    function applyMotionPreference() {
      motion.current.paused = reduced.matches;
      setPaused(reduced.matches);
      requestDraw();
    }

    async function initialize() {
      const image = new Image();
      const saveData = navigator.connection?.saveData;
      const texture = host.clientWidth < 480 || saveData ? compactTexture : detailedTexture;
      image.src = texture.src;
      try {
        await image.decode();
      } catch {
        if (disposed) return;
        image.src = fallbackTexture;
        await image.decode();
      }
      if (disposed) return;

      function install(preferWebGL) {
        if (renderer) {
          renderer.canvas.remove();
          renderer.dispose();
        }
        renderer = createEarthRenderer(image, preferWebGL);
        if (!renderer) {
          if (frame) cancelAnimationFrame(frame);
          frame = 0;
          setStatus("fallback");
          return;
        }
        renderer.canvas.setAttribute("aria-hidden", "true");
        renderer.canvas.addEventListener("webglcontextlost", () => install(false), { once: true });
        host.prepend(renderer.canvas);
        resize();
        setStatus("ready");
      }

      function resize() {
        if (!renderer) return;
        renderer.resize(host.clientWidth);
        dirty = true;
        requestDraw();
      }

      const sizeObserver = new ResizeObserver(resize);
      const visibilityObserver = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        lastFrame = null;
        requestDraw();
      });
      function onVisibilityChange() {
        lastFrame = null;
        requestDraw();
      }
      cleanup = () => {
        if (frame) cancelAnimationFrame(frame);
        sizeObserver.disconnect();
        visibilityObserver.disconnect();
        reduced.removeEventListener("change", applyMotionPreference);
        document.removeEventListener("visibilitychange", onVisibilityChange);
        renderer?.canvas.remove();
        renderer?.dispose();
      };

      applyMotionPreference();
      install(true);
      sizeObserver.observe(host);
      visibilityObserver.observe(host);
      reduced.addEventListener("change", applyMotionPreference);
      document.addEventListener("visibilitychange", onVisibilityChange);
    }

    initialize().catch(() => {
      if (!disposed) {
        cleanup();
        renderer = null;
        setStatus("fallback");
      }
    });
    return () => {
      disposed = true;
      redraw.current = () => {};
      cleanup();
    };
  }, [locations]);

  return (
    <section className="earth-scene globe-scene" aria-label="Earth and observing locations">
      <div className={`globe-viewport globe-${status}`} ref={mount}
        onPointerEnter={(event) => { if (event.pointerType === "mouse") motion.current.hover = true; }}
        onPointerLeave={() => { motion.current.hover = false; redraw.current(); }}>
        <div className="globe-halo" aria-hidden="true" />
        {status !== "ready" && <p className="globe-status" role="status">
          {status === "loading" ? "Loading Earth…" : "Globe rendering unavailable. Explore the locations below."}
        </p>}
        {locations.map((location) => (
          <button key={location.key} type="button" className={`globe-pin pin-${location.type}`}
            ref={(element) => { if (element) markers.current.set(location.key, element); else markers.current.delete(location.key); }}
            onClick={(event) => select(location, event.currentTarget)} onFocus={() => pause(true)}
            aria-label={`${location.type === "launch" ? "Launch site" : "Telescope"}: ${location.name}`}
            title={location.name} hidden />
        ))}
      </div>
      <div className="globe-toolbar">
        <button type="button" onClick={() => turn(-1)} aria-label="Rotate Earth west" disabled={status !== "ready"}><ChevronLeft size={16} /></button>
        <button type="button" onClick={() => pause(!paused)} disabled={status !== "ready"}>
          {paused ? <Play size={13} /> : <Pause size={13} />}{paused ? "Play rotation" : "Pause rotation"}
        </button>
        <button type="button" onClick={() => turn(1)} aria-label="Rotate Earth east" disabled={status !== "ready"}><ChevronRight size={16} /></button>
      </div>
      <div className="globe-legend"><span><i className="legend-telescope" /> Telescopes</span><span><i className="legend-launch" /> {demo ? "Sample launch sites" : "Upcoming launch sites"}</span></div>
      {selected && <aside className="globe-detail" aria-label="Selected location">
        <button className="globe-close" type="button" aria-label="Close location details" ref={closeButton} onClick={close}><X size={16} /></button>
        <span className="eyebrow">{selected.type === "launch" ? "Launch site" : "Observing location"}</span>
        <h2>{selected.name}</h2>
        <p>{selected.latitude.toFixed(2)}°, {selected.longitude.toFixed(2)}° · Approximate ground location</p>
        {selected.resources.map((resource) => <Link key={resource.href} href={resource.href}>{resource.name} ↗</Link>)}
      </aside>}
      <details className="globe-locations"><summary>Browse all {locations.length} ground locations</summary>
        <div>{locations.map((location) => <button key={location.key} type="button" onClick={(event) => select(location, event.currentTarget)}>{location.name} <span>{location.type === "launch" ? "Launch" : "Telescope"}</span></button>)}</div>
      </details>
      <p className="globe-credit"><a href="https://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/base-map/" target="_blank" rel="noreferrer">NASA Blue Marble: Next Generation</a> · Geographic illustration</p>
    </section>
  );
}
