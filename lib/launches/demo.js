const base = {
  provider: "SpaceX",
  rocket: "Falcon 9",
  status: "Go for Launch",
  statusId: 1,
  precise: true,
  broadcast: null,
  orbit: "Low Earth Orbit",
  description:
    "An illustrative mission for exploring OpenSky. This is sample data, not an announced flight or verified launch schedule.",
};
const fixtures = [
  {
    ...base,
    id: "demo-orbital",
    name: "Falcon 9 | Orbital horizons",
    offsetDays: 1,
    hour: 23,
    minute: 30,
    location: "Cape Canaveral, Florida",
    pad: "Space Launch Complex 40",
    latitude: 28.5619,
    longitude: -80.5774,
  },
  {
    ...base,
    id: "demo-lunar",
    provider: "NASA",
    rocket: "Space Launch System",
    name: "SLS | Beyond the horizon",
    offsetDays: 3,
    hour: 18,
    minute: 0,
    precise: false,
    status: "Date to be confirmed",
    statusId: 8,
    location: "Kennedy Space Center, Florida",
    pad: "Launch Complex 39B",
    latitude: 28.627,
    longitude: -80.621,
    orbit: "Lunar transfer",
  },
  {
    ...base,
    id: "demo-science",
    provider: "Rocket Lab",
    rocket: "Electron",
    name: "Electron | A new perspective",
    offsetDays: 6,
    hour: 6,
    minute: 15,
    location: "Māhia Peninsula, New Zealand",
    pad: "Launch Complex 1",
    latitude: -39.262,
    longitude: 177.865,
  },
];

export function getDemoLaunches(now = new Date()) {
  const year = now.getUTCFullYear();
  const month = now.getUTCMonth();
  const day = now.getUTCDate();
  return fixtures.map(({ offsetDays, hour, minute, ...mission }) => ({
    ...mission,
    net: new Date(Date.UTC(year, month, day + offsetDays, hour, minute)).toISOString(),
  }));
}
