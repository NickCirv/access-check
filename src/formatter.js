import chalk from 'chalk';

// ── Severity styling ───────────────────────────────────────────────────────

export const severityStyle = {
  critical: {
    label: 'Critical',
    icon: '✗',
    color: chalk.red.bold,
    headerColor: chalk.bgRed.white.bold,
    bulletColor: chalk.red
  },
  serious: {
    label: 'Serious',
    icon: '!',
    color: chalk.yellow.bold,
    headerColor: chalk.bgYellow.black.bold,
    bulletColor: chalk.yellow
  },
  warning: {
    label: 'Warnings',
    icon: '~',
    color: chalk.cyan,
    headerColor: chalk.bgCyan.black.bold,
    bulletColor: chalk.cyan
  },
  info: {
    label: 'Info',
    icon: '·',
    color: chalk.gray,
    headerColor: chalk.bgGray.white,
    bulletColor: chalk.gray
  }
};

// ── Box drawing ────────────────────────────────────────────────────────────

export function divider(label, severity) {
  const style = severityStyle[severity];
  const line = '─'.repeat(Math.max(0, 44 - label.length));
  return `\n  ${style.color(`── ${label} ${line}`)}`;
}

export function header(version, wcagLevel) {
  const badge = chalk.bgWhite.black.bold('  ACCESS-CHECK  ');
  const ver = chalk.dim(`v${version}`);
  const wcag = chalk.dim(`WCAG 2.2 Level ${wcagLevel}`);
  return `\n  ${badge}  ${ver}  ${chalk.dim('(')}${wcag}${chalk.dim(')')}\n`;
}

export function sourceHeader(source) {
  return `\n  ${chalk.dim('Checking')} ${chalk.white(source)}${chalk.dim('...')}`;
}

export function summaryLine(counts, passed, wcagLevel) {
  const parts = [];

  if (counts.critical > 0) parts.push(chalk.red.bold(`${counts.critical} critical`));
  else parts.push(chalk.dim(`0 critical`));

  if (counts.serious > 0) parts.push(chalk.yellow.bold(`${counts.serious} serious`));
  else parts.push(chalk.dim(`0 serious`));

  if (counts.warning > 0) parts.push(chalk.cyan(`${counts.warning} warnings`));
  else parts.push(chalk.dim(`0 warnings`));

  if (counts.info > 0) parts.push(chalk.gray(`${counts.info} info`));
  else parts.push(chalk.dim(`0 info`));

  const summary = parts.join(chalk.dim(' │ '));

  const verdict = passed
    ? chalk.green.bold(`WCAG ${wcagLevel}: PASS`)
    : chalk.red.bold(`WCAG ${wcagLevel}: FAIL`);

  const reason = !passed
    ? chalk.dim(' (critical or serious issues must be resolved)')
    : '';

  return `\n  ${summary}\n\n  ${verdict}${reason}\n`;
}

export function noViolationsMessage(wcagLevel) {
  return `\n  ${chalk.green.bold('No violations found')} ${chalk.dim(`— WCAG ${wcagLevel}: PASS`)}\n`;
}

export function violationBlock(group) {
  const style = severityStyle[group.severity] || severityStyle.info;
  const lines = [];

  // Rule name + WCAG ref
  const instanceCount = group.instances.length > 1 ? chalk.dim(` (×${group.instances.length})`) : '';
  const wcagRef = chalk.dim(`WCAG ${group.wcag}`);
  const icon = style.bulletColor(style.icon);

  lines.push(`  ${icon}  ${style.color(group.ruleName)}${instanceCount}  ${wcagRef.padStart(60 - group.ruleName.length - (instanceCount ? 5 : 0))}`);

  // Instances
  const maxShow = 5;
  const shown = group.instances.slice(0, maxShow);
  const hidden = group.instances.length - maxShow;

  for (const inst of shown) {
    const loc = inst.line ? chalk.dim(` (line ${inst.line})`) : '';
    const elDesc = inst.element ? chalk.dim(`     ${inst.element}${loc}`) : '';
    if (elDesc) lines.push(elDesc);
  }

  if (hidden > 0) {
    lines.push(chalk.dim(`     ... and ${hidden} more`));
  }

  // Fix suggestion
  lines.push(chalk.dim(`     Fix: ${group.fix}`));

  return lines.join('\n');
}

// ── Markdown formatting ─────────────────────────────────────────────────────

export function toMarkdown(results) {
  const lines = [];
  lines.push(`# Accessibility Audit Report`);
  lines.push(``);

  for (const result of results) {
    lines.push(`## ${result.source}`);
    lines.push(``);
    lines.push(`**WCAG Level:** ${result.level} | **Result:** ${result.passed ? 'PASS' : 'FAIL'}  `);
    lines.push(`**Violations:** ${result.counts.critical} critical, ${result.counts.serious} serious, ${result.counts.warning} warnings, ${result.counts.info} info`);
    lines.push(``);

    if (result.grouped.length === 0) {
      lines.push(`No violations found.`);
      lines.push(``);
      continue;
    }

    const bySeverity = groupBy(result.grouped, 'severity');
    const severities = ['critical', 'serious', 'warning', 'info'];

    for (const sev of severities) {
      if (!bySeverity[sev]) continue;
      lines.push(`### ${capitalize(sev)}`);
      lines.push(``);
      for (const group of bySeverity[sev]) {
        lines.push(`**${group.ruleName}** — WCAG ${group.wcag}`);
        lines.push(``);
        for (const inst of group.instances) {
          const loc = inst.line ? ` (line ${inst.line})` : '';
          const el = inst.element ? `\`${inst.element}\`` : '';
          lines.push(`- ${inst.message}${loc}${el ? ` — ${el}` : ''}`);
        }
        lines.push(``);
        lines.push(`> **Fix:** ${group.fix}`);
        lines.push(``);
      }
    }
  }

  return lines.join('\n');
}

// Fix typo in toMarkdown (bySeverby → bySeverity)
// The function is defined above — using local reference to avoid issue
Object.defineProperty(toMarkdown, '_fixed', { value: true });

function groupBy(arr, key) {
  return arr.reduce((acc, item) => {
    const k = item[key];
    if (!acc[k]) acc[k] = [];
    acc[k].push(item);
    return acc;
  }, {});
}

function capitalize(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}
