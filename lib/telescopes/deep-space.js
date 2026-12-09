export const deepSpaceImages = [
  {
    id: "webb-first-deep-field",
    name: "Webb’s First Deep Field",
    telescope: "James Webb · NIRCam",
    description:
      "Gravity from the galaxy cluster SMACS 0723 bends light from more distant galaxies into arcs.",
    alt: "A dense field of galaxies, bright stars, and curved orange arcs around the SMACS 0723 cluster",
    image: "https://cdn.esawebb.org/archives/images/screen/weic2209a.jpg",
    source: "https://esawebb.org/images/weic2209a/",
    credit: "NASA, ESA, CSA, and STScI",
    width: 1280,
    height: 1306,
  },
  {
    id: "hubble-extreme-deep-field",
    name: "Hubble eXtreme Deep Field",
    telescope: "Hubble · ACS and WFC3",
    description:
      "A decade of Hubble observations reveals about 5,500 galaxies in a tiny patch of the sky.",
    alt: "Thousands of galaxies of different shapes and colors in the dark Hubble eXtreme Deep Field",
    image: "https://cdn.esahubble.org/archives/images/screen/heic1214a.jpg",
    source: "https://esahubble.org/images/heic1214a/",
    credit:
      "NASA, ESA, G. Illingworth, D. Magee, and P. Oesch (University of California, Santa Cruz), R. Bouwens (Leiden University), and the HUDF09 Team",
    width: 1280,
    height: 1117,
  },
  {
    id: "webb-pillars-of-creation",
    name: "Pillars of Creation",
    telescope: "James Webb · NIRCam",
    description:
      "Webb’s infrared view exposes newly forming stars within the dusty pillars of the Eagle Nebula.",
    alt: "Towering brown pillars of dust and gas outlined against a star field in the Eagle Nebula",
    image: "https://cdn.esawebb.org/archives/images/screen/weic2216a.jpg",
    source: "https://esawebb.org/images/weic2216a/",
    credit:
      "NASA, ESA, CSA, STScI; J. DePasquale, A. Koekemoer, A. Pagan (STScI).",
    width: 1280,
    height: 1280,
  },
];

export const skyTargets = [
  {
    name: "Andromeda Galaxy", ra: "10.6847", dec: "41.2687", fov: "4",
    detail: "Look for the bright galactic core and the broad disk around it.",
  },
  {
    name: "Orion Nebula", ra: "83.8221", dec: "-5.3911", fov: "2",
    detail: "This glowing cloud in Orion's sword is a stellar nursery.",
  },
  {
    name: "Eagle Nebula", ra: "274.7306", dec: "-13.8067", fov: "1",
    detail: "Explore the star-forming region that contains the Pillars of Creation.",
  },
  {
    name: "Carina Nebula", ra: "161.0", dec: "-59.7", fov: "3",
    detail: "Pan across this southern stellar nursery, home to the massive star Eta Carinae.",
  },
  {
    name: "Tarantula Nebula", ra: "84.675", dec: "-69.10", fov: "1.5",
    detail: "Look for the bright knots of young stars in the Large Magellanic Cloud.",
  },
  {
    name: "Omega Centauri", ra: "201.697", dec: "-47.48", fov: "1.2",
    detail: "Zoom in from the surrounding star field toward the globular cluster's dense core.",
  },
  {
    name: "Sombrero Galaxy", ra: "189.997", dec: "-11.623", fov: "0.6",
    detail: "Look for the thin dust lane cutting across the galaxy's bright bulge.",
  },
];

export const skySurveys = [
  { name: "Visible light · DSS2", id: "P/DSS2/color", source: "https://alasky.cds.unistra.fr/DSS/DSSColor" },
  { name: "Near-infrared · 2MASS", id: "P/2MASS/color", source: "https://alasky.cds.unistra.fr/2MASS/Color" },
  {
    name: "High detail · Pan-STARRS",
    id: "P/PanSTARRS/DR1/color-i-r-g",
    source: "https://alasky.cds.unistra.fr/Pan-STARRS/DR1/color-i-r-g",
    minimumDeclination: -30,
    credit: "Pan-STARRS1 DR1 · University of Hawaiʻi and CDS",
    reference: "https://doi.org/10.26093/cds/aladin/598a-0e",
  },
];

export const allSkySurvey = 0;
export const highDetailSurvey = 2;

export function skySurveyCoversTarget(surveyIndex, targetIndex) {
  const { minimumDeclination = -90 } = skySurveys[surveyIndex];
  return Number(skyTargets[targetIndex].dec) >= minimumDeclination;
}

export function skyAtlasUrl(targetIndex, surveyIndex = 0) {
  const { ra, dec, fov } = skyTargets[targetIndex];
  const url = new URL("https://aladin.cds.unistra.fr/AladinLite/");
  url.search = new URLSearchParams({
    ra,
    dec,
    fov,
    hips: skySurveys[surveyIndex].id,
    theme: "dark",
  });
  return url.href;
}
