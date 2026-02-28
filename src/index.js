/**
 * access-check — WCAG 2.2 accessibility auditor
 * Barrel exports + main run() orchestrator.
 */

export { load } from './loader.js';
export { parseHtml } from './parser.js';
export { rules, filterRulesByLevel } from './rules.js';
export { audit } from './auditor.js';
export { reportTerminal, reportJson, reportMarkdown } from './reporter.js';

import { load } from './loader.js';
import { audit } from './auditor.js';
import { reportTerminal, reportJson, reportMarkdown } from './reporter.js';

/**
 * Main orchestrator. Loads HTML, audits it, reports results.
 * Returns exit code: 0 = pass, 1 = violations found (when strict) or errors.
 */
export async function run(target, options = {}) {
  const { level = 'AA', format = 'terminal', strict = false, minSeverity = 'info' } = options;

  // Load all HTML sources (file, dir, or URL)
  const sources = await load(target);

  const results = sources.map(({ source, html }) =>
    audit(html, source, { level, minSeverity })
  );

  // Render output in requested format
  switch (format) {
    case 'json':
      reportJson(results);
      break;
    case 'md':
      reportMarkdown(results, level);
      break;
    case 'terminal':
    default:
      reportTerminal(results, level);
      break;
  }

  // Determine exit code
  const anyViolations = results.some(r => r.totalViolations > 0);
  const anyFailure = results.some(r => !r.passed);

  if (strict && anyViolations) return 1;
  if (!strict && anyFailure) return 1;
  return 0;
}
