# Zen YouTube

A small extension that makes YouTube less addictive. The same folder works in
Firefox-based browsers such as Zen, and in Chromium-based ones such as Chrome.

**Pauses**

- Opening YouTube starts with a 10-second pause that asks what you came to watch,
  then searches for it. A direct link to a video or channel stays where it is.
  The pause returns after 30 minutes away.
- Every video after the first starts with a 5-second pause. A playlist asks once;
  automatic Mixes ask every time.

**Stopping points**

- The home page goes to Subscriptions, which shows only the latest 30 videos.
- A finished video goes back to Subscriptions. A playlist plays to its end first,
  and an unsent comment keeps the page open.
- Autoplay is switched off.

**Less to look at**

- Pure black and white, except for the video itself. This switches on YouTube's
  own dark theme, which stays on if you remove the extension.
- Small grey thumbnails and lower-case titles.
- The top bar is a home icon and a plain search box: no logo, microphone or
  Create button.
- The sidebar keeps Subscriptions, Playlists, Watch Later and History.
- No Shorts; a direct Shorts link opens in the normal player.
- No suggestions beside the video or inside the player.
- No sponsored results, promotions, shop boxes or ticket boxes.
- No view counts, hover previews or notification badges.

Search, comments, playlists and live chat are left alone.

## Install

### Chrome, Chromium, Brave, Edge

Needs version 134 or later.

1. In `chrome://extensions`, turn on **Developer mode**.
2. Choose **Load unpacked** and pick this folder. Keep the folder: the browser
   loads the extension from it every time.

A warning about `browser_specific_settings` is harmless. That part is for Firefox.

### Zen Browser

1. Build the package:

   ```sh
   rm -f zen-youtube.xpi
   python3 -m zipfile -c zen-youtube.xpi manifest.json icons *.css *.js
   ```

2. In `about:config`, set `xpinstall.signatures.required` to `false`. This is not
   needed if the package is signed by Mozilla.
3. In `about:addons`, open the gear menu, choose **Install Add-on From File…**
   and pick `zen-youtube.xpi`.

Regular Firefox, version 141 or later, only accepts a signed package.

## Develop

- **Chromium:** after an edit, click reload on the extension's card in
  `chrome://extensions`, then refresh YouTube.
- **Firefox and Zen:** in `about:debugging#/runtime/this-firefox`, choose **Load
  Temporary Add-on…** and pick `manifest.json`. After an edit, click **Reload**
  there and refresh YouTube.

The icons are drawn in `icons/icon.svg`. After changing it, export them again:

```sh
for n in 16 32 48 128; do rsvg-convert -w $n -h $n icons/icon.svg -o icons/$n.png; done
```

If something reappears after a YouTube update, its selector in one of the `.css`
files most likely needs updating. The pause times are at the top of `pause.js`.
