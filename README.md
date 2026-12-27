# Study hub

https://study-hub-flax.vercel.app/

Static pages, no build step. Open `index.html` from disk or serve the folder. Everything the pages need (Three.js r128, fonts) is in the repo. Progress is kept in the browser's localStorage.

| Folder | What is in it |
|---|---|
| `java/`, `sql/`, `dsa/`, `hld/`, `lld/` | One course each. `data/` holds the content, `assets/` turns it into pages. |
| `revision/` | The revision shelf: notes, 329 DSA pattern problems, Top 80, HLD and LLD top 10, demos. |
| `revision/viz/` | The shared look and the 3D engine. Every page uses it. |
| `tools/site-check/` | Browser checks. Not deployed. |

## The 3D engine (`revision/viz/`)

| File | Job |
|---|---|
| `toy.css`, `site.css` | Colours for light and dark, bands, buttons, the stage beside the code, step controls. Load these two first. |
| `course.css`, `design.css`, `notes.css`, `library.css`, `play.css` | Extra styles: courses, system design, notes, long lists, playgrounds and demos. |
| `site.js` | Theme button, top bar, contents strip. Loads in the `<head>`. |
| `stage.js` | `Stage(el, opt)`: camera, light, blocks, text, arrows, ball figures. `set(list, animate)` moves every piece from where it was to where it belongs. |
| `mount.js` | Keeps at most two WebGL stages alive. Others leave a picture behind. |
| `player.js` | `Player(host, { steps, code, vars, make })`: Next, Back, scrub bar, play, arrow keys, marked code line, variables. |
| `*-scene.js` | Turn data into pieces: `dsa-scene` (recorded runs), `panel-scene` (arrays, lists, trees, maps, graphs, buckets …), `memory-scene` (stack and heap), `table-scene` (SQL), `design-scene` (architecture, classes, calls), `hub-scene` (home page and progress towers). |
| `panel-demo.js`, `memory-player.js`, `design-player.js` | A scene and a player together, ready to use. |

The comment at the top of each file describes its input.

## Adding an animation

**To a revision note.** Put `<div class="anim" data-anim="…"></div>` where it belongs. The value says where the steps come from:

- `java:hashmap:1`, `dsa:heap`, `hld:caching`: reuse an animation of a course. Load that data file after `viz/notes.js`.
- `own:name`: a new one, in `viz/data/<note>.js`:

```js
registerAnim({
  name: {
    title: 'Two pointers', sub: 'The sum is too small, so the left one moves.',
    code: ['while (l < r) {', '  if (a[l] + a[r] < t) l++;', '}'],
    steps: [
      { line: 0, msg: 'Start at both ends.', vars: { l: 0, r: 3 },
        panels: [{ type: 'array', name: 'a', vals: [1, 3, 5, 9], marks: [{ i: 0, label: 'l', c: 'l' }, { i: 3, label: 'r', c: 'r' }] }] }
    ]
  }
});
```

Use `{ stages }` instead for stack and heap (shape: `java/data/lessons`) and `{ flows }` for requests between boxes (shape: `hld/data/concepts`).

**A playground.** `const show = Viz.live(host)`, then `show(panels)` after every change. Example: `viz/data/JavaCollections.js`.

**A DSA problem.** The animation is recorded from a real run, so nothing is drawn by hand. This needs a JDK.

1. Add the solution to `revision/DSA patterns/problems/<pattern>.js` and the full question to `questions/<pattern>.js`.
2. `node "revision/DSA patterns/tools/check.js"` compiles the solutions and compares their output.
3. `node "revision/DSA patterns/tools/questions.js"` checks the questions and runs their second examples.
4. `node "revision/DSA patterns/tools/trace.js"` records the steps and writes `traces/` and `catalog.js`.

**Rules that keep it working**

- Pages must open from disk: classic scripts, no modules, no `fetch`, nothing from the internet.
- Never rename a localStorage key, a page, a query parameter or a section id. Saved progress and old links depend on them.
- Use 3D where it explains something. Text, code and forms stay HTML.

## Checks

They need Playwright: `npx playwright install chromium`. On a Mac, put `caffeinate -i` in front, because a sleeping computer makes them fail.

```sh
node tools/site-check/steps.mjs '^java/' 390x844:dark    # every step of every animation; also: problems, designs
node tools/site-check/demos.mjs                          # uses the interactive demos and compares the results
node tools/site-check/progress.mjs                       # saved progress is still read and written
node tools/site-check/content.mjs compare tools/site-check/baseline.json   # no text, code or link got lost
```
