import { parse } from 'node-html-parser';

/**
 * Parses raw HTML into a queryable DOM-like structure.
 * Wraps node-html-parser and exposes line-aware utilities.
 */
export function parseHtml(html) {
  const root = parse(html, {
    lowerCaseTagName: true,
    comment: false,
    blockTextElements: {
      script: false,
      noscript: false,
      style: false,
      pre: true
    }
  });

  // Build line number index for elements
  const lineMap = buildLineMap(html);

  return { root, lineMap, rawHtml: html };
}

/**
 * Returns approximate line number for a character offset.
 */
export function getLineNumber(rawHtml, offset) {
  const before = rawHtml.slice(0, offset);
  return before.split('\n').length;
}

/**
 * Returns a short snippet description for an element.
 */
export function describeElement(el) {
  const tag = el.rawTagName || el.tagName || 'unknown';
  const id = el.getAttribute('id');
  const cls = el.getAttribute('class');
  const src = el.getAttribute('src');
  const href = el.getAttribute('href');
  const type = el.getAttribute('type');
  const name = el.getAttribute('name');

  const parts = [`<${tag}`];
  if (id) parts.push(`id="${id}"`);
  if (cls) parts.push(`class="${cls.split(' ').slice(0, 2).join(' ')}"`);
  if (src) parts.push(`src="${truncate(src, 40)}"`);
  if (href) parts.push(`href="${truncate(href, 40)}"`);
  if (type) parts.push(`type="${type}"`);
  if (name) parts.push(`name="${name}"`);
  parts.push('>');
  return parts.join(' ');
}

function truncate(str, max) {
  if (!str || str.length <= max) return str;
  return str.slice(0, max - 3) + '...';
}

/**
 * Builds a map from element serialized position to line number.
 * Uses raw HTML line splitting as approximation.
 */
function buildLineMap(html) {
  const map = new Map();
  const lines = html.split('\n');
  let offset = 0;
  lines.forEach((line, i) => {
    map.set(offset, i + 1);
    offset += line.length + 1; // +1 for newline
  });
  return map;
}

/**
 * Get approximate line number by searching for element's opening tag in raw HTML.
 */
export function findElementLine(rawHtml, el) {
  try {
    const tag = el.rawTagName || el.tagName;
    if (!tag) return null;

    // Build a search pattern from the element's raw attributes
    const raw = el.toString();
    // Try to find the opening tag in the raw HTML
    const idx = rawHtml.indexOf(raw.slice(0, Math.min(80, raw.length)));
    if (idx === -1) return null;

    const before = rawHtml.slice(0, idx);
    return before.split('\n').length;
  } catch {
    return null;
  }
}
