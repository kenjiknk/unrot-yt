"use strict";

const PLAYLIST_GRACE_MS = 5000;

const COMMENT_BOXES =
  '#contenteditable-root, ytm-app :is(textarea, [contenteditable="true"])';

function hasUnsentComment() {
  return [...document.querySelectorAll(COMMENT_BOXES)].some((box) =>
    (box.value ?? box.textContent).trim(),
  );
}

function backToSubscriptions() {
  if (!hasUnsentComment()) location.assign(SUBSCRIPTIONS);
}

// When a video is over, so is the reason to be on its page.
document.addEventListener(
  "ended",
  ({ target }) => {
    const player = target.closest("#movie_player");
    if (!player || player.classList.contains("ad-showing")) return;

    const { video, playlist } = currentPage();
    if (!video) return;
    if (!playlist) return backToSubscriptions();

    // A playlist moves on by itself, unless this was its last video.
    setTimeout(() => {
      if (target.ended && currentPage().video === video) backToSubscriptions();
    }, PLAYLIST_GRACE_MS);
  },
  true,
);
