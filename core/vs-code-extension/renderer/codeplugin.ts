// ============================================================================
// File Name: codeplugin.ts
// Purpose: Shiki code syntax highlighter and Mermaid diagram plugin.
// ============================================================================

import MarkdownIt from 'markdown-it';
import katex from 'katex';
import { createHighlighter, Highlighter } from 'shiki';

type MarkdownItInstance = InstanceType<typeof MarkdownIt>;

let highlighterPromise: Promise<Highlighter> | null = null;

/**
 * Common programming language identifiers bundled for Shiki syntax highlighting.
 */
export const SUPPORTED_LANGS = [
    'rust', 'javascript', 'typescript', 'python', 'bash', 'shellscript',
    'sql', 'yaml', 'c', 'cpp', 'go', 'json', 'jsonc', 'html', 'css',
    'markdown', 'toml', 'ini', 'dockerfile', 'xml', 'java', 'ruby',
    'php', 'swift', 'kotlin', 'scala', 'csharp', 'diff', 'graphql',
    'vue', 'svelte', 'scss', 'less', 'r', 'latex', 'lua', 'make',
    'cmake', 'powershell'
];

/**
 * Common language aliases mapped to their standard canonical highlighter identifier.
 */
export const LANGUAGE_ALIASES: Record<string, string> = {
    rs: 'rust',
    py: 'python',
    js: 'javascript',
    ts: 'typescript',
    sh: 'bash',
    shell: 'bash',
    zsh: 'bash',
    yml: 'yaml',
    'c++': 'cpp',
    docker: 'dockerfile',
    rb: 'ruby',
    cs: 'csharp',
    golang: 'go',
    md: 'markdown',
    ps1: 'powershell',
    plaintext: '',
    txt: '',
    text: ''
};

/**
 * Retrieves or initializes singleton Shiki syntax highlighter instance with dual themes.
 */
export function getHighlighter(): Promise<Highlighter> {
    if (!highlighterPromise) {
        highlighterPromise = createHighlighter({
            themes: ['github-dark', 'github-light'],
            langs: SUPPORTED_LANGS
        });
    }
    return highlighterPromise!;
}

/**
 * Normalizes a raw language fence tag to a canonical highlighter identifier.
 */
export function normalizeLanguage(langInfo: string): string {
    const raw = (langInfo || '').trim().split(/\s+/)[0].toLowerCase();
    return LANGUAGE_ALIASES[raw] !== undefined ? LANGUAGE_ALIASES[raw] : raw;
}

/**
 * Standardized code block HTML generator supporting theme-aware Shiki syntax
 * highlighting, Mermaid diagrams, and plain text fallback.
 */
export function renderCodeBlock(raw: string, langInfo: string, highlighter: Highlighter, md: MarkdownItInstance): string {
    const lang = normalizeLanguage(langInfo);

    if (lang === 'mermaid') {
        return `<div class="mermaid code-block-target" data-raw-code="${md.utils.escapeHtml(raw)}">\n${raw}\n</div>\n`;
    }

    if (lang) {
        try {
            const html = highlighter
                .codeToHtml(raw, {
                    lang: lang,
                    themes: {
                        light: 'github-light',
                        dark: 'github-dark'
                    }
                })
                .replace(/color:#24292e/gi, 'color:var(--text-color)')
                .replace(/--shiki-dark:#e1e4e8/gi, '--shiki-dark:var(--text-color)');
            return `<div class="code-block-wrapper code-block-target" data-raw-code="${md.utils.escapeHtml(raw)}">${html}</div>\n`;
        } catch {
            // Fallback to plain code block on unknown/unsupported language
        }
    }

    // Default plain text code block when no language provided or on unknown language
    return `<div class="code-block-wrapper code-block-target" data-raw-code="${md.utils.escapeHtml(raw)}"><pre class="shiki" tabindex="0"><code>${md.utils.escapeHtml(raw)}</code></pre></div>\n`;
}

/**
 * Registers markdown-it rules for code fences, indented code blocks, and html blocks.
 */
export function applyFences(md: MarkdownItInstance, highlighter: Highlighter): void {
    md.renderer.rules.fence = (tokens: any[], idx: number) => {
        const token = tokens[idx];
        return renderCodeBlock(token.content, token.info, highlighter, md);
    };

    md.renderer.rules.code_block = (tokens: any[], idx: number) => {
        const token = tokens[idx];
        return renderCodeBlock(token.content, '', highlighter, md);
    };

    md.renderer.rules.html_block = (tokens: any[], idx: number) => {
        let content = tokens[idx].content;
        // Defense-in-depth: if code fences were captured inside an unseparated html_block
        content = content.replace(/(?:^|\n)(\s*)(`{3,}|~{3,})([^\n]*)\n([\s\S]*?)\n\s*\2(?:\n|$)/g, (_match: string, indent: string, _fence: string, info: string, code: string) => {
            let cleanCode = code;
            if (indent) {
                cleanCode = cleanCode.replace(new RegExp(`^${indent}`, 'gm'), '');
            }
            return '\n' + renderCodeBlock(cleanCode, info, highlighter, md) + '\n';
        });

        // Defense-in-depth: display math inside html_block
        content = content.replace(/(?:^|\n)(\s*)\$\$([\s\S]*?)\$\$(?:\n|$)/g, (_match: string, _indent: string, math: string) => {
            const raw = math.trim();
            return `\n<div class="katex-display math-block-target" data-raw-math="${md.utils.escapeHtml(raw)}">${katex.renderToString(raw, {
                displayMode: true,
                throwOnError: false
            })}</div>\n`;
        });

        return content;
    };
}
