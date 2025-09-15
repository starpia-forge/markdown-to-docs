import * as vscode from 'vscode';
import * as path from 'path';
import { HtmlConverter, HtmlConversionOptions } from './converters/htmlConverter';
import { HtmlTheme } from './converters/themes';
import { FileUtils, FileOperationResult } from './utils/fileUtils';

export function activate(context: vscode.ExtensionContext) {
    console.log('Markdown To Docs extension is now active!');

    // Register HTML conversion command
    const htmlCommand = vscode.commands.registerCommand('markdown-to-docs.convertToHTML', async (uri?: vscode.Uri) => {
        await handleConvertToHTML(uri);
    });

    context.subscriptions.push(htmlCommand);
}

/**
 * Handle HTML conversion
 */
async function handleConvertToHTML(uri?: vscode.Uri): Promise<void> {
    try {
        const filePath = await getTargetFilePath(uri);
        if (!filePath) {
            return;
        }

        // Validate markdown file
        const validation = await FileUtils.validateMarkdownFile(filePath);
        if (!validation.valid) {
            vscode.window.showErrorMessage(`Invalid file: ${validation.message}`);
            return;
        }

        // Check file size
        const shouldContinue = await FileUtils.showFileSizeWarning(filePath);
        if (!shouldContinue) {
            return;
        }

        // Get user preferences
        const config = vscode.workspace.getConfiguration('markdownToDocs');
        const theme = config.get<HtmlTheme>('htmlTheme', 'default');
        const preserveFormatting = config.get<boolean>('preserveFormatting', true);

        // Get document title from filename
        const fileName = path.basename(filePath, '.md');
        const title = fileName.charAt(0).toUpperCase() + fileName.slice(1);

        const options: Partial<HtmlConversionOptions> = {
            theme,
            preserveFormatting,
            includeTitle: true,
            title
        };

        // Generate output path
        const outputPath = FileUtils.generateOutputFilename(filePath, 'html');

        // Convert with progress
        const result = await FileUtils.convertFileWithProgress(
            filePath,
            outputPath,
            (content) => HtmlConverter.convertToHTML(content, options),
            'Converting Markdown to HTML...'
        );

        // Show result
        FileUtils.showConversionResult(result);

    } catch (error) {
        const message = error instanceof Error ? error.message : 'Unknown error occurred';
        vscode.window.showErrorMessage(`HTML conversion failed: ${message}`);
    }
}

/**
 * Get target file path for conversion
 */
async function getTargetFilePath(uri?: vscode.Uri): Promise<string | null> {
    let filePath: string;

    if (uri) {
        // Called from context menu
        filePath = uri.fsPath;
    } else {
        // Called from command palette - get active editor
        const activeEditor = vscode.window.activeTextEditor;
        if (!activeEditor) {
            vscode.window.showErrorMessage('No file is currently open. Please open a Markdown file or use the context menu.');
            return null;
        }

        if (activeEditor.document.languageId !== 'markdown') {
            vscode.window.showWarningMessage('The current file is not a Markdown file. Please select a .md file.');
            return null;
        }

        filePath = activeEditor.document.fileName;

        // Save the file if it has unsaved changes
        if (activeEditor.document.isDirty) {
            const saved = await activeEditor.document.save();
            if (!saved) {
                vscode.window.showErrorMessage('Please save the file before conversion.');
                return null;
            }
        }
    }

    return filePath;
}

/**
 * Show preview of conversion
 */
async function showConversionPreview(filePath: string, type: 'csv' | 'html'): Promise<void> {
    try {
        const content = await FileUtils.readFile(filePath);
        const config = vscode.workspace.getConfiguration('markdownToDocs');

        let preview: string;
        let language: string;

        const theme = config.get<HtmlTheme>('htmlTheme', 'default');
        const preserveFormatting = config.get<boolean>('preserveFormatting', true);
        preview = HtmlConverter.previewHTML(content, { theme, preserveFormatting });
        language = 'html';

        // Create and show preview document
        const doc = await vscode.workspace.openTextDocument({
            content: preview,
            language
        });

        await vscode.window.showTextDocument(doc, {
            viewColumn: vscode.ViewColumn.Beside,
            preview: true
        });

    } catch (error) {
        const message = error instanceof Error ? error.message : 'Unknown error occurred';
        vscode.window.showErrorMessage(`Preview failed: ${message}`);
    }
}

export function deactivate() {
    // Cleanup if necessary
}
