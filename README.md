# orchez-site

The website for [Orchez](https://github.com/TanbirRamim/orchez), served by GitHub Pages at https://orchez.tanbirramim.com.

Plain HTML, CSS and a little JavaScript. There is no framework and no install step: Node.js 22 is all the build needs.

## Layout

- `src/pages/*.html` are the page sources. `src/partials/` holds the shared head, nav and footer.
- `scripts/build.mjs` turns them into the files Pages serves: `index.html`, `download/index.html`, `demo/index.html` and `404.html`. Commit those built files along with the sources.
- `platforms.json` says what works on which system. The download buttons, the platform table and the install steps all come from it.
- `assets/platforms.mjs` renders that data. The build uses it, and `assets/os.mjs` uses it in the browser to show the visitor's own system first.
- `demo/assets/` holds the replay bundle, built from the app in the Orchez repo. `demo/orchez-demo-v2.mp4` (poster `demo/orchez-demo-v2-poster.jpg`) is the walkthrough video; `demo/orchez-demo.mp4` is the first one, filmed before the app redesign.

## Build

```sh
node scripts/build.mjs          # write the pages
node scripts/build.mjs --check  # exit 1 if a built page is out of date
```

To preview, serve the repo root with any static server, for example `python3 -m http.server 4480`.

## What works where: platforms.json

Each system (`macos`, `windows`, `linux`) has two cells, `terminal` and `desktop`. Each cell has a `status`:

| status      | shown as    | use it when                                        |
| ----------- | ----------- | -------------------------------------------------- |
| `available` | Available   | Someone has run it by hand on that system          |
| `beta`      | Beta        | It should work and tests pass, but no full run yet |
| `untested`  | Not tested  | Nobody has tried it. Add an `issue` link if one exists |
| `coming`    | Coming soon | It doesn't exist yet                               |

Only mark a cell `available` after it has really been tried on that system.

### Shipping a desktop build

1. Upload the files to a GitHub release.
2. In `platforms.json`, set the desktop cell's `status` to `beta` or `available`, fill in each `url` under `downloads` (they must be `https://`) and rewrite its `note`.
3. Run `node scripts/build.mjs` and commit.

That one change is enough. The home page and /download show a "Download for macOS" button, the table lists the files, and /download shows the install steps for that system. The steps include how to open an unsigned app (Open Anyway on macOS, Run anyway in SmartScreen on Windows, `chmod +x` for the AppImage), plus a short note on why the warning appears. While a cell is `coming`, it shows a "Watch releases" link to GitHub releases instead.

The build stops with an error if a `beta` or `available` desktop cell has no download URL.
