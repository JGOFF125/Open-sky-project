import {
  afterAll,
  afterEach,
  beforeAll,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import { randomUUID } from "node:crypto";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
vi.mock("server-only", () => ({}));
import { adminDb } from "../../lib/firebase/admin";
import sources from "../../data/telescopes.json";
import { GET, POST } from "../../app/api/journal/route";
import * as journalItem from "../../app/api/journal/[id]/route";
import * as saved from "../../app/api/saved/route";
import * as savedItem from "../../app/api/saved/[id]/route";
import { GET as getTelescopes } from "../../app/api/telescopes/route";
import { getLaunchFeed } from "../../lib/launches/service";
import { HOUR_MS, REFRESH_MS } from "../../lib/launches/cache-policy";
import { initializeApp, deleteApp } from "firebase/app";
import {
  getAuth,
  connectAuthEmulator,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";

const local =
  process.env.FIREBASE_AUTH_EMULATOR_HOST === "127.0.0.1:9099" &&
  process.env.FIRESTORE_EMULATOR_HOST === "127.0.0.1:8080";
let first;
let second;
async function account() {
  const response = await fetch(
    "http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signUp?key=demo-key",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: `${randomUUID()}@opensky.test`,
        password: "test-only-password-123",
        returnSecureToken: true,
      }),
    },
  );
  expect(response.ok).toBe(true);
  return response.json();
}
function request(token, body) {
  return new Request("http://localhost/api/journal", {
    method: body === undefined ? "GET" : "POST",
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      "Content-Type": "application/json",
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });
}

