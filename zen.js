"use strict";

const SUBSCRIPTIONS = "/feed/subscriptions";

/** Where the current page should go instead, or null to stay. */
function redirectTarget({ pathname }) {
  if (pathname === "/") return SUBSCRIPTIONS;

  const [, section, id] = pathname.split("/");
  if (section !== "shorts") return null;
  return id ? `/watch?v=${encodeURIComponent(id)}` : SUBSCRIPTIONS;
}

/** The video and the chosen playlist that the address points to, or null. */
function currentPage() {
  const params = new URLSearchParams(location.search);
  const [, section, id] = location.pathname.split("/");
  const video =
    section === "watch" ? params.get("v") : section === "live" ? id : null;
  const list = params.get("list");
  // Lists starting with RD are Mixes: endless and automatic, so not a choice.
  const playlist = video && list && !list.startsWith("RD") ? list : null;
  return { video, playlist };
}

function redirect() {
  const target = redirectTarget(location);
  // replace() keeps the skipped page out of history, so Back still works.
  if (target) location.replace(target);
}

function disableAutoplay() {
  document
    .querySelector('.ytp-autonav-toggle-button[aria-checked="true"]')
    ?.click();
}

/** The filter has no id or label to select in CSS, only its text. */
function hideShortsFilter() {
  for (const chip of document.querySelectorAll("yt-chip-cloud-chip-renderer")) {
    const isShorts = chip.textContent.trim() === "Shorts";
    chip.toggleAttribute("data-zen-hidden", isShorts);
  }
}

/**
 * Some accounts get a menu beside the video with a button for suggestions. It
 * is found by its label, then followed up to the part that is only that button.
 */
function hideMoreVideosButton() {
  let item = document.evaluate(
    `//ytd-watch-flexy//*[not(*) and not(ancestor::ytd-comments) and
      (normalize-space() = "More videos" or normalize-space() = "Mais vídeos")]`,
    document,
    null,
    XPathResult.FIRST_ORDERED_NODE_TYPE,
  ).singleNodeValue;
  if (!item) return;

  const label = item.textContent.trim();
  while (item.parentElement.textContent.trim() === label) item = item.parentElement;
  item.setAttribute("data-zen-hidden", "");
}

redirect();

// YouTube changes pages without reloading and fires this event each time.
document.addEventListener("yt-navigate-finish", redirect);
document.addEventListener("yt-navigate-finish", hideShortsFilter);
document.addEventListener("yt-page-data-updated", hideShortsFilter);
document.addEventListener("yt-page-data-updated", hideMoreVideosButton);
document.addEventListener("playing", hideMoreVideosButton, true);

// The toggle shows up some time after the player does, so check during
// playback. Media events don't bubble, hence the capture listener.
document.addEventListener("timeupdate", disableAutoplay, true);
