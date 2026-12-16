"use strict";

const VISIT_GAP_MS = 30 * 60 * 1000;
const CHECK_EVERY_MS = 30 * 1000;
const WAIT_SECONDS = { entry: 10, video: 5 };

// Firefox calls it "browser", Chromium "chrome".
const { storage } = globalThis.browser ?? globalThis.chrome;

// A visit is { lastActive, intent, videos, playlist }, shared by all tabs.
async function loadVisit() {
  return (await storage.local.get("visit")).visit;
}

function saveVisit(visit) {
  return storage.local.set({
    visit: { ...visit, lastActive: Date.now() },
  });
}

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

/** "entry", "video", or null when the page may be used right away. */
function pauseNeeded(visit, { video, playlist }) {
  if (!visit || Date.now() - visit.lastActive > VISIT_GAP_MS) return "entry";
  if (!video || visit.videos.length === 0) return null;
  if (visit.videos.includes(video)) return null;
  if (playlist && playlist === visit.playlist) return null;
  return "video";
}

function withPage(visit, { video, playlist }) {
  const videos =
    video && !visit.videos.includes(video)
      ? [...visit.videos, video]
      : visit.videos;
  return { ...visit, videos, playlist: playlist ?? visit.playlist };
}

let current = null; // The open pause: { key, dialog, stopTimer }
let heldVideo = null;
let lastCheck = 0;
let queue = Promise.resolve();

/** Checks run one at a time, as several events can ask for one at once. */
function check() {
  lastCheck = Date.now();
  queue = queue.then(runCheck).catch(console.error);
}

async function runCheck() {
  if (redirectTarget(location)) return;

  const visit = await loadVisit();
  const page = currentPage();
  const kind = pauseNeeded(visit, page);
  const key = kind === "video" ? `video:${page.video}` : kind;
  if (current && current.key === key) return;

  closePause();
  if (kind) openPause(kind, key, visit);
  else await saveVisit(withPage(visit, page));
}

function element(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}

/** What Continue will do here, so the button can say it. */
function nextStep() {
  if (currentPage().video) return "Watch";
  return location.pathname === SUBSCRIPTIONS ? "Search" : "Continue";
}

function openPause(kind, key, visit) {
  const isEntry = kind === "entry";
  const question = "What did you come to watch?";
  const input = element("input", {
    type: "text",
    autocomplete: "off",
    placeholder: question,
    ariaLabel: question,
  });
  const reminder = element(
    "p",
    {},
    element("span", { textContent: "You came to watch " }),
    visit?.intent ?? "",
  );
  const bar = element("div");
  const leaveButton = element("button", { type: "button", textContent: "Leave" });
  const continueButton = element("button", {
    type: "submit",
    textContent: nextStep(),
    disabled: true,
  });
  const form = element(
    "form",
    {},
    isEntry ? input : reminder,
    element("div", { className: "zen-wait" }, bar),
    element("div", { className: "zen-actions" }, leaveButton, continueButton),
  );
  const dialog = element("dialog", { className: "zen-pause" }, form);
  // Cancelling the "cancel" event isn't enough: a second Esc gets through.
  dialog.setAttribute("closedby", "none");

  let secondsLeft = WAIT_SECONDS[kind];
  const update = () => {
    continueButton.disabled = secondsLeft > 0 || (isEntry && !input.value.trim());
  };
  // Each second moves the bar one step, drawn over the second that follows.
  const step = () => {
    const done = (WAIT_SECONDS[kind] - secondsLeft + 1) / WAIT_SECONDS[kind];
    bar.style.transform = `scaleX(${Math.min(done, 1)})`;
  };
  bar.style.transform = "scaleX(0)";
  bar.style.transition = "transform 1s linear";
  const timer = setInterval(() => {
    if (document.visibilityState !== "visible") return;
    secondsLeft -= 1;
    if (secondsLeft <= 0) clearInterval(timer);
    step();
    update();
  }, 1000);

  input.addEventListener("input", update);
  leaveButton.addEventListener("click", leave);
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (continueButton.disabled) return;
    accept(isEntry ? { intent: input.value.trim(), videos: [], playlist: null } : visit);
  });
  for (const type of ["keydown", "keypress", "keyup"]) {
    // Keep YouTube's shortcuts out of it.
    dialog.addEventListener(type, (event) => event.stopPropagation());
  }

  current = { key, dialog, stopTimer: () => clearInterval(timer) };
  document.documentElement.append(dialog);
  dialog.showModal();
  bar.getBoundingClientRect(); // Draw the empty bar first, so it can grow.
  step();
  for (const video of document.querySelectorAll("video")) {
    if (!video.paused) hold(video);
  }
}

function closePause() {
  if (!current) return;
  current.stopTimer();
  current.dialog.remove();
  current = null;
}

function hold(video) {
  heldVideo = video;
  video.pause();
}

async function accept(visit) {
  await saveVisit(withPage(visit, currentPage()));
  if (current?.key === "entry" && location.pathname === SUBSCRIPTIONS) {
    location.assign(`/results?search_query=${encodeURIComponent(visit.intent)}`);
    return;
  }
  closePause();
  heldVideo?.play().catch(() => {});
  heldVideo = null;
}

function leave() {
  const blank = () => location.replace("about:blank");
  if (history.length <= 1) return blank();

  // Going back does nothing if this is the tab's first page.
  const left = current;
  const fallback = setTimeout(() => {
    if (current === left) blank();
  }, 1000);
  window.addEventListener("pagehide", () => clearTimeout(fallback), { once: true });
  history.back();
}

check();
document.addEventListener("yt-navigate-finish", check);
window.addEventListener("pageshow", check);
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible") check();
});

// Media events don't bubble, hence the capture listeners.
document.addEventListener(
  "play",
  ({ target }) => {
    if (current) hold(target);
    else check();
  },
  true,
);
document.addEventListener(
  "timeupdate",
  () => {
    // Keeps a long video from counting as time away.
    if (Date.now() - lastCheck > CHECK_EVERY_MS) check();
  },
  true,
);
