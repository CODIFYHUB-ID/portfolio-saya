// Lightweight, cookie-free analytics for the portfolio. Sends one page view per load
// and named click events to the Express API. Respects "Do Not Track".

const enabled = () =>
  typeof navigator !== "undefined" && navigator.doNotTrack !== "1" && window.doNotTrack !== "1";

function send(payload) {
  if (!enabled()) return;
  const body = JSON.stringify(payload);
  try {
    const blob = new Blob([body], { type: "application/json" });
    if (navigator.sendBeacon?.("/api/track", blob)) return;
  } catch {
    /* fall through to fetch */
  }
  fetch("/api/track", { method: "POST", headers: { "Content-Type": "application/json" }, body, keepalive: true }).catch(() => {});
}

const device = () => {
  const w = window.innerWidth;
  return w < 768 ? "mobile" : w < 1024 ? "tablet" : "desktop";
};

const referrerHost = () => {
  try {
    const host = document.referrer ? new URL(document.referrer).hostname : "";
    return host === location.hostname ? "" : host;
  } catch {
    return "";
  }
};

/** Counts one visit. The first visit of the day from this browser also counts as a unique visitor. */
export function trackPageView() {
  const today = new Date().toISOString().slice(0, 10);
  let newVisitor = false;
  try {
    newVisitor = localStorage.getItem("rk_seen") !== today;
    localStorage.setItem("rk_seen", today);
  } catch {
    /* private mode: count as returning */
  }
  send({ type: "view", device: device(), referrer: referrerHost(), newVisitor });
}

/** event: cv_download | project_visit | project_source | project_detail | hire_me | contact_login
 *  cv: which CV was downloaded (fullstack | backend | it-programmer) */
export function trackEvent(event, projectId, cv) {
  send({ type: "event", event, projectId, cv });
}
