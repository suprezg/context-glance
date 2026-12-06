// ============================================================================
// File Name: markdownrenderer.test.ts
// Purpose: Unit tests for Markdown rendering with Shiki highlighting and KaTeX.
// ============================================================================

import * as assert from 'assert';
import { renderMarkdown } from '../renderer/markdownrenderer';

/**
 * Executes unit test suite for Markdown renderer.
 */
export async function runMarkdownRendererTests(): Promise<void> {
    console.log('----------------------------------------------------');
    console.log('Testing Markdown Renderer Subsystem');
    console.log('----------------------------------------------------');

    // Test 1: Basic markdown headers and paragraphs
    const basicMd = '# Context Glance Title\n\nThis is a simple paragraph.';
    const basicHtml = await renderMarkdown(basicMd);
    assert.ok(basicHtml.includes('<h1'), 'Output must include <h1> tag');
    assert.ok(basicHtml.includes('Context Glance Title'), 'Output must include heading text');
    assert.ok(basicHtml.includes('<p>This is a simple paragraph.</p>'), 'Output must include paragraph');
    console.log('✓ Basic markdown headers and paragraphs rendered.');

    // Test 2: Code block with Shiki dual-theme syntax highlighting and raw code data attribute
    const codeMd = '```typescript\nconst greeting: string = "hello world";\n```';
    const codeHtml = await renderMarkdown(codeMd);
    assert.ok(codeHtml.includes('code-block-wrapper'), 'Must wrap code block in code-block-wrapper');
    assert.ok(codeHtml.includes('code-block-target'), 'Must tag code block as navigation/yank target');
    assert.ok(codeHtml.includes('data-raw-code='), 'Must store raw code data attribute for clipboard yank');
    assert.ok(codeHtml.includes('shiki'), 'Must use Shiki syntax highlighting class');
    assert.ok(codeHtml.includes('github-light') && codeHtml.includes('github-dark'), 'Must include both light and dark Shiki themes');
    assert.ok(codeHtml.includes('--shiki-dark:'), 'Must include --shiki-dark CSS variable for dynamic dark/light switching');
    assert.ok(codeHtml.includes('var(--text-color)'), 'Neutral code tokens must adapt to theme --text-color');
    console.log('✓ Code block rendered with dual-theme Shiki syntax highlighting and yank attribute.');

    // Test 3: Inline KaTeX math
    const inlineMathMd = 'Here is an inline formula: $E = mc^2$.';
    const inlineMathHtml = await renderMarkdown(inlineMathMd);
    assert.ok(inlineMathHtml.includes('katex'), 'Must contain KaTeX rendered math class');
    console.log('✓ Inline KaTeX math rendered correctly.');

    // Test 4: Display KaTeX math block
    const blockMathMd = '$$\n\\int_{0}^{\\infty} e^{-x^2} dx = \\frac{\\sqrt{\\pi}}{2}\n$$';
    const blockMathHtml = await renderMarkdown(blockMathMd);
    assert.ok(blockMathHtml.includes('katex-display'), 'Must contain katex-display class');
    assert.ok(blockMathHtml.includes('math-block-target'), 'Must tag math block as navigation/yank target');
    assert.ok(blockMathHtml.includes('data-raw-math='), 'Must store raw math formula data attribute for yank');
    console.log('✓ Display KaTeX math block rendered with math-block-target.');

    // Test 5: Mermaid diagrams block
    const mermaidMd = '```mermaid\ngraph TD;\n    A-->B;\n```';
    const mermaidHtml = await renderMarkdown(mermaidMd);
    assert.ok(mermaidHtml.includes('class="mermaid code-block-target"'), 'Must output class="mermaid code-block-target"');
    console.log('✓ Mermaid diagram fence rendered correctly.');

    // Test 6: HTML tags like details and summary
    const detailsMd = '<details><summary>Click to view</summary>\n\nHidden details content\n</details>';
    const detailsHtml = await renderMarkdown(detailsMd);
    assert.ok(detailsHtml.includes('<details>'), 'Must preserve <details> HTML tag');
    assert.ok(detailsHtml.includes('<summary>Click to view</summary>'), 'Must preserve <summary> tag');
    console.log('✓ Details and summary tags preserved and rendered.');

    // Test 7: Code block inside details block (with and without blank lines) renders with syntax highlighting
    const detailsCodeMd = '<details>\n<summary>Rust Code</summary>\n```rust\nfn main() {\n    println!("hello");\n}\n```\n</details>';
    const detailsCodeHtml = await renderMarkdown(detailsCodeMd);
    assert.ok(detailsCodeHtml.includes('<details>'), 'Must contain <details> tag');
    assert.ok(detailsCodeHtml.includes('<summary>Rust Code</summary>'), 'Must contain <summary> tag');
    assert.ok(detailsCodeHtml.includes('code-block-wrapper'), 'Code block inside details must have code-block-wrapper');
    assert.ok(detailsCodeHtml.includes('code-block-target'), 'Code block inside details must be code-block-target');
    assert.ok(detailsCodeHtml.includes('shiki'), 'Code block inside details must use Shiki highlighting');
    assert.ok(detailsCodeHtml.includes('fn</span>'), 'Must highlight Rust keywords inside details');
    console.log('✓ Code block inside details block rendered with Rust syntax highlighting.');

    // Test 8: Code block nested inside list item
    const listCodeMd = '1. First item\n   - Nested item\n     ```rust\n     fn inside_list() -> i32 { 42 }\n     ```\n2. Second item';
    const listCodeHtml = await renderMarkdown(listCodeMd);
    assert.ok(listCodeHtml.includes('code-block-wrapper'), 'Code block inside list must have code-block-wrapper');
    assert.ok(listCodeHtml.includes('code-block-target'), 'Code block inside list must be code-block-target');
    assert.ok(listCodeHtml.includes('inside_list'), 'Must render code content inside list item');
    assert.ok(listCodeHtml.includes('fn</span>'), 'Must highlight keywords in code nested inside list item');
    console.log('✓ Code block nested inside list item rendered with syntax highlighting.');

    // Test 9: Code block without language tag defaults to plain text
    const plainCodeMd = '```\nplain text content\nno language\n```';
    const plainCodeHtml = await renderMarkdown(plainCodeMd);
    assert.ok(plainCodeHtml.includes('code-block-wrapper'), 'Plain code block must have code-block-wrapper');
    assert.ok(plainCodeHtml.includes('code-block-target'), 'Plain code block must be code-block-target');
    assert.ok(plainCodeHtml.includes('plain text content'), 'Must render plain text content');
    assert.ok(!plainCodeHtml.includes('background-color:#181518'), 'Plain code block must not hardcode dark inline background');
    console.log('✓ Code block without language defaults to plain text inside code-block-wrapper.');

    // Test 10: Common language aliases (rs, py, ts, sh)
    const aliasMd = '```rs\nlet val: u32 = 100;\n```';
    const aliasHtml = await renderMarkdown(aliasMd);
    assert.ok(aliasHtml.includes('code-block-wrapper'), 'Alias rs must have code-block-wrapper');
    assert.ok(aliasHtml.includes('let</span>'), 'Alias rs must highlight let keyword using Rust grammar');
    console.log('✓ Language alias rs resolved and highlighted with Rust grammar.');

    // Test 11: Unicode emojis (⭐, ⚡, 🚀, 🔥) and color presentation wrapping
    const emojiMd = `# Overview ⭐ and ⚡

Here is a list:
- Point with ⚡ and ⭐
- Rocket 🚀
<details>
<summary>Details with ⭐ and ⚡</summary>
Inner details with 🔥
</details>

\`\`\`rust
// Code block must remain untouched
let emoji_code = "⭐ ⚡";
\`\`\`
`;
    const emojiHtml = await renderMarkdown(emojiMd);
    assert.ok(emojiHtml.includes('glance-emoji'), 'HTML must contain glance-emoji wrapped spans');
    assert.ok(emojiHtml.includes('<span class="glance-emoji">⭐️</span>'), 'Unicode ⭐ must render as glance-emoji star with VS16');
    assert.ok(emojiHtml.includes('<span class="glance-emoji">⚡️</span>'), 'Unicode ⚡ must render as glance-emoji lightning with VS16');
    assert.ok(emojiHtml.includes('<span class="glance-emoji">🚀</span>'), 'Rocket emoji must be wrapped in glance-emoji');
    assert.ok(emojiHtml.includes('<summary>Details with <span class="glance-emoji">⭐️</span> and <span class="glance-emoji">⚡️</span></summary>'), 'Summary tag must render color emojis');
    assert.ok(emojiHtml.includes('let emoji_code = &quot;⭐ ⚡&quot;;'), 'Code blocks must NOT have emojis wrapped in html tags');
    console.log('✓ Unicode emojis, details summaries, and color presentation verified.');

    console.log('✓ All Markdown Renderer tests passed successfully!\n');
}

if (require.main === module) {
    runMarkdownRendererTests().catch((err) => {
        console.error('Markdown Renderer Tests Failed:', err);
        process.exit(1);
    });
}
