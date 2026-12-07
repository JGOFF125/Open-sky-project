"use client";
import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, MapPin, Search, X } from "lucide-react";
import { LaunchTime } from "./launch-time";

export function LaunchExplorer({ launches, demo }) {
  const [search, setSearch] = useState("");
  const [provider, setProvider] = useState("");
  const [status, setStatus] = useState("");
  const providers = [
    ...new Set(launches.map((launch) => launch.provider)),
  ].sort();
  const statuses = [...new Set(launches.map((launch) => launch.status))].sort();
  const filtered = launches.filter(
    (launch) =>
      `${launch.name} ${launch.rocket} ${launch.location} ${launch.provider}`
        .toLowerCase()
        .includes(search.trim().toLowerCase()) &&
      (!provider || provider === launch.provider) &&
      (!status || status === launch.status),
  );
  const hasFilters = Boolean(search || provider || status);
  function clearFilters() {
    setSearch("");
    setProvider("");
    setStatus("");
  }

  return (
    <section id="launch-schedule" className="interior-section schedule-section" aria-labelledby="schedule-heading">
      <div className="interior-section-heading">
        <h2 id="schedule-heading">Launch schedule</h2>
        <p className="result-count" aria-live="polite">
          {filtered.length} {filtered.length === 1 ? "mission" : "missions"}
        </p>
      </div>
      <div className="filter-bar launch-filters">
        <label className="search-box">
          <Search size={18} aria-hidden="true" />
          <span>Search missions</span>
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Mission, rocket, place or provider"
          />
        </label>
        <label>
          <span>Launch provider</span>
          <select
            value={provider}
            onChange={(event) => setProvider(event.target.value)}
          >
            <option value="">All providers</option>
            {providers.map((value) => (
              <option key={value}>{value}</option>
            ))}
          </select>
        </label>
        <label>
          <span>Launch status</span>
          <select
            value={status}
            onChange={(event) => setStatus(event.target.value)}
          >
            <option value="">All statuses</option>
            {statuses.map((value) => (
              <option key={value}>{value}</option>
            ))}
          </select>
        </label>
      </div>
      {hasFilters && (
        <button type="button" className="quiet-link clear-filter" onClick={clearFilters}>
          <X size={15} aria-hidden="true" /> Clear filters
        </button>
      )}
      {filtered.length ? (
        <ul className="schedule-list">
          {filtered.map((launch) => (
            <li key={launch.id}>
              <Link className="schedule-row" href={"/launches/" + launch.id}>
                <div className="schedule-mission">
                  <h3>{launch.name.split(" | ")[1] ?? launch.name}</h3>
                  <p>{launch.rocket} · {launch.provider}</p>
                </div>
                <p className="location"><MapPin size={15} aria-hidden="true" /> {launch.location}</p>
                <div className="schedule-time">
                  <LaunchTime launch={launch} />
                  <span className="mission-status" data-confirmed={!demo && launch.statusId === 1}>
                    {demo ? "Sample mission" : launch.status}
                  </span>
                </div>
                <ArrowUpRight className="schedule-arrow" size={19} aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <div className="empty-state">
          <h3>{hasFilters ? "No missions match your filters" : "No upcoming missions listed"}</h3>
          <p>{hasFilters ? "Try a different search or clear your filters." : "The schedule will update when launch providers publish new dates."}</p>
        </div>
      )}
    </section>
  );
}
