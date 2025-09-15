import { MarkdownParser, MarkdownElement } from '../utils/markdownUtils';
import { ThemeManager, HtmlTheme } from './themes';

export interface HtmlConversionOptions {
    theme: HtmlTheme;
    preserveFormatting: boolean;
    includeTitle: boolean;
    title?: string;
}

export class HtmlConverter {
    /**
     * Convert Markdown content to HTML
     */
    public static convertToHTML(
        markdownContent: string,
        options: Partial<HtmlConversionOptions> = {}
    ): string {
        const defaultOptions: HtmlConversionOptions = {
            theme: 'default',
            preserveFormatting: true,
            includeTitle: true,
            title: 'Converted Document'
        };

        const finalOptions = { ...defaultOptions, ...options };
        const elements = MarkdownParser.parseMarkdown(markdownContent);
        const theme = ThemeManager.getTheme(finalOptions.theme);

        // Generate HTML content
        const bodyContent = elements.map(element => this.elementToHTML(element, finalOptions)).join('\n');

        // Extract first header as title if no title provided and includeTitle is true
        let documentTitle = finalOptions.title;
        if (finalOptions.includeTitle && !finalOptions.title) {
            const firstHeader = elements.find(el => el.type === 'header');
            if (firstHeader) {
                documentTitle = firstHeader.content;
            }
        }

        // Generate complete HTML document
        return this.generateCompleteHTML(bodyContent, theme.css, documentTitle, finalOptions);
    }

    private static elementToHTML(element: MarkdownElement, options: HtmlConversionOptions): string {
        switch (element.type) {
            case 'header':
                const level = Math.min(element.level || 1, 6);
                const headerContent = options.preserveFormatting
                    ? MarkdownParser.processInlineFormatting(element.content)
                    : this.stripFormatting(element.content);
                return `<h${level}>${headerContent}</h${level}>`;

            case 'paragraph':
                const paragraphContent = options.preserveFormatting
                    ? MarkdownParser.processInlineFormatting(element.content)
                    : this.stripFormatting(element.content);
                return `<p>${paragraphContent}</p>`;

            case 'table':
                return this.tableToHTML(element.data, options);

            case 'list':
                return this.listToHTML(element.content, options);

            case 'code':
                return this.codeBlockToHTML(element.content, element.data?.language || '');

            case 'blockquote':
                return this.blockquoteToHTML(element.content, options);

            default:
                return `<p>${element.content}</p>`;
        }
    }

    private static tableToHTML(table: any, options: HtmlConversionOptions): string {
        if (!table || !table.headers || !table.rows) {
            return '';
        }

        let html = '<table>\n';

        // Headers
        if (table.headers.length > 0) {
            html += '  <thead>\n    <tr>\n';
            table.headers.forEach((header: string) => {
                const headerContent = options.preserveFormatting
                    ? MarkdownParser.processInlineFormatting(header)
                    : this.stripFormatting(header);
                html += `      <th>${headerContent}</th>\n`;
            });
            html += '    </tr>\n  </thead>\n';
        }

        // Rows
        if (table.rows.length > 0) {
            html += '  <tbody>\n';
            table.rows.forEach((row: string[]) => {
                html += '    <tr>\n';
                row.forEach(cell => {
                    const cellContent = options.preserveFormatting
                        ? MarkdownParser.processInlineFormatting(cell)
                        : this.stripFormatting(cell);
                    html += `      <td>${cellContent}</td>\n`;
                });
                html += '    </tr>\n';
            });
            html += '  </tbody>\n';
        }

        html += '</table>';
        return html;
    }

    private static listToHTML(listContent: string, options: HtmlConversionOptions): string {
        const lines = listContent.split('\n').filter(line => line.trim());
        if (lines.length === 0) {
            return '';
        }

        // Determine if it's ordered or unordered
        const firstLine = lines[0].trim();
        const isOrdered = /^\d+\./.test(firstLine);
        const tag = isOrdered ? 'ol' : 'ul';

        let html = `<${tag}>\n`;

        lines.forEach(line => {
            // Remove list markers
            const cleanLine = line.replace(/^(\s*)(?:[-*+]|\d+\.)\s+/, '$1');
            const content = options.preserveFormatting
                ? MarkdownParser.processInlineFormatting(cleanLine)
                : this.stripFormatting(cleanLine);
            html += `  <li>${content}</li>\n`;
        });

        html += `</${tag}>`;
        return html;
    }

