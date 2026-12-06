// ============================================================================
// File Name: tabipc.ts
// Purpose: Webview message dispatching and editor cursor yank handlers.
// ============================================================================

import * as vscode from 'vscode';
import { EngineClient } from '../client';
import { renderMarkdown } from '../renderer';

/**
 * Handles 'search' command from the Webview and replies with search results.
 */
export async function handleSearchMessage(
    panel: vscode.WebviewPanel | undefined,
    engineClient: EngineClient | undefined,
    rawQuery?: string
): Promise<void> {
    const query = (rawQuery || '').trim();
    try {
        const results = engineClient ? await engineClient.search(query, 30) : [];
        panel?.webview.postMessage({
            command: 'searchResults',
            query: rawQuery,
            results
        });
    } catch (err) {
        console.error('[TabViewer] Search error:', err);
        panel?.webview.postMessage({
            command: 'searchResults',
            query: rawQuery,
            results: []
        });
    }
}

/**
 * Handles 'selectDocument' command: fetches content, renders HTML, and posts to Webview.
 */
export async function handleSelectDocumentMessage(
    panel: vscode.WebviewPanel | undefined,
    engineClient: EngineClient | undefined,
    res: any
): Promise<void> {
    if (!res) return;
    try {
        let content = '';
        if (engineClient) {
            content = await engineClient.getMarkdownContent(res.document_id, res.absolute_path);
            await engineClient.recordGlance(res.document_id, res.block_id || undefined, 'tab');
        }

        const renderedHtml = await renderMarkdown(content);
        let targetBlockIdx = 0;
        if (res.block_id && engineClient) {
            try {
                const blocks = await engineClient.getDocumentBlocks(res.document_id);
                const idx = blocks.findIndex((b) => b.id === res.block_id);
                if (idx !== -1) targetBlockIdx = idx;
            } catch {
                // Fall back to default block index
            }
        }

        panel?.webview.postMessage({
            command: 'openDocument',
            documentId: res.document_id,
            title: res.document_title,
            relativePath: res.relative_path,
            renderedHtml,
            targetBlockIdx
        });
    } catch (err) {
        vscode.window.showErrorMessage(`Context Glance: Failed to load document: ${(err as Error).message}`);
    }
}

/**
 * Handles 'yank' command: writes snippet to system clipboard and active editor cursor.
 */
export async function handleYankMessage(
    lastActiveEditor: vscode.TextEditor | undefined,
    lastCursorPosition: vscode.Position | undefined,
    text?: string,
    blockType?: string
): Promise<void> {
    if (!text) return;

    await vscode.env.clipboard.writeText(text);
    if (lastActiveEditor) {
        const editor = lastActiveEditor;
        const insertPos = lastCursorPosition ?? editor.selection.active;
        const success = await editor.edit((editBuilder) => {
            editBuilder.insert(insertPos, text);
        });
        if (success) {
            const label = blockType === 'math' ? 'math formula' : 'code block';
            vscode.window.showInformationMessage(`Yanked ${label} to clipboard and inserted at cursor!`);
        } else {
            vscode.window.showInformationMessage('Yanked to clipboard!');
        }
    } else {
        vscode.window.showInformationMessage('Yanked to clipboard!');
    }
}

/**
 * Handles 'quit' command: disposes the panel and restores focus to the prior editor.
 */
export async function handleQuitMessage(
    panel: vscode.WebviewPanel | undefined,
    lastActiveEditor: vscode.TextEditor | undefined,
    lastCursorPosition: vscode.Position | undefined
): Promise<void> {
    panel?.dispose();
    if (lastActiveEditor && !lastActiveEditor.document.isClosed) {
        try {
            const editor = await vscode.window.showTextDocument(
                lastActiveEditor.document,
                lastActiveEditor.viewColumn || vscode.ViewColumn.One,
                false
            );
            if (lastCursorPosition) {
                editor.selection = new vscode.Selection(lastCursorPosition, lastCursorPosition);
                editor.revealRange(
                    new vscode.Range(lastCursorPosition, lastCursorPosition),
                    vscode.TextEditorRevealType.InCenterIfOutsideViewport
                );
            }
        } catch {
            // Ignore editor refocus errors
        }
    }
}
