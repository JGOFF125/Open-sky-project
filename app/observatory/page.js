import Link from "next/link";
import { ArrowRight, ArrowUpRight, MapPin } from "lucide-react";
import {
  DeepSkyAtlas,
  DeepSpaceArchive,
  EmbeddedView,
} from "@/components/deep-space";

export const metadata = {
  title: "Observatory",
  description: "Explore the sky with Aladin Lite, Stellarium Web and WorldWide Telescope, and discover observing resources around the world.",
};

const observingResources = [
  {
    id: "russia",
    name: "Russia",
    summary: "Check the BTA optical telescope’s schedule, explore the RATAN-600 radio telescope, or browse the ART-XC X-ray survey from Spektr-RG.",
    ground: [
      ["BTA observing schedules", "sao-bta-observatory"],
      ["RATAN-600 radio telescope", "ratan-600-observatory"],
    ],
    links: [
      ["Spektr-RG X-ray catalog", "https://zenodo.org/records/11191945"],
      ["Read the IKI mission overview", "https://iki.cosmos.ru/en/research/missions/spektr-rg"],
    ],
  },
  {
    id: "india",
    name: "India",
    summary: "Discover the Himalayan Chandra Telescope in Hanle and explore AstroSat images and archival observations from ISRO.",
    ground: [["Hanle observatory and telescope", "hanle-observatory"]],
    links: [
      ["See AstroSat images", "https://www.issdc.gov.in/astro.html"],
      ["Browse public data archives", "https://www.issdc.gov.in/AS1_Data_Download.html"],
    ],
  },
  {
    id: "china",
    name: "China",
    summary: "Learn about the FAST radio telescope in Guizhou and follow Einstein Probe reports on stellar flares and other short-lived X-ray events.",
    ground: [["FAST Radio Telescope", "fast-radio-observatory"]],
    links: [
      ["Read reports on NASA GCN", "https://gcn.nasa.gov/circulars?query=%22Einstein+Probe%22"],
      ["Visit the CAS science center", "https://ep.bao.ac.cn/ep/"],
    ],
  },
  {
    id: "hubble-webb",
    name: "Hubble and Webb",
    summary: "See observing targets, instruments, and schedules for NASA, ESA, and CSA’s space telescopes.",
    links: [["See NASA’s observing targets", "https://spacetelescopelive.org/"]],
  },
];

function ProviderLink({ href, children }) {
  return (
    <a className="feature-link" href={href} target="_blank" rel="noopener noreferrer">
      {children} <ArrowUpRight size={14} aria-hidden="true" />
    </a>
  );
}

export default function ObservatoryPage() {
  return (
    <section className="shell page-section interior-page deep-space-page observatory-page">
      <DeepSkyAtlas />

      <nav className="deep-space-nav interior-tabs" aria-label="Observatory sections">
        <a href="#space-missions">Around the world</a>
        <a href="#archive">Image archive</a>
        <a href="#watch">Telescope broadcasts</a>
        <a href="#request">Request an image</a>
        <Link href="/explore#observing-map">
          <MapPin size={16} aria-hidden="true" /> World observatory map
        </Link>
      </nav>

      <section
        id="space-missions"
        className="deep-space-section"
        aria-labelledby="space-missions-title"
      >
        <h2 id="space-missions-title">Observing around the world</h2>
        <div className="space-mission-grid">
          {observingResources.map(({ id, name, summary, ground, links }) => (
            <article key={id} id={id} className="feature-card">
              <h3>{name}</h3>
              <p>{summary}</p>
              <div className="space-mission-links">
                {ground?.map(([label, resourceId]) => (
                  <Link key={resourceId} className="feature-link" href={`/explore#${resourceId}`}>
                    {label} <ArrowRight size={14} aria-hidden="true" />
                  </Link>
                ))}
                {links.map(([label, href]) => (
                  <ProviderLink key={href} href={href}>{label}</ProviderLink>
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>

      <DeepSpaceArchive />

      <section
        id="watch"
        className="deep-space-section"
        aria-labelledby="watch-title"
      >
        <h2 id="watch-title">Watch telescope observations</h2>
        <div className="deep-space-grid">
          <article className="feature-card">
            <p className="eyebrow">Live when observing</p>
            <h3>SkiesLIVE Observatory</h3>
            <p>
              Missouri telescope views on clear nights. The player shows the
              observatory’s standby view between broadcasts.
            </p>
            <EmbeddedView
              title="SkiesLIVE telescope broadcast"
              src="https://live.skieslive.com/"
              openLabel="Open broadcast player"
              closeLabel="Close broadcast player"
            />
            <ProviderLink href="https://live.skieslive.com/">
              Open at SkiesLIVE
            </ProviderLink>
          </article>
          <article className="feature-card">
            <p className="eyebrow">Replay</p>
            <h3>Galaxy night in Chile</h3>
            <p>
              Watch astronomers point the MAS500 telescope and capture the
              Sombrero, M83, and Antennae galaxies. This Spanish-language
              session is a replay.
            </p>
            <EmbeddedView
              title="AstroUDP galaxy observation replay"
              src="https://www.youtube-nocookie.com/embed/eMKwbZbDYiA"
              openLabel="Open galaxy replay"
              closeLabel="Close galaxy replay"
            />
            <ProviderLink href="https://www.youtube.com/watch?v=eMKwbZbDYiA">
              Watch on YouTube
            </ProviderLink>
          </article>
        </div>
      </section>

      <section
        id="request"
        className="deep-space-section"
        aria-labelledby="request-title"
      >
        <h2 id="request-title">Request a real telescope image</h2>
        <div className="deep-space-grid">
          <article className="feature-card">
            <h3>MicroObservatory</h3>
            <p>
              Choose a target and exposure settings. The robot takes the image
              when conditions allow and emails a link to the result.
            </p>
            <ProviderLink href="https://mo-www.cfa.harvard.edu/OWN/">
              Request an image
            </ProviderLink>
          </article>
          <article className="feature-card">
            <h3>OpenScience Observatories</h3>
            <p>
              Use the free OpenLearn course to prepare an observation on the
              COAST telescope. Telescope account instructions are in week four.
            </p>
            <ProviderLink href="https://telescope.org/">
              Get course and telescope access
            </ProviderLink>
          </article>
        </div>
      </section>
    </section>
  );
}
