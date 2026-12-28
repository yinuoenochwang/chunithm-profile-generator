# CHUNITHM Profile Generator

Create a player badge in the style of CHUNITHM’s top-left gameplay panel. Customize your name, level, rating, team, character, and song title, then save the result as a PNG or SVG.

**[Open Badge Studio](https://yinuoenochwang.github.io/chunithm-profile-generator/)** · [Use offline](#use-offline) · [Compare with gameplay](docs/comparison.png)

[![Example CHUNITHM badge with a rainbow team bar, a MASTER song title, and a 16.75 rating](docs/preview.png)](https://yinuoenochwang.github.io/chunithm-profile-generator/)

## Make a badge

1. Choose a preset. **Gameplay** starts with an illustrated plate. **Mate PLUS** uses the compact layout.
2. Enter your details under **Profile**. Use **Song titles** to search 1,716 songs by title or artist and preview EXPERT, MASTER, or ULTIMA ALL JUSTICE strips. ULTIMA shows the 115 songs with that chart.
3. Pick a character and plate in **Artwork** or import your own image. Use **Ranks** for class and battle emblems, and **Extras** for the team bar and ticket.
4. Select an export size from 1× to 4×. Download a **PNG** to share, or an **SVG** to keep the text scalable. **Save project** gives you a JSON file you can reopen later.

The editor runs in your browser. It requires no account and does not send your badge details or uploaded images to a server.

> [!TIP]
> When editing a gameplay screenshot, share the flattened PNG. Project files, design codes, and SVGs can retain the original pixels behind your edits.

## Use offline

Open [Badge Studio](https://yinuoenochwang.github.io/chunithm-profile-generator/) and click **Download offline** at the bottom of the page. Open the downloaded `CHUNITHM-Badge-Studio.html` in your browser. The file includes all the artwork and song titles. To move a design between the site and the offline editor, use **Save project** and **Open**.

## Run locally

[Node.js](https://nodejs.org/) 18 or later is enough to build the editor and run the tests. No package installation is needed.

```sh
git clone https://github.com/yinuoenochwang/chunithm-profile-generator.git
cd chunithm-profile-generator
node build.cjs
node --test render.test.cjs build.test.cjs
```

Open the generated `index.html` in a browser. The standalone build embeds the images, song list, and scripts.

| File | Purpose |
| --- | --- |
| [render.js](render.js) | Draws the badge and title previews as layered SVG. |
| [editor.js](editor.js) | Handles controls, uploads, history, project files, and exports. |
| [template.html](template.html) and [style.css](style.css) | Define the editor layout and appearance. |
| [assets.json](assets.json) and [SOURCES.tsv](SOURCES.tsv) | Store the image catalog and source links. |
| [songs.json](songs.json) | Lists song names, artists, genres, and chart levels. |
| [build.cjs](build.cjs) | Builds the offline file and the GitHub Pages edition. |

### GitHub Pages

The source lives on `main`. GitHub Pages serves the root of `gh-pages`. The web build embeds the presets and loads other artwork on demand. It also includes the standalone download.

From a fresh clone, check out the publishing branch in a separate worktree once, before building the site.

```sh
git worktree add site gh-pages
node build.cjs --pages
```

To preview locally, serve `site/` with a static HTTP server. For example, run `python3 -m http.server 8000 --bind 127.0.0.1 --directory site` and open [localhost:8000](http://localhost:8000/). After testing a change, commit the source on `main` and the generated site in the `site/` worktree. Pushing `gh-pages` publishes the new build.

## Visual references

[View the side-by-side comparison](docs/comparison.png) for the gameplay panel, the three song-title designs, and enlarged lettering. The editable badge uses system fonts, redrawn details, and bitmap artwork. The appearance varies slightly by device.

The two **Original examples** reassemble screenshot components at 1×. Editing the badge or increasing its scale switches to scalable lettering. The optional [pixel check](verify.cjs) tests the unedited examples against the [Mate PLUS User Box](https://info-chunithm.sega.jp/13399/) and [illustrated player panel](https://chunithm.org/basic/images/player-card.png). It requires `sharp` and local copies of the two reference images.

```sh
node verify.cjs plus-userbox.jpg player-card.png
```

## Credits

This is an unofficial fan project. CHUNITHM and the original artwork belong to SEGA and their respective rights holders. Sources include [SEGA’s profile maker](https://chunithm.sega.jp/profile-maker/card/), [CHUNITHM news](https://info-chunithm.sega.jp/), and [CHUNITHM Guide](https://chunithm.org/basic/). See [SOURCES.tsv](SOURCES.tsv) for individual image credits.

The song list is a December 2026 snapshot of the Japanese catalog. Regional availability can differ. Metadata comes from [Oshikatsu Techo](https://oshikatsu-techo.com/games/chunithm/music-notes) and [CRITLOG](https://critlog.me/chunithm/songs), with genre and ULTIMA counts checked against [SEGA’s song list](https://chunithm.sega.jp/music/).
