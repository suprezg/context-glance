# Context Glance — Usage & Cheatsheet

A fast, offline, keyboard-driven Markdown documentation navigator and snippet yanker for Visual Studio Code.

## Quick Start

1. Open the Command Palette (`Ctrl+Shift+P` / `Cmd+Shift+P`) and run **`Context Glance: Settings`**.
2. Click **`+ Add Directory...`** to add one or more folders containing Markdown documentation (the index automatically rescans whenever folders are added or removed).
3. Press **`Ctrl + Alt + G`** (`Cmd + Alt + G` on macOS) anywhere in VS Code to launch Context Glance and search your docs.

## Keyboard Shortcuts Cheatsheet

### Extension Window Controls

| Key / Shortcut | Action |
| :--- | :--- |
| `Ctrl + Alt + G` (`Cmd + Alt + G`) | Open the Context Glance tab and trigger the Search Modal |
| `Ctrl + Alt + U` (`Cmd + Alt + U`) | Close the Context Glance tab globally from any modal or state and return to your editor |
| `q` | Close the tab when the viewport is below minimum size (`< 640px` width or `< 180px` height) |

### In-Document Navigation

| Key | Action | Usage Notes |
| :--- | :--- | :--- |
| `j` / `k` | Next / Previous content block | Moves the active left accent indicator across headings, paragraphs, code blocks, math, tables, lists, and `<details>` |
| `↑` / `↓` | Scroll viewport up / down | Smoothly scrolls the page without moving your active block cursor |
| `t` / `b` | Jump to Top / Bottom block | Moves directly to the first (`t`) or last (`b`) block in the document |
| `n` / `p` | Next / Previous Code or Math block | Hops directly between syntax-highlighted code blocks, Mermaid diagrams, and KaTeX formulas (auto-opens and auto-closes nested lists or `<details>` as you pass through) |
| `Space` | Toggle `<details>` or List Traversal | Opens/closes `<details>` blocks, or expands a list (`ul`/`ol`) to step through individual items (`li`). Press `Space` again inside a traversed list to exit back to the list block |

### Search & In-Document Find

| Key | Action | Usage Notes |
| :--- | :--- | :--- |
| `s` | Open Documentation Search Modal | Searches across all configured directories (BM25 + fuzzy fallback). Use `↑` / `↓` to pick a result, `Enter` to open, `Esc` to close |
| `f` | Open In-Document Find bar | Searches text inside the active document with live match highlights and a match counter. Use `Enter` (next), `Shift + Enter` (previous), and `Esc` (close) |

### Multi-Document Tab Switching

| Key | Action | Usage Notes |
| :--- | :--- | :--- |
| `a` / `d` | Previous / Next open document tab | Cycles through concurrently open docs in the top tab bar while remembering each tab's block cursor and scroll offset |
| `x` | Close current document tab | Closes the active document chip in the top tab bar |

### Utilities & Clipboard

| Key | Action | Usage Notes |
| :--- | :--- | :--- |
| `y` | Yank Code or Math block | Copies the raw source of the active code block, Mermaid diagram, or KaTeX formula to your clipboard (and inserts at your prior editor cursor if available) |
| `h` | Toggle Shortcuts Help modal | Opens or closes the in-tab keyboard shortcuts reference (`Esc` or `h` to dismiss) |

## Feature Guide

### 1. Browsing & List Traversal (`j`/`k`, `n`/`p`, `Space`)
- **Block Focus**: Moving with `j` and `k` places a crisp left accent border on the active block and smoothly positions it for comfortable reading without layout jitter.
- **List Traversal**: Lists appear as a single block by default. Press **`Space`** on a list to step into its individual points (`Point`) using `j`/`k`; press **`Space`** again anywhere inside to collapse back to the parent list.
- **Smart Container Auto-Reveal**: Using **`n`** or **`p`** automatically opens collapsed `<details>` sections or lists containing code/math blocks and collapses them again once you navigate past them.

### 2. Dual Search (`s` vs `f`)
- **Global Search (`s`)**: Query headings, content, and code across every folder configured in Settings. Results display relative file paths, search match mode (`Index Search` or `Fuzzy Search`), and snippets.
- **In-Document Find (`f`)**: Filter text inside the document currently on screen. Matches inside collapsed `<details>` or lists are automatically revealed when stepped to via `Enter` or `Shift+Enter`.

### 3. Settings & Theme Management (`Context Glance: Settings`)
Open via the Command Palette (`Context Glance: Settings`):
- **Documentation Directories**: Add or remove watched folders (rescans run automatically on change, or trigger a manual refresh with **`↻ Rescan All`**).
- **Preconfigured Presets**: Choose from **Dark Theme**, **Light Theme**, **Catppuccin**, **Nord**, **Dracula**, **Tokyo Night**, **Gruvbox**, **GitHub Dark**, **GitHub Light**, and **Solarized Light**.
- **Custom Theme Maker & Live Preview**: Select **`Custom Theme`** and click **`Customize Base Shades`** to set custom Background, Foreground, and Accent colors—balanced surface, border, and contrast shades are calculated automatically and shown immediately in the always-visible **Live Preview**.

### 4. Offline Rich Media & Font Bundling
- Renders **Shiki** syntax-highlighted code blocks, **Mermaid** diagrams, **KaTeX** inline/display math, and full-color **Unicode emojis** (`Inter` + `Noto Color Emoji` bundled locally) completely offline with zero network requests.
