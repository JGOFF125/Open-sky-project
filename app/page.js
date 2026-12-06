import Link from "next/link";
import { ArrowRight, ArrowUpRight, MapPin, NotebookPen, Radio, Telescope } from "lucide-react";
import { getLaunchFeed } from "@/lib/launches/service";
import { featuredLaunch } from "@/lib/launches/model";
import { Countdown } from "@/components/countdown";
import { EarthScene } from "@/components/earth-scene";
import { FeedNotice } from "@/components/feed-notice";
import { LaunchCard } from "@/components/launch-card";
import { LaunchTime } from "@/components/launch-time";
import { getTelescopeCatalog } from "@/lib/telescopes/catalog";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [feed, { telescopes }] = await Promise.all([getLaunchFeed(), getTelescopeCatalog()]);
  const featured = featuredLaunch(feed.launches);
  const demo = feed.mode === "demo";
  const upcoming = feed.launches.filter(({ id }) => id !== featured?.id).slice(0, 3);

  return (
    <>
      <section className="hero shell">
        <div className="hero-copy">
          <h1>The universe is calling.<br /><em>Look up.</em></h1>
          <p>Track upcoming launches, find a telescope to look through, and keep a journal of what you discover.</p>
          <div className="hero-actions">
            <Link className="button primary" href="/launches">
              Explore launches <ArrowUpRight size={18} aria-hidden="true" />
            </Link>
            <Link className="button secondary" href="/explore">
              Find telescopes <ArrowRight size={17} aria-hidden="true" />
            </Link>
          </div>
        </div>
        <EarthScene telescopes={telescopes} launches={feed.launches} demo={demo} />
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
        <section className="shell section-block">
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

      <section className="shell section-block discovery-section">
        <div className="discovery-title">
          <h2>Explore the night sky</h2>
        </div>
        <Link className="discovery-card" href="/explore">
          <Telescope size={30} strokeWidth={1.5} aria-hidden="true" />
          <h3>Telescope explorer</h3>
          <p>Find scheduled broadcasts, recent observations, and telescope image archives.</p>
          <ArrowUpRight className="discovery-arrow" size={20} aria-hidden="true" />
        </Link>
        <Link className="discovery-card" href="/journal">
          <NotebookPen size={30} strokeWidth={1.5} aria-hidden="true" />
          <h3>Observing journal</h3>
          <p>Keep private notes and link observations to your saved missions and telescope resources.</p>
          <ArrowUpRight className="discovery-arrow" size={20} aria-hidden="true" />
        </Link>
      </section>
    </>
  );
}
