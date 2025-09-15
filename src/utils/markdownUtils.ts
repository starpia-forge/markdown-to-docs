export interface MarkdownTable {
    headers: string[];
    rows: string[][];
}

export interface MarkdownElement {
    type: 'header' | 'paragraph' | 'table' | 'list' | 'code' | 'blockquote' | 'image' | 'link';
    content: string;
    level?: number;
    data?: any;
}

export class MarkdownParser {
    /**
     * Parse Markdown content into structured elements
     */
    public static parseMarkdown(content: string): MarkdownElement[] {
        const lines = content.split('\n');
        const elements: MarkdownElement[] = [];
        let currentElement: MarkdownElement | null = null;
        let i = 0;

        while (i < lines.length) {
            const line = lines[i];

            // Skip empty lines
            if (line.trim() === '') {
                i++;
                continue;
            }

            // Headers
            const headerMatch = line.match(/^(#{1,6})\s+(.+)$/);
            if (headerMatch) {
                elements.push({
                    type: 'header',
                    content: headerMatch[2],
                    level: headerMatch[1].length
                });
                i++;
                continue;
            }

            // Tables
            if (this.isTableRow(line)) {
                const table = this.parseTable(lines, i);
                if (table.data.headers.length > 0) {
                    elements.push(table.element);
                    i = table.nextIndex;
                    continue;
                }
            }

            // Code blocks
            if (line.trim().startsWith('```')) {
                const codeBlock = this.parseCodeBlock(lines, i);
                elements.push(codeBlock.element);
                i = codeBlock.nextIndex;
                continue;
            }

            // Lists
            const listMatch = line.match(/^(\s*)[-*+]\s+(.+)$/) || line.match(/^(\s*)\d+\.\s+(.+)$/);
            if (listMatch) {
                const list = this.parseList(lines, i);
                elements.push(list.element);
                i = list.nextIndex;
                continue;
            }

            // Blockquotes
            if (line.trim().startsWith('>')) {
                const blockquote = this.parseBlockquote(lines, i);
                elements.push(blockquote.element);
                i = blockquote.nextIndex;
                continue;
            }

            // Regular paragraph
            const paragraph = this.parseParagraph(lines, i);
            elements.push(paragraph.element);
            i = paragraph.nextIndex;
        }

        return elements;
    }

    /**
     * Extract tables from Markdown content
     */
    public static extractTables(content: string): MarkdownTable[] {
        const lines = content.split('\n');
        const tables: MarkdownTable[] = [];
        let i = 0;

        while (i < lines.length) {
            if (this.isTableRow(lines[i])) {
                const table = this.parseTable(lines, i);
                if (table.data.headers.length > 0) {
                    tables.push(table.data);
                    i = table.nextIndex;
                } else {
                    i++;
                }
            } else {
                i++;
            }
        }

        return tables;
    }

    private static isTableRow(line: string): boolean {
        return line.includes('|') && line.trim().length > 0;
    }

    private static parseTable(lines: string[], startIndex: number): { element: MarkdownElement, data: MarkdownTable, nextIndex: number } {
        let i = startIndex;
        const tableLines: string[] = [];

        // Collect all table lines
        while (i < lines.length && this.isTableRow(lines[i])) {
            tableLines.push(lines[i]);
            i++;
        }

        if (tableLines.length < 2) {
            return {
                element: { type: 'paragraph', content: lines[startIndex] },
                data: { headers: [], rows: [] },
                nextIndex: startIndex + 1
            };
        }

        // Parse headers
        const headerLine = tableLines[0];
        const headers = headerLine.split('|')
            .map(cell => cell.trim())
            .filter(cell => cell.length > 0);

        // Skip separator line if it exists
        let dataStartIndex = 1;
        if (tableLines.length > 1 && this.isTableSeparator(tableLines[1])) {
            dataStartIndex = 2;
        }

        // Parse rows
        const rows: string[][] = [];
        for (let j = dataStartIndex; j < tableLines.length; j++) {
            const rowCells = tableLines[j].split('|')
                .map(cell => cell.trim())
                .filter(cell => cell.length > 0);

            if (rowCells.length > 0) {
                // Pad or trim to match header count
                while (rowCells.length < headers.length) {
                    rowCells.push('');
                }
                rows.push(rowCells.slice(0, headers.length));
            }
        }

        const table: MarkdownTable = { headers, rows };

        return {
            element: {
                type: 'table',
                content: tableLines.join('\n'),
                data: table
            },
            data: table,
            nextIndex: i
        };
    }

    private static isTableSeparator(line: string): boolean {
        const trimmed = line.trim();
        return /^[\|\-\s:]+$/.test(trimmed);
    }

    private static parseCodeBlock(lines: string[], startIndex: number): { element: MarkdownElement, nextIndex: number } {
        let i = startIndex + 1;
        const codeLines: string[] = [];
        const language = lines[startIndex].replace('```', '').trim();

        while (i < lines.length && !lines[i].trim().startsWith('```')) {
            codeLines.push(lines[i]);
            i++;
        }

        if (i < lines.length) {
            i++; // Skip closing ```
        }

        return {
            element: {
                type: 'code',
                content: codeLines.join('\n'),
                data: { language }
            },
            nextIndex: i
        };
    }

    private static parseList(lines: string[], startIndex: number): { element: MarkdownElement, nextIndex: number } {
        let i = startIndex;
        const listLines: string[] = [];

        while (i < lines.length) {
            const line = lines[i];
            const isListItem = line.match(/^(\s*)[-*+]\s+(.+)$/) || line.match(/^(\s*)\d+\.\s+(.+)$/);
            const isContinuation = line.match(/^\s+/) && !isListItem;

            if (isListItem || isContinuation) {
                listLines.push(line);
                i++;
            } else if (line.trim() === '') {
                // Allow empty lines within lists
                listLines.push(line);
                i++;
            } else {
                break;
            }
        }

        return {
            element: {
                type: 'list',
                content: listLines.join('\n')
            },
            nextIndex: i
        };
    }

    private static parseBlockquote(lines: string[], startIndex: number): { element: MarkdownElement, nextIndex: number } {
        let i = startIndex;
        const quoteLines: string[] = [];

        while (i < lines.length && lines[i].trim().startsWith('>')) {
            quoteLines.push(lines[i]);
            i++;
        }

        return {
            element: {
                type: 'blockquote',
                content: quoteLines.join('\n')
            },
            nextIndex: i
        };
    }

    private static parseParagraph(lines: string[], startIndex: number): { element: MarkdownElement, nextIndex: number } {
        let i = startIndex;
        const paragraphLines: string[] = [];

        while (i < lines.length) {
            const line = lines[i];

            // Stop at empty line or special markdown elements
            if (line.trim() === '' ||
                line.match(/^#{1,6}\s/) ||
                line.includes('|') ||
                line.trim().startsWith('```') ||
                line.match(/^(\s*)[-*+]\s+/) ||
                line.match(/^(\s*)\d+\.\s+/) ||
                line.trim().startsWith('>')) {
                break;
            }

            paragraphLines.push(line);
            i++;
        }

        return {
            element: {
                type: 'paragraph',
                content: paragraphLines.join('\n')
            },
            nextIndex: i
        };
    }

    /**
     * Process inline Markdown formatting (bold, italic, links, etc.)
     */
    public static processInlineFormatting(text: string): string {
        // Bold
        text = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
        text = text.replace(/__(.*?)__/g, '<strong>$1</strong>');

        // Italic
        text = text.replace(/\*(.*?)\*/g, '<em>$1</em>');
        text = text.replace(/_(.*?)_/g, '<em>$1</em>');

        // Code
        text = text.replace(/`(.*?)`/g, '<code>$1</code>');

        // Links
        text = text.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');

        // Images
        text = text.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, '<img src="$2" alt="$1">');

        return text;
    }

}