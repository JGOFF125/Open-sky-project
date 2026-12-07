import artemisLaunch from "@/public/images/artemis-i-launch.jpg";
import { deepSpaceImages } from "@/lib/telescopes/deep-space";

const pillars = deepSpaceImages.find(({ id }) => id === "webb-pillars-of-creation");

export const launchArtwork = {
  subject: "launch",
  image: artemisLaunch,
  alt: "Artemis I rising above illuminated clouds at night",
  source: "https://www.flickr.com/photos/nasahqphoto/52504899158/in/photostream/",
  credit: "Artemis I, 2022 · NASA/Joel Kowsky",
};

export const observatoryArtwork = {
  subject: "observatory",
  image: "https://cdn.eso.org/images/screen/potw1224a.jpg",
  alt: "The Milky Way behind the Very Large Telescope at Paranal Observatory",
  source: "https://eso.org/public/images/potw1224a/",
  credit: "Paranal Observatory · ESO/S. Brunier · Cropped",
};

export const deepSpaceArtwork = {
  ...pillars,
  subject: "nebula",
  credit: pillars.name + " · " + pillars.credit,
};
