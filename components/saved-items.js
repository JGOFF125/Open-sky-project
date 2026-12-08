"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Bookmark, Rocket, Telescope } from "lucide-react";
import { AccountArea } from "./account-area";
import { accountRequest } from "@/lib/account-request";
import { resourceHref, resourceTypeLabel } from "@/lib/resources";

export function SavedItems({ available, launchAvailability }) {
  return (
    <AccountArea path="/saved">
      {(user) => (
        <SavedCollection
          key={user.uid}
          user={user}
          available={available}
          launchAvailability={launchAvailability}
        />
      )}
    </AccountArea>
  );
}

function SavedCollection({ user, available, launchAvailability }) {
  const [items, setItems] = useState(null);
  const [filter, setFilter] = useState("");
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    accountRequest(user, "/api/saved", { signal: controller.signal }).then(
      ({ items }) => {
        if (!controller.signal.aborted) setItems(items);
      },
      (err) => {
        if (!controller.signal.aborted) setError(err.message);
      },
    );
    return () => controller.abort();
  }, [user, attempt]);

  if (error)
    return (
      <div className="empty-state">
        <p role="alert">{error}</p>
        <button
          className="button secondary"
          onClick={() => {
            setError("");
            setAttempt(attempt + 1);
          }}
        >
          Try again
        </button>
      </div>
    );
  if (!items) return <p className="workspace-status" role="status">Loading your saved items…</p>;
  if (!items.length)
    return (
      <div className="empty-state">
        <Bookmark size={24} className="saved-empty-icon" aria-hidden="true" />
        <h2>Nothing saved yet</h2>
        <p>Save a launch or telescope resource to find it here.</p>
        <div className="interior-actions">
          <Link className="button primary" href="/launches">Browse launches</Link>
          <Link className="button secondary" href="/explore">Browse telescopes</Link>
        </div>
      </div>
    );

  const visible = filter ? items.filter(({ resourceType }) => resourceType === filter) : items;
  return (
    <section className="saved-collection" aria-labelledby="collection-title">
      <div className="interior-section-heading">
        <h2 id="collection-title">Your collection</h2>
        <p className="result-count" aria-live="polite">{visible.length} {visible.length === 1 ? "item" : "items"}</p>
      </div>
      <div className="saved-filters" role="group" aria-label="Filter saved items">
        {[["", "All"], ["launch", "Launches"], ["telescope", "Telescopes"]].map(([value, label]) => (
          <button key={value} type="button" className="button secondary" aria-pressed={filter === value} onClick={() => setFilter(value)}>{label}</button>
        ))}
      </div>
      {visible.length ? (
        <ul className="feature-grid saved-grid">
          {visible.map((item) => (
            <SavedCard
              key={item.id}
              item={item}
              user={user}
              available={available[item.resourceType].includes(item.resourceId)}
              launchAvailability={launchAvailability}
              onUpdate={(updated) =>
                setItems((current) =>
                  current.map((entry) =>
                    entry.id === updated.id ? updated : entry,
                  ),
                )
              }
              onRemove={() =>
                setItems((current) =>
                  current.filter((entry) => entry.id !== item.id),
                )
              }
            />
          ))}
        </ul>
      ) : (
        <div className="empty-state"><h3>No saved {filter === "launch" ? "launches" : "telescopes"}</h3></div>
      )}
    </section>
  );
}

function SavedCard({
  item,
  user,
  available,
  launchAvailability,
  onUpdate,
  onRemove,
}) {
  const [note, setNote] = useState(item.note);
  const [pending, setPending] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function change(method) {
    setPending(true);
    setError("");
    setMessage("");
    try {
      const result = await accountRequest(user, `/api/saved/${item.id}`, {
        method,
        body: method === "PATCH" ? { note } : undefined,
      });
      if (method === "DELETE") onRemove();
      else {
        setNote(result.item.note);
        onUpdate(result.item);
        setMessage("Note saved.");
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setPending(false);
    }
  }

  const Icon = item.resourceType === "launch" ? Rocket : Telescope;
  return (
    <li className="feature-card saved-card" data-resource={item.resourceType}>
      <span className="eyebrow"><Icon size={16} aria-hidden="true" /> {resourceTypeLabel(item.resourceType)}</span>
      <h3>{item.title}</h3>
      {available ? (
        <Link className="feature-link" href={resourceHref(item)}>
          Open {item.resourceType} <ArrowUpRight size={15} aria-hidden="true" />
        </Link>
      ) : (
        <p>
          {item.resourceType === "launch" && !launchAvailability
            ? "Launch details are temporarily unavailable."
            : "This resource is no longer in the current catalog."}
        </p>
      )}
      <form
        className="feature-form"
        onSubmit={(event) => {
          event.preventDefault();
          change("PATCH");
        }}
      >
        <label>
          Personal note
          <textarea
            value={note}
            maxLength={1000}
            rows={3}
            onChange={(event) => setNote(event.target.value)}
            disabled={pending}
          />
        </label>
        <div className="feature-actions">
          <button
            className="button primary"
            disabled={pending || note.trim() === item.note}
          >
            Save note
          </button>
          <button
            type="button"
            className="button secondary"
            disabled={pending}
            onClick={() => setConfirm(!confirm)}
          >
            {confirm ? "Cancel" : "Remove"}
          </button>
          {confirm && (
            <button
              type="button"
              className="button danger"
              disabled={pending}
              onClick={() => change("DELETE")}
            >
              Confirm removal
            </button>
          )}
        </div>
      </form>
      {error && (
        <p className="feature-error" role="alert">
          {error}
        </p>
      )}
      {message && <p role="status">{message}</p>}
    </li>
  );
}
