# Unrot YT

A browser extension that makes YouTube less addictive. Works in Firefox (also on
Android), Zen Browser and Chromium-based browsers.

| Before | After |
|---|---|
| ![YouTube search results as they normally look](docs/before.jpg) | ![The same search with Unrot YT: black and white, small thumbnails, no view counts](docs/after.jpg) |

## What it does

- **Pauses:** asks what you came to watch before YouTube opens, and waits a few
  seconds before each further video. Not on the mobile site.
- **Stopping points:** Subscriptions replaces the home feed and ends at 30 videos.
  There is no autoplay, and a finished video takes you back to Subscriptions.
- **No bait:** no Shorts, suggestions, sponsored results, view counts or
  notification badges.
- **Quiet look:** black and white except for the video, with small thumbnails and
  lower-case titles.

Search, comments, playlists and live chat still work.

![The pause: a black page asking "what did you come to watch?", with leave and continue](docs/pause.png)

It asks for one permission, storage, to remember the current visit. Nothing leaves
the browser.

## Install

**Firefox 141+ and Zen:** download the `.xpi` from the
[latest release](https://github.com/kenjiknk/unrot-yt/releases/latest). In
`about:addons`, open the gear menu and choose **Install Add-on From File…**.

**Firefox for Android 142+:** download the same `.xpi` on the phone. In **Settings >
About Firefox**, tap the logo until the debug menu is on. Back in **Settings**,
choose **Install extension from file** and pick the file. Turn off the YouTube app,
or links will open there.

**Chrome, Brave, Edge and other Chromium 134+ browsers:** download or clone this
repository. In `chrome://extensions`, turn on **Developer mode**, choose **Load
unpacked** and pick the folder. Keep the folder, and ignore the warning about
`browser_specific_settings`.

The extension turns on YouTube's own dark theme, which stays on if you remove it.

## Develop

There is no build step. In Firefox, load `manifest.json` from
`about:debugging#/runtime/this-firefox`. Pause times are at the top of `pause.js`.
If something hidden comes back after a YouTube update, fix its selector in the
`.css` files.

To package a version for signing:

```sh
rm -f unrot-yt.xpi
python3 -m zipfile -c unrot-yt.xpi manifest.json icons *.css *.js
```

## License

[GPL-3.0-or-later](LICENSE). Versions up to 0.6.1 were released under the MIT license.

Not affiliated with YouTube, Google, Mozilla or Zen Browser.
