import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, MapPin, NotebookPen, Radio } from "lucide-react";
import { getLaunchFeed } from "@/lib/launches/service";
import { featuredLaunch } from "@/lib/launches/model";
import { Countdown } from "@/components/countdown";
import { EarthScene } from "@/components/earth-scene";
import { FeedNotice } from "@/components/feed-notice";
import { LaunchCard } from "@/components/launch-card";
import { LaunchTime } from "@/components/launch-time";
import { getTelescopeCatalog } from "@/lib/telescopes/catalog";
import { deepSpaceImages } from "@/lib/telescopes/deep-space";

export const dynamic = "force-dynamic";

const pillars = deepSpaceImages.find(({ id }) => id === "webb-pillars-of-creation");

export default async function Home() {
  const [feed, { telescopes }] = await Promise.all([getLaunchFeed(), getTelescopeCatalog()]);
  const featured = featuredLaunch(feed.launches);
  const demo = feed.mode === "demo";
  const upcoming = feed.launches.filter(({ id }) => id !== featured?.id).slice(0, 3);

  return (
    <>
      <section className="hero shell">
        <div className="hero-copy">
          <span className="eyebrow">Launch tracker &amp; telescope explorer</span>
          <h1>The universe<br />is calling.<br /><em>Look up.</em></h1>
          <p>Track rocket launches, find public telescope broadcasts and images, and log your observations.</p>
          <div className="hero-actions">
            <Link className="button primary" href="/launches">
              Explore launches <ArrowUpRight size={18} aria-hidden="true" />
            </Link>
            <Link className="button secondary" href="/explore">
              Find telescopes <ArrowRight size={17} aria-hidden="true" />
            </Link>
          </div>
        </div>
        <EarthScene telescopes={telescopes} launches={feed.launches} />
      </section>

      <section className="shell featured-section" aria-label="Upcoming launch schedule">
        {featured ? (
          <div className="featured-panel">
            <div className="featured-intro">
              <span className="eyebrow">
                <Radio size={15} aria-hidden="true" /> {demo ? "Featured preview mission" : "Featured launch"}
              </span>
              <h2>{featured.name.split(" | ")[1] ?? featured.name}</h2>
              <p>{featured.rocket} · {featured.provider}</p>
              <p className="location">
                <MapPin size={15} aria-hidden="true" /> {featured.location}
              </p>
            </div>
            <div className="featured-clock">
              <p className="scheduled-date"><LaunchTime launch={featured} /></p>
              <Countdown launch={featured} />
            </div>
            <Link href={"/launches/" + featured.id} className="button secondary featured-link">
              Mission details <ArrowUpRight size={17} aria-hidden="true" />
            </Link>
          </div>
        ) : (
          <div className="empty-state">
            <h2>{feed.unavailable ? "Schedule temporarily unavailable" : "No upcoming launches listed"}</h2>
            <p>Find telescope images and observing opportunities in the meantime.</p>
            <Link className="button secondary" href="/explore">Browse telescopes</Link>
          </div>
        )}
        <FeedNotice feed={feed} />
      </section>

      {upcoming.length > 0 && (
        <section className="shell section-block home-schedule">
          <div className="section-heading">
            <h2>More upcoming launches</h2>
            <Link className="quiet-link" href="/launches">
              All missions <ArrowRight size={17} aria-hidden="true" />
            </Link>
          </div>
          <div className="launch-grid">
            {upcoming.map((launch, index) => (
              <LaunchCard key={launch.id} launch={launch} index={index} demo={demo} headingLevel={3} />
            ))}
          </div>
        </section>
      )}

      <section className="shell section-block observing-field" aria-labelledby="observing-title">
        <div className="section-heading">
          <h2 id="observing-title">Explore the night sky</h2>
        </div>
        <div className="observing-field-grid">
          <figure className="field-card field-card--observatories">
            <Image
              className="field-card-image"
              src="https://cdn.eso.org/images/screen/potw1224a.jpg"
              alt="The Milky Way over the Very Large Telescope at Paranal Observatory in Chile"
              fill
              sizes="(max-width: 760px) 100vw, (max-width: 1350px) 58vw, 735px"
            />
            <div className="field-card-body">
              <h3 className="field-card-heading">
                <Link href="/explore">Telescope explorer <ArrowUpRight size={20} aria-hidden="true" /></Link>
              </h3>
              <p>Find observatories on the map and see what you can watch, view, or request.</p>
            </div>
            <figcaption>
              Paranal Observatory · <a href="https://eso.org/public/images/potw1224a/">ESO/S. Brunier</a> · Cropped
            </figcaption>
          </figure>
          <figure className="field-card field-card--archive">
            <Image
              className="field-card-image"
              src={pillars.image}
              alt={pillars.alt}
              fill
              sizes="(max-width: 760px) 100vw, (max-width: 1350px) 42vw, 515px"
            />
            <div className="field-card-body">
              <h3 className="field-card-heading">
                <Link href="/observatory">Observatory <ArrowUpRight size={20} aria-hidden="true" /></Link>
              </h3>
              <p>Explore the sky atlas, telescope images, and observing resources.</p>
            </div>
            <figcaption>
              Pillars of Creation · <a href={pillars.source}>{pillars.credit}</a>
            </figcaption>
          </figure>
          <article className="field-card field-card--journal">
            <div className="field-card-body">
              <h3 className="field-card-heading">
                <Link href="/journal"><NotebookPen size={20} aria-hidden="true" /> Observing journal <ArrowUpRight size={17} aria-hidden="true" /></Link>
              </h3>
              <p>Record what you see and connect entries to your saved missions and telescopes.</p>
            </div>
          </article>
        </div>
      </section>
    </>
  );
}
