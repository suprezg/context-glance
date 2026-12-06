// ============================================================================
// File Name: mathplugin.ts
// Purpose: KaTeX inline and display math parsing plugin for Markdown-It.
// ============================================================================

import katex from 'katex';
import MarkdownIt from 'markdown-it';

type MarkdownItInstance = InstanceType<typeof MarkdownIt>;

/**
 * Registers KaTeX inline ($...$) and display block ($$...$$) math parsing rules.
 */
export function applyMathPlugin(md: MarkdownItInstance): void {
    // Inline math rule: $...$
    md.inline.ruler.after('escape', 'math_inline', (state: any, silent: boolean) => {
        if (state.src.charCodeAt(state.pos) !== 0x24 /* $ */) {
            return false;
        }

        // Inline display math: $$...$$
        if (state.src.charCodeAt(state.pos + 1) === 0x24) {
            const end = state.src.indexOf('$$', state.pos + 2);
            if (end === -1) return false;
            if (!silent) {
                const token = state.push('math_block_inline', 'math', 0);
                token.content = state.src.slice(state.pos + 2, end);
            }
            state.pos = end + 2;
            return true;
        }

        // Inline math: $...$
        let end = state.pos + 1;
        while ((end = state.src.indexOf('$', end)) !== -1) {
            if (state.src.charCodeAt(end - 1) !== 0x5c /* \ */) {
                break;
            }
            end++;
        }
        if (end === -1) return false;
        const content = state.src.slice(state.pos + 1, end);
        if (!silent) {
            const token = state.push('math_inline', 'math', 0);
            token.content = content;
        }
        state.pos = end + 1;
        return true;
    });

    // Block math rule: $$ ... $$
    md.block.ruler.after('blockquote', 'math_block', (state: any, startLine: number, endLine: number, silent: boolean) => {
        const startPos = state.bMarks[startLine] + state.tShift[startLine];
        const maxPos = state.eMarks[startLine];

        if (startPos + 2 > maxPos || state.src.slice(startPos, startPos + 2) !== '$$') {
            return false;
        }

        const restOfFirstLine = state.src.slice(startPos + 2, maxPos).trim();
        if (restOfFirstLine.endsWith('$$') && restOfFirstLine.length >= 2) {
            if (!silent) {
                const token = state.push('math_block', 'math', 0);
                token.block = true;
                token.content = restOfFirstLine.slice(0, -2).trim();
                token.map = [startLine, startLine + 1];
            }
            state.line = startLine + 1;
            return true;
        }

        let nextLine = startLine + 1;
        let found = false;

        for (; nextLine < endLine; nextLine++) {
            const lineStart = state.bMarks[nextLine] + state.tShift[nextLine];
            const lineEnd = state.eMarks[nextLine];
            const lineText = state.src.slice(lineStart, lineEnd).trim();

            if (lineText.endsWith('$$')) {
                found = true;
                break;
            }
        }

        if (!found) return false;

        if (!silent) {
            const token = state.push('math_block', 'math', 0);
            token.block = true;
            const contentLines: string[] = [];
            for (let l = startLine + 1; l < nextLine; l++) {
                contentLines.push(state.src.slice(state.bMarks[l] + state.tShift[l], state.eMarks[l]));
            }
            const lastLineText = state.src.slice(state.bMarks[nextLine] + state.tShift[nextLine], state.eMarks[nextLine]).trim();
            if (lastLineText.length > 2) {
                contentLines.push(lastLineText.slice(0, -2).trim());
            }
            token.content = contentLines.join('\n');
            token.map = [startLine, nextLine + 1];
        }

        state.line = nextLine + 1;
        return true;
    });

    // Renderer for inline math
    md.renderer.rules.math_inline = (tokens: any[], idx: number) => {
        const formula = tokens[idx].content;
        try {
            return katex.renderToString(formula, { displayMode: false, throwOnError: false });
        } catch {
            return `<code class="katex-error">${md.utils.escapeHtml(formula)}</code>`;
        }
    };

    // Renderer for display block math
    md.renderer.rules.math_block = (tokens: any[], idx: number) => {
        const formula = tokens[idx].content.trim();
        try {
            const rendered = katex.renderToString(formula, { displayMode: true, throwOnError: false });
            return `<div class="katex-display math-block-target" data-raw-math="${md.utils.escapeHtml(formula)}">${rendered}</div>\n`;
        } catch {
            return `<div class="katex-display math-block-target" data-raw-math="${md.utils.escapeHtml(formula)}"><code class="katex-error">${md.utils.escapeHtml(formula)}</code></div>\n`;
        }
    };

    md.renderer.rules.math_block_inline = md.renderer.rules.math_block;
}
