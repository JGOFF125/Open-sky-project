import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, CalendarClock, MapPin, Radio, Rocket } from "lucide-react";
import { getLaunchFeed } from "@/lib/launches/service";
import { Countdown } from "@/components/countdown";
import { FeedNotice } from "@/components/feed-notice";
import { SaveButton } from "@/components/save-button";
import { LaunchTime } from "@/components/launch-time";
import { PageIntro } from "@/components/page-intro";

export const dynamic = "force-dynamic";

export default async function Mission({ params }) {
  const { id } = await params;
  const feed = await getLaunchFeed();
  if (feed.unavailable)
    return (
      <section className="shell page-section interior-page">
        <PageIntro title="Launch details unavailable" description="Try the launch schedule again once the feed is back." tone="amber">
          <Link className="button secondary" href="/launches">Return to launch explorer</Link>
        </PageIntro>
        <FeedNotice feed={feed} />
      </section>
    );
  const launch = feed.launches.find((item) => item.id === id);
  if (!launch) notFound();
  const demo = feed.mode === "demo";

  return (
    <section className="shell page-section interior-page mission-page">
      <Link className="quiet-link interior-back" href="/launches">
        <ArrowLeft size={17} aria-hidden="true" /> Launch schedule
      </Link>
      <header className="mission-overview">
        <div>
          <p className="eyebrow"><Rocket size={17} aria-hidden="true" /> {launch.provider}</p>
          <h1>{launch.name.split(" | ")[1] ?? launch.name}</h1>
          <div className="mission-meta">
            <span className="mission-status" data-confirmed={!demo && launch.statusId === 1}>
              {demo ? "Sample mission" : launch.status}
            </span>
            <span className="location"><MapPin size={16} aria-hidden="true" /> {launch.location}</span>
          </div>
        </div>
        <section className="mission-window" aria-labelledby="launch-window">
          <h2 id="launch-window"><CalendarClock size={17} aria-hidden="true" /> {demo ? "Sample schedule" : "Launch window"}</h2>
          <p><LaunchTime launch={launch} /></p>
          <Countdown launch={launch} compact />
        </section>
      </header>
      <FeedNotice feed={feed} />
      <div className="mission-detail-grid">
        <article className="mission-detail-panel">
          <h2>Mission overview</h2>
          <p className="lead">{launch.description}</p>
          <dl className="mission-facts mission-detail-facts">
            {[
              ["Launch vehicle", launch.rocket],
              ["Launch provider", launch.provider],
              ["Launch site", launch.location],
              ["Launchpad", launch.pad],
              ["Destination orbit", launch.orbit],
            ].map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </article>
        <aside className="mission-detail-panel mission-watch">
          <h2><Radio size={19} aria-hidden="true" /> Broadcast</h2>
          {launch.broadcast ? (
            <a className="button primary" href={launch.broadcast} target="_blank" rel="noreferrer">
              Open broadcast <ArrowUpRight size={17} aria-hidden="true" />
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          ) : (
            <p className="broadcast-unavailable">
              {demo ? "No broadcast for sample missions" : "Broadcast not announced"}
            </p>
          )}
          <div className="mission-save">
            <h2>Save this mission</h2>
            <p>Keep this launch in your personal collection.</p>
            <SaveButton resourceType="launch" resourceId={launch.id} title={launch.name} />
          </div>
        </aside>
      </div>
    </section>
  );
}
