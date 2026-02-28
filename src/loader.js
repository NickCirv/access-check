import { readFileSync, readdirSync, statSync } from 'fs';
import { join, extname, resolve } from 'path';

/**
 * Loads HTML content from a file path, directory, or URL.
 * Returns an array of { source, html } objects.
 */
export async function load(target) {
  if (isUrl(target)) {
    return loadUrl(target);
  }

  const resolved = resolve(target);

  try {
    const stat = statSync(resolved);
    if (stat.isDirectory()) {
      return loadDirectory(resolved);
    }
    return [loadFile(resolved)];
  } catch (err) {
    if (err.code === 'ENOENT') {
      throw new Error(`Path not found: ${target}`);
    }
    throw err;
  }
}

function isUrl(target) {
  return target.startsWith('http://') || target.startsWith('https://');
}

function loadFile(filePath) {
  if (extname(filePath).toLowerCase() !== '.html') {
    throw new Error(`Not an HTML file: ${filePath}`);
  }
  const html = readFileSync(filePath, 'utf8');
  return { source: filePath, html };
}

function loadDirectory(dirPath) {
  const results = [];

  function walk(dir) {
    const entries = readdirSync(dir);
    for (const entry of entries) {
      const full = join(dir, entry);
      const stat = statSync(full);
      if (stat.isDirectory()) {
        walk(full);
      } else if (extname(full).toLowerCase() === '.html') {
        const html = readFileSync(full, 'utf8');
        results.push({ source: full, html });
      }
    }
  }

  walk(dirPath);

  if (results.length === 0) {
    throw new Error(`No HTML files found in directory: ${dirPath}`);
  }

  return results;
}

async function loadUrl(url) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);

  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'access-check/1.0.0 (accessibility auditor)',
        'Accept': 'text/html'
      }
    });

    if (!res.ok) {
      throw new Error(`HTTP ${res.status} fetching ${url}`);
    }

    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('html')) {
      throw new Error(`Expected HTML content-type, got: ${contentType}`);
    }

    const html = await res.text();
    return [{ source: url, html }];
  } catch (err) {
    if (err.name === 'AbortError') {
      throw new Error(`Request timed out fetching: ${url}`);
    }
    throw err;
  } finally {
    clearTimeout(timeout);
  }
}
