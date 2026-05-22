/**
 * HTML to Markdown Converter
 * 
 * Converts HTML content from HarmonyOS documentation to Markdown format
 */

import TurndownService from 'turndown';

// Configure Turndown service
const turndownService = new TurndownService({
  headingStyle: 'atx',
  codeBlockStyle: 'fenced',
  bulletListMarker: '-',
  emDelimiter: '*',
  strongDelimiter: '**',
});

// Custom rule: Preserve image links without downloading
turndownService.addRule('images', {
  filter: 'img',
  replacement: (content, node) => {
    const alt = node.getAttribute('alt') || '';
    const src = node.getAttribute('src') || '';
    const title = node.getAttribute('title');
    
    if (!src) {
      return alt ? `[${alt}]` : '';
    }
    
    const titlePart = title ? ` "${title}"` : '';
    return `![${alt}](${src}${titlePart})`;
  },
});

// Custom rule: Handle code blocks with language detection
turndownService.addRule('codeBlocks', {
  filter: (node) => {
    return (
      node.nodeName === 'PRE' &&
      node.firstChild !== null &&
      node.firstChild.nodeName === 'CODE'
    );
  },
  replacement: (content, node) => {
    const codeNode = node.firstChild as HTMLElement;
    const className = codeNode.getAttribute('class') || '';
    const languageMatch = className.match(/language-(\w+)/);
    const language = languageMatch ? languageMatch[1] : '';
    
    const code = codeNode.textContent || '';
    return `\n\`\`\`${language}\n${code}\n\`\`\`\n`;
  },
});

// Custom rule: Handle tables
turndownService.addRule('tables', {
  filter: 'table',
  replacement: (content, node) => {
    const rows = Array.from(node.querySelectorAll('tr'));
    if (rows.length === 0) return '';
    
    const result: string[] = [];
    
    rows.forEach((row, rowIndex) => {
      const cells = Array.from(row.querySelectorAll('th, td'));
      const cellContents = cells.map(cell => {
        const text = cell.textContent?.trim() || '';
        return text.replace(/\|/g, '\\|').replace(/\n/g, ' ');
      });
      
      result.push(`| ${cellContents.join(' | ')} |`);
      
      // Add header separator after first row
      if (rowIndex === 0) {
        const separator = cells.map(() => '---').join(' | ');
        result.push(`| ${separator} |`);
      }
    });
    
    return `\n${result.join('\n')}\n`;
  },
});

// Custom rule: Remove script and style tags
turndownService.addRule('removeScripts', {
  filter: ['script', 'style', 'noscript'],
  replacement: () => '',
});

// Custom rule: Handle links
turndownService.addRule('links', {
  filter: 'a',
  replacement: (content, node) => {
    const href = node.getAttribute('href') || '';
    const text = content.trim();
    
    if (!href || href.startsWith('#')) {
      return text;
    }
    
    // Handle relative URLs
    let url = href;
    if (href.startsWith('/')) {
      url = `https://developer.huawei.com${href}`;
    }
    
    return `[${text}](${url})`;
  },
});

/**
 * Convert HTML to Markdown
 * 
 * @param html - HTML content to convert
 * @returns Markdown formatted string
 */
export function convertToMarkdown(html: string): string {
  if (!html || html.trim() === '') {
    return '';
  }
  
  try {
    // Clean up HTML before conversion
    let cleanHtml = html;
    
    // Remove HTML comments
    cleanHtml = cleanHtml.replace(/<!--[\s\S]*?-->/g, '');
    
    // Remove empty paragraphs
    cleanHtml = cleanHtml.replace(/<p>\s*<\/p>/g, '');
    
    // Convert to Markdown
    let markdown = turndownService.turndown(cleanHtml);
    
    // Clean up Markdown
    markdown = cleanupMarkdown(markdown);
    
    return markdown;
  } catch (error) {
    console.error('HTML to Markdown conversion failed:', error);
    // Return original HTML wrapped in code block as fallback
    return `\`\`\`html\n${html}\n\`\`\``;
  }
}

/**
 * Clean up Markdown output
 */
function cleanupMarkdown(markdown: string): string {
  let cleaned = markdown;
  
  // Remove multiple consecutive blank lines (keep max 2)
  cleaned = cleaned.replace(/\n{3,}/g, '\n\n');
  
  // Remove trailing whitespace on each line
  cleaned = cleaned.replace(/[ \t]+$/gm, '');
  
  // Ensure single newline at end
  cleaned = cleaned.trim() + '\n';
  
  // Fix heading spacing (ensure blank line before headings)
  cleaned = cleaned.replace(/([^\n])\n(#{1,6}\s)/g, '$1\n\n$2');
  
  // Fix list spacing
  cleaned = cleaned.replace(/([^\n])\n([-*]\s)/g, '$1\n\n$2');
  
  return cleaned;
}

/**
 * Extract title from HTML content
 * 
 * @param html - HTML content
 * @returns Title string or null
 */
export function extractTitle(html: string): string | null {
  // Try h1 first
  const h1Match = html.match(/<h1[^>]*>(.*?)<\/h1>/i);
  if (h1Match) {
    return h1Match[1].replace(/<[^>]+>/g, '').trim();
  }
  
  // Try title tag
  const titleMatch = html.match(/<title[^>]*>(.*?)<\/title>/i);
  if (titleMatch) {
    return titleMatch[1].replace(/<[^>]+>/g, '').trim();
  }
  
  return null;
}
