# DSH features

A capability dashboard for DeepSeek Harness, opened from a row in the left
sidebar. The page is a single-screen overview of what the running harness can
do: conversations and models, tools and execution, subagents and orchestration,
knowledge and retrieval, automation and planning, human-in-the-loop, outside
connections, the user interface and plugins, and the data layer underneath.

- **Big screen.** A dark overview page with a live clock, KPI tiles, a category
  rail with per-category counts, a search field, and a card grid. Numbers on the
  tiles are the catalog size plus counts taken from the checkout this plugin
  ships from (38 tool packages, 6 subagent backends, 82 client UI packages).
- **Catalog.** 75 entries across 9 categories. Each card names one capability,
  explains it in one sentence, and lists the model-facing tools that expose it,
  when it has any. Clicking a card opens a detail sheet with the full text and
  every tool name.
- **Language.** The page carries its own 中文 / EN switch so both readings are
  available whatever the host language is; the sidebar row label follows the
  interface language through the plugin's locale resources.

The catalog is compiled into `client.js`; it describes the harness as of DSH
dev at the time it was written, so a new package group is added by extending
`CATS` and `FEATURES` there.

## Activation

The bundle inserts its own loader row, so the first install becomes visible
only after a DSH restart; later edits to `client.js` reach the browser over the
client HMR channel without one.

## Preview and layout checks

`docs/preview.png` shows the rendered page. `tools/render-preview.mjs`
regenerates it: it renders the panel with React, loads the markup in the local
Chromium build, asserts the layout holds (no horizontal overflow, no clipped
card copy, every catalog entry on screen), and writes `docs/preview.html`
beside the screenshot.

```sh
node plugins/dsh-features/tools/render-preview.mjs
```
