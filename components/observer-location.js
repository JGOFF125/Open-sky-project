import Image from "next/image";
import { MapPin } from "lucide-react";

export function ObserverLocation({ location, finding, error, onRequest, onClear }) {
  const longitude = location?.longitude;
  const latitude = location?.latitude;
  return (
    <div className="atlas-observer">
      <div>
        <div className="atlas-observer-actions">
          <button className="button secondary" type="button" onClick={onRequest} disabled={finding}>
            <MapPin size={16} aria-hidden="true" />
            {finding ? "Finding your location…" : "Use my location"}
          </button>
          {location && (
            <button className="button secondary" type="button" onClick={onClear} disabled={finding}>
              Clear location
            </button>
          )}
        </div>
        <p>
          Your approximate coordinates go to Stellarium to set the sky view.
          You can also choose a city using Stellarium’s location control.
        </p>
        <p className="atlas-location-status" role="status">
          {error || (location && `Observing from ${Math.abs(latitude).toFixed(3)}° ${latitude < 0 ? "S" : "N"}, ${Math.abs(longitude).toFixed(3)}° ${longitude < 0 ? "W" : "E"}`)}
        </p>
      </div>
      {location && (
        <figure className="atlas-earth-location">
          <div className="atlas-earth-map">
            <Image
              src="/images/earth-blue-marble-1536.jpg"
              width={1536}
              height={768}
              sizes="220px"
              alt="World map showing your observing position"
            />
            <span
              className="atlas-earth-pin"
              style={{ left: `${(longitude + 180) / 3.6}%`, top: `${(90 - latitude) / 1.8}%` }}
              aria-hidden="true"
            >
              <MapPin size={19} />
            </span>
          </div>
          <figcaption>Observing position on Earth · NASA Blue Marble</figcaption>
        </figure>
      )}
    </div>
  );
}
