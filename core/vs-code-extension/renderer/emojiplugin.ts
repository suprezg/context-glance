// ============================================================================
// File Name: emojiplugin.ts
// Purpose: Unicode emoji renderer plugin with Variation Selector-16 normalization.
// ============================================================================

import MarkdownIt from 'markdown-it';

type MarkdownItInstance = InstanceType<typeof MarkdownIt>;

/**
 * Regular expression matching all Unicode emojis, emoji modifiers, zero-width joiners,
 * and regional indicator sequences.
 */
export const UNICODE_EMOJI_REGEX = /(\p{Extended_Pictographic}(?:\uFE0F|\uFE0E)?(?:\u{1F3FB}|\u{1F3FC}|\u{1F3FD}|\u{1F3FE}|\u{1F3FF})?(?:\u200D\p{Extended_Pictographic}(?:\uFE0F|\uFE0E)?(?:\u{1F3FB}|\u{1F3FC}|\u{1F3FD}|\u{1F3FE}|\u{1F3FF})?)*)/gu;

/**
 * Wraps an emoji sequence in a dedicated span ensuring Variation Selector-16 (\uFE0F)
 * for BMP pictographs (like star ⭐ \u2B50, lightning ⚡ \u26A1) so webviews and font fallbacks
 * prioritize colorful emoji presentation.
 */
export function wrapEmoji(emojiStr: string): string {
    let normalized = emojiStr;
    if (!normalized.includes('\uFE0F') && !normalized.includes('\uFE0E')) {
        const code = normalized.codePointAt(0);
        if (code && code < 0x10000) {
            normalized = normalized + '\uFE0F';
        }
    }
    return `<span class="glance-emoji">${normalized}</span>`;
}

/**
 * Replaces Unicode emojis in plain text with glance-emoji spans.
 */
export function replaceEmojisInText(text: string): string {
    UNICODE_EMOJI_REGEX.lastIndex = 0;
    return text.replace(UNICODE_EMOJI_REGEX, (match: string) => wrapEmoji(match));
}

/**
 * Replaces emojis in HTML content without mutating HTML tags, attributes, or existing emoji spans.
 */
export function replaceEmojisInHtml(html: string): string {
    return html.replace(/(<span\s+class="glance-emoji"[^>]*>[\s\S]*?<\/span>)|(<[^>]+>)|([^<]+)/g, (_match, emojiSpan, tag, text) => {
        if (emojiSpan) return emojiSpan;
        if (tag) return tag;
        return replaceEmojisInText(text);
    });
}

/**
 * Registers MarkdownIt plugin that wraps all Unicode emoji characters in presentation-safe
 * HTML spans across paragraphs, lists, headers, and details without dictionary clutter.
 */
export function applyEmojiPlugin(md: MarkdownItInstance): void {
    md.core.ruler.push('emoji_render', (state: any) => {
        for (const blockToken of state.tokens) {
            if (blockToken.type === 'inline' && blockToken.children) {
                const newChildren: any[] = [];
                for (const child of blockToken.children) {
                    if (child.type === 'text') {
                        const text: string = child.content;
                        let lastIdx = 0;
                        UNICODE_EMOJI_REGEX.lastIndex = 0;
                        let match: RegExpExecArray | null;
                        while ((match = UNICODE_EMOJI_REGEX.exec(text)) !== null) {
                            if (match.index > lastIdx) {
                                const textTok = new state.Token('text', '', 0);
                                textTok.content = text.slice(lastIdx, match.index);
                                newChildren.push(textTok);
                            }
                            const htmlTok = new state.Token('html_inline', '', 0);
                            htmlTok.content = wrapEmoji(match[0]);
                            newChildren.push(htmlTok);
                            lastIdx = match.index + match[0].length;
                        }
                        if (lastIdx < text.length) {
                            const textTok = new state.Token('text', '', 0);
                            textTok.content = text.slice(lastIdx);
                            newChildren.push(textTok);
                        }
                    } else {
                        newChildren.push(child);
                    }
                }
                blockToken.children = newChildren;
            } else if (blockToken.type === 'html_block') {
                blockToken.content = replaceEmojisInHtml(blockToken.content);
            }
        }
    });
}
