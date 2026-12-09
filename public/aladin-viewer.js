const parentOrigin = window.location.origin;
const moduleUrl = document.querySelector('link[rel="modulepreload"]').href;

let pendingSettings;
let previousSettings;
let viewer;
let catalog;
let baseSurvey;
let detailLayer;
let detailReady = false;
let receiveSettings;
const firstSettings = new Promise((resolve) => { receiveSettings = resolve; });
const detailLayerName = "opensky-detail";

function report(status) {
  window.parent.postMessage({ type: "opensky-aladin-status", status }, parentOrigin);
}

function removeDetailLayer() {
  viewer.removeImageLayer(detailLayerName);
  detailLayer = undefined;
  detailReady = false;
}

function applySurvey(settings) {
  const { survey, overviewSurvey, detailSurvey } = settings;
  const wantsDetail = survey === detailSurvey;
  const nextBase = wantsDetail ? overviewSurvey : survey;
  if (baseSurvey !== nextBase) {
    viewer.setBaseImageLayer(nextBase);
    baseSurvey = nextBase;
  }
  if (wantsDetail && !detailLayer) {
    const image = viewer.createImageSurvey(
      detailSurvey,
      "Pan-STARRS DR1",
      detailSurvey,
      undefined,
      undefined,
      {
        // A switch requested while this layer is loading takes effect once it is added.
        successCallback: () => queueMicrotask(() => {
          if (pendingSettings.survey === detailSurvey) detailReady = true;
          else removeDetailLayer();
        }),
        errorCallback: () => { detailLayer = undefined; },
      },
    );
    detailLayer = viewer.setOverlayImageLayer(image, detailLayerName);
  } else if (!wantsDetail && detailReady) {
    removeDetailLayer();
  }
}

function applySettings(settings) {
  if (settings.survey !== previousSettings.survey) {
    applySurvey(settings);
  }
  if (settings.target.name !== previousSettings.target.name) {
    viewer.gotoRaDec(Number(settings.target.ra), Number(settings.target.dec));
    viewer.setFoV(Number(settings.target.fov));
  }
  if (settings.showLabels !== previousSettings.showLabels) {
    if (settings.showLabels) catalog.show();
    else catalog.hide();
  }
  previousSettings = settings;
}

window.addEventListener("message", (event) => {
  if (
    event.source !== window.parent ||
    event.origin !== parentOrigin ||
    event.data?.type !== "opensky-aladin-settings"
  ) return;

  pendingSettings = event.data.settings;
  receiveSettings();
  if (viewer) {
    try {
      applySettings(pendingSettings);
    } catch (error) {
      console.error("Aladin settings could not be applied.", error);
      report("failed");
    }
  }
});

async function start() {
  try {
    // Aladin uses localStorage for its theme. Keep it in memory in this isolated frame.
    const preferences = new Map([["theme", "dark"]]);
    Object.defineProperty(window, "localStorage", {
      value: {
        getItem: (key) => preferences.get(key) ?? null,
        setItem: (key, value) => preferences.set(key, String(value)),
      },
    });
    const { default: Aladin } = await import(moduleUrl);
    await Aladin.init;
    // Request the latest settings once the SDK is ready.
    report("request-settings");
    await firstSettings;
    const settings = pendingSettings;
    const { ra, dec, fov } = settings.target;
    baseSurvey = settings.survey === settings.detailSurvey ? settings.overviewSurvey : settings.survey;
    viewer = Aladin.aladin("#sky", {
      target: `${ra} ${Number(dec) < 0 ? dec : "+" + dec}`,
      fov: Number(fov),
      survey: baseSurvey,
      cooFrame: "ICRSd",
      reticleColor: "#ffc16b",
      reticleSize: 14,
      showShareControl: false,
      showSimbadPointerControl: false,
    });
    applySurvey(settings);
    catalog = Aladin.catalog({
      name: "OpenSky targets",
      color: "#ffc16b",
      shape: "circle",
      displayLabel: true,
      labelColumn: "name",
      labelFont: "13px system-ui",
      onClick: "showPopup",
    });
    catalog.addSources(settings.targets.map((target) =>
      Aladin.source(Number(target.ra), Number(target.dec), {
        name: target.name,
        description: target.detail,
      }),
    ));
    viewer.addCatalog(catalog);
    if (!settings.showLabels) catalog.hide();
    previousSettings = settings;
    report("ready");
  } catch (error) {
    console.error("Aladin Lite could not start.", error);
    report("failed");
  }
}

start();
