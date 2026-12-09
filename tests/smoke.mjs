import { spawn } from "node:child_process";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const telescopeCatalog = JSON.parse(
  readFileSync(new URL("../data/telescopes.json", import.meta.url), "utf8"),
);

async function check(mode, port) {
  const child = spawn(
    process.execPath,
    [
      "node_modules/next/dist/bin/next",
      "start",
      "--hostname",
      "127.0.0.1",
      "--port",
      String(port),
    ],
    {
      env: { ...process.env, OPENSKY_DATA_MODE: mode, FIREBASE_PROJECT_ID: "" },
      stdio: ["ignore", "pipe", "pipe"],
    },
  );
  let logs = "";
  child.stdout.on("data", (data) => {
    logs += data;
  });
  child.stderr.on("data", (data) => {
    logs += data;
  });
  try {
    await new Promise((resolve, reject) => {
      const timeout = setTimeout(
        () => reject(new Error(logs || "Server startup timeout")),
        15000,
      );
      child.stdout.on("data", () => {
        if (logs.includes("Ready")) {
          clearTimeout(timeout);
          resolve();
        }
      });
      child.on("exit", (code) => {
        clearTimeout(timeout);
        reject(new Error(`Server exited with ${code}: ${logs}`));
      });
    });
    const root = `http://127.0.0.1:${port}`;
    const response = await fetch(`${root}/api/launches`);
    assert.equal(response.headers.get("x-content-type-options"), "nosniff");
    assert.equal(response.headers.get("x-frame-options"), "DENY");
    assert.ok(
      response.headers
        .get("content-security-policy")
        .includes("frame-ancestors 'none'"),
    );
    assert.equal(
      response.headers.get("referrer-policy"),
      "strict-origin-when-cross-origin",
    );
    const feed = await response.json();
    if (mode === "live") {
      assert.equal(response.status, 503);
      assert.equal(feed.mode, "live");
      assert.deepEqual(feed.launches, []);
      console.log("PASS live mode fails closed without credentials");
      return;
    }
    assert.equal(response.status, 200);
    assert.equal(feed.mode, "demo");
    assert.equal(feed.launches.length, 3);
    for (const path of [
      "/",
      "/launches",
      "/launches/demo-orbital",
      "/explore",
      "/observatory",
      "/journal",
      "/saved",
      "/login",
      "/register",
    ]) {
      const result = await fetch(root + path);
      assert.equal(result.status, 200, path);
      console.log(`PASS ${path}`);
    }
    const explorer = await (await fetch(`${root}/explore`)).text();
    assert.ok(explorer.includes("Observing and launch map"));
    assert.ok(explorer.includes("Cerro Tololo Solar Telescope"));
    assert.ok(explorer.includes("UNAM Morelia Lunar Eclipse"));
    assert.ok(explorer.includes('href="/observatory"'));
    assert.ok(explorer.includes('id="hanle-observatory"'));
    assert.ok(explorer.includes('id="ratan-600-observatory"'));
    assert.ok(explorer.includes("FAST Radio Telescope"));
    assert.ok(explorer.includes("Andøya Spaceport"));
    assert.ok(explorer.includes('href="https://github.com/JGOFF125"'));
    const previousObservatory = await fetch(root + "/explore/deep-space", { redirect: "manual" });
    assert.equal(previousObservatory.status, 308);
    assert.equal(previousObservatory.headers.get("location"), "/observatory");
    const observatoryResponse = await fetch(root + "/observatory");
    const observatory = await observatoryResponse.text();
    const frameSources = observatoryResponse.headers
      .get("content-security-policy")
      .split(";")
      .map((directive) => directive.trim())
      .find((directive) => directive.startsWith("frame-src "))
      .split(" ");
    assert.ok(frameSources.includes("https://stellarium.com"));
    assert.ok(frameSources.includes("https://web.wwtassets.org"));
    assert.match(observatory, /<button\b[^>]*>Stellarium Web<\/button>/);
    assert.match(observatory, /<button\b[^>]*>WorldWide Telescope<\/button>/);
    assert.equal([...observatory.matchAll(/<iframe\b/g)].length, 1);
    assert.match(
      observatory,
      /<section\b[^>]*id="atlas"[^>]*>[\s\S]*?<iframe\b[^>]*title="Aladin Lite sky atlas"[^>]*src="\/aladin-viewer\.html"[^>]*sandbox="allow-scripts"/,
    );
    assert.match(observatoryResponse.headers.get("permissions-policy"), /geolocation=\(self\)/);
    const atlasFrame = await fetch(root + "/aladin-viewer.html");
    assert.equal(atlasFrame.status, 200);
    assert.equal(atlasFrame.headers.get("x-frame-options"), "SAMEORIGIN");
    assert.match(atlasFrame.headers.get("content-security-policy"), /frame-ancestors 'self'/);
    assert.match(atlasFrame.headers.get("permissions-policy"), /geolocation=\(\)/);
    assert.ok(observatory.indexOf('id="atlas"') < observatory.indexOf('id="space-missions"'));
    assert.ok(observatory.includes("Hubble eXtreme Deep Field"));
    assert.ok(observatory.includes("Galaxy night in Chile"));
    assert.ok(observatory.includes("Omega Centauri"));
    assert.ok(observatory.includes("2MASS"));
    assert.ok(observatory.includes('id="space-missions"'));
    assert.ok(observatory.includes('href="/explore#hanle-observatory"'));
    assert.ok(observatory.includes('href="/explore#ratan-600-observatory"'));
    assert.ok(observatory.includes('href="/explore#sao-bta-observatory"'));
    for (const source of [
      "https://spacetelescopelive.org/",
      "https://iki.cosmos.ru/en/research/missions/spektr-rg",
      "https://zenodo.org/records/11191945",
      "https://ep.bao.ac.cn/ep/",
      "https://gcn.nasa.gov/circulars?query=%22Einstein+Probe%22",
      "https://www.issdc.gov.in/astro.html",
      "https://www.issdc.gov.in/AS1_Data_Download.html",
    ]) {
      assert.ok(observatory.includes('href="' + source + '"'), source);
    }
    const telescopes = await fetch(`${root}/api/telescopes`);
    assert.equal(telescopes.status, 200);
    assert.equal((await telescopes.json()).telescopes.length, telescopeCatalog.length);
    for (const path of ["/api/saved", "/api/saved/test", "/api/journal/test"]) {
      const response = await fetch(root + path);
      assert.equal(response.status, 401);
      assert.equal(response.headers.get("cache-control"), "no-store");
    }
    const detail = await fetch(`${root}/api/launches/demo-orbital`);
    assert.equal(detail.status, 200);
    assert.equal((await detail.json()).launch.id, "demo-orbital");
    assert.equal((await fetch(`${root}/api/launches/missing`)).status, 404);
    assert.equal((await fetch(`${root}/api/journal`)).status, 401);
    assert.equal(
      (
        await fetch(`${root}/api/journal`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: "{}",
        })
      ).status,
      401,
    );
    const missingPage = await fetch(`${root}/launches/missing`);
    const html = await missingPage.text();
    assert.ok(html.includes("This mission isn"));
    assert.ok(html.includes('content="noindex"'));
    assert.equal(
      (await (await fetch(`${root}/api/health`)).json()).status,
      "ok",
    );
    console.log(
      "PASS API details, missing resources, noindex page, and health",
    );
  } finally {
    child.kill("SIGTERM");
    await new Promise((resolve) =>
      child.exitCode !== null ? resolve() : child.once("exit", resolve),
    );
  }
}

await check("demo", 3100);
await check("live", 3101);
