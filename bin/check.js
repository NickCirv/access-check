#!/usr/bin/env node

import { program } from 'commander';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const pkg = JSON.parse(readFileSync(join(__dirname, '..', 'package.json'), 'utf8'));

program
  .name('access-check')
  .description('WCAG 2.2 accessibility auditor — no browser needed')
  .version(pkg.version)
  .argument('<target>', 'HTML file path, directory, or URL to audit')
  .option('-l, --level <level>', 'WCAG conformance level (A, AA, AAA)', 'AA')
  .option('-f, --format <format>', 'Output format: terminal, md, json', 'terminal')
  .option('--json', 'Alias for --format json')
  .option('--strict', 'Exit with code 1 on any violation (CI mode)')
  .option('--min-severity <level>', 'Minimum severity to report (critical, serious, warning, info)', 'info')
  .action(async (target, opts) => {
    const { run } = await import('../src/index.js');

    const level = opts.level.toUpperCase();
    if (!['A', 'AA', 'AAA'].includes(level)) {
      console.error(`Invalid WCAG level: ${opts.level}. Use A, AA, or AAA.`);
      process.exit(1);
    }

    const format = opts.json ? 'json' : opts.format;
    const validFormats = ['terminal', 'md', 'json'];
    if (!validFormats.includes(format)) {
      console.error(`Invalid format: ${format}. Use terminal, md, or json.`);
      process.exit(1);
    }

    try {
      const exitCode = await run(target, { level, format, strict: opts.strict, minSeverity: opts.minSeverity });
      process.exit(exitCode);
    } catch (err) {
      console.error(`Error: ${err.message}`);
      process.exit(1);
    }
  });

program.parse();
