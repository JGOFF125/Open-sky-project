"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { NotebookPen, Plus } from "lucide-react";
import { AccountArea } from "./account-area";
import { accountRequest } from "@/lib/account-request";
import { resourceHref, resourceTypeLabel } from "@/lib/resources";

function todayInputValue() {
  const today = new Date();
  today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
  return today.toISOString().slice(0, 10);
}

function formatObservedDate(value) {
  return new Intl.DateTimeFormat("en-CA", {
    dateStyle: "long",
    timeZone: "UTC",
  }).format(new Date(value));
}

const referenceValue = (reference) =>
  reference ? `${reference.resourceType}:${reference.resourceId}` : "";

export function Journal() {
  return (
    <AccountArea path="/journal">
      {(user) => <JournalCollection key={user.uid} user={user} />}
    </AccountArea>
  );
}

function JournalCollection({ user }) {
  const [entries, setEntries] = useState(null);
  const [resources, setResources] = useState([]);
  const [resourceError, setResourceError] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [editing, setEditing] = useState(null);
  const [pendingEdit, setPendingEdit] = useState("");
  const [confirm, setConfirm] = useState("");
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    accountRequest(user, "/api/journal", { signal: controller.signal }).then(
      ({ entries }) => {
        if (!controller.signal.aborted) setEntries(entries);
      },
      (err) => {
        if (!controller.signal.aborted) setError(err.message);
      },
    );
    accountRequest(user, "/api/saved", { signal: controller.signal }).then(
      ({ items }) => {
        if (!controller.signal.aborted) {
          setResources(items);
          setResourceError("");
        }
      },
      () => {
        if (!controller.signal.aborted)
          setResourceError(
            "Your saved resources could not load. You can still write an observation.",
          );
      },
    );
    return () => controller.abort();
  }, [user, attempt]);

  async function edit(id) {
    setError("");
    setPendingEdit(id);
    try {
      const { entry } = await accountRequest(user, `/api/journal/${id}`);
      setConfirm("");
      setEditing(entry);
    } catch (err) {
      setError(err.message);
    } finally {
      setPendingEdit("");
    }
  }

  function store(entry) {
    setEntries((previous) =>
      [entry, ...previous.filter(({ id }) => id !== entry.id)].sort(
        (a, b) =>
          b.observedAt.localeCompare(a.observedAt) ||
          b.createdAt.localeCompare(a.createdAt),
      ),
    );
    setEditing(null);
    setMessage("Entry saved.");
  }

  async function remove(id) {
    setDeleting(true);
    setError("");
    try {
      await accountRequest(user, `/api/journal/${id}`, { method: "DELETE" });
      setEntries((current) => current.filter((item) => item.id !== id));
      if (editing?.id === id) setEditing(null);
      setConfirm("");
      setMessage("Entry deleted.");
    } catch (err) {
      setError(err.message);
    } finally {
      setDeleting(false);
    }
  }

  if (!entries) {
    return error ? (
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
    ) : (
      <p className="workspace-status" role="status">Loading your journal…</p>
    );
  }

  return (
    <div className="journal-layout">
      {resourceError && (
        <div className="feed-notice warning" role="status">
          <span>{resourceError}</span>
          <button
            className="feed-retry"
            type="button"
            onClick={() => {
              setResourceError("");
              setAttempt((value) => value + 1);
            }}
          >
            Try again
          </button>
        </div>
      )}
      <JournalForm
        key={editing?.id ?? "new"}
        user={user}
        entry={editing}
        resources={resources}
        onSave={store}
        onCancel={() => setEditing(null)}
      />
      <section
        className="journal-entries"
        aria-labelledby="journal-entries-title"
      >
        <div className="journal-list-heading">
          <h2 id="journal-entries-title">Your entries</h2>
          <span className="journal-count">{entries.length}</span>
        </div>
        {error && (
          <p className="feature-error" role="alert">
            {error}
          </p>
        )}
        {message && <p role="status">{message}</p>}
        {!entries.length && (
          <div className="empty-state">
            <h3>No observations yet</h3>
            <p>Add an entry to record your first observation.</p>
          </div>
        )}
        <div className="journal-entry-list">
          {entries.map((entry) => (
            <article className="journal-entry" key={entry.id}>
              <time className="journal-entry-date" dateTime={entry.observedAt}>
                {formatObservedDate(entry.observedAt)}
              </time>
              <h3>{entry.title}</h3>
              {entry.notes && <p>{entry.notes}</p>}
              {entry.eventRef && (
                <Link
                  className="feature-link"
                  href={resourceHref(entry.eventRef)}
                >
                  View linked {entry.eventRef.resourceType}
                </Link>
              )}
              <div className="feature-actions">
                <button
                  type="button"
                  className="button secondary"
                  aria-label={`Edit ${entry.title}`}
                  disabled={Boolean(pendingEdit) || deleting}
                  onClick={() => edit(entry.id)}
                >
                  Edit
                </button>
                <button
                  type="button"
                  className="button secondary"
                  aria-label={
                    confirm === entry.id
                      ? "Cancel deletion"
                      : `Delete ${entry.title}`
                  }
                  disabled={deleting}
                  onClick={() =>
                    setConfirm(confirm === entry.id ? "" : entry.id)
                  }
                >
                  {confirm === entry.id ? "Cancel" : "Delete"}
                </button>
                {confirm === entry.id && (
                  <button
                    type="button"
                    className="button danger"
                    disabled={deleting}
                    onClick={() => remove(entry.id)}
                  >
                    Confirm deletion
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

function JournalForm({ user, entry, resources, onSave, onCancel }) {
  const titleInput = useRef(null);
  useEffect(() => { if (entry) titleInput.current?.focus(); }, [entry]);
  const [title, setTitle] = useState(entry?.title ?? "");
  const [observedAt, setObservedAt] = useState(
    () => entry?.observedAt.slice(0, 10) ?? todayInputValue(),
  );
  const [notes, setNotes] = useState(entry?.notes ?? "");
  const [reference, setReference] = useState(referenceValue(entry?.eventRef));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  async function submit(event) {
    event.preventDefault();
    setError("");

    const nextErrors = {};
    const normalizedTitle = title.trim();
    if (!normalizedTitle) nextErrors.title = "Enter a title for this entry.";
    if (normalizedTitle.length > 120)
      nextErrors.title = "Use 120 characters or fewer for the title.";
    if (!observedAt) {
      nextErrors.observedAt = "Choose an observation date.";
    } else {
      const date = new Date(`${observedAt}T00:00:00.000Z`);
      if (
        !/^\d{4}-\d{2}-\d{2}$/.test(observedAt) ||
        !Number.isFinite(date.getTime()) ||
        date.toISOString().slice(0, 10) !== observedAt
      )
        nextErrors.observedAt = "Enter a valid observation date.";
    }
    if (notes.length > 5000)
      nextErrors.notes = "Use 5,000 characters or fewer for the notes.";

    let eventRef = null;
    if (reference) {
      const separator = reference.indexOf(":");
      const resourceType = separator >= 0 ? reference.slice(0, separator) : "";
      const resourceId = separator >= 0 ? reference.slice(separator + 1) : "";
      if (
        !["launch", "telescope"].includes(resourceType) ||
        !/^[a-zA-Z0-9_-]+$/.test(resourceId) ||
        resourceId.length > 160
      ) {
        nextErrors.reference = "Choose a valid saved resource reference.";
      } else {
        eventRef = { resourceType, resourceId };
      }
    }

    if (Object.keys(nextErrors).length) {
      setFieldErrors(nextErrors);
      return;
    }

    setFieldErrors({});
    setSaving(true);
    try {
      const result = await accountRequest(
        user,
        entry ? `/api/journal/${entry.id}` : "/api/journal",
        {
          method: entry ? "PATCH" : "POST",
          body: { title, observedAt, notes, eventRef },
        },
      );
      if (!entry) {
        setTitle("");
        setNotes("");
        setReference("");
      }
      onSave(result.entry);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  const originalReference = referenceValue(entry?.eventRef);
  return (
    <form
      className="journal-form feature-form"
      onSubmit={submit}
      noValidate
    >
      <div className="journal-form-heading">
        <NotebookPen size={19} aria-hidden="true" />
        <h2>{entry ? "Edit entry" : "New entry"}</h2>
      </div>
      <label htmlFor="journal-title">
        Title
        <input
          id="journal-title"
          ref={titleInput}
          placeholder="e.g. Moon through binoculars"
          value={title}
          required
          maxLength={120}
          onChange={(event) => {
            setTitle(event.target.value);
            setFieldErrors((current) => ({ ...current, title: undefined }));
          }}
          disabled={saving}
          aria-invalid={Boolean(fieldErrors.title)}
          aria-describedby={fieldErrors.title ? "journal-title-error" : undefined}
        />
      </label>
      {fieldErrors.title && (
        <p id="journal-title-error" className="field-error" role="alert">
          {fieldErrors.title}
        </p>
      )}
      <label htmlFor="journal-observed-at">
        Observation date
        <input
          id="journal-observed-at"
          type="date"
          value={observedAt}
          required
          onChange={(event) => {
            setObservedAt(event.target.value);
            setFieldErrors((current) => ({ ...current, observedAt: undefined }));
          }}
          disabled={saving}
          aria-invalid={Boolean(fieldErrors.observedAt)}
          aria-describedby={
            fieldErrors.observedAt ? "journal-observed-at-error" : undefined
          }
        />
      </label>
      {fieldErrors.observedAt && (
        <p id="journal-observed-at-error" className="field-error" role="alert">
          {fieldErrors.observedAt}
        </p>
      )}
      <label htmlFor="journal-notes">
        Notes
        <textarea
          id="journal-notes"
          placeholder="What did you see? Add any details you want to keep."
          value={notes}
          maxLength={5000}
          rows={6}
          onChange={(event) => {
            setNotes(event.target.value);
            setFieldErrors((current) => ({ ...current, notes: undefined }));
          }}
          disabled={saving}
          aria-invalid={Boolean(fieldErrors.notes)}
          aria-describedby={fieldErrors.notes ? "journal-notes-error" : undefined}
        />
      </label>
      {fieldErrors.notes && (
        <p id="journal-notes-error" className="field-error" role="alert">
          {fieldErrors.notes}
        </p>
      )}
      <label htmlFor="journal-reference">
        Reference (optional)
        <select
          id="journal-reference"
          value={reference}
          onChange={(event) => {
            setReference(event.target.value);
            setFieldErrors((current) => ({ ...current, reference: undefined }));
          }}
          disabled={saving}
          aria-invalid={Boolean(fieldErrors.reference)}
          aria-describedby={
            fieldErrors.reference ? "journal-reference-error" : undefined
          }
        >
          <option value="">No reference</option>
          {originalReference &&
            !resources.some(
              (item) => referenceValue(item) === originalReference,
            ) && (
              <option value={originalReference}>
                Previously linked {entry.eventRef.resourceType}
              </option>
            )}
          {resources.map((resource) => (
            <option key={resource.id} value={referenceValue(resource)}>
              {resourceTypeLabel(resource.resourceType)} · {resource.title}
            </option>
          ))}
        </select>
      </label>
      {fieldErrors.reference && (
        <p id="journal-reference-error" className="field-error" role="alert">
          {fieldErrors.reference}
        </p>
      )}
      <div className="feature-actions">
        <button className="button primary" disabled={saving}>
          <Plus size={16} aria-hidden="true" />{" "}
          {saving ? "Saving…" : "Save entry"}
        </button>
        {entry && (
          <button
            type="button"
            className="button secondary"
            onClick={onCancel}
            disabled={saving}
          >
            Cancel edit
          </button>
        )}
      </div>
      {error && (
        <p className="feature-error" role="alert">
          {error}
        </p>
      )}
    </form>
  );
}
