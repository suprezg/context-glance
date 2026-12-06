// ============================================================================
// File Name: settingsviewer.ts
// Purpose: Side-panel settings management for documentation directories and themes.
// ============================================================================

import * as path from 'path';
import * as vscode from 'vscode';
import { EngineClient } from '../client';
import { calculateThemePalette, CustomThemeInput } from './themecalculator';
import { buildSettingsHtml, SettingsTemplateOptions } from './settingstemplate';

/**
 * Settings panel manager rendering directory controls, live theme preview, and themes.
 */
export class SettingsViewer {
    private panel: vscode.WebviewPanel | undefined = undefined;
    private context: vscode.ExtensionContext;
    private engineClient: EngineClient | undefined;
    private onThemeChangedCallback?: (theme: string, customTheme?: CustomThemeInput) => void;

    constructor(
        context: vscode.ExtensionContext,
        engineClient?: EngineClient,
        onThemeChanged?: (theme: string, customTheme?: CustomThemeInput) => void
    ) {
        this.context = context;
        this.engineClient = engineClient;
        this.onThemeChangedCallback = onThemeChanged;
    }

    public setEngineClient(client: EngineClient): void {
        this.engineClient = client;
    }

    public setOnThemeChanged(callback: (theme: string, customTheme?: CustomThemeInput) => void): void {
        this.onThemeChangedCallback = callback;
    }

