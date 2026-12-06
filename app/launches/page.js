import { getLaunchFeed } from "@/lib/launches/service";
import { LaunchExplorer } from "@/components/launch-explorer";
import { FeedNotice } from "@/components/feed-notice";
export const metadata = { title: "Launch explorer" };
export const dynamic = "force-dynamic";
export default async function Launches() {
  const feed = await getLaunchFeed();
  return (
    <section className="shell page-section">
      <h1>Upcoming <em>launches</em></h1>
      <p className="lead">Find rocket launches by mission, provider, or location.</p>
      <FeedNotice feed={feed} />
      {!feed.unavailable && (
        <LaunchExplorer launches={feed.launches} demo={feed.mode === "demo"} />
      )}
    </section>
  );
}
