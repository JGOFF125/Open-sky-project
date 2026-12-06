import Link from "next/link";
import { ArrowUpRight, MapPin } from "lucide-react";
import { LaunchTime } from "./launch-time";

export function LaunchCard({ launch, index = 0, demo = false, headingLevel = 2 }) {
  const Title = headingLevel === 3 ? "h3" : "h2";
  return (
    <Link href={`/launches/${launch.id}`} className="launch-card">
      <div className={`mission-art art-${index % 3}`} aria-hidden="true">
        <div className="mission-orbit" />
        <div className="mission-planet" />
      </div>
      <div className="card-body">
        <div className="card-meta">
          <span>{launch.provider}</span>
          <span className="small-status">
            {demo ? "Sample mission" : launch.status}
          </span>
        </div>
        <Title className="launch-card-title">{launch.name.split(" | ")[1] ?? launch.name}</Title>
        <p className="card-rocket">{launch.rocket}</p>
        <p className="location">
          <MapPin size={15} aria-hidden="true" />
          {launch.location}
        </p>
        <div className="card-bottom">
          <LaunchTime launch={launch} />
          <ArrowUpRight size={17} aria-hidden="true" />
        </div>
      </div>
    </Link>
  );
}
