// ============================================================================
// File Name: markdownrenderer.ts
// Purpose: Rich media Markdown renderer supporting Shiki, KaTeX math, and Mermaid.
// ============================================================================

import MarkdownIt from 'markdown-it';
import { applyMathPlugin } from './mathplugin';
import { applyFences, getHighlighter } from './codeplugin';
import { applyEmojiPlugin } from './emojiplugin';

export { getHighlighter, normalizeLanguage, SUPPORTED_LANGS } from './codeplugin';
export { applyMathPlugin } from './mathplugin';
export { applyEmojiPlugin, wrapEmoji, UNICODE_EMOJI_REGEX } from './emojiplugin';

/**
 * Preprocesses markdown so that code fences inside <details> and <summary> tags
 * are recognized as block tokens by MarkdownIt rather than swallowed as raw HTML.
 */
export function preprocessMarkdown(markdown: string): string {
    const lines = markdown.split(/\r?\n/);
    const result: string[] = [];
    let inFence = false;
    let fenceMarker = '';

    for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        const trimmed = line.trim();

        // Track code fence boundary to avoid modifying code blocks that contain details examples
        const fenceMatch = trimmed.match(/^(`{3,}|~{3,})/);
        if (fenceMatch) {
            if (!inFence) {
                inFence = true;
                fenceMarker = fenceMatch[1][0];
            } else if (trimmed.startsWith(fenceMarker.repeat(3))) {
                inFence = false;
                fenceMarker = '';
            }
            result.push(line);
            continue;
        }

        if (inFence) {
            result.push(line);
            continue;
        }

        // Detect <details...> opening
        const detailsOpenMatch = line.match(/^(\s*)<details(\s[^>]*)?>/i);
        // Detect </details> closing
        const detailsCloseMatch = line.match(/^(\s*)<\/details>/i);
        // Detect <summary>...</summary> or </summary>
        const summaryEndMatch = line.match(/<\/summary>/i);

        if (summaryEndMatch) {
            result.push(line);
            // Ensure blank line after </summary> so subsequent fences are parsed as block tokens
            if (i + 1 < lines.length && lines[i + 1].trim() !== '') {
                const indentMatch = line.match(/^(\s*)/);
                result.push(indentMatch ? indentMatch[1] : '');
            }
            continue;
        }

        if (detailsOpenMatch && !line.toLowerCase().includes('</details>')) {
            result.push(line);
            // If the next line is NOT <summary and NOT blank, insert blank line
            if (i + 1 < lines.length && !lines[i + 1].trim().toLowerCase().startsWith('<summary') && lines[i + 1].trim() !== '') {
                result.push(detailsOpenMatch[1]);
            }
            continue;
        }

        if (detailsCloseMatch) {
            // Ensure preceding line is blank before </details>
            if (result.length > 0 && result[result.length - 1].trim() !== '') {
                result.push(detailsCloseMatch[1]);
            }
            result.push(line);
            // Ensure subsequent line is blank
            if (i + 1 < lines.length && lines[i + 1].trim() !== '') {
                result.push(detailsCloseMatch[1]);
            }
            continue;
        }

        result.push(line);
    }

    return result.join('\n');
}

/**
 * Renders raw Markdown into rich HTML with syntax highlighting, LaTeX math, and color emojis.
 */
export async function renderMarkdown(markdown: string): Promise<string> {
    const highlighter = await getHighlighter();
    const md = new MarkdownIt({
        html: true,
        linkify: true,
        typographer: true
    });

    applyMathPlugin(md);
    applyEmojiPlugin(md);
    applyFences(md, highlighter);

    const preprocessed = preprocessMarkdown(markdown);
    return md.render(preprocessed);
}
