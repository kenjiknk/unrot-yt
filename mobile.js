"use strict";

const SUBSCRIPTIONS_LIMIT = 30;
const VIDEO_ITEMS =
  "ytm-video-with-context-renderer, ytm-compact-video-renderer, yt-lockup-view-model";

/** Ends the Subscriptions page, which can come in several layouts. */
function limitSubscriptions() {
  const root = document.documentElement;
  const applies = location.pathname === SUBSCRIPTIONS;
  if (!applies && !root.hasAttribute("data-zen-full")) return;

  const videos = [...document.querySelectorAll(VIDEO_ITEMS)].filter(
    (item) => !item.querySelector('a[href^="/shorts/"]'),
  );
  videos.forEach((item, index) =>
    item.toggleAttribute("data-zen-hidden", applies && index >= SUBSCRIPTIONS_LIMIT),
  );
  root.toggleAttribute("data-zen-full", applies && videos.length >= SUBSCRIPTIONS_LIMIT);
}

let limitQueued = false;
new MutationObserver(() => {
  if (limitQueued) return;
  limitQueued = true;
  requestAnimationFrame(() => {
    limitQueued = false;
    limitSubscriptions();
  });
}).observe(document.documentElement, { childList: true, subtree: true });

// The mobile site's own event for a page change without a reload.
window.addEventListener("state-navigateend", redirect);

// Home would show its feed for a moment before redirect() could act.
document.addEventListener(
  "click",
  (event) => {
    if (!event.target.closest("ytm-home-logo, .pivot-w2w")) return;
    event.preventDefault();
    event.stopPropagation();
    location.assign(SUBSCRIPTIONS);
  },
  true,
);

// Results start playing in place while you scroll. Media events don't bubble,
// hence the capture listeners.
document.addEventListener(
  "play",
  ({ target }) => {
    if (target.closest("ytm-video-preview")) target.pause();
  },
  true,
);
document.addEventListener(
  "timeupdate",
  () => {
    document.querySelector('.ytwAutonavToggleButtonHost[aria-pressed="true"]')?.click();
  },
  true,
);
