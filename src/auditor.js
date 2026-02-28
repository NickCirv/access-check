import { parseHtml, findElementLine, describeElement } from './parser.js';
import { filterRulesByLevel, SEVERITY_ORDER } from './rules.js';

/**
 * Runs all applicable rules against parsed HTML.
 * Returns structured audit results.
 */
export function audit(html, source, options = {}) {
  const { level = 'AA', minSeverity = 'info' } = options;
  const parsed = parseHtml(html);
  const applicableRules = filterRulesByLevel(level);
  const minSeverityIndex = SEVERITY_ORDER.indexOf(minSeverity);

  const violations = [];

  for (const rule of applicableRules) {
    const ruleMinIndex = SEVERITY_ORDER.indexOf(rule.severity);
    if (ruleMinIndex > minSeverityIndex) continue; // Below threshold

    let rawViolations;
    try {
      rawViolations = rule.check(parsed);
    } catch (err) {
      // Rule failed silently — don't crash the audit
      continue;
    }

    if (!rawViolations || rawViolations.length === 0) continue;

    const enriched = rawViolations.map(v => {
      const line = v.element ? findElementLine(parsed.rawHtml, v.element) : null;
      const elementDesc = v.element ? describeElement(v.element) : null;

      return {
        ruleId: rule.id,
        ruleName: rule.name,
        wcag: rule.wcag,
        level: rule.level,
        severity: rule.severity,
        category: rule.category,
        message: v.message,
        fix: rule.fix,
        element: elementDesc,
        line
      };
    });

    violations.push(...enriched);
  }

  // Group violations by ruleId so we can collapse same-rule findings
  const grouped = groupViolations(violations);

  return {
    source,
    level,
    totalViolations: violations.length,
    grouped,
    counts: computeCounts(violations),
    passed: violations.filter(v => v.severity === 'critical' || v.severity === 'serious').length === 0
  };
}

function groupViolations(violations) {
  const map = new Map();

  for (const v of violations) {
    if (!map.has(v.ruleId)) {
      map.set(v.ruleId, {
        ruleId: v.ruleId,
        ruleName: v.ruleName,
        wcag: v.wcag,
        level: v.level,
        severity: v.severity,
        category: v.category,
        fix: v.fix,
        instances: []
      });
    }
    map.get(v.ruleId).instances.push({
      message: v.message,
      element: v.element,
      line: v.line
    });
  }

  // Sort by severity (critical first)
  const severityOrder = { critical: 0, serious: 1, warning: 2, info: 3 };
  return Array.from(map.values()).sort(
    (a, b) => (severityOrder[a.severity] || 99) - (severityOrder[b.severity] || 99)
  );
}

function computeCounts(violations) {
  const counts = { critical: 0, serious: 0, warning: 0, info: 0 };
  for (const v of violations) {
    if (counts[v.severity] !== undefined) counts[v.severity]++;
  }
  return counts;
}
