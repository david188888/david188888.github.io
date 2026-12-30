import { analyticsConfig } from "@/config/analytics";
import { ANALYTICS_DISABLE_KEY, ANALYTICS_EXCLUSION_KEY } from "./browser-exclusion";

// Runs once in the root layout. Loading the tag only on the live hostname
// keeps local development and static previews out of the real property.
export const googleAnalyticsBootstrap = `(function () {
  var preferenceKey = ${JSON.stringify(ANALYTICS_EXCLUSION_KEY)};
  var disableKey = ${JSON.stringify(ANALYTICS_DISABLE_KEY)};
  // The dashboard is never measured, even before the first Google connection.
  // Entering and leaving it uses a full document navigation.
  if (/^\\/(?:en\\/|zh\\/)?stats(?:\\/(?:index\\.html)?)?$/.test(window.location.pathname)) {
    window[disableKey] = true;
    return;
  }
  function excluded() {
    try { return window.localStorage.getItem(preferenceKey) === "true"; }
    catch (_) { return false; }
  }
  var isExcluded = excluded();
  if (isExcluded) window[disableKey] = true;
  if (!window.__homepageAnalyticsPreferenceListener) {
    window.__homepageAnalyticsPreferenceListener = true;
    function syncPreference() {
      var next = excluded();
      if (next === isExcluded) return;
      isExcluded = next;
      // Stop active tabs without interrupting a reader or an author editing a note.
      window[disableKey] = true;
      if (!next) window.location.reload();
    }
    window.addEventListener("storage", function (event) {
      if (event.key === preferenceKey || event.key === null) syncPreference();
    });
    window.addEventListener("pageshow", function (event) {
      if (event.persisted) syncPreference();
    });
  }
  if (window[disableKey] || window.location.hostname !== ${JSON.stringify(analyticsConfig.hostname)} || document.getElementById("ga4-tag")) return;

  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  window.gtag("js", new Date());
  window.gtag("config", ${JSON.stringify(analyticsConfig.trackingId)}, {
    allow_google_signals: false,
    allow_ad_personalization_signals: false
  });

  var tag = document.createElement("script");
  tag.id = "ga4-tag";
  tag.async = true;
  tag.src = ${JSON.stringify(`https://www.googletagmanager.com/gtag/js?id=${analyticsConfig.trackingId}`)};
  document.head.appendChild(tag);
})();`;

// GA4 enhanced measurement already tracks history changes for this stream.
// Do not add manual route page_view events alongside it: that would count twice.