    public async openSettings(): Promise<void> {
        if (this.panel) {
            this.panel.reveal(vscode.ViewColumn.Beside, false);
            await this.postCurrentState();
            return;
        }

        this.panel = vscode.window.createWebviewPanel(
            'contextGlance.settings',
            'Context Glance: Settings',
            { viewColumn: vscode.ViewColumn.Beside, preserveFocus: false },
            {
                enableScripts: true,
                retainContextWhenHidden: true,
                localResourceRoots: [
                    vscode.Uri.file(this.context.extensionPath)
                ]
            }
        );

        const interFontUri = this.panel.webview.asWebviewUri(
            vscode.Uri.file(path.join(this.context.extensionPath, 'assets', 'fonts', 'Inter.woff2'))
        );
        const emojiFontUri = this.panel.webview.asWebviewUri(
            vscode.Uri.file(path.join(this.context.extensionPath, 'assets', 'fonts', 'NotoColorEmoji.ttf'))
        );

        this.panel.webview.html = this.buildWebviewHtml({ interFontUri, emojiFontUri });

        this.panel.webview.onDidReceiveMessage(async (message) => {
            if (!message || !message.command) return;

            switch (message.command) {
                case 'getInitialState': {
                    await this.postCurrentState();
                    break;
                }

                case 'addDirectory': {
                    const folders = await vscode.window.showOpenDialog({
                        canSelectFiles: false,
                        canSelectFolders: true,
                        canSelectMany: true,
                        openLabel: 'Add to Context Glance'
                    });

                    if (folders && folders.length > 0) {
                        for (const f of folders) {
                            if (this.engineClient) {
                                try {
                                    await this.engineClient.addDirectory(f.fsPath);
                                } catch (err) {
                                    console.error('[SettingsViewer] Add directory error:', f.fsPath, err);
                                }
                            }
                        }

                        const config = vscode.workspace.getConfiguration('contextGlance');
                        let currentDirs = config.get<string[]>('scanDirectories', []);
                        for (const f of folders) {
                            if (!currentDirs.includes(f.fsPath)) {
                                currentDirs.push(f.fsPath);
                            }
                        }
                        await config.update('scanDirectories', currentDirs, vscode.ConfigurationTarget.Global);

                        // Immediately refresh UI so user sees the added folder with 0ms delay
                        await this.postCurrentState();
                        vscode.window.showInformationMessage(`Added ${folders.length} folder(s) to Context Glance.`);

                        // Automatically trigger rescan in the background
                        if (this.engineClient) {
                            try {
                                const stats = await this.engineClient.rescan();
                                vscode.window.showInformationMessage(
                                    `Auto-rescan complete: ${stats.updated} updated, ${stats.unchanged} unchanged, ${stats.total} total indexed.`
                                );
                            } catch (err) {
                                console.error('[SettingsViewer] Auto-rescan failed:', err);
                            }
                            await this.postCurrentState();
                        }
                    }
                    break;
                }

                case 'removeDirectory': {
                    const dirPath = message.dirPath;
                    if (dirPath) {
                        if (this.engineClient) {
                            try {
                                await this.engineClient.removeDirectory(dirPath);
                            } catch (err) {
                                console.error('[SettingsViewer] Remove directory error:', dirPath, err);
                            }
                        }

                        const config = vscode.workspace.getConfiguration('contextGlance');
                        const currentDirs = config.get<string[]>('scanDirectories', []);
                        const updated = currentDirs.filter(d => d !== dirPath);
                        await config.update('scanDirectories', updated, vscode.ConfigurationTarget.Global);

                        // Immediately refresh UI so user sees the removed folder gone with 0ms delay
                        await this.postCurrentState();
                        vscode.window.showInformationMessage(`Removed directory: ${dirPath}`);

                        // Automatically trigger rescan in the background
                        if (this.engineClient) {
                            try {
                                const stats = await this.engineClient.rescan();
                                vscode.window.showInformationMessage(
                                    `Auto-rescan complete: ${stats.total} total documents indexed.`
                                );
                            } catch (err) {
                                console.error('[SettingsViewer] Auto-rescan failed:', err);
                            }
                            await this.postCurrentState();
                        }
                    }
                    break;
                }

                case 'rescan': {
                    if (this.engineClient) {
                        try {
                            const stats = await this.engineClient.rescan();
                            vscode.window.showInformationMessage(
                                `Rescan complete: ${stats.updated} updated, ${stats.unchanged} unchanged, ${stats.total} total indexed.`
                            );
                        } catch (err) {
                            vscode.window.showErrorMessage(`Rescan failed: ${(err as Error).message}`);
                        }
                        await this.postCurrentState();
                    }
                    break;
                }

                case 'saveTheme': {
                    const selectedTheme = message.theme;
                    const customColors = message.customColors as CustomThemeInput | undefined;
                    const config = vscode.workspace.getConfiguration('contextGlance');

                    await config.update('theme', selectedTheme, vscode.ConfigurationTarget.Global);
                    if (customColors) {
                        await config.update('customTheme', customColors, vscode.ConfigurationTarget.Global);
                    }

                    if (this.onThemeChangedCallback) {
                        this.onThemeChangedCallback(selectedTheme, customColors);
                    }

                    vscode.window.showInformationMessage(`Theme set to ${selectedTheme.toUpperCase()}`);
                    await this.postCurrentState();
                    break;
                }

                case 'openTab': {
                    await vscode.commands.executeCommand('context-glance.openTab');
                    break;
                }
            }
        });

        this.panel.onDidDispose(() => {
            this.panel = undefined;
        });

        await this.postCurrentState();
    }

    public async refresh(): Promise<void> {
        if (this.panel) {
            await this.postCurrentState();
        }
    }

    private async postCurrentState(): Promise<void> {
        if (!this.panel) return;

        const config = vscode.workspace.getConfiguration('contextGlance');
        let directories: string[] = config.get<string[]>('scanDirectories', []);

        if (this.engineClient) {
            try {
                const engineDirs = await this.engineClient.getDirectories();
                if (engineDirs && engineDirs.length > 0) {
                    directories = engineDirs;
                }
            } catch {}
        }

        const theme = config.get<string>('theme', 'dark');
        const customTheme = config.get<CustomThemeInput>('customTheme', {
            background: '#121012',
            foreground: '#C7BEAF',
            accent: '#FF2A4D'
        });

        this.panel.webview.postMessage({
            command: 'stateUpdate',
            directories,
            theme,
            customTheme
        });
    }

    public buildWebviewHtml(options?: SettingsTemplateOptions): string {
        return buildSettingsHtml(options);
    }
}
