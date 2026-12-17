# Changelog

## 0.1.2

- Lowered chroma across both variants for calmer long sessions, keeping syntax pairs separated (ΔE OKLab ≥ 0.10) and accents distinct from base text (ΔE ≥ 0.17)
- Rebalanced dark-mode lightness across syntax tokens (OKLCH L span 0.149 → 0.075), softened `fg` slightly, and separated `absinthe` from `amber` in lightness for deuteranopia
- Separated keywords (`iris`) from errors (`reflux`) in hue (ΔH ≈ 24° in both variants)
- Lowered opacity on editor selection, search matches, word highlights, merge headers, and list selection tint; switched inlay hint backgrounds to subtle alpha so they do not cut into selections
- Raised light-mode `focusBorder` contrast above 3:1, fixed offline status bar contrast, recessed `bgDeep` below `surface1`, widened `fg2`/`fg3` spacing, and gave light-mode `absinthe`, `glass`, and `amber` more contrast headroom
- Inverted light-mode bright ANSI colors so they are darker and stronger than their normal pairs (with `brightBlack` < `white` < `brightWhite` < `black`), and slightly lifted dark `ansi.black` / `ansi.brightBlack`
- Updated the icon, screenshots, and `npm run check` (now reporting APCA Lc and validating overlays, focus border, ANSI, and keyword/error separation)

## 0.1.1

- Source code now on GitHub: [Muowl/femme-theme](https://github.com/Muowl/femme-theme)
- English README with screenshots

## 0.1.0

- First release: **Femme** (dark) and **Femme Light**
- 638 workbench colors, 52 TextMate rules and 34 semantic tokens per variant
- Integrated terminal with the palette's 16 ANSI colors
- Tested in VS Code 1.151 with TypeScript/TSX, C, C++, C#, Go, Java, Python, Rust, CSS, Markdown and JSON
- Fixes from real-editor testing: more chroma for lilac and glass in dark, wider separation between keywords and types, neutral first bracket level, C# predefined types and enum members, quieter doc-comment tags
