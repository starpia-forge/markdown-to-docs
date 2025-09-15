import * as assert from 'assert';
import * as vscode from 'vscode';
import { MarkdownParser } from '../utils/markdownUtils';
import { HtmlConverter } from '../converters/htmlConverter';
import { ThemeManager } from '../converters/themes';

suite('Markdown To Docs Extension Test Suite', () => {
    vscode.window.showInformationMessage('Start all tests.');

    suite('MarkdownParser Tests', () => {
        test('Should parse simple markdown table', () => {
            const markdown = `
| Name | Age | City |
|------|-----|------|
| John | 30  | NYC  |
| Jane | 25  | LA   |
            `.trim();

            const tables = MarkdownParser.extractTables(markdown);
            assert.strictEqual(tables.length, 1);
            assert.strictEqual(tables[0].headers.length, 3);
            assert.strictEqual(tables[0].rows.length, 2);
            assert.strictEqual(tables[0].headers[0], 'Name');
            assert.strictEqual(tables[0].rows[0][0], 'John');
        });

        test('Should parse headers correctly', () => {
            const markdown = `
# Main Title
## Subtitle
### Sub-subtitle
            `.trim();

            const elements = MarkdownParser.parseMarkdown(markdown);
            const headers = elements.filter(el => el.type === 'header');

            assert.strictEqual(headers.length, 3);
            assert.strictEqual(headers[0].level, 1);
            assert.strictEqual(headers[0].content, 'Main Title');
            assert.strictEqual(headers[1].level, 2);
            assert.strictEqual(headers[1].content, 'Subtitle');
        });

        test('Should handle empty content', () => {
            const elements = MarkdownParser.parseMarkdown('');
            assert.strictEqual(elements.length, 0);
        });

    });


    suite('HtmlConverter Tests', () => {
        test('Should convert markdown to HTML', () => {
            const markdown = `
# Title
This is a paragraph.

| Name | Age |
|------|-----|
| John | 30  |
            `.trim();

            const html = HtmlConverter.convertToHTML(markdown);

            assert.ok(html.includes('<h1>Title</h1>'));
            assert.ok(html.includes('<p>This is a paragraph.</p>'));
            assert.ok(html.includes('<table>'));
            assert.ok(html.includes('<th>Name</th>'));
            assert.ok(html.includes('<td>John</td>'));
        });

        test('Should apply themes correctly', () => {
            const markdown = '# Test';
            const html = HtmlConverter.convertToHTML(markdown, { theme: 'dark' });

            assert.ok(html.includes('background-color: #0f172a'));
            assert.ok(html.includes('<title>'));
        });

        test('Should preserve formatting when enabled', () => {
            const markdown = 'This is **bold** text.';
            const htmlWithFormatting = HtmlConverter.convertToHTML(markdown, { preserveFormatting: true });
            const htmlWithoutFormatting = HtmlConverter.convertToHTML(markdown, { preserveFormatting: false });

            assert.ok(htmlWithFormatting.includes('<strong>bold</strong>'));
            assert.ok(!htmlWithoutFormatting.includes('<strong>'));
        });

        test('Should generate document stats correctly', () => {
            const markdown = `
# Header 1
## Header 2
This is a paragraph.

| Name | Age |
|------|-----|
| John | 30  |

- List item 1
- List item 2
            `.trim();

            const stats = HtmlConverter.getDocumentStats(markdown);

            assert.strictEqual(stats.headerCount, 2);
            assert.strictEqual(stats.paragraphCount, 1);
            assert.strictEqual(stats.tableCount, 1);
            assert.strictEqual(stats.listCount, 1);
        });
    });

    suite('ThemeManager Tests', () => {
        test('Should return default theme for invalid theme name', () => {
            const theme = ThemeManager.getTheme('invalid' as any);
            assert.strictEqual(theme.name, 'Default');
        });

        test('Should validate theme names correctly', () => {
            assert.strictEqual(ThemeManager.isValidTheme('default'), true);
            assert.strictEqual(ThemeManager.isValidTheme('dark'), true);
            assert.strictEqual(ThemeManager.isValidTheme('invalid'), false);
        });

        test('Should return all theme names', () => {
            const themeNames = ThemeManager.getThemeNames();
            assert.ok(themeNames.includes('default'));
            assert.ok(themeNames.includes('minimal'));
            assert.ok(themeNames.includes('professional'));
            assert.ok(themeNames.includes('dark'));
        });
    });

    suite('Integration Tests', () => {
        test('Should handle complex markdown document', () => {
            const complexMarkdown = `
# Document Title

This is an introduction paragraph with **bold** and *italic* text.

## Data Section

Here's our data table:

| Product | Price | Stock |
|---------|-------|-------|
| Apple   | $1.00 | 100   |
| Orange  | $0.80 | 75    |
| Banana  | $0.60 | 200   |

## Features List

- Feature 1
- Feature 2
- Feature 3

> This is a blockquote with important information.

\`\`\`javascript
function hello() {
    console.log("Hello, World!");
}
\`\`\`
            `.trim();

            // Test HTML conversion
            const html = HtmlConverter.convertToHTML(complexMarkdown);
            assert.ok(html.includes('<h1>Document Title</h1>'));
            assert.ok(html.includes('<blockquote>'));
            assert.ok(html.includes('<pre><code'));

            // Test stats
            const stats = HtmlConverter.getDocumentStats(complexMarkdown);
            assert.strictEqual(stats.headerCount, 2);
            assert.strictEqual(stats.tableCount, 1);
            assert.strictEqual(stats.listCount, 1);
        });
    });
});
