import * as vscode from 'vscode';
import * as fs from 'fs';
import * as path from 'path';

export interface FileOperationResult {
    success: boolean;
    message: string;
    outputPath?: string;
}

export class FileUtils {
    /**
     * Read file content safely
     */
    public static async readFile(filePath: string): Promise<string> {
        try {
            const content = await fs.promises.readFile(filePath, 'utf8');
            return content;
        } catch (error) {
            throw new Error(`Failed to read file: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
    }

    /**
     * Write file content safely
     */
    public static async writeFile(filePath: string, content: string): Promise<void> {
        try {
            // Ensure directory exists
            const directory = path.dirname(filePath);
            await fs.promises.mkdir(directory, { recursive: true });

            // Write file
            await fs.promises.writeFile(filePath, content, 'utf8');
        } catch (error) {
            throw new Error(`Failed to write file: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
    }

    /**
     * Check if file exists
     */
    public static async fileExists(filePath: string): Promise<boolean> {
        try {
            await fs.promises.access(filePath);
            return true;
        } catch {
            return false;
        }
    }

    /**
     * Get file stats
     */
    public static async getFileStats(filePath: string): Promise<fs.Stats | null> {
        try {
            return await fs.promises.stat(filePath);
        } catch {
            return null;
        }
    }

    /**
     * Generate output filename with new extension
     */
    public static generateOutputFilename(inputPath: string, newExtension: string): string {
        const parsed = path.parse(inputPath);
        return path.join(parsed.dir, `${parsed.name}.${newExtension}`);
    }

    /**
     * Check if file is too large (default: 10MB)
     */
    public static async isFileTooLarge(filePath: string, maxSizeInMB: number = 10): Promise<boolean> {
        const stats = await this.getFileStats(filePath);
        if (!stats) {
            return false;
        }

        const maxSizeInBytes = maxSizeInMB * 1024 * 1024;
        return stats.size > maxSizeInBytes;
    }

    /**
     * Show file size warning if applicable
     */
    public static async showFileSizeWarning(filePath: string): Promise<boolean> {
        const isLarge = await this.isFileTooLarge(filePath);

        if (isLarge) {
            const choice = await vscode.window.showWarningMessage(
                'The selected file is larger than 10MB. Conversion may take some time. Continue?',
                'Continue',
                'Cancel'
            );
            return choice === 'Continue';
        }

        return true;
    }

    /**
     * Convert file with progress reporting
     */
    public static async convertFileWithProgress<T>(
        inputPath: string,
        outputPath: string,
        converter: (content: string) => Promise<T> | T,
        progressTitle: string
    ): Promise<FileOperationResult> {
        try {
            const result = await vscode.window.withProgress({
                location: vscode.ProgressLocation.Notification,
                title: progressTitle,
                cancellable: false
            }, async (progress) => {
                progress.report({ increment: 0, message: 'Reading file...' });

                // Read input file
                const content = await this.readFile(inputPath);
                progress.report({ increment: 30, message: 'Converting content...' });

                // Convert content
                const convertedContent = await converter(content);
                progress.report({ increment: 60, message: 'Writing output file...' });

                // Write output file
                await this.writeFile(outputPath, convertedContent as string);
                progress.report({ increment: 100, message: 'Conversion complete!' });

                return {
                    success: true,
                    message: `Successfully converted to ${path.basename(outputPath)}`,
                    outputPath
                };
            });

            return result;
        } catch (error) {
            return {
                success: false,
                message: `Conversion failed: ${error instanceof Error ? error.message : 'Unknown error'}`
            };
        }
    }

    /**
     * Show conversion result notification
     */
    public static showConversionResult(result: FileOperationResult): void {
        if (result.success) {
            const message = result.message;
            const action = 'Open File';

            vscode.window.showInformationMessage(message, action).then(selection => {
                if (selection === action && result.outputPath) {
                    vscode.commands.executeCommand('vscode.open', vscode.Uri.file(result.outputPath));
                }
            });
        } else {
            vscode.window.showErrorMessage(result.message);
        }
    }

    /**
     * Get workspace relative path
     */
    public static getWorkspaceRelativePath(filePath: string): string {
        const workspaceFolder = vscode.workspace.getWorkspaceFolder(vscode.Uri.file(filePath));
        if (workspaceFolder) {
            return path.relative(workspaceFolder.uri.fsPath, filePath);
        }
        return path.basename(filePath);
    }

    /**
     * Validate markdown file
     */
    public static async validateMarkdownFile(filePath: string): Promise<{ valid: boolean; message: string }> {
        // Check if file exists
        if (!(await this.fileExists(filePath))) {
            return { valid: false, message: 'File does not exist' };
        }

        // Check file extension
        if (!filePath.toLowerCase().endsWith('.md')) {
            return { valid: false, message: 'File is not a Markdown file (.md)' };
        }

        // Check if file is readable
        try {
            await fs.promises.access(filePath, fs.constants.R_OK);
        } catch {
            return { valid: false, message: 'File is not readable' };
        }

        // Check if file is empty
        const stats = await this.getFileStats(filePath);
        if (stats && stats.size === 0) {
            return { valid: false, message: 'File is empty' };
        }

        return { valid: true, message: 'File is valid' };
    }

    /**
     * Create backup of file
     */
    public static async createBackup(filePath: string): Promise<string> {
        const backupPath = `${filePath}.backup`;
        const content = await this.readFile(filePath);
        await this.writeFile(backupPath, content);
        return backupPath;
    }

    /**
     * Clean up temporary files
     */
    public static async cleanupTempFiles(patterns: string[]): Promise<void> {
        // This would implement cleanup logic for temporary files
        // For now, just a placeholder
        try {
            for (const pattern of patterns) {
                // Implementation would go here
                console.log(`Cleaning up: ${pattern}`);
            }
        } catch (error) {
            console.warn('Cleanup warning:', error);
        }
    }

    /**
     * Get file encoding
     */
    public static async detectFileEncoding(filePath: string): Promise<string> {
        try {
            // Simple encoding detection - in a real implementation,
            // you might want to use a more sophisticated library
            const buffer = await fs.promises.readFile(filePath);

            // Check for BOM
            if (buffer.length >= 3 && buffer[0] === 0xEF && buffer[1] === 0xBB && buffer[2] === 0xBF) {
                return 'utf8-bom';
            }

            // Default to UTF-8
            return 'utf8';
        } catch {
            return 'utf8';
        }
    }
}