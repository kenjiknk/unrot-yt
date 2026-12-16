# No Brainrot for YouTube

A browser extension that makes YouTube less addictive. Works in Firefox, Zen
Browser and Chromium-based browsers.

- **Pauses:** asks what you came to watch before YouTube opens, and waits a few
  seconds before each further video.
- **Stopping points:** Subscriptions replaces the home feed and ends at 30 videos.
  There is no autoplay, and a finished video takes you back to Subscriptions.
- **No bait:** no Shorts, suggestions, sponsored results, view counts or
  notification badges.
- **Quiet look:** black and white except for the video, with small thumbnails and
  lower-case titles.

Search, comments, playlists and live chat still work.

## Install

**Firefox 141+ and Zen:** download the `.xpi` from the
[latest release](https://github.com/kenjiknk/no-brainrot-youtube/releases/latest). In
`about:addons`, open the gear menu and choose **Install Add-on From File…**.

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
rm -f no-brainrot-youtube.xpi
python3 -m zipfile -c no-brainrot-youtube.xpi manifest.json icons *.css *.js
```

## License

[MIT](LICENSE)

Not affiliated with YouTube, Google, Mozilla or Zen Browser.
