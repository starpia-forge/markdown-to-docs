export type HtmlTheme = 'default' | 'minimal' | 'professional' | 'dark';

export interface ThemeConfig {
    name: string;
    css: string;
}

export class ThemeManager {
    private static themes: Record<HtmlTheme, ThemeConfig> = {
        default: {
            name: 'Default',
            css: `
                body {
                    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Helvetica Neue', sans-serif;
                    line-height: 1.6;
                    color: #333;
                    max-width: 800px;
                    margin: 0 auto;
                    padding: 20px;
                    background-color: #fff;
                }
                h1, h2, h3, h4, h5, h6 {
                    color: #2c3e50;
                    margin-top: 30px;
                    margin-bottom: 15px;
                }
                h1 { font-size: 2.5em; border-bottom: 2px solid #3498db; padding-bottom: 10px; }
                h2 { font-size: 2em; border-bottom: 1px solid #bdc3c7; padding-bottom: 5px; }
                h3 { font-size: 1.5em; }
                p { margin-bottom: 15px; }
                table {
                    border-collapse: collapse;
                    width: 100%;
                    margin: 20px 0;
                    border: 1px solid #ddd;
                }
                th, td {
                    border: 1px solid #ddd;
                    padding: 12px;
                    text-align: left;
                }
                th {
                    background-color: #3498db;
                    color: white;
                    font-weight: bold;
                }
                tr:nth-child(even) {
                    background-color: #f8f9fa;
                }
                code {
                    background-color: #f4f4f4;
                    padding: 2px 4px;
                    border-radius: 3px;
                    font-family: 'Courier New', monospace;
                }
                pre {
                    background-color: #f4f4f4;
                    padding: 15px;
                    border-radius: 5px;
                    overflow-x: auto;
                    border-left: 4px solid #3498db;
                }
                blockquote {
                    border-left: 4px solid #3498db;
                    padding-left: 20px;
                    margin: 20px 0;
                    font-style: italic;
                    background-color: #f8f9fa;
                    padding: 15px;
                    border-radius: 3px;
                }
                ul, ol { margin: 15px 0; padding-left: 30px; }
                li { margin: 5px 0; }
                a { color: #3498db; text-decoration: none; }
                a:hover { text-decoration: underline; }
                img { max-width: 100%; height: auto; margin: 15px 0; border-radius: 5px; }
            `
        },
        minimal: {
            name: 'Minimal',
            css: `
                body {
                    font-family: 'Georgia', 'Times New Roman', serif;
                    line-height: 1.8;
                    color: #444;
                    max-width: 700px;
                    margin: 0 auto;
                    padding: 40px 20px;
                    background-color: #fff;
                }
                h1, h2, h3, h4, h5, h6 {
                    color: #222;
                    margin-top: 40px;
                    margin-bottom: 20px;
                    font-weight: normal;
                }
                h1 { font-size: 2.2em; }
                h2 { font-size: 1.8em; }
                h3 { font-size: 1.4em; }
                p { margin-bottom: 20px; }
                table {
                    border-collapse: collapse;
                    width: 100%;
                    margin: 30px 0;
                    border: none;
                }
                th, td {
                    border: none;
                    border-bottom: 1px solid #eee;
                    padding: 10px 0;
                    text-align: left;
                }
                th {
                    font-weight: bold;
                    border-bottom: 2px solid #333;
                }
                code {
                    font-family: 'Courier New', monospace;
                    font-size: 0.9em;
                }
                pre {
                    background-color: #fafafa;
                    padding: 20px;
                    border-left: 2px solid #ccc;
                    overflow-x: auto;
                }
                blockquote {
                    border-left: 2px solid #ccc;
                    padding-left: 20px;
                    margin: 30px 0;
                    font-style: italic;
                    color: #666;
                }
                ul, ol { margin: 20px 0; padding-left: 20px; }
                li { margin: 8px 0; }
                a { color: #333; }
                a:hover { color: #666; }
                img { max-width: 100%; height: auto; margin: 20px 0; }
            `
        },
        professional: {
            name: 'Professional',
            css: `
                body {
                    font-family: 'Helvetica Neue', Arial, sans-serif;
                    line-height: 1.6;
                    color: #2c3e50;
                    max-width: 900px;
                    margin: 0 auto;
                    padding: 30px;
                    background-color: #f8f9fa;
                }
                .container {
                    background-color: #fff;
                    padding: 40px;
                    border-radius: 8px;
                    box-shadow: 0 2px 10px rgba(0,0,0,0.1);
                }
                h1, h2, h3, h4, h5, h6 {
                    color: #1e3a8a;
                    margin-top: 35px;
                    margin-bottom: 20px;
                    font-weight: 600;
                }
                h1 {
                    font-size: 2.5em;
                    text-align: center;
                    margin-bottom: 30px;
                    padding-bottom: 20px;
                    border-bottom: 3px solid #1e3a8a;
                }
                h2 {
                    font-size: 1.8em;
                    padding-left: 15px;
                    border-left: 4px solid #3b82f6;
                }
                h3 { font-size: 1.4em; }
                p { margin-bottom: 18px; text-align: justify; }
                table {
                    border-collapse: collapse;
                    width: 100%;
                    margin: 25px 0;
                    box-shadow: 0 1px 3px rgba(0,0,0,0.1);
                }
                th, td {
                    border: 1px solid #e5e7eb;
                    padding: 15px;
                    text-align: left;
                }
                th {
                    background: linear-gradient(135deg, #1e3a8a, #3b82f6);
                    color: white;
                    font-weight: 600;
                    text-transform: uppercase;
                    letter-spacing: 0.5px;
                }
                tr:nth-child(even) {
                    background-color: #f1f5f9;
                }
                tr:hover {
                    background-color: #e2e8f0;
                }
                code {
                    background-color: #f1f5f9;
                    padding: 3px 6px;
                    border-radius: 4px;
                    font-family: 'Consolas', 'Monaco', monospace;
                    color: #dc2626;
                    font-size: 0.9em;
                }
                pre {
                    background-color: #1e293b;
                    color: #e2e8f0;
                    padding: 20px;
                    border-radius: 6px;
                    overflow-x: auto;
                    border-left: 4px solid #3b82f6;
                }
                blockquote {
                    border-left: 4px solid #3b82f6;
                    padding-left: 25px;
                    margin: 25px 0;
                    background-color: #f8fafc;
                    padding: 20px;
                    border-radius: 4px;
                    font-style: italic;
                }
                ul, ol { margin: 20px 0; padding-left: 25px; }
                li { margin: 8px 0; }
                a { color: #1e3a8a; text-decoration: none; font-weight: 500; }
                a:hover { color: #3b82f6; text-decoration: underline; }
                img {
                    max-width: 100%;
                    height: auto;
                    margin: 25px 0;
                    border-radius: 8px;
                    box-shadow: 0 4px 8px rgba(0,0,0,0.1);
                }
            `
        },
        dark: {
            name: 'Dark',
            css: `
                body {
                    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', sans-serif;
                    line-height: 1.7;
                    color: #e2e8f0;
                    max-width: 800px;
                    margin: 0 auto;
                    padding: 20px;
                    background-color: #0f172a;
                }
                h1, h2, h3, h4, h5, h6 {
                    color: #f1f5f9;
                    margin-top: 30px;
                    margin-bottom: 15px;
                }
                h1 {
                    font-size: 2.5em;
                    border-bottom: 2px solid #22d3ee;
                    padding-bottom: 10px;
                    color: #22d3ee;
                }
                h2 {
                    font-size: 2em;
                    border-bottom: 1px solid #475569;
                    padding-bottom: 5px;
                    color: #38bdf8;
                }
                h3 { font-size: 1.5em; color: #0ea5e9; }
                p { margin-bottom: 15px; }
                table {
                    border-collapse: collapse;
                    width: 100%;
                    margin: 20px 0;
                    border: 1px solid #475569;
                    background-color: #1e293b;
                }
                th, td {
                    border: 1px solid #475569;
                    padding: 12px;
                    text-align: left;
                }
                th {
                    background-color: #0f172a;
                    color: #22d3ee;
                    font-weight: bold;
                    border-bottom: 2px solid #22d3ee;
                }
                tr:nth-child(even) {
                    background-color: #334155;
                }
                tr:hover {
                    background-color: #475569;
                }
                code {
                    background-color: #334155;
                    color: #fbbf24;
                    padding: 2px 4px;
                    border-radius: 3px;
                    font-family: 'Courier New', monospace;
                }
                pre {
                    background-color: #1e293b;
                    color: #e2e8f0;
                    padding: 15px;
                    border-radius: 5px;
                    overflow-x: auto;
                    border-left: 4px solid #22d3ee;
                }
                blockquote {
                    border-left: 4px solid #22d3ee;
                    padding-left: 20px;
                    margin: 20px 0;
                    font-style: italic;
                    background-color: #1e293b;
                    padding: 15px;
                    border-radius: 3px;
                    color: #cbd5e1;
                }
                ul, ol { margin: 15px 0; padding-left: 30px; }
                li { margin: 5px 0; }
                a { color: #22d3ee; text-decoration: none; }
                a:hover { color: #67e8f9; text-decoration: underline; }
                img {
                    max-width: 100%;
                    height: auto;
                    margin: 15px 0;
                    border-radius: 5px;
                    border: 1px solid #475569;
                }
                ::selection {
                    background-color: #22d3ee;
                    color: #0f172a;
                }
            `
        }
    };

    public static getTheme(themeName: HtmlTheme): ThemeConfig {
        return this.themes[themeName] || this.themes.default;
    }

    public static getAllThemes(): Record<HtmlTheme, ThemeConfig> {
        return this.themes;
    }

    public static getThemeNames(): HtmlTheme[] {
        return Object.keys(this.themes) as HtmlTheme[];
    }

    public static isValidTheme(themeName: string): themeName is HtmlTheme {
        return themeName in this.themes;
    }
}