"use strict";

const DARK_FLAG = 0x400n;
const LIGHT_FLAG = 0x80000n;

/**
 * Turns on YouTube's own dark theme, which black.css builds on. It is kept as
 * a flag in a cookie, so that the server sends dark colours to begin with.
 * Returns whether the cookie had to change.
 */
function chooseDarkTheme() {
  const cookie = document.cookie.match(/(?:^|; )PREF=([^;]*)/)?.[1] ?? "";
  const prefs = new URLSearchParams(cookie);
  const stored = prefs.get("f6") ?? "";
  const flags = /^[0-9a-f]+$/i.test(stored) ? BigInt(`0x${stored}`) : 0n;
  const wanted = (flags | DARK_FLAG) & ~LIGHT_FLAG;
  if (wanted === flags) return false;

  prefs.set("f6", wanted.toString(16));
  document.cookie = `PREF=${prefs}; domain=.youtube.com; path=/; max-age=34560000; secure`;
  return document.cookie.includes(`f6=${wanted.toString(16)}`);
}

// This page was already sent with light colours, so ask for it again. Only once:
// if something keeps putting the light theme back, this would never end.
const isReload = performance.getEntriesByType("navigation")[0]?.type === "reload";
if (chooseDarkTheme() && window === window.top && !isReload) location.reload();
