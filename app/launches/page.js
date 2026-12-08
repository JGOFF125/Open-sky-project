import Link from "next/link";
import { ArrowDown, ArrowUpRight, CalendarClock, MapPin } from "lucide-react";
import { Countdown } from "@/components/countdown";
import { FeedNotice } from "@/components/feed-notice";
import { LaunchExplorer } from "@/components/launch-explorer";
import { LaunchTime } from "@/components/launch-time";
import { PageIntro } from "@/components/page-intro";
import { launchArtwork } from "@/lib/interior-artwork";
import { featuredLaunch } from "@/lib/launches/model";
import { getLaunchFeed } from "@/lib/launches/service";

export const metadata = { title: "Launch explorer" };
export const dynamic = "force-dynamic";

export default async function Launches() {
  const feed = await getLaunchFeed();
  const featured = featuredLaunch(feed.launches);
  const demo = feed.mode === "demo";

  return (
    <section className="shell page-section interior-page launches-page">
      <PageIntro
        title={<>Upcoming <em>launches</em></>}
        description="Find the next liftoff, check the launch window, and open the broadcast when one is available."
        artwork={launchArtwork}
        tone="amber"
      >
        {!feed.unavailable && (
          <a className="button secondary" href="#launch-schedule">
            Browse schedule <ArrowDown size={16} aria-hidden="true" />
          </a>
        )}
      </PageIntro>
      <FeedNotice feed={feed} />
      {featured && (
        <section className="launch-highlight" aria-labelledby="launch-highlight-name">
          <div>
            <p className="eyebrow"><CalendarClock size={16} aria-hidden="true" /> {demo ? "Featured sample launch" : "Featured mission"}</p>
            <h2 id="launch-highlight-name">{featured.name.split(" | ")[1] ?? featured.name}</h2>
            <p className="location"><MapPin size={15} aria-hidden="true" /> {featured.location}</p>
          </div>
          <div className="launch-highlight-time">
            <LaunchTime launch={featured} />
            <Countdown launch={featured} compact />
          </div>
          <Link className="button secondary" href={"/launches/" + featured.id}>
            Mission details <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
        </section>
      )}
      {!feed.unavailable && (
        <LaunchExplorer launches={feed.launches} demo={demo} />
      )}
    </section>
  );
}