function itemRequest(token, method, body) {
  return new Request("http://localhost/api/resource/item", {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

describe.skipIf(!local)("Firebase local emulator integration", () => {
  beforeAll(async () => {
    process.env.FIREBASE_PROJECT_ID = "demo-opensky";
    [first, second] = await Promise.all([account(), account()]);
  });
  afterEach(() => {
    vi.restoreAllMocks();
  });
  afterAll(async () => {
    await adminDb().terminate();
  });

  it("supports Dialyn's register, sign out, and sign in operations with the client SDK", async () => {
    const app = initializeApp(
      { apiKey: "demo-key", projectId: "demo-opensky" },
      randomUUID(),
    );
    try {
      const auth = getAuth(app);
      connectAuthEmulator(auth, "http://127.0.0.1:9099", {
        disableWarnings: true,
      });
      const email = `${randomUUID()}@opensky.test`;
      const created = await createUserWithEmailAndPassword(
        auth,
        email,
        "test-only-password-123",
      );
      const uid = created.user.uid;
      await signOut(auth);
      expect(auth.currentUser).toBeNull();
      const signedIn = await signInWithEmailAndPassword(
        auth,
        email,
        "test-only-password-123",
      );
      expect(signedIn.user.uid).toBe(uid);
      expect(
        (await GET(request(await signedIn.user.getIdToken()))).status,
      ).toBe(200);
      await signOut(auth);
    } finally {
      await deleteApp(app);
    }
  });

  it("rejects anonymous and invalid-token journal requests", async () => {
    expect((await GET(request())).status).toBe(401);
    expect((await POST(request(null, { title: "No account" }))).status).toBe(
      401,
    );
    expect((await GET(request("not-a-valid-token"))).status).toBe(401);
  });
  it("persists an entry in the verified owner's collection and keeps another account separate", async () => {
    const response = await POST(
      request(first.idToken, {
        title: "  Clear sky  ",
        observedAt: "2026-11-24",
        notes: "Jupiter observation",
      }),
    );
    expect(response.status).toBe(201);
    const { entry } = await response.json();
    expect(entry.title).toBe("Clear sky");
    expect(entry.createdAt).toMatch(/Z$/);
    expect(
      (
        await adminDb()
          .collection("users")
          .doc(first.localId)
          .collection("journal")
          .doc(entry.id)
          .get()
      ).exists,
    ).toBe(true);
    const own = await GET(request(first.idToken));
    expect(own.headers.get("cache-control")).toBe("no-store");
    expect((await own.json()).entries.map(({ id }) => id)).toContain(entry.id);
    expect((await (await GET(request(second.idToken))).json()).entries).toEqual(
      [],
    );
    const nextSignIn = await fetch(
      "http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=demo-key",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: first.email,
          password: "test-only-password-123",
          returnSecureToken: true,
        }),
      },
    );
    const signedIn = await nextSignIn.json();
    expect(
      (await (await GET(request(signedIn.idToken))).json()).entries.map(
        ({ id }) => id,
      ),
    ).toContain(entry.id);
  });
  it("rejects malformed dates, unexpected ownership fields, invalid types, and broken JSON", async () => {
    const base = { title: "Observation", observedAt: "2026-11-24", notes: "" };
    for (const body of [
      { ...base, observedAt: "2026-02-30" },
      { ...base, uid: second.localId },
      { ...base, notes: 42 },
      { ...base, eventRef: [] },
    ]) {
      expect((await POST(request(first.idToken, body))).status).toBe(400);
    }
    const broken = new Request("http://localhost/api/journal", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${first.idToken}`,
        "Content-Type": "application/json",
      },
      body: "{",
    });
    expect((await POST(broken)).status).toBe(400);
  });
  it("rejects oversized and non-JSON writes across journal and saved endpoints", async () => {
    const context = { params: Promise.resolve({ id: "unused" }) };
    for (const handler of [
      POST,
      saved.POST,
      journalItem.PATCH,
      savedItem.PATCH,
    ]) {
      for (const [body, type, status] of [
        ["{}", "text/plain", 415],
        [JSON.stringify({ notes: "x".repeat(33000) }), "application/json", 413],
      ]) {
        const input = new Request("http://localhost/api/resource", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${first.idToken}`,
            "Content-Type": type,
          },
          body,
        });
        const response = await handler(input, context);
        expect(response.status).toBe(status);
        expect(response.headers.get("cache-control")).toBe("no-store");
      }
    }
  });
  it("keeps valid Firestore records and fills missing or invalid records from the bundled catalog", async () => {
    expect((await (await getTelescopes()).json()).source).toBe("bundled");
    const { stdout } = await promisify(execFile)(process.execPath, [
      "scripts/seed-telescopes.mjs",
    ]);
    expect(stdout).toContain(`Seeded ${sources.length} telescope source records`);
    const catalog = await (await getTelescopes()).json();
    expect(catalog.source).toBe("firestore");
    expect(catalog.telescopes).toHaveLength(sources.length);
    expect(
      catalog.telescopes.find(({ id }) => id === "space-telescope-live")
        .latitude,
    ).toBeNull();
    await adminDb()
      .collection("telescopes")
      .doc("microobservatory")
      .update({ providerUrl: "data:invalid" });
    await adminDb()
      .collection("telescopes")
      .doc("fast-radio-observatory")
      .delete();
    await adminDb()
      .collection("telescopes")
      .doc("sao-bta-observatory")
      .update({ description: "Valid Firestore catalog record" });
    const mixed = await (await getTelescopes()).json();
    expect(mixed.source).toBe("mixed");
    expect(mixed.telescopes).toHaveLength(sources.length);
    expect(mixed.telescopes.find(({ id }) => id === "microobservatory"))
      .toEqual(sources.find(({ id }) => id === "microobservatory"));
    expect(mixed.telescopes.find(({ id }) => id === "fast-radio-observatory"))
      .toEqual(sources.find(({ id }) => id === "fast-radio-observatory"));
    expect(mixed.telescopes.find(({ id }) => id === "sao-bta-observatory").description)
      .toBe("Valid Firestore catalog record");
    await promisify(execFile)(process.execPath, [
      "scripts/seed-telescopes.mjs",
    ]);
  });

  it("saves telescope and launch bookmarks once, keeps private notes, and removes a bookmark", async () => {
    vi.stubEnv("OPENSKY_DATA_MODE", "demo");
    try {
      expect((await saved.GET(request())).status).toBe(401);
      const input = {
        resourceType: "telescope",
        resourceId: "microobservatory",
        title: "Supplied title",
      };
      expect(
        (
          await saved.POST(
            request(first.idToken, { ...input, resourceId: "missing" }),
          )
        ).status,
      ).toBe(404);
      expect(
        (
          await saved.POST(
            request(first.idToken, { ...input, note: "x".repeat(1001) }),
          )
        ).status,
      ).toBe(400);
      const responses = await Promise.all(
        Array.from({ length: 4 }, () =>
          saved.POST(request(first.idToken, input)),
        ),
      );
      expect(responses.map(({ status }) => status).sort()).toEqual([
        200, 200, 200, 201,
      ]);
      const { item } = await responses[0].json();
      expect(item.title).toBe("MicroObservatory");
      expect(
        (await (await saved.GET(request(first.idToken))).json()).items,
      ).toHaveLength(1);

      const context = { params: Promise.resolve({ id: item.id }) };
      for (const [method, body] of [
        ["GET"],
        ["PATCH", { note: "Other account" }],
        ["DELETE"],
      ]) {
        expect(
          (
            await savedItem[method](
              itemRequest(second.idToken, method, body),
              context,
            )
          ).status,
        ).toBe(404);
      }
      expect(
        (
          await savedItem.PATCH(
            itemRequest(first.idToken, "PATCH", { title: "Changed title" }),
            context,
          )
        ).status,
      ).toBe(400);
      const edit = await savedItem.PATCH(
        itemRequest(first.idToken, "PATCH", { note: "  Check visibility  " }),
        context,
      );
      expect(edit.status).toBe(200);
      expect((await edit.json()).item).toMatchObject({
        note: "Check visibility",
        createdAt: item.createdAt,
      });
      const launch = await saved.POST(
        request(first.idToken, {
          resourceType: "launch",
          resourceId: "demo-orbital",
        }),
      );
      expect(launch.status).toBe(201);
      expect(
        (await savedItem.DELETE(itemRequest(first.idToken, "DELETE"), context))
          .status,
      ).toBe(204);
      expect(
        (await savedItem.GET(itemRequest(first.idToken, "GET"), context))
          .status,
      ).toBe(404);
      expect(
        (await (await saved.GET(request(first.idToken))).json()).items[0]
          .resourceType,
      ).toBe("launch");
      expect(
        (await (await saved.GET(request(second.idToken))).json()).items,
      ).toEqual([]);
    } finally {
      vi.unstubAllEnvs();
    }
  });

  it("reads, updates, unlinks, and deletes a journal entry only for its owner", async () => {
    const before = await POST(
      request(first.idToken, {
        title: "Observation",
        observedAt: "2026-11-24",
        notes: "Original notes",
        eventRef: { resourceType: "telescope", resourceId: "microobservatory" },
      }),
    );
    const { entry } = await before.json();
    const context = { params: Promise.resolve({ id: entry.id }) };
    for (const [method, body] of [
      ["GET"],
      ["PATCH", { title: "Other account" }],
      ["DELETE"],
    ]) {
      expect(
        (
          await journalItem[method](
            itemRequest(second.idToken, method, body),
            context,
          )
        ).status,
      ).toBe(404);
    }
    const read = await journalItem.GET(
      itemRequest(first.idToken, "GET"),
      context,
    );
    expect((await read.json()).entry.eventRef.resourceId).toBe(
      "microobservatory",
    );
    const bad = await journalItem.PATCH(
      itemRequest(first.idToken, "PATCH", { createdAt: "unchangeable" }),
      context,
    );
    expect(bad.status).toBe(400);
    const edit = await journalItem.PATCH(
      itemRequest(first.idToken, "PATCH", {
        notes: "  Edited  ",
        eventRef: null,
      }),
      context,
    );
    expect(edit.status).toBe(200);
    const updated = (await edit.json()).entry;
    expect(updated).toMatchObject({
      notes: "Edited",
      createdAt: entry.createdAt,
      observedAt: entry.observedAt,
    });
    expect(updated.eventRef).toBeUndefined();
    const relink = await journalItem.PATCH(
      itemRequest(first.idToken, "PATCH", {
        eventRef: { resourceType: "launch", resourceId: "mission-1" },
      }),
      context,
    );
    expect(relink.status).toBe(200);
    expect((await relink.json()).entry.eventRef).toEqual({
      resourceType: "launch",
      resourceId: "mission-1",
    });
    const listed = await (await GET(request(first.idToken))).json();
    expect(listed.entries).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: entry.id,
          notes: "Edited",
          eventRef: { resourceType: "launch", resourceId: "mission-1" },
        }),
      ]),
    );
    const otherEntries = await (await GET(request(second.idToken))).json();
    expect(otherEntries.entries.map(({ id }) => id)).not.toContain(entry.id);
    expect(
      (await journalItem.DELETE(itemRequest(first.idToken, "DELETE"), context))
        .status,
    ).toBe(204);
    expect(
      (await journalItem.GET(itemRequest(first.idToken, "GET"), context))
        .status,
    ).toBe(404);
  });
  it("blocks browser-style unauthenticated Firestore reads and writes", async () => {
    const url =
      "http://127.0.0.1:8080/v1/projects/demo-opensky/databases/(default)/documents/telescopes/test";
    expect((await fetch(url)).status).toBe(403);
    expect(
      (
        await fetch(url, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            fields: { name: { stringValue: "Blocked" } },
          }),
        })
      ).status,
    ).toBe(403);
    const ownUrl = `http://127.0.0.1:8080/v1/projects/demo-opensky/databases/(default)/documents/users/${first.localId}/journal/test`;
    for (const method of ["GET", "PATCH"]) {
      expect(
        (
          await fetch(ownUrl, {
            method,
            headers: {
              Authorization: `Bearer ${first.idToken}`,
              "Content-Type": "application/json",
            },
            body:
              method === "PATCH"
                ? JSON.stringify({
                    fields: { title: { stringValue: "Blocked" } },
                  })
                : undefined,
          })
        ).status,
      ).toBe(403);
    }
  });
  it("refreshes through one shared transaction claim and then serves cached detailed launch data", async () => {
    process.env.OPENSKY_DATA_MODE = "live";
    const ref = adminDb().collection("launchCache").doc("upcoming");
    await ref.delete();
    const nativeFetch = global.fetch;
    let upstream = 0;
    vi.spyOn(global, "fetch").mockImplementation(async (input, init) => {
      if (String(input).startsWith("https://ll.thespacedevs.com/")) {
        upstream++;
        expect(String(input)).toContain("mode=detailed");
        return Response.json({
          results: [
            {
              id: "test-launch",
              name: "Rocket | Test mission",
              net: "2030-01-01T00:00:00Z",
              net_precision: { id: 1, name: "Minute" },
              status: { id: 1, name: "Go for Launch" },
              vid_urls: [{ url: "https://example.org/broadcast" }],
              pad: { latitude: "28.56", longitude: "-80.58" },
            },
          ],
        });
      }
      return nativeFetch(input, init);
    });
    await Promise.all(Array.from({ length: 5 }, () => getLaunchFeed()));
    const feed = await getLaunchFeed();
    expect(upstream).toBe(1);
    expect(feed.launches[0].broadcast).toBe("https://example.org/broadcast");
    expect(feed.launches[0]).toMatchObject({
      latitude: 28.56,
      longitude: -80.58,
    });
    expect(feed.stale).toBe(false);
  });
  it("retains stale data on upstream failure, counts failed attempts, and respects the budget", async () => {
    const ref = adminDb().collection("launchCache").doc("upcoming");
    const now = Date.now();
    await ref.set({
      launches: [{ id: "previous", name: "Previous mission" }],
      updatedAt: now - REFRESH_MS - 1,
      attempts: [],
      lockUntil: 0,
    });
    const nativeFetch = global.fetch;
    let upstream = 0;
    vi.spyOn(global, "fetch").mockImplementation((input, init) => {
      if (String(input).startsWith("https://ll.thespacedevs.com/")) {
        upstream++;
        return Promise.resolve(new Response("Unavailable", { status: 429 }));
      }
      return nativeFetch(input, init);
    });
    const failed = await getLaunchFeed();
    expect(failed.launches[0].id).toBe("previous");
    expect(failed.stale).toBe(true);
    expect((await ref.get()).data().attempts).toHaveLength(1);
    await getLaunchFeed();
    expect(upstream).toBe(1);
    await ref.set(
      { attempts: [now, now - 1000, now - 2000, now - 3000] },
      { merge: true },
    );
    expect((await getLaunchFeed()).launches[0].id).toBe("previous");
    expect(upstream).toBe(1);
    await ref.set(
      { attempts: [now - HOUR_MS - 1], lockUntil: now + 30000 },
      { merge: true },
    );
    await getLaunchFeed();
    expect(upstream).toBe(1);
  });
  it("treats a valid empty launch response as an empty feed rather than an outage", async () => {
    const ref = adminDb().collection("launchCache").doc("upcoming");
    await ref.delete();
    const nativeFetch = global.fetch;
    vi.spyOn(global, "fetch").mockImplementation((input, init) =>
      String(input).startsWith("https://ll.thespacedevs.com/")
        ? Promise.resolve(Response.json({ results: [] }))
        : nativeFetch(input, init),
    );
    const feed = await getLaunchFeed();
    expect(feed.launches).toEqual([]);
    expect(feed.unavailable).toBe(false);
    expect(feed.stale).toBe(false);
  });
  it("retains the old feed if a successful upstream refresh cannot be written to Firestore", async () => {
    const db = adminDb();
    const ref = db.collection("launchCache").doc("upcoming");
    await ref.set({
      launches: [{ id: "old", name: "Previous mission" }],
      updatedAt: Date.now() - REFRESH_MS - 1,
      attempts: [],
      lockUntil: 0,
    });
    const nativeFetch = global.fetch;
    vi.spyOn(global, "fetch").mockImplementation((input, init) =>
      String(input).startsWith("https://ll.thespacedevs.com/")
        ? Promise.resolve(
            Response.json({ results: [{ id: "new", name: "New mission" }] }),
          )
        : nativeFetch(input, init),
    );
    const transaction = db.runTransaction.bind(db);
    let calls = 0;
    vi.spyOn(db, "runTransaction").mockImplementation((...args) =>
      ++calls === 2
        ? Promise.reject(new Error("Temporary write failure"))
        : transaction(...args),
    );
    const result = await getLaunchFeed();
    expect(result.launches[0].id).toBe("old");
    expect(result.stale).toBe(true);
    expect(result.unavailable).toBe(false);
    expect((await ref.get()).data().lockUntil).toBe(0);
  });
});
