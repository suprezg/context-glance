// ============================================================================
// File Name: tabcontent.ts
// Purpose: Content container, typography, markdown elements, and block indicator CSS.
// ============================================================================

/**
 * Returns CSS styles for the markdown article, typography, blocks, and active element indicator.
 */
export function getContentStyles(): string {
    return `
        /* --- CONTENT AREA (Scales with --cg-font-size) --- */
        .markdown-container {
            padding: 24px 32px 60vh 32px;
            max-width: 760px;
            margin: 0 auto;
            font-size: var(--cg-font-size, 13.5px);
            line-height: 1.6;
            font-variant-emoji: emoji;
        }

        /* --- COLOR EMOJI PRESENTATION --- */
        .glance-emoji {
            font-family: "Noto Color Emoji", "Apple Color Emoji", "Segoe UI Emoji", "Twemoji Mozilla", sans-serif !important;
            font-style: normal !important;
            font-weight: normal !important;
            font-variant-emoji: emoji !important;
            display: inline-block;
            vertical-align: -0.12em;
            line-height: 1;
        }

        /* --- MERMAID ERROR FALLBACK (Pure 2D Flat Box) --- */
        .mermaid-error-box {
            border: 1px solid var(--theme-red);
            background-color: var(--code-bg);
            border-radius: 0;
            padding: 10px 14px;
            margin: 14px 0;
            font-family: var(--cg-mono-font-family);
            font-size: 0.88em;
            line-height: 1.5;
        }

        .mermaid-error-header {
            display: flex;
            align-items: center;
            gap: 6px;
            margin-bottom: 4px;
        }

        .mermaid-error-title {
            color: var(--theme-red);
            font-weight: 600;
            font-size: 0.85em;
            text-transform: uppercase;
            letter-spacing: 0.5px;
        }

        .mermaid-error-msg {
            color: var(--text-color);
            margin-bottom: 8px;
            font-size: 0.88em;
            opacity: 0.9;
            word-break: break-word;
        }

        .mermaid-error-raw {
            background-color: var(--bg-color);
            border: 1px solid var(--border-color);
            border-radius: 0;
            padding: 8px;
            margin: 0;
            overflow-x: auto;
            font-size: 0.85em;
            color: var(--hints-color);
        }

        .empty-state {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            height: 50vh;
            color: var(--hints-color);
            text-align: center;
            font-size: 1em;
        }

        .empty-state h3 {
            color: var(--header-color);
            margin-top: 0;
            margin-bottom: 6px;
            font-size: 1.15em;
            font-weight: 600;
            border-bottom: none;
            padding-bottom: 0;
        }

        .empty-state p {
            font-size: 1em;
            margin: 0;
        }

        .empty-state kbd {
            background: var(--code-bg);
            border: 1px solid var(--border-color);
            padding: 1px 5px;
            border-radius: 0;
            color: var(--theme-red);
            font-weight: 600;
            font-family: var(--cg-mono-font-family);
        }

        h1, h2, h3, h4, h5, h6 {
            color: var(--header-color);
            margin-top: 22px;
            margin-bottom: 10px;
            font-weight: 600;
        }

        h1 { font-size: 1.55em; border-bottom: 1px solid var(--border-color); padding-bottom: 6px; }
        h2 { font-size: 1.25em; border-bottom: 1px solid var(--border-color); padding-bottom: 4px; }
        h3 { font-size: 1.08em; }
        h4 { font-size: 1.0em; }
        h5 { font-size: 0.9em; }
        h6 { font-size: 0.85em; }

        p {
            font-size: 1em;
            margin-top: 0;
            margin-bottom: 10px;
        }

        ul, ol {
            font-size: 1em;
            margin-top: 0;
            margin-bottom: 12px;
            padding-left: 30px;
        }

        li {
            font-size: 1em;
            margin-top: 2px;
            margin-bottom: 6px;
        }

        hr {
            border: none;
            border-top: 1px solid var(--border-color);
            margin: 20px 0;
        }

        a {
            color: var(--link-color);
            text-decoration: none;
        }
        a:hover {
            text-decoration: underline;
        }

        code:not(pre code) {
            background-color: var(--code-bg);
            color: var(--inline-code-color);
            padding: 1px 5px;
            border: 1px solid var(--border-color);
            border-radius: 0;
            font-family: var(--cg-mono-font-family);
            font-size: 0.88em;
        }

        pre code,
        pre.shiki code {
            background: transparent !important;
            background-color: transparent !important;
            color: inherit !important;
            padding: 0 !important;
            margin: 0 !important;
            border: none !important;
            border-radius: 0 !important;
            font-family: inherit !important;
            font-size: inherit !important;
            display: block;
        }

        pre.shiki:focus {
            outline: none;
        }

        .code-block-wrapper {
            position: relative;
            margin: 14px 0;
        }

        .code-block-wrapper pre.shiki {
            margin: 0;
        }

        pre.shiki {
            padding: 12px 14px;
            border-radius: 0;
            overflow-x: auto;
            margin: 14px 0;
            border: 1px solid var(--border-color);
            background-color: var(--code-bg) !important;
            color: var(--text-color) !important;
            font-family: var(--cg-mono-font-family);
            font-size: 0.88em;
            line-height: 1.45;
        }

        body[data-theme="dark"] pre.shiki span[style*="--shiki-dark"],
        body:not([data-theme="light"]):not([data-theme="custom"]) pre.shiki span[style*="--shiki-dark"],
        body[data-theme="custom"]:not([data-theme-mode="light"]) pre.shiki span[style*="--shiki-dark"] {
            color: var(--shiki-dark) !important;
        }

        .mermaid {
            display: flex;
            justify-content: center;
            background-color: var(--code-bg);
            padding: 16px;
            margin: 16px 0;
            border-radius: 0;
            border: 1px solid var(--border-color);
            position: relative;
            overflow: visible;
        }

        .mermaid svg {
            max-width: 100%;
            height: auto;
        }

        .katex-display {
            margin: 14px 0;
            overflow-x: auto;
            overflow-y: hidden;
            padding: 8px 10px;
            border-radius: 0;
            color: var(--header-color);
            font-size: 1.15em;
        }

        .katex {
            color: var(--header-color);
        }

        details {
            background-color: var(--code-bg);
            border: 1px solid var(--border-color);
            border-radius: 0;
            padding: 8px 12px;
            margin: 12px 0;
            font-size: 1em;
        }

        summary {
            cursor: pointer;
            user-select: none;
            color: var(--theme-red);
            font-weight: 600;
            font-size: 1em;
            outline: none;
        }

        summary::-webkit-details-marker {
            color: var(--theme-red);
        }

        table {
            border-collapse: collapse;
            width: 100%;
            margin: 14px 0;
            display: block;
            overflow-x: auto;
            max-width: 100%;
            font-size: 1em;
        }

        th, td {
            border: 1px solid var(--border-color);
            padding: 6px 10px;
            text-align: left;
            font-size: 0.95em;
        }

        th {
            background-color: var(--code-bg);
            color: var(--header-color);
            font-weight: 600;
        }

        /* --- ACTIVE BLOCK INDICATOR (Pure 2D Flat Left Accent, Zero Layout Shift) --- */
        .glance-active-block {
            position: relative;
            background-color: var(--active-block-bg) !important;
            border-radius: 0 !important;
            overflow: visible !important;
        }

        .glance-active-block::before {
            content: '';
            position: absolute;
            left: -14px;
            top: 0;
            bottom: 0;
            width: 3px;
            background-color: var(--theme-red) !important;
            border-radius: 1px;
            pointer-events: none;
            z-index: 10;
        }

        /* Lists: offset active indicator left to completely clear bullets and numeric markers */
        li.glance-active-block::before {
            left: -28px;
        }

        .code-block-wrapper.glance-active-block pre.shiki,
        .mermaid.glance-active-block,
        details.glance-active-block {
            border-color: var(--theme-red) !important;
        }
    `;
}
