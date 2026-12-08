import launchSites from "@/data/launch-sites.json";
import { resourceHref } from "@/lib/resources";

export function groupGroundLocations(telescopes, launches, includeLaunchSites = true) {
  const groups = new Map();

  function add(record, resource) {
    const { latitude, longitude } = record;
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude) ||
        Math.abs(latitude) > 90 || Math.abs(longitude) > 180) return;

    const key = `${latitude.toFixed(3)},${longitude.toFixed(3)}`;
    if (!groups.has(key)) {
      groups.set(key, {
        key, latitude, longitude,
        type: resource.type === "telescope" ? "telescope" : "launch",
        name: resource.location,
        resources: [],
      });
    }
    groups.get(key).resources.push(resource);
  }

  for (const telescope of telescopes) {
    add(telescope, {
      type: "telescope",
      name: telescope.name,
      location: telescope.locationName,
      href: resourceHref({ resourceType: "telescope", resourceId: telescope.id }),
    });
  }

  for (const launch of launches) {
    const pad = launch.pad && !/^(unknown pad|to be announced)$/i.test(launch.pad)
      ? launch.pad
      : launch.location;
    add(launch, {
      type: "launch",
      name: launch.name,
      location: pad || launch.name,
      href: resourceHref({ resourceType: "launch", resourceId: launch.id }),
    });
  }

  if (includeLaunchSites) {
    for (const site of launchSites) {
      add(site, {
        type: "launch-site",
        name: site.name,
        location: site.location,
        context: site.category,
        href: site.providerUrl,
      });
    }
  }

  return [...groups.values()];
}
