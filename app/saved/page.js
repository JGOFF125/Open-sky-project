import { PrivateWorkspace } from "@/components/private-workspace";
import { SavedItems } from "@/components/saved-items";
import { getLaunchFeed } from "@/lib/launches/service";
import { getTelescopeCatalog } from "@/lib/telescopes/catalog";

export const metadata = { title: "Saved items" };
export const dynamic = "force-dynamic";

export default async function Saved() {
  const [feed, catalog] = await Promise.all([
    getLaunchFeed(),
    getTelescopeCatalog(),
  ]);
  const available = {
    launch: feed.launches.map(({ id }) => id),
    telescope: catalog.telescopes.map(({ id }) => id),
  };
  return (
    <PrivateWorkspace current="/saved" title={<>Saved <em>items</em></>} description="Revisit launches and telescope resources, and keep notes for your next observation.">
      <SavedItems
        available={available}
        launchAvailability={!feed.unavailable}
      />
    </PrivateWorkspace>
  );
}
