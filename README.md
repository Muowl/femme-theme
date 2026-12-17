# Femme

A color system inspired by **Femme Soule** from *Drunken Goddess Reflux*, with the look and feel of **Vercel/Geist**.
One palette, in `palette/femme.json`, generates every theme. First target: VS Code.

![Femme in VS Code](assets/screenshots/hero-dark.png)

> Unofficial fan project, not affiliated with Alliance Arts. The official reference art was used only to sample colors and is not part of this repository or of any package.

## Install

Published as `muowl.femme-theme` on the [VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=muowl.femme-theme) and on [Open VSX](https://open-vsx.org/extension/muowl/femme-theme) (Cursor, VSCodium, Windsurf):

```powershell
code --install-extension muowl.femme-theme
```

Then press `Ctrl+K Ctrl+T` and pick **Femme** or **Femme Light**.

## Concept

| Character element | Role in the theme |
| --- | --- |
| **Outfit** (black, grays, fine seams) | The Vercel base: flat surfaces, a single background, 1px dividers, 4 levels of gray |
| **Hair** pink `#f599af` | The only UI accent: cursor, focus, active tab, buttons, badges, selection. Also constants |
| Red **eye** `#f34771` | Keywords and tags |
| **Bar**: plum-black wood `#100c0d` | Background. Neutrals lean slightly toward plum (H≈350) instead of pure gray |
| Bottle neon / FEMME score bar `#ae029e` | Types and classes |
| Lilac shadow of the blouse `#a298a2` | Functions (Vercel's "purple") |
| Goat skull eyes `#8bd62c` | Strings, in "absinthe" green |
| HUD `#fd005b` | Errors |
| The glassware | Object keys, attributes and regex (a derived cyan) |
| Amber | Warnings: derived, because it isn't in the art and a warning has to be yellow |

Green against pink comes from the game's own scoreboard (FEMME × YOU), which already uses that complementary pair.

## Variants

- **Femme** (dark): background `#0e0a0c`, text `#ece5e8`, accent `#f1a0b1`
- **Femme Light**: background `#fffdfe`, text `#20181b`, accent `#b85972` (buttons `#a33a5a`)

![Femme Light](assets/screenshots/hero-light.png)

Every syntax and status color passes WCAG AA (≥ 4.5:1) in both variants on the editor background, active line, widgets, selection, sidebar highlight, and active search match. Syntax roles keep a perceptual distance from each other (ΔE OKLab ≥ 0.10), every accent keeps one from the base text (ΔE ≥ 0.17), and keywords stay separated from errors (ΔH ≥ 20°). Run `npm run check` for the full report (including APCA Lc).

Tested in VS Code 1.151 with TypeScript/TSX, C, C++, C#, Go, Java, Python, Rust, CSS, Markdown and JSON ([dark](assets/screenshots/langs-dark.png), [light](assets/screenshots/langs-light.png)).

## Structure

```
palette/femme.json           source of truth: references, neutrals, accents, hues, ANSI and roles
scripts/build.mjs            generates every artifact
scripts/check.mjs            contrast and distinctness report
scripts/color.mjs            OKLCH, WCAG contrast, alpha (no dependencies)
scripts/targets/vscode.mjs   palette → VS Code theme mapping
scripts/targets/preview.mjs  visual guide (preview/index.html)
vscode/                      the extension (package.json + generated themes/)
preview/index.html           palette + VS Code mock-up in the real colors
assets/                      icon source and screenshots
lab/                         visual lab: a real VS Code in WSL, samples and captures
```

## Usage

Only Node is required (no dependencies).

```powershell
npm run build   # generates vscode/themes/*.json and preview/index.html
npm run check   # validates contrast
```

Edit **only** `palette/femme.json` (colors) or `scripts/targets/*.mjs` (mapping). The JSON files in `vscode/themes/` are generated.

### Try it in VS Code without installing

```powershell
code --extensionDevelopmentPath="$PWD\vscode"
```

In the new window, press `Ctrl+K Ctrl+T` and choose **Femme** or **Femme Light**.

### Build the .vsix

```powershell
npm run package:vscode
```

`package:vscode` fetches `@vscode/vsce` through `npx` the first time. To release a new version, bump the number in `vscode/package.json`, add it to `vscode/CHANGELOG.md`, and upload the `.vsix` to the Marketplace publisher page and to open-vsx.org/publish. The icon comes from `assets/icon.svg`.

## Visual lab (WSL)

`lab/lab.sh` runs an isolated Linux VS Code (in `~/.femme-lab`, outside the PATH) on an Xvfb virtual display and takes real screenshots of the theme. It doesn't interfere with VS Code on Windows.

```powershell
wsl -e bash lab/lab.sh install
```

```powershell
wsl -u root -e bash lab/lab.sh deps
```

```powershell
wsl -e bash lab/lab.sh setup; wsl -e bash lab/lab.sh start; wsl -e bash lab/lab.sh tour dark
```

`tour` opens every sample in `lab/samples/ws` and saves the captures to `lab/shots/`. `vsix FILE` installs a packaged build and `start packaged` launches with it instead of the source folder. `theme "Femme Light"` switches the variant, `inspect` opens the scope inspector and `stop` shuts everything down. `install` and `deps` are only needed the first time.

## Next targets

The palette already has the 16 ANSI colors for both variants, so each new target is just a module in `scripts/targets/`:

- Terminals: Windows Terminal, Ghostty, WezTerm, Alacritty, iTerm2
- UI: CSS variables and Tailwind tokens (with the same semantic names: `bg`, `surface1`, `fg2`, `accent`…)
- Others: Shiki (code blocks on the web), Obsidian, Raycast

## License

[MIT](LICENSE)
