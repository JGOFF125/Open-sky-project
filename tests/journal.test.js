import { describe, expect, it } from "vitest";
import { validateJournalEntry } from "../lib/journal/model";

describe("journal entry validation", () => {
  it("normalizes valid fields and accepts an optional resource reference", () => {
    expect(
      validateJournalEntry({
        title: "  Jupiter watch  ",
        observedAt: "2026-11-23",
        notes: "  Clear skies.  ",
        eventRef: { resourceType: "launch", resourceId: "mission-1" },
      }),
    ).toEqual({
      title: "Jupiter watch",
      observedAt: "2026-11-23T00:00:00.000Z",
      notes: "Clear skies.",
      eventRef: { resourceType: "launch", resourceId: "mission-1" },
    });
  });

  it("normalizes a telescope reference and accepts an explicit null reference", () => {
    expect(
      validateJournalEntry({
        title: "  Telescope session  ",
        observedAt: "2026-11-24",
        notes: "  Test  ",
        eventRef: { resourceType: "telescope", resourceId: "  microobservatory  " },
      }),
    ).toEqual({
      title: "Telescope session",
      observedAt: "2026-11-24T00:00:00.000Z",
      notes: "Test",
      eventRef: { resourceType: "telescope", resourceId: "microobservatory" },
    });
    expect(
      validateJournalEntry({
        title: "No link",
        observedAt: "2026-11-24",
        notes: "",
        eventRef: null,
      }),
    ).not.toHaveProperty("eventRef");
  });

  it("rejects invalid dates, oversized text, and malformed references", () => {
    expect(
      validateJournalEntry({
        title: "Watch",
        observedAt: "2026-02-30",
        notes: "",
      }),
    ).toBeNull();
    expect(
      validateJournalEntry({ title: " ", observedAt: "2026-11-23", notes: "" }),
    ).toBeNull();
    expect(
      validateJournalEntry({
        title: "Watch",
        observedAt: "2026-11-23",
        notes: "",
        eventRef: { resourceType: "unknown", resourceId: "item" },
      }),
    ).toBeNull();
    expect(
      validateJournalEntry({
        title: "Watch",
        observedAt: "2026-11-23",
        notes: "",
        eventRef: { resourceType: "launch", resourceId: "../unsafe" },
      }),
    ).toBeNull();
    expect(
      validateJournalEntry({
        title: "Watch",
        observedAt: "2026-11-23",
        notes: "",
        eventRef: [],
      }),
    ).toBeNull();
    expect(
      validateJournalEntry({
        title: "T".repeat(121),
        observedAt: "2026-11-23",
        notes: "",
      }),
    ).toBeNull();
    expect(
      validateJournalEntry({
        title: "Watch",
        observedAt: "2026-11-23",
        notes: "N".repeat(5001),
      }),
    ).toBeNull();
    expect(
      validateJournalEntry({
        title: "Watch",
        observedAt: "2026-11-23",
        notes: "",
        eventRef: {
          resourceType: "launch",
          resourceId: "mission-1",
          suppliedUrl: "https://example.com",
        },
      }),
    ).toBeNull();
  });
});