    private static codeBlockToHTML(code: string, language: string): string {
        const langAttr = language ? ` class="language-${language}"` : '';
        return `<pre><code${langAttr}>${this.escapeHtml(code)}</code></pre>`;
    }

    private static blockquoteToHTML(quoteContent: string, options: HtmlConversionOptions): string {
        const lines = quoteContent.split('\n')
            .map(line => line.replace(/^\s*>\s?/, ''))
            .join('\n');

        const content = options.preserveFormatting
            ? MarkdownParser.processInlineFormatting(lines)
            : this.stripFormatting(lines);

        return `<blockquote>${content}</blockquote>`;
    }

    private static stripFormatting(text: string): string {
        return text
            .replace(/\*\*(.*?)\*\*/g, '$1')      // Bold
            .replace(/\*(.*?)\*/g, '$1')          // Italic
            .replace(/__(.*?)__/g, '$1')          // Bold
            .replace(/_(.*?)_/g, '$1')            // Italic
            .replace(/`(.*?)`/g, '$1')            // Code
            .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1') // Links
            .replace(/!\[([^\]]*)\]\([^)]+\)/g, '$1'); // Images
    }

    private static escapeHtml(text: string): string {
        return text
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    private static generateCompleteHTML(
        bodyContent: string,
        css: string,
        title: string = 'Document',
        options: HtmlConversionOptions
    ): string {
        const containerWrapper = options.theme === 'professional'
            ? `<div class="container">${bodyContent}</div>`
            : bodyContent;

        return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${this.escapeHtml(title)}</title>
    <style>${css}</style>
</head>
<body>
${containerWrapper}
</body>
</html>`;
    }

    /**
     * Get HTML preview (first few elements)
     */
    public static previewHTML(
        markdownContent: string,
        options: Partial<HtmlConversionOptions> = {},
        maxElements: number = 3
    ): string {
        const elements = MarkdownParser.parseMarkdown(markdownContent);
        const limitedElements = elements.slice(0, maxElements);

        const finalOptions: HtmlConversionOptions = {
            theme: 'default',
            preserveFormatting: true,
            includeTitle: false,
            ...options
        };

        const bodyContent = limitedElements
            .map(element => this.elementToHTML(element, finalOptions))
            .join('\n');

        if (elements.length > maxElements) {
            return bodyContent + '\n<p><em>... (preview truncated)</em></p>';
        }

        return bodyContent;
    }

    /**
     * Convert only tables to HTML
     */
    public static tablesToHTML(markdownContent: string, theme: HtmlTheme = 'default'): string {
        const tables = MarkdownParser.extractTables(markdownContent);
        if (tables.length === 0) {
            return '<p>No tables found in the Markdown content.</p>';
        }

        const options: HtmlConversionOptions = {
            theme,
            preserveFormatting: true,
            includeTitle: false
        };

        const tableHtml = tables
            .map(table => this.tableToHTML(table, options))
            .join('\n\n');

        const themeConfig = ThemeManager.getTheme(theme);

        return this.generateCompleteHTML(tableHtml, themeConfig.css, 'Extracted Tables', options);
    }

    /**
     * Get document statistics
     */
    public static getDocumentStats(markdownContent: string): {
        elementCount: number;
        headerCount: number;
        paragraphCount: number;
        tableCount: number;
        listCount: number;
        codeBlockCount: number;
    } {
        const elements = MarkdownParser.parseMarkdown(markdownContent);

        return {
            elementCount: elements.length,
            headerCount: elements.filter(e => e.type === 'header').length,
            paragraphCount: elements.filter(e => e.type === 'paragraph').length,
            tableCount: elements.filter(e => e.type === 'table').length,
            listCount: elements.filter(e => e.type === 'list').length,
            codeBlockCount: elements.filter(e => e.type === 'code').length
        };
    }
}