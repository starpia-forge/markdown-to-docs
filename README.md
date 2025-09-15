# Markdown To Docs

A convenient VS Code extension that converts Markdown files to various document formats including CSV and HTML. Streamline your workflow by quickly converting your Markdown documents with just a right-click.

## Features

### 🔄 **Multiple Format Conversion**
- **Markdown to CSV**: Convert `.md` files to `.csv` format while preserving table structures and data
- **Markdown to HTML**: Transform `.md` files to `.html` with proper formatting and structure

### 🎨 **HTML Theming**
- Theme-based CSS presets for customizing HTML output
- Professional styling options for different document types
- Easy theme selection and application

### ⚡ **Right-Click Integration**
- Quick access through context menu
- Right-click any Markdown file and select:
  - `Markdown to CSV` - Instant CSV conversion
  - `Markdown to HTML` - Generate styled HTML document

### 📁 **Smart File Naming**
- Automatically preserves original filename with new extension
- `document.md` → `document.csv` or `document.html`
- No manual file naming required

## How to Use

### Right-Click Conversion
1. Right-click on any `.md` file in the VS Code Explorer
2. Select either:
   - **"Markdown to CSV"** - Converts tables and structured data to CSV format
   - **"Markdown to HTML"** - Generates a styled HTML document

### Output Location
- Converted files are saved in the same directory as the original Markdown file
- Original filename is preserved with the new extension

## Requirements

- VS Code version 1.104.0 or higher
- No additional dependencies required

## Extension Settings

This extension contributes the following settings:

* `markdownToDocs.htmlTheme`: Choose the CSS theme for HTML conversion (default, minimal, professional, dark)
* `markdownToDocs.csvDelimiter`: Set the delimiter for CSV output (comma, semicolon, tab)
* `markdownToDocs.preserveFormatting`: Preserve Markdown formatting in HTML output (true/false)

## Known Issues

- Complex nested tables may require manual formatting adjustments in CSV output
- Large Markdown files (>10MB) may experience slower conversion times

## Release Notes

### 0.0.1

Initial release of Markdown To Docs extension featuring:
- Markdown to CSV conversion
- Markdown to HTML conversion with CSS theming
- Right-click context menu integration
- Configurable output settings

---

## Support

For bug reports, feature requests, or questions:
- [GitHub Issues](https://github.com/your-username/markdown-to-docs/issues)
- [VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=your-publisher.markdown-to-docs)

**Enjoy converting your Markdown files!**
