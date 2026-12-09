import { describe, expect, it } from "vitest";
import sources from "../data/telescopes.json";
import { groupGroundLocations } from "../lib/ground-locations";
import {
  allSkySurvey,
  highDetailSurvey,
  skyAtlasUrl,
  skySurveyCoversTarget,
  skySurveys,
  skyTargets,
} from "../lib/telescopes/deep-space";
import {
  parseNetworkImage,
  parseSolarImage,
} from "../lib/telescopes/solar-image";
describe("Telescope source records", () => {
  it("contains unique free resources with verification and access requirements", () => {
    expect(new Set(sources.map(({ id }) => id)).size).toBe(sources.length);
    expect(sources.map(({ locationName }) => locationName.split(", ").at(-1)))
      .toEqual(expect.arrayContaining(["Australia", "China", "Russia", "France", "Germany", "India"]));
    for (const source of sources) {
      expect(source.cost).toBe("free");
      expect(new URL(source.providerUrl).protocol).toBe("https:");
      expect(new URL(source.verificationUrl).protocol).toBe("https:");
      expect([
        "broadcast",
        "telescope-images",
        "telescope-replay",
        "image-request",
        "course-access",
        "webcam",
        "observation-info",
        "site-info",
      ]).toContain(source.accessType);
      expect(source.requirements.length).toBeGreaterThan(0);
      expect(source.limitations.length).toBeGreaterThan(0);
      expect(source.verifiedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });
  it("keeps space telescopes off Earth markers and labels approximate ground positions", () => {
    expect(
      sources.find(({ id }) => id === "space-telescope-live").latitude,
    ).toBeNull();
    for (const source of sources.filter(({ latitude }) => latitude !== null)) {
      expect(Math.abs(source.latitude)).toBeLessThanOrEqual(90);
      expect(Math.abs(source.longitude)).toBeLessThanOrEqual(180);
      expect(source.locationNotes.length).toBeGreaterThan(0);
    }
  });
});

describe("Ground map", () => {
  it("includes permanent spaceports without a launch feed and excludes them when the layer is off", () => {
    const groups = groupGroundLocations(sources, []);
    const sites = groups.flatMap(({ resources }) => resources)
      .filter(({ type }) => type === "launch-site");
    expect(sites.map(({ location }) => location.split(", ").at(-1)))
      .toEqual(expect.arrayContaining(["Norway", "Sweden", "Australia", "French Guiana"]));
    expect(sites.every(({ href }) => new URL(href).protocol === "https:")).toBe(true);
    expect(groupGroundLocations(sources, [], false).every(({ type }) => type === "telescope")).toBe(true);
  });
});

describe("Sky atlas", () => {
  it("offers Pan-STARRS for the opening target and keeps southern targets available in DSS2", () => {
    const south = skyTargets.findIndex(({ name }) => name === "Carina Nebula");
    expect(skySurveyCoversTarget(highDetailSurvey, 0)).toBe(true);
    expect(skySurveyCoversTarget(highDetailSurvey, south)).toBe(false);
    expect(skySurveyCoversTarget(allSkySurvey, south)).toBe(true);
    expect(new URL(skyAtlasUrl(0, highDetailSurvey)).searchParams.get("hips"))
      .toBe("P/PanSTARRS/DR1/color-i-r-g");
  });

  it("opens the selected target in the chosen survey", () => {
    const target = skyTargets.findIndex(({ name }) => name === "Omega Centauri");
    const link = new URL(skyAtlasUrl(target, 1));
    expect(link.hostname).toBe("aladin.cds.unistra.fr");
    expect(link.searchParams.get("hips")).toBe(skySurveys[1].id);
    expect(link.searchParams.get("dec")).toBe("-47.48");
    expect(link.searchParams.get("fov")).toBe("1.2");
    expect(new URL(skyAtlasUrl(0)).searchParams.get("hips")).toBe(skySurveys[0].id);
  });
});

describe("Cerro Tololo latest-image feed", () => {
  const feed = "/HA/hav/202611/20261124/20261124223042Ch.jpg:705";
  it("uses the telescope exposure time and the official image host", () => {
    expect(parseSolarImage(feed + "\n")).toEqual({
      capturedAt: "2026-11-24T22:30:42.000Z",
      source: "cerro-tololo",
      imageUrl:
        "https://gong2.nso.edu/ftp/HA/hav/202611/20261124/20261124223042Ch.jpg",
    });
  });
  it("rejects other stations, invalid timestamps, and unexpected image paths", () => {
    for (const invalid of [
      feed.replace("Ch", "Bh"),
      feed.replaceAll("20261124", "20261131"),
      feed.replace("/202611/", "/202610/"),
      "https://example.org/frame.jpg:4",
      "Unavailable",
    ]) {
      expect(parseSolarImage(invalid)).toBeNull();
    }
  });
});

describe("GONG telescope network fallback", () => {
  it("labels a Helioviewer frame with its real capture time and network source", () => {
    const frame = parseNetworkImage({
      id: "194263735",
      date: "2026-11-25 05:59:02",
    });
    expect(frame).toEqual({
      capturedAt: "2026-11-25T05:59:02.000Z",
      imageUrl:
        "https://api.helioviewer.org/v2/downloadImage/?id=194263735&width=512&type=jpg",
      source: "gong-network",
    });
    expect(
      parseNetworkImage({ id: "12&format=jpg", date: "2026-11-25 05:59:02" }),
    ).toBeNull();
    expect(
      parseNetworkImage({ id: 12, date: "2026-02-30 00:10:00" }),
    ).toBeNull();
  });
});
