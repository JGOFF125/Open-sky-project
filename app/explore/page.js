import Link from "next/link";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { PageIntro } from "@/components/page-intro";
import { observatoryArtwork } from "@/lib/interior-artwork";
import { FeedNotice } from "@/components/feed-notice";
import { TelescopeExplorer } from "@/components/telescope-explorer";
import { getLaunchFeed } from "@/lib/launches/service";
import { getTelescopeCatalog } from "@/lib/telescopes/catalog";
import "leaflet/dist/leaflet.css";

export const metadata = { title: "Telescope explorer" };
export const dynamic = "force-dynamic";

export default async function Explore() {
  const [{ telescopes }, feed] = await Promise.all([
    getTelescopeCatalog(),
    getLaunchFeed(),
  ]);
  return (
    <section className="shell page-section interior-page telescope-page">
      <PageIntro
        title={<>Telescope <em>explorer</em></>}
        description="Find observatories around the world, check what’s available, and open a telescope view or an image archive."
        artwork={observatoryArtwork}
      >
        <a className="button secondary" href="#observing-map">
          View observatory map <ArrowDown size={16} aria-hidden="true" />
        </a>
        <Link className="button primary" href="/explore/deep-space">
          Explore deep space <ArrowUpRight size={16} aria-hidden="true" />
        </Link>
      </PageIntro>
      <FeedNotice feed={feed} />
      <TelescopeExplorer
        telescopes={telescopes}
        launches={feed.launches}
        launchLabel={
          feed.mode === "demo" ? "Preview mission locations" : "Upcoming mission locations"
        }
      />
    </section>
  );
}
